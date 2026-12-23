// [2026-12-22] pgAdmin / DBeaver ile doğrudan bağlantı için ayrı veritabanı kullanıcısı (kullanıcı isteği).
// Uygulamanın kendi kullanıcısı değildir. Sonka tablolarını okur ve yazar (SELECT, INSERT, UPDATE, DELETE),
// ama tabloların sahibi olmadığı için yapılarını (sütun, tablo silme / değiştirme) değiştiremez; Prisma adımları bozulmaz.
// Kendi view, işlev ve tablolarını "ozel" şemasında açar (USAGE + CREATE).
// [2026-12-23] Güvenlik: Sonka tablolarına trigger izni kaldırıldı. Trigger işlevi, satırı yazan kullanıcının yetkisiyle
// çalışır; Sonka bir kayıt yazınca bu, uygulamanın tam yetkili kullanıcısı demektir. Bu kullanıcının şifresini ele geçiren
// biri böylece veritabanının tamamını ele geçirebilirdi. Kullanıcılar (şifre, doğrulama anahtarı), ayarlar ve işlem
// geçmişi yalnız okunur; şifre özeti ve doğrulama anahtarı hiç okunmaz. Şifre otomatik üretilir, ayarlarda
// DATA_KEY ile şifreli durur; Veritabanı ve yedek sayfasında yalnız süper yöneticiye görünür.
// Kullanıcıyı açmak için uygulamanın veritabanı kullanıcısının rol açma izni olmalı (demo, Supabase, Neon); yoksa
// README → Doğrudan bağlantı bölümündeki komutla bir kez elle açılır, uygulama yalnız izinleri kurar.
import "server-only";
import { randomBytes } from "node:crypto";
import { db } from "./db";
import { decrypt, encrypt } from "./secret";
import { getSetting, setSetting } from "./settings";
import { dbSchema, q } from "./backup";

export const OZEL_SCHEMA = "ozel";
export const DB_USER_KEY = "db.ozel";
const READ_ONLY = ["User", "Setting", "AuditLog"];
const HIDDEN_USER_COLS = ["passwordHash", "totpSecret", "totpLastStep"];
const ROLE_RE = /^[a-z_][a-z0-9_]{0,62}$/;
export const ozelRole = () => { const r = process.env.VERITABANI_OZEL_KULLANICI || "sonka_ozel"; return ROLE_RE.test(r) ? r : "sonka_ozel"; };

type Stored = { role: string; password: string; ok: boolean; error?: string; at: string };

export type DbUserInfo = { role: string; password: string | null; ok: boolean; error: string | null; host: string; port: string; database: string };

/** Kullanıcıyı yoksa açar, şifresi bilinmiyorsa yeniler, izinleri kurar. Her açılışta çalışır (izinler yeni tablolara da verilir). */
export async function ensureOzelUser(): Promise<void> {
  const role = ozelRole();
  const prev = await getSetting<Stored | null>(DB_USER_KEY, null);
  let password = prev && prev.role === role ? safeDecrypt(prev.password) : "";
  const save = (ok: boolean, error?: string) => setSetting(DB_USER_KEY, { role, password: password ? encrypt(password) : "", ok, error, at: new Date().toISOString() } satisfies Stored);
  try {
    const me = (await db.$queryRawUnsafe<{ u: string; cr: boolean; dbname: string }[]>(`SELECT current_user AS u, (SELECT rolsuper OR rolcreaterole FROM pg_roles WHERE rolname = current_user) AS cr, current_database() AS dbname`))[0];
    if (me.u === role) throw new Error("Ayrı kullanıcı uygulamanın kendi kullanıcısıyla aynı olamaz");
    const exists = (await db.$queryRawUnsafe<{ n: number }[]>(`SELECT count(*)::int AS n FROM pg_roles WHERE rolname = $1`, role))[0].n > 0;
    if (!exists || !password) {
      if (!me.cr) throw new Error(exists ? `"${role}" kullanıcısının şifresi bilinmiyor ve uygulama değiştiremiyor; README → Doğrudan bağlantı` : `Veritabanında "${role}" kullanıcısı yok ve uygulama açamıyor; README → Doğrudan bağlantı`);
      password = randomBytes(18).toString("base64url");
      const sql = (await db.$queryRawUnsafe<{ s: string }[]>(
        exists ? `SELECT format('ALTER ROLE %I LOGIN PASSWORD %L', $1::text, $2::text) AS s`
               : `SELECT format('CREATE ROLE %I LOGIN PASSWORD %L NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS CONNECTION LIMIT 5', $1::text, $2::text) AS s`, role, password))[0].s;
      await db.$executeRawUnsafe(sql);
    }
    const sch = q(dbSchema()), rq = q(role), oz = q(OZEL_SCHEMA);
    const run = (s: string) => db.$executeRawUnsafe(s);
    await run(`GRANT CONNECT ON DATABASE ${q(me.dbname)} TO ${rq}`);
    await run(`GRANT USAGE ON SCHEMA ${sch} TO ${rq}`);
    await run(`GRANT SELECT, INSERT, UPDATE, DELETE, REFERENCES ON ALL TABLES IN SCHEMA ${sch} TO ${rq}`);
    await run(`REVOKE TRIGGER ON ALL TABLES IN SCHEMA ${sch} FROM ${rq}`);
    await run(`GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA ${sch} TO ${rq}`);
    await run(`ALTER DEFAULT PRIVILEGES IN SCHEMA ${sch} REVOKE TRIGGER ON TABLES FROM ${rq}`);
    await run(`ALTER DEFAULT PRIVILEGES IN SCHEMA ${sch} GRANT SELECT, INSERT, UPDATE, DELETE, REFERENCES ON TABLES TO ${rq}`);
    for (const t of READ_ONLY) await run(`REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON ${sch}.${q(t)} FROM ${rq}`).catch(() => undefined);
    // Şifre özeti ve doğrulama anahtarı okunmaz: tablo izni kaldırılır, kalan sütunlar tek tek açılır
    const cols = await db.$queryRawUnsafe<{ c: string }[]>(`SELECT column_name AS c FROM information_schema.columns WHERE table_schema = $1 AND table_name = 'User' ORDER BY ordinal_position`, dbSchema());
    const open = cols.map((x) => x.c).filter((c) => !HIDDEN_USER_COLS.includes(c));
    if (open.length) {
      await run(`REVOKE SELECT ON ${sch}."User" FROM ${rq}`);
      await run(`GRANT SELECT (${open.map(q).join(", ")}) ON ${sch}."User" TO ${rq}`);
    }
    // PostgreSQL 14 ve öncesinde herkes public şemasında nesne açabilir; bu kullanıcı oraya işlev koyarsa uygulama onu çalıştırabilir
    await run(`REVOKE CREATE ON SCHEMA ${sch} FROM PUBLIC`).catch(() => undefined);
    await run(`ALTER DEFAULT PRIVILEGES IN SCHEMA ${sch} GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO ${rq}`);
    await run(`CREATE SCHEMA IF NOT EXISTS ${oz}`);
    await run(`GRANT USAGE, CREATE ON SCHEMA ${oz} TO ${rq}`);
    // PostgreSQL'de trigger'ı yalnız tablonun sahibi silebilir; bu kullanıcı kendi açtığı trigger'ı (işlevi "ozel" şemasında
    // olanı) bu işlevle siler: SELECT ozel.trigger_sil('Customer', 'trigger_adi'). İşlev uygulama kullanıcısına aittir.
    const schLit = dbSchema().replace(/'/g, "''");
    await run(`CREATE OR REPLACE FUNCTION ${oz}.trigger_sil(tablo text, ad text) RETURNS void
      LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $f$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_trigger t JOIN pg_class c ON c.oid = t.tgrelid JOIN pg_namespace n ON n.oid = c.relnamespace
                         JOIN pg_proc p ON p.oid = t.tgfoid JOIN pg_namespace pn ON pn.oid = p.pronamespace
                        WHERE n.nspname = '${schLit}' AND c.relname = tablo AND t.tgname = ad AND NOT t.tgisinternal AND pn.nspname = '${OZEL_SCHEMA}') THEN
          RAISE EXCEPTION 'Trigger bulunamadi ya da islevi ${OZEL_SCHEMA} semasinda degil: %.%', tablo, ad;
        END IF;
        EXECUTE format('DROP TRIGGER %I ON %I.%I', ad, '${schLit}', tablo);
      END $f$`);
    await run(`REVOKE ALL ON FUNCTION ${oz}.trigger_sil(text, text) FROM PUBLIC`);
    await run(`GRANT EXECUTE ON FUNCTION ${oz}.trigger_sil(text, text) TO ${rq}`);
    await save(true);
  } catch (e) {
    await save(false, (e as Error).message.slice(0, 300)).catch(() => undefined);
  }
}

function safeDecrypt(v: string | undefined) { try { return decrypt(v ?? ""); } catch { return ""; } }

/** Sayfada gösterilecek bağlantı bilgileri. Dış adres verilmediyse DATABASE_URL'deki adres (sunucunun içinden geçerli). */
export async function dbUserInfo(): Promise<DbUserInfo> {
  const s = await getSetting<Stored | null>(DB_USER_KEY, null);
  let host = "", port = "5432", database = "";
  try { const u = new URL(process.env.DATABASE_URL ?? ""); host = u.hostname; port = u.port || "5432"; database = decodeURIComponent(u.pathname.replace(/^\//, "")); } catch { /* yok */ }
  return {
    role: s?.role ?? ozelRole(), password: s?.password ? safeDecrypt(s.password) || null : null, ok: !!s?.ok, error: s?.ok ? null : s?.error ?? "Henüz kurulmadı",
    host: process.env.VERITABANI_DIS_ADRES || host, port: process.env.VERITABANI_DIS_PORT || port, database,
  };
}
