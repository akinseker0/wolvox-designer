"use client";
import { useState } from "react";

type Res = { cols: string[]; rows: (string | null)[][]; truncated: boolean; ms: number };

const EXAMPLES = [
  ["Son 20 müşteri", 'SELECT "name", "phone", "createdAt" FROM "Customer" ORDER BY "createdAt" DESC LIMIT 20'],
  ["Duruma göre iş emri sayısı", 'SELECT "status", count(*) AS adet FROM "WorkOrder" GROUP BY "status" ORDER BY adet DESC'],
  ["Bu ayın kasa hareketleri", `SELECT "kind", sum("amount") AS toplam FROM "CashMovement" WHERE "createdAt" >= date_trunc('month', now()) GROUP BY "kind"`],
];

export function QueryBox({ enabled }: { enabled: boolean }) {
  const [sql, setSql] = useState("");
  const [res, setRes] = useState<Res | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true); setMsg(""); setRes(null);
    try {
      const r = await fetch("/api/veri-sorgu", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ sql }) });
      const j = await r.json().catch(() => ({ ok: false, message: "Sunucudan yanıt alınamadı" }));
      if (!j.ok) setMsg(j.message); else setRes(j as Res);
    } catch { setMsg("Bağlantı kesildi"); } finally { setBusy(false); }
  }

  function csv() {
    if (!res) return;
    const esc = (v: string | null) => (v == null ? "" : /[;"\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
    const text = "\ufeff" + [res.cols, ...res.rows].map((r) => r.map(esc).join(";")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
    a.download = "sorgu.csv"; a.click(); URL.revokeObjectURL(a.href);
  }

  return (
    <div>
      <div className="row-actions small">
        Örnek: {EXAMPLES.map(([t, q]) => <button key={t} type="button" className="sm" onClick={() => setSql(q)} disabled={!enabled}>{t}</button>)}
      </div>
      <textarea value={sql} onChange={(e) => setSql(e.target.value)} rows={8} spellCheck={false} disabled={!enabled}
        style={{ width: "100%", fontFamily: "ui-monospace, monospace", fontSize: 13 }} placeholder={`SELECT "name", "phone" FROM "Customer" WHERE "name" ILIKE '%ahmet%'`}
        onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && sql.trim() && !busy) run(); }} />
      <div className="row-actions">
        <button type="button" className="primary" disabled={!enabled || busy || !sql.trim()} onClick={run}>{busy ? "Çalışıyor…" : "Çalıştır (Ctrl + Enter)"}</button>
        {res?.rows.length ? <button type="button" onClick={csv}>Excel için indir (CSV)</button> : null}
      </div>
      {msg ? <div className="flash err">{msg}</div> : null}
      {res ? (
        <>
          <p className="small muted">{res.rows.length} satır{res.truncated ? " (ilk 500 satır gösteriliyor; daraltmak için WHERE / LIMIT yazın)" : ""} · {res.ms} ms</p>
          {res.cols.length ? (
            <div className="tbl-wrap"><table className="small">
              <thead><tr>{res.cols.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
              <tbody>{res.rows.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j} className={v == null ? "muted" : undefined}>{v == null ? "—" : v}</td>)}</tr>)}</tbody>
            </table></div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
