"use client";
// Metin kutusu + değişken düğmeleri + "n karakter · n SMS" sayacı
import { useRef, useState } from "react";
import { smsCount } from "@/lib/smsCount";

export function SmsText({ name, defaultValue = "", vars = [], rows = 4, required, placeholder, note = "", templates = [] }: { name: string; defaultValue?: string; vars?: string[]; rows?: number; required?: boolean; placeholder?: string; note?: string; templates?: { title: string; body: string }[] }) {
  const [v, setV] = useState(defaultValue);
  const ref = useRef<HTMLTextAreaElement>(null);
  const insert = (t: string) => {
    const el = ref.current;
    if (!el) return setV(v + t);
    const s = el.selectionStart ?? v.length, e = el.selectionEnd ?? v.length;
    const nv = v.slice(0, s) + t + v.slice(e);
    setV(nv);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(s + t.length, s + t.length); });
  };
  const c = smsCount(v);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {templates.length ? (
        <select aria-label="Hazır metin" value="" onChange={(e) => { const t = templates[Number(e.target.value)]; if (t) setV(t.body); }}>
          <option value="">Hazır metin seç…</option>
          {templates.map((t, i) => <option key={i} value={i}>{t.title}</option>)}
        </select>
      ) : null}
      <textarea ref={ref} name={name} rows={rows} value={v} onChange={(e) => setV(e.target.value)} required={required} placeholder={placeholder} />
      {vars.length ? <div className="inline small">{vars.map((x) => <button key={x} type="button" className="btn sm" onClick={() => insert(x)}>{x}</button>)}</div> : null}
      <span className="small muted">{c.chars} karakter · {c.parts} SMS{vars.length ? " (değişkenler dolunca değişebilir)" : ""}{note}</span>
    </div>
  );
}
