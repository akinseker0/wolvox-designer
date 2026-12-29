import Link from "next/link";
import { requireSuper } from "@/lib/auth";
import { db } from "@/lib/db";
import { VISIBLE_PERM_GROUPS as PERM_GROUPS } from "@/lib/perms";
import { PageHead, Card, Table, F, SubTabs } from "@/components/ui";
import { hrTabs } from "@/lib/hr";
import { Submit } from "@/components/client";
import { copyRole, deleteRole, saveAllRolePerms, saveRole } from "@/app/actions/settings";
import { FEATURES } from "@/lib/features";
import { KeepForm } from "@/components/keep-form";

export default async function Roller() {
  const u = await requireSuper();
  // Partner modülü kapalıyken Partner rolü listelenmez (kayıt yerinde kalır)
  const roles = (await db.role.findMany({ orderBy: { name: "asc" }, include: { permissions: true, _count: { select: { users: true } } } })).filter((r) => FEATURES.partner || r.code !== "PARTNER");
  const locked = (r: (typeof roles)[number]) => r.code === "SUPERADMIN" || r.code === "PARTNER";
  const editable = roles.filter((r) => !locked(r));
  // [MÜŞTERİ 2026-12-28] kişiye özel yetki: her kişiye buradan ulaşılır
  const people = await db.user.findMany({ where: { isActive: true, role: { code: { not: "PARTNER" } } }, orderBy: { name: "asc" }, select: { id: true, name: true, role: { select: { code: true, name: true, permissions: { select: { permission: true } } } }, permOverrides: { select: { permission: true, granted: true } }, employee: { select: { id: true } } } });
  const diffCount = (x: (typeof people)[number]) => { const rp = new Set(x.role.permissions.map((p) => p.permission)); return x.permOverrides.filter((o) => o.granted !== rp.has(o.permission)).length; };
  const has = (r: (typeof roles)[number], p: string) => r.code === "SUPERADMIN" || r.permissions.some((x) => x.permission === p);
  return (
    <>
      <PageHead title="Yetkiler" sub={"Roller hazır yetki setleridir; bir kişinin yetkileri Kişiler listesinden, kişinin kendi kartında onay kutularıyla değişir. Yalnız yönetici görür. Değişiklikler hemen uygulanır; Süperadmin kısıtlanamaz" + (FEATURES.partner ? "; Partner rolü yalnız partner ekranını görür." : ".")} />
      <SubTabs items={await hrTabs()} active="/personel/yetkiler" />
      <Card>
        <Table head={["Rol", "Kod", "Açıklama", "Kullanıcı", "Yetki", ""]} foot={`${roles.length} kayıt`}>
          {roles.map((r) => (
            <tr key={r.id}>
              <td><Link href={`/personel/yetkiler/${r.id}`}><b>{r.name}</b></Link></td>
              <td className="small muted">{r.code}</td>
              <td className="small">{(FEATURES.partner ? r.description : r.description?.replace(" ve partner yönetimi", " yönetimi")) ?? "—"}</td>
              <td className="r">{r._count.users}</td>
              <td className="r">{r.code === "SUPERADMIN" ? "Tümü" : r.permissions.length}</td>
              <td><div className="actions">
                <Link className="btn sm" href={`/personel/yetkiler/${r.id}`}>Yetkiler</Link>
                {r.code !== "SUPERADMIN" && r.code !== "PARTNER" ? <KeepForm action={copyRole}><input type="hidden" name="id" value={r.id} /><Submit className="sm">Bu rolü kopyala</Submit></KeepForm> : null}
                {!r.isSystem && !r.isDefault ? <KeepForm action={deleteRole}><input type="hidden" name="id" value={r.id} /><Submit className="sm danger" confirm={`${r.name} rolü silinsin mi?`}>Sil</Submit></KeepForm> : null}
              </div></td>
            </tr>
          ))}
        </Table>
      </Card>
      <Card title="Kişiler">
        <Table head={["Kişi", "Rol", "Rolünden farklı", ""]} foot={`${people.length} kişi`}>
          {people.map((x) => (
            <tr key={x.id}>
              <td><b>{x.name}</b></td>
              <td>{x.role.name}</td>
              <td className="r">{x.role.code === "SUPERADMIN" ? "—" : diffCount(x) || "—"}</td>
              <td>{x.role.code === "SUPERADMIN" ? <span className="small muted">Her yetki</span> : x.employee ? <Link className="btn sm" href={`/personel/${x.employee.id}#yetkiler`}>Yetkilerini düzenle</Link> : <span className="small muted">Personel kartı yok</span>}</td>
            </tr>
          ))}
        </Table>
      </Card>
      <Card title="Yeni rol">
        <KeepForm action={saveRole} className="form-grid">
          <F label="Rol adı *"><input name="name" required /></F>
          <F label="Kod (boş bırakılırsa addan üretilir)"><input name="code" placeholder="ör. MUHASEBE" pattern="[A-Za-z][A-Za-z0-9_]{1,29}" style={{ textTransform: "uppercase" }} /></F>
          <F label="Yetkileri şu rolden kopyala">
            <select name="copyFrom" defaultValue=""><option value="">Boş başla</option>{roles.filter((r) => r.code !== "SUPERADMIN" && r.code !== "PARTNER").map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
          </F>
          <F label="Açıklama" wide><input name="description" /></F>
          <div className="wide"><Submit className="primary">Rolü kaydet</Submit></div>
        </KeepForm>
      </Card>
      <Card title="Yetki tablosu">
        <KeepForm action={saveAllRolePerms}>
          {editable.map((r) => <input key={r.id} type="hidden" name="role" value={r.id} />)}
          <p className="small muted" style={{ marginTop: 0 }}>Kutuları işaretleyip en alttaki "Yetkileri kaydet" ile tüm rolleri birlikte kaydedin. Süperadmin her şeye erişir{FEATURES.partner ? "; Partner rolünün yetkileri değiştirilemez" : ""}.</p>
          <div className="tbl-wrap">
            <table>
              <thead><tr><th>Yetki</th>{roles.map((r) => <th key={r.id} className="c">{r.name}<div className="small muted" style={{ textTransform: "none" }}>{r._count.users} kişi{r.isSystem || r.isDefault ? " · varsayılan" : ""}</div></th>)}</tr></thead>
              <tbody>
                {PERM_GROUPS.map((g) => [
                  <tr key={g.title}><td colSpan={roles.length + 1}><b>{g.title}</b></td></tr>,
                  ...g.perms.map((p) => (
                    <tr key={p.key}>
                      <td>{p.label}</td>
                      {roles.map((r) => (
                        <td key={r.id} className="c">
                          {locked(r) ? (has(r, p.key) ? "✓" : "") : <input type="checkbox" name={`p_${r.id}`} value={p.key} defaultChecked={has(r, p.key)} aria-label={`${r.name}: ${p.label}`} />}
                        </td>
                      ))}
                    </tr>
                  )),
                ])}
              </tbody>
            </table>
          </div>
          {editable.length ? <div style={{ marginTop: 10 }}><Submit className="primary">Yetkileri kaydet</Submit></div> : null}
        </KeepForm>
      </Card>
    </>
  );
}
