import { db } from "@/lib/db";
import { UrunBulSelect, SeriBulField } from "@/components/finder";
import { OwnerOptions, WarehouseOptions, type StockRefs } from "@/lib/stockView";
import { KIND_PURPOSE, SCRAP_REASON } from "@/lib/stockExtra";
import { Submit } from "@/components/client";
import { stockOperation } from "@/app/actions/stock";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

type P = { id: string; kind: string; trackMode: string | null; unitName: string | null; unit2Name: string | null; unit2Factor: number | null };

/** Stok girişi / Stok çıkışı (fire / hurda dahil) / Transfer. product verilirse ürün seçimi gizlenir (ürün kartı); ikinci birim ve seri / lot alanı karta göre çıkar. */
export async function StockOps({ refs, product, open }: { refs: StockRefs; product?: P; open?: string }) {
  const products = product ? [] : await db.product.findMany({ where: { deletedAt: null }, orderBy: { name: "asc" }, select: { id: true, name: true, code: true }, take: 2000 });
  const mainId = refs.warehouses.find((w) => w.type === "MERKEZ")?.id;
  // kart türüne uyan amaçlı depo varsa o seçili gelir (hammadde → hammadde deposu)
  // (proje depoları amaçlı depo sayılmaz: ürün kartından gelen çıkış proje deposundan düşmesin)
  const purposeId = product ? refs.warehouses.find((w) => w.type !== "PROJE" && w.purpose && w.purpose === KIND_PURPOSE[product.kind])?.id : undefined;
  const defWh = purposeId ?? mainId;
  const ProductField = () => product ? <input type="hidden" name="productId" value={product.id} /> : (
    <label className="f">Ürün<span className="finder-row"><select name="productId" required defaultValue=""><option value="" disabled>Seçin</option>{products.map((p) => <option key={p.id} value={p.id}>{p.code ? `${p.code} · ` : ""}{p.name}</option>)}</select><UrunBulSelect name="productId" /></span></label>
  );
  const track = product ? product.trackMode : "ANY";
  const Common = ({ inbound }: { inbound?: boolean }) => (
    <>
      <label className="f">Miktar<NumInput kind="qty" name="quantity" defaultValue="1" required style={{ width: 90 }} /></label>
      {product?.unit2Name ? (
        <label className="f">Birim<select name="unit" defaultValue="1"><option value="1">{product.unitName ?? "Ana birim"}</option><option value="2">{product.unit2Name} (× {product.unit2Factor?.toLocaleString("tr-TR")})</option></select></label>
      ) : null}
      {refs.partners.length ? <label className="f">Stok sahibi<select name="owner" defaultValue="FIRMA"><OwnerOptions refs={refs} /></select></label> : <input type="hidden" name="owner" value="FIRMA" />}
      {track === "SERI" ? <label className="f">Seri numaraları (virgül ya da satırla)<span className="finder-row"><textarea name="serials" rows={2} required placeholder="SN001, SN002" />{inbound ? null : <SeriBulField productId={product?.id} />}</span></label> : null}
      {track === "LOT" ? <label className="f">Lot / parti no<span className="finder-row"><input name="serials" required style={{ width: 130 }} />{inbound ? null : <SeriBulField productId={product?.id} />}</span></label> : null}
      {track === "LOT" && inbound ? <label className="f">Son kullanma (isteğe bağlı)<input type="date" name="expiry" /></label> : null}
      {track === "ANY" ? <label className="f">Seri / lot no (izlenen üründe)<span className="finder-row"><input name="serials" placeholder="Virgülle" style={{ width: 150 }} />{inbound ? null : <SeriBulField />}</span></label> : null}
      <label className="f">Açıklama<input name="note" placeholder="Örn. Avrupa yakası stok tamamlama" /></label>
    </>
  );
  return (
    <div>
      <details open={open === "IN"}><summary><b>Stok girişi</b></summary>
        <KeepForm action={stockOperation} className="inline" data-offline="stock"><input type="hidden" name="op" value="IN" /><ProductField />
          <label className="f">Depo<select name="warehouseId" defaultValue={defWh}><WarehouseOptions refs={refs} /></select></label><Common inbound />
          <label className="f">Birim maliyet (KDV hariç, isteğe bağlı)<NumInput kind="price" name="unitCost" placeholder="Ortalama maliyete girer" style={{ width: 150 }} /></label>
          <Submit className="primary">Stok girişi kaydet</Submit></KeepForm>
      </details>
      <details open={open === "OUT"}><summary><b>Stok çıkışı</b> (fire / hurda dahil)</summary>
        <KeepForm action={stockOperation} className="inline" data-offline="stock"><input type="hidden" name="op" value="OUT" /><ProductField />
          <label className="f">Depo<select name="warehouseId" defaultValue={defWh}><WarehouseOptions refs={refs} /></select></label><Common />
          <label className="f">Çıkış nedeni<select name="reason" defaultValue=""><option value="">Normal çıkış</option>{Object.entries(SCRAP_REASON).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <Submit>Stok çıkışı kaydet</Submit></KeepForm>
      </details>
      <details open={open === "TRANSFER"}><summary><b>Transfer</b> (depolar arası)</summary>
        <KeepForm action={stockOperation} className="inline" data-offline="stock"><input type="hidden" name="op" value="TRANSFER" /><ProductField />
          <label className="f">Kaynak depo<select name="warehouseId" defaultValue={defWh}><WarehouseOptions refs={refs} /></select></label>
          <label className="f">Hedef depo<select name="toWarehouseId" required defaultValue=""><option value="" disabled>Seçin</option><WarehouseOptions refs={refs} /></select></label><Common />
          <Submit>Transfere gönder</Submit></KeepForm>
      </details>
    </div>
  );
}
