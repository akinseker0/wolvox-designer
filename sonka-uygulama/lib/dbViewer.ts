// Veri görüntüleyici (yalnız süper yönetici): tabloları ve kayıtları salt okunur listeler; sorgu ekranı yalnız okuma
// yetkili ayrı bir veritabanı kullanıcısıyla (READONLY_DATABASE_URL) çalışır.
// Gizli alanlar iki yerde de görünmez: şifre özetleri, oturum / doğrulama kodları, anahtarlar, entegratör bilgileri.
// Sorgu kullanıcısına bu sütunlarda okuma izni hiç verilmez (sütun düzeyinde GRANT), yani sorgu yazılsa da okunamaz.
import "server-only";
import { PrismaClient } from "@prisma/client";
import { db } from "./db";
import { canon, q, qt, readSchema, type ColInfo } from "./backup";

/** Bütünüyle gizli tablolar: tek kullanımlık kodlar, tarayıcı bildirim anahtarları. */
const HIDDEN_TABLES = new Set(["LoginOtp", "CustomerPortalOtp", "PushSubscription"]);
/** Adı bunlara benzeyen metin / JSON sütunları gizli. */
const SECRET_COL = /pass(word)?|hash|secret|token|api_?key|private_?key|merchant_?key|credential|^keys$|^totp|webhook/i;
/** Ayrıca gizli: entegrasyon ve santral yapılandırmaları (anahtarlar içinde), SMS hesap adı. */
const SECRET_COLS: Record<string, string[]> = { IntegrationSetting: ["config"], PbxSetting: ["config"], SmsProviderSetting: ["username"] };
/** Yalnız sorgu ekranında gizli: ayar değerleri (içinde gizli anahtarlar olabilir). Tablo listesinde gizli olmayan
 *  ayarların değeri görünür; gizli ayar anahtarları (SECRET_SETTING) orada da maskelenir. */
const QUERY_ONLY_SECRET: Record<string, string[]> = { Setting: ["value"] };
const TEXTISH = /char|text|json|blob|enum|bytea|ARRAY|^_|USER-DEFINED|uuid|xml/i;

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
  // [MYSQL] Tahmini satır sayısı (InnoDB istatistiği)
  const est = await db.$queryRawUnsafe<{ relname: string; n: bigint | number | null }[]>(`SELECT TABLE_NAME AS relname, TABLE_ROWS AS n FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE()`);
  const n = new Map(est.map((r) => [canon(r.relname), Number(r.n)]));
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
    // [MYSQL] Türkçe harf düzeninde LIKE zaten büyük / küçük harf duyarsız
    where = `WHERE ${vis.map((c) => `CAST(${q(c.n)} AS CHAR) LIKE ?`).join(" OR ")}`;
  }
  const sortCol = vis.find((c) => c.n === o.sort) ?? vis.find((c) => c.n === "createdAt") ?? vis[0];
  const dir = o.dir === "asc" ? "ASC" : "DESC";
  const order = sortCol ? `ORDER BY (${q(sortCol.n)} IS NULL), ${q(sortCol.n)} ${dir}` : "";
  return db.$transaction(async (tx) => {
    // [MYSQL] süre sınırı: MySQL max_execution_time, MariaDB max_statement_time (hangisi varsa)
    await tx.$executeRawUnsafe("SET SESSION max_execution_time = 15000").catch(() => tx.$executeRawUnsafe("SET SESSION max_statement_time = 15").catch(() => undefined));
    const nParams = where ? vis.map(() => params[0]) : [];
    const total = Number((await tx.$queryRawUnsafe<{ c: bigint }[]>(`SELECT COUNT(*) AS c FROM ${qt(table)} ${where}`, ...nParams))[0]?.c ?? 0);
    const pages = Math.max(1, Math.ceil(total / size));
    const page = Math.min(Math.max(1, Math.floor(o.page ?? 1)), pages);
    const sel = vis.length ? vis.map((c) => `CAST(${q(c.n)} AS CHAR) AS ${q(c.n)}`).join(", ") : "NULL AS x";
    const raw = await tx.$queryRawUnsafe<Record<string, string | null>[]>(`SELECT ${sel} FROM ${qt(table)} ${where} ${order} LIMIT ${size} OFFSET ${(page - 1) * size}`, ...nParams);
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
// [MYSQL] Paylaşımlı hostingte ayrı okuma kullanıcısı açılamaz, sütun düzeyinde izin de verilemez. Bu yüzden sorgu,
// uygulamanın kendi bağlantısıyla ama ayrı, tek bağlantılı ve YALNIZ OKUMA oturumunda çalışır (SET SESSION TRANSACTION
// READ ONLY: INSERT / UPDATE / DELETE / tablo değişikliği veritabanınca reddedilir). Gizli alanlar iki katla korunur:
//  1) Sorgu metni taranır: gizli tablo (tek kullanımlık kodlar, bildirim anahtarları) ya da sorguda geçen bir tablonun gizli
//     sütunu (şifre özeti, anahtar, entegrasyon ayarı...) adıyla yazılmışsa sorgu çalışmaz. Bir sütun yalnız adıyla okunabilir.
//  2) Sonuçta gizli adlı sütunlar (SELECT * ile gelenler) maskelenir.
// Sorgu tek komut olmalı ve SELECT / WITH / TABLE / VALUES ile başlamalı.
// Dosya okuma / yazma, kilit ve sistem şemaları (mysql, performance_schema, sys) kapalı. Süre 10 sn, en çok 500 satır.

export function readonlyUrl(): URL | null {
  const raw = process.env.DATABASE_URL;
  if (!raw) return null;
  try { return new URL(raw); } catch { return null; }
}

export class QueryError extends Error {}

/** [MYSQL] Ayrı kullanıcı gerekmez; ekranın açılabildiğini bildirir. */
export async function ensureReadonlyRole(): Promise<{ role: string }> {
  if (!readonlyUrl()) throw new QueryError("Veritabanı adresi (DATABASE_URL) okunamadı");
  return { role: "yalnız okuma oturumu" };
}

/** Her sorgu kendi tek bağlantısıyla çalışır ve bağlantı hemen kapanır: oturum ayarı bir sonraki işe geçmez. */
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

/** Sayının yazıldığı hâli: tabloda olduğu gibi gösterilir; iç içe JSON'da sayı olarak kalır. */
class NumLit { constructor(readonly src: string) {} toJSON() { return Number(this.src); } }

function cell(v: unknown): string | null {
  if (v == null) return null;
  let x: string;
  if (v instanceof NumLit) x = v.src;
  else if (v instanceof Date) x = Number.isNaN(+v) ? "" : v.toISOString();
  else if (typeof v === "bigint") x = v.toString();
  else if (v instanceof Uint8Array) x = `(ikili veri, ${v.length} bayt)`;
  else if (typeof v === "object" && typeof (v as { toFixed?: unknown }).toFixed === "function" && typeof (v as { d?: unknown }).d !== "undefined") x = String(v); // Prisma Decimal
  else if (typeof v === "object") x = JSON.stringify(maskJson(v));
  else x = String(v);
  if (x.startsWith("enc:")) return MASK;
  if (/^\s*[{[]/.test(x)) { try { x = JSON.stringify(maskJson(JSON.parse(x))); } catch { /* düz metin */ } }
  return x.length > 1000 ? `${x.slice(0, 1000)}…` : x;
}

/** Sorgudaki adlar: düz sözcükler ve `ters tırnaklı` adlar (küçük harfe çevrilmiş). Metin sabitleri ve yorumlar atlanır. */
export function sqlNames(sql: string): Set<string> {
  const out = new Set<string>();
  let i = 0;
  while (i < sql.length) {
    const ch = sql[i];
    if (ch === "'" || ch === '"') { // metin sabiti
      const q = ch; i++;
      while (i < sql.length) { if (sql[i] === "\\") { i += 2; continue; } if (sql[i] === q) { if (sql[i + 1] === q) { i += 2; continue; } break; } i++; }
      i++; continue;
    }
    if (ch === "`") {
      let name = ""; i++;
      while (i < sql.length) { if (sql[i] === "`") { if (sql[i + 1] === "`") { name += "`"; i += 2; continue; } break; } name += sql[i]; i++; }
      i++; out.add(name.toLowerCase()); continue;
    }
    if (ch === "-" && sql[i + 1] === "-") { while (i < sql.length && sql[i] !== "\n") i++; continue; }
    if (ch === "#") { while (i < sql.length && sql[i] !== "\n") i++; continue; }
    if (ch === "/" && sql[i + 1] === "*") {
      // /*! ... */ MySQL'de çalıştırılır: yasak
      if (sql[i + 2] === "!" || sql[i + 2] === "M") throw new QueryError("Sorguda /*! ... */ biçiminde yorum kullanılamaz");
      const e = sql.indexOf("*/", i + 2); i = e < 0 ? sql.length : e + 2; continue;
    }
    if (/[A-Za-z0-9_$\u0080-\uffff]/.test(ch)) {
      let w = ""; while (i < sql.length && /[A-Za-z0-9_$\u0080-\uffff]/.test(sql[i])) w += sql[i++];
      out.add(w.toLowerCase()); continue;
    }
    i++;
  }
  return out;
}

const BLOCKED_WORDS: Record<string, string> = {
  into: "INTO (dosyaya ya da değişkene yazma)", outfile: "dosyaya yazma", dumpfile: "dosyaya yazma", load_file: "dosya okuma",
  get_lock: "kilit", release_lock: "kilit", release_all_locks: "kilit", benchmark: "BENCHMARK", sleep: "SLEEP",
  mysql: "sistem şeması (mysql)", performance_schema: "sistem şeması (performance_schema)", sys: "sistem şeması (sys)",
};

/** Sorgunun gizli bir tabloya / sütuna dokunup dokunmadığını denetler; dokunuyorsa açıklamalı hata verir. Sonuç maskesi için
 *  sorgudaki tabloların gizli sütun adlarını döndürür. */
async function guard(sql: string): Promise<Set<string>> {
  const names = sqlNames(sql);
  for (const w of names) if (BLOCKED_WORDS[w]) throw new QueryError(`Sorgu ekranında kullanılamaz: ${BLOCKED_WORDS[w]}. Yalnız okuma sorgusu yazın.`);
  if (/\bfor\s+(update|share)\b|\block\s+in\s+share\s+mode\b/i.test(sql)) throw new QueryError("Sorgu ekranında kilit (FOR UPDATE / FOR SHARE) kullanılamaz. Yalnız okuma sorgusu yazın.");
  const s = await readSchema();
  const masked = new Set<string>();
  for (const [t, cols] of Object.entries(s)) {
    if (!names.has(t.toLowerCase())) continue;
    if (HIDDEN_TABLES.has(t)) throw new QueryError(`${t} tablosu gizli (tek kullanımlık kodlar ve anahtarlar); sorgu ekranında okunamaz.`);
    for (const c of cols) {
      if (!(isSecret(t, c) || (QUERY_ONLY_SECRET[t]?.includes(c.n) ?? false))) continue;
      masked.add(c.n.toLowerCase());
      if (names.has(c.n.toLowerCase())) throw new QueryError(`${t}.${c.n} gizli bir sütun (şifre, anahtar, kod gibi); sorguda adıyla kullanılamaz. Başka sütunları adıyla yazın.`);
    }
  }
  return masked;
}

function explain(e: unknown): string {
  const m = (e as Error)?.message ?? "";
  const line = ((/Message: `([^`]+)`/.exec(m)?.[1] ?? m.split("\n").find((l) => l.trim()) ?? "").split("\n")[0]).slice(0, 300);
  if (/maximum statement execution time|max_statement_time|Query execution was interrupted/i.test(line)) return `Sorgu ${TIMEOUT_S} saniyede bitmedi ve kesildi. Daha dar bir sorgu yazın (WHERE, LIMIT).`;
  if (/READ ONLY transaction/i.test(line)) return "Yalnız okuma yapılabilir; kayıt ekleme, değiştirme ve silme kapalı.";
  if (/Duplicate column name/i.test(line)) return `Aynı adlı iki sütun var: ${line.replace(/^.*Duplicate column name /i, "")}. Birine AS ile farklı ad verin.`;
  if (/You have an error in your SQL syntax|syntax/i.test(line)) return `Yazım hatası: ${line.replace(/; check the manual.*?(near|$)/i, " · yakın:")}. Sorgu SELECT ya da WITH ile başlamalı.`;
  if (/doesn't exist|Unknown column|Unknown table/i.test(line)) return `${line}. Tablo ve sütun adlarını aşağıdaki listedeki gibi (büyük / küçük harf aynı) yazın.`;
  if (/Lock wait timeout/i.test(line)) return "Tablo şu anda kilitli; biraz sonra tekrar deneyin.";
  if (/Timed out fetching a new connection|pool/i.test(m)) return "Veritabanına bağlanılamadı; biraz sonra tekrar deneyin.";
  return line || "Sorgu çalışmadı";
}

/** Tek bir okuma sorgusu çalıştırır: yalnız okuma oturumu, gizli alan denetimi, süre ve satır sınırı. */
export async function runQuery(input: string): Promise<QueryResult> {
  let sql = input.replace(/\r/g, "").trim();
  while (sql.endsWith(";")) sql = sql.slice(0, -1).trimEnd();
  if (!sql) throw new QueryError("Sorgu boş");
  if (sql.length > 20_000) throw new QueryError("Sorgu çok uzun");
  if (sql.includes(";")) {
    // metin içindeki ; serbest; komut ayırıcı değil
    const bare = sql.replace(/'(?:[^'\\]|\\.|'')*'|"(?:[^"\\]|\\.|"")*"|`(?:[^`]|``)*`/g, "");
    if (bare.includes(";")) throw new QueryError("Tek sorgu yazın (noktalı virgülle birden çok komut çalışmaz).");
  }
  if (!/^\s*(\(|select\b|with\b|values\b|table\b)/i.test(sql.replace(/^(\s*(--[^\n]*\n|#[^\n]*\n|\/\*[\s\S]*?\*\/))*/, ""))) throw new QueryError("Sorgu SELECT ya da WITH ile başlamalı.");
  await ensureReadonlyRole();
  const masked = await guard(sql);
  const t0 = Date.now();
  const ro = roClient();
  try {
    await ro.$executeRawUnsafe("SET SESSION TRANSACTION READ ONLY");
    // süre sınırı: MySQL max_execution_time (ms), MariaDB max_statement_time (sn)
    await ro.$executeRawUnsafe(`SET SESSION max_execution_time = ${TIMEOUT_S * 1000}`).catch(() => ro.$executeRawUnsafe(`SET SESSION max_statement_time = ${TIMEOUT_S}`));
    await ro.$executeRawUnsafe("SET SESSION innodb_lock_wait_timeout = 2").catch(() => undefined);
    const ok = await ro.$queryRawUnsafe<{ ro: number | bigint }[]>("SELECT @@SESSION.transaction_read_only AS ro").catch(() => ro.$queryRawUnsafe<{ ro: number | bigint }[]>("SELECT @@SESSION.tx_read_only AS ro"));
    if (Number(ok[0]?.ro) !== 1) throw new QueryError("Yalnız okuma oturumu açılamadı; sorgu çalıştırılmadı.");
    // Satır sınırı oturumla verilir (sql_select_limit): sorgu alt sorguya sarılmaz, çünkü MariaDB alt sorgudaki ORDER BY'ı
    // yok sayar. Yazma komutlarını yalnız okuma oturumu, dosya / kilit işlerini yukarıdaki denetim reddeder.
    await ro.$executeRawUnsafe(`SET SESSION sql_select_limit = ${MAX_ROWS + 1}`);
    const raw = await ro.$queryRawUnsafe<Record<string, unknown>[]>(sql);
    const truncated = raw.length > MAX_ROWS;
    const rows = raw.slice(0, MAX_ROWS);
    const cols = rows.length ? Object.keys(rows[0]) : [];
    return { cols, rows: rows.map((r) => cols.map((c) => (masked.has(c.toLowerCase()) && r[c] != null ? MASK : cell(r[c])))), truncated, ms: Date.now() - t0 };
  } catch (e) {
    if (e instanceof QueryError) throw e;
    throw new QueryError(explain(e));
  } finally {
    await ro.$disconnect().catch(() => undefined);
  }
}
