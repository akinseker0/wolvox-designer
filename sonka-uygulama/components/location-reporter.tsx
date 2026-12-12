"use client";
import { useEffect, useState } from "react";

/** Teknisyen uygulaması açıkken konumu gönderir: dakikada bir, hareket hâlinde (≥ 2 m/sn) 20 saniyede bir.
 *  Sekme gizliyken veya telefon kilitliyken göndermez; canlı takip son bilinen yeri gösterir.
 *  Konum izni kapalıysa ya da konum alınamıyorsa teknisyene uyarı gösterir (03-teknisyen-saha.md). */
export function LocationReporter() {
  const [warn, setWarn] = useState<string | null>(null);
  useEffect(() => {
    if (!("geolocation" in navigator)) { setWarn("Bu tarayıcı konum vermiyor; canlı takipte yeriniz görünmez."); return; }
    let lastSent = 0;
    let latest: GeolocationPosition | null = null;
    const send = (p: GeolocationPosition) => {
      if (!navigator.onLine || document.visibilityState !== "visible") return;
      const moving = (p.coords.speed ?? 0) >= 2;
      if (Date.now() - lastSent < (moving ? 20_000 : 60_000)) return;
      lastSent = Date.now();
      fetch("/api/konum", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: Math.round(p.coords.accuracy), speed: p.coords.speed }) }).catch(() => {});
    };
    const onErr = (e: GeolocationPositionError) => {
      if (e.code === e.PERMISSION_DENIED) setWarn("Konum izni kapalı. Canlı takipte yeriniz görünmez; tarayıcı ayarlarından bu siteye konum izni verin.");
      else if (e.code === e.POSITION_UNAVAILABLE) setWarn("Konum alınamıyor. Telefonun konum (GPS) ayarını açın.");
    };
    const id = navigator.geolocation.watchPosition((p) => { latest = p; setWarn(null); send(p); }, onErr, { enableHighAccuracy: true, maximumAge: 30_000 });
    const t = setInterval(() => { if (latest) send(latest); }, 20_000);
    return () => { navigator.geolocation.clearWatch(id); clearInterval(t); };
  }, []);
  if (!warn) return null;
  return <div className="msg err noprint" role="alert" style={{ position: "fixed", left: 12, right: 12, bottom: 12, zIndex: 60, margin: 0 }}>{warn}</div>;
}
