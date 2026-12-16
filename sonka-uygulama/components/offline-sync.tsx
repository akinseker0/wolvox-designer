"use client";
// İnternetsiz çalışma: her sayfada çalışır. Telefondaki sırayı internet gelince gönderir, okuma verisini tazeler,
// İnternetsiz işlemler ekranını telefona kaydettirir ve internet yokken uyarır. Ekran: app/(app)/cevrimdisi.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CloudOff, RefreshCw, LogOut } from "lucide-react";
import { CHANGED, clearOfflineData, flush, getSnapshot, qAll, refreshSnapshot, unsentCount } from "@/lib/offline-store";

const STALE_MS = 10 * 60 * 1000;

export function OfflineSync({ userId, offlineEnabled = true, tech = false }: { userId: string; offlineEnabled?: boolean; tech?: boolean }) {
  const [online, setOnline] = useState(true);
  const [pending, setPending] = useState(0);
  const [failed, setFailed] = useState(0);
  const busy = useRef(false);

  useEffect(() => {
    if (!offlineEnabled) return;
    const count = async () => {
      try { const q = (await qAll()).filter((x) => x.userId === userId); setPending(q.filter((x) => x.state !== "failed").length); setFailed(q.filter((x) => x.state === "failed").length); } catch { /* */ }
    };
    const sync = async (force = false) => {
      if (busy.current || !navigator.onLine) return;
      busy.current = true;
      try {
        await flush(userId);
        const s = await getSnapshot().catch(() => null);
        if (force || !s || s.user.id !== userId || Date.now() - Date.parse(s.at) > STALE_MS) await refreshSnapshot();
      } finally { busy.current = false; }
    };
    setOnline(navigator.onLine);
    count();
    const onOn = () => { setOnline(true); sync(true); };
    const onOff = () => setOnline(false);
    window.addEventListener("online", onOn);
    window.addEventListener("offline", onOff);
    window.addEventListener(CHANGED, count);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").then(() => navigator.serviceWorker.ready).then((r) => {
        // İnternetsiz işlemler ekranı ve saha ekranı telefona kaydedilsin
        if (navigator.onLine) r.active?.postMessage({ type: "warm", urls: tech ? ["/cevrimdisi", "/saha"] : ["/cevrimdisi"] });
      }).catch(() => {});
    }
    sync();
    const t = setInterval(() => { if (document.visibilityState === "visible") sync(); }, 30000);
    return () => { window.removeEventListener("online", onOn); window.removeEventListener("offline", onOff); window.removeEventListener(CHANGED, count); clearInterval(t); };
  }, [userId, offlineEnabled, tech]);

  if (!offlineEnabled) return null;
  return (
    <>
      <Link href="/cevrimdisi" className={`hpill${online ? " ghost" : ""}`} title="İnternetsiz işlemler" style={online ? undefined : { color: "var(--bad)" }}>
        {online ? <RefreshCw size={13} /> : <CloudOff size={13} />}
        {!online ? "İnternet yok" : pending || failed ? "" : <span className="hide-sm">İnternetsiz</span>}
        {pending ? <b>{pending} sırada</b> : null}
        {failed ? <b style={{ color: "var(--bad)" }}>{failed} gönderilemedi</b> : null}
      </Link>
    </>
  );
}

/** İnternet yokken sayfanın üstünde: hangi işlemlerin internetsiz yapılabileceğini söyler. */
export function OfflineBanner() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    setOnline(navigator.onLine);
    const a = () => setOnline(true), b = () => setOnline(false);
    window.addEventListener("online", a); window.addEventListener("offline", b);
    return () => { window.removeEventListener("online", a); window.removeEventListener("offline", b); };
  }, []);
  if (online) return null;
  return (
    <div className="flash err noprint" role="status">
      İnternet yok. Bu ekrandaki bilgiler son açılıştan kalma olabilir. Satış, tahsilat, yeni müşteri, iş emri, not, görev ve stok hareketini{" "}
      <Link href="/cevrimdisi"><b>İnternetsiz işlemler</b></Link> ekranından yapabilirsiniz; internet gelince kendiliğinden kaydedilir.
    </div>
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
