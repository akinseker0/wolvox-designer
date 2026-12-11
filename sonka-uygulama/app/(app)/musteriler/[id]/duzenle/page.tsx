import { notFound } from "next/navigation";
import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead } from "@/components/ui";
import { CustomerForm } from "../../form";
import { updateCustomer } from "@/app/actions/customers";
import { formDraft } from "@/lib/action";

export default async function MusteriDuzenle({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ hata?: string }> }) {
  await requirePerm("customers.edit");
  const { id } = await params;
  const sp = await searchParams;
  const c = await db.customer.findUnique({ where: { id }, include: { addresses: { where: { deletedAt: null } } } });
  if (!c) notFound();
  return (
    <>
      <PageHead title={`${c.name} — düzenle`}><Link className="btn" href={`/musteriler/${c.id}`}>Müşteri kartı</Link></PageHead>
      <CustomerForm action={updateCustomer} c={c} draft={sp.hata ? await formDraft() : undefined} />
    </>
  );
}
