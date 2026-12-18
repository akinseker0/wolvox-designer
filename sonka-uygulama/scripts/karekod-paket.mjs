// e-Fatura / e-Arşiv görüntü şablonundaki (XSLT) karekod için qrcode paketinin tarayıcı sürümünü üretir.
// Paket zaten bağımlılıklarda (qrcode); yeni paket eklenmez. Çalıştırma: node scripts/karekod-paket.mjs
// Çıktı: lib/einvoice/qrcodeJs.ts (elle düzenlenmez; qrcode sürümü değişince yeniden üretilir).
import { buildSync } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
const ver = JSON.parse(readFileSync("node_modules/qrcode/package.json", "utf8")).version;
const r = buildSync({ entryPoints: ["node_modules/qrcode/lib/browser.js"], bundle: true, minify: true, format: "iife", globalName: "QRCode", target: "es2017", write: false, logLevel: "warning" });
const js = `/*! qrcode ${ver} | MIT License | Copyright (c) 2012 Ryan Day | github.com/soldair/node-qrcode */\n` + r.outputFiles[0].text.trim();
if (js.includes("]]>") || /<\/script/i.test(js)) throw new Error("Paket metni XSLT içine gömülemez");
writeFileSync("lib/einvoice/qrcodeJs.ts", `// Üretildi: scripts/karekod-paket.mjs (qrcode ${ver}, MIT). Elle düzenlemeyin.\nexport const QRCODE_JS = ${JSON.stringify(js)};\n`);
console.log("lib/einvoice/qrcodeJs.ts", js.length, "karakter");
