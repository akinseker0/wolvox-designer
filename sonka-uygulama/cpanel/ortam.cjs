// Ortam ayarları: kök klasördeki .env okunur (cPanel ekranında girilen değişkenler önceliklidir).
// Göreli klasör yolları kök klasöre göre çevrilir; uygulama klasörü güncellemede değişse de dosyalar kaybolmaz.
const fs = require("node:fs");
const path = require("node:path");

module.exports = function ortam(kok) {
  const dosya = path.join(kok, ".env");
  if (fs.existsSync(dosya)) {
    for (const satir of fs.readFileSync(dosya, "utf8").split(/\r?\n/)) {
      const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/.exec(satir);
      if (!m || process.env[m[1]] !== undefined) continue;
      let v = m[2];
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
      process.env[m[1]] = v;
    }
  }
  process.env.NODE_ENV = "production";
  const mutlak = (ad, varsayilan) => {
    const v = process.env[ad] || varsayilan;
    if (v) process.env[ad] = path.isAbsolute(v) ? v : path.resolve(kok, v);
  };
  mutlak("UPLOAD_DIR", "dosyalar");
  mutlak("BACKUP_DIR");
  const eksik = ["DATABASE_URL", "AUTH_SECRET"].filter((k) => !process.env[k]);
  if (eksik.length) throw new Error(`Eksik ayar: ${eksik.join(", ")} (.env dosyasına ya da cPanel ortam değişkenlerine yazın)`);
  if (process.env.AUTH_SECRET.length < 32) throw new Error("AUTH_SECRET en az 32 karakter olmalı");
  if (/^degistir/i.test(process.env.AUTH_SECRET) || /^degistir/i.test(process.env.DATA_KEY || ""))
    throw new Error("AUTH_SECRET / DATA_KEY .env.example'daki örnek değerde bırakılmış; rastgele bir değer yazın (openssl rand -base64 48)");
  // Yalnız geliştirme/test içindir; canlıda açık kalırsa sağlayıcı şifreleri sahte sunucuya gider ya da iç ağa istek atılabilir.
  for (const k of ["MOCK_INTEGRATION_URL", "ALLOW_PRIVATE_INTEGRATION_HOSTS", "SEED_DEMO"])
    if (process.env[k]) throw new Error(`${k} canlı kurulumda boş olmalı (.env)`);
};
