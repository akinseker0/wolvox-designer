import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { einvState, PROVIDER_TO } from "@/lib/einvoice/manager";
import { db } from "@/lib/db";
import { PageHead, Card } from "@/components/ui";
import { CustomerPick } from "@/components/customer-pick";
import { n, isoDate } from "@/lib/format";
import { INVOICE_MAX_BACK_DAYS, turkcell, fromSources, fromOrder, fromOrderReturn, buyerOf, asLines } from "@/lib/invoice";
import { fromWaybills } from "@/lib/waybill";
import { saveInvoiceDraft } from "@/app/actions/invoices";
import { InvoiceForm, type InvoiceInit, type ExportInit } from "../invoice-form";
import { invoiceFormRefs } from "@/lib/invoiceRead";
import { asSaleInfo } from "@/lib/saleInfo";
import { companyInfo } from "@/lib/quoteData";
import { priceFor, convertPrice } from "@/lib/pricing";
import { TaxOfficeList } from "@/components/tax-offices";
import { FaturaNav, TurkcellWarn } from "../nav";
import { fromProject } from "@/lib/projectInvoice";
import { jl, jsonHas } from "@/lib/jsonList";
import { redirect } from "next/navigation";

const list = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []).flatMap((x) => x.split(",")).filter(Boolean);

export default async function YeniFatura({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const me = await requirePerm("invoice.draft", "invoice.issue");
  const sp = await searchParams;
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : (sp[k] as string | undefined));
  const est = can(me, "invoice.issue") ? await einvState() : null;
  // Kesme yetkisi varsa formda "Faturayı kes" de çıkar (taslak isteğe bağlı)
  const issueNote = est?.active ? (est.mode === "AKTIF" ? `Faturayı kes: kaydedilir, alıcının mükellefiyeti ${PROVIDER_TO[est.provider]} sorulur (e-Fatura ya da e-Arşiv) ve gönderilir. Ortam: ${est.env === "LIVE" ? "CANLI (resmi fatura)" : "test ortamı (resmi değil)"}.` : "Faturayı kes: kaydedilir ve hemen kesilir. Deneme kesimi: entegratöre gitmez, resmi değildir; cari ve stok kaydı yapılır.") : null;
  const [tc, products, warehouses, refs] = await Promise.all([
    turkcell(),
    db.product.findMany({ where: { deletedAt: null }, select: { id: true, name: true, salePrice: true, vatRate: true, pricesIncludeVat: true, vatExemptionCode: true, withholdingCode: true, trackMode: true, unit2Id: true, unit2Factor: true }, orderBy: { name: "asc" } }),
    db.warehouse.findMany({ where: { isActive: true, type: { not: "PROJE" } }, select: { id: true, name: true }, orderBy: [{ type: "asc" }, { name: "asc" }] }), // [DENETİM] merkez depo önce: varsayılan o
    invoiceFormRefs(["SATIS_FATURASI", "SATIS_IADE"]).then(async (r) => ({ ...r, website: (await companyInfo()).website })),
  ]);
  const unitNames = new Map((await db.unit.findMany({ select: { id: true, name: true } })).map((u) => [u.id, u.name]));
  const prods = products.map((p) => { const s = n(p.salePrice ?? 0); return { id: p.id, name: p.name, vatRate: p.vatRate, exemptionCode: p.vatExemptionCode, withholdingCode: p.withholdingCode, trackMode: p.trackMode, unit2: p.unit2Id ? unitNames.get(p.unit2Id) ?? null : null, unit2Factor: p.unit2Factor != null ? Number(p.unit2Factor) : null, price: Math.round((p.pricesIncludeVat ? s / (1 + p.vatRate / 100) : s) * 100) / 100 }; });
  let init: InvoiceInit | null = null;
  let error: string | null = null;
  const draftId = one("id");
  if (draftId) {
    const d = await db.invoice.findUnique({ where: { id: draftId } });
    if (d && d.status === "DRAFT") init = { id: d.id, customerId: d.customerId, buyerName: d.buyerName ?? "", buyerTaxNo: d.buyerTaxNo ?? "", buyerTaxOffice: d.buyerTaxOffice ?? "", buyerAddress: d.buyerAddress ?? "", type: d.type, warehouseId: d.warehouseId, workOrderIds: jl(d.workOrderIds), lines: asLines(d.lines), refInvoiceId: d.refInvoiceId, refInvoiceNo: d.refInvoiceNo, refInvoiceDate: d.refInvoiceDate ? isoDate(d.refInvoiceDate) : null, dueDate: d.dueDate ? isoDate(d.dueDate) : null, installmentCount: d.installmentCount, installmentMonths: d.installmentMonths, note: d.note,
      currency: d.currency, fxRate: d.fxRate ? n(d.fxRate) : null, discountPct: d.discountPct ? n(d.discountPct) : null, discountAmount: d.discountAmount ? n(d.discountAmount) : null, projectId: d.projectId, costCenterId: d.costCenterId, counterId: d.counterId, exportInfo: (d.exportInfo as ExportInit | null) ?? null, saleInfo: asSaleInfo(d.saleInfo),
      external: d.einvProvider === "HARICI" ? { no: d.invoiceNo ?? "", date: d.issuedAt ? isoDate(d.issuedAt) : "" } : null, date: d.issuedAt ? isoDate(d.issuedAt) : null };
    else error = "Taslak bulunamadı ya da kesilmiş.";
  } else if (one("iade")) {
    const o = await db.invoice.findUnique({ where: { id: one("iade") } });
    if (!o || o.status !== "SENT" || o.type === "IADE") error = "İade edilecek fatura kesilmiş bir satış faturası olmalı.";
    else init = { customerId: o.customerId, buyerName: o.buyerName ?? "", buyerTaxNo: o.buyerTaxNo ?? "", buyerTaxOffice: o.buyerTaxOffice ?? "", buyerAddress: o.buyerAddress ?? "", type: "IADE", warehouseId: o.warehouseId, workOrderIds: [], lines: asLines(o.lines).map((l) => (l.source ?? "").startsWith("SO:") ? { ...l, source: `SOR:${l.source!.slice(3)}` } : (l.source ?? "").startsWith("WB:") ? { ...l, source: null } : l) /* [DENETİM] irsaliyeden kesilen faturanın iadesi: mal seçili depoya girer */, currency: o.currency, fxRate: o.fxRate ? n(o.fxRate) : null, discountPct: o.discountPct ? n(o.discountPct) : null, discountAmount: o.discountAmount ? n(o.discountAmount) : null, refInvoiceId: o.id, refInvoiceNo: o.invoiceNo, refInvoiceDate: o.issuedAt ? isoDate(o.issuedAt) : null };
  } else if (one("irsaliye")) {
    // [MÜŞTERİ 9] irsaliyeden fatura: satırlar faturalanmamış irsaliye miktarı, stok tekrar düşmez
    const r = await fromWaybills(one("irsaliye")!.split(",").filter(Boolean).slice(0, 50));
    if ("error" in r) error = r.error ?? null;
    else if (r.type !== "SATIS" && r.type !== "SATIS_IADE") error = "Alış irsaliyeleri alış faturasına aktarılır.";
    else init = { customerId: r.customer!.id, ...buyerOf(r.customer!), type: r.type === "SATIS_IADE" ? "IADE" : "SATIS", workOrderIds: [], lines: r.lines, warehouseId: r.warehouseId,
      currency: r.currency, fxRate: r.fxRate, note: `İrsaliye ${r.waybills.map((w) => w.docNo).join(", ")}` };
  } else if (one("siparisIade")) {
    // [MÜŞTERİ 8c.9] siparişten iade: faturalanmış, henüz iade edilmemiş miktar; stok iade faturasıyla depoya girer
    const r = await fromOrderReturn(one("siparisIade")!);
    if ("error" in r) error = r.error ?? null;
    else {
      const ref = r.refs[0];
      init = { customerId: r.customer.id, ...buyerOf(r.customer), type: "IADE", workOrderIds: [], lines: r.lines, warehouseId: r.order.warehouseId,
        currency: r.order.currency, fxRate: r.order.fxRate ? n(r.order.fxRate) : null, note: `Sipariş ${r.order.docNo} iadesi`,
        refInvoiceId: r.refs.length === 1 ? ref.id : null, refInvoiceNo: ref ? ref.invoiceNo ?? ref.docNo : null, refInvoiceDate: ref?.issuedAt ? isoDate(ref.issuedAt) : null };
    }
  } else if (one("siparis")) {
    const r = await fromOrder(one("siparis")!);
    if ("error" in r) error = r.error ?? null;
    else init = { customerId: r.customer.id, ...buyerOf(r.customer), type: "SATIS", workOrderIds: [], lines: r.lines, warehouseId: r.order.warehouseId,
      currency: r.order.currency, fxRate: r.order.fxRate ? n(r.order.fxRate) : null, discountAmount: r.discountAmount, note: `Sipariş ${r.order.docNo}` };
  } else if (one("proje")) {
    // [MÜŞTERİ 11b.12] projeden fatura: faturalanmamış satılan ürün ya da onaylı hakediş; borç projeden yazıldığı için cariye tekrar yazılmaz
    const r = await fromProject(one("proje")!, one("hakedis"));
    if ("error" in r) error = r.error ?? null;
    else init = { customerId: r.customer.id, ...buyerOf(r.customer), type: "SATIS", workOrderIds: [], lines: r.lines, projectId: r.project.id, note: r.note };
  } else if (list(sp.is).length || list(sp.satis).length) {
    // [MÜŞTERİ 2026-12-28] tek servisin açık taslağı varsa yeni taslak açılmaz, o taslak açılır
    const dr = list(sp.is).length ? await db.invoice.findFirst({ where: { status: "DRAFT", docType: null, OR: list(sp.is).map((id) => ({ workOrderIds: jsonHas(id) })) }, select: { id: true } }) : null;
    if (dr && list(sp.is).length === 1 && !list(sp.satis).length) redirect(`/fatura/${dr.id}`);
    const r = dr ? { error: "Seçilen servislerden birinin açık fatura taslağı var; önce o taslağı açın ya da silin (Fatura > Taslaklar)" } : await fromSources(list(sp.is), list(sp.satis));
    if ("error" in r) error = r.error ?? null;
    else init = { customerId: r.customer?.id ?? null, ...buyerOf(r.customer), type: "SATIS", workOrderIds: r.wos.map((w) => w.id), lines: r.lines };
  } else if (one("customerId")) {
    const c = await db.customer.findFirst({ where: { id: one("customerId"), deletedAt: null }, include: { addresses: { where: { isPrimary: true }, take: 1 } } });
    if (c) init = { customerId: c.id, ...buyerOf(c), type: "SATIS", workOrderIds: [], lines: [] };
  }
  // [MÜŞTERİ 8a] müşteri belliyse ürün fiyatı fiyat listesinden (TL, KDV hariç, iskonto düşülmüş)
  if (init?.customerId && init.type !== "IADE") {
    const pr = await priceFor(init.customerId, prods.map((p) => p.id));
    for (const p of prods) {
      const x = pr.get(p.id);
      if (!x || x.source === "Ürün kartı" && !x.discountPct) continue;
      const v = convertPrice(x, p.vatRate, { currency: "TRY", incl: false }, refs.rates);
      if (v != null) p.price = Math.round(v * (1 - x.discountPct / 100) * 100) / 100;
    }
  }
  return (
    <>
      <PageHead title={draftId ? "Taslak faturayı düzenle" : one("iade") || one("siparisIade") ? "Yeni iade faturası" : "Satış faturası"} sub="Alıcı GİB e-Fatura listesindeyse e-Fatura, değilse e-Arşiv kesilir. Kesilince elle eklenen satırlar müşterinin cari hesabına borç yazar; servis, satış ve projeden gelen satırların borcu kendi kayıtlarından gelir." />
      <FaturaNav active="/fatura/yeni" />
      <TurkcellWarn tc={tc} />
      {error ? <div className="flash err">{error}</div> : null}
      {!init && !error ? (
        <Card title="Alıcı">
          <p className="small muted">Kayıtlı müşteri arayın ya da alıcıyı elle yazın.</p>
          <CustomerPick path="/fatura/yeni" q={one("mq")} />
          <p style={{ marginTop: 10 }}><Link className="btn sm" href="/fatura/yeni?elle=1">Alıcıyı elle yaz</Link></p>
        </Card>
      ) : null}
      {init || one("elle") ? (
        <><InvoiceForm action={saveInvoiceDraft} init={init ?? { buyerName: "", buyerTaxNo: "", buyerTaxOffice: "", buyerAddress: "", type: "SATIS", workOrderIds: [], lines: [] }} products={prods} warehouses={warehouses} refs={refs} issue={issueNote} canIssue={can(me, "invoice.issue")} maxBackDays={est?.active && est.mode === "AKTIF" ? INVOICE_MAX_BACK_DAYS : null} />
        <TaxOfficeList /></>
      ) : null}
    </>
  );
}
