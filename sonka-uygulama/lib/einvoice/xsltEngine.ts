// XSLT önizleme motoru sayfası. Ayarlar > Fatura tasarımı > XSLT kod ekranının sağındaki çerçevede açılır.
// Chrome (ve Edge, Opera gibi Chromium tabanlı tarayıcılar) yerleşik XSLT desteğini kaldırdı; Firefox ve Safari'de hâlâ var
// ama her tarayıcıda aynı sonucu görmek için hepsinde xslt-polyfill (libxslt'in WebAssembly derlemesi, BSD-3) kullanılır.
// Güvenlik: bu sayfa kendi CSP'siyle gelir (next.config.ts: dış bağlantı yok, yalnız WebAssembly izni).
// Şablonun çıktısı ayrıca sandbox="allow-scripts" (ayrı, boş köken: çerez, oturum, üst sayfa erişimi yok) bir iç çerçevede ve
// başına eklenen CSP ile (ağ yok, yalnız satır içi betik / stil ve data: görsel) çizilir; karekod betiği çalışır, başka bir yere ulaşamaz.

export const ENGINE_JS = "/ayarlar/fatura-tasarimi/motor-js";
/** [2026-12-21] Servis formunu kayıtlı XSLT tasarımıyla çizen yazdırma motoru (giriş yapmış herkes; tasarım ayarı istemez). */
export const PRINT_ENGINE = "/servis-formu-motor";
export const PRINT_ENGINE_JS = "/servis-formu-motor/js";
/** Yazdırma modunda çıktıya eklenen dinleyici: motordan "sonka-yazdir" gelince çıktı sayfası yazdırılır (yalnız o belge basılır). */
const PRINT_HOOK = `<script>addEventListener("message",function(e){if(e.source===parent&&e.data==="sonka-yazdir")print();});</script>`;

/** Çıktının başına konan ek kural: ağ erişimi yok. Çerçevenin kendi kuralıyla birlikte uygulanır (yalnız daraltır). */
export const OUTPUT_GUARD = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; form-action 'none'">`;

/** Motor çerçevesinin CSP'si (next.config.ts başlığı). */
export const ENGINE_CSP = [
  "default-src 'none'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
  "style-src 'unsafe-inline'",
  "img-src data:",
  "font-src data:",
  "connect-src 'none'",
  "frame-src 'self'",
  "frame-ancestors 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "object-src 'none'",
].join("; ");

/** print: yazdırma motoru (servis formu). Çıktı çerçevesi yazdırabilsin diye allow-modals eklenir; "yazdir" mesajı çıktıya iletilir. */
export function engineHtml(opts: { print?: boolean } = {}): string {
  const print = !!opts.print;
  const script = `(function(){
var GUARD=${JSON.stringify(OUTPUT_GUARD + (print ? PRINT_HOOK : ""))};
var msg=document.getElementById("m"),out=document.getElementById("o");
function post(m){parent.postMessage(m,location.origin);}
function perr(d){var e=d.getElementsByTagName("parsererror")[0];return e?(e.textContent||"").replace(/This page contains the following errors:|Below is a rendering of the page up to the first error\\.?/g,"").replace(/\\s+/g," ").trim():null;}
var ready=window.xsltPolyfillReady?window.xsltPolyfillReady():Promise.resolve();
window.addEventListener("message",function(ev){
 if(ev.origin!==location.origin||ev.source!==parent)return;
 var d=ev.data;
 // [MADDE 4] Üst sayfa dinlemeye geç başlarsa (çerçeve önbellekten hızlı açılınca) ilk "hazir" kaçıyordu: sorulunca yeniden söylenir
 if(d&&d.type==="yazdir"){if(out.contentWindow&&!out.hidden)out.contentWindow.postMessage("sonka-yazdir","*");return;}
 if(d&&d.type==="hazirmi"){ready.then(function(){post({type:"hazir"});},function(err){post({type:"motor-hata",error:String(err&&err.message||err)});});return;}
 if(!d||d.type!=="xslt")return;
 ready.then(function(){
  var t0=performance.now();
  try{
   var p=new DOMParser();
   var xs=p.parseFromString(d.xslt,"application/xml"),e=perr(xs);
   if(e)return post({type:"sonuc",id:d.id,ok:false,error:"XSLT okunamadı: "+e});
   var xm=p.parseFromString(d.xml,"application/xml");e=perr(xm);
   if(e)return post({type:"sonuc",id:d.id,ok:false,error:"Örnek fatura okunamadı: "+e});
   var pr=new XSLTProcessor();pr.importStylesheet(xs);
   var r=pr.transformToDocument(xm);
   if(!r||!r.documentElement)return post({type:"sonuc",id:d.id,ok:false,error:"Şablon boş çıktı verdi"});
   var html=r.documentElement.outerHTML;
   out.srcdoc="<!DOCTYPE html>"+GUARD+html;out.hidden=false;msg.hidden=true;
   post({type:"sonuc",id:d.id,ok:true,ms:Math.round(performance.now()-t0),text:(r.documentElement.textContent||"").slice(0,200000),karekod:!!(r.getElementById&&r.getElementById("karekod"))});
  }catch(err){post({type:"sonuc",id:d.id,ok:false,error:"Şablon çalıştırılamadı: "+String(err&&err.message||err)});}
 },function(err){post({type:"sonuc",id:d.id,ok:false,error:"Önizleme motoru yüklenemedi: "+String(err&&err.message||err)});});
});
ready.then(function(){post({type:"hazir"});},function(err){msg.textContent="Önizleme motoru yüklenemedi";post({type:"motor-hata",error:String(err&&err.message||err)});});
})();`;
  return `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>Fatura önizlemesi</title>
<style>html,body{margin:0;height:100%;background:#fff;font:13px system-ui,sans-serif;color:#555}#o{border:0;width:100%;height:100%;display:block}#m{padding:16px}</style>
<script>window.xsltDontAutoloadXmlDocs=true;window.xsltPolyfillQuiet=true;</script>
<script src="${print ? PRINT_ENGINE_JS : ENGINE_JS}" charset="utf-8"></script>
</head><body><div id="m">Önizleme hazırlanıyor…</div><iframe id="o" title="Belge" sandbox="allow-scripts${print ? " allow-modals" : ""}" hidden></iframe>
<script>${script}</script></body></html>`;
}
