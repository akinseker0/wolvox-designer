import { requirePerm } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import { CustomerForm } from "../form";
import { createCustomer } from "@/app/actions/customers";

export default async function YeniMusteri({ searchParams }: { searchParams: Promise<{ back?: string; phone?: string }> }) {
  await requirePerm("customers.edit");
  const sp = await searchParams;
  return (
    <>
      <PageHead title="Yeni müşteri" sub="Aynı telefon başka müşteride kayıtlıysa uyarı verilir." />
      <CustomerForm action={createCustomer} back={sp.back} phone={sp.phone?.replace(/\D/g, "")} />
    </>
  );
}
