// Veri görüntüleyici (yalnız süper yönetici): tabloları ve kayıtları salt okunur listeler; sorgu ekranı yalnız okuma
// yetkili ayrı bir veritabanı kullanıcısıyla (READONLY_DATABASE_URL) çalışır.
// Gizli alanlar iki yerde de görünmez: şifre özetleri, oturum / doğrulama kodları, anahtarlar, entegratör bilgileri.
// Sorgu kullanıcısına bu sütunlarda okuma izni hiç verilmez (sütun düzeyinde GRANT), yani sorgu yazılsa da okunamaz.
import "server-only";
import { createHash } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { db } from "./db";
import { dbSchema, q, qt, readSchema, type ColInfo } from "./backup";
import { getSetting, setSetting } from "./settings";

/** Bütünüyle gizli tablolar: tek kullanımlık kodlar, tarayıcı bildirim anahtarları. */
const HIDDEN_TABLES = new Set(["LoginOtp", "CustomerPortalOtp", "PushSubscription"]);
/** Adı bunlara benzeyen metin / JSON sütunları gizli. */
const SECRET_COL = /pass(word)?|hash|secret|token|api_?key|private_?key|merchant_?key|credential|^keys$|^totp|webhook/i;
/** Ayrıca gizli: entegrasyon ve santral yapılandırmaları (anahtarlar içinde), SMS hesap adı. */
const SECRET_COLS: Record<string, string[]> = { IntegrationSetting: ["config"], PbxSetting: ["config"], SmsProviderSetting: ["username"] };
/** Yalnız sorgu ekranında gizli: ayar değerleri (içinde gizli anahtarlar olabilir). Tablo listesinde gizli olmayan
 *  ayarların değeri görünür; gizli ayar anahtarları (SECRET_SETTING) orada da maskelenir. */
const QUERY_ONLY_SECRET: Record<string, string[]> = { Setting: ["value"] };
const TEXTISH = /char|text|json|bytea|ARRAY|^_|USER-DEFINED|uuid|xml/i;
/** Kural değişince sorgu kullanıcısının izinleri yeniden kurulsun diye özete katılır. */
const RULES_VERSION = "1";

export type ViewCol = ColInfo & { hidden: boolean };
export type ViewTable = { name: string; cols: ViewCol[]; rows: number };

const isSecret = (t: string, c: ColInfo) => (SECRET_COLS[t]?.includes(c.n) ?? false) || (SECRET_COL.test(c.n) && TEXTISH.test(c.t));

export async function viewerSchema(): Promise<Record<string, ViewCol[]>> {
  const s = await readSchema();
  const out: Record<string, ViewCol[]> = {};
  for (const [t, cols] of Object.entries(s)) {
    if (HIDDEN_TABLES.has(t)) continue;
    out[t] = cols.map((c) => ({ ...c, hidden: isSecret(t, c) }));
  }
  return out;
}

export async function listTables(): Promise<ViewTable[]> {
  const s = await viewerSchema();
  const est = await db.$queryRawUnsafe<{ relname: string; n: bigint }[]>(`SELECT relname, n_live_tup AS n FROM pg_stat_user_tables WHERE schemaname = $1`, dbSchema());
  const n = new Map(est.map((r) => [r.relname, Number(r.n)]));
  return Object.entries(s).map(([name, cols]) => ({ name, cols, rows: n.get(name) ?? 0 })).sort((a, b) => a.name.localeCompare(b.name));
}

/** Ayar satırlarında (Setting.value) gizli sayılan anahtarlar: tarayıcı listesinde değer gösterilmez. */
const SECRET_SETTING = /pass|secret|token|vapid|key$|backup\.(offsite|schedule)|smtp|otp/i;
const MASK = "•••• gizli";

/** JSON içinde gizli anahtarları ve şifreli değerleri maskeler. */
function maskJson(v: unknown): unknown {
  if (typeof v === "string") return v.startsWith("enc:") ? MASK : v;
  if (Array.isArray(v)) return v.map(maskJson);
  if (v && typeof v === "object" && !(v instanceof NumLit)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, /pass|secret|token|key|cred|sifre|parola/i.test(k) && x ? MASK : maskJson(x)]));
  return v;
}

export type Page = { cols: ViewCol[]; rows: (string | null)[][]; total: number; page: number; pages: number; size: number };

/** Bir tablonun kayıtları: arama yalnız görünen sütunlarda, sıralama görünen bir sütunla, sayfa başına 50. */
export async function tablePage(table: string, o: { q?: string; sort?: string; dir?: string; page?: number }): Promise<Page | null> {
  const s = await viewerSchema();
  const cols = s[table];
  if (!cols) return null;
  const vis = cols.filter((c) => !c.hidden);
  const size = 50;
  const params: unknown[] = [];
  let where = "";
  const term = (o.q ?? "").trim().slice(0, 100);
  if (term && vis.length) {
    params.push(`%${term.replace(/[\\%_]/g, (m) => `\\${m}`)}%`);
    where = `WHERE ${vis.map((c) => `${q(c.n)}::text ILIKE $1`).join(" OR ")}`;
  }
  const sortCol = vis.find((c) => c.n === o.sort) ?? vis.find((c) => c.n === "createdAt") ?? vis[0];
  const dir = o.dir === "asc" ? "ASC" : "DESC";
  const order = sortCol ? `ORDER BY ${q(sortCol.n)} ${dir} NULLS LAST` : "";
  return db.$transaction(async (tx) => {
    await tx.$executeRawUnsafe("SET TRANSACTION READ ONLY");
    await tx.$executeRawUnsafe("SET LOCAL statement_timeout = '15s'");
    const total = Number((await tx.$queryRawUnsafe<{ c: bigint }[]>(`SELECT count(*) AS c FROM ${qt(table)} ${where}`, ...params))[0]?.c ?? 0);
    const pages = Math.max(1, Math.ceil(total / size));
    const page = Math.min(Math.max(1, Math.floor(o.page ?? 1)), pages);
    const sel = vis.length ? vis.map((c) => `${q(c.n)}::text AS ${q(c.n)}`).join(", ") : "NULL AS x";
    const raw = await tx.$queryRawUnsafe<Record<string, string | null>[]>(`SELECT ${sel} FROM ${qt(table)} ${where} ${order} LIMIT ${size} OFFSET ${(page - 1) * size}`, ...params);
    const rows = raw.map((r) => cols.map((c) => {
      if (c.hidden) return MASK;
      const v = r[c.n];
      if (v == null) return null;
      if (v.startsWith("enc:")) return MASK;
      if (table === "Setting" && c.n === "value") return SECRET_SETTING.test(String(r.key ?? "")) ? MASK : v;
      if (/json/i.test(c.t)) { try { return JSON.stringify(maskJson(JSON.parse(v))); } catch { return v; } }
      return v.length > 2000 ? `${v.slice(0, 2000)}…` : v;
    }));
    return { cols, rows, total, page, pages, size };
  }, { timeout: 20_000, maxWait: 10_000 });
}

// ─────────────── Sorgu ekranı ───────────────

export function readonlyUrl(): URL | null {
  const raw = process.env.READONLY_DATABASE_URL;
  if (!raw) return null;
  try { return new URL(raw); } catch { return null; }
}
const ROLE_RE = /^[a-z_][a-z0-9_]{0,62}$/;

export class QueryError extends Error {}

/** Sorgu kullanıcısını denetler, yoksa (izin varsa) açar ve sütun izinlerini şemaya göre kurar.
 *  Ana bağlantıyla çalışır; tablolar ana kullanıcıya ait olmalı. */
export async function ensureReadonlyRole(): Promise<{ role: string }> {
  const u = readonlyUrl();
  if (!u) throw new QueryError("Sorgu ekranı kapalı: sunucuda READONLY_DATABASE_URL tanımlı değil (README → Veri görüntüleyici)");
  const role = decodeURIComponent(u.username);
  const pass = decodeURIComponent(u.password);
  if (!ROLE_RE.test(role)) throw new QueryError("READONLY_DATABASE_URL kullanıcı adı yalnız küçük harf, rakam ve _ içermeli");
  const main = await db.$queryRawUnsafe<{ u: string; createrole: boolean }[]>(`SELECT current_user AS u, (SELECT rolsuper OR rolcreaterole FROM pg_roles WHERE rolname = current_user) AS createrole`);
  if (main[0]?.u === role) throw new QueryError("Sorgu kullanıcısı uygulamanın kendi kullanıcısından ayrı olmalı");
  let r = (await db.$queryRawUnsafe<{ rolsuper: boolean; rolcreaterole: boolean; rolcreatedb: boolean; rolbypassrls: boolean; rolreplication: boolean; rolcanlogin: boolean }[]>(`SELECT rolsuper, rolcreaterole, rolcreatedb, rolbypassrls, rolreplication, rolcanlogin FROM pg_roles WHERE rolname = $1`, role))[0];
  if (!r) {
    if (!main[0]?.createrole) throw new QueryError(`Veritabanında "${role}" kullanıcısı yok ve uygulama açamıyor. README → Veri görüntüleyici bölümündeki komutla açın.`);
    if (pass.length < 12) throw new QueryError("READONLY_DATABASE_URL şifresi en az 12 karakter olmalı");
    const sql = (await db.$queryRawUnsafe<{ s: string }[]>(`SELECT format('CREATE ROLE %I LOGIN PASSWORD %L NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS CONNECTION LIMIT 3', $1::text, $2::text) AS s`, role, pass))[0].s;
    await db.$executeRawUnsafe(sql);
    r = { rolsuper: false, rolcreaterole: false, rolcreatedb: false, rolbypassrls: false, rolreplication: false, rolcanlogin: true };
  }
  if (r.rolsuper || r.rolcreaterole || r.rolcreatedb || r.rolbypassrls || r.rolreplication) throw new QueryError(`"${role}" kullanıcısının yetkileri fazla (süper kullanıcı, rol / veritabanı açma ya da satır güvenliğini atlama). Yalnız okuma için yetkisiz bir kullanıcı gerekli.`);
  const member = await db.$queryRawUnsafe<{ g: string }[]>(`SELECT g.rolname AS g FROM pg_auth_members m JOIN pg_roles g ON g.oid = m.roleid JOIN pg_roles u ON u.oid = m.member WHERE u.rolname = $1`, role);
  if (member.length) throw new QueryError(`"${role}" kullanıcısı başka rollere üye (${member.map((m) => m.g).join(", ")}); o rollerin izinleri de gelir. Üyelikleri kaldırın.`);

  // Sütun izinleri: şema ya da kurallar değiştiyse baştan kurulur
  const s = await viewerSchema();
  const grants = Object.entries(s).map(([t, cols]) => [t, cols.filter((c) => !c.hidden && !(QUERY_ONLY_SECRET[t]?.includes(c.n))).map((c) => c.n)] as const);
  const hash = createHash("sha256").update(JSON.stringify([RULES_VERSION, role, dbSchema(), grants])).digest("hex");
  if ((await getSetting<string | null>("dbviewer.grants", null)) !== hash) {
    const sch = q(dbSchema()), rq = q(role);
    await db.$transaction(async (tx) => {
      await tx.$executeRawUnsafe(`REVOKE ALL ON ALL TABLES IN SCHEMA ${sch} FROM ${rq}`);
      await tx.$executeRawUnsafe(`REVOKE ALL ON ALL SEQUENCES IN SCHEMA ${sch} FROM ${rq}`);
      await tx.$executeRawUnsafe(`GRANT USAGE ON SCHEMA ${sch} TO ${rq}`);
      for (const [t, cols] of grants) if (cols.length) await tx.$executeRawUnsafe(`GRANT SELECT (${cols.map(q).join(", ")}) ON ${qt(t)} TO ${rq}`);
    }, { timeout: 60_000 });
    // Rol düzeyinde de salt okunur ve süre sınırlı (izin yoksa geç; her sorgu zaten salt okunur işlemde çalışır)
    for (const x of [`ALTER ROLE ${rq} SET default_transaction_read_only = on`, `ALTER ROLE ${rq} SET statement_timeout = '15s'`, `ALTER ROLE ${rq} SET idle_in_transaction_session_timeout = '30s'`]) await db.$executeRawUnsafe(x).catch(() => undefined);
    await setSetting("dbviewer.grants", hash);
  }
  return { role };
}

/** Her sorgu kendi bağlantısıyla çalışır ve bağlantı hemen kapanır: sorgunun oturumda bırakabileceği bir ayar ya da kilit
 *  bir sonraki sorguya geçmez. */
function roClient(): PrismaClient {
  const u = readonlyUrl()!;
  u.searchParams.set("connection_limit", "1");
  u.searchParams.set("pool_timeout", "5");
  u.searchParams.set("connect_timeout", "5");
  return new PrismaClient({ datasourceUrl: u.toString() });
}

export type QueryResult = { cols: string[]; rows: (string | null)[][]; truncated: boolean; ms: number };
export const MAX_ROWS = 500;
const TIMEOUT_S = 10;

/** Sayının yazıldığı hâli: tabloda olduğu gibi gösterilir (büyük sayılar yuvarlanmasın); iç içe JSON'da sayı olarak kalır. */
class NumLit { constructor(readonly src: string) {} toJSON() { return Number(this.src); } }

function cell(v: unknown): string | null {
  if (v == null) return null;
  const x = v instanceof NumLit ? v.src : typeof v === "object" ? JSON.stringify(maskJson(v)) : String(v);
  if (x.startsWith("enc:")) return MASK;
  return x.length > 1000 ? `${x.slice(0, 1000)}…` : x;
}

/** Satır JSON'u: sayılar yazıldığı gibi (büyük sayılarda yuvarlama olmasın) metin olarak alınır. */
function parseRow(text: string): Record<string, unknown> {
  return JSON.parse(text, function (this: unknown, _k: string, v: unknown, ctx?: { source?: string }) {
    return typeof v === "number" && ctx?.source ? new NumLit(ctx.source) : v;
  } as (k: string, v: unknown) => unknown);
}

function explain(e: unknown): string {
  const m = (e as Error)?.message ?? "";
  const line = ((/Message: `([^`]+)`/.exec(m)?.[1] ?? /ERROR: ([^\n]+)/.exec(m)?.[1] ?? m.split("\n").find((l) => l.trim()) ?? "").split("\n")[0].replace(/^ERROR:\s*/, "")).slice(0, 300);
  if (/permission denied for (column|table|relation|sequence|schema)/i.test(line)) return `İzin yok: ${line.replace(/^.*permission denied for /i, "")}. Gizli sütunlar (şifre, anahtar, kod gibi) ve gizli tablolar sorgu ekranına kapalı; SELECT * yerine sütun adlarını yazın.`;
  if (/statement timeout|canceling statement/i.test(line)) return `Sorgu ${TIMEOUT_S} saniyede bitmedi ve kesildi. Daha dar bir sorgu yazın (WHERE, LIMIT).`;
  if (/read-only transaction/i.test(line)) return "Yalnız okuma yapılabilir; kayıt ekleme, değiştirme ve silme kapalı.";
  if (/multiple commands|cannot insert multiple commands/i.test(line)) return "Tek sorgu yazın (noktalı virgülle birden çok komut çalışmaz).";
  if (/data-modifying statements|WITH clause containing a data-modifying/i.test(line)) return "Yalnız okuma yapılabilir; INSERT / UPDATE / DELETE kullanılamaz.";
  if (/syntax error/i.test(line)) return `Yazım hatası: ${line}. Sorgu SELECT, WITH ya da VALUES ile başlamalı.`;
  if (/Timed out fetching a new connection|pool/i.test(m)) return "Veritabanına bağlanılamadı (sorgu bağlantıları dolu); biraz sonra tekrar deneyin.";
  if (/password authentication failed|role .* does not exist/i.test(m)) return "Sorgu kullanıcısıyla bağlanılamadı (READONLY_DATABASE_URL şifresi ya da adı yanlış).";
  return line || "Sorgu çalışmadı";
}

/** Tek bir okuma sorgusu çalıştırır: salt okunur işlem, süre ve satır sınırı, yalnız okuma kullanıcısı. */
export async function runQuery(input: string): Promise<QueryResult> {
  let sql = input.replace(/\r/g, "").trim();
  while (sql.endsWith(";")) sql = sql.slice(0, -1).trimEnd();
  if (!sql) throw new QueryError("Sorgu boş");
  if (sql.length > 20_000) throw new QueryError("Sorgu çok uzun");
  await ensureReadonlyRole();
  const t0 = Date.now();
  const ro = roClient();
  try {
    const raw = await ro.$transaction(async (tx) => {
      await tx.$executeRawUnsafe("SET TRANSACTION READ ONLY");
      await tx.$executeRawUnsafe(`SET LOCAL statement_timeout = '${TIMEOUT_S}s'`);
      await tx.$executeRawUnsafe("SET LOCAL lock_timeout = '2s'");
      // Alt sorgu içine sarılır: yalnız SELECT / WITH / VALUES çalışır, satır sayısı sınırlanır; her satır JSON metni
      // olarak döner (her türden sütun okunabilsin)
      return tx.$queryRawUnsafe<{ r: string }[]>(`SELECT row_to_json(sorgu)::text AS r FROM (\n${sql}\n) AS sorgu LIMIT ${MAX_ROWS + 1}`);
    }, { timeout: (TIMEOUT_S + 5) * 1000, maxWait: 5000 });
    const truncated = raw.length > MAX_ROWS;
    const rows = raw.slice(0, MAX_ROWS).map((x) => parseRow(x.r));
    const cols = rows.length ? Object.keys(rows[0]) : [];
    return { cols, rows: rows.map((r) => cols.map((c) => cell(r[c]))), truncated, ms: Date.now() - t0 };
  } catch (e) {
    if (e instanceof QueryError) throw e;
    throw new QueryError(explain(e));
  } finally {
    await ro.$disconnect().catch(() => undefined);
  }
}
