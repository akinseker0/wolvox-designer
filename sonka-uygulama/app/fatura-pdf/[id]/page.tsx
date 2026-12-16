import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { invoiceView } from "@/lib/invoiceView";
import { InvoicePrint } from "@/components/invoice-print";
import { PrintOnLoad } from "../../teklif-pdf/[id]/print";

// Faturanın yazdırılabilir görünümü (Ayarlar > Fatura tasarımı uygulanır). Resmi e-Fatura / e-Arşiv belgesi değildir
// (resmi belge entegratörden "Resmi PDF" ile indirilir).
export default async function FaturaPdf({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("invoice.view", "invoice.draft", "invoice.issue");
  const { id } = await params;
  const sp = await searchParams;
  const inv = await db.invoice.findUnique({ where: { id } });
  if (!inv) notFound();
  const v = await invoiceView(inv);
  return (
    <>
      {sp.yazdir ? <PrintOnLoad /> : null}
      <InvoicePrint v={v} />
    </>
  );
}
