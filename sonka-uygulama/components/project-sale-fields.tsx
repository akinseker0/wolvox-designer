"use client";
// [MÜŞTERİ proje sayfası sade, 2026-12-17] Projede satılan ürün eklerken: ürün seçilince maliyeti ve hedef kâr oranına göre
// önerilen satış fiyatı kendiliğinden görünür; ürün projede bekliyorsa depo olarak "Projede bekleyen malzeme" seçilir.
import { useState } from "react";
import { tl } from "@/lib/format";
import { UrunBul } from "@/components/finder";
import { NumInput } from "@/components/num-input";

export type SaleProduct = { id: string; name: string; salePrice: number | null; cost: number | null; vat: number; inProject: boolean };

export function ProjectSaleFields({ products, margin, warehouses, projectWh, preProduct, prePrice }: {
  products: SaleProduct[];
  margin: number | null;
  warehouses: { id: string; name: string }[];
  projectWh: string | null;
  preProduct: string | null;
  prePrice: number | null;
}) {
  const [pid, setPid] = useState(preProduct ?? "");
  const pr = products.find((x) => x.id === pid) ?? null;
  const defWh = (x: SaleProduct | null) => (projectWh && x?.inProject ? projectWh : warehouses[0]?.id ?? "");
  const [wh, setWh] = useState(defWh(pr));
  const [price, setPrice] = useState(prePrice != null ? String(prePrice) : "");
  const sug = pr && pr.cost != null && margin != null ? Math.round(pr.cost * (1 + margin / 100) * (1 + pr.vat / 100) * 100) / 100 : null;
  return (
    <>
      <label className="f">Ürün
        <span className="finder-row"><select name="productId" required value={pid} onChange={(e) => { const x = products.find((y) => y.id === e.target.value) ?? null; setPid(e.target.value); setWh(defWh(x)); setPrice(""); }}>
          <option value="" disabled>Seçin</option>
          {products.map((x) => <option key={x.id} value={x.id}>{x.name}{x.salePrice ? ` · ${tl(x.salePrice)}` : ""}</option>)}
        </select>
        <span className="finder-host"><UrunBul single onPick={(id) => { const x = products.find((y) => y.id === id); if (!x) return false; setPid(id); setWh(defWh(x)); setPrice(""); }} /></span></span>
      </label>
      <label className="f">Hangi depodan düşsün?
        <select name="warehouseId" required value={wh} onChange={(e) => setWh(e.target.value)}>
          {warehouses.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          {projectWh && products.some((x) => x.inProject) ? <option value={projectWh}>Projede bekleyen malzeme</option> : null}
        </select>
      </label>
      <label className="f">Adet<NumInput kind="qty" name="quantity" min="0.001" defaultValue={1} required /></label>
      <label className="f">Birim satış fiyatı (₺, KDV dahil)
        <NumInput kind="price" name="unitPrice" min="0" value={price} onValue={(v) => setPrice(v)} placeholder={pr?.salePrice ? `Boşsa ürünün satış fiyatı (${tl(pr.salePrice)})` : "Boşsa ürünün satış fiyatı"} />
      </label>
      {pr ? (
        <p className="small muted wide" data-oneri="">
          {pr.cost != null ? <>Birim maliyet {tl(pr.cost)} (KDV hariç). </> : <>Bu ürünün maliyeti bilinmiyor. </>}
          {sug != null ? (
            <>%{margin} kârla önerilen fiyat <b>{tl(sug)}</b> (KDV dahil, %{pr.vat}).{" "}
              {price !== sug.toFixed(2) ? <button type="button" className="sm" onClick={() => setPrice(sug.toFixed(2))}>Önerilen fiyatı yaz</button> : null}
            </>
          ) : pr.cost != null ? <>Önerilen fiyat için hedef kâr oranını girin.</> : null}
        </p>
      ) : null}
    </>
  );
}
