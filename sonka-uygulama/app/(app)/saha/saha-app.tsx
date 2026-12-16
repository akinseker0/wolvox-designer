"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { clickToCall } from "@/app/actions/pbx";
import { SignaturePad } from "@/components/signature-pad";

// Saha (internetsiz) ekranı — 03-teknisyen-saha.md
// İş listesi localStorage'da, kapatılan işler (fotoğraflarıyla) IndexedDB kuyruğunda durur; bağlantı gelince sırayla gönderilir.

type Job = {
  id: string; orderNo: number; status: string; customer: string; phone: string | null; address: string; lat: number | null; lng: number | null;
  service: string; items: string[]; description: string | null; due: number; saleDue?: number; saleNo?: number | null; target: string | null; photos: number; partnerJob: boolean; scheduledAt: string | null;
  priority?: string; requestType?: string; appointmentAt?: string | null; appointmentEnd?: string | null; startedAt?: string | null; fault?: string | null; device?: string | null;
};
const PRIO: Record<string, string> = { ACIL: "Acil", YUKSEK: "Yüksek öncelik", DUSUK: "Düşük öncelik" };
const START_KEY = "saha.basla.v1";
const hm = (iso: string) => new Date(iso).toLocaleTimeString("tr-TR", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit" });
type QItem = {
  qid: string; jobId: string; orderNo: number; customer: string; createdAt: string; state: "pending" | "failed"; error?: string;
  fields: Record<string, string>; photos: Blob[];
};

const LIST_KEY = "saha.liste.v1";
const DB = "saha", STORE = "kuyruk";

function idb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: "qid" });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function qAll(): Promise<QItem[]> {
  const d = await idb();
  return new Promise((res, rej) => { const r = d.transaction(STORE).objectStore(STORE).getAll(); r.onsuccess = () => res((r.result as QItem[]).sort((a, b) => a.createdAt.localeCompare(b.createdAt))); r.onerror = () => rej(r.error); });
}
async function qPut(it: QItem) {
  const d = await idb();
  return new Promise<void>((res, rej) => { const t = d.transaction(STORE, "readwrite"); t.objectStore(STORE).put(it); t.oncomplete = () => res(); t.onerror = () => rej(t.error); });
}
async function qDel(qid: string) {
  const d = await idb();
  return new Promise<void>((res, rej) => { const t = d.transaction(STORE, "readwrite"); t.objectStore(STORE).delete(qid); t.oncomplete = () => res(); t.onerror = () => rej(t.error); });
}

const tl = (v: number) => "₺" + v.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const when = (iso: string) => new Date(iso).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const navUrl = (j: Job) => (j.lat && j.lng ? `https://www.google.com/maps/dir/?api=1&destination=${j.lat},${j.lng}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(j.address)}`);

function getPos(): Promise<GeolocationPosition | null> {
  return new Promise((res) => {
    if (!("geolocation" in navigator)) return res(null);
    navigator.geolocation.getCurrentPosition(res, () => res(null), { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  });
}

export function SahaApp({ pbx = false, maxPhotos = 4 }: { pbx?: boolean; maxPhotos?: number }) {
  // "İşe başladım": internetsizken de çalışsın diye an telefonda tutulur, işi bitirince birlikte gönderilir
  const [started, setStarted] = useState<Record<string, string>>({});
  useEffect(() => { try { setStarted(JSON.parse(localStorage.getItem(START_KEY) || "{}")); } catch { /* bozuk kayıt */ } }, []);
  const markStart = (id: string) => { const next = { ...started, [id]: new Date().toISOString() }; setStarted(next); localStorage.setItem(START_KEY, JSON.stringify(next)); };
  const [online, setOnline] = useState(true);
  const [list, setList] = useState<{ at: string; jobs: Job[] } | null>(null);
  const [queue, setQueue] = useState<QItem[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const flushing = useRef(false);

  const say = (m: string) => { setToast(m); setTimeout(() => setToast(null), 4000); };

  const saveList = (l: { at: string; jobs: Job[] }) => { setList(l); try { localStorage.setItem(LIST_KEY, JSON.stringify(l)); } catch { /* dolu */ } };

  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/saha/liste", { cache: "no-store" });
      if (!r.ok) { if (r.status === 401) say("Oturum kapanmış; internet varken yeniden giriş yapın"); return; }
      saveList(await r.json());
    } catch { /* internet yok: eldeki liste kalır */ }
  }, []);

  const send = async (it: QItem): Promise<"ok" | "retry" | "failed"> => {
    const fd = new FormData();
    for (const [k, v] of Object.entries(it.fields)) fd.append(k, v);
    it.photos.forEach((b, i) => fd.append("photo", b, `foto-${i + 1}.jpg`));
    try {
      const r = await fetch("/api/saha/bitir", { method: "POST", body: fd });
      const body = await r.json().catch(() => ({}));
      if (r.ok) return "ok";
      if (r.status >= 500) return "retry";
      await qPut({ ...it, state: "failed", error: body.error ?? `Sunucu ${r.status} döndü` });
      return "failed";
    } catch { return "retry"; }
  };

  const flush = useCallback(async () => {
    if (flushing.current || !navigator.onLine) return;
    flushing.current = true;
    try {
      for (const it of await qAll()) {
        if (it.state !== "pending") continue;
        const r = await send(it);
        if (r === "ok") {
          await qDel(it.qid);
          try { const m = JSON.parse(localStorage.getItem(START_KEY) || "{}"); delete m[it.jobId]; localStorage.setItem(START_KEY, JSON.stringify(m)); } catch { /* */ }
          setList((l) => { const n = l ? { ...l, jobs: l.jobs.filter((j) => j.id !== it.jobId) } : l; if (n) try { localStorage.setItem(LIST_KEY, JSON.stringify(n)); } catch { /* */ } return n; });
          say(`#${it.orderNo} ${it.customer} gönderildi`);
        } else if (r === "retry") break;
      }
    } finally {
      flushing.current = false;
      setQueue(await qAll());
    }
  }, []);

  useEffect(() => {
    try { const s = localStorage.getItem(LIST_KEY); if (s) setList(JSON.parse(s)); } catch { /* bozuk */ }
    qAll().then(setQueue).catch(() => {});
    setOnline(navigator.onLine);
    const on = () => { setOnline(true); flush().then(refresh); };
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
    if (navigator.onLine) flush().then(refresh);
    const t = setInterval(() => { if (navigator.onLine) flush(); }, 30000);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); clearInterval(t); };
  }, [flush, refresh]);

  async function onFinish(job: Job, form: HTMLFormElement) {
    const f = new FormData(form);
    const cash = Number(String(f.get("collectedAmount") || "0").replace(",", ".")) || 0;
    if (cash < 0) return say("Tutar negatif olamaz");
    if (cash - job.due > 0.009) return say(`Alınan nakit, alınacak tutardan (${tl(job.due)}) fazla olamaz`);
    // nakit önce işe, artanı bağlı satışa; kalan ödeme şekli yalnız işin kalanı için sorulur
    const rest = Math.max(0, Math.round((job.due - (job.saleDue ?? 0) - cash) * 100) / 100);
    const rm = String(f.get("remainderMethod") || "");
    if (rest > 0.009 && !job.partnerJob && !rm) return say(`Kalan ${tl(rest)} için ödeme şeklini seçin`);
    const photos = (f.getAll("photo") as File[]).filter((x) => x && x.size > 0);
    if (job.photos + photos.length < 1) return say("İşi bitirmek için en az 1 fotoğraf çekin veya seçin");
    if (job.photos + photos.length > maxPhotos) return say(`En fazla ${maxPhotos} fotoğraf eklenebilir`);
    const sig = String(f.get("signature") || "");
    if (sig && String(f.get("signedName") || "").trim().length < 2) return say("İmzalayanın adını yazın");
    setBusy(true);
    const fields: Record<string, string> = { id: job.id, collectedAmount: String(cash), remainderMethod: rm, closeNote: String(f.get("closeNote") || ""), photoType: String(f.get("photoType") || "OTHER"), diagnosis: String(f.get("diagnosis") || "") };
    if (sig) Object.assign(fields, { signature: sig, signedName: String(f.get("signedName")).trim() });
    if (started[job.id] && !job.startedAt) fields.startedAt = started[job.id];
    if (f.get("saveToCustomer") === "on") {
      const p = await getPos();
      if (p) Object.assign(fields, { gpsLat: String(p.coords.latitude), gpsLng: String(p.coords.longitude), gpsAccuracy: String(Math.round(p.coords.accuracy)), saveToCustomer: "on" });
      else say("Konum alınamadı; iş konumsuz kaydedilecek");
    }
    const it: QItem = { qid: `${job.id}-${Date.now()}`, jobId: job.id, orderNo: job.orderNo, customer: job.customer, createdAt: new Date().toISOString(), state: "pending", fields, photos };
    await qPut(it);
    setQueue(await qAll());
    setOpen(null);
    setBusy(false);
    if (navigator.onLine) await flush();
    else say("Kaydedildi; internet gelince gönderilecek");
  }

  const qFor = (id: string) => queue.find((q) => q.jobId === id);
  const jobs = list?.jobs ?? [];
  const orphan = queue.filter((q) => !jobs.some((j) => j.id === q.jobId));

  return (
    <div className="saha">
      <div className="card saha-bar">
        <span className={`badge ${online ? "b-COMPLETED" : "b-CANCELLED"}`}>{online ? "İnternet var" : "İnternet yok — işleri yine de kapatabilirsiniz"}</span>
        <span className="small">{list ? `Liste: ${when(list.at)}` : "Liste henüz alınmadı"}</span>
        <button className="sm" onClick={() => refresh()} disabled={!online}>Yenile</button>
        {queue.length ? <span className="small warn">{queue.filter((q) => q.state === "pending").length} iş sırada{queue.some((q) => q.state === "failed") ? `, ${queue.filter((q) => q.state === "failed").length} gönderilemedi` : ""}</span> : null}
      </div>
      {toast ? <div className="flash ok" role="status">{toast}</div> : null}
      {!list ? <div className="card empty">İş listesi telefona henüz kaydedilmedi. İnternet varken bu sayfayı bir kez açın.</div> : null}
      {list && !jobs.length ? <div className="card empty">Size atanmış açık iş yok.</div> : null}

      {[...jobs.map((j) => ({ j, q: qFor(j.id) })), ...orphan.map((q) => ({ j: null as Job | null, q }))].map(({ j, q }) => (
        <div key={j?.id ?? q!.qid} className="card saha-job">
          {j ? (
            <>
              <div className="row-between"><b>{j.customer}</b><span className="small">{j.priority && PRIO[j.priority] ? <span className={`badge ${j.priority === "ACIL" ? "b-CANCELLED" : "b-POSTPONED"}`}>{PRIO[j.priority]}</span> : null} #{j.orderNo}</span></div>
              {j.appointmentAt ? <div className="small"><b>Randevu:</b> {when(j.appointmentAt)}{j.appointmentEnd ? `–${hm(j.appointmentEnd)}` : ""}</div> : null}
              {j.device ? <div className="small">Cihaz: {j.device}</div> : null}
              {j.fault ? <div className="small">Bildirilen arıza: {j.fault}</div> : null}
              <div className="small">{j.service}{j.scheduledAt ? ` · Planlanan ${new Date(j.scheduledAt).toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })}` : ""}{j.status === "POSTPONED" ? " · Ertelendi" : ""}</div>
              <div className="small">{j.address}</div>
              {j.target ? <div className="small"><b>Nakil, yeni adres:</b> {j.target}</div> : null}
              {j.items.length ? <div className="small">{j.items.join(", ")}</div> : null}
              {j.description ? <div className="small muted">{j.description}</div> : null}
              <div>Alınacak: <b>{tl(j.due)}</b>{j.saleDue ? <span className="small muted"> · {tl(j.saleDue)} satış #{j.saleNo} borcu dahil</span> : null}{j.partnerJob ? <span className="small muted"> · partner işi</span> : null}</div>
            </>
          ) : <div><b>#{q!.orderNo} {q!.customer}</b></div>}
          {q ? (
            q.state === "pending" ? (
              <div className="small"><span className="badge b-POSTPONED">Sırada</span> İnternet gelince otomatik gönderilecek.</div>
            ) : (
              <div className="small">
                <span className="badge b-CANCELLED">Gönderilemedi</span> {q.error}
                <div className="actions" style={{ marginTop: 6 }}>
                  <button className="sm" onClick={async () => { await qPut({ ...q, state: "pending", error: undefined }); setQueue(await qAll()); flush(); }}>Tekrar dene</button>
                  <button className="sm danger" onClick={async () => { if (confirm("Bu kapatma telefondan silinsin mi? Gönderilmemiş bilgiler kaybolur.")) { await qDel(q.qid); setQueue(await qAll()); } }}>Telefondan sil</button>
                </div>
              </div>
            )
          ) : j ? (
            <>
              <div className="actions" style={{ marginTop: 8 }}>
                {j.phone ? <a className="btn sm" href={`tel:0${j.phone}`}>Ara</a> : null}
                {pbx && online && j.phone ? <form action={clickToCall} style={{ display: "inline" }}><input type="hidden" name="number" value={j.phone} /><input type="hidden" name="workOrderId" value={j.id} /><button className="sm">Santralden ara</button></form> : null}
                <a className="btn sm" href={navUrl(j)} target="_blank" rel="noreferrer">Yol tarifi</a>
                {j.startedAt || started[j.id] ? <span className="small muted">Başladı {hm((j.startedAt || started[j.id])!)}</span> : <button className="sm" onClick={() => markStart(j.id)}>İşe başladım</button>}
                <button className="sm primary" onClick={() => setOpen(open === j.id ? null : j.id)}>İŞİ BİTİR</button>
              </div>
              {open === j.id ? (
                <form className="form-grid saha-form" onSubmit={(e) => { e.preventDefault(); onFinish(j, e.currentTarget); }}>
                  <label className="f">Alınan nakit (en çok {tl(j.due)})<input name="collectedAmount" type="number" step="0.01" min={0} max={j.due} defaultValue={j.due} inputMode="decimal" /></label>
                  {j.partnerJob ? <p className="small muted wide">Kalan tutarı partner tahsil eder.</p> : (
                    <label className="f">Kalan ödeme<select name="remainderMethod" defaultValue=""><option value="">Kalan yok</option><option value="TRANSFER">Havale</option><option value="CARD">Kredi kartı</option><option value="OPEN">Açık hesap</option></select></label>
                  )}
                  <label className="f">Fotoğraf türü<select name="photoType" defaultValue="INSTALL"><option value="BEFORE">İşlem öncesi</option><option value="AFTER">İşlem sonrası</option><option value="INSTALL">Kurulum</option><option value="MOUNT">Montaj</option><option value="FILTER">Filtre değişimi</option><option value="OTHER">Diğer</option></select></label>
                  <label className="f">Fotoğraf {j.photos ? `(işte ${j.photos} fotoğraf var)` : "(zorunlu)"}<input name="photo" type="file" accept="image/*" multiple required={!j.photos} /></label>
                  <label className="f wide">Arıza tespiti<textarea name="diagnosis" rows={2} placeholder="Ne buldunuz?" /></label>
                  <label className="f wide">Not<textarea name="closeNote" rows={2} /></label>
                  <div className="wide"><div className="small"><b>Müşteri imzası</b> (isteğe bağlı)</div><SignaturePad /><label className="f">İmzalayan ad soyad<input name="signedName" /></label></div>
                  <label className="f wide"><span><input type="checkbox" name="saveToCustomer" defaultChecked /> Müşterinin yanındayım, konumunu kaydet</span></label>
                  <div className="wide"><button className="primary" disabled={busy}>{online ? "İŞİ BİTİR" : "Kaydet (internet gelince gönderilir)"}</button></div>
                </form>
              ) : null}
            </>
          ) : null}
        </div>
      ))}
    </div>
  );
}
