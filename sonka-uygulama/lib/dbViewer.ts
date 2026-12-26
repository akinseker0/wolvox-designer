// Veri görüntüleyici (yalnız süper yönetici): tabloları ve kayıtları salt okunur listeler.
// Gizli alanlar görünmez: şifre özetleri, oturum / doğrulama kodları, anahtarlar, entegratör bilgileri.
// [MÜŞTERİ 2026-12-26] Elle SQL yazılan sorgu ekranı kaldırıldı; yalnız tablo listesi ve kayıt sayfaları var.
import "server-only";
import { db } from "./db";
import { canon, q, qt, readSchema, type ColInfo } from "./backup";

/** Bütünüyle gizli tablolar: tek kullanımlık kodlar, tarayıcı bildirim anahtarları. */
const HIDDEN_TABLES = new Set(["LoginOtp", "CustomerPortalOtp", "PushSubscription"]);
/** Adı bunlara benzeyen metin / JSON sütunları gizli. */
const SECRET_COL = /pass(word)?|hash|secret|token|api_?key|private_?key|merchant_?key|credential|^keys$|^totp|webhook/i;
/** Ayrıca gizli: entegrasyon ve santral yapılandırmaları (anahtarlar içinde), SMS hesap adı. */
const SECRET_COLS: Record<string, string[]> = { IntegrationSetting: ["config"], PbxSetting: ["config"], SmsProviderSetting: ["username"] };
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
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, /pass|secret|token|key|cred|sifre|parola/i.test(k) && x ? MASK : maskJson(x)]));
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
