import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, n, qty, tl } from "@/lib/format";
import { averageCosts } from "@/lib/stock-cost";
import { PageHead, Card, Table, Empty, Badge } from "@/components/ui";
import { Submit } from "@/components/client";
import { UrunBulSelect } from "@/components/finder";
import { saveRecipe, saveRecipeLine, deleteRecipeLine, deleteRecipe } from "@/app/actions/production";
import { UretimNav } from "../../nav";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

/** [WOLVOX] Reçete kartı (TK_BasitUretimF reçete modu): başlık + malzeme / hizmet satırları (BASIT_URETIMHR). */
export default async function Recete({ params }: { params: Promise<{ id: string }> }) {
  await requirePerm("stock.manage");
  const { id } = await params;
  const r = await db.recipe.findUnique({
    where: { id },
    include: {
      product: { select: { id: true, name: true, code: true, unit: { select: { name: true } } } },
      lines: { orderBy: { lineNo: "asc" }, include: { product: { select: { id: true, name: true, code: true, purchasePrice: true, purchaseCurrency: true, unit: { select: { name: true } } } }, service: { select: { name: true } }, warehouse: { select: { name: true } } } },
      productions: { orderBy: { date: "desc" }, take: 10, select: { id: true, docNo: true, date: true, netQty: true, unitCost: true, cancelledAt: true } },
      _count: { select: { productions: true } },
    },
  });
  if (!r) notFound();
  const [products, services, warehouses] = await Promise.all([
    db.product.findMany({ where: { deletedAt: null, id: { not: r.productId } }, orderBy: { name: "asc" }, select: { id: true, name: true, code: true }, take: 3000 }),
    db.service.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, defaultPrice: true } }),
    db.warehouse.findMany({ where: { isActive: true, type: { in: ["MERKEZ", "SUBE"] } }, orderBy: [{ type: "asc" }, { name: "asc" }], select: { id: true, name: true } }),
  ]);
  const costs = await averageCosts(db, { productIds: r.lines.map((l) => l.productId).filter((x): x is string => !!x) });
  // Bugünkü maliyetle reçete miktarı için tahmini maliyet (üretim anında yeniden hesaplanır).
  const est = r.lines.map((l) => {
    const total = n(l.quantity) + n(l.scrapQty);
    const unit = l.productId ? costs.get(l.productId)?.avg ?? (l.product?.purchaseCurrency === "TRY" && l.product.purchasePrice != null ? n(l.product.purchasePrice) : null) : l.unitPrice == null ? null : n(l.unitPrice);
    return { total, unit, amount: unit == null ? null : Math.round(total * unit * 100) / 100 };
  });
  const estTotal = est.reduce((s, e) => s + (e.amount ?? 0), 0) + n(r.otherCosts);
  const WhSelect = ({ value }: { value?: string | null }) => (
    <label className="f">Çıkış deposu<select name="warehouseId" defaultValue={value ?? ""}><option value="">Üretimin deposu</option>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
  );
  return (
    <>
      <PageHead title={`Reçete ${r.code}`} sub={<>{r.product.name}{r.product.code ? ` · ${r.product.code}` : ""} · {qty(r.baseQty)} {r.product.unit?.name ?? "birim"} için</>}>
        {r.active && r.lines.length ? <Link className="btn primary" href={`/stok/uretim/yeni?recete=${r.id}`}>Bu reçeteyle üret</Link> : null}
      </PageHead>
      <UretimNav active="/stok/uretim/receteler" />
      <Card title="Malzeme ve hizmet satırları" right={<span className="small muted">Tahmini maliyet ({qty(r.baseQty)} birim): <b>{tl(estTotal)}</b></span>}>
        {!r.lines.length ? <Empty>Satır yok. Aşağıdan malzeme ya da hizmet ekleyin.</Empty> : (
          <Table head={["Sıra", "Malzeme / hizmet", "Miktar", "Fire", "Toplam", "Sabit", "Depo", "Birim maliyet", "Tutar", ""]}>
            {r.lines.map((l, i) => (
              <tr key={l.id}>
                <td>{l.lineNo}</td>
                <td>{l.product ? <>{l.product.name}{l.product.code ? <span className="small muted"> · {l.product.code}</span> : null}</> : <>{l.service?.name} <Badge>Hizmet</Badge></>}</td>
                <td className="r">{qty(l.quantity)} {l.product?.unit?.name ?? ""}</td>
                <td className="r">{n(l.scrapQty) ? qty(l.scrapQty) : "—"}</td>
                <td className="r">{qty(est[i].total)}</td>
                <td>{l.fixedQty ? "Evet" : ""}</td>
                <td>{l.product ? l.warehouse?.name ?? "Üretimin deposu" : "—"}</td>
                <td className="r">{est[i].unit == null ? <span className="muted">yok</span> : tl(est[i].unit)}</td>
                <td className="r">{est[i].amount == null ? "—" : tl(est[i].amount)}</td>
                <td>
                  <details>
                    <summary className="small">Düzelt</summary>
                    <KeepForm action={saveRecipeLine} className="form-grid" style={{ minWidth: 280 }}>
                      <input type="hidden" name="recipeId" value={r.id} /><input type="hidden" name="lineId" value={l.id} />
                      <label className="f">Miktar<NumInput kind="qty" name="quantity" defaultValue={n(l.quantity).toString().replace(".", ",")} required /></label>
                      <label className="f">Fire<NumInput kind="qty" name="scrapQty" defaultValue={n(l.scrapQty) ? n(l.scrapQty).toString().replace(".", ",") : ""} /></label>
                      {l.product ? <WhSelect value={l.warehouseId} /> : <label className="f">Birim bedel (₺)<NumInput kind="price" name="unitPrice" defaultValue={l.unitPrice == null ? "" : n(l.unitPrice).toString().replace(".", ",")} /></label>}
                      <label className="f"><span><input type="checkbox" name="fixedQty" defaultChecked={l.fixedQty} /> Sabit miktar</span></label>
                      <div className="f wide"><Submit>Kaydet</Submit></div>
                    </KeepForm>
                  </details>
                  <KeepForm action={deleteRecipeLine}><input type="hidden" name="recipeId" value={r.id} /><input type="hidden" name="lineId" value={l.id} /><Submit className="sm danger" confirm="Satır silinsin mi?">Sil</Submit></KeepForm>
                </td>
              </tr>
            ))}
          </Table>
        )}
        <p className="small muted">Toplam = miktar + fire, reçete miktarı ({qty(r.baseQty)}) için. Üretimde miktara göre çarpılır; sabit miktarlı satır çarpılmaz. Malzemenin birim maliyeti üretim anındaki ortalama maliyettir, yoksa ürün kartındaki alış fiyatı.</p>
      </Card>
      <div className="grid g2">
        <Card title="Malzeme ekle">
          <KeepForm action={saveRecipeLine} className="form-grid">
            <input type="hidden" name="recipeId" value={r.id} /><input type="hidden" name="kind" value="product" />
            <label className="f wide">Malzeme
              <span className="finder-row">
                <select name="productId" required defaultValue=""><option value="" disabled>Seçin</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}{p.code ? ` · ${p.code}` : ""}</option>)}</select><UrunBulSelect name="productId" />
              </span>
            </label>
            <label className="f">Miktar<NumInput kind="qty" name="quantity" required /></label>
            <label className="f">Fire miktarı<NumInput kind="qty" name="scrapQty" placeholder="0" /></label>
            <WhSelect />
            <label className="f"><span><input type="checkbox" name="fixedQty" /> Sabit miktar (üretim miktarından bağımsız)</span></label>
            <div className="f wide"><Submit>Malzemeyi ekle</Submit></div>
          </KeepForm>
        </Card>
        <Card title="Hizmet (işçilik) ekle">
          {!services.length ? <Empty>Hizmet kaydı yok (Ürünler ve Hizmetler &gt; Hizmetler).</Empty> : (
            <KeepForm action={saveRecipeLine} className="form-grid">
              <input type="hidden" name="recipeId" value={r.id} /><input type="hidden" name="kind" value="service" />
              <label className="f wide">Hizmet<select name="serviceId" required defaultValue=""><option value="" disabled>Seçin</option>{services.map((s) => <option key={s.id} value={s.id}>{s.name}{s.defaultPrice != null ? ` · ${tl(s.defaultPrice)}` : ""}</option>)}</select></label>
              <label className="f">Miktar<NumInput kind="qty" name="quantity" required defaultValue="1" /></label>
              <label className="f">Birim bedel (₺, KDV hariç)<NumInput kind="price" name="unitPrice" placeholder="Boşsa hizmetin fiyatı" /></label>
              <label className="f"><span><input type="checkbox" name="fixedQty" /> Sabit miktar</span></label>
              <div className="f wide"><Submit>Hizmeti ekle</Submit></div>
              <p className="small muted f wide">Hizmet stoğa dokunmaz, yalnız mamulün maliyetine eklenir.</p>
            </KeepForm>
          )}
        </Card>
      </div>
      <div className="grid g2">
        <Card title="Reçete bilgileri">
          <KeepForm action={saveRecipe} className="form-grid">
            <input type="hidden" name="id" value={r.id} />
            <label className="f">Üretim kodu<input name="code" required maxLength={30} defaultValue={r.code} /></label>
            <label className="f">Üretim adı<input name="name" maxLength={100} defaultValue={r.name} /></label>
            <label className="f">Reçete miktarı<NumInput kind="qty" name="baseQty" defaultValue={n(r.baseQty).toString().replace(".", ",")} /></label>
            <label className="f">Diğer maliyetler (₺, KDV hariç)<NumInput kind="money" name="otherCosts" defaultValue={n(r.otherCosts) ? n(r.otherCosts).toString().replace(".", ",") : ""} /></label>
            <label className="f">Depo<select name="warehouseId" defaultValue={r.warehouseId ?? ""}><option value="">Üretimde seçilir</option>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
            <label className="f"><span><input type="checkbox" name="active" defaultChecked={r.active} /> Kullanımda</span></label>
            <label className="f wide">Açıklama<input name="note" maxLength={200} defaultValue={r.note ?? ""} /></label>
            <div className="f wide"><Submit>Kaydet</Submit></div>
          </KeepForm>
          {!r._count.productions ? (
            <KeepForm action={deleteRecipe} style={{ marginTop: 8 }}><input type="hidden" name="id" value={r.id} /><Submit className="sm danger" confirm="Reçete silinsin mi?">Reçeteyi sil</Submit></KeepForm>
          ) : null}
        </Card>
        <Card title={`Bu reçeteyle üretimler (${r._count.productions})`}>
          {!r.productions.length ? <Empty>Henüz üretim yok.</Empty> : (
            <Table head={["Tarih", "Fiş no", "Net", "Birim maliyet", ""]}>
              {r.productions.map((p) => (
                <tr key={p.id}><td>{d(p.date)}</td><td><Link href={`/stok/uretim/${p.id}`}>{p.docNo}</Link></td><td className="r">{qty(p.netQty)}</td><td className="r">{tl(p.unitCost)}</td><td>{p.cancelledAt ? <Badge kind="bad">İptal</Badge> : null}</td></tr>
              ))}
            </Table>
          )}
        </Card>
      </div>
    </>
  );
}
