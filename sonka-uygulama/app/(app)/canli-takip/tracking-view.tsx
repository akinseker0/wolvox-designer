"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import "leaflet/dist/leaflet.css";
import type { Map as LMap, LayerGroup } from "leaflet";
import type { TrackTech } from "@/lib/tracking";

const C = { live: "#00a65a", hour: "#f39c12", old: "#999999", route: "#7b1fa2", todo: "#3c8dbc", done: "#00a65a" };
const fresh = (at: string | undefined, now: number) => {
  if (!at) return "none" as const;
  const m = (now - new Date(at).getTime()) / 60000;
  return m <= 10 ? ("live" as const) : m <= 60 ? ("hour" as const) : ("old" as const);
};
const ago = (at: string, now: number) => {
  const m = Math.max(0, Math.round((now - new Date(at).getTime()) / 60000));
  if (m < 1) return "az önce";
  if (m < 60) return `${m} dk önce`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} saat önce`;
  return new Date(at).toLocaleString("tr-TR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
};
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function TrackingView({ techs, now: nowIso }: { techs: TrackTech[]; now: string }) {
  const router = useRouter();
  const now = new Date(nowIso).getTime();
  const [sel, setSel] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<LMap | null>(null);
  const layer = useRef<LayerGroup | null>(null);
  const L = useRef<typeof import("leaflet") | null>(null);
  const fitted = useRef<string | null | undefined>(undefined);

  useEffect(() => { const t = setInterval(() => router.refresh(), 30_000); return () => clearInterval(t); }, [router]);

  useEffect(() => {
    let off = false;
    import("leaflet").then((mod) => {
      if (off || !box.current || map.current) return;
      L.current = mod;
      map.current = mod.map(box.current, { zoomControl: true }).setView([39.0, 35.0], 6);
      mod.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map.current);
      layer.current = mod.layerGroup().addTo(map.current);
      draw();
    });
    return () => { off = true; map.current?.remove(); map.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function draw() {
    const l = L.current, m = map.current, g = layer.current;
    if (!l || !m || !g) return;
    g.clearLayers();
    const pts: [number, number][] = [];
    const t = techs.find((x) => x.id === sel);
    if (t) {
      if (t.route.length > 1) l.polyline(t.route, { color: C.route, weight: 4, opacity: 0.8 }).addTo(g);
      pts.push(...t.route);
      for (const j of t.jobs) {
        if (j.lat == null || j.lng == null) continue;
        l.circleMarker([j.lat, j.lng], { radius: 7, color: "#fff", weight: 2, fillColor: j.done ? C.done : C.todo, fillOpacity: 1 })
          .bindPopup(`<b>#${j.orderNo}</b> ${esc(j.customer)}<br>${j.done ? "Yapıldı" : "Bekliyor"}<br><a href="/is-emirleri/${j.id}">İş emrini aç</a>`).addTo(g);
        pts.push([j.lat, j.lng]);
      }
    }
    for (const x of techs) {
      if (!x.last) continue;
      if (t && x.id !== t.id) continue;
      const f = fresh(x.last.at, now);
      l.circleMarker([x.last.lat, x.last.lng], { radius: 10, color: "#fff", weight: 3, fillColor: C[f === "none" ? "old" : f], fillOpacity: 1 })
        .bindTooltip(`${esc(x.name)} · ${ago(x.last.at, now)}`, { direction: "top", offset: [0, -8] }).addTo(g);
      pts.push([x.last.lat, x.last.lng]);
    }
    if (fitted.current !== sel) {
      fitted.current = sel;
      if (pts.length === 1) m.setView(pts[0], 15);
      else if (pts.length > 1) m.fitBounds(l.latLngBounds(pts), { padding: [30, 30], maxZoom: 16 });
    }
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { draw(); }, [techs, sel]);

  const withLoc = techs.filter((t) => t.last).length;
  const st = techs.find((t) => t.id === sel);

  return (
    <div className="track">
      <aside className="card track-list">
        {!techs.length ? <div className="empty">Saha personeli yetkisi olan aktif kullanıcı yok.</div> : null}
        {techs.map((t) => {
          const f = fresh(t.last?.at, now);
          return (
            <button key={t.id} type="button" className={`track-tech${sel === t.id ? " on" : ""}`} onClick={() => setSel(sel === t.id ? null : t.id)}>
              <span className="dot" style={{ background: f === "none" ? "transparent" : C[f], borderColor: f === "none" ? C.old : C[f] }} />
              <span>
                <b>{t.name}</b>
                <span className="small">{t.last ? `Son konum ${ago(t.last.at, now)}` : "Henüz konum gelmedi"} · Bugün {t.doneCount}/{t.jobs.length} iş</span>
              </span>
            </button>
          );
        })}
      </aside>
      <section className="card track-map">
        <div className="row-between small">
          <span>{withLoc}/{techs.length} teknisyenin konumu var</span>
          <span className="legend">
            <span><i style={{ background: C.live }} /> Canlı (son 10 dk)</span>
            <span><i style={{ background: C.hour }} /> Son 1 saat</span>
            <span><i style={{ background: C.old }} /> Daha eski</span>
          </span>
        </div>
        {st ? (
          <div className="track-sel">
            <b>{st.name}</b>
            {st.phone ? <a className="btn sm" href={`tel:0${st.phone}`}>Ara</a> : null}
            {st.last ? <a className="btn sm" href={`https://www.google.com/maps/search/?api=1&query=${st.last.lat},${st.last.lng}`} target="_blank" rel="noreferrer">Konuma git</a> : null}
            <span className="small"><i className="sw" style={{ background: C.route }} /> Bugünkü güzergâh · <i className="sw r" style={{ background: C.todo }} /> Bekleyen · <i className="sw r" style={{ background: C.done }} /> Yapılan</span>
            {st.jobs.length ? (
              <span className="small">{st.jobs.map((j, i) => <span key={j.id}>{i ? ", " : ""}<Link href={`/is-emirleri/${j.id}`}>#{j.orderNo}</Link>{j.done ? " ✓" : ""}{j.lat == null ? " (konumsuz)" : ""}</span>)}</span>
            ) : <span className="small muted">Bugün işi yok</span>}
          </div>
        ) : null}
        <div ref={box} className="track-canvas" />
        <p className="small muted">Konum, teknisyenin uygulaması açıkken dakikada bir (hareket hâlindeyken daha sık) gelir. Uygulama kapalı veya telefon kilitliyse gönderilmez; son bilinen yer ve saati gösterilir.</p>
      </section>
    </div>
  );
}
