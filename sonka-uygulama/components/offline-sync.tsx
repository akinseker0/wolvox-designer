"use client";
// İnternetsiz çalışma: her sayfada çalışır. Telefondaki sırayı internet gelince gönderir, okuma verisini tazeler,
// internetsiz ekranı telefona kaydettirir (public/sw.js) ve internet yokken üstte şerit gösterir.
// İnternet yokken açılan sayfalar telefondaki verilerle açılır: app/(app)/cevrimdisi/offline-app.tsx.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CloudOff, RefreshCw, LogOut } from "lucide-react";
import { OFFLINE_FLASH } from "./offline-forms";
import { CHANGED, clearOfflineData, flush, getSnapshot, qAll, refreshSnapshot, unsentCount } from "@/lib/offline-store";

const STALE_MS = 10 * 60 * 1000;

/** İnternet durumu ve telefondaki sıranın sayıları. */
function useQueueState(userId: string, enabled: boolean) {
  const [online, setOnline] = useState(true);
  const [pending, setPending] = useState(0);
  const [failed, setFailed] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    const count = async () => {
      try { const q = (await qAll()).filter((x) => x.userId === userId); setPending(q.filter((x) => x.state !== "failed").length); setFailed(q.filter((x) => x.state === "failed").length); } catch { /* */ }
    };
    setOnline(navigator.onLine);
    count();
    const a = () => setOnline(true), b = () => setOnline(false);
    window.addEventListener("online", a); window.addEventListener("offline", b); window.addEventListener(CHANGED, count);
    return () => { window.removeEventListener("online", a); window.removeEventListener("offline", b); window.removeEventListener(CHANGED, count); };
  }, [userId, enabled]);
  return { online, pending, failed };
}

export function OfflineSync({ userId, offlineEnabled = true }: { userId: string; offlineEnabled?: boolean }) {
  const { online, pending, failed } = useQueueState(userId, offlineEnabled);
  const busy = useRef(false);

  useEffect(() => {
    if (!offlineEnabled) return;
    const sync = async (force = false) => {
      if (busy.current || !navigator.onLine) return;
      busy.current = true;
      try {
        const sent = (await flush(userId)).sent;
        const s = await getSnapshot().catch(() => null);
        if (force || sent || !s || s.user.id !== userId || s.v !== 2 || Date.now() - Date.parse(s.at) > STALE_MS) await refreshSnapshot();
      } finally { busy.current = false; }
    };
    const onOn = () => sync(true);
    window.addEventListener("online", onOn);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").then(() => navigator.serviceWorker.ready).then((r) => {
        // İnternetsiz ekran (bütün sayfaların telefondaki karşılığı) telefona kaydedilsin
        if (navigator.onLine) r.active?.postMessage({ type: "warm" });
      }).catch(() => {});
    }
    sync();
    const t = setInterval(() => { if (document.visibilityState === "visible") sync(); }, 30000);
    return () => { window.removeEventListener("online", onOn); clearInterval(t); };
  }, [userId, offlineEnabled]);

  if (!offlineEnabled) return null;
  if (online && !pending && !failed) return null;
  return (
    <Link href="/cevrimdisi" className="hpill" title="Bekleyen işlemler" style={online ? undefined : { color: "var(--bad)" }}>
      {online ? <RefreshCw size={13} /> : <CloudOff size={13} />}
      {!online ? "İnternet yok" : null}
      {pending ? <b>{pending} bekliyor</b> : null}
      {failed ? <b style={{ color: "var(--bad)" }}>{failed} gönderilemedi</b> : null}
    </Link>
  );
}

/** Sayfanın üstünde şerit: internet yokken ve gönderilemeyen işlem varken. */
export function OfflineBanner({ userId, enabled = true }: { userId: string; enabled?: boolean }) {
  const { online, pending, failed } = useQueueState(userId, enabled);
  // Bu sayfa internetsiz ekran mı (servis çalışanı açtıysa)? O zaman "internetsiz aç" düğmesi gerekmez.
  const [shell, setShell] = useState(false);
  useEffect(() => { setShell(!!document.querySelector("[data-cevrimdisi]")); }, [online]);
  // Normal sayfada form internet yokken sıraya alındıysa (components/offline-forms.tsx) bir kez söylenir
  const [note, setNote] = useState<string | null>(null);
  useEffect(() => {
    try { const m = sessionStorage.getItem(OFFLINE_FLASH); if (m) { sessionStorage.removeItem(OFFLINE_FLASH); setNote(m); } } catch { /* */ }
  }, []);
  if (!enabled) return null;
  const noteEl = note ? <div className="flash ok noprint" role="status">{note}</div> : null;
  if (online) {
    if (!failed) return noteEl;
    return <>{noteEl}<div className="flash err noprint" role="status">{failed} işlem gönderilemedi. <Link href="/cevrimdisi"><b>Bekleyen işlemler</b></Link> ekranından düzeltip yeniden gönderin.</div></>;
  }
  return (
    <>
      {noteEl}
      <div className="flash err noprint" role="status">
        <b>İnternet yok{pending ? `, ${pending} işlem bekliyor` : ""}.</b>{" "}
        {shell
          ? "Ekranlar telefondaki son verilerle açılıyor; yaptığınız işlemler internet gelince sırayla kaydedilir."
          : <>Servis bitirme, tahsilat, not ve görev kayıtları telefonda sıraya alınır; yazdıklarınız kaybolmaz. <button className="sm" onClick={() => location.reload()}>İnternetsiz aç</button></>}
        {failed ? <> · <a href="/cevrimdisi">{failed} işlem gönderilemedi</a></> : null}
      </div>
    </>
  );
}

/** Çıkış: telefonda gönderilmemiş işlem varsa uyarır; çıkınca telefona kaydedilen veriler silinir. */
export function LogoutButton({ action }: { action: () => Promise<void> }) {
  const form = useRef<HTMLFormElement>(null);
  const ok = useRef(false);
  return (
    <form ref={form} action={action} onSubmit={(e) => {
      if (ok.current) return;
      e.preventDefault();
      (async () => {
        const c = await unsentCount();
        if (c && !confirm(`Telefonda henüz gönderilmemiş ${c} işlem var. Çıkarsanız bu işlemler silinir. Yine de çıkılsın mı?\n\n(Göndermek için önce internete bağlanın.)`)) return;
        await clearOfflineData();
        ok.current = true;
        form.current?.requestSubmit();
      })();
    }}>
      <button className="hb" title="Çıkış" aria-label="Çıkış"><LogOut size={17} /></button>
    </form>
  );
}
