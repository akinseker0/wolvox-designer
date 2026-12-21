import "server-only";
// [2026-12-21] Sunucuda XSLT çizimi: tasarımın kodu tarayıcıya gitmeden servis fişi HTML'i sunucuda üretilir.
// Motor, önizlemede kullanılan xslt-polyfill paketinin içindeki libxslt WebAssembly derlemesidir (node_modules/xslt-polyfill/dist/
// xslt-wasm.js; yeni paket yok). Her çizim ayrı bir iş parçacığında (worker_threads) ve süre sınırıyla çalışır: sonsuz döngüye
// giren bir tasarım sunucuyu kilitleyemez, süre dolunca iş parçacığı kapatılır. Dış belge yükleme yok: tasarım önce checkXslt'ten
// geçer (document(), xsl:include, DOCTYPE reddedilir); motor ayrıca eşzamanlı (async değil) çağrıldığı için dış belge bekleyemez
// ve iş parçacığında fetch kapatılır.
import { Worker } from "node:worker_threads";
import path from "node:path";
import { checkXslt } from "./einvoice/xsltCheck";
import { RENDERED_CSP } from "./renderedCsp";

const WASM_JS = path.join(process.cwd(), "node_modules", "xslt-polyfill", "dist", "xslt-wasm.js");
const TIMEOUT_MS = 10_000;
const MAX_OUT = 5_000_000;

const WORKER = `
const { parentPort, workerData } = require("node:worker_threads");
const fs = require("node:fs"), path = require("node:path");
globalThis.fetch = undefined; globalThis.XMLHttpRequest = undefined;
(async () => {
  const src = fs.readFileSync(workerData.wasmJs, "utf8");
  const create = new Function("require", "__filename", "__dirname", src + "\\nreturn createXSLTTransformModule;")(require, workerData.wasmJs, path.dirname(workerData.wasmJs));
  const logs = [];
  const M = await create({ decodeXmlBytes: () => null, preprocessedStylesheets: new Map(), print: (s) => logs.push(String(s)), printErr: (s) => logs.push(String(s)) });
  const transform = M.cwrap("transform", "number", ["number", "number", "number", "number", "number", "number", "number"], { async: false });
  const enc = new TextEncoder(), dec = new TextDecoder();
  const heap = () => new Uint8Array(M.wasmMemory.buffer);
  const put = (b) => { const p = M._malloc(b.length + 1); if (!p) throw new Error("bellek ayrılamadı"); heap().set(b, p); heap()[p + b.length] = 0; return p; };
  const get = (p) => { const h = heap(); let e = p; while (h[e]) e++; return dec.decode(h.subarray(p, e)); };
  const x = enc.encode(workerData.xml), s = enc.encode(workerData.xslt);
  const xp = put(x), sp = put(s), up = put(enc.encode("about:blank")), mp = M._malloc(32);
  heap().fill(0, mp, mp + 32);
  const r = transform(xp, x.length, sp, s.length, 0, up, mp);
  if (!r) return parentPort.postMessage({ ok: false, error: logs.filter((l) => !/^XSLT Polyfill/.test(l)).slice(-3).join(" ") || "Tasarım çalıştırılamadı" });
  parentPort.postMessage({ ok: true, html: get(r), mime: get(mp) });
})().catch((e) => parentPort.postMessage({ ok: false, error: String((e && e.message) || e) }));
`;

export class XsltRenderError extends Error {}

/** [2026-12-21] Belge dil bilgisi vermiyorsa Türkçe işaretlenir: büyük harfe çevirmede (text-transform: uppercase) "i" → "İ"
 *  olsun ("MÜŞTERİ", "BİRİM FİYAT"); dil yoksa tarayıcı "I" yazar. */
export function withTrLang(html: string): string {
  return html.replace(/<html\b([^>]*)>/i, (m, attrs: string) => (/\blang\s*=/i.test(attrs) ? m : `<html lang="tr"${attrs}>`));
}

/** XML'i XSLT tasarımıyla HTML'e çevirir. Tasarım güvenlik denetiminden geçmezse ya da süre dolarsa XsltRenderError. */
export async function renderXslt(xml: string, xslt: string, doc: "servis" = "servis"): Promise<string> {
  const c = checkXslt(xslt, doc);
  if (c.errors.length) throw new XsltRenderError(`Tasarım güvenlik denetiminden geçmiyor: ${c.errors[0]}`);
  const w = new Worker(WORKER, { eval: true, workerData: { wasmJs: WASM_JS, xml, xslt }, resourceLimits: { maxOldGenerationSizeMb: 256 } });
  try {
    const r = await new Promise<{ ok: boolean; html?: string; error?: string }>((resolve, reject) => {
      const t = setTimeout(() => reject(new XsltRenderError("Tasarım çok uzun sürdü (10 sn); döngü olabilir")), TIMEOUT_MS);
      w.once("message", (m) => { clearTimeout(t); resolve(m); });
      w.once("error", (e) => { clearTimeout(t); reject(new XsltRenderError(`Tasarım çalıştırılamadı: ${e.message}`)); });
      w.once("exit", (code) => { clearTimeout(t); if (code !== 0) reject(new XsltRenderError("Tasarım çalıştırılamadı")); });
    });
    if (!r.ok || !r.html) throw new XsltRenderError(`Tasarım çalıştırılamadı: ${r.error ?? "boş çıktı"}`);
    if (r.html.length > MAX_OUT) throw new XsltRenderError("Tasarımın çıktısı çok büyük");
    return withTrLang(r.html);
  } finally {
    void w.terminate();
  }
}

/** Çizilen HTML'e eklenen küçük betik: üstteki sayfadan "sonka-yazdir" gelince yazdırır; tek başına açıldıysa (WhatsApp bağlantısı)
 *  sağ üste yazdırma düğmesi koyar (düğme baskıda görünmez). */
const HOOK = `<script>(function(){addEventListener("message",function(e){if(e.source===parent&&e.data==="sonka-yazdir")print();});
if(window.top===window){addEventListener("DOMContentLoaded",function(){var b=document.createElement("button");b.textContent="Yazdır / PDF kaydet";b.setAttribute("style","position:fixed;top:10px;right:10px;z-index:99999;padding:8px 14px;font:14px Arial,sans-serif;background:#1f4e79;color:#fff;border:0;border-radius:6px;cursor:pointer");b.className="sonka-yazdir";b.onclick=function(){print();};var s=document.createElement("style");s.textContent="@media print{.sonka-yazdir{display:none!important}}";document.head&&document.head.appendChild(s);document.body&&document.body.appendChild(b);});}})();</script>`;

export function renderedHtmlResponse(html: string, extra: Record<string, string> = {}) {
  const body = `<!DOCTYPE html>${HOOK}${html.replace(/^\s*<!DOCTYPE[^>]*>/i, "")}`;
  return new Response(body, {
    headers: { "content-type": "text/html; charset=utf-8", "content-security-policy": RENDERED_CSP, "x-content-type-options": "nosniff", "cache-control": "private, no-store", "referrer-policy": "no-referrer", ...extra },
  });
}
