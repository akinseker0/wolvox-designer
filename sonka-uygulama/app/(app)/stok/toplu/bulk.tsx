"use client";
import { useMemo, useState } from "react";
import { bulkStock, importStock } from "@/app/actions/stock";
import { Submit } from "@/components/client";
import { readTableFile, trNum } from "@/lib/sheetRead";
import { ColumnMap } from "@/components/col-map";
import { autoMap, cellOf, findHeaderRow, isTotalRow, type ColField, type ColMapState } from "@/lib/colMap";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

type Opt = { id: string; name: string };
type Line = { productId: string; quantity: string };

/** "Tablo ile toplu giriş": ürün + miktar satırları */
export function BulkTable({ products, warehouses, owners, mainId }: { products: Opt[]; warehouses: Opt[]; owners: Opt[]; mainId?: string }) {
  const [op, setOp] = useState("IN");
  const [lines, setLines] = useState<Line[]>([{ productId: "", quantity: "" }, { productId: "", quantity: "" }, { productId: "", quantity: "" }]);
  const filled = lines.filter((l) => l.productId && Number(l.quantity.replace(",", ".")) > 0);
  const set = (i: number, k: keyof Line, v: string) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, [k]: v } : l)));
  return (
    <KeepForm action={bulkStock}>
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
              <td><NumInput kind="qty" value={l.quantity} onValue={(v) => set(i, "quantity", v)} placeholder="0" style={{ width: 90 }} /></td>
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
    </KeepForm>
  );
}

type Imp = { key: string; name?: string; code?: string; barcode?: string; quantity: number; warehouse?: string; note?: string; price?: number | null; owner?: string; cost?: number | null; unit?: string; vat?: number | null };
export type ProdKey = { n: string; c: string | null; b: string | null; o?: boolean }; // o: açılış stoğu daha önce girilmiş
const num = (s: string | undefined) => trNum(s);

// [2026-12-23] Başlıklar tanınır (Wolvox stok listesi "Excel'e aktar" çıktısı ve STOK tablo alan adları dahil); eşleşmeyen sütun seçilir
const FIELDS: ColField[] = [
  { key: "code", label: "Stok kodu", re: /^(stok ?kod(u)?|urun kod(u)?|kod(u)?)$/ },
  { key: "name", label: "Stok adı", re: /^(stok adi|urun adi|urun|ad|adi|malzeme( adi)?|stok)$/ },
  { key: "barcode", label: "Barkod", re: /^barkod(u)?$/ },
  { key: "quantity", label: "Miktar", re: /^(miktar(i)?|mevcut|kalan( miktar)?|mik(tar)? kalan|bakiye( miktar)?|stok miktari|depo miktari|eldeki( miktar)?)$/, required: true },
  { key: "unit", label: "Birim", re: /^birim(i)?$/ },
  { key: "cost", label: "Maliyet / alış fiyatı (KDV hariç)", re: [/^env birim fiyat(i)?$/, /^(alis fiyat(i)?( ?1)?|maliyet|birim maliyet|ortalama maliyet|son alis fiyat(i)?)$/, /^birim fiyat(i)?$/] },
  { key: "price", label: "Satış fiyatı", re: /^satis fiyat(i)?( ?1)?$/ },
  { key: "vat", label: "KDV oranı", re: /^(kdv( orani)?|kdv %|kdv yuzde|kdv satis( prk)?( ?%)?)$/ },
  { key: "warehouse", label: "Depo", re: /^depo( adi)?$/ },
  { key: "note", label: "Açıklama", re: /^aciklama$/ },
  { key: "owner", label: "Stok sahibi", re: /^(sahib(i)?|stok sahibi)$/ },
];
const OLD_ORDER = ["name", "quantity", "warehouse", "note", "price"]; // başlıksız eski dosya: Ürün adı; Miktar; Depo; Açıklama; Satış fiyatı
const pct = (s: string) => { const v = trNum(s.replace("%", "")); return Number.isFinite(v) ? (v > 0 && v < 1 ? Math.round(v * 100) : v) : null; };

/** "Excel ile yükle": .xlsx ya da CSV. Stok girişi, sayım ya da açılış stoğu (tarihli, maliyetli). */
export function BulkImport({ warehouses, owners, mainId, keys }: { warehouses: Opt[]; owners: Opt[]; mainId?: string; keys: ProdKey[] }) {
  const [head, setHead] = useState<string[]>([]);
  const [body, setBody] = useState<string[][]>([]);
  const [map, setMap] = useState<ColMapState>({});
  const [mode, setMode] = useState("IN");
  const [createMissing, setCreateMissing] = useState(false);
  const idx = useMemo(() => {
    const m = new Set<string>();
    for (const k of keys) { m.add("n:" + k.n.toLocaleLowerCase("tr")); if (k.c) m.add("k:" + k.c); if (k.b) m.add("k:" + k.b); }
    return m;
  }, [keys]);
  const rows: Imp[] = useMemo(() => body.filter((r) => !isTotalRow(r)).map((r) => {
    const c = (k: string) => cellOf(r, map[k]) || undefined;
    const name = c("name"), code = c("code"), barcode = c("barcode");
    const cost = c("cost"), price = c("price"), vat = c("vat");
    return { key: code ?? barcode ?? name ?? "", name, code, barcode, quantity: num(c("quantity")), warehouse: c("warehouse"), note: c("note"),
      price: price ? num(price) : null, cost: cost ? num(cost) : null, unit: c("unit"), vat: vat ? pct(vat) : null, owner: c("owner") };
  }).filter((r) => r.key && Number.isFinite(r.quantity)), [body, map]);
  const matched = (r: Imp) => idx.has("k:" + r.key) || idx.has("n:" + r.key.toLocaleLowerCase("tr")) || (!!r.name && idx.has("n:" + r.name.toLocaleLowerCase("tr")));
  const openedIdx = useMemo(() => {
    const m = new Set<string>();
    for (const k of keys.filter((x) => x.o)) { m.add("n:" + k.n.toLocaleLowerCase("tr")); if (k.c) m.add("k:" + k.c); if (k.b) m.add("k:" + k.b); }
    return m;
  }, [keys]);
  const again = mode === "OPENING" ? rows.filter((r) => r.quantity > 0 && (openedIdx.has("k:" + r.key) || openedIdx.has("n:" + r.key.toLocaleLowerCase("tr")) || (!!r.name && openedIdx.has("n:" + r.name.toLocaleLowerCase("tr"))))).length : 0;
  const states = rows.map(matched);
  const nNew = states.filter((x) => !x).length;
  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const raw = (await readTableFile(f)).filter((r) => r.some((x) => String(x ?? "").trim()));
    const hi = findHeaderRow(raw, FIELDS);
    if (hi >= 0) { setHead(raw[hi]); setBody(raw.slice(hi + 1)); setMap(autoMap(raw[hi], FIELDS)); }
    else { setHead((raw[0] ?? []).map((_, i) => `${i + 1}. sütun`)); setBody(raw); setMap(Object.fromEntries(FIELDS.map((x) => [x.key, OLD_ORDER.indexOf(x.key)]))); }
  }
  const money = (v: number | null | undefined) => (v != null && Number.isFinite(v) ? v.toLocaleString("tr-TR", { maximumFractionDigits: 4 }) : "");
  return (
    <KeepForm action={importStock}>
      <div className="inline">
        <input type="file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={onFile} />
        <a className="btn" href="/stok/toplu/ornek">Örnek Excel</a>
      </div>
      {head.length ? <ColumnMap fields={FIELDS} head={head} sample={body[0] ?? []} map={map} onChange={setMap} /> : null}
      <div className="inline" style={{ marginTop: 8 }}>
        <label className="f">Nasıl işlensin?<select name="mode" value={mode} onChange={(e) => setMode(e.target.value)}><option value="IN">Stok girişi (miktarı ekle)</option><option value="OPENING">Açılış stoğu (önceki programdan, maliyetiyle)</option></select></label>
        {mode === "OPENING" ? <label className="f">Açılış tarihi<input type="date" name="openingDate" defaultValue="2026-12-31" required /></label> : null}
        <label className="f">Depo (dosyada yoksa)<select name="warehouseId" defaultValue={mainId}>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
        {owners.length > 1 ? <label className="f">Stok sahibi (dosyada Sahibi sütunu yoksa)<select name="owner" defaultValue="FIRMA">{owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></label> : <input type="hidden" name="owner" value="FIRMA" />}
        <label className="small"><input type="checkbox" name="createMissing" checked={createMissing} onChange={(e) => setCreateMissing(e.target.checked)} /> Eşleşmeyenleri yeni ürün kartı aç (birim, KDV ve alış fiyatı dosyadan)</label>
      </div>
      {mode === "OPENING" ? <p className="small muted">Miktar o tarihte maliyetiyle depoya girer; ortalama maliyet ve stok değeri bundan hesaplanır. Maliyet sütunu yoksa ürün kartındaki alış fiyatı kullanılır.</p> : null}
      {rows.length ? (
        <>
          <p className="small" style={{ margin: "8px 0 0" }}>{rows.length - nNew} satır mevcut ürün kartıyla eşleşti{nNew ? `, ${nNew} satır eşleşmedi: ${createMissing ? "bunlar için yeni ürün kartı açılacak" : "bunlar atlanacak"}` : ""}.</p>
          <div style={{ maxHeight: 320, overflow: "auto", margin: "10px 0" }}>
            <table className="t"><thead><tr><th>Durum</th><th>Stok</th><th>Miktar</th><th>Birim</th><th>Maliyet</th><th>Satış fiyatı</th><th>KDV</th><th>Depo</th>{owners.length > 1 ? <th>Sahibi</th> : null}</tr></thead>
              <tbody>{rows.slice(0, 300).map((r, i) => <tr key={i}><td>{states[i] ? <span className="badge b-ok">Eşleşti</span> : createMissing ? <span className="badge b-warn">Yeni kart</span> : <span className="badge b-bad">Atlanacak</span>}</td><td>{r.name && r.name !== r.key ? `${r.key} · ${r.name}` : r.key}</td><td>{r.quantity}</td><td>{r.unit ?? ""}</td><td>{money(r.cost)}</td><td>{money(r.price)}</td><td>{r.vat ?? ""}</td><td>{r.warehouse ?? "—"}</td>{owners.length > 1 ? <td>{r.owner ?? "—"}</td> : null}</tr>)}</tbody>
            </table>
          </div>
          <input type="hidden" name="rows" value={JSON.stringify(rows)} />
          {again ? <div className="warnbox">{again} ürünün açılış stoğu daha önce Excel&apos;le girilmiş. Aynı dosyayı ikinci kez yüklüyorsanız stok iki kez girer.</div> : null}
          <Submit className="primary" confirm={again ? `${again} ürünün açılış stoğu daha önce girilmiş. Yine de eklensin mi?` : undefined}>{mode === "OPENING" ? "Açılış stoğunu kaydet" : "Stok girişini kaydet"} ({rows.length})</Submit>
        </>
      ) : <p className="small muted">Zorunlu: Stok adı (ya da Stok kodu / Barkod) ve Miktar. İsteğe bağlı: Birim, Maliyet (alış fiyatı), Satış fiyatı, KDV oranı, Depo, Açıklama{owners.length > 1 ? <>, Sahibi</> : null}. Wolvox&apos;un stok listesinden &quot;Excel&apos;e aktar&quot; ile alınan dosya da yüklenir; sütunlar başlıklarından tanınır, tanınmayanı yukarıdan seçersiniz.</p>}
    </KeepForm>
  );
}
