import { db } from "@/lib/db";
import type { CurrentUser } from "@/lib/auth";
import { VISIBLE_PERM_GROUPS, effectivePerms } from "@/lib/perms";
import { Card } from "@/components/ui";
import { Submit } from "@/components/client";
import { saveUserPerms } from "@/app/actions/settings";
import { PermBoxes } from "./perm-boxes";
import { KeepForm } from "@/components/keep-form";

/**
 * [MÜŞTERİ 2026-12-28] Kişinin yetkileri onay kutusu: üstte rol (hazır yetkiler), altında tüm yetkiler. Rolden farklı
 * işaretlenenler kişiye özel kaydedilir; diğer kullanıcılar etkilenmez.
 */
export async function UserPermsCard({ userId, me }: { userId: string; me: CurrentUser }) {
  const u = await db.user.findUnique({ where: { id: userId }, include: { role: { include: { permissions: true } }, permOverrides: true } });
  if (!u) return null;
  if (u.role.code === "SUPERADMIN") return <Card title="Yetkiler" id="yetkiler"><p className="small muted">Süperadmin her yetkiye sahiptir; kişiye özel yetki uygulanmaz.</p></Card>;
  if (u.role.code === "PARTNER") return null;
  const self = u.id === me.id;
  const roles = await db.role.findMany({ where: { code: { notIn: ["SUPERADMIN", "PARTNER"] } }, orderBy: { name: "asc" }, include: { permissions: true } });
  const groups = VISIBLE_PERM_GROUPS.map((g) => ({ title: g.title, perms: g.perms.map(({ key, label, desc }) => ({ key, label, desc })) }));
  const visible = new Set(groups.flatMap((g) => g.perms.map((p) => p.key)));
  const eff = effectivePerms(u.role.permissions.map((p) => p.permission), u.permOverrides);
  const lockedKeys = me.isSuper ? [] : [...visible].filter((k) => !me.perms.has(k));
  return (
    <KeepForm action={saveUserPerms}>
      <input type="hidden" name="id" value={u.id} />
      <Card title="Yetkiler" id="yetkiler">
        {self ? <p className="small muted">Kendi yetkilerinizi buradan değiştiremezsiniz; başka bir yönetici değiştirebilir.</p> : null}
        <PermBoxes groups={groups} presets={roles.map((r) => ({ id: r.id, name: r.name, perms: r.permissions.map((p) => p.permission).filter((k) => visible.has(k)) }))} roleId={u.roleId} checked={[...eff].filter((k) => visible.has(k))} locked={self} lockedKeys={lockedKeys} />
        {self ? null : <div className="actions" style={{ marginTop: 10 }}><Submit className="primary" confirm="Bu kişinin yetkileri değişsin mi?">Yetkileri kaydet</Submit></div>}
      </Card>
    </KeepForm>
  );
}
