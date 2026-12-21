"use client";
// [2026-12-21] Servis fişinde XSLT tasarımı kullanılıyorsa servis formu bu tasarımla çizilir: tasarım ve fişin XML'i yazdırma
// motoruna (ayrı, korumalı çerçeve; lib/einvoice/xsltEngine.ts) yollanır. "Yazdır" yalnız çizilen belgeyi basar;
// tarayıcının yazdırma penceresinden "PDF olarak kaydet" seçilir.
import { useEffect, useRef, useState } from "react";

const ENGINE = "/servis-formu-motor";
type Msg = { type: "hazir" } | { type: "motor-hata"; error: string } | { type: "sonuc"; id: number; ok: boolean; error?: string };

export function XsltPrint({ xslt, xml, auto, hazirHref }: { xslt: string; xml: string; auto: boolean; hazirHref: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  const printed = useRef(false);
  useEffect(() => {
    const on = (ev: MessageEvent) => {
      if (ev.origin !== location.origin || ev.source !== frame.current?.contentWindow) return;
      const m = ev.data as Msg;
      if (m?.type === "hazir") setReady(true);
      else if (m?.type === "motor-hata") setErr(`Yazdırma motoru yüklenemedi: ${m.error}`);
      else if (m?.type === "sonuc") {
        if (!m.ok) { setErr(m.error ?? "Tasarım çalıştırılamadı"); return; }
        setErr("");
        setDone(true);
      }
    };
    window.addEventListener("message", on);
    frame.current?.contentWindow?.postMessage({ type: "hazirmi" }, location.origin);
    return () => window.removeEventListener("message", on);
  }, []);
  useEffect(() => {
    if (ready) frame.current?.contentWindow?.postMessage({ type: "xslt", id: 1, xslt, xml }, location.origin);
  }, [ready, xslt, xml]);
  const print = () => frame.current?.contentWindow?.postMessage({ type: "yazdir" }, location.origin);
  // ?yazdir=1 (iş emrindeki "PDF indir"): belge çizilince yazdırma penceresi açılır
  useEffect(() => {
    if (auto && done && !printed.current) { printed.current = true; setTimeout(print, 300); }
  }, [auto, done]);
  return (
    <div>
      <div className="noprint" style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", margin: "12px auto", maxWidth: 800 }}>
        <button className="primary" onClick={print} disabled={!done}>Yazdır / PDF kaydet</button>
        <a className="btn" href={hazirHref}>Hazır görünümle aç</a>
        <span className="small muted">PDF için yazdırma penceresinde &quot;PDF olarak kaydet&quot;i seçin.</span>
      </div>
      {err ? <p className="flash err" style={{ maxWidth: 800, margin: "0 auto 12px" }}>{err}. Servis fişi tasarımını Ayarlar &gt; Fatura tasarımı &gt; Servis fişi&apos;nden kontrol edin ya da hazır görünümle açın.</p> : null}
      <iframe ref={frame} src={ENGINE} onLoad={() => frame.current?.contentWindow?.postMessage({ type: "hazirmi" }, location.origin)} title="Servis formu" style={{ display: "block", width: "100%", maxWidth: 900, height: "calc(100vh - 90px)", minHeight: 700, margin: "0 auto", border: "1px solid #ddd", background: "#fff" }} />
    </div>
  );
}
