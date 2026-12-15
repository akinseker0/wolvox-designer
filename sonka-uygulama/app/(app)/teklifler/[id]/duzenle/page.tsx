import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead } from "@/components/ui";
import { CustomerPick } from "@/components/customer-pick";
import { showPhone } from "@/lib/format";
import { saveQuote } from "@/app/actions/quotes";
import { pickItems, quoteInclude, quoteToInit, docFormRefs, quoteNoText } from "@/lib/quoteData";
import { QuoteForm } from "../../quote-form";
import { projectChoices } from "@/lib/project";

export default async function TeklifDuzenle({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("quotes.manage");
  const { id } = await params;
  const sp = await searchParams;
  const q = await db.quote.findUnique({ where: { id }, include: quoteInclude });
  if (!q) notFound();
  if (q.supersededAt) redirect(`/teklifler/${id}`);
  const custId = sp.customerId ?? (sp.elle ? undefined : q.customerId ?? undefined);
  const c = custId ? await db.customer.findFirst({ where: { id: custId, deletedAt: null } }) : null;
  const path = `/teklifler/${id}/duzenle`;
  const [items, refs, projects] = await Promise.all([pickItems(c?.id), docFormRefs(), projectChoices(c?.id, q.projectId)]);
  return (
    <>
      <PageHead title={`Teklif #${quoteNoText(q)} düzenle`}><Link className="btn" href={`/teklifler/${id}`}>Teklife dön</Link></PageHead>
      <QuoteForm
        action={saveQuote} items={items} vatRates={refs.vatRates} rates={refs.rates}
        customer={c ? { id: c.id, name: c.name, info: [c.customerNo ? `No ${c.customerNo}` : "", showPhone(c.phone)].filter(Boolean).join(" · ") } : null}
        picker={c ? <Link className="btn sm" href={`${path}?elle=1`}>Müşteriyi değiştir</Link> : <CustomerPick path={path} q={sp.mq} keep={{ elle: "1" }} />}
        init={quoteToInit(q)} projects={projects}
      />
    </>
  );
}
