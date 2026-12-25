"use client";
// [MÜŞTERİ 2026-12-25] İŞİ BİTİR'de "Kullanılan ürün / hizmet": ürün ve miktar seçilir, fiyat sorulmaz (stok kartından gelir).
// Satırlar gizli "usedItems" alanına JSON olarak yazılır; sunucuda lib/finishWork.ts okur.
import { useMemo, useState } from "react";

export type UsedOption = { ref: string; label: string; track?: string | null };
export type UsedRow = { ref: string; quantity: number; serials?: string };

const fold = (s: string) => s.toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");

export function UsedItems({ options, initial = [], name = "usedItems", label = "Kullanılan ürün / hizmet" }: { options: UsedOption[]; initial?: UsedRow[]; name?: string; label?: string | null }) {
  const [rows, setRows] = useState<UsedRow[]>(initial);
  const [q, setQ] = useState("");
  const [pick, setPick] = useState("");
  const byRef = useMemo(() => new Map(options.map((o) => [o.ref, o])), [options]);
  const shown = useMemo(() => {
    const f = fold(q.trim());
    return (f ? options.filter((o) => fold(o.label).includes(f)) : options).slice(0, 300);
  }, [q, options]);
  const add = () => {
    const ref = pick || (shown.length === 1 ? shown[0].ref : "");
    if (!ref) return;
    setRows((r) => (r.some((x) => x.ref === ref) ? r.map((x) => (x.ref === ref ? { ...x, quantity: x.quantity + 1 } : x)) : [...r, { ref, quantity: 1 }]));
    setPick(""); setQ("");
  };
  const set = (i: number, v: Partial<UsedRow>) => setRows((r) => r.map((x, k) => (k === i ? { ...x, ...v } : x)));
  return (
    <div className="used-items wide">
      <input type="hidden" name={name} value={JSON.stringify(rows.filter((r) => r.quantity > 0))} />
      {label ? <div className="small"><b>{label}</b></div> : null}
      {rows.map((r, i) => {
        const o = byRef.get(r.ref);
        return (
          <div key={r.ref} className="used-row">
            <span className="used-name">{o?.label ?? "(listede yok)"}</span>
            <input type="number" min="0.001" step="0.001" inputMode="decimal" aria-label="Miktar" value={r.quantity} onChange={(e) => set(i, { quantity: Number(e.target.value) })} />
            {o?.track ? <input placeholder={o.track === "SERI" ? "Seri no" : "Lot no"} aria-label={o.track === "SERI" ? "Seri no" : "Lot no"} value={r.serials ?? ""} onChange={(e) => set(i, { serials: e.target.value })} /> : null}
            <button type="button" className="sm" aria-label="Kaldır" onClick={() => setRows((x) => x.filter((_, k) => k !== i))}>Kaldır</button>
          </div>
        );
      })}
      <div className="used-add">
        <input type="search" placeholder="Ürün / hizmet ara" aria-label="Ürün / hizmet ara" value={q} onChange={(e) => { setQ(e.target.value); setPick(""); }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} />
        <select aria-label="Ürün / hizmet" value={pick} onChange={(e) => setPick(e.target.value)}>
          <option value="">{shown.length ? "Seçin" : "Bulunamadı"}</option>
          {shown.map((o) => <option key={o.ref} value={o.ref}>{o.label}</option>)}
        </select>
        <button type="button" onClick={add}>Ekle</button>
      </div>
    </div>
  );
}
