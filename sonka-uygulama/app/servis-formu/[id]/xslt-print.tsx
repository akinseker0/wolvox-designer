"use client";
// [2026-12-21] Servis fişinde XSLT tasarımı kullanılıyorsa servis formu, sunucuda o tasarımla çizilmiş belge olarak
// (/servis-formu/<id>/belge, korumalı alan) bu çerçevede gösterilir; tasarımın kodu tarayıcıya gelmez.
// "Yazdır" yalnız çerçevedeki belgeyi basar; tarayıcının yazdırma penceresinden "PDF olarak kaydet" seçilir.
import { useRef } from "react";

export function XsltPrint({ src, auto, hazirHref }: { src: string; auto: boolean; hazirHref: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const printed = useRef(false);
  // Belge kendi kökeni olmayan korumalı alanda: hedef köken "*"; mesaj yalnız "yazdır" der, veri taşımaz
  const print = () => frame.current?.contentWindow?.postMessage("sonka-yazdir", "*");
  return (
    <div>
      <div className="noprint" style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", margin: "12px auto", maxWidth: 800 }}>
        <button className="primary" onClick={print}>Yazdır / PDF kaydet</button>
        <a className="btn" href={hazirHref}>Hazır görünümle aç</a>
        <span className="small muted">PDF için yazdırma penceresinde &quot;PDF olarak kaydet&quot;i seçin.</span>
      </div>
      <iframe
        ref={frame}
        src={src}
        sandbox="allow-scripts allow-modals"
        onLoad={() => { if (auto && !printed.current) { printed.current = true; setTimeout(print, 400); } }}
        title="Servis formu"
        style={{ display: "block", width: "100%", maxWidth: 900, height: "calc(100vh - 90px)", minHeight: 700, margin: "0 auto", border: "1px solid #ddd", background: "#fff" }}
      />
    </div>
  );
}
