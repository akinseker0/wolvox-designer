import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { VISIBLE_PERM_GROUPS as PERM_GROUPS } from "@/lib/perms";
import { PageHead, Card, F, Stub } from "@/components/ui";
import { Submit } from "@/components/client";
import { resetRole, saveRole, saveRolePerms } from "@/app/actions/settings";
import { FEATURES } from "@/lib/features";

export default async function RolYetkileri({ params }: { params: Promise<{ id: string }> }) {
  const me = await requirePerm("roles.manage");
  const r = await db.role.findUnique({ where: { id: (await params).id }, include: { permissions: true, _count: { select: { users: true } } } });
  if (!r || (!FEATURES.partner && r.code === "PARTNER")) notFound();
  const set = new Set(r.permissions.map((p) => p.permission));
  const fixed = r.code === "SUPERADMIN" || r.code === "PARTNER";
  return (
    <>
      <PageHead title={r.name} sub={`${r._count.users} kullanıcı · ${r.code}`}><Link className="btn" href="/ayarlar/roller">Rollere dön</Link></PageHead>
      {r.code !== "SUPERADMIN" || me.isSuper ? (
        <Card title="Rol bilgisi">
          <form action={saveRole} className="form-grid">
            <input type="hidden" name="id" value={r.id} />
            <F label="Rol adı"><input name="name" defaultValue={r.name} required /></F>
            <F label="Açıklama" wide><input name="description" defaultValue={r.description ?? ""} /></F>
            <div className="wide"><Submit>Kaydet</Submit></div>
          </form>
        </Card>
      ) : null}
      {fixed ? (
        <Card><p>{r.code === "SUPERADMIN" ? "Süperadmin her şeye erişir; yetkileri kısıtlanamaz." : "Partner rolü yalnız kendi firmasının partner ekranını görür; yetki listesi kullanılmaz."}</p>
          {r.code === "PARTNER" ? <Stub>Partner ekranı (Özet, Tahsilat, İşler, Müşteriler, Cari hesap, Stok) kopyada henüz yok; partner kullanıcısı giriş yapınca boş ana sayfa görür.</Stub> : null}
        </Card>
      ) : (
        <form action={saveRolePerms}>
          <input type="hidden" name="id" value={r.id} />
          {PERM_GROUPS.map((g) => (
            <Card key={g.title} title={g.title}>
              <div className="perm-grid">
                {g.perms.map((p) => (
                  <label key={p.key} className="perm">
                    <input type="checkbox" name="perm" value={p.key} defaultChecked={set.has(p.key)} />
                    <span><b>{p.label}</b>{p.desc ? <small className="muted"> {p.desc}</small> : null}</span>
                  </label>
                ))}
              </div>
            </Card>
          ))}
          <div className="actions" style={{ marginBottom: 14 }}><Submit className="primary">Yetkileri kaydet</Submit></div>
        </form>
      )}
      {r.code === "SALES" || r.code === "TECHNICIAN" ? (
        <form action={resetRole}><input type="hidden" name="id" value={r.id} /><Submit confirm="Bu rolün yetkileri sistemin ilk ayarına dönsün mü?">Sistemin ilk ayarına dön</Submit></form>
      ) : null}
    </>
  );
}
