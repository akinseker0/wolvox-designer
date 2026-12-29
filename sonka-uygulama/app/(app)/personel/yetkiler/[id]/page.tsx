import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSuper } from "@/lib/auth";
import { db } from "@/lib/db";
import { VISIBLE_PERM_GROUPS as PERM_GROUPS, ROLE_DEFAULTS } from "@/lib/perms";
import { PageHead, Card, F, Stub } from "@/components/ui";
import { Submit } from "@/components/client";
import { resetRole, saveRole, saveRolePerms } from "@/app/actions/settings";
import { FEATURES } from "@/lib/features";
import { KeepForm } from "@/components/keep-form";

export default async function RolYetkileri({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireSuper();
  const r = await db.role.findUnique({ where: { id: (await params).id }, include: { permissions: true, _count: { select: { users: true } } } });
  if (!r || (!FEATURES.partner && r.code === "PARTNER")) notFound();
  const set = new Set(r.permissions.map((p) => p.permission));
  const overridden = await db.user.count({ where: { roleId: r.id, permOverrides: { some: {} } } });
  const fixed = r.code === "SUPERADMIN" || r.code === "PARTNER";
  return (
    <>
      <PageHead title={r.name} sub={`${r._count.users} kullanıcı · ${r.code}`}><Link className="btn" href="/personel/yetkiler">Rollere dön</Link></PageHead>
      {r.code !== "SUPERADMIN" || me.isSuper ? (
        <Card title="Rol bilgisi">
          <KeepForm action={saveRole} className="form-grid">
            <input type="hidden" name="id" value={r.id} />
            <F label="Rol adı"><input name="name" defaultValue={r.name} required /></F>
            <F label="Açıklama" wide><input name="description" defaultValue={r.description ?? ""} /></F>
            <div className="wide"><Submit>Kaydet</Submit></div>
          </KeepForm>
        </Card>
      ) : null}
      {fixed ? (
        <Card><p>{r.code === "SUPERADMIN" ? "Süperadmin her şeye erişir; yetkileri kısıtlanamaz." : "Partner rolü yalnız kendi firmasının partner ekranını görür; yetki listesi kullanılmaz."}</p>
          {r.code === "PARTNER" ? <Stub>Partner ekranı (Özet, Tahsilat, Servisler, Müşteriler, Cari hesap, Stok) kopyada henüz yok; partner kullanıcısı giriş yapınca boş ana sayfa görür.</Stub> : null}
        </Card>
      ) : (
        <KeepForm action={saveRolePerms}>
          <input type="hidden" name="id" value={r.id} />
          <Card title="Yetkiler" right={<span className="small muted">{PERM_GROUPS.flatMap((g) => g.perms).filter((p) => set.has(p.key)).length} yetki açık</span>}>
            <p className="small muted">Modül başlığına tıklayınca yetkileri açılır. Bu roldeki herkes için geçerlidir; tek bir kişiye yetki vermek ya da almak için Kullanıcılar &gt; kişi &gt; Yetkiler.{overridden ? ` Bu roldeki ${overridden} kullanıcıda kişiye özel değişiklik var.` : ""}</p>
            {PERM_GROUPS.map((g) => (
              <details key={g.title} className="perm-group">
                <summary>{g.title} <span className="small muted">· {g.perms.filter((p) => set.has(p.key)).length} / {g.perms.length} açık</span></summary>
                <div className="perm-grid">
                  {g.perms.map((p) => (
                    <label key={p.key} className="perm">
                      <input type="checkbox" name="perm" value={p.key} defaultChecked={set.has(p.key)} />
                      <span><b>{p.label}</b>{p.desc ? <small className="muted"> {p.desc}</small> : null}</span>
                    </label>
                  ))}
                </div>
              </details>
            ))}
          </Card>
          <div className="actions" style={{ marginBottom: 14 }}><Submit className="primary">Yetkileri kaydet</Submit></div>
        </KeepForm>
      )}
      {ROLE_DEFAULTS[r.code] ? (
        <KeepForm action={resetRole}><input type="hidden" name="id" value={r.id} /><Submit confirm="Bu rolün yetkileri sistemin ilk ayarına dönsün mü?">Sistemin ilk ayarına dön</Submit></KeepForm>
      ) : null}
    </>
  );
}
