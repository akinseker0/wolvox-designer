import { notFound } from "next/navigation";
import { requirePerm, can, seesMoney } from "@/lib/auth";
import { DocReport } from "@/components/doc-report";
import { waybillReport } from "@/lib/docReports";
import { WAYBILL_TYPE } from "@/lib/waybill-core";

export const dynamic = "force-dynamic";

/** [MÜŞTERİ 2026-12-25] İrsaliye raporu (belge raporları tek düzende, lib/docReports.ts). */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const u = await requirePerm("waybills.manage");
  if (!seesMoney(u)) notFound(); // teknisyen tutar gösteren rapor görmez
  const sp = await searchParams;
  const rep = await waybillReport(sp);
  return <DocReport title="İrsaliye raporu" sub="İrsaliyeler: tür, cari, faturalanma durumu ve faturası." path="/irsaliye/rapor" sp={sp} rep={rep} picks={[{ name: "tur", label: "Bütün türler", options: Object.entries(WAYBILL_TYPE) }, { name: "fatura", label: "Faturalı ve faturasız", options: [["evet", "Faturalanmış"], ["hayir", "Faturalanmamış"]] }]} />;
}
