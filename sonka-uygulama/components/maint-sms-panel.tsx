"use client";
// [MÜŞTERİ 2026-12-25] Periyodik serviste "Listeye SMS": gönderilmeden önce alıcı listesi (ad, telefon, bakım tarihi), her biri işaretli;
// işaret kaldırılan gitmez. Dışarıda kalanlar nedeniyle yazılır. Süzgeç değişip Ara'ya basılmadıysa gönderim kapanır (eski listeye gitmesin).
import { useEffect, useMemo, useState, type ReactNode } from "react";

export type SmsTarget = { id: string; name: string; phone: string; due: string };
export type SmsSkipped = { name: string; phone: string; reason: string };

export function MaintSmsPanel({ filterFormId, targets, skipped, scope, action, keep, children }: {
  filterFormId: string; targets: SmsTarget[]; skipped: SmsSkipped[]; scope: string | null;
  action: (fd: FormData) => void | Promise<void>; keep: Record<string, string>; children: ReactNode;
}) {
  const [off, setOff] = useState<Set<string>>(new Set());
  const [stale, setStale] = useState(false);
  useEffect(() => {
    const f = document.getElementById(filterFormId);
    if (!f) return;
    const mark = () => setStale(true);
    f.addEventListener("input", mark); f.addEventListener("change", mark);
    return () => { f.removeEventListener("input", mark); f.removeEventListener("change", mark); };
  }, [filterFormId]);
  const picked = useMemo(() => targets.filter((t) => !off.has(t.id)), [targets, off]);
  const toggle = (id: string) => setOff((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  if (stale) return <p className="small warn" style={{ marginTop: 8 }}>Süzgeç değişti. SMS listesi için önce Ara&apos;ya basın.</p>;
  return (
    <details style={{ marginTop: 8 }} className="maint-sms">
      <summary>Listeye SMS ({targets.length})</summary>
      {scope ? <p className="small muted">{scope}</p> : null}
      <form action={action} className="form-grid">
        {Object.entries(keep).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        {picked.map((t) => <input key={t.id} type="hidden" name="rid" value={t.id} />)}
        <div className="wide">
          <div className="inline small" style={{ marginBottom: 4 }}>
            <b>Alıcılar: {picked.length} / {targets.length}</b>
            <button type="button" className="sm" onClick={() => setOff(new Set())}>Tümünü seç</button>
            <button type="button" className="sm" onClick={() => setOff(new Set(targets.map((t) => t.id)))}>Hiçbirini seçme</button>
          </div>
          <div className="sms-list">
            <table><thead><tr><th></th><th>Ad Soyad</th><th>Telefon</th><th>Bakım tarihi</th></tr></thead>
              <tbody>{targets.map((t) => (
                <tr key={t.id}><td><input type="checkbox" aria-label={`${t.name} alıcı`} checked={!off.has(t.id)} onChange={() => toggle(t.id)} /></td><td>{t.name}</td><td>{t.phone}</td><td>{t.due}</td></tr>
              ))}</tbody>
            </table>
          </div>
          {skipped.length ? (
            <details className="small" style={{ marginTop: 6 }}>
              <summary>Listeye alınmayan {skipped.length} kişi</summary>
              <ul>{skipped.map((s, i) => <li key={i}>{s.name}{s.phone ? ` · ${s.phone}` : ""} · {s.reason}</li>)}</ul>
            </details>
          ) : null}
        </div>
        <div className="wide">{children}</div>
        <label className="wide small"><input type="checkbox" name="confirm" /> {picked.length} kişiye gönderileceğini onaylıyorum</label>
        <div className="wide"><button className="primary" disabled={!picked.length}>{picked.length} kişiye gönder</button></div>
      </form>
    </details>
  );
}
