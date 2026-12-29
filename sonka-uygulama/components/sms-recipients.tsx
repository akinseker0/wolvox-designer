"use client";
// [MÜŞTERİ 2026-12-25] Toplu SMS'te alıcılar göndermeden önce görünür (Periyodik servis "Listeye SMS" ve "SMS gönder" toplu sekmeleri):
// her alıcı işaretli gelir, işareti kaldırılan gitmez; dışarıda kalanlar nedeniyle yazılır.
// Süzgeç değişip liste yenilenmediyse gönderim kapanır (eski listeye gitmesin). Sunucu yalnız işaretli "rid"lere gönderir.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { KeepForm } from "@/components/keep-form";

export type SmsRow = { id: string; cells: string[] };
export type SmsSkipped = { name: string; phone: string; reason: string };

export function SmsRecipients({ filterFormId, columns, targets, skipped, scope, action, keep, summary, staleText, children }: {
  filterFormId: string; columns: string[]; targets: SmsRow[]; skipped: SmsSkipped[]; scope?: string | null;
  action: (fd: FormData) => void | Promise<void>; keep: Record<string, string>; summary?: string; staleText: string; children: ReactNode;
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
  if (stale) return <p className="small warn" style={{ marginTop: 8 }}>{staleText}</p>;
  const body = (
    <>
      {scope ? <p className="small muted">{scope}</p> : null}
      <KeepForm action={action} className="form-grid">
        {Object.entries(keep).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        {picked.map((t) => <input key={t.id} type="hidden" name="rid" value={t.id} />)}
        <div className="wide">
          <div className="inline small" style={{ marginBottom: 4 }}>
            <b>Alıcılar: {picked.length} / {targets.length}</b>
            <button type="button" className="sm" onClick={() => setOff(new Set())}>Tümünü seç</button>
            <button type="button" className="sm" onClick={() => setOff(new Set(targets.map((t) => t.id)))}>Hiçbirini seçme</button>
          </div>
          <div className="sms-list">
            <table><thead><tr><th></th>{columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
              <tbody>{targets.map((t) => (
                <tr key={t.id}><td><input type="checkbox" aria-label={`${t.cells[0]} alıcı`} checked={!off.has(t.id)} onChange={() => toggle(t.id)} /></td>{t.cells.map((c, i) => <td key={i}>{c}</td>)}</tr>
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
      </KeepForm>
    </>
  );
  return summary ? <details style={{ marginTop: 8 }} className="sms-recipients"><summary>{summary}</summary>{body}</details> : <div className="sms-recipients">{body}</div>;
}
