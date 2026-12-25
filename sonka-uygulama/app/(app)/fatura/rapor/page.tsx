import { notFound } from "next/navigation";
import { requirePerm, can, seesMoney } from "@/lib/auth";
import { DocReport } from "@/components/doc-report";
import { invoiceReport } from "@/lib/docReports";
import { INVOICE_TYPE } from "@/lib/invoice";

export const dynamic = "force-dynamic";

/** [MÜŞTERİ 2026-12-25] Fatura raporu (belge raporları tek düzende, lib/docReports.ts). */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const u = await requirePerm("invoice.view", "invoice.issue", "finance.reports", "purchase.manage");
  if (!seesMoney(u)) notFound(); // teknisyen tutar gösteren rapor görmez
  const sp = await searchParams;
  const opt = { sales: can(u, "invoice.view", "invoice.issue", "finance.reports"), purchase: can(u, "purchase.manage", "finance.reports") };
  const rep = await invoiceReport(sp, opt);
  return <DocReport title="Fatura raporu" sub="Satış ve alış / masraf faturaları: matrah, KDV, toplam. Taslak ve iptal toplama girmez." path="/fatura/rapor" sp={sp} rep={rep} picks={[...(opt.sales && opt.purchase ? [{ name: "taraf", label: "Satış ve alış", options: [["satis", "Satış faturaları"], ["alis", "Alış / masraf faturaları"]] as [string, string][] }] : []), { name: "tip", label: "Bütün tipler", options: Object.entries(INVOICE_TYPE) }]} />;
}
