import { notFound } from "next/navigation";
import { requirePerm, can, seesMoney } from "@/lib/auth";
import { DocReport } from "@/components/doc-report";
import { fisReport } from "@/lib/docReports";
import { woStaff } from "@/lib/wo";

export const dynamic = "force-dynamic";

/** [MÜŞTERİ 2026-12-25] Servis fişi raporu (belge raporları tek düzende, lib/docReports.ts). */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const u = await requirePerm("finance.reports", "invoice.view", "invoice.issue");
  if (!seesMoney(u)) notFound(); // teknisyen tutar gösteren rapor görmez
  const sp = await searchParams;
  const staff = can(u, "workorders.viewAll");
  const people = staff ? await woStaff() : [];
  const rep = await fisReport(sp, { staff });
  return <DocReport title="Servis fişi raporu" sub="Biten servislerin fişleri: bitiş tarihine göre, ürün ve işçilik ayrı. Satıra basınca servis açılır." path="/is-emirleri/fis-raporu" sp={sp} rep={rep} picks={[...(staff ? [{ name: "personel", label: "Bütün personel", options: people.map((p) => [p.id, p.name] as [string, string]) }] : []), { name: "fatura", label: "Faturalı ve faturasız", options: [["evet", "Faturalanmış"], ["hayir", "Faturalanmamış"]] }]} />;
}
