"use client";
import { useEffect, useState } from "react";
import { pushPublicKey, removePushSubscription, savePushSubscription, testPush } from "@/app/actions/push";

function b64ToBytes(b64: string) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

/** Profil ayarlarında "Bildirimleri aç / kapat" ve "Deneme bildirimi gönder" */
export function PushToggle() {
  const [state, setState] = useState<"loading" | "unsupported" | "denied" | "off" | "on">("loading");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return setState("unsupported");
      if (Notification.permission === "denied") return setState("denied");
      const reg = await navigator.serviceWorker.register("/sw.js");
      const sub = await reg.pushManager.getSubscription();
      setState(sub ? "on" : "off");
    })().catch(() => setState("unsupported"));
  }, []);

  async function enable() {
    setBusy(true); setMsg(null);
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") { setState(perm === "denied" ? "denied" : "off"); return; }
      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const key = await pushPublicKey();
      let sub = await reg.pushManager.getSubscription();
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(key) });
      const r = await savePushSubscription(sub.toJSON() as never, navigator.userAgent);
      if (!r.ok) { await sub.unsubscribe().catch(() => {}); setMsg({ ok: false, text: r.error ?? "Kaydedilemedi" }); return; }
      setState("on"); setMsg({ ok: true, text: "Bildirimler bu cihazda açıldı" });
    } catch {
      setMsg({ ok: false, text: "Bildirimler açılamadı. Telefonda siteyi ana ekrana ekleyip oradan açmanız gerekebilir." });
    } finally { setBusy(false); }
  }

  async function disable() {
    setBusy(true); setMsg(null);
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      const sub = await reg?.pushManager.getSubscription();
      if (sub) { await removePushSubscription(sub.endpoint); await sub.unsubscribe(); }
      setState("off"); setMsg({ ok: true, text: "Bu cihazda bildirimler kapatıldı" });
    } finally { setBusy(false); }
  }

  async function test() {
    setBusy(true); setMsg(null);
    try { const r = await testPush(); setMsg(r.ok ? { ok: true, text: "Deneme bildirimi gönderildi" } : { ok: false, text: r.error ?? "Gönderilemedi" }); }
    finally { setBusy(false); }
  }

  if (state === "loading") return <p className="small muted">Kontrol ediliyor…</p>;
  if (state === "unsupported") return <p className="small muted">Bu tarayıcı bildirimleri desteklemiyor. iPhone'da siteyi Safari'den &quot;Ana Ekrana Ekle&quot; ile ekleyip oradan açın.</p>;
  if (state === "denied") return <p className="small muted">Bildirim izni tarayıcıda engellenmiş. Tarayıcının site ayarlarından bildirimlere izin verip sayfayı yenileyin.</p>;
  return (
    <div className="row" style={{ gap: 8, flexWrap: "wrap", alignItems: "center" }}>
      {state === "on"
        ? <><button type="button" disabled={busy} onClick={test}>Deneme bildirimi gönder</button><button type="button" disabled={busy} onClick={disable}>Bu cihazda kapat</button></>
        : <button type="button" className="primary" disabled={busy} onClick={enable}>Bildirimleri aç</button>}
      {msg ? <span className={`small ${msg.ok ? "" : "err"}`}>{msg.text}</span> : null}
    </div>
  );
}
