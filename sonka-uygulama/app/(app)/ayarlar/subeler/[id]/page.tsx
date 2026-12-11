import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead } from "@/components/ui";
import { BranchForm } from "../form";

export default async function SubeDuzenle({ params }: { params: Promise<{ id: string }> }) {
  await requirePerm("settings.general");
  const b = await db.branch.findUnique({ where: { id: (await params).id } });
  if (!b) notFound();
  return (<><PageHead title={b.name} sub="Şubeyi düzenle" /><BranchForm b={b} /></>);
}
