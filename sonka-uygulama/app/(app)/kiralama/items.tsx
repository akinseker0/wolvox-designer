"use client";
import { useState } from "react";
import { NumInput } from "@/components/num-input";

export type ItemRow = { productId: string; name: string; serialNo: string; qty: number };
type P = { id: string; name: string };

/** Kiralanan ürünler: listeden seç ya da "Listede yok, elle yaz"; seri no ve adet. */
export function RentalItems({ products, initial, form }: { products: P[]; initial?: ItemRow[]; form?: string }) {
  const [rows, setRows] = useState<ItemRow[]>(initial?.length ? initial : [{ productId: "", name: "", serialNo: "", qty: 1 }]);
  const set = (i: number, patch: Partial<ItemRow>) => setRows((r) => r.map((x, k) => (k === i ? { ...x, ...patch } : x)));
  return (
    <div className="wide">
      <table className="table stack">
        <thead><tr><th>Ürün</th><th>Seri no</th><th style={{ width: 80 }}>Adet</th><th /></tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td data-label="Ürün">
                <select form={form} name="itemProduct" value={r.productId} onChange={(e) => set(i, { productId: e.target.value })}>
                  <option value="">Listede yok, elle yaz</option>
                  {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                {!r.productId ? <input form={form} name="itemName" value={r.name} onChange={(e) => set(i, { name: e.target.value })} placeholder="Ürün adı" style={{ marginTop: 4 }} /> : <input form={form} type="hidden" name="itemName" value="" />}
              </td>
              <td data-label="Seri no"><input form={form} name="itemSerial" value={r.serialNo} onChange={(e) => set(i, { serialNo: e.target.value })} placeholder="İsteğe bağlı" /></td>
              <td data-label="Adet"><input form={form} name="itemQty" type="number" min={1} value={r.qty} onChange={(e) => set(i, { qty: Math.max(1, Number(e.target.value) || 1) })} /></td>
              <td>{rows.length > 1 ? <button type="button" className="btn sm" onClick={() => setRows((x) => x.filter((_, k) => k !== i))}>Sil</button> : null}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" className="btn sm" onClick={() => setRows((r) => [...r, { productId: "", name: "", serialNo: "", qty: 1 }])}>Ürün ekle</button>
    </div>
  );
}

/** Yeni sözleşme: ödeme planı özeti (canlı hesap). */
export function RentalTerms({ today, day }: { today: string; day: number }) {
  const [start, setStart] = useState(today);
  const [months, setMonths] = useState(12);
  const [payDay, setPayDay] = useState(day);
  const [monthly, setMonthly] = useState(0);
  const [deposit, setDeposit] = useState(0);
  const tl = (v: number) => v.toLocaleString("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 2 });
  const [y, m, d] = start.split("-").map(Number);
  const clamp = (yy: number, mm: number) => Math.min(payDay, new Date(yy, mm + 1, 0).getDate());
  let fy = y, fm = (m || 1) - 1;
  if (clamp(fy, fm) < (d || 1)) { fm += 1; if (fm > 11) { fm = 0; fy += 1; } }
  const first = y ? new Date(fy, fm, clamp(fy, fm)) : null;
  const ly = fy + Math.floor((fm + months - 1) / 12), lm = (fm + months - 1) % 12;
  const last = y && months > 0 ? new Date(ly, lm, clamp(ly, lm)) : null;
  return (
    <>
      <label className="f">Başlangıç tarihi<input type="date" name="startDate" value={start} onChange={(e) => setStart(e.target.value)} required /></label>
      <label className="f">Kiralama süresi (ay)<input type="number" name="months" min={1} max={120} value={months} onChange={(e) => setMonths(Number(e.target.value) || 0)} required /></label>
      <label className="f">Ödeme günü (ayın kaçı)<input type="number" name="paymentDay" min={1} max={31} value={payDay} onChange={(e) => setPayDay(Number(e.target.value) || 1)} required /></label>
      <label className="f">Aylık kira bedeli (₺)<NumInput kind="money" name="monthlyAmount" min="0.01" value={monthly || ""} onValue={(v) => setMonthly(Number(v) || 0)} required /></label>
      <label className="f">Depozito (₺)<NumInput kind="money" name="deposit" min="0" value={deposit || ""} onValue={(v) => setDeposit(Number(v) || 0)} /></label>
      <label className="f">Bakım aralığı (ay)<input type="number" name="maintenanceMonths" min={0} max={60} defaultValue={6} /></label>
      <div className="wide quote-totals" style={{ padding: 10, background: "var(--panel)", borderRadius: 6 }}>
        <div className="row-between"><span>Taksit sayısı</span><b>{months > 0 ? months : "—"}</b></div>
        <div className="row-between"><span>İlk ödeme</span><b>{first ? first.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }) : "—"}</b></div>
        <div className="row-between"><span>Son ödeme</span><b>{last ? last.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }) : "—"}</b></div>
        <div className="row-between"><span>Toplam kira</span><b>{tl(monthly * Math.max(0, months))}</b></div>
        {deposit ? <div className="row-between"><span>Depozito</span><b>{tl(deposit)}</b></div> : null}
      </div>
    </>
  );
}
