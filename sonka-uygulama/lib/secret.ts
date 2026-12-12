// Not: seed betiği de kullandığı için "server-only" içermez; istemci bileşenlerine aktarmayın.
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

// Veritabanındaki gizli değerlerin (entegrasyon anahtarları, doğrulama uygulaması anahtarı) şifrelenmesi.
// AES-256-GCM. Anahtar .env'deki DATA_KEY'den (yoksa AUTH_SECRET'ten) türetilir; anahtar repoda ve veritabanında durmaz.
// DATA_KEY değişirse eski şifreli değerler okunamaz: canlıda bir kez belirleyip saklayın.
const PREFIX = "enc:v1:";

function key(): Buffer {
  const base = process.env.DATA_KEY || process.env.AUTH_SECRET;
  if (!base || base.length < 32) throw new Error("DATA_KEY (ya da AUTH_SECRET) en az 32 karakter olmalı (.env)");
  if (/^degistir/i.test(base)) throw new Error("DATA_KEY / AUTH_SECRET örnek değerinde bırakılmış; .env'e rastgele bir değer yazın");
  return createHash("sha256").update(`sonka-data|${base}`).digest();
}

export const isEncrypted = (v: unknown): v is string => typeof v === "string" && v.startsWith(PREFIX);

export function encrypt(plain: string): string {
  if (!plain) return plain;
  if (isEncrypted(plain)) return plain;
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return PREFIX + Buffer.concat([iv, c.getAuthTag(), body]).toString("base64");
}

/** Şifreli değeri çözer; eski (şifrelenmemiş) değerleri olduğu gibi döner. */
export function decrypt(v: string | null | undefined): string {
  if (!v) return "";
  if (!isEncrypted(v)) return v;
  const raw = Buffer.from(v.slice(PREFIX.length), "base64");
  const d = createDecipheriv("aes-256-gcm", key(), raw.subarray(0, 12));
  d.setAuthTag(raw.subarray(12, 28));
  return Buffer.concat([d.update(raw.subarray(28)), d.final()]).toString("utf8");
}
