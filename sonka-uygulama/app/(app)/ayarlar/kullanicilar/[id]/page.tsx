import { notFound, redirect } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import Link from "next/link";
import { PageHead, Card } from "@/components/ui";
import { UserForm } from "../form";

export default async function KullaniciDuzenle({ params }: { params: Promise<{ id: string }> }) {
  const me = await requirePerm("users.manage");
  const u = await db.user.findUnique({ where: { id: (await params).id }, include: { role: true, employee: { select: { id: true } } } });
  if (!u) notFound();
  if (u.role.code === "SUPERADMIN" && !me.isSuper) redirect("/yetkisiz");
  return (<><PageHead title={u.name} sub="Kullanıcı düzenle" /><UserForm u={u} me={me} />
    {/* [MÜŞTERİ 2026-12-18] kişiye özel yetkiler personel kartına taşındı; yalnız yönetici görür */}
    {u.employee ? <Card title="Personel kartı"><p className="small">{me.isSuper ? "Bu kişinin yetkileri personel kartında. " : ""}<Link href={`/personel/${u.employee.id}${me.isSuper ? "#yetkiler" : ""}`}>{me.isSuper ? "Yetkileri aç" : "Personel kartını aç"}</Link></p></Card> : null}
  </>);
}
