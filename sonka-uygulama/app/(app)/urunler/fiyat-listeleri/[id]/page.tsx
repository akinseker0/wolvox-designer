import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Empty } from "@/components/ui";
import { Submit } from "@/components/client";
import { money, n } from "@/lib/format";
import { setPriceListLine, removePriceListLine, fillPriceList, deletePriceList } from "@/app/actions/pricelists";
import { PriceListForm } from "../list-form";
import { Attachments } from "@/components/attachments";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

export default async function FiyatListesi({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await requirePerm("pricelists.manage", "catalog.manage");
  const { id } = await params;
  const sp = await searchParams;
  const l = await db.priceList.findUnique({ where: { id }, include: { lines: { include: { product: { select: { id: true, name: true, code: true, salePrice: true, purchasePrice: true, purchaseCurrency: true, pricesIncludeVat: true } } }, orderBy: { product: { name: "asc" } } } } });
  if (!l) notFound();
  // [MÜŞTERİ REVİZE 2026-12-17] tedarikçi (alış) listesinde karşılaştırma için kart alış fiyatı gösterilir
  const buy = !!l.supplierId;
  const supplier = buy ? await db.customer.findUnique({ where: { id: l.supplierId! }, select: { id: true, name: true } }) : null;
  const cardPrice = (p: { salePrice: unknown; purchasePrice: unknown; purchaseCurrency: string; pricesIncludeVat: boolean }) =>
    buy ? (p.purchasePrice != null ? `${money(n(p.purchasePrice as never))}${p.purchaseCurrency !== "TRY" ? ` (${p.purchaseCurrency})` : ""}` : "—")
      : p.salePrice != null ? `${money(n(p.salePrice as never))} (KDV ${p.pricesIncludeVat ? "dahil" : "hariç"})` : "—";
  const term = sp.q?.trim() ?? "";
  const [found, cats] = await Promise.all([
    term.length >= 2 ? db.product.findMany({ where: { deletedAt: null, OR: [{ name: { contains: term } }, { code: { contains: term } }, { barcode: term }] }, select: { id: true, name: true, code: true, salePrice: true, purchasePrice: true, purchaseCurrency: true, pricesIncludeVat: true }, take: 15, orderBy: { name: "asc" } }) : [],
    db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const have = new Map(l.lines.map((x) => [x.productId, x]));
  const cur = l.currency;
  return (
    <>
      <PageHead title={`${buy ? "Tedarikçi fiyat listesi" : "Fiyat listesi"}: ${l.name}`} sub={<>{supplier ? <><Link href={`/musteriler/${supplier.id}`}>{supplier.name}</Link> · </> : null}{l.lines.length} ürün · {cur === "TRY" ? "TL" : cur} · KDV {l.pricesIncludeVat ? "dahil" : "hariç"}</>}>
        <a className="btn" href={`/urunler/fiyat-listeleri/${l.id}/excel`}>Excel&apos;e aktar</a>
        <a className="btn" href={`/urunler/fiyat-listeleri/${l.id}/pdf`} target="_blank" rel="noreferrer">PDF</a>
        <Link className="btn" href={buy ? "/urunler/fiyat-listeleri?tur=tedarikci" : "/urunler/fiyat-listeleri"}>Listeler</Link>
      </PageHead>
      <Card title="Ürün ekle">
        <form className="inline filters">
          <input name="q" defaultValue={term} placeholder="Ürün adı, kodu ya da barkod" style={{ minWidth: 260 }} />
          <button>Ara</button>
        </form>
        {term.length >= 2 && !found.length ? <Empty>Uyan ürün yok.</Empty> : null}
        {found.length ? (
          <Table head={["Ürün", buy ? "Kart alış fiyatı" : "Kart fiyatı", "Liste fiyatı", "İskonto %", ""]}>
            {found.map((p) => {
              const x = have.get(p.id);
              return (
                <tr key={p.id}>
                  <td>{p.name}{p.code ? <div className="small muted">{p.code}</div> : null}</td>
                  <td>{cardPrice(p)}</td>
                  {/* [MÜŞTERİ 2026-12-18] fiyat ve iskonto kutuları kendi başlıklarının altında; form satır sonunda, kutular form= ile bağlı */}
                  <td><span className="inline"><NumInput kind="price" form={`ekle-${p.id}`} name="price" min="0" required defaultValue={x ? String(n(x.price)) : ""} placeholder="Fiyat" style={{ width: 110 }} /><span className="small muted">{cur === "TRY" ? "TL" : cur}</span></span></td>
                  <td><NumInput kind="pct" form={`ekle-${p.id}`} name="discountPct" min="0" max="100" defaultValue={x && n(x.discountPct) ? String(n(x.discountPct)) : ""} placeholder="İsk. %" style={{ width: 80 }} /></td>
                  <td className="c">
                    <KeepForm id={`ekle-${p.id}`} action={setPriceListLine}>
                      <input type="hidden" name="priceListId" value={l.id} /><input type="hidden" name="productId" value={p.id} />
                      <button className="sm">{x ? "Güncelle" : "Ekle"}</button>
                    </KeepForm>
                  </td>
                </tr>
              );
            })}
          </Table>
        ) : null}
      </Card>
      <Card title="Listedeki ürünler">
        {!l.lines.length ? <Empty>Listede ürün yok.</Empty> : (
          <Table head={["Ürün", buy ? "Kart alış fiyatı" : "Kart fiyatı (TL)", "Liste fiyatı", "İskonto %", ""]}>
            {l.lines.map((x) => (
              <tr key={x.id}>
                <td>{x.product.name}{x.product.code ? <div className="small muted">{x.product.code}</div> : null}</td>
                <td>{buy ? cardPrice(x.product) : x.product.salePrice != null ? money(n(x.product.salePrice)) : "—"}</td>
                <td><span className="inline"><NumInput kind="price" form={`satir-${x.id}`} name="price" min="0" required defaultValue={String(n(x.price))} placeholder="Fiyat" style={{ width: 110 }} /><span className="small muted">{cur === "TRY" ? "TL" : cur}</span></span></td>
                <td><NumInput kind="pct" form={`satir-${x.id}`} name="discountPct" min="0" max="100" defaultValue={n(x.discountPct) ? String(n(x.discountPct)) : ""} placeholder="İsk. %" style={{ width: 80 }} /></td>
                <td className="c">
                  <span className="inline" style={{ justifyContent: "center" }}>
                    <KeepForm id={`satir-${x.id}`} action={setPriceListLine}>
                      <input type="hidden" name="priceListId" value={l.id} /><input type="hidden" name="productId" value={x.productId} />
                      <button className="sm">Kaydet</button>
                    </KeepForm>
                    <KeepForm action={removePriceListLine}><input type="hidden" name="id" value={x.id} /><Submit className="sm">Çıkar</Submit></KeepForm>
                  </span>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      {cur === "TRY" ? (
        <Card title={buy ? "Kart alış fiyatından toplu doldur" : "Kart fiyatından toplu doldur"}>
          <KeepForm action={fillPriceList} className="inline">
            <input type="hidden" name="priceListId" value={l.id} />
            <select name="categoryId"><option value="">Tüm ürünler</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            <label className="inline small">Değişim %<NumInput kind="money" name="change" defaultValue="0" style={{ width: 90 }} /></label>
            <label className="inline small"><input type="checkbox" name="overwrite" /> Listede olanları da güncelle</label>
            <Submit confirm="Ürün kartı fiyatları bu yüzdeyle listeye yazılsın mı?">Doldur</Submit>
          </KeepForm>
          <p className="small muted">{buy ? "Ürün kartındaki TL alış fiyatı (KDV hariç) yazılır; tedarikçinin zammı için yüzde girin. Kart fiyatı listenin KDV durumuna çevrilir." : "Örn. bayi listesi için -15 yazın. Kart fiyatı listenin KDV durumuna çevrilir."}</p>
        </Card>
      ) : null}
      {buy ? <Attachments type="PriceList" id={l.id} user={me} title="Tedarikçinin gönderdiği liste (PDF, Excel, görsel)" /> : null}
      <Card title="Liste bilgileri"><PriceListForm l={l} /></Card>
      <Card title="Listeyi sil">
        <KeepForm action={deletePriceList}><input type="hidden" name="id" value={l.id} /><Submit className="danger" confirm="Liste ve içindeki fiyatlar silinsin mi?">Sil</Submit></KeepForm>
      </Card>
    </>
  );
}
