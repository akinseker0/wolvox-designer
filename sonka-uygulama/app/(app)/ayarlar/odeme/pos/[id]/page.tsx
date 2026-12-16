import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead } from "@/components/ui";
import { PosForm, PosRates } from "../../forms";

export default async function PosDuzenle({ params }: { params: Promise<{ id: string }> }) {
  await requirePerm("settings.bankPos");
  const p = await db.posDevice.findUnique({ where: { id: (await params).id }, include: { rates: true } });
  if (!p) notFound();
  return (<><PageHead title={p.name} sub="POS cihazını düzenle" /><PosForm p={p} /><PosRates p={p} /></>);
}
