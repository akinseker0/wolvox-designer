// Örnek veri betikleri (prisma/seed.ts, prisma/demo-veri.ts) sunucu tarafında çalışır ama Next dışında olduğu için
// `import "server-only"` hata verir. Bu kanca yalnız bu betiklerde o paketi boş modüle yönlendirir.
const Module = require("node:module");
const asil = Module._resolveFilename;
Module._resolveFilename = function (istek, ...geri) {
  if (istek === "server-only") return require("node:path").join(__dirname, "server-only-bos-modul.cjs");
  return asil.call(this, istek, ...geri);
};
