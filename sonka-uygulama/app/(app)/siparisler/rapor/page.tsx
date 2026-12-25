import { notFound } from "next/navigation";
import { requirePerm, can, seesMoney } from "@/lib/auth";
import { DocReport } from "@/components/doc-report";
import { orderReport } from "@/lib/docReports";
import { ORDER_STATUS } from "@/lib/order";

export const dynamic = "force-dynamic";

/** [MÜŞTERİ 2026-12-25] Sipariş raporu (belge raporları tek düzende, lib/docReports.ts). */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const u = await requirePerm("orders.manage", "purchase.manage");
  if (!seesMoney(u)) notFound(); // teknisyen tutar gösteren rapor görmez
  const sp = await searchParams;
  const opt = { sales: can(u, "orders.manage"), purchase: can(u, "purchase.manage") };
  const rep = await orderReport(sp, opt);
  return <DocReport title="Sipariş raporu" sub="Satış ve satın alma siparişleri, ayrı toplamlı. İptal edilenler toplama girmez." path="/siparisler/rapor" sp={sp} rep={rep} picks={[...(opt.sales && opt.purchase ? [{ name: "taraf", label: "Satış ve satın alma", options: [["satis", "Satış siparişleri"], ["alis", "Satın alma siparişleri"]] as [string, string][] }] : []), { name: "durum", label: "Bütün durumlar", options: Object.entries(ORDER_STATUS) }]} />;
}
