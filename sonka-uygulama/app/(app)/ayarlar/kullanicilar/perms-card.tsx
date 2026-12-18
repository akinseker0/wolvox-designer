import { db } from "@/lib/db";
import type { CurrentUser } from "@/lib/auth";
import { VISIBLE_PERM_GROUPS } from "@/lib/perms";
import { Card, Badge } from "@/components/ui";
import { Submit } from "@/components/client";
import { saveUserPerms } from "@/app/actions/settings";

/**
 * [MÜŞTERİ REVİZE 2026-12-17] Kişiye özel yetkiler: rolden gelenin üstüne tek tek verme ya da geri alma.
 * Modüller açılır kapanır gruplar hâlinde; her satırda yetkinin açık mı kapalı mı olduğu ve nereden geldiği görünür.
 */
export async function UserPermsCard({ userId, me }: { userId: string; me: CurrentUser }) {
  const u = await db.user.findUnique({ where: { id: userId }, include: { role: { include: { permissions: true } }, permOverrides: true } });
  if (!u) return null;
  if (u.role.code === "SUPERADMIN") return <Card title="Yetkiler" id="yetkiler"><p className="small muted">Süperadmin her yetkiye sahiptir; kişiye özel yetki uygulanmaz.</p></Card>;
  if (u.role.code === "PARTNER") return null;
  const self = u.id === me.id;
  const rp = new Set(u.role.permissions.map((p) => p.permission));
  const ov = new Map(u.permOverrides.map((o) => [o.permission, o.granted]));
  // Rolde zaten olanı verme / rolde olmayanı alma kaydı bir şey değiştirmez; ekranda "rolden" görünür
  const choice = (k: string) => (ov.get(k) === true && !rp.has(k) ? "ver" : ov.get(k) === false && rp.has(k) ? "al" : "");
  const on = (k: string) => { const c = choice(k); return c === "ver" ? true : c === "al" ? false : rp.has(k); };
  const total = VISIBLE_PERM_GROUPS.flatMap((g) => g.perms).filter((p) => choice(p.key)).length;
  return (
    <form action={saveUserPerms}>
      <input type="hidden" name="id" value={u.id} />
      <Card title="Yetkiler" id="yetkiler" right={<span className="small muted">Rol: <b>{u.role.name}</b>{total ? ` · ${total} kişiye özel` : ""}</span>}>
        <p className="small muted">
          Yetkiler önce rolden gelir. Bu kişiye rolünde olmayan bir yetkiyi <b>Ver</b>, rolünde olan bir yetkiyi <b>Al</b> ile değiştirebilirsiniz; diğer kullanıcılar etkilenmez.
          Rolün yetkilerini değiştirmek için Personel &gt; Yetkiler; kişinin rolünü değiştirmek için giriş hesabı.
          {self ? " Kendi yetkilerinizi buradan değiştiremezsiniz; başka bir yönetici değiştirebilir." : ""}
        </p>
        {VISIBLE_PERM_GROUPS.map((g) => {
          const openCount = g.perms.filter((p) => on(p.key)).length;
          const special = g.perms.filter((p) => choice(p.key)).length;
          return (
            <details key={g.title} className="perm-group" open={special > 0}>
              <summary>
                {g.title} <span className="small muted">· {openCount} / {g.perms.length} açık{special ? ` · ${special} kişiye özel` : ""}</span>
              </summary>
              <table className="perm-table">
                <tbody>
                  {g.perms.map((p) => {
                    const c = choice(p.key);
                    const locked = self || (!me.isSuper && !me.perms.has(p.key));
                    return (
                      <tr key={p.key}>
                        <td><b>{p.label}</b>{p.desc ? <div className="small muted">{p.desc}</div> : null}</td>
                        <td className="nowrap">
                          {on(p.key) ? <Badge kind="ok">Açık</Badge> : <Badge>Kapalı</Badge>}{" "}
                          <span className="small muted">{c === "ver" ? "kişiye verildi" : c === "al" ? "kişiden alındı" : "rolden"}</span>
                        </td>
                        <td className="nowrap">
                          {locked ? <input type="hidden" name={`p_${p.key}`} value={c} /> : null}
                          <select name={locked ? undefined : `p_${p.key}`} defaultValue={c} disabled={locked} aria-label={`${p.label} yetkisi`} title={locked && !self ? "Sizde olmayan yetkiyi veremez, alamazsınız" : undefined}>
                            <option value="">Rolden ({rp.has(p.key) ? "açık" : "kapalı"})</option>
                            {rp.has(p.key) ? <option value="al">Al (bu kişide kapalı)</option> : <option value="ver">Ver (bu kişide açık)</option>}
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </details>
          );
        })}
        {self ? null : <div className="actions" style={{ marginTop: 10 }}><Submit className="primary" confirm="Bu kullanıcının yetkileri değişsin mi?">Yetkileri kaydet</Submit></div>}
      </Card>
    </form>
  );
}
