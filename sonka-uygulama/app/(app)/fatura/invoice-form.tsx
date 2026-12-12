"use client";
import { useMemo, useState } from "react";
import { lineCalc, VAT_RATES } from "@/lib/quoteCalc";

type Line = { productId?: string | null; name: string; quantity: number; unitPrice: number; vatRate: number; discountPct: number; source?: string | null };
type P = { id: string; name: string; price: number; vatRate: number };
export type InvoiceInit = { id?: string; customerId?: string | null; buyerName: string; buyerTaxNo: string; buyerTaxOffice: string; buyerAddress: string; type: string; warehouseId?: string | null; workOrderIds: string[]; lines: Line[]; refInvoiceId?: string | null; refInvoiceNo?: string | null; refInvoiceDate?: string | null; dueDate?: string | null; note?: string | null };

const TYPES: [string, string][] = [["SATIS", "Satış"], ["IADE", "İade"], ["ISTISNA", "İstisna"], ["TEVKIFAT", "Tevkifat"], ["IHRAC_KAYITLI", "İhraç kayıtlı"]];
const tl = (v: number) => v.toLocaleString("tr-TR", { style: "currency", currency: "TRY", minimumFractionDigits: 2 });

export function InvoiceForm({ action, init, products, warehouses }: { action: (fd: FormData) => void; init: InvoiceInit; products: P[]; warehouses: { id: string; name: string }[] }) {
  const empty: Line = { productId: null, name: "", quantity: 1, unitPrice: 0, vatRate: 20, discountPct: 0 };
  const [lines, setLines] = useState<Line[]>(init.lines.length ? init.lines : [empty]);
  const [pick, setPick] = useState("");
  const [type, setType] = useState(init.type);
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
  const hasProduct = lines.some((l) => l.productId);
  return (
    <form action={action}>
      {init.id ? <input type="hidden" name="id" value={init.id} /> : null}
      <input type="hidden" name="customerId" value={init.customerId ?? ""} />
      <input type="hidden" name="workOrderIds" value={init.workOrderIds.join(",")} />
      <input type="hidden" name="lines" value={JSON.stringify(lines)} />
      <section className="card">
        <div className="page-head" style={{ marginBottom: 8 }}><div className="grow"><h2 style={{ margin: 0 }}>Alıcı</h2></div></div>
        <div className="form-grid">
          <label className="f">Ad soyad / unvan<input name="buyerName" defaultValue={init.buyerName} required /></label>
          <label className="f">Vergi no / TC kimlik no<input name="buyerTaxNo" defaultValue={init.buyerTaxNo} inputMode="numeric" placeholder="10 ya da 11 hane" /></label>
          <label className="f">Vergi dairesi<input name="buyerTaxOffice" list="vergi-daireleri" autoComplete="off" defaultValue={init.buyerTaxOffice} /></label>
          <label className="f wide">Adres<textarea name="buyerAddress" rows={2} defaultValue={init.buyerAddress} required /></label>
          {!init.customerId ? <p className="small muted wide">Kayıtlı müşteri seçilmezse fatura kesilince bu bilgilerle yeni müşteri oluşur.</p> : null}
        </div>
      </section>
      <section className="card">
        <div className="page-head" style={{ marginBottom: 8 }}><div className="grow"><h2 style={{ margin: 0 }}>Fatura bilgileri</h2></div></div>
        <div className="form-grid">
          <label className="f">Fatura tipi<select name="type" value={type} onChange={(e) => setType(e.target.value)}>{TYPES.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className="f">Stoktaki ürünler bu depodan düşer<select name="warehouseId" defaultValue={init.warehouseId ?? warehouses[0]?.id ?? ""}>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
          {!hasProduct ? <p className="small muted">Faturada stoklu ürün yoksa depo kullanılmaz.</p> : null}
          <label className="f">Vade tarihi<input type="date" name="dueDate" defaultValue={init.dueDate ?? ""} /></label>
          <label className="f wide">Açıklama<input name="note" defaultValue={init.note ?? ""} placeholder="Cari ekstrede de görünür" /></label>
          {type === "IADE" ? (
            <>
              {init.refInvoiceId ? <input type="hidden" name="refInvoiceId" value={init.refInvoiceId} /> : null}
              <label className="f">İade edilen fatura no *<input name="refInvoiceNo" defaultValue={init.refInvoiceNo ?? ""} required readOnly={!!init.refInvoiceId} /></label>
              <label className="f">İade edilen fatura tarihi *<input type="date" name="refInvoiceDate" defaultValue={init.refInvoiceDate ?? ""} required readOnly={!!init.refInvoiceId} /></label>
              <p className="small muted wide">İade faturası iş emrini ya da satışı faturalandı işaretinden çıkarmaz. Elle eklenen stoklu ürünler seçilen depoya geri girer; iş emri ve satıştan gelen satırlar stoğa dokunmaz.</p>
            </>
          ) : null}
        </div>
      </section>
      <section className="card">
        <div className="page-head" style={{ marginBottom: 8 }}><div className="grow"><h2 style={{ margin: 0 }}>Mal / hizmet bilgileri</h2></div></div>
        <div className="inline" style={{ marginBottom: 8 }}>
          <select value={pick} onChange={(e) => addProduct(e.target.value)} style={{ minWidth: 280 }}>
            <option value="">Ürün seç…</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button type="button" className="btn" onClick={() => setLines((r) => [...r, { ...empty }])}>Satır ekle</button>
        </div>
        <table className="table stack">
          <thead><tr><th>Mal / hizmet</th><th style={{ width: 90 }}>Miktar</th><th style={{ width: 130 }}>Birim fiyat (KDV hariç)</th><th style={{ width: 80 }}>KDV %</th><th style={{ width: 80 }}>İnd. %</th><th className="r">KDV</th><th className="r">Tutar (KDV dahil)</th><th /></tr></thead>
          <tbody>
            {lines.map((l, i) => (
              <tr key={i}>
                <td data-label="Mal / hizmet"><input value={l.name} onChange={(e) => set(i, { name: e.target.value, productId: l.productId && e.target.value === l.name ? l.productId : l.productId })} placeholder="Mal / hizmet adı" /></td>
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
