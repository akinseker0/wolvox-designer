"use client";
import { useEffect } from "react";

/** Teknisyen uygulaması açıkken konumu gönderir: dakikada bir, hareket hâlinde (≥ 2 m/sn) 20 saniyede bir.
 *  Sekme gizliyken veya telefon kilitliyken göndermez; canlı takip son bilinen yeri gösterir. */
export function LocationReporter() {
  useEffect(() => {
    if (!("geolocation" in navigator)) return;
    let lastSent = 0;
    let latest: GeolocationPosition | null = null;
    const send = (p: GeolocationPosition) => {
      if (!navigator.onLine || document.visibilityState !== "visible") return;
      const moving = (p.coords.speed ?? 0) >= 2;
      if (Date.now() - lastSent < (moving ? 20_000 : 60_000)) return;
      lastSent = Date.now();
      fetch("/api/konum", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: Math.round(p.coords.accuracy), speed: p.coords.speed }) }).catch(() => {});
    };
    const id = navigator.geolocation.watchPosition((p) => { latest = p; send(p); }, () => {}, { enableHighAccuracy: true, maximumAge: 30_000 });
    const t = setInterval(() => { if (latest) send(latest); }, 20_000);
    return () => { navigator.geolocation.clearWatch(id); clearInterval(t); };
  }, []);
  return null;
}
