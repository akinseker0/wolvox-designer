"use client";
import { useMemo, useState } from "react";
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
        {owners.length > 1 ? <label className="f">Stok sahibi<select name="owner" defaultValue="FIRMA">{owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></label> : <input type="hidden" name="owner" value="FIRMA" />}
        <label className="f">Açıklama<input name="note" placeholder="Örn. Ekim alımı, irsaliye no 1234" /></label>
      </div>
      <div className="tscroll"><table className="t" style={{ margin: "10px 0" }}>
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
      </table></div>
      <input type="hidden" name="rows" value={JSON.stringify(filled.map((l) => ({ productId: l.productId, quantity: Number(l.quantity.replace(",", ".")) })))} />
      <div className="actions">
        <button type="button" onClick={() => setLines((ls) => [...ls, { productId: "", quantity: "" }])}>Satır ekle</button>
        {filled.length ? <Submit className="primary">{filled.length} satırı kaydet</Submit> : <button className="primary" disabled>0 satırı kaydet</button>}
      </div>
    </form>
  );
}

type Imp = { key: string; name?: string; code?: string; barcode?: string; quantity: number; warehouse?: string; note?: string; price?: number | null; owner?: string };
export type ProdKey = { n: string; c: string | null; b: string | null };
const num = (s: string | undefined) => trNum(s);

/** "Excel ile yükle": .xlsx ya da CSV (Ürün adı/kodu/barkod; Miktar; Depo; Açıklama; Satış fiyatı) */
export function BulkImport({ warehouses, owners, mainId, keys }: { warehouses: Opt[]; owners: Opt[]; mainId?: string; keys: ProdKey[] }) {
  const [rows, setRows] = useState<Imp[]>([]);
  const [mode, setMode] = useState("IN");
  const [createMissing, setCreateMissing] = useState(false);
  const idx = useMemo(() => {
    const m = new Set<string>();
    for (const k of keys) { m.add("n:" + k.n.toLocaleLowerCase("tr")); if (k.c) m.add("k:" + k.c); if (k.b) m.add("k:" + k.b); }
    return m;
  }, [keys]);
  const matched = (r: Imp) => idx.has("k:" + r.key) || idx.has("n:" + r.key.toLocaleLowerCase("tr")) || (!!r.name && idx.has("n:" + r.name.toLocaleLowerCase("tr")));
  const states = rows.map(matched);
  const nNew = states.filter((x) => !x).length;
  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const raw = await readTableFile(f);
    // [2026-12-22] Programın rapor biçimli Excel'inde (Stok durumu) başlık satırının üstünde firma / rapor adı satırları ve en altta Toplam satırı olur
    const hi = Math.max(0, raw.slice(0, 10).findIndex((r) => r.some((h) => /miktar/i.test(h ?? "")) && r.some((h) => /stok adı|ürün adı|barkod|kod/i.test(h ?? ""))));
    const all = raw.slice(hi).filter((r) => !/^(genel )?toplam$/i.test((r[0] ?? "").trim()));
    const head = (all[0] ?? []).map((h) => h.toLocaleLowerCase("tr"));
    const hasHead = head.some((h) => /stok|miktar|ürün|barkod/.test(h));
    const col = (re: RegExp, def: number) => { const i = head.findIndex((h) => re.test(h)); return hasHead && i >= 0 ? i : def; };
    const iName = hasHead ? head.findIndex((h) => /stok adı|ürün adı|^ürün$|^ad$|^adı$/.test(h)) : -1;
    const iCode = hasHead ? head.findIndex((h) => /kod/.test(h) && !/barkod/.test(h)) : -1;
    const iBar = hasHead ? head.findIndex((h) => /barkod/.test(h)) : -1;
    const iKey = col(/stok adı|ürün|kod|barkod/, 0), iQty = col(/miktar/, 1), iWh = col(/depo/, 2), iNote = col(/açıklama/, 3), iPrice = col(/satış/, 4);
    const iOwner = col(/sahib/, -1);
    const cell = (r: string[], i: number) => (i >= 0 ? (r[i] ?? "").trim() || undefined : undefined);
    const body = hasHead ? all.slice(1) : all;
    setRows(body.map((r) => {
      const name = cell(r, iName), code = cell(r, iCode), barcode = cell(r, iBar);
      return { key: code ?? barcode ?? name ?? (r[iKey] ?? "").trim(), name, code, barcode, quantity: num(r[iQty]), warehouse: r[iWh]?.trim() || undefined, note: r[iNote]?.trim() || undefined, price: r[iPrice] ? num(r[iPrice]) : null, owner: iOwner >= 0 ? r[iOwner]?.trim() || undefined : undefined };
    })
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
        {owners.length > 1 ? <label className="f">Stok sahibi (dosyada Sahibi sütunu yoksa)<select name="owner" defaultValue="FIRMA">{owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></label> : <input type="hidden" name="owner" value="FIRMA" />}
        <label className="small"><input type="checkbox" name="createMissing" checked={createMissing} onChange={(e) => setCreateMissing(e.target.checked)} /> Eşleşmeyenleri yeni ürün kartı aç (birimi Adet)</label>
      </div>
      {rows.length ? (
        <>
          <p className="small" style={{ margin: "8px 0 0" }}>{rows.length - nNew} satır mevcut ürün kartıyla eşleşti{nNew ? `, ${nNew} satır eşleşmedi: ${createMissing ? "bunlar için yeni ürün kartı açılacak" : "bunlar atlanacak"}` : ""}.</p>
          <div style={{ maxHeight: 320, overflow: "auto", margin: "10px 0" }}>
            <table className="t"><thead><tr><th>Durum</th><th>Stok</th><th>Miktar</th><th>Depo</th><th>Açıklama</th><th>Satış fiyatı</th>{owners.length > 1 ? <th>Sahibi</th> : null}</tr></thead>
              <tbody>{rows.slice(0, 300).map((r, i) => <tr key={i}><td>{states[i] ? <span className="badge b-ok">Eşleşti</span> : createMissing ? <span className="badge b-warn">Yeni kart</span> : <span className="badge b-bad">Atlanacak</span>}</td><td>{r.name && r.name !== r.key ? `${r.key} · ${r.name}` : r.key}</td><td>{r.quantity}</td><td>{r.warehouse ?? "—"}</td><td>{r.note ?? ""}</td><td>{r.price ?? ""}</td>{owners.length > 1 ? <td>{r.owner ?? "—"}</td> : null}</tr>)}</tbody>
            </table>
          </div>
          <input type="hidden" name="rows" value={JSON.stringify(rows)} />
          <Submit className="primary">{mode === "COUNT" ? "Sayımı işle" : "Stok girişini kaydet"} ({rows.length})</Submit>
        </>
      ) : <p className="small muted">Zorunlu sütunlar: Ürün adı (ya da Stok kodu / Barkod) ve Miktar. İsteğe bağlı: Depo, Açıklama, Satış fiyatı{owners.length > 1 ? <>, Sahibi (Stok durumu Excel çıktısındaki gibi &quot;Firma malı&quot; ya da partner adı)</> : null}. Excel (.xlsx) ya da CSV dosyası yükleyebilirsiniz.</p>}
    </form>
  );
}
