"use client";
// Leaflet 1.9.4 + OpenStreetMap. Kütüphane public/vendor/leaflet altından yüklenir (dış CDN yok; dosyalar resmi SRI özetiyle aynı).
import { useEffect, useRef, useState } from "react";

type L = any; // eslint-disable-line @typescript-eslint/no-explicit-any
let loading: Promise<L> | null = null;
export function loadLeaflet(): Promise<L> {
  if (typeof window === "undefined") return Promise.reject();
  const w = window as unknown as { L?: L };
  if (w.L) return Promise.resolve(w.L);
  if (!loading) {
    loading = new Promise((res, rej) => {
      const css = document.createElement("link");
      css.rel = "stylesheet"; css.href = "/vendor/leaflet/leaflet.css";
      document.head.appendChild(css);
      const s = document.createElement("script");
      s.src = "/vendor/leaflet/leaflet.js";
      s.onload = () => res((window as unknown as { L: L }).L);
      s.onerror = rej;
      document.head.appendChild(s);
    });
  }
  return loading;
}

const TR_CENTER: [number, number] = [39.0, 35.0];

export type MapPoint = { lat: number; lng: number; label: string; href?: string; color?: string };

export function MapView({ points, height = 520 }: { points: MapPoint[]; height?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    let map: L;
    loadLeaflet().then((L) => {
      if (!ref.current) return;
      map = L.map(ref.current).setView(TR_CENTER, 6);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap" }).addTo(map);
      const b: [number, number][] = [];
      for (const p of points) {
        const m = L.circleMarker([p.lat, p.lng], { radius: 7, color: p.color ?? "#2563eb", fillOpacity: 0.7 }).addTo(map);
        m.bindPopup(p.href ? `<a href="${p.href}">${escapeHtml(p.label)}</a>` : escapeHtml(p.label));
        b.push([p.lat, p.lng]);
      }
      if (b.length) map.fitBounds(b, { padding: [30, 30], maxZoom: 14 });
    }).catch(() => setErr(true));
    return () => { if (map) map.remove(); };
  }, [points]);
  if (err) return <div className="warnbox">Harita yüklenemedi (internet bağlantısı gerekir).</div>;
  return <div ref={ref} style={{ height, borderRadius: 8, border: "1px solid var(--line)" }} />;
}

/** İğneyi sürükle / haritaya tıkla → gizli lat/lng alanlarını doldurur */
export function PinPicker({ lat, lng, height = 260 }: { lat?: number | null; lng?: number | null; height?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<[number, number] | null>(lat != null && lng != null ? [lat, lng] : null);
  useEffect(() => {
    let map: L;
    loadLeaflet().then((L) => {
      if (!ref.current) return;
      const start: [number, number] = pos ?? TR_CENTER;
      map = L.map(ref.current).setView(start, pos ? 16 : 6);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap" }).addTo(map);
      const mk = L.marker(start, { draggable: true }).addTo(map);
      const set = (ll: { lat: number; lng: number }) => { mk.setLatLng(ll); setPos([+ll.lat.toFixed(6), +ll.lng.toFixed(6)]); };
      mk.on("dragend", () => set(mk.getLatLng()));
      map.on("click", (e: { latlng: { lat: number; lng: number } }) => set(e.latlng));
    }).catch(() => {});
    return () => { if (map) map.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      <div ref={ref} style={{ height, borderRadius: 8, border: "1px solid var(--line)", margin: "6px 0" }} />
      <input type="hidden" name="lat" value={pos?.[0] ?? ""} />
      <input type="hidden" name="lng" value={pos?.[1] ?? ""} />
    </>
  );
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
