"use client";
import { useMemo, useState } from "react";
import { lineCalc, VAT_RATES } from "@/lib/quoteCalc";

type Line = { productId?: string | null; name: string; quantity: number; unitPrice: number; vatRate: number; discountPct: number };
type P = { id: string; name: string; price: number; vatRate: number };
export type PurchaseInit = { id?: string; docType: string; customerId: string; customerName: string; supplierInvoiceNo: string; issuedAt: string; dueDate: string; note: string; warehouseId?: string | null; lines: Line[] };

const TYPES: [string, string][] = [["ALIS", "Alış faturası"], ["ALIS_IADE", "Alış iade faturası"], ["MASRAF", "Masraf faturası"]];
const tl = (v: number) => v.toLocaleString("tr-TR", { style: "currency", currency: "TRY", minimumFractionDigits: 2 });

/** Alış / alış iade / masraf faturası formu. Satır düzeni satış faturası formuyla aynı; fiyatlar ürün kartındaki alış fiyatından gelir. */
export function PurchaseForm({ action, init, products, warehouses, changeHref }: { action: (fd: FormData) => void; init: PurchaseInit; products: P[]; warehouses: { id: string; name: string }[]; changeHref: string }) {
  const empty: Line = { productId: null, name: "", quantity: 1, unitPrice: 0, vatRate: 20, discountPct: 0 };
  const [lines, setLines] = useState<Line[]>(init.lines.length ? init.lines : [empty]);
  const [pick, setPick] = useState("");
  const [docType, setDocType] = useState(init.docType);
  const masraf = docType === "MASRAF";
  const set = (i: number, patch: Partial<Line>) => setLines((r) => r.map((x, k) => (k === i ? { ...x, ...patch } : x)));
  const t = useMemo(() => {
    const rows = lines.map((l) => lineCalc(l, false));
    const subtotal = rows.reduce((a, x) => a + x.net, 0), vat = rows.reduce((a, x) => a + x.vat, 0);
    return { rows, subtotal, vat, total: subtotal + vat };
  }, [lines]);
  const addProduct = (id: string) => {
    const p = products.find((x) => x.id === id);
    if (!p) return;
    setLines((r) => [...r.filter((x) => x.name || x.unitPrice), { productId: p.id, name: p.name, quantity: 1, unitPrice: p.price, vatRate: p.vatRate, discountPct: 0 }]);
    setPick("");
  };
  const sent = masraf ? lines.map((l) => ({ ...l, productId: null })) : lines;
  const hasProduct = !masraf && lines.some((l) => l.productId);
  return (
    <form action={action}>
      {init.id ? <input type="hidden" name="id" value={init.id} /> : null}
      <input type="hidden" name="customerId" value={init.customerId} />
      <input type="hidden" name="lines" value={JSON.stringify(sent)} />
      <section className="card">
        <div className="page-head" style={{ marginBottom: 8 }}><div className="grow"><h2 style={{ margin: 0 }}>Belge bilgileri</h2></div></div>
        <div className="form-grid">
          <label className="f">Belge türü<select name="docType" value={docType} onChange={(e) => setDocType(e.target.value)}>{TYPES.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className="f">Cari<span className="inline" style={{ fontWeight: 400 }}><b>{init.customerName}</b><a className="btn sm" href={changeHref}>Değiştir</a></span></label>
          <label className="f">Belge tarihi *<input type="date" name="issuedAt" defaultValue={init.issuedAt} required /></label>
          <label className="f">{masraf ? "Fatura no" : "Tedarikçinin fatura no"}<input name="supplierInvoiceNo" defaultValue={init.supplierInvoiceNo} placeholder="Kağıt ya da e-Fatura üzerindeki no" /></label>
          <label className="f">Vade tarihi<input type="date" name="dueDate" defaultValue={init.dueDate} /></label>
          {!masraf ? (
            <label className="f">{docType === "ALIS_IADE" ? "Stoktaki ürünler bu depodan çıkar" : "Stoktaki ürünler bu depoya girer"}<select name="warehouseId" defaultValue={init.warehouseId ?? warehouses[0]?.id ?? ""}>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
          ) : null}
          <label className="f wide">Açıklama<input name="note" defaultValue={init.note} placeholder="Cari ekstrede de görünür" /></label>
          {masraf ? <p className="small muted wide">Masraf faturası stoğa dokunmaz; tutar carinin hesabına alacak yazılır.</p> : !hasProduct ? <p className="small muted wide">Faturada stoklu ürün yoksa depo kullanılmaz.</p> : null}
        </div>
      </section>
      <section className="card">
        <div className="page-head" style={{ marginBottom: 8 }}><div className="grow"><h2 style={{ margin: 0 }}>{masraf ? "Masraf kalemleri" : "Mal / hizmet bilgileri"}</h2></div></div>
        <div className="inline" style={{ marginBottom: 8 }}>
          {!masraf ? (
            <select value={pick} onChange={(e) => addProduct(e.target.value)} style={{ minWidth: 280 }}>
              <option value="">Ürün seç…</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          ) : null}
          <button type="button" className="btn" onClick={() => setLines((r) => [...r, { ...empty }])}>Satır ekle</button>
        </div>
        <table className="table stack">
          <thead><tr><th>{masraf ? "Masraf" : "Mal / hizmet"}</th><th style={{ width: 90 }}>Miktar</th><th style={{ width: 130 }}>Birim fiyat (KDV hariç)</th><th style={{ width: 80 }}>KDV %</th><th style={{ width: 80 }}>İnd. %</th><th className="r">KDV</th><th className="r">Tutar (KDV dahil)</th><th /></tr></thead>
          <tbody>
            {lines.map((l, i) => (
              <tr key={i}>
                <td data-label="Mal / hizmet"><input value={l.name} onChange={(e) => set(i, { name: e.target.value })} placeholder={masraf ? "Örn. kira, elektrik, kargo" : "Mal / hizmet adı"} />{l.productId && !masraf ? <span className="small muted">stoklu ürün</span> : null}</td>
                <td data-label="Miktar"><input type="number" step="0.001" min="0" value={l.quantity} onChange={(e) => set(i, { quantity: Number(e.target.value) })} /></td>
                <td data-label="Birim fiyat"><input type="number" step="any" min="0" value={l.unitPrice} onChange={(e) => set(i, { unitPrice: Number(e.target.value) })} /></td>
                <td data-label="KDV %"><select value={l.vatRate} onChange={(e) => set(i, { vatRate: Number(e.target.value) })}>{VAT_RATES.map((v) => <option key={v} value={v}>{v}</option>)}</select></td>
                <td data-label="İnd. %"><input type="number" step="0.01" min="0" max="100" value={l.discountPct} onChange={(e) => set(i, { discountPct: Number(e.target.value) })} /></td>
                <td className="r" data-label="KDV">{tl(t.rows[i].vat)}</td>
                <td className="r" data-label="Tutar">{tl(t.rows[i].gross)}</td>
                <td>{lines.length > 1 ? <button type="button" className="btn sm" onClick={() => setLines((r) => r.filter((_, k) => k !== i))}>Sil</button> : null}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="quote-totals" style={{ maxWidth: 320, marginLeft: "auto", marginTop: 10 }}>
          <div className="row-between"><span>Ara toplam</span><b>{tl(t.subtotal)}</b></div>
          <div className="row-between"><span>KDV</span><b>{tl(t.vat)}</b></div>
          <div className="row-between"><span>Genel toplam</span><b>{tl(t.total)}</b></div>
        </div>
      </section>
      <div className="actions"><button className="btn primary">Taslak olarak kaydet</button></div>
    </form>
  );
}
