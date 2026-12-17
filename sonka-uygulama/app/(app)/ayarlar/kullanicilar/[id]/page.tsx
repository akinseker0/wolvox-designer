import { notFound, redirect } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead } from "@/components/ui";
import { UserForm } from "../form";
import { UserPermsCard } from "../perms-card";

export default async function KullaniciDuzenle({ params }: { params: Promise<{ id: string }> }) {
  const me = await requirePerm("users.manage");
  const u = await db.user.findUnique({ where: { id: (await params).id }, include: { role: true } });
  if (!u) notFound();
  if (u.role.code === "SUPERADMIN" && !me.isSuper) redirect("/yetkisiz");
  return (<><PageHead title={u.name} sub="Kullanıcı düzenle" /><UserForm u={u} me={me} /><UserPermsCard userId={u.id} me={me} /></>);
}
