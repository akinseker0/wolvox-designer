import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card } from "@/components/ui";
import { CustomerPick } from "@/components/customer-pick";
import { n, isoDate } from "@/lib/format";
import { savePurchaseForm } from "@/app/actions/purchases";
import { PURCHASE_TYPES, isPurchaseType, type PLine } from "@/lib/purchase";
import { PurchaseForm, type PurchaseInit } from "../purchase-form";
import { FaturaNav } from "../../nav";
import { invoiceFormRefs } from "@/lib/invoiceRead";
import { fromWaybills } from "@/lib/waybill";
import { fromPurchaseOrder } from "@/lib/purchaseOrder";
import { ledgerCategories } from "@/lib/incomeExpense";
import { supplierPrices } from "@/lib/pricing";

export default async function YeniAlis({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("purchase.manage");
  const sp = await searchParams;
  const tur = isPurchaseType(sp.tur) ? sp.tur : "ALIS";
  const [products, warehouses, refs, cats] = await Promise.all([
    db.product.findMany({ where: { deletedAt: null }, select: { id: true, name: true, purchasePrice: true, vatRate: true, trackMode: true, unit2Id: true, unit2Factor: true }, orderBy: { name: "asc" } }),
    db.warehouse.findMany({ where: { isActive: true, vanOwnerId: null }, select: { id: true, name: true, projectId: true }, orderBy: [{ type: "asc" }, { name: "asc" }] }),
    invoiceFormRefs(["ALIS_FATURASI", "ALIS_IADE", "MASRAF_FATURASI"]),
    ledgerCategories("EXPENSE"),
  ]);
  // [MÜŞTERİ 12a.2] Gider kalemi önerileri: tanımlı gider kategorileri (Gelir / gider > Kategoriler)
  const categories = [...new Set([...cats.map((c) => c.name), "Kur farkı"])];
  const unitNames = new Map((await db.unit.findMany({ select: { id: true, name: true } })).map((u) => [u.id, u.name]));
  const prods = products.map((p) => ({ id: p.id, name: p.name, vatRate: p.vatRate, trackMode: p.trackMode, unit2: p.unit2Id ? unitNames.get(p.unit2Id) ?? null : null, unit2Factor: p.unit2Factor != null ? Number(p.unit2Factor) : null, price: Math.round(n(p.purchasePrice ?? 0) * 100) / 100 }));
  let init: PurchaseInit | null = null;
  let error: string | null = null;
  if (sp.id) {
    const d = await db.invoice.findUnique({ where: { id: sp.id } });
    if (d && d.status === "DRAFT" && d.docType && d.customerId)
      init = { id: d.id, docType: d.docType, customerId: sp.customerId ?? d.customerId, customerName: d.buyerName ?? "", supplierInvoiceNo: d.supplierInvoiceNo ?? "", issuedAt: d.issuedAt ? isoDate(d.issuedAt) : isoDate(new Date()), dueDate: d.dueDate ? isoDate(d.dueDate) : "", installmentCount: d.installmentCount, installmentMonths: d.installmentMonths, note: d.note ?? "", warehouseId: d.warehouseId, lines: (Array.isArray(d.lines) ? d.lines : []) as PLine[],
        currency: d.currency, fxRate: d.fxRate ? n(d.fxRate) : null, discountPct: d.discountPct ? n(d.discountPct) : null, discountAmount: d.discountAmount ? n(d.discountAmount) : null, projectId: d.projectId, costCenterId: d.costCenterId, counterId: d.counterId, expenseCategory: d.expenseCategory };
    else error = "Taslak bulunamadı ya da işlenmiş.";
    if (init && sp.customerId && sp.customerId !== d?.customerId) {
      const c = await db.customer.findFirst({ where: { id: sp.customerId, deletedAt: null }, select: { name: true } });
      if (c) init.customerName = c.name;
    }
  } else if (sp.irsaliye) {
    // [MÜŞTERİ 9] alış irsaliyesinden fatura: stok irsaliyede girdi, faturada tekrar girmez
    const r = await fromWaybills(sp.irsaliye.split(",").filter(Boolean).slice(0, 50));
    if ("error" in r) error = r.error ?? null;
    else if (r.type !== "ALIS" && r.type !== "ALIS_IADE") error = "Satış irsaliyeleri satış faturasına aktarılır.";
    else init = { docType: r.type, customerId: r.customer!.id, customerName: r.customer!.name, supplierInvoiceNo: "", issuedAt: isoDate(new Date()), dueDate: "", lines: r.lines as PLine[], warehouseId: r.warehouseId,
      currency: r.currency, fxRate: r.fxRate, note: `İrsaliye ${r.waybills.map((w) => [w.docNo, w.supplierDocNo].filter(Boolean).join(" / ")).join(", ")}` };
  } else if (sp.siparis) {
    // [MÜŞTERİ 11b.2] satın alma siparişinden alış faturası: gelmeyen kalan miktarlar
    const r = await fromPurchaseOrder(sp.siparis);
    if ("error" in r) error = r.error ?? null;
    else init = { docType: "ALIS", customerId: r.supplier.id, customerName: r.supplier.name, supplierInvoiceNo: "", issuedAt: isoDate(new Date()), dueDate: "", lines: r.lines as PLine[], warehouseId: r.order.warehouseId,
      note: `Satın alma siparişi ${r.order.docNo}`, projectId: r.order.projectId };
  } else if (sp.customerId) {
    const c = await db.customer.findFirst({ where: { id: sp.customerId, deletedAt: null }, select: { id: true, name: true } });
    // [MÜŞTERİ proje deposu] projeden açılınca proje ve deposu seçili gelir
    const proj = sp.proje ? await db.project.findFirst({ where: { id: sp.proje, status: "DEVAM" }, select: { id: true } }) : null;
    if (c) init = { docType: tur, customerId: c.id, customerName: c.name, supplierInvoiceNo: "", issuedAt: isoDate(new Date()), dueDate: "", note: "", lines: [], projectId: proj?.id ?? null, warehouseId: proj ? warehouses.find((w) => w.projectId === proj.id)?.id ?? null : null };
    else error = "Tedarikçi bulunamadı.";
  }
  // [MÜŞTERİ REVİZE 2026-12-17] tedarikçinin geçerli fiyat listesindeki ürünler o fiyat ve iskontoyla eklenir
  const sPrices = init && init.docType !== "MASRAF" ? await supplierPrices(init.customerId, refs.rates) : new Map();
  const formProds = sPrices.size ? prods.map((p) => { const x = sPrices.get(p.id); return x ? { ...p, price: Math.round(x.price * 100) / 100, disc: x.disc, src: x.src } : p; }) : prods;
  const pickPath = "/fatura/alis/yeni";
  const keep = { tur, id: sp.id, proje: sp.proje };
  return (
    <>
      <PageHead title={sp.id ? "Alış belgesini düzenle" : `Yeni ${PURCHASE_TYPES[tur].toLocaleLowerCase("tr-TR")}`} sub="Kaydet ile belge kaydedilir; stok ve cari hesap aynı anda işlenir.">
        <Link className="btn" href="/fatura/alis">Alış faturaları</Link>
      </PageHead>
      <FaturaNav active="/fatura/alis" />
      {error ? <div className="flash err">{error}</div> : null}
      {!init && !error ? (
        <Card title="Tedarikçi">
          <p className="small muted">Faturayı kesen tedarikçiyi ya da masrafın carisini arayın. Kayıtlı değilse önce <Link href="/musteriler/yeni">yeni cari</Link> açın (türü Tedarikçi).</p>
          <CustomerPick path={pickPath} q={sp.mq} keep={keep} />
        </Card>
      ) : null}
      {init && (sp.degistir || sp.mq) ? (
        <Card title="Cariyi değiştir"><CustomerPick path={pickPath} q={sp.mq} keep={keep} /></Card>
      ) : null}
      {init ? <PurchaseForm action={savePurchaseForm} init={init} products={formProds} warehouses={warehouses} refs={refs} categories={categories} changeHref={`${pickPath}?${new URLSearchParams(Object.entries({ ...keep, degistir: "1" }).filter(([, v]) => v) as [string, string][]).toString()}`} /> : null}
    </>
  );
}
