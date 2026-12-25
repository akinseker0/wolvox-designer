import { notFound } from "next/navigation";
import { requirePerm, can, seesMoney } from "@/lib/auth";
import { DocReport } from "@/components/doc-report";
import { quoteReport } from "@/lib/docReports";
import { QUOTE_STATUS } from "@/lib/quoteCalc";

export const dynamic = "force-dynamic";

/** [MÜŞTERİ 2026-12-25] Teklif raporu (belge raporları tek düzende, lib/docReports.ts). */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const u = await requirePerm("quotes.manage");
  if (!seesMoney(u)) notFound(); // teknisyen tutar gösteren rapor görmez
  const sp = await searchParams;
  const rep = await quoteReport(sp);
  return <DocReport title="Teklif raporu" sub="Teklifler duruma göre toplamlı. Revizyonu yapılan teklifin yalnız son hali sayılır." path="/teklifler/rapor" sp={sp} rep={rep} picks={[{ name: "durum", label: "Bütün durumlar", options: Object.entries(QUOTE_STATUS) }]} />;
}
