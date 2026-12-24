"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

type Hit = { id: string; label: string; sub: string };

/**
 * Müşteri arama kutusu: yazdıkça eşleşen müşteriler altta çıkar, tıklayınca ?customerId=... ile aynı sayfa açılır
 * ("Ara" düğmesine basmak gerekmez). Enter ya da "Ara" eski gibi sayfayı arama sonucuyla açar (internetsiz ve
 * JS'siz de çalışır). Sonuçlar /api/musteri-sec'ten gelir.
 */
export function LiveCustomerSearch({ path, qName, defaultValue, keep, autoFocus, extra }: { path: string; qName: string; defaultValue?: string; keep: [string, string][]; autoFocus?: boolean; extra?: ReactNode }) {
  const [q, setQ] = useState(defaultValue ?? "");
  const [hits, setHits] = useState<Hit[] | null>(null);
  const seq = useRef(0);
  useEffect(() => {
    const t = q.trim();
    if (t.length < 2 || t === (defaultValue ?? "").trim()) { setHits(null); return; }
    const n = ++seq.current;
    const timer = setTimeout(async () => {
      try {
        const r = await fetch(`/api/musteri-sec?q=${encodeURIComponent(t)}`, { cache: "no-store" });
        if (!r.ok || n !== seq.current) return;
        const j = (await r.json()) as { customers?: Hit[] };
        setHits(j.customers ?? []);
      } catch { /* internetsiz: Enter ile arama yine çalışır */ }
    }, 250);
    return () => clearTimeout(timer);
  }, [q, defaultValue]);
  const href = (id: string) => {
    const sp = new URLSearchParams(keep);
    sp.set("customerId", id);
    return `${path}?${sp.toString()}`;
  };
  return (
    <div className="live-pick">
      <form className="inline" action={path}>
        {keep.map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        <input name={qName} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ad, telefon veya müşteri no yazın" minLength={2} required autoComplete="off" autoFocus={autoFocus} style={{ minWidth: 280 }} />
        <button>Ara</button>
        {extra}
      </form>
      {hits ? (
        hits.length ? (
          <div className="live-hits" role="listbox">
            {hits.map((h) => (
              <a key={h.id} href={href(h.id)} role="option" aria-selected="false" className="live-hit"><b>{h.label}</b>{h.sub ? <span className="small muted"> · {h.sub}</span> : null}</a>
            ))}
          </div>
        ) : <p className="muted small">Eşleşen müşteri yok.</p>
      ) : null}
    </div>
  );
}
