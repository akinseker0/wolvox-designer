"use client";
import { useMemo, useState } from "react";
import { UrunBul, SeriBul } from "@/components/finder";
import { money } from "@/lib/format";
import { Submit } from "@/components/client";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

export type WbItem = { id: string; name: string; code: string | null; unit: string | null; price: number; vatRate: number; track: string | null; disc?: number };
export type WbLine = { productId: string | null; name: string; quantity: number; unit: string | null; unitPrice: number; vatRate: number; discountPct: number; serials: string; max?: number; salesOrderLineId?: string | null; projectItemId?: string | null; track?: string | null };
type Row = WbLine & { key: number; label: string };

const labelOf = (i: WbItem) => (i.code ? `${i.code} · ${i.name}` : i.name);

/**
 * [MÜŞTERİ 9] İrsaliye satırları. Kaynak belge (sipariş / proje) varsa satırlar oradan gelir: yalnız miktar (ve seri) değişir,
 * satır eklenip çıkarılamaz. Yoksa ürün seçilerek satır eklenir. Satırlar gizli `lines` alanına JSON olarak yazılır.
 */
export function WaybillForm({ action, items, init, fixed, showPrice, currency, children, submitLabel = "İrsaliyeyi kes", confirm = "İrsaliye kesilecek ve stok hemen güncellenecek. Devam edilsin mi?", serials = true, buy = false, outgoing = false }: {
  action: (fd: FormData) => void | Promise<void>; items: WbItem[]; init: WbLine[]; fixed: boolean; showPrice: boolean; currency: string; children: React.ReactNode;
  submitLabel?: string; confirm?: string; serials?: boolean; buy?: boolean; outgoing?: boolean; // [MÜŞTERİ 11b.2] satın alma siparişi de bu satır düzenleyicisini kullanır
}) {
  let k = 0;
  const [rows, setRows] = useState<Row[]>(() => init.map((l) => ({ ...l, key: k++, label: l.name })));
  const [seq, setSeq] = useState(init.length + 1);
  const byLabel = useMemo(() => new Map(items.map((i) => [labelOf(i).toLocaleLowerCase("tr-TR"), i])), [items]);
  const set = (key: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const pick = (key: number, label: string) => {
    const it = byLabel.get(label.trim().toLocaleLowerCase("tr-TR"));
    if (!it) return set(key, { label, name: label, productId: null, track: null });
    set(key, { label, productId: it.id, name: it.name, unit: it.unit, unitPrice: it.price, vatRate: it.vatRate, track: it.track, ...(it.disc != null ? { discountPct: it.disc } : {}) });
  };
  // [MÜŞTERİ 2026-12-24] Ürün bul penceresinden: boş satır varsa ona, yoksa yeni satıra; satır, listeden yazarak seçmekle aynı dolar
  const addById = (id: string) => {
    const it = items.find((x) => x.id === id);
    if (!it) return false;
    const fill = { label: labelOf(it), productId: it.id, name: it.name, unit: it.unit, unitPrice: it.price, vatRate: it.vatRate, track: it.track, ...(it.disc != null ? { discountPct: it.disc } : {}) };
    setRows((rs) => {
      const empty = rs.find((r) => !r.name.trim() && !r.productId);
      if (empty) return rs.map((r) => (r === empty ? { ...r, ...fill } : r));
      return [...rs, { key: Math.max(-1, ...rs.map((r) => r.key)) + 1 + 1000, quantity: 1, discountPct: 0, serials: "", ...fill, unit: it.unit ?? "adet" } as Row];
    });
    return true;
  };
  const add = () => { setRows((rs) => [...rs, { key: seq, label: "", productId: null, name: "", quantity: 1, unit: "adet", unitPrice: 0, vatRate: 20, discountPct: 0, serials: "", track: null }]); setSeq(seq + 1); };
  const payload = JSON.stringify(rows.filter((r) => r.name.trim() && r.quantity > 0).map(({ key: _k, label: _l, max: _m, track: _t, ...r }) => r));
  const total = rows.reduce((a, r) => a + r.quantity * r.unitPrice * (1 - r.discountPct / 100), 0);
  return (
    <KeepForm action={action}>
      <input type="hidden" name="lines" value={payload} />
      {children}
      <section className="card">
        <h2 style={{ marginTop: 0 }}>Satırlar</h2>
        <datalist id="wb-items">{items.map((i) => <option key={i.id} value={labelOf(i)} />)}</datalist>
        <div className="tbl-wrap">
          <table>
            <thead><tr><th>Ürün</th><th className="r">Miktar</th><th>Birim</th>{showPrice ? <><th className="r">Birim fiyat (KDV hariç)</th><th className="r">İsk. %</th><th className="r">KDV %</th></> : null}{serials ? <th>Seri / lot no</th> : null}<th /></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key}>
                  <td style={{ minWidth: 240 }}>
                    {fixed ? <b>{r.name}</b> : <input list="wb-items" value={r.label} onChange={(e) => pick(r.key, e.target.value)} placeholder="Ürün ara ya da yaz" style={{ width: "100%" }} />}
                    {r.max != null ? <div className="small muted">En çok {r.max}</div> : null}
                  </td>
                  <td className="r"><NumInput kind="qty" min="0" max={r.max ?? undefined} value={r.quantity} onValue={(v) => set(r.key, { quantity: Number(v) })} style={{ width: 90 }} /></td>
                  <td>{fixed ? r.unit ?? "" : <input value={r.unit ?? ""} onChange={(e) => set(r.key, { unit: e.target.value })} style={{ width: 70 }} />}</td>
                  {showPrice ? (
                    <>
                      <td className="r">{fixed ? money(r.unitPrice, currency) : <NumInput kind="price" min="0" value={r.unitPrice} onValue={(v) => set(r.key, { unitPrice: Number(v) })} style={{ width: 110 }} />}</td>
                      <td className="r">{fixed ? r.discountPct || "" : <NumInput kind="pct" min="0" max="100" value={r.discountPct} onValue={(v) => set(r.key, { discountPct: Number(v) })} style={{ width: 60 }} />}</td>
                      <td className="r">{fixed ? r.vatRate : <input type="number" min="0" max="100" value={r.vatRate} onChange={(e) => set(r.key, { vatRate: Number(e.target.value) })} style={{ width: 60 }} />}</td>
                    </>
                  ) : null}
                  {serials ? <td>{r.track ? <span className="finder-row"><input value={r.serials} onChange={(e) => set(r.key, { serials: e.target.value })} placeholder={r.track === "SERI" ? "Seri numaraları, virgülle" : "Lot no"} style={{ width: 200 }} />{outgoing ? <span className="finder-host"><SeriBul getProduct={() => r.productId} getWarehouse={() => document.querySelector<HTMLSelectElement>('select[name="warehouseId"]')?.value} value={() => r.serials} onChange={(v) => set(r.key, { serials: v })} /></span> : null}</span> : <span className="muted small">—</span>}</td> : null}
                  <td className="c">{fixed ? null : <button type="button" className="btn sm" onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))}>Çıkar</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {fixed ? <p className="small muted">Göndermeyeceğiniz satırın miktarını 0 yapın.</p> : <span className="inline"><button type="button" className="btn sm" onClick={add}>Satır ekle</button><UrunBul alis={buy} onPick={addById} /></span>}
        {showPrice ? <p className="r"><b>Ara toplam (KDV hariç): {money(total, currency)}</b></p> : null}
      </section>
      <div className="row-actions"><Submit className="btn primary" confirm={confirm}>{submitLabel}</Submit></div>
    </KeepForm>
  );
}
