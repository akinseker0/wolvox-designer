"use client";
import { useEffect, useRef, useState } from "react";
import { callWindowCustomer, callWindowNote } from "@/app/actions/pbx";
import { AddressSelects } from "./address-select";
import { ILLER } from "@/lib/iller";

type Summary = { id: string; name: string; cardNote: string | null; lastNote: string | null; openCount: number; debt: number; lastWo: { id: string; orderNo: number; status: string; service: string | null; at: string } | null };
type Live = { id: string; direction: string; number: string; state: "RINGING" | "DIALING" | "TALKING" | "ENDED"; liveAt: string; topic: string | null; note: string | null; customer: Summary | null; owners: { id: string; name: string }[] };

const STATE = { RINGING: "Arıyor", DIALING: "Aranıyor", TALKING: "Görüşülüyor", ENDED: "Görüşme bitti" };
const TOPICS: [string, string][] = [["ARIZA", "Arıza"], ["RANDEVU", "Randevu"], ["FIYAT", "Fiyat sordu"], ["SIKAYET", "Şikayet"], ["ODEME", "Ödeme"], ["DIGER", "Bilgi / diğer"]];
const SEEN = "santral.pencere.gorulen";
const tl = (v: number) => v.toLocaleString("tr-TR", { style: "currency", currency: "TRY" });
const day = (s: string) => new Date(s).toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" });
const phone = (raw: string) => { const p = raw.replace(/^0+/, ""); return p.length === 10 ? `0${p.slice(0, 3)} ${p.slice(3, 6)} ${p.slice(6, 8)} ${p.slice(8)}` : raw; };

/**
 * Arayan müşteri penceresi (15-santral-sms.md "Arayan müşteri penceresi"): çalan ve konuşulan aramaları 5 saniyede bir sorar.
 * Kayıtlı müşteride son iş, açık iş sayısı, borç ve kart notu; kayıtsız numarada "Yeni müşteri olarak kaydet".
 * Konu / not buradan kaydedilir. Biten arama, bu tarayıcıda canlıyken görüldüyse 15 dakika "Görüşme bitti" kartı olarak kalır.
 */
export function LiveCall() {
  const [calls, setCalls] = useState<Live[]>([]);
  const [perm, setPerm] = useState({ canCustomer: false, canWo: false });
  const [hidden, setHidden] = useState<string[]>([]);
  const seen = useRef<Set<string>>(new Set());
  useEffect(() => {
    try { seen.current = new Set(JSON.parse(sessionStorage.getItem(SEEN) ?? "[]") as string[]); } catch { /* boş başla */ }
    let stop = false;
    const tick = async () => {
      if (document.hidden) return;
      try {
        const r = await fetch("/api/santral/canli", { cache: "no-store" });
        if (!r.ok || stop) return;
        const j = (await r.json()) as { calls: Live[]; canCustomer: boolean; canWo: boolean };
        for (const c of j.calls) if (c.state !== "ENDED") seen.current.add(c.id);
        sessionStorage.setItem(SEEN, JSON.stringify([...seen.current].slice(-50)));
        setCalls(j.calls.filter((c) => c.state !== "ENDED" || seen.current.has(c.id)));
        setPerm({ canCustomer: j.canCustomer, canWo: j.canWo });
      } catch { /* ağ yoksa sessiz geç */ }
    };
    void tick();
    const t = setInterval(tick, 5000);
    return () => { stop = true; clearInterval(t); };
  }, []);
  const show = calls.filter((c) => !hidden.includes(c.id)).slice(0, 3);
  if (!show.length) return null;
  return (
    <div className="live-call noprint" role="status">
      {show.map((c) => <CallCard key={c.id} c={c} perm={perm} onClose={() => setHidden((h) => [...h, c.id])} />)}
    </div>
  );
}

function CallCard({ c, perm, onClose }: { c: Live; perm: { canCustomer: boolean; canWo: boolean }; onClose: () => void }) {
  const [mode, setMode] = useState<"" | "note" | "customer">("");
  const [msg, setMsg] = useState<{ ok?: string; error?: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const run = async (e: React.FormEvent<HTMLFormElement>, fn: (fd: FormData) => Promise<{ ok?: string; error?: string }>) => {
    e.preventDefault();
    setBusy(true);
    try { const r = await fn(new FormData(e.currentTarget)); setMsg(r); if (r.ok) setMode(""); }
    catch { setMsg({ error: "Kaydedilemedi, bağlantıyı kontrol edin" }); }
    finally { setBusy(false); }
  };
  const cu = c.customer;
  return (
    <div className={`live-call-card${c.state === "ENDED" ? " ended" : ""}`}>
      <button className="sm live-call-x" onClick={onClose} aria-label="Kapat">×</button>
      <div className="small muted">{c.direction === "OUT" ? "Giden" : "Gelen"} · <b>{STATE[c.state]}</b></div>
      <b>{phone(c.number)}</b>
      {cu ? (
        <>
          <a href={`/musteriler/${cu.id}`}><b>{cu.name}</b></a>
          <div className="small">
            {cu.lastWo ? <>Son servis: <a href={`/is-emirleri/${cu.lastWo.id}`}>#{cu.lastWo.orderNo}</a> {cu.lastWo.service ?? ""} · {cu.lastWo.status} · {day(cu.lastWo.at)}<br /></> : <>Daha önce servis açılmamış<br /></>}
            Açık servis: <b>{cu.openCount}</b> · Borç: <b className={cu.debt > 0 ? "neg" : undefined}>{tl(cu.debt)}</b>
          </div>
          {cu.cardNote ? <div className="small live-call-note">Kart notu: {cu.cardNote}</div> : null}
          {cu.lastNote ? <div className="small muted live-call-note">Son not: {cu.lastNote}</div> : null}
        </>
      ) : c.owners.length ? (
        <div className="small">Bu numara kayıtlı: {c.owners.map((o, i) => <span key={o.id}>{i ? ", " : ""}<a href={`/musteriler/${o.id}`}>{o.name}</a></span>)}</div>
      ) : <div className="small muted">Kayıtlı müşteri değil</div>}
      {c.topic || c.note ? <div className="small">Not: {c.topic ? TOPICS.find((t) => t[0] === c.topic)?.[1] : ""}{c.topic && c.note ? " · " : ""}{c.note}</div> : null}
      {msg ? <div className={`small ${msg.error ? "neg" : "pos"}`}>{msg.error ?? msg.ok}</div> : null}
      <div className="actions" style={{ marginTop: 4 }}>
        {cu && perm.canWo ? <a className="btn sm primary" href={`/is-emirleri/yeni?customerId=${cu.id}`}>Servis aç</a> : null}
        {!cu && !c.owners.length && perm.canCustomer ? <button className="sm" onClick={() => setMode(mode === "customer" ? "" : "customer")}>Yeni müşteri olarak kaydet</button> : null}
        <button className="sm" onClick={() => setMode(mode === "note" ? "" : "note")}>Konu / not yaz</button>
        <a className="btn sm" href={`/santral/aramalar/${c.id}`}>Arama</a>
      </div>
      {mode === "note" ? (
        <form className="live-call-form" onSubmit={(e) => run(e, callWindowNote)}>
          <input type="hidden" name="id" value={c.id} />
          <select name="topic" defaultValue={c.topic ?? ""} aria-label="Konu"><option value="">Konu seçin</option>{TOPICS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <textarea name="note" rows={2} defaultValue={c.note ?? ""} placeholder="Not" />
          {cu ? <label className="small"><input type="checkbox" name="toCustomer" defaultChecked /> Müşteri kartına da ekle</label> : null}
          <button className="sm primary" disabled={busy}>Notu kaydet</button>
        </form>
      ) : null}
      {mode === "customer" ? (
        <form className="live-call-form" onSubmit={(e) => run(e, callWindowCustomer)}>
          <input type="hidden" name="id" value={c.id} />
          <input name="name" placeholder="Ad soyad / unvan" required />
          <AddressSelects names={{ city: "city", district: "district", neighborhood: "neighborhood" }} iller={ILLER} init={{}} required />
          <input name="addressNote" placeholder="Adres tarifi" />
          <button className="sm primary" disabled={busy}>Kaydet</button>
        </form>
      ) : null}
    </div>
  );
}
