import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead } from "@/components/ui";
import { CustomerPick } from "@/components/customer-pick";
import { showPhone } from "@/lib/format";
import { saveQuote } from "@/app/actions/quotes";
import { pickItems, quoteDefaults } from "@/lib/quoteData";
import { QuoteForm } from "../quote-form";

export default async function YeniTeklif({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("quotes.manage");
  const sp = await searchParams;
  const [items, def, c] = await Promise.all([
    pickItems(), quoteDefaults(),
    sp.customerId ? db.customer.findFirst({ where: { id: sp.customerId, deletedAt: null } }) : null,
  ]);
  return (
    <>
      <PageHead title="Teklif oluştur" sub="Müşteri seçin, kayıtlı ürün ya da özel satır ekleyin, fiyatı değiştirin; kaydedince logolu PDF hazırlanır.">
        <Link className="btn" href="/teklifler">Tekliflere dön</Link>
      </PageHead>
      <QuoteForm
        action={saveQuote} items={items}
        customer={c ? { id: c.id, name: c.name, info: [c.customerNo ? `No ${c.customerNo}` : "", showPhone(c.phone)].filter(Boolean).join(" · ") } : null}
        picker={c ? <Link className="btn sm" href="/teklifler/yeni">Müşteriyi değiştir</Link> : <CustomerPick path="/teklifler/yeni" q={sp.mq} />}
        init={{ subject: "", validUntil: def.validUntil, incl: true, status: "DRAFT", notes: def.notes, generalDiscount: 0, manual: null, lines: [] }}
      />
    </>
  );
}
