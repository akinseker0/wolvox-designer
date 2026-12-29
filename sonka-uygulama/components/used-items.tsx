"use client";
// [MÜŞTERİ 2026-12-25] İŞİ BİTİR'de "Kullanılan ürün / hizmet": ürün ve miktar seçilir, fiyat sorulmaz (stok kartından gelir).
// Satırlar gizli "usedItems" alanına JSON olarak yazılır; sunucuda lib/finishWork.ts okur.
import { useMemo, useState } from "react";
import { UrunBul, SeriBul } from "@/components/finder";
import { NumInput } from "@/components/num-input";

export type UsedOption = { ref: string; label: string; track?: string | null };
export type UsedRow = { ref: string; quantity: number; serials?: string };


export function UsedItems({ options, initial = [], name = "usedItems", label = "Kullanılan ürün / hizmet" }: { options: UsedOption[]; initial?: UsedRow[]; name?: string; label?: string | null }) {
  const [rows, setRows] = useState<UsedRow[]>(initial);
  const [pick, setPick] = useState("");
  const byRef = useMemo(() => new Map(options.map((o) => [o.ref, o])), [options]);
  // [MÜŞTERİ 2026-12-25] arama kutusu kalktı, yalnız liste: hizmetler ve ürünler ayrı gruplarda, alfabetik, hepsi
  const groups = useMemo(() => {
    const by = (a: UsedOption, b: UsedOption) => a.label.localeCompare(b.label, "tr");
    return [
      { label: "Hizmetler", items: options.filter((o) => o.ref.startsWith("SERVICE:")).sort(by) },
      { label: "Ürünler", items: options.filter((o) => !o.ref.startsWith("SERVICE:")).sort(by) },
    ].filter((g) => g.items.length);
  }, [options]);
  const add = () => {
    const ref = pick;
    if (!ref) return;
    setRows((r) => (r.some((x) => x.ref === ref) ? r.map((x) => (x.ref === ref ? { ...x, quantity: x.quantity + 1 } : x)) : [...r, { ref, quantity: 1 }]));
    setPick("");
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
            <NumInput kind="qty" min="0.001" aria-label="Miktar" value={r.quantity} onValue={(v) => set(i, { quantity: Number(v) })} />
            {o?.track ? <span className="finder-row"><input placeholder={o.track === "SERI" ? "Seri no" : "Lot no"} aria-label={o.track === "SERI" ? "Seri no" : "Lot no"} value={r.serials ?? ""} onChange={(e) => set(i, { serials: e.target.value })} /><span className="finder-host"><SeriBul getProduct={() => r.ref.startsWith("PRODUCT:") ? r.ref.slice(8) : null} value={() => r.serials ?? ""} onChange={(v) => set(i, { serials: v })} /></span></span> : null}
            <button type="button" className="sm" aria-label="Kaldır" onClick={() => setRows((x) => x.filter((_, k) => k !== i))}>Kaldır</button>
          </div>
        );
      })}
      <div className="used-add">
        <select aria-label="Ürün / hizmet" value={pick} onChange={(e) => setPick(e.target.value)}>
          <option value="">Ürün / hizmet seçin</option>
          {groups.map((g) => <optgroup key={g.label} label={g.label}>{g.items.map((o) => <option key={o.ref} value={o.ref}>{o.label}</option>)}</optgroup>)}
        </select>
        <span className="finder-host"><UrunBul single onPick={(id) => { const o = options.find((x) => x.ref === `PRODUCT:${id}`); if (!o) return false; setPick(o.ref); }} /></span>
        <button type="button" onClick={add}>Ekle</button>
      </div>
    </div>
  );
}
