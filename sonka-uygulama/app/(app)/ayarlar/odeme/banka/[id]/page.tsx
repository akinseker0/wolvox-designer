import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead } from "@/components/ui";
import { BankForm } from "../../forms";

export default async function BankaDuzenle({ params }: { params: Promise<{ id: string }> }) {
  await requirePerm("settings.bankPos");
  const b = await db.bankAccount.findUnique({ where: { id: (await params).id } });
  if (!b) notFound();
  return (<><PageHead title={b.name} sub="Banka hesabını düzenle" /><BankForm b={b} /></>);
}
