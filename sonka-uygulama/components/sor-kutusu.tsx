"use client";
// [MÜŞTERİ İSTEĞİ 2026-12-22] "Bir şey sor": her sayfada sağ altta sohbet baloncuğu. Tıklayınca küçük sohbet penceresi açılır.
// Yazarken öneriler tarayıcıda (lib/sor/cekirdek.ts) hesaplanır, cevap sunucudan gelir (app/actions/sor.ts). Rakamları program hesaplar.
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { MessageCircle, X, Send } from "lucide-react";
import { oner, type OneriKonu } from "@/lib/sor/cekirdek";
import { sorAction, sorKonulari } from "@/app/actions/sor";
import type { SorSonuc } from "@/lib/sor";

type Mesaj = { id: number; ben: true; metin: string } | { id: number; ben: false; sonuc: SorSonuc; soru: string };

export function SorBaloncuk({ ornekler }: { ornekler: { id: string; metin: string }[] }) {
  const [acik, setAcik] = useState(false);
  const [soru, setSoru] = useState("");
  const [mesajlar, setMesajlar] = useState<Mesaj[]>([]);
  const [bekle, start] = useTransition();
  const sayac = useRef(0);
  const liste = useRef<HTMLDivElement>(null);
  const girdi = useRef<HTMLInputElement>(null);
  const [konular, setKonular] = useState<OneriKonu[]>([]);
  // sonraki soruda isim yazılmazsa ("peki telefonu") en son konuşulan kayıt
  const onceki = useRef<string | null>(null);
  const istendi = useRef(false);
  const oneriler = useMemo(() => (soru.trim().length >= 2 ? oner(soru, konular, 4) : []), [soru, konular]);

  useEffect(() => {
    if (!acik) return;
    girdi.current?.focus();
    if (!istendi.current) { istendi.current = true; sorKonulari().then(setKonular).catch(() => { istendi.current = false; }); }
  }, [acik]);
  useEffect(() => { liste.current?.scrollTo({ top: liste.current.scrollHeight }); }, [mesajlar, bekle]);
  useEffect(() => {
    if (!acik) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setAcik(false); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [acik]);

  const sor = (metin: string, secilen?: string, goster = metin) => {
    if (bekle || (!metin.trim() && !secilen)) return;
    setMesajlar((m) => [...m, { id: ++sayac.current, ben: true, metin: goster }]);
    setSoru("");
    start(async () => {
      let sonuc: SorSonuc;
      try { sonuc = await sorAction(metin, secilen, onceki.current); if (sonuc.ok) onceki.current = sonuc.varlik ?? null; }
      catch { sonuc = { ok: false, mesaj: "Bağlantı kurulamadı, tekrar deneyin.", oneriler: [] }; }
      setMesajlar((m) => [...m, { id: ++sayac.current, ben: false, sonuc, soru: metin }]);
    });
  };

  return (
    <div className="sor-balon noprint">
      {acik ? (
        <section className="sor-pencere" role="dialog" aria-label="Bir şey sor">
          <header className="sor-bas">
            <b>Bir şey sor</b>
            <button type="button" className="sor-kapat" aria-label="Kapat" onClick={() => setAcik(false)}><X size={18} /></button>
          </header>
          <div className="sor-akis" ref={liste} aria-live="polite">
            {!mesajlar.length ? (
              <div className="sor-msg bot">
                <div>Merhaba, ne öğrenmek istersiniz? İsimle de sorabilirsiniz (müşteri, ürün). Örneğin:</div>
                <div className="sor-oneri">{ornekler.map((q) => <button key={q.id} type="button" className="btn sm" onClick={() => sor(q.metin, q.id)}>{q.metin}</button>)}</div>
              </div>
            ) : null}
            {mesajlar.map((m) => m.ben ? <div key={m.id} className="sor-msg ben">{m.metin}</div> : (
              <div key={m.id} className="sor-msg bot">
                {m.sonuc.ok ? (
                  <>
                    <div className="small muted">{m.sonuc.baslik}{m.sonuc.donem ? ` · ${m.sonuc.donem}` : ""}</div>
                    <div className="sor-metin">{m.sonuc.metin}</div>
                    {m.sonuc.satirlar?.length ? <div className="sor-satirlar">{m.sonuc.satirlar.map(([a, b], i) => <div key={i} className="sor-satir"><span>{a}</span><b>{b}</b></div>)}</div> : null}
                    {m.sonuc.adimlar?.length ? <ol className="sor-adimlar">{m.sonuc.adimlar.map((a, i) => <li key={i}>{a}</li>)}</ol> : null}
                    {m.sonuc.link || m.sonuc.link2 ? (
                      <div className="sor-linkler">
                        {m.sonuc.link ? <Link className="small" href={m.sonuc.link} onClick={() => setAcik(false)}>{m.sonuc.linkAd ?? "Ayrıntıyı aç"}</Link> : null}
                        {m.sonuc.link2 ? <Link className="small" href={m.sonuc.link2} onClick={() => setAcik(false)}>{m.sonuc.link2Ad}</Link> : null}
                      </div>
                    ) : null}
                  </>
                ) : (
                  <>
                    <div>{m.sonuc.mesaj}</div>
                    {m.sonuc.oneriler.length ? <div className="sor-oneri">{m.sonuc.oneriler.map((q) => <button key={q.id} type="button" className="btn sm" onClick={() => sor(m.soru, q.id, q.baslik)}>{q.baslik}</button>)}</div> : null}
                  </>
                )}
              </div>
            ))}
            {bekle ? <div className="sor-msg bot muted">Bakılıyor…</div> : null}
          </div>
          {oneriler.length && !bekle ? (
            <div className="sor-oneri sor-yazarken">{oneriler.map((q) => <button key={q.id} type="button" className="btn sm" onClick={() => sor(soru, q.id)}>{q.baslik}</button>)}</div>
          ) : null}
          <form className="sor-form" onSubmit={(e) => { e.preventDefault(); sor(soru); }}>
            <input ref={girdi} value={soru} maxLength={300} placeholder="Sorunuzu yazın…" aria-label="Soru" onChange={(e) => setSoru(e.target.value)} />
            <button className="btn primary sm" aria-label="Sor" disabled={bekle || !soru.trim()}><Send size={16} /></button>
          </form>
        </section>
      ) : null}
      <button type="button" className="sor-fab" aria-label={acik ? "Soru penceresini kapat" : "Bir şey sor"} aria-expanded={acik} onClick={() => setAcik((a) => !a)}>
        {acik ? <X size={22} /> : <MessageCircle size={24} />}
      </button>
    </div>
  );
}
