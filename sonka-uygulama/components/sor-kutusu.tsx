"use client";
// [MÜŞTERİ İSTEĞİ 2026-12-22] Ana sayfadaki "Bir şey sor" kutusu. Yazarken öneriler tarayıcıda (lib/sor/cekirdek.ts) hesaplanır,
// cevap sunucudan gelir (app/actions/sor.ts). Rakamları program hesaplar.
import Link from "next/link";
import { useMemo, useRef, useState, useTransition } from "react";
import { Search } from "lucide-react";
import { oner, type SorguTanim } from "@/lib/sor/cekirdek";
import { sorAction } from "@/app/actions/sor";
import type { SorSonuc } from "@/lib/sor";

export function SorKutusu({ katalog }: { katalog: SorguTanim[] }) {
  const [soru, setSoru] = useState("");
  const [sonuc, setSonuc] = useState<SorSonuc | null>(null);
  const [acik, setAcik] = useState(false);
  const [bekle, start] = useTransition();
  const sorulan = useRef("");
  const oneriler = useMemo(() => (soru.trim().length >= 2 ? oner(soru, katalog, 5) : []), [soru, katalog]);

  const sor = (secilen?: string, metin = soru) => {
    if (!metin.trim() && !secilen) return;
    sorulan.current = metin;
    setAcik(false);
    start(async () => {
      try { setSonuc(await sorAction(metin, secilen)); }
      catch { setSonuc({ ok: false, mesaj: "Bağlantı kurulamadı, tekrar deneyin.", oneriler: [] }); }
    });
  };

  return (
    <section className="card sor" aria-label="Bir şey sor">
      <form className="sor-form" onSubmit={(e) => { e.preventDefault(); sor(); }}>
        <Search size={18} aria-hidden className="muted" />
        <input
          value={soru} maxLength={300} placeholder="Bir şey sor: bugünün hasılatı ne, kaç bekleyen servis var…" aria-label="Soru"
          onChange={(e) => { setSoru(e.target.value); setAcik(true); }} onFocus={() => setAcik(true)}
          onKeyDown={(e) => { if (e.key === "Escape") setAcik(false); }}
        />
        <button className="btn primary sm" disabled={bekle || !soru.trim()}>{bekle ? "Bakılıyor…" : "Sor"}</button>
      </form>
      {acik && oneriler.length && !bekle ? (
        <div className="sor-oneri" role="list">
          {oneriler.map((q) => <button key={q.id} type="button" role="listitem" className="btn sm" onClick={() => sor(q.id)}>{q.baslik}</button>)}
        </div>
      ) : null}
      {sonuc && !bekle ? (
        sonuc.ok ? (
          <div className="sor-cevap" aria-live="polite">
            <div className="small muted">{sonuc.baslik}{sonuc.donem ? ` · ${sonuc.donem}` : ""}</div>
            <div className="sor-metin">{sonuc.metin}</div>
            {sonuc.satirlar?.length ? (
              <div className="sor-satirlar">{sonuc.satirlar.map(([a, b], i) => <div key={i} className="sor-satir"><span>{a}</span><b>{b}</b></div>)}</div>
            ) : null}
            {sonuc.link ? <Link className="small" href={sonuc.link}>Ayrıntıyı aç</Link> : null}
          </div>
        ) : (
          <div className="sor-cevap" aria-live="polite">
            <div>{sonuc.mesaj}</div>
            {sonuc.oneriler.length ? (
              <div className="sor-oneri">{sonuc.oneriler.map((q) => <button key={q.id} type="button" className="btn sm" onClick={() => sor(q.id, sorulan.current)}>{q.baslik}</button>)}</div>
            ) : null}
          </div>
        )
      ) : null}
    </section>
  );
}
