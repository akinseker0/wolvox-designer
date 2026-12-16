import Link from "next/link";
import { can, requirePerm } from "@/lib/auth";
import { PageHead, Card } from "@/components/ui";
import { EmployeeForm } from "../form";
import { employeeFormRefs } from "../refs";

export default async function YeniPersonel() {
  const u = await requirePerm("hr.manage");
  const refs = await employeeFormRefs();
  return (
    <>
      <PageHead title="Yeni personel" sub="Giriş hesabı olmayan personel de açılır. Maaş, izin, zimmet ve özlük belgeleri kart açıldıktan sonra girilir."><Link className="btn" href="/personel">Personel listesi</Link></PageHead>
      <Card><EmployeeForm {...refs} money={can(u, "hr.salary")} /></Card>
    </>
  );
}
