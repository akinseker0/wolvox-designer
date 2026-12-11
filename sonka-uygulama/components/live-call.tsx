"use client";
import { useEffect, useState } from "react";

type Live = { id: string; fromNumber: string; liveState: string; customer: { id: string; name: string } | null };

/** Arayan müşteri penceresi: santralin olay adresine düşen gelen aramaları 5 saniyede bir sorar. */
export function LiveCall() {
  const [calls, setCalls] = useState<Live[]>([]);
  const [hidden, setHidden] = useState<string[]>([]);
  useEffect(() => {
    let stop = false;
    const tick = async () => {
      if (document.hidden) return;
      try {
        const r = await fetch("/api/santral/canli", { cache: "no-store" });
        if (r.ok && !stop) setCalls(((await r.json()) as { calls: Live[] }).calls);
      } catch { /* ağ yoksa sessiz geç */ }
    };
    void tick();
    const t = setInterval(tick, 5000);
    return () => { stop = true; clearInterval(t); };
  }, []);
  const show = calls.filter((c) => !hidden.includes(c.id));
  if (!show.length) return null;
  return (
    <div className="live-call noprint" role="status">
      {show.map((c) => (
        <div key={c.id} className="live-call-card">
          <button className="sm live-call-x" onClick={() => setHidden((h) => [...h, c.id])} aria-label="Kapat">×</button>
          <div className="small muted">{c.liveState === "ANSWERED" ? "Görüşmede" : "Gelen arama"}</div>
          <b>0{c.fromNumber}</b>
          {c.customer ? <a href={`/musteriler/${c.customer.id}`}>{c.customer.name}</a> : <a href={`/musteriler/yeni?phone=${c.fromNumber}`}>Müşteri olarak ekle</a>}
        </div>
      ))}
    </div>
  );
}
