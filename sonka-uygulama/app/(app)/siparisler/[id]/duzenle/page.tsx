import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead } from "@/components/ui";
import { CustomerPick } from "@/components/customer-pick";
import { saveOrder } from "@/app/actions/orders";
import { pickItems, docFormRefs } from "@/lib/quoteData";
import { orderInclude, orderToInit, orderFormRefs, custInfo } from "@/lib/orderData";
import { doneQty } from "@/lib/order";
import { n } from "@/lib/format";
import { QuoteForm } from "../../../teklifler/quote-form";
import { projectChoices } from "@/lib/project";

export default async function SiparisDuzenle({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("orders.manage");
  const { id } = await params;
  const sp = await searchParams;
  const o = await db.salesOrder.findUnique({ where: { id }, include: orderInclude });
  if (!o) notFound();
  if (o.cancelledAt || o.lines.some((l) => doneQty(l) > 0 || n(l.cancelledQty) > 0)) redirect(`/siparisler/${id}`);
  const custId = sp.customerId ?? (sp.elle ? undefined : o.customerId);
  const c = custId ? await db.customer.findFirst({ where: { id: custId, deletedAt: null } }) : null;
  const path = `/siparisler/${id}/duzenle`;
  const [items, refs, ofr, projects] = await Promise.all([pickItems(c?.id), docFormRefs(), orderFormRefs(c?.id ?? null), projectChoices(c?.id, o.projectId)]);
  return (
    <>
      <PageHead title={`Sipariş ${o.docNo} düzenle`}><Link className="btn" href={`/siparisler/${id}`}>Siparişe dön</Link></PageHead>
      {!c ? <CustomerPick path={path} q={sp.mq} keep={{ elle: "1" }} /> : (
        <QuoteForm
          key={c.id} mode="order" action={saveOrder} items={items} vatRates={refs.vatRates} rates={refs.rates} warehouses={ofr.warehouses} addresses={ofr.addresses}
          customer={{ id: c.id, name: c.name, info: custInfo(c) }}
          picker={o.quoteId ? null : <Link className="btn sm" href={`${path}?elle=1`}>Müşteriyi değiştir</Link>}
          init={orderToInit(o)} projects={projects}
        />
      )}
    </>
  );
}
