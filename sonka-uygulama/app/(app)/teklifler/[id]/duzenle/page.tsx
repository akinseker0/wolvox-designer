import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead } from "@/components/ui";
import { CustomerPick } from "@/components/customer-pick";
import { n, isoDate, showPhone } from "@/lib/format";
import { saveQuote } from "@/app/actions/quotes";
import { pickItems, quoteInclude, toLines, type Manual } from "@/lib/quoteData";
import { QuoteForm } from "../../quote-form";

export default async function TeklifDuzenle({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("quotes.manage");
  const { id } = await params;
  const sp = await searchParams;
  const q = await db.quote.findUnique({ where: { id }, include: quoteInclude });
  if (!q) notFound();
  const custId = sp.customerId ?? (sp.elle ? undefined : q.customerId ?? undefined);
  const c = custId ? await db.customer.findFirst({ where: { id: custId, deletedAt: null } }) : null;
  const path = `/teklifler/${id}/duzenle`;
  return (
    <>
      <PageHead title={`Teklif #${q.quoteNo} düzenle`}><Link className="btn" href={`/teklifler/${id}`}>Teklife dön</Link></PageHead>
      <QuoteForm
        action={saveQuote} items={await pickItems()}
        customer={c ? { id: c.id, name: c.name, info: [c.customerNo ? `No ${c.customerNo}` : "", showPhone(c.phone)].filter(Boolean).join(" · ") } : null}
        picker={c ? <Link className="btn sm" href={`${path}?elle=1`}>Müşteriyi değiştir</Link> : <CustomerPick path={path} q={sp.mq} keep={{ elle: "1" }} />}
        init={{ id: q.id, subject: q.subject ?? "", validUntil: q.validUntil ? isoDate(q.validUntil) : "", incl: q.pricesIncludeVat, status: q.status, notes: q.notes ?? "", generalDiscount: n(q.generalDiscount), manual: (q.manualCustomer as Manual | null) ?? null,
          lines: toLines(q).map((l, i) => ({ ...l, label: l.productId ? q.lines[i].name : "Özel satır" })) }}
      />
    </>
  );
}
