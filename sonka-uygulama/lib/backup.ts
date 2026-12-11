// Veritabanı yedeği: pg_dump (özel biçim, pg_restore ile geri yüklenir) + parolayla şifreleme.
// Dosya biçimi (.sonkayedek): "SONKAYEDEK1\n" | tuz (16) | iv (12) | AES-256-GCM şifreli pg_dump | etiket (16).
// Anahtar: scrypt(parola, tuz). Açmak için: node scripts/yedek-ac.mjs <dosya> (parola sorulur).
import "server-only";
import { spawn } from "node:child_process";
import { createCipheriv, randomBytes, scryptSync } from "node:crypto";
import { readdir, stat } from "node:fs/promises";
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
    const names = (await readdir(dir)).filter((n) => /^sonka-[\w.-]+\.(dump|tar\.gz)(\.enc)?$/.test(n));
    const rows = await Promise.all(names.map(async (name) => { const s = await stat(path.join(dir, name)); return { name, size: s.size, at: s.mtime }; }));
    return rows.sort((a, b) => +b.at - +a.at).slice(0, 30);
  } catch { return []; }
}
