// Sorgu ekranı ve pgAdmin için yalnız okuma kullanıcısının izinlerini kurar (READONLY_DATABASE_URL).
// Sorgu ekranı ilk açılışta da aynısını yapar; sunucu kurulumu (sunucu/kur.sh) pgAdmin hemen çalışsın diye bunu çağırır.
// Kullanım: node --env-file=.env --conditions=react-server node_modules/tsx/dist/cli.mjs scripts/okuma-izinleri.ts
import { ensureReadonlyRole } from "../lib/dbViewer";
import { db } from "../lib/db";

ensureReadonlyRole()
  .then((r) => console.log(`Yalnız okuma kullanıcısı hazır: ${r.role}`))
  .catch((e) => { console.error("Okuma izinleri kurulamadı:", (e as Error).message); process.exitCode = 1; })
  .finally(() => db.$disconnect());
