"use client";
// Fatura tasarımı > XSLT kod ekranı: solda şablon kodu, sağda örnek faturaya uygulanmış hâli (kaydetmeden yenilenir).
// Önizleme ayrı bir çerçevede (motor) çizilir: lib/einvoice/xsltEngine.ts. Bu bileşen yalnız metni ve örnek faturayı oraya yollar.
import { useCallback, useEffect, useRef, useState } from "react";
import { Submit } from "@/components/client";
import { checkXslt, lineOf } from "@/lib/einvoice/xsltCheck";

const BASE = "/ayarlar/fatura-tasarimi";
const SAMPLES: Record<string, string> = { earsiv: "e-Arşiv fatura", internet: "e-Arşiv, internet satışı", efatura: "e-Fatura" };
// Önizlemede görünmesi beklenen örnek değerler (ubl/route.ts ile aynı)
const SAMPLE_NO: Record<string, string> = { earsiv: "ORN2026000000123", internet: "ORN2026000000123", efatura: "ORN2026000000124" };
const SAMPLE_ETTN = "00000000-0000-4000-8000-000000000000";

/** Tarayıcının XML hata metninden kalıp cümleleri ayıklar (Chrome / Firefox / Safari). */
function parserText(s: string | null): string {
  return (s ?? "").replace(/This page contains the following errors:|Below is a rendering of the page up to the first error\.?/g, "").replace(/\s+/g, " ").trim();
}

type Msg = { type: "hazir" } | { type: "motor-hata"; error: string } | { type: "sonuc"; id: number; ok: boolean; error?: string; ms?: number; text?: string; karekod?: boolean };

export function XsltEditor({ saved, action }: { saved: string | null; action: (fd: FormData) => Promise<void> }) {
  const [text, setText] = useState<string>(saved ?? "");
  const [loading, setLoading] = useState(!saved);
  const [sample, setSample] = useState("earsiv");
  const [xml, setXml] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [info, setInfo] = useState("");
  const frame = useRef<HTMLIFrameElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const seq = useRef(0);

  // Kayıtlı şablon yoksa tasarım ayarlarından üretileni yükle
  const loadDefault = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch(`${BASE}/xslt?varsayilan=1`, { cache: "no-store" });
      if (!r.ok) throw new Error(String(r.status));
      setText(await r.text());
    } catch {
      setErrors(["Varsayılan şablon yüklenemedi; sayfayı yenileyin"]);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { if (!saved) void loadDefault(); }, [saved, loadDefault]);

  useEffect(() => {
    let off = false;
    setXml(null);
    fetch(`${BASE}/ubl?ornek=${sample}`, { cache: "no-store" }).then((r) => (r.ok ? r.text() : Promise.reject(r.status))).then((x) => { if (!off) setXml(x); }, () => { if (!off) setErrors(["Örnek fatura yüklenemedi; sayfayı yenileyin"]); });
    return () => { off = true; };
  }, [sample]);

  // Motordan gelen sonuçlar
  useEffect(() => {
    const on = (ev: MessageEvent) => {
      if (ev.origin !== location.origin || ev.source !== frame.current?.contentWindow) return;
      const m = ev.data as Msg;
      if (m?.type === "hazir") setReady(true);
      else if (m?.type === "motor-hata") setErrors([`Önizleme motoru yüklenemedi: ${m.error}`]);
      else if (m?.type === "sonuc" && m.id === seq.current) {
        if (!m.ok) { setErrors([m.error ?? "Şablon çalıştırılamadı"]); setInfo(""); return; }
        setErrors([]);
        const out = m.text ?? "";
        const extra = [
          !out.includes(SAMPLE_NO[sample]) && "Çıktıda fatura numarası görünmüyor",
          !out.includes(SAMPLE_ETTN) && "Çıktıda ETTN görünmüyor",
          !m.karekod && "Çıktıda karekod alanı (id=\"karekod\") yok",
        ].filter((x): x is string => !!x);
        setWarnings((w) => [...w.filter((x) => !x.startsWith("Çıktıda")), ...extra]);
        setInfo(`Önizleme ${m.ms} ms`);
      }
    };
    window.addEventListener("message", on);
    return () => window.removeEventListener("message", on);
  }, [sample]);

  // Her değişiklikte (yarım saniye sonra) denetle ve önizlemeyi yenile
  useEffect(() => {
    if (loading) return;
    const t = setTimeout(() => {
      const c = checkXslt(text);
      setWarnings(c.warnings);
      if (c.errors.length) { setErrors(c.errors); setInfo(""); return; }
      const parsed = new DOMParser().parseFromString(text, "application/xml");
      const pe = parsed.getElementsByTagName("parsererror")[0];
      if (pe) { setErrors([`XML hatası: ${parserText(pe.textContent)}`]); setInfo(""); return; }
      if (!ready || !xml) return;
      seq.current += 1;
      frame.current?.contentWindow?.postMessage({ type: "xslt", id: seq.current, xslt: text, xml }, location.origin);
    }, 500);
    return () => clearTimeout(t);
  }, [text, xml, ready, loading]);

  // Hata metnindeki satır numarasına git
  const goLine = (msg: string) => {
    const m = /(?:satır|line(?: number)?)\s*(\d+)/i.exec(msg);
    const el = area.current;
    if (!m || !el) return;
    const n = Number(m[1]);
    let i = 0;
    for (let k = 1; k < n && i >= 0; k++) i = text.indexOf("\n", i) + 1;
    el.focus();
    el.setSelectionRange(i, Math.max(i, text.indexOf("\n", i)));
    el.scrollTop = Math.max(0, (n - 5) * 18);
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: "application/xml" }));
    const a = document.createElement("a");
    a.href = url; a.download = "sonka-fatura.xslt"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const lines = text ? lineOf(text, text.length) : 1;
  const blocked = loading || errors.length > 0;
  return (
    <div className="xslt-ed">
      <div className="grid g2" style={{ alignItems: "start" }}>
        <form action={action}>
          <textarea
            ref={area}
            name="xslt"
            value={loading ? "Yükleniyor…" : text}
            onChange={(e) => setText(e.target.value)}
            readOnly={loading}
            spellCheck={false}
            wrap="off"
            aria-label="XSLT kodu"
            style={{ width: "100%", height: 640, fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", fontSize: 12.5, lineHeight: "18px", whiteSpace: "pre", tabSize: 2 }}
          />
          <div className="small muted" style={{ margin: "4px 0 8px" }}>{lines} satır · {Math.round(text.length / 1000)} KB{saved ? " · kayıtlı şablon" : " · tasarım ayarlarından üretilen şablon"}</div>
          {errors.length ? (
            <div className="flash err" role="alert">{errors.map((e) => <div key={e}>{e} {/(satır|line(?: number)?)\s*\d+/i.test(e) ? <button type="button" className="btn small" onClick={() => goLine(e)}>Satıra git</button> : null}</div>)}</div>
          ) : null}
          {warnings.length ? <div className="flash" style={{ background: "var(--warn-bg, #fff7e6)", color: "inherit" }}>{warnings.map((w) => <div key={w}>Uyarı: {w}</div>)}</div> : null}
          <div className="actions" style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            {blocked ? <button type="button" className="primary" disabled title="Önce hataları düzeltin">XSLT'yi kaydet</button> : <Submit className="primary" confirm={warnings.length ? "Şablonda uyarılar var. Yine de kaydedilsin mi?" : undefined}>XSLT'yi kaydet</Submit>}
            <button type="button" className="btn" onClick={download} disabled={loading}>İndir</button>
            <button type="button" className="btn" onClick={() => { if (window.confirm("Düzenleyicideki kod, tasarım ayarlarından üretilen şablonla değiştirilsin mi? Kaydetmeden kalıcı olmaz.")) void loadDefault(); }}>Varsayılanı yükle</button>
            {saved ? <Submit name="sifirla" value="1" confirm="Kayıtlı XSLT silinsin ve fatura görünümü yine tasarım ayarlarından üretilsin mi?">Varsayılana dön</Submit> : null}
          </div>
        </form>
        <div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
            <label className="small">Örnek <select value={sample} onChange={(e) => setSample(e.target.value)}>{Object.entries(SAMPLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
            <span className="small muted">{info}</span>
          </div>
          <iframe ref={frame} src={`${BASE}/motor`} title="XSLT önizlemesi" style={{ width: "100%", height: 640, border: "1px solid var(--line, #ddd)", background: "#fff" }} />
        </div>
      </div>
    </div>
  );
}
