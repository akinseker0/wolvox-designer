import Link from "next/link";
import { FEATURES } from "@/lib/features";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { tl } from "@/lib/format";
import { cashboxBalances } from "@/lib/ledger";
import { PageHead, Card, Table, Badge } from "@/components/ui";
import { Submit, PasswordInput } from "@/components/client";
import { deleteUser, setUserPassword, toggleUserActive } from "@/app/actions/settings";
import { impersonateUser } from "@/app/actions/auth";
import { KeepForm } from "@/components/keep-form";

export default async function Kullanicilar({ searchParams }: { searchParams: Promise<{ pasif?: string }> }) {
  const me = await requirePerm("users.manage");
  const sp = await searchParams;
  const [users, bal] = await Promise.all([
    db.user.findMany({
      where: sp.pasif ? {} : { isActive: true },
      orderBy: [{ isActive: "desc" }, { name: "asc" }],
      include: { role: true, branch: { select: { name: true } }, partner: { select: { name: true } }, cashbox: true, _count: { select: { permOverrides: true } } },
    }),
    cashboxBalances(),
  ]);
  const passive = await db.user.count({ where: { isActive: false } });
  return (
    <>
      <PageHead title="Personel girişleri" sub="Personel (saha personeli) açılınca kasası kendiliğinden oluşur.">
        {passive ? <Link className="btn" href={sp.pasif ? "/ayarlar/kullanicilar" : "/ayarlar/kullanicilar?pasif=1"}>{sp.pasif ? "Yalnız aktifler" : `Pasifleri de göster (${passive})`}</Link> : null}
        <Link className="btn primary" href="/ayarlar/kullanicilar/yeni">Personel girişi ekle</Link>
      </PageHead>
      <Card>
        <Table head={["Ad", "E-posta", "Rol", "Şube", "Kasa / depo", "Durum", ""]} foot={`${users.length} kayıt`}>
          {users.map((u) => {
            const isSuper = u.role.code === "SUPERADMIN";
            const locked = isSuper && !me.isSuper;
            const self = u.id === me.id;
            return (
              <tr key={u.id}>
                <td><b>{u.name}</b>{FEATURES.partner && u.partner ? <div className="small muted">{u.partner.name}</div> : null}</td>
                <td>{u.email}</td>
                <td>{u.role.name}{u._count.permOverrides && !isSuper ? <div className="small muted"><a href={`/ayarlar/kullanicilar/${u.id}#yetkiler`}>+ kişiye özel yetki</a></div> : null}</td>
                <td>{u.branch?.name ?? "—"}</td>
                <td className="small">{u.cashbox ? `${u.cashbox.name} (${tl(bal.get(u.cashbox.id) ?? 0)})` : "—"}</td>
                {/* [MÜŞTERİ İSTEĞİ 2026-12-23] Durum her satırda aynı rozet; aktif / pasif yapma düğmesi işlemlerde */}
                <td><Badge kind={u.isActive ? "COMPLETED" : "CANCELLED"}>{u.isActive ? "Aktif" : "Pasif"}</Badge></td>
                <td><div className="actions">
                  {!self && !locked ? (
                    <KeepForm action={toggleUserActive}><input type="hidden" name="id" value={u.id} />
                      <Submit className="sm" confirm={u.isActive ? `${u.name} pasif yapılsın mı? Giriş yapamaz.` : undefined}>{u.isActive ? "Pasif yap" : "Aktif yap"}</Submit>
                    </KeepForm>
                  ) : null}
                  {!self && !isSuper && u.isActive && me.isSuper ? <KeepForm action={impersonateUser}><input type="hidden" name="id" value={u.id} /><Submit className="sm">Bu kullanıcı olarak giriş yap</Submit></KeepForm> : null}
                  {!locked ? <Link className="btn sm" href={`/ayarlar/kullanicilar/${u.id}`}>Düzenle</Link> : null}
                  {!locked ? (
                    <details><summary className="small">Şifre değiştir</summary>
                      <KeepForm action={setUserPassword} className="inline">
                        <input type="hidden" name="id" value={u.id} />
                        <PasswordInput name="password" minLength={8} placeholder="Yeni şifre" required autoComplete="new-password" />
                        <PasswordInput name="passwordConfirm" minLength={8} placeholder="Yeni şifre (tekrar)" required autoComplete="new-password" />
                        <Submit className="sm primary">Şifreyi kaydet</Submit>
                      </KeepForm>
                    </details>
                  ) : null}
                  {!self && !isSuper ? <KeepForm action={deleteUser}><input type="hidden" name="id" value={u.id} /><Submit className="sm danger" confirm={`${u.name} silinsin mi? Servisi veya hareketi varsa silinmez, pasif yapılır.`}>Sil</Submit></KeepForm> : null}
                </div></td>
              </tr>
            );
          })}
        </Table>
      </Card>
    </>
  );
}
