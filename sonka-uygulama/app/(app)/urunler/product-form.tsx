import type { Product } from "@prisma/client";
import Link from "next/link";
import { db } from "@/lib/db";
import { n } from "@/lib/format";
import { Submit } from "@/components/client";
import { createProduct, updateProduct, saveTaxon } from "@/app/actions/catalog";
import { BarcodeField } from "./barcode";

/** Yeni stok kartı ve sağ paneldeki "Stok bilgileri" formu */
export async function ProductForm({ p, rate }: { p?: Product | null; rate: number | null }) {
  const [units, cats, brands] = await Promise.all([
    db.unit.findMany({ where: p?.unitId ? { OR: [{ isActive: true }, { id: p.unitId }] } : { isActive: true }, orderBy: { name: "asc" } }),
    db.category.findMany({ orderBy: { name: "asc" } }),
    db.brand.findMany({ orderBy: { name: "asc" } }),
  ]);
  const defUnit = units.find((u) => u.name === "Adet")?.id;
  const buyTl = p?.purchasePrice != null ? n(p.purchasePrice) : null;
  const profit = p?.salePrice != null && buyTl != null ? n(p.salePrice) - buyTl : null;
  return (
    <>
      <form action={p ? updateProduct : createProduct} className="grid g2">
        {p ? <input type="hidden" name="id" value={p.id} /> : null}
        <label className="f">Stok adı<input name="name" required defaultValue={p?.name} /></label>
        <label className="f">Stok kodu<input name="code" defaultValue={p?.code ?? ""} /></label>
        <BarcodeField defaultValue={p?.barcode ?? ""} />
        <label className="f">Stok rafı<input name="shelf" placeholder="Örn. A-3" defaultValue={p?.shelf ?? ""} /></label>
        <label className="f">Grubu<select name="categoryId" defaultValue={p?.categoryId ?? ""}><option value="">Yok</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label className="f">Marka<select name="brandId" defaultValue={p?.brandId ?? ""}><option value="">Yok</option>{brands.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label className="f">Alış fiyatı
          <span className="inline">
            <select name="purchaseCurrency" defaultValue={p?.purchaseCurrency ?? "TRY"} style={{ width: 90 }}><option value="TRY">₺ TL</option><option value="USD">$ USD</option></select>
            <input name="purchasePrice" inputMode="decimal" defaultValue={p ? String(n(p.purchaseCurrency === "USD" ? p.purchasePriceUsd : p.purchasePrice) || "") : "0"} />
          </span>
        </label>
        <label className="f">Satış fiyatı<input name="salePrice" inputMode="decimal" defaultValue={p?.salePrice != null ? String(n(p.salePrice)) : "0"} /></label>
        <label className="f">Birimi<select name="unitId" defaultValue={p?.unitId ?? defUnit}>{units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></label>
        <label className="f">KDV oranı<select name="vatRate" defaultValue={String(p?.vatRate ?? 20)}>{[0, 1, 10, 20].map((v) => <option key={v} value={v}>%{v}</option>)}</select></label>
        <label className="f">Fiyatlara KDV<select name="pricesIncludeVat" defaultValue={p && !p.pricesIncludeVat ? "0" : "1"}><option value="1">Dahil</option><option value="0">Hariç</option></select></label>
        <label className="f">Satış primi (mağaza satışında)<input name="salesBonus" inputMode="decimal" defaultValue={p?.salesBonus != null ? String(n(p.salesBonus)) : ""} /></label>
        <div className="small muted" style={{ gridColumn: "1 / -1" }}>
          {p ? (profit != null ? <>Birim kâr: ₺{profit.toLocaleString("tr-TR", { maximumFractionDigits: 2 })}</> : "Birim kâr: alış fiyatı girilmemiş") : null}
          {p?.purchaseCurrency === "USD" ? <> · Alış TL karşılığı {buyTl != null ? `₺${buyTl.toLocaleString("tr-TR", { maximumFractionDigits: 2 })}` : "kur yok"}{rate ? ` (1 USD = ${rate.toLocaleString("tr-TR", { minimumFractionDigits: 4 })})` : ""}</> : null}
        </div>
        <div className="actions" style={{ gridColumn: "1 / -1" }}>
          {p ? null : <Link className="btn" href="/urunler">Vazgeç</Link>}
          <Submit className="primary">{p ? "Kaydet" : "Ürünü kaydet"}</Submit>
        </div>
      </form>
      <details className="small" style={{ marginTop: 6 }}>
        <summary>Yeni grup ekle</summary>
        <form action={saveTaxon} className="inline"><input type="hidden" name="kind" value="category" /><input name="name" required placeholder="Grup adı" /><Submit className="sm">Ekle</Submit></form>
      </details>
    </>
  );
}
