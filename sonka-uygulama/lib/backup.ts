// Veritabanı yedeği ve geri yükleme. Dış program (pg_dump / pg_restore) gerekmez: veri uygulamanın kendi
// veritabanı bağlantısıyla okunur ve yazılır. Böylece demo (gömülü PostgreSQL), cPanel ve hazır PostgreSQL
// hizmetlerinde (Supabase, Neon) aynı şekilde çalışır.
//
// Dosya biçimi (.sonkayedek, sürüm 2):
//   "SONKAYEDEK2\n" | tuz (16) | iv (12) | şifre kontrolü (16) | AES-256-GCM şifreli içerik | etiket (16)
//   Anahtar scrypt(parola, tuz). Şifre kontrolü HMAC(anahtar, "sonka-yedek-kontrol")'un ilk 16 baytı: yanlış şifre
//   dosyanın tamamı okunmadan anlaşılır. Etiket bütün dosyanın bozulmadığını garanti eder.
//   İçerik art arda kayıtlardır: ad uzunluğu (u16) | ad | boyut (u64) | bayt. Adlar:
//     d/<Tablo>/<n>       tablonun n. parçası: gzip'li JSON dizi (en çok 1000 satır, row_to_json ile)
//     f/<klasör>/<dosya>  yüklenen dosya (fotoğraf, logo, belge), olduğu gibi
//     manifest.json       en sonda: tablo şeması, satır sayıları, her parçanın ve dosyanın SHA-256 özeti
// Eski biçim (SONKAYEDEK1, pg_dump içerir) tanınır ama uygulamadan yüklenmez (README → Yedek).
// Dosyayı uygulama dışında açmak için: node scripts/yedek-ac.mjs <dosya>
import "server-only";
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, scryptSync } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { chmod, copyFile, mkdir, mkdtemp, open, readdir, readFile, rename, rm, stat, unlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { PassThrough, Readable, type Writable } from "node:stream";
import { gunzipSync, gzipSync } from "node:zlib";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { UPLOAD_DIR } from "./upload";

export const MAGIC1 = Buffer.from("SONKAYEDEK1\n");
export const MAGIC2 = Buffer.from("SONKAYEDEK2\n");
const KDF = { N: 1 << 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 } as const;
const HEAD = MAGIC2.length + 16 + 12 + 16;
const CHUNK = 1000;
/** Şemayı anlatan tablolar yedeğe girmez: geri yüklemede sürüm kaydı bozulmasın. */
const SKIP = new Set(["_prisma_migrations", "_sonka_kurulum"]);
const TABLE_RE = /^[A-Za-z_][A-Za-z0-9_]{0,62}$/;
const FOLDER_RE = /^[a-z0-9-]{1,64}$/i;
const FILE_RE = /^[a-z0-9][a-z0-9.-]{0,127}$/i;

export type ColInfo = { n: string; t: string; nullable: boolean; def: boolean };
export type Manifest = {
  format: 2;
  createdAt: string;
  by: string;
  kind: string;
  schema: Record<string, ColInfo[]>;
  rows: Record<string, number>;
  sequences: Record<string, number | null>;
  chunks: { name: string; size: number; sha256: string }[];
  files: { name: string; size: number; sha256: string }[];
};

export const INFO_TABLES: [string, string][] = [
  ["Customer", "Müşteri"], ["WorkOrder", "İş emri"], ["Invoice", "Fatura"], ["Sale", "Satış"], ["Quote", "Teklif"],
  ["Product", "Ürün"], ["CashMovement", "Kasa / banka hareketi"], ["User", "Kullanıcı"],
];

// ─────────────── Genel ───────────────

/** Veritabanı şeması (DATABASE_URL'deki ?schema=, yoksa public). */
export function dbSchema(): string {
  try { return new URL(process.env.DATABASE_URL ?? "").searchParams.get("schema") || "public"; } catch { return "public"; }
}
export const q = (id: string) => `"${id.replace(/"/g, '""')}"`;
export const qt = (t: string) => `${q(dbSchema())}.${q(t)}`;
const sha = (b: Buffer) => createHash("sha256").update(b).digest("hex");
const deriveKey = (password: string, salt: Buffer) => scryptSync(password, salt, 32, KDF);
const checkOf = (key: Buffer) => createHmac("sha256", key).update("sonka-yedek-kontrol").digest().subarray(0, 16);

type Tx = Prisma.TransactionClient;

/** Tabloların sütunları (yalnız gerçek tablolar, sıra korunur). */
export async function readSchema(tx: Tx | typeof db = db): Promise<Record<string, ColInfo[]>> {
  const rows = await tx.$queryRawUnsafe<{ table_name: string; column_name: string; data_type: string; udt_name: string; is_nullable: string; column_default: string | null; is_generated: string }[]>(
    `SELECT c.table_name, c.column_name, c.data_type, c.udt_name, c.is_nullable, c.column_default, c.is_generated
       FROM information_schema.columns c
       JOIN information_schema.tables t ON t.table_schema = c.table_schema AND t.table_name = c.table_name AND t.table_type = 'BASE TABLE'
      WHERE c.table_schema = $1 ORDER BY c.table_name, c.ordinal_position`, dbSchema());
  const out: Record<string, ColInfo[]> = {};
  for (const r of rows) {
    if (SKIP.has(r.table_name) || r.is_generated === "ALWAYS") continue;
    (out[r.table_name] ??= []).push({ n: r.column_name, t: r.data_type === "USER-DEFINED" || r.data_type === "ARRAY" ? r.udt_name : r.data_type, nullable: r.is_nullable === "YES", def: r.column_default != null });
  }
  return out;
}

async function readSequences(tx: Tx): Promise<Record<string, number | null>> {
  const rows = await tx.$queryRawUnsafe<{ sequencename: string; last_value: bigint | null }[]>(`SELECT sequencename, last_value FROM pg_sequences WHERE schemaname = $1`, dbSchema());
  return Object.fromEntries(rows.map((r) => [r.sequencename, r.last_value == null ? null : Number(r.last_value)]));
}

// ─────────────── Yedek alma ───────────────

/** Kayıt yazıcı: kayıtları şifreleyip hedef akışa yazar (geri basıncı bekler). */
class Writer {
  private cipher;
  constructor(private out: Writable, password: string) {
    const salt = randomBytes(16), iv = randomBytes(12), key = deriveKey(password, salt);
    this.cipher = createCipheriv("aes-256-gcm", key, iv);
    this.head = Buffer.concat([MAGIC2, salt, iv, checkOf(key)]);
  }
  private head: Buffer | null;
  private async raw(b: Buffer): Promise<void> {
    if (this.head) { const h = this.head; this.head = null; await this.raw(h); }
    if (!b.length) return;
    if (this.out.destroyed) throw new Error("Bağlantı kesildi");
    if (!this.out.write(b)) {
      await new Promise<void>((res, rej) => {
        const d = () => { this.out.off("error", e); this.out.off("close", c); res(); };
        const e = (x: Error) => { this.out.off("drain", d); this.out.off("close", c); rej(x); };
        const c = () => { this.out.off("drain", d); this.out.off("error", e); rej(new Error("Bağlantı kesildi")); };
        this.out.once("drain", d); this.out.once("error", e); this.out.once("close", c);
      });
    }
  }
  private async enc(b: Buffer) { await this.raw(this.cipher.update(b)); }
  private async header(name: string, size: number) {
    const n = Buffer.from(name, "utf8"), h = Buffer.alloc(2 + n.length + 8);
    h.writeUInt16BE(n.length, 0); n.copy(h, 2); h.writeBigUInt64BE(BigInt(size), 2 + n.length);
    await this.enc(h);
  }
  async record(name: string, data: Buffer) { await this.header(name, data.length); await this.enc(data); }
  /** Dosyayı akışla yazar; okurken özetini çıkarır. Boyut okuma sırasında değişirse hata verir. */
  async file(name: string, full: string, size: number): Promise<string> {
    await this.header(name, size);
    const h = createHash("sha256");
    let got = 0;
    for await (const c of createReadStream(full)) {
      const b = c as Buffer;
      got += b.length;
      if (got > size) throw new Error(`${name} yedek alınırken değişti`);
      h.update(b); await this.enc(b);
    }
    if (got !== size) throw new Error(`${name} yedek alınırken değişti`);
    return h.digest("hex");
  }
  async finish() { await this.raw(this.cipher.final()); await this.raw(this.cipher.getAuthTag()); }
}

/** Yüklenen dosyalar: UPLOAD_DIR/<klasör>/<dosya> (tek kat, uygulamanın kendi adlandırması). */
async function listUploads(): Promise<{ name: string; full: string }[]> {
  const out: { name: string; full: string }[] = [];
  let folders: string[] = [];
  try { folders = await readdir(UPLOAD_DIR); } catch { return out; }
  for (const f of folders) {
    if (!FOLDER_RE.test(f)) continue;
    let names: string[] = [];
    try { names = await readdir(path.join(UPLOAD_DIR, f)); } catch { continue; }
    for (const n of names) if (FILE_RE.test(n)) out.push({ name: `f/${f}/${n}`, full: path.join(UPLOAD_DIR, f, n) });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

export type BackupOpts = { password: string; by: string; kind: string; files?: boolean };

/** Tüm veriyi (ve istenirse yüklenen dosyaları) şifreli yedek olarak out'a yazar. Okuma tek bir anlık görüntüden yapılır. */
export async function writeBackup(out: Writable, o: BackupOpts): Promise<Manifest> {
  if (o.password.length < 8) throw new Error("Yedek şifresi en az 8 karakter olmalı");
  const w = new Writer(out, o.password);
  const m: Manifest = { format: 2, createdAt: new Date().toISOString(), by: o.by, kind: o.kind, schema: {}, rows: {}, sequences: {}, chunks: [], files: [] };
  await db.$transaction(async (tx) => {
    await tx.$executeRawUnsafe("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY");
    m.schema = await readSchema(tx);
    m.sequences = await readSequences(tx);
    for (const t of Object.keys(m.schema)) {
      if (!TABLE_RE.test(t)) throw new Error(`Tablo adı beklenmedik: ${t}`);
      let n = 0, rows = 0;
      for (;;) {
        const r = await tx.$queryRawUnsafe<{ j: string; c: number }[]>(
          `SELECT coalesce(json_agg(x), '[]')::text AS j, count(*)::int AS c FROM (SELECT * FROM ${qt(t)} ORDER BY ctid LIMIT ${CHUNK} OFFSET ${n * CHUNK}) x`);
        const c = r[0]?.c ?? 0;
        if (!c) break;
        const gz = gzipSync(Buffer.from(r[0].j, "utf8"));
        const name = `d/${t}/${n}`;
        await w.record(name, gz);
        m.chunks.push({ name, size: gz.length, sha256: sha(gz) });
        rows += c; n++;
        if (c < CHUNK) break;
      }
      m.rows[t] = rows;
    }
  }, { timeout: 60 * 60_000, maxWait: 30_000 });
  if (o.files !== false) {
    for (const f of await listUploads()) {
      // listeleme ile okuma arasında silinmiş olabilir: atla
      const s = await stat(f.full).catch(() => null);
      if (!s?.isFile()) continue;
      const h = await w.file(f.name, f.full, s.size);
      m.files.push({ name: f.name, size: s.size, sha256: h });
    }
  }
  await w.record("manifest.json", Buffer.from(JSON.stringify(m), "utf8"));
  await w.finish();
  return m;
}

/** İndirme için akış: hata olursa akış hatayla biter (tarayıcıda indirme yarım kalır, sağlam görünen bozuk dosya oluşmaz). */
export function backupStream(o: BackupOpts, onDone?: (e: Error | null, m?: Manifest) => void): ReadableStream<Uint8Array> {
  const pt = new PassThrough();
  writeBackup(pt, o).then((m) => { pt.end(); onDone?.(null, m); }, (e) => { pt.destroy(e as Error); onDone?.(e as Error); });
  return Readable.toWeb(pt) as unknown as ReadableStream<Uint8Array>;
}

/** Sunucudaki yedek klasörü: BACKUP_DIR, yoksa ~/sonka-yedek. */
export function backupDir() {
  return path.resolve(process.env.BACKUP_DIR || path.join(process.env.HOME || process.env.USERPROFILE || ".", "sonka-yedek"));
}

const NAME_RE = /^sonka-[A-Za-z0-9-]+\.sonkayedek$/;
export const isServerBackupName = (n: string) => NAME_RE.test(n);

export async function serverBackups(): Promise<{ name: string; size: number; at: Date }[]> {
  try {
    const dir = backupDir();
    const names = (await readdir(dir)).filter(isServerBackupName);
    const rows = await Promise.all(names.map(async (name) => { const s = await stat(path.join(dir, name)); return { name, size: s.size, at: s.mtime }; }));
    return rows.sort((a, b) => +b.at - +a.at);
  } catch { return []; }
}

export type Saved = { name: string; full: string; size: number; manifest: Manifest };

/** Yedeği sunucudaki yedek klasörüne yazar (önce .tmp, bitince yeniden adlandırılır). Dosya adını döner. */
export async function saveServerBackup(prefix: string, password: string, byName: string, files = true): Promise<string> {
  return (await saveServerBackupFull(prefix, password, byName, files)).name;
}

export async function saveServerBackupFull(prefix: string, password: string, byName: string, files = true): Promise<Saved> {
  const dir = backupDir();
  const stamp = new Intl.DateTimeFormat("sv", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" }).format(new Date()).replace(/[-: ]/g, "").replace(/^(\d{8})/, "$1-");
  const name = `sonka-${prefix}-${stamp}-${randomBytes(2).toString("hex")}.sonkayedek`;
  const full = path.join(dir, name), tmp = `${full}.tmp`;
  try {
    await mkdir(dir, { recursive: true, mode: 0o700 });
    const ws = createWriteStream(tmp, { mode: 0o600 });
    const closed = new Promise<void>((res, rej) => { ws.on("close", () => res()); ws.on("error", rej); });
    let manifest: Manifest;
    try { manifest = await writeBackup(ws, { password, by: byName, kind: prefix, files }); }
    finally { ws.end(); }
    await closed;
    await rename(tmp, full);
    return { name, full, size: (await stat(full)).size, manifest };
  } catch (e) {
    await unlink(tmp).catch(() => undefined);
    throw new Error(`Yedek alınamadı: ${errLine(e)}`);
  }
}

// ─────────────── Yedeği açma ───────────────

export class BackupError extends Error {}

/** Prisma / PostgreSQL hata metninden okunur tek satır. */
export function errLine(e: unknown): string {
  const m = (e as Error)?.message ?? String(e);
  const pg = /Message: `(?:ERROR: )?([^`]+)`/.exec(m)?.[1];
  return (pg ?? m.split("\n").map((l) => l.trim()).find(Boolean) ?? "bilinmeyen hata").slice(0, 300);
}

/** Kaydın diskteki karşılığı: ad doğrulanır, klasör dışına çıkamaz. */
function recordPath(dir: string, name: string): string {
  if (name === "manifest.json") return path.join(dir, "manifest.json");
  let m = /^d\/([^/]+)\/(\d{1,9})$/.exec(name);
  if (m && TABLE_RE.test(m[1])) return path.join(dir, "d", `${m[1]}.${m[2]}`);
  m = /^f\/([^/]+)\/([^/]+)$/.exec(name);
  if (m && FOLDER_RE.test(m[1]) && FILE_RE.test(m[2])) return path.join(dir, "f", m[1], m[2]);
  throw new BackupError("Yedek dosyası bozuk (beklenmeyen kayıt)");
}

export type Opened = { dir: string; manifest: Manifest };

/** Dosyanın biçimi: 2 (bu sürüm), 1 (eski, pg_dump), 0 (Sonka yedeği değil). */
export async function backupFormat(file: string): Promise<0 | 1 | 2> {
  const fh = await open(file, "r");
  try {
    const b = Buffer.alloc(MAGIC2.length);
    await fh.read(b, 0, b.length, 0);
    return b.equals(MAGIC2) ? 2 : b.equals(MAGIC1) ? 1 : 0;
  } finally { await fh.close(); }
}

/** Yedeği geçici klasöre açar ve doğrular: şifre, şifreleme etiketi, her parçanın ve dosyanın özeti.
 *  Veritabanına dokunmaz. Klasör iş bitince closeBackup ile silinmelidir. */
export async function openBackup(file: string, password: string): Promise<Opened> {
  const fmt = await backupFormat(file);
  if (fmt === 0) throw new BackupError("Bu bir Sonka yedek dosyası (.sonkayedek) değil");
  if (fmt === 1) throw new BackupError("Bu yedek eski biçimde (uygulamanın önceki sürümü). Uygulamadan yüklenmez; README → Yedekleme bölümündeki sunucu adımlarıyla yüklenir.");
  const { size } = await stat(file);
  if (size < HEAD + 16) throw new BackupError("Yedek dosyası bozuk (çok kısa)");
  const fh = await open(file, "r");
  const head = Buffer.alloc(HEAD), tag = Buffer.alloc(16);
  try { await fh.read(head, 0, HEAD, 0); await fh.read(tag, 0, 16, size - 16); } finally { await fh.close(); }
  let o = MAGIC2.length;
  const salt = head.subarray(o, (o += 16)), iv = head.subarray(o, (o += 12)), check = head.subarray(o, (o += 16));
  const key = deriveKey(password, salt);
  if (!checkOf(key).equals(check)) throw new BackupError("Yedek şifresi yanlış");
  const d = createDecipheriv("aes-256-gcm", key, iv);
  d.setAuthTag(tag);

  const dir = await mkdtemp(path.join(tmpdir(), "sonka-yedek-"));
  type Cur = { name: string; left: number; size: number; h: ReturnType<typeof createHash>; ws: ReturnType<typeof createWriteStream> };
  try {
    let buf: Buffer = Buffer.alloc(0);
    let cur: Cur | null = null;
    const seen = new Map<string, { size: number; sha256: string }>();
    const finishCur = async (c: Cur) => {
      await new Promise<void>((res, rej) => { c.ws.once("error", rej); c.ws.end(() => res()); });
      seen.set(c.name, { size: c.size, sha256: c.h.digest("hex") });
    };
    const feed = async (chunk: Buffer) => {
      buf = buf.length ? Buffer.concat([buf, chunk]) : chunk;
      for (;;) {
        if (cur) {
          if (!buf.length) return;
          const c: Cur = cur;
          const take = Math.min(c.left, buf.length);
          const part = buf.subarray(0, take);
          c.h.update(part);
          if (!c.ws.write(part)) await new Promise<void>((r) => c.ws.once("drain", () => r()));
          c.left -= take; buf = buf.subarray(take);
          if (c.left === 0) { cur = null; await finishCur(c); }
          continue;
        }
        if (buf.length < 2) return;
        const nl = buf.readUInt16BE(0);
        if (buf.length < 2 + nl + 8) return;
        const name = buf.subarray(2, 2 + nl).toString("utf8");
        const sz = Number(buf.readBigUInt64BE(2 + nl));
        if (!Number.isSafeInteger(sz) || sz > size) throw new BackupError("Yedek dosyası bozuk (kayıt boyutu)");
        if (seen.has(name)) throw new BackupError("Yedek dosyası bozuk (tekrarlanan kayıt)");
        const p = recordPath(dir, name);
        await mkdir(path.dirname(p), { recursive: true });
        buf = buf.subarray(2 + nl + 8);
        const c: Cur = { name, left: sz, size: sz, h: createHash("sha256"), ws: createWriteStream(p, { mode: 0o600 }) };
        if (sz === 0) await finishCur(c); else cur = c;
      }
    };
    for await (const c of createReadStream(file, { start: HEAD, end: size - 17 })) await feed(d.update(c as Buffer));
    let last: Buffer;
    try { last = d.final(); } catch { throw new BackupError("Yedek dosyası bozuk ya da yarım kalmış (bütünlük denetimi geçmedi)"); }
    await feed(last);
    if (cur || buf.length) throw new BackupError("Yedek dosyası yarım kalmış");
    if (!seen.has("manifest.json")) throw new BackupError("Yedek dosyası yarım kalmış (içerik listesi yok)");
    const manifest = JSON.parse(await readFile(path.join(dir, "manifest.json"), "utf8")) as Manifest;
    if (manifest.format !== 2) throw new BackupError("Bu yedek uygulamanın daha yeni bir sürümünden; önce uygulamayı güncelleyin");
    for (const c of [...manifest.chunks, ...manifest.files]) {
      const s = seen.get(c.name);
      if (!s || s.size !== c.size || s.sha256 !== c.sha256) throw new BackupError(`Yedek dosyası bozuk (${c.name} özeti tutmuyor)`);
    }
    if (seen.size !== manifest.chunks.length + manifest.files.length + 1) throw new BackupError("Yedek dosyası bozuk (listede olmayan kayıt)");
    for (const t of Object.keys(manifest.schema)) if (!TABLE_RE.test(t)) throw new BackupError("Yedek dosyası bozuk (tablo adı)");
    return { dir, manifest };
  } catch (e) {
    await rm(dir, { recursive: true, force: true });
    throw e;
  }
}

export const closeBackup = (o: Opened | null | undefined) => (o ? rm(o.dir, { recursive: true, force: true }) : Promise.resolve());

// ─────────────── Uyumluluk ───────────────

export type Compat = {
  ok: boolean;
  /** yedekte olup şimdiki uygulamada olmayan tablo / sütun: yedek daha yeni sürümden */
  newer: string[];
  /** şimdiki uygulamada olup yedekte olmayan, boş bırakılamayan sütun: yedek çok eski */
  blocking: string[];
  /** tür değişikliği */
  changed: string[];
  /** yedekte olmayan (yüklemeden sonra boş kalacak) tablolar ve varsayılanla dolacak sütunlar */
  older: string[];
};

export function compare(backup: Record<string, ColInfo[]>, current: Record<string, ColInfo[]>): Compat {
  const r: Compat = { ok: true, newer: [], blocking: [], changed: [], older: [] };
  for (const [t, cols] of Object.entries(backup)) {
    const cur = current[t];
    if (!cur) { r.newer.push(t); continue; }
    const cm = new Map(cur.map((c) => [c.n, c]));
    for (const c of cols) {
      const k = cm.get(c.n);
      if (!k) r.newer.push(`${t}.${c.n}`);
      else if (k.t !== c.t) r.changed.push(`${t}.${c.n} (${c.t} → ${k.t})`);
    }
    const bm = new Set(cols.map((c) => c.n));
    for (const c of cur) if (!bm.has(c.n)) (c.nullable || c.def ? r.older : r.blocking).push(`${t}.${c.n}`);
  }
  for (const t of Object.keys(current)) if (!backup[t]) r.older.push(t);
  r.ok = !r.newer.length && !r.blocking.length && !r.changed.length;
  return r;
}

export type Summary = {
  createdAt: string; by: string; kind: string; counts: { label: string; count: number }[];
  tables: number; rows: number; files: number; fileBytes: number; compat: Compat;
};

export async function summarize(o: Opened): Promise<Summary> {
  const m = o.manifest;
  return {
    createdAt: m.createdAt, by: m.by, kind: m.kind,
    counts: INFO_TABLES.filter(([t]) => t in m.rows).map(([t, label]) => ({ label, count: m.rows[t] })),
    tables: Object.keys(m.schema).length, rows: Object.values(m.rows).reduce((a, b) => a + b, 0),
    files: m.files.length, fileBytes: m.files.reduce((a, f) => a + f.size, 0),
    compat: compare(m.schema, await readSchema()),
  };
}

/** Şimdiki verinin aynı başlıklardaki sayıları (onay ekranında "şimdi / yedekte" karşılaştırması için). */
export async function currentCounts(): Promise<{ label: string; count: number }[]> {
  const schema = await readSchema();
  const out: { label: string; count: number }[] = [];
  for (const [t, label] of INFO_TABLES) {
    if (!schema[t]) continue;
    const r = await db.$queryRawUnsafe<{ c: number }[]>(`SELECT count(*)::int AS c FROM ${qt(t)}`);
    out.push({ label, count: r[0]?.c ?? 0 });
  }
  return out;
}

// ─────────────── Geri yükleme ───────────────

/** Açılmış yedeği veritabanına yükler. Tek işlem: herhangi bir adım hata verirse veritabanı olduğu gibi kalır.
 *  Yabancı anahtarlar yüklemeden önce kaldırılıp sonra yeniden eklenir (eklenirken bütün veri yeniden denetlenir).
 *  Yedekte olmayan yeni sütunlar varsayılan değerleriyle dolar; yedekte olmayan yeni tablolar boş kalır. */
export async function restoreDatabase(o: Opened, keepSettings: string[] = []): Promise<void> {
  const m = o.manifest;
  const byTable = new Map<string, string[]>();
  for (const c of m.chunks) {
    const t = c.name.split("/")[1];
    if (!byTable.has(t)) byTable.set(t, []);
    byTable.get(t)!.push(c.name);
  }
  await db.$transaction(async (tx) => {
    const current = await readSchema(tx);
    if (!compare(m.schema, current).ok) throw new BackupError("Yedek bu sürümle uyumlu değil; hiçbir şey değişmedi");
    const sch = dbSchema();
    await tx.$executeRawUnsafe("SET LOCAL lock_timeout = '30s'");
    const fks = await tx.$queryRawUnsafe<{ tbl: string; conname: string; def: string }[]>(
      `SELECT cl.relname AS tbl, co.conname, pg_get_constraintdef(co.oid) AS def
         FROM pg_constraint co JOIN pg_class cl ON cl.oid = co.conrelid JOIN pg_namespace n ON n.oid = cl.relnamespace
        WHERE co.contype = 'f' AND n.nspname = $1 ORDER BY cl.relname, co.conname`, sch);
    // Yedekleme ayarları gibi bazı ayarlar yedekteki eski hâline dönmesin
    const keep = current.Setting && keepSettings.length
      ? (await tx.$queryRawUnsafe<{ j: string }[]>(`SELECT coalesce(json_agg(s), '[]')::text AS j FROM ${qt("Setting")} s WHERE s."key" = ANY($1::text[])`, keepSettings))[0]?.j ?? "[]"
      : "[]";
    for (const f of fks) await tx.$executeRawUnsafe(`ALTER TABLE ${qt(f.tbl)} DROP CONSTRAINT ${q(f.conname)}`);
    const tables = Object.keys(current);
    if (tables.length) await tx.$executeRawUnsafe(`TRUNCATE ${tables.map(qt).join(", ")}`);
    for (const [t, cols] of Object.entries(m.schema)) {
      const curCols = new Set(current[t].map((c) => c.n));
      const use = cols.map((c) => c.n).filter((c) => curCols.has(c)).map(q).join(", ");
      const names = (byTable.get(t) ?? []).sort((a, b) => Number(a.split("/")[2]) - Number(b.split("/")[2]));
      let n = 0;
      for (const name of names) {
        const json = gunzipSync(await readFile(recordPath(o.dir, name))).toString("utf8");
        n += await tx.$executeRawUnsafe(`INSERT INTO ${qt(t)} (${use}) SELECT ${use} FROM json_populate_recordset(NULL::${qt(t)}, $1::json)`, json);
      }
      if (n !== (m.rows[t] ?? 0)) throw new BackupError(`${t} tablosunda ${m.rows[t]} satır beklenirken ${n} yüklendi`);
    }
    if (keep !== "[]") {
      await tx.$executeRawUnsafe(`DELETE FROM ${qt("Setting")} WHERE "key" = ANY($1::text[])`, keepSettings);
      await tx.$executeRawUnsafe(`INSERT INTO ${qt("Setting")} SELECT * FROM json_populate_recordset(NULL::${qt("Setting")}, $1::json)`, keep);
    }
    for (const f of fks) await tx.$executeRawUnsafe(`ALTER TABLE ${qt(f.tbl)} ADD CONSTRAINT ${q(f.conname)} ${f.def}`);
    const seqs = await readSequences(tx);
    for (const s of Object.keys(seqs)) {
      if (!(s in m.sequences)) continue;
      const v = m.sequences[s];
      await tx.$queryRawUnsafe(`SELECT setval($1::regclass, $2::bigint, $3::boolean)::text`, `${q(sch)}.${q(s)}`, v ?? 1, v != null);
    }
  }, { timeout: 60 * 60_000, maxWait: 60_000 });
}

/** Yedekteki dosyaları yükleme klasörüne kopyalar (var olanın üstüne yazar, yedekte olmayanı silmez). */
export async function restoreFiles(o: Opened): Promise<number> {
  let n = 0;
  for (const f of o.manifest.files) {
    const [, folder, name] = f.name.split("/");
    if (!FOLDER_RE.test(folder) || !FILE_RE.test(name)) continue;
    await mkdir(path.join(UPLOAD_DIR, folder), { recursive: true });
    const target = path.join(UPLOAD_DIR, folder, name), tmp = `${target}.geri-${randomBytes(4).toString("hex")}`;
    await copyFile(recordPath(o.dir, f.name), tmp);
    await chmod(tmp, 0o644);
    await rename(tmp, target);
    n++;
  }
  return n;
}

/** Tarayıcıdan gelen dosyayı geçici dosyaya akışla yazar. */
export async function uploadToTemp(file: File): Promise<string> {
  const p = path.join(tmpdir(), `sonka-gelen-${randomBytes(8).toString("hex")}.sonkayedek`);
  const ws = createWriteStream(p, { mode: 0o600 });
  try {
    for await (const c of file.stream() as unknown as AsyncIterable<Uint8Array>) if (!ws.write(c)) await new Promise<void>((r) => ws.once("drain", () => r()));
  } finally { await new Promise<void>((r) => ws.end(() => r())); }
  return p;
}

/** Eski yedekleri siler: keepDays'ten eski olanlar; en yeni keepMin gece yedeği her durumda kalır. */
export async function pruneServerBackups(keepDays: number, keepMin = 3): Promise<number> {
  const list = await serverBackups();
  const cutoff = Date.now() - keepDays * 86400_000;
  let nightly = 0, n = 0;
  for (const f of list) {
    if (f.name.startsWith("sonka-gece-") && nightly++ < keepMin) continue;
    if (+f.at >= cutoff) continue;
    await unlink(path.join(backupDir(), f.name)).catch(() => undefined);
    n++;
  }
  return n;
}
