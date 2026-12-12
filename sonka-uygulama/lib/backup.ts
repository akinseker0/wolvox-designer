// Veritabanı yedeği: pg_dump (özel biçim, pg_restore ile geri yüklenir) + parolayla şifreleme.
// Dosya biçimi (.sonkayedek): "SONKAYEDEK1\n" | tuz (16) | iv (12) | AES-256-GCM şifreli pg_dump | etiket (16).
// Anahtar: scrypt(parola, tuz). Açmak için: node scripts/yedek-ac.mjs <dosya> (parola sorulur).
import "server-only";
import { spawn } from "node:child_process";
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto";
import { createWriteStream } from "node:fs";
import { mkdir, readdir, rename, stat, unlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream as WebStream } from "node:stream/web";
import { db } from "./db";
import path from "node:path";

export const MAGIC = Buffer.from("SONKAYEDEK1\n");

/** DATABASE_URL'den pg_dump bağlantısı. Parola komut satırına değil ortam değişkenine konur. */
export function pgEnv() {
  const u = new URL(process.env.DATABASE_URL ?? "");
  const schema = u.searchParams.get("schema");
  return {
    env: { ...process.env, PGHOST: u.hostname || "localhost", PGPORT: u.port || "5432", PGUSER: decodeURIComponent(u.username), PGPASSWORD: decodeURIComponent(u.password), PGDATABASE: decodeURIComponent(u.pathname.slice(1)), PGCONNECT_TIMEOUT: "10" },
    args: ["--format=custom", "--no-owner", "--no-acl", ...(schema && schema !== "public" ? [`--schema=${schema}`] : [])],
  };
}

/** pg_dump çalışıyor ve veritabanına bağlanabiliyor mu (yedek indirmeden önce). */
export function pgDumpReady(): Promise<true | string> {
  const { env } = pgEnv();
  return new Promise((res) => {
    const p = spawn(process.env.PG_DUMP_PATH || "pg_dump", ["--version"], { env, stdio: "ignore" });
    p.on("error", () => res("Sunucuda pg_dump bulunamadı; .env içinde PG_DUMP_PATH ile yolunu yazın ya da barındırma firmasına sorun"));
    p.on("close", (c) => res(c === 0 ? true : "pg_dump çalıştırılamadı"));
  });
}

/** Şifreli yedek akışı. pg_dump bulunamazsa ya da hata verirse akış hatayla biter. */
export function encryptedDump(password: string): ReadableStream<Uint8Array> {
  const salt = randomBytes(16), iv = randomBytes(12);
  const key = scryptSync(password, salt, 32, { N: 1 << 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const { env, args } = pgEnv();
  const bin = process.env.PG_DUMP_PATH || "pg_dump";
  return new ReadableStream({
    start(ctrl) {
      ctrl.enqueue(new Uint8Array(Buffer.concat([MAGIC, salt, iv])));
      const p = spawn(bin, args, { env, stdio: ["ignore", "pipe", "pipe"] });
      let err = "";
      p.stdout.on("data", (b: Buffer) => { const c = cipher.update(b); if (c.length) ctrl.enqueue(new Uint8Array(c)); });
      p.stderr.on("data", (b: Buffer) => { err += b.toString().slice(0, 2000); });
      p.on("error", (e) => ctrl.error(new Error(`pg_dump çalıştırılamadı: ${e.message}`)));
      p.on("close", (code) => {
        if (code !== 0) return ctrl.error(new Error(`pg_dump hata verdi (${code}): ${err.split("\n")[0]}`));
        const fin = cipher.final();
        if (fin.length) ctrl.enqueue(new Uint8Array(fin));
        ctrl.enqueue(new Uint8Array(cipher.getAuthTag()));
        ctrl.close();
      });
    },
  });
}

/** Sunucudaki gece yedekleri (scripts/yedek.sh). Klasör: BACKUP_DIR, yoksa ~/sonka-yedek. */
export function backupDir() {
  return path.resolve(process.env.BACKUP_DIR || path.join(process.env.HOME || ".", "sonka-yedek"));
}

export async function serverBackups(): Promise<{ name: string; size: number; at: Date }[]> {
  try {
    const dir = backupDir();
    const names = (await readdir(dir)).filter((n) => /^sonka-[\w.-]+\.(dump|tar\.gz|sonkayedek)(\.enc)?$/.test(n));
    const rows = await Promise.all(names.map(async (name) => { const s = await stat(path.join(dir, name)); return { name, size: s.size, at: s.mtime }; }));
    return rows.sort((a, b) => +b.at - +a.at).slice(0, 30);
  } catch { return []; }
}

// ─────────────── Yedek bilgisi, sunucuya yedek, geri yükleme ───────────────

const KDF = { N: 1 << 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 } as const;
export type BackupInfo = { at: string; by: string; counts: Record<string, number> };
export const INFO_LABELS: Record<string, string> = {
  customers: "Müşteri", workOrders: "İş emri", sales: "Satış", quotes: "Teklif", products: "Ürün", cashMovements: "Kasa/banka hareketi", users: "Kullanıcı",
};

/** Yedekten hemen önce kim aldığını ve kayıt sayılarını Setting'e yazar; böylece bilgi yedeğin içinde taşınır. */
export async function stampBackupInfo(byName: string) {
  const [customers, workOrders, sales, quotes, products, cashMovements, users] = await Promise.all([
    db.customer.count(), db.workOrder.count(), db.sale.count(), db.quote.count(), db.product.count(), db.cashMovement.count(), db.user.count(),
  ]);
  const value: BackupInfo = { at: new Date().toISOString(), by: byName, counts: { customers, workOrders, sales, quotes, products, cashMovements, users } };
  await db.setting.upsert({ where: { key: "backup.info" }, update: { value }, create: { key: "backup.info", value } });
}

/** Şifreli yedeği sunucudaki yedek klasörüne yazar (silme / geri yükleme öncesi). Dosya adını döner. */
export async function saveServerBackup(prefix: string, password: string, byName: string): Promise<string> {
  const ready = await pgDumpReady();
  if (ready !== true) throw new Error(ready);
  await stampBackupInfo(byName);
  const dir = backupDir();
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const stamp = new Intl.DateTimeFormat("sv", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" }).format(new Date()).replace(/[-: ]/g, "").replace(/^(\d{8})/, "$1-");
  const name = `sonka-${prefix}-${stamp}-${randomBytes(2).toString("hex")}.sonkayedek`;
  const tmp = path.join(dir, `${name}.tmp`);
  try {
    await pipeline(Readable.fromWeb(encryptedDump(password) as unknown as WebStream<Uint8Array>), createWriteStream(tmp, { mode: 0o600 }));
    await rename(tmp, path.join(dir, name));
  } catch (e) {
    await unlink(tmp).catch(() => undefined);
    throw new Error(`Yedek alınamadı: ${(e as Error).message}`);
  }
  return name;
}

/** .sonkayedek dosyasını açar; şifre yanlışsa ya da dosya bozuksa null. */
export function decryptBackup(buf: Buffer, password: string): Buffer | null {
  if (buf.length < MAGIC.length + 44 || !buf.subarray(0, MAGIC.length).equals(MAGIC)) return null;
  let o = MAGIC.length;
  const salt = buf.subarray(o, (o += 16)), iv = buf.subarray(o, (o += 12));
  const tag = buf.subarray(buf.length - 16), data = buf.subarray(o, buf.length - 16);
  try {
    const d = createDecipheriv("aes-256-gcm", scryptSync(password, salt, 32, KDF), iv);
    d.setAuthTag(tag);
    return Buffer.concat([d.update(data), d.final()]);
  } catch { return null; }
}
export const isBackupFile = (buf: Buffer) => buf.subarray(0, MAGIC.length).equals(MAGIC);

function run(args: string[], bin = process.env.PG_RESTORE_PATH || "pg_restore", withDb = false): Promise<{ code: number; out: string; err: string }> {
  const { env } = pgEnv();
  return new Promise((res) => {
    const p = spawn(bin, withDb ? [...args, "-d", env.PGDATABASE] : args, { env, stdio: ["ignore", "pipe", "pipe"] });
    let out = "", err = "";
    p.stdout.on("data", (b: Buffer) => { if (out.length < 8_000_000) out += b.toString(); });
    p.stderr.on("data", (b: Buffer) => { if (err.length < 20_000) err += b.toString(); });
    p.on("error", (e) => res({ code: -1, out, err: e.message }));
    p.on("close", (code) => res({ code: code ?? -1, out, err }));
  });
}

/** COPY metnindeki tek bir alanı çözer (\\, \t, \n). */
const unCopy = (v: string) => v.replace(/\\(.)/g, (_, c: string) => (c === "t" ? "\t" : c === "n" ? "\n" : c === "r" ? "\r" : c));

/** Bir tablonun verisini dökümden okur: her satır sütun adı → değer (NULL için null). */
async function tableRows(file: string, table: string): Promise<Record<string, string | null>[]> {
  const r = await run(["--data-only", `--table=${table}`, "-f", "-", file]);
  if (r.code !== 0) return [];
  const lines = r.out.split("\n");
  const start = lines.findIndex((l) => l.startsWith("COPY "));
  if (start < 0) return [];
  const cols = (/\(([^)]*)\)/.exec(lines[start])?.[1] ?? "").split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
  const rows: Record<string, string | null>[] = [];
  for (let i = start + 1; i < lines.length && lines[i] !== "\\."; i++) {
    const vals = lines[i].split("\t");
    rows.push(Object.fromEntries(cols.map((c, j) => [c, vals[j] === undefined || vals[j] === "\\N" ? null : unCopy(vals[j])])));
  }
  return rows;
}

export type DumpReport = { createdAt: string | null; tables: number; info: BackupInfo | null; missingMigrations: number; extraMigrations: number };

/** Geri yüklemeden önce: döküm geçerli mi, ne zaman / kim aldı, kaç kayıt, şema sürümü uyuyor mu. */
export async function inspectDump(file: string): Promise<DumpReport> {
  const list = await run(["--list", file]);
  if (list.code !== 0) throw new Error(list.code === -1 ? "Sunucuda pg_restore bulunamadı; .env içinde PG_RESTORE_PATH ile yolunu yazın" : "Dosyanın içi okunamadı (geçerli bir veritabanı yedeği değil)");
  const createdAt = /Archive created at (.+)/.exec(list.out)?.[1]?.trim() ?? null;
  const tables = (list.out.match(/ TABLE DATA /g) ?? []).length;
  let info: BackupInfo | null = null;
  const row = (await tableRows(file, "Setting")).find((r) => r.key === "backup.info");
  if (row?.value) { try { info = JSON.parse(row.value) as BackupInfo; } catch { info = null; } }
  const dumpMig = new Set((await tableRows(file, "_prisma_migrations")).filter((r) => r.finished_at && !r.rolled_back_at).map((r) => r.migration_name ?? ""));
  const cur = await db.$queryRaw<{ migration_name: string }[]>`SELECT migration_name FROM "_prisma_migrations" WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL`.catch(() => []);
  const curSet = new Set(cur.map((m) => m.migration_name));
  return {
    createdAt, tables, info,
    missingMigrations: [...curSet].filter((m) => !dumpMig.has(m)).length,
    extraMigrations: [...dumpMig].filter((m) => !curSet.has(m)).length,
  };
}

/** Dökümü tek işlemde yükler: hata olursa veritabanı olduğu gibi kalır. */
export async function restoreDump(file: string) {
  const { args } = pgEnv();
  const schema = args.find((a) => a.startsWith("--schema="));
  const r = await run(["--clean", "--if-exists", "--no-owner", "--no-acl", "--single-transaction", "--exit-on-error", ...(schema ? [schema] : []), file], undefined, true);
  if (r.code !== 0) throw new Error(`Geri yükleme yapılamadı, veritabanı değişmedi: ${r.err.split("\n").find((l) => l.includes("error")) ?? r.err.split("\n")[0]}`);
}

/** Açılmış dökümü geçici dosyaya yazar; iş bitince silinir. */
export async function withTempDump<T>(dump: Buffer, fn: (file: string) => Promise<T>): Promise<T> {
  const file = path.join(tmpdir(), `sonka-geri-${randomBytes(8).toString("hex")}.dump`);
  await writeFile(file, dump, { mode: 0o600 });
  try { return await fn(file); } finally { await unlink(file).catch(() => undefined); }
}
