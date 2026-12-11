"use client";
import { useState } from "react";
import { bulkStock, importStock } from "@/app/actions/stock";
import { Submit } from "@/components/client";
import { readTableFile, trNum } from "@/lib/sheetRead";

type Opt = { id: string; name: string };
type Line = { productId: string; quantity: string };

/** "Tablo ile toplu giriş": ürün + miktar satırları */
export function BulkTable({ products, warehouses, owners, mainId }: { products: Opt[]; warehouses: Opt[]; owners: Opt[]; mainId?: string }) {
  const [op, setOp] = useState("IN");
  const [lines, setLines] = useState<Line[]>([{ productId: "", quantity: "" }, { productId: "", quantity: "" }, { productId: "", quantity: "" }]);
  const filled = lines.filter((l) => l.productId && Number(l.quantity.replace(",", ".")) > 0);
  const set = (i: number, k: keyof Line, v: string) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, [k]: v } : l)));
  return (
    <form action={bulkStock}>
      <div className="inline">
        <label className="f">İşlem<select name="op" value={op} onChange={(e) => setOp(e.target.value)}><option value="IN">Stok girişi</option><option value="OUT">Stok çıkışı (fire, sayım farkı)</option><option value="TRANSFER">Depolar arası transfer</option></select></label>
        <label className="f">{op === "TRANSFER" ? "Kaynak depo" : "Depo"}<select name="warehouseId" defaultValue={mainId}>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
        {op === "TRANSFER" ? <label className="f">Hedef depo<select name="toWarehouseId" required defaultValue=""><option value="" disabled>Seçin</option>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label> : null}
        <label className="f">Stok sahibi<select name="owner" defaultValue="FIRMA">{owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></label>
        <label className="f">Açıklama<input name="note" placeholder="Örn. Ekim alımı, irsaliye no 1234" /></label>
      </div>
      <table className="t" style={{ margin: "10px 0" }}>
        <thead><tr><th>#</th><th>Ürün</th><th>Miktar</th><th /></tr></thead>
        <tbody>
          {lines.map((l, i) => (
            <tr key={i}>
              <td>{i + 1}</td>
              <td><select value={l.productId} onChange={(e) => set(i, "productId", e.target.value)}><option value="">Ürün seçin</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></td>
              <td><input value={l.quantity} onChange={(e) => set(i, "quantity", e.target.value)} inputMode="decimal" placeholder="0" style={{ width: 90 }} /></td>
              <td><button type="button" className="sm" onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))}>Satırı sil</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <input type="hidden" name="rows" value={JSON.stringify(filled.map((l) => ({ productId: l.productId, quantity: Number(l.quantity.replace(",", ".")) })))} />
      <div className="actions">
        <button type="button" onClick={() => setLines((ls) => [...ls, { productId: "", quantity: "" }])}>Satır ekle</button>
        {filled.length ? <Submit className="primary">{filled.length} satırı kaydet</Submit> : <button className="primary" disabled>0 satırı kaydet</button>}
      </div>
    </form>
  );
}

type Imp = { key: string; quantity: number; warehouse?: string; note?: string; price?: number | null; owner?: string };
const num = (s: string | undefined) => trNum(s);

/** "Excel ile yükle": .xlsx ya da CSV (Stok adı/kodu/barkod; Miktar; Depo; Açıklama; Satış fiyatı) */
export function BulkImport({ warehouses, owners, mainId }: { warehouses: Opt[]; owners: Opt[]; mainId?: string }) {
  const [rows, setRows] = useState<Imp[]>([]);
  const [mode, setMode] = useState("IN");
  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const all = await readTableFile(f);
    const head = (all[0] ?? []).map((h) => h.toLocaleLowerCase("tr"));
    const hasHead = head.some((h) => /stok|miktar|ürün|barkod/.test(h));
    const idx = (re: RegExp, def: number) => { const i = head.findIndex((h) => re.test(h)); return hasHead && i >= 0 ? i : def; };
    const iKey = idx(/stok adı|ürün|kod|barkod/, 0), iQty = idx(/miktar/, 1), iWh = idx(/depo/, 2), iNote = idx(/açıklama/, 3), iPrice = idx(/satış/, 4);
    const iOwner = idx(/sahib/, -1);
    const body = hasHead ? all.slice(1) : all;
    setRows(body.map((r) => ({ key: (r[iKey] ?? "").trim(), quantity: num(r[iQty]), warehouse: r[iWh]?.trim() || undefined, note: r[iNote]?.trim() || undefined, price: r[iPrice] ? num(r[iPrice]) : null, owner: iOwner >= 0 ? r[iOwner]?.trim() || undefined : undefined }))
      .filter((r) => r.key && Number.isFinite(r.quantity)));
  }
  return (
    <form action={importStock}>
      <div className="inline">
        <input type="file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={onFile} />
        <a className="btn" href="/stok/toplu/ornek">Örnek Excel</a>
      </div>
      <div className="inline" style={{ marginTop: 8 }}>
        <label className="f">Nasıl işlensin?<select name="mode" value={mode} onChange={(e) => setMode(e.target.value)}><option value="IN">Stok girişi (miktarı ekle)</option><option value="COUNT">Sayım (depodaki miktarı bu sayıya eşitle)</option></select></label>
        <label className="f">Depo (dosyada yoksa)<select name="warehouseId" defaultValue={mainId}>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
        <label className="f">Stok sahibi (dosyada Sahibi sütunu yoksa)<select name="owner" defaultValue="FIRMA">{owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></label>
        <label className="small"><input type="checkbox" name="createMissing" /> Eşleşmeyenleri yeni stok kartı aç</label>
      </div>
      {rows.length ? (
        <>
          <div style={{ maxHeight: 320, overflow: "auto", margin: "10px 0" }}>
            <table className="t"><thead><tr><th>Stok</th><th>Miktar</th><th>Depo</th><th>Açıklama</th><th>Satış fiyatı</th><th>Sahibi</th></tr></thead>
              <tbody>{rows.slice(0, 300).map((r, i) => <tr key={i}><td>{r.key}</td><td>{r.quantity}</td><td>{r.warehouse ?? "—"}</td><td>{r.note ?? ""}</td><td>{r.price ?? ""}</td><td>{r.owner ?? "—"}</td></tr>)}</tbody>
            </table>
          </div>
          <input type="hidden" name="rows" value={JSON.stringify(rows)} />
          <Submit className="primary">{mode === "COUNT" ? "Sayımı işle" : "Stok girişini kaydet"} ({rows.length})</Submit>
        </>
      ) : <p className="small muted">Zorunlu sütunlar: Stok adı (ya da Stok kodu / Barkod) ve Miktar. İsteğe bağlı: Depo, Açıklama, Satış fiyatı, Sahibi (Stok durumu Excel çıktısındaki gibi "Firma malı" ya da partner adı). Excel (.xlsx) ya da CSV dosyası yükleyebilirsiniz.</p>}
    </form>
  );
}
