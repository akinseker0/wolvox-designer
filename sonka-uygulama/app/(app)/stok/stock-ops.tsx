import { db } from "@/lib/db";
import { OwnerOptions, WarehouseOptions, type StockRefs } from "@/lib/stockView";
import { Submit } from "@/components/client";
import { stockOperation } from "@/app/actions/stock";

/** Stok girişi / Stok çıkışı / Transfer. productId verilirse ürün seçimi gizlenir (ürün kartı). */
export async function StockOps({ refs, productId, open }: { refs: StockRefs; productId?: string; open?: boolean }) {
  const products = productId ? [] : await db.product.findMany({ where: { deletedAt: null }, orderBy: { name: "asc" }, select: { id: true, name: true, code: true }, take: 2000 });
  const mainId = refs.warehouses.find((w) => w.type === "MERKEZ")?.id;
  const ProductField = () => productId ? <input type="hidden" name="productId" value={productId} /> : (
    <label className="f">Ürün<select name="productId" required defaultValue=""><option value="" disabled>Seçin</option>{products.map((p) => <option key={p.id} value={p.id}>{p.code ? `${p.code} · ` : ""}{p.name}</option>)}</select></label>
  );
  const Common = () => (
    <>
      <label className="f">Miktar<input name="quantity" inputMode="decimal" defaultValue="1" required style={{ width: 90 }} /></label>
      <label className="f">Stok sahibi<select name="owner" defaultValue="FIRMA"><OwnerOptions refs={refs} /></select></label>
      <label className="f">Açıklama<input name="note" placeholder="Örn. Avrupa yakası stok tamamlama" /></label>
    </>
  );
  return (
    <div>
      <details open={open}><summary><b>Stok girişi</b></summary>
        <form action={stockOperation} className="inline"><input type="hidden" name="op" value="IN" /><ProductField />
          <label className="f">Depo<select name="warehouseId" defaultValue={mainId}><WarehouseOptions refs={refs} /></select></label><Common />
          <label className="f">Birim maliyet (KDV hariç, isteğe bağlı)<input name="unitCost" inputMode="decimal" placeholder="Ortalama maliyete girer" style={{ width: 150 }} /></label>
          <Submit className="primary">Stok girişi kaydet</Submit></form>
      </details>
      <details><summary><b>Stok çıkışı</b></summary>
        <form action={stockOperation} className="inline"><input type="hidden" name="op" value="OUT" /><ProductField />
          <label className="f">Depo<select name="warehouseId" defaultValue={mainId}><WarehouseOptions refs={refs} /></select></label><Common />
          <Submit>Stok çıkışı kaydet</Submit></form>
      </details>
      <details><summary><b>Transfer</b> (teknisyen aracına mal verme)</summary>
        <form action={stockOperation} className="inline"><input type="hidden" name="op" value="TRANSFER" /><ProductField />
          <label className="f">Kaynak depo<select name="warehouseId" defaultValue={mainId}><WarehouseOptions refs={refs} /></select></label>
          <label className="f">Hedef depo<select name="toWarehouseId" required defaultValue=""><option value="" disabled>Seçin</option><WarehouseOptions refs={refs} /></select></label><Common />
          <Submit>Transfere gönder</Submit></form>
      </details>
    </div>
  );
}
