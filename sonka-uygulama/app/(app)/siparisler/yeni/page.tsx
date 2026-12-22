import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card } from "@/components/ui";
import { CustomerPick } from "@/components/customer-pick";
import { isoDate } from "@/lib/format";
import { saveOrder } from "@/app/actions/orders";
import { pickItems, docFormRefs, quoteDefaults, quoteInclude, quoteToInit } from "@/lib/quoteData";
import { orderFormRefs, custInfo } from "@/lib/orderData";
import { QuoteForm, type DocInit } from "../../teklifler/quote-form";
import { projectChoices } from "@/lib/project";

export default async function YeniSiparis({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("orders.manage");
  const sp = await searchParams;
  const q = sp.teklif ? await db.quote.findUnique({ where: { id: sp.teklif }, include: quoteInclude }) : null;
  const err = q && (q.status !== "ACCEPTED" || !q.customerId) ? "Yalnız kabul edilen ve kayıtlı müşteriye ait teklif siparişe dönüşür." : sp.teklif && !q ? "Teklif bulunamadı." : null;
  const src = err ? null : q;
  const custId = src?.customerId ?? (sp.elle ? undefined : sp.customerId);
  const c = custId ? await db.customer.findFirst({ where: { id: custId, deletedAt: null } }) : null;
  const [items, refs, def, ofr, projects] = await Promise.all([pickItems(c?.id), docFormRefs(), quoteDefaults(), orderFormRefs(c?.id ?? null), projectChoices(c?.id, sp.proje ?? src?.projectId)]);
  const today = isoDate(new Date());
  const init: DocInit = src
    ? { ...quoteToInit(src, true), id: undefined, quoteId: src.id, date: today, deliveryDate: "", warehouseId: null, shipAddress: "" }
    : { subject: "", validUntil: "", incl: true, status: "", notes: "", generalDiscount: 0, manual: null, lines: [], currency: "TRY", fxRate: null,
      paymentTerms: def.paymentTerms, deliveryTerms: def.deliveryTerms, warrantyTerms: "", showImages: false, date: today, deliveryDate: "", warehouseId: null, shipAddress: "" };
  return (
    <>
      <PageHead title={src ? `Teklif #${src.quoteNo} → sipariş` : "Yeni satış siparişi"} sub="Kaydedince ürünler seçilen depoda müşteriye ayrılır. Sipariş, fatura ve üretime parça parça aktarılabilir.">
        <Link className="btn" href="/siparisler">Satış siparişleri</Link>
      </PageHead>
      {err ? <div className="flash err">{err}</div> : null}
      {!c ? (
        <Card title="Müşteri">
          <CustomerPick path="/siparisler/yeni" q={sp.mq} />
        </Card>
      ) : (
        <QuoteForm
          key={c.id + (src?.id ?? "")} mode="order"
          action={saveOrder} items={items} vatRates={refs.vatRates} rates={refs.rates} warehouses={ofr.warehouses} addresses={ofr.addresses}
          customer={{ id: c.id, name: c.name, info: custInfo(c) }}
          picker={src ? null : <Link className="btn sm" href="/siparisler/yeni?elle=1">Müşteriyi değiştir</Link>}
          init={{ ...init, projectId: sp.proje ?? src?.projectId ?? null }} projects={projects}
        />
      )}
    </>
  );
}
