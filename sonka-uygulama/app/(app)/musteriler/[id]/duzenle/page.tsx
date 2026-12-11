import { notFound } from "next/navigation";
import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead } from "@/components/ui";
import { CustomerForm } from "../../form";
import { updateCustomer } from "@/app/actions/customers";

export default async function MusteriDuzenle({ params }: { params: Promise<{ id: string }> }) {
  await requirePerm("customers.edit");
  const { id } = await params;
  const c = await db.customer.findUnique({ where: { id }, include: { addresses: { where: { deletedAt: null } } } });
  if (!c) notFound();
  return (
    <>
      <PageHead title={`${c.name} — düzenle`}><Link className="btn" href={`/musteriler/${c.id}`}>Müşteri kartı</Link></PageHead>
      <CustomerForm action={updateCustomer} c={c} />
    </>
  );
}
