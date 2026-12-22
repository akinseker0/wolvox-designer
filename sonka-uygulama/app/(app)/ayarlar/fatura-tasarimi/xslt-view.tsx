"use client";
// [2026-12-21] Hazır şablonun önizlemesi (e-İrsaliye, servis fişi; e-Arşivde faturanın tasarımı): şablonu ve örnek belgeyi alır,
// önizleme motoruna (ayrı, korumalı çerçeve) yollar.
// Kod gösterilmez; şablon adresi XSLT yetkisi ister (sayfa bu bileşeni yalnız yetkiliye gösterir).
import { useEffect, useRef, useState } from "react";
import { fillLogo } from "@/lib/einvoice/xsltKeys";

const BASE = "/ayarlar/fatura-tasarimi";
type Msg = { type: "hazir" } | { type: "motor-hata"; error: string } | { type: "sonuc"; id: number; ok: boolean; error?: string };

const SAMPLES: Record<"earsiv" | "irsaliye" | "servis", [string, string][]> = {
  earsiv: [["earsiv", "e-Arşiv fatura"], ["internet", "e-Arşiv, internet satışı"]],
  irsaliye: [["arac", "e-İrsaliye, kendi aracımızla"], ["kargo", "e-İrsaliye, kargo ile"]],
  servis: [["saha", "Servis fişi, saha servisi"], ["atolye", "Servis fişi, atölyeye gelen cihaz"]],
};

export function XsltView({ belge, firmaLogo = null }: { belge: "earsiv" | "irsaliye" | "servis"; firmaLogo?: string | null }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<{ xslt: string; xml: string } | null>(null);
  const [sample, setSample] = useState(SAMPLES[belge][0][0]);
  const [err, setErr] = useState("");
  useEffect(() => {
    let off = false;
    setErr("");
    Promise.all([
      fetch(`${BASE}/xslt?belge=${belge}&varsayilan=1`, { cache: "no-store" }).then((r) => (r.ok ? r.text() : Promise.reject(r.status))),
      fetch(`${BASE}/ubl?belge=${belge}&ornek=${sample}`, { cache: "no-store", headers: { "x-sonka-onizleme": "1" } }).then((r) => (r.ok ? r.text() : Promise.reject(r.status))),
    ]).then(([xslt, xml]) => { if (!off) setData({ xslt, xml }); }, () => { if (!off) setErr("Önizleme yüklenemedi; sayfayı yenileyin"); });
    return () => { off = true; };
  }, [belge, sample]);
  useEffect(() => {
    const on = (ev: MessageEvent) => {
      if (ev.origin !== location.origin || ev.source !== frame.current?.contentWindow) return;
      const m = ev.data as Msg;
      if (m?.type === "hazir") setReady(true);
      else if (m?.type === "motor-hata") setErr(`Önizleme motoru yüklenemedi: ${m.error}`);
      else if (m?.type === "sonuc" && !m.ok) setErr(m.error ?? "Şablon çalıştırılamadı");
    };
    window.addEventListener("message", on);
    frame.current?.contentWindow?.postMessage({ type: "hazirmi" }, location.origin);
    return () => window.removeEventListener("message", on);
  }, []);
  useEffect(() => {
    if (ready && data) frame.current?.contentWindow?.postMessage({ type: "xslt", id: 1, xslt: fillLogo(data.xslt, firmaLogo), xml: data.xml }, location.origin);
  }, [ready, data, firmaLogo]);
  return (
    <div>
      <label className="small" style={{ display: "block", marginBottom: 6 }}>Örnek <select value={sample} onChange={(e) => setSample(e.target.value)}>{SAMPLES[belge].map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      {err ? <p className="flash err">{err}</p> : null}
      <iframe ref={frame} src={`${BASE}/motor`} onLoad={() => frame.current?.contentWindow?.postMessage({ type: "hazirmi" }, location.origin)} title="Belge önizlemesi" style={{ width: "100%", height: 640, border: "1px solid var(--line, #ddd)", background: "#fff" }} />
    </div>
  );
}
