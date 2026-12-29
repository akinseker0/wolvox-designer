import type { Product } from "@prisma/client";
import Link from "next/link";
import { db } from "@/lib/db";
import { n } from "@/lib/format";
import { Submit } from "@/components/client";
import { createProduct, updateProduct } from "@/app/actions/catalog";
import { BarcodeField } from "./barcode";
import { WarrantyField } from "./warranty-field";
import { taxDefs } from "@/lib/taxCodes";
import { fracText } from "@/lib/invoiceCalc";
import { PRODUCT_KIND, TRACK_MODE } from "@/lib/stockExtra";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

/** Yeni ürün kartı ve sağ paneldeki "Stok bilgileri" formu */
export async function ProductForm({ p, rate }: { p?: Product | null; rate: number | null }) {
  const defs = await taxDefs();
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
      <KeepForm action={p ? updateProduct : createProduct} className="grid g2">
        {p ? <input type="hidden" name="id" value={p.id} /> : null}
        {p ? null : <div style={{ gridColumn: "1 / -1" }}><WarrantyField defaultOn={false} defaultMonths={null} /></div>}
        <label className="f">Ürün adı<input name="name" required defaultValue={p?.name} /></label>
        <label className="f">Kart türü<select name="kind" defaultValue={p?.kind ?? "TICARI"}>{Object.entries(PRODUCT_KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="f">Stok kodu<input name="code" defaultValue={p?.code ?? ""} /></label>
        <BarcodeField defaultValue={p?.barcode ?? ""} />
        <label className="f">Grubu<select name="categoryId" defaultValue={p?.categoryId ?? ""}><option value="">Yok</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label className="f">ya da yeni grup<input name="newCategory" maxLength={80} placeholder="Yazarsanız grup açılır ve seçilir" /></label>
        <label className="f">Marka<select name="brandId" defaultValue={p?.brandId ?? ""}><option value="">Yok</option>{brands.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label className="f">Model<input name="model" maxLength={50} defaultValue={p?.model ?? ""} /></label>
        <label className="f">Alış fiyatı
          <span className="inline">
            <select name="purchaseCurrency" defaultValue={p?.purchaseCurrency ?? "TRY"} style={{ width: 90 }}><option value="TRY">₺ TL</option><option value="USD">$ USD</option></select>
            <NumInput kind="price" name="purchasePrice" defaultValue={p ? String(n(p.purchaseCurrency === "USD" ? p.purchasePriceUsd : p.purchasePrice) || "") : ""} placeholder="Bilinmiyor" /> {/* [DENETİM] yeni üründe 0 dolu gelince maliyet 0 sayılıyordu */}
          </span>
        </label>
        <label className="f">Satış fiyatı<NumInput kind="price" name="salePrice" defaultValue={p?.salePrice != null ? String(n(p.salePrice)) : ""} /></label>
        <label className="f">Satış iskontosu (%)<NumInput kind="pct" name="saleDiscountPct" min="0" max="100" defaultValue={p?.saleDiscountPct != null ? String(n(p.saleDiscountPct)) : ""} placeholder="Yok" /></label>
        <label className="f">Birimi<select name="unitId" defaultValue={p?.unitId ?? defUnit}>{units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></label>
        <label className="f">İkinci birim (koli, paket...)
          <span className="inline">
            <select name="unit2Id" defaultValue={p?.unit2Id ?? ""} style={{ width: 120 }}><option value="">Yok</option>{units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select>
            <NumInput kind="qty" name="unit2Factor" placeholder="1 ikinci birim = ? ana birim" defaultValue={p?.unit2Factor != null ? String(n(p.unit2Factor)) : ""} />
          </span>
        </label>
        <label className="f">Seri / lot izleme<select name="trackMode" defaultValue={p?.trackMode ?? ""}><option value="">İzlenmez</option>{Object.entries(TRACK_MODE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="f">Minimum / maksimum stok (tüm depolar)
          <span className="inline">
            <NumInput kind="qty" name="minQty" placeholder="Min" defaultValue={p?.minQty != null ? String(n(p.minQty)) : ""} />
            <NumInput kind="qty" name="maxQty" placeholder="Max" defaultValue={p?.maxQty != null ? String(n(p.maxQty)) : ""} />
          </span>
        </label>
        <label className="f">KDV oranı<select name="vatRate" defaultValue={String(p?.vatRate ?? 20)}>{defs.vatRates.map((v) => <option key={v} value={v}>%{v}</option>)}</select></label>
        <label className="f">KDV istisna kodu (KDV %0 ise)<select name="vatExemptionCode" defaultValue={p?.vatExemptionCode ?? ""}><option value="">—</option>{defs.exemptions.map((x) => <option key={x.code} value={x.code}>{x.code} {x.name}</option>)}</select></label>
        <label className="f">Tevkifat kodu (tevkifatlı faturada gelir)<select name="withholdingCode" defaultValue={p?.withholdingCode ?? ""}><option value="">—</option>{defs.withholding.map((x) => <option key={x.code} value={x.code}>{x.code} {x.name} ({fracText(x.rate)})</option>)}</select></label>
        <label className="f">Fiyatlara KDV<select name="pricesIncludeVat" defaultValue={p && !p.pricesIncludeVat ? "0" : "1"}><option value="1">Dahil</option><option value="0">Hariç</option></select></label>
        <label className="f">Kaç ayda bir değişir (ay)<input type="number" name="changeMonths" min={1} max={120} step={1} defaultValue={p?.changeMonths ?? ""} placeholder="Filtre değilse boş" /><span className="small muted">Doluysa filtre değişim takibine girer</span></label>
        <label className="f">Satış primi (mağaza satışında)<NumInput kind="money" name="salesBonus" defaultValue={p?.salesBonus != null ? String(n(p.salesBonus)) : ""} /></label>
        <label className="f" style={{ gridColumn: "1 / -1" }}>Açıklama / teknik özellikler<textarea name="description" rows={3} maxLength={2000} defaultValue={p?.description ?? ""} /></label>
        <div className="small muted" style={{ gridColumn: "1 / -1" }}>
          {p ? (profit != null ? <>Birim kâr: ₺{profit.toLocaleString("tr-TR", { maximumFractionDigits: 2 })}</> : "Birim kâr: alış fiyatı girilmemiş") : null}
          {p?.purchaseCurrency === "USD" ? <> · Alış TL karşılığı {buyTl != null ? `₺${buyTl.toLocaleString("tr-TR", { maximumFractionDigits: 2 })}` : "kur yok"}{rate ? ` (1 USD = ${rate.toLocaleString("tr-TR", { minimumFractionDigits: 4 })})` : ""}</> : null}
        </div>
        <div className="actions" style={{ gridColumn: "1 / -1" }}>
          {p ? null : <Link className="btn" href="/urunler">Vazgeç</Link>}
          <Submit className="primary">{p ? "Kaydet" : "Ürünü kaydet"}</Submit>
        </div>
      </KeepForm>
    </>
  );
}
