import Link from "next/link";
import type { User } from "@prisma/client";
import { db } from "@/lib/db";
import type { CurrentUser } from "@/lib/auth";
import { Card, F } from "@/components/ui";
import { Submit, PasswordInput } from "@/components/client";
import { saveUser } from "@/app/actions/settings";
import { FEATURES } from "@/lib/features";
import { KeepForm } from "@/components/keep-form";

export async function UserForm({ u, me }: { u?: User | null; me: CurrentUser }) {
  const [roles, partners, branches] = await Promise.all([
    db.role.findMany({ orderBy: { name: "asc" } }),
    FEATURES.partner ? db.partner.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }) : Promise.resolve([]),
    db.branch.findMany({ orderBy: [{ isMain: "desc" }, { name: "asc" }], select: { id: true, name: true, isMain: true } }),
  ]);
  const tech = roles.find((r) => r.code === "TECHNICIAN");
  const partnerRole = roles.find((r) => r.code === "PARTNER");
  const main = branches.find((b) => b.isMain);
  return (
    <KeepForm action={saveUser}>
      {u ? <input type="hidden" name="id" value={u.id} /> : null}
      <Card>
        <div className="form-grid">
          <F label="Ad *"><input name="name" defaultValue={u?.name ?? ""} required /></F>
          <F label="E-posta (giriş adı) *"><input type="email" name="email" defaultValue={u?.email ?? ""} required autoComplete="off" /></F>
          <F label="Telefon (cep)"><input name="phone" defaultValue={u?.phone ?? ""} /></F>
          <F label="Rol *">
            <select name="roleId" defaultValue={u?.roleId ?? tech?.id ?? ""} required disabled={u?.id === me.id}>
              {/* Partner modülü kapalıyken Partner rolü listede yok (o roldeki eski kullanıcının rolü değişmesin diye yalnız onda kalır) */}
              {roles.filter((r) => (r.code !== "SUPERADMIN" || me.isSuper) && (FEATURES.partner || r.code !== "PARTNER" || u?.roleId === r.id)).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
            {u?.id === me.id ? <input type="hidden" name="roleId" value={u.roleId} /> : null}
          </F>
          {!u ? (
            <>
              <F label="Şifre (en az 8) *"><PasswordInput name="password" minLength={8} required autoComplete="new-password" /></F>
              <F label="Şifre (tekrar) *"><PasswordInput name="passwordConfirm" minLength={8} required autoComplete="new-password" /></F>
            </>
          ) : null}
          {!FEATURES.partner ? (u?.partnerId ? <input type="hidden" name="partnerId" value={u.partnerId} /> : null) : partnerRole ? (
            <div className="partner-field">
              {/* Yalnız Partner rolü seçiliyken görünür (16-ayarlar.md satır 89); sunucu da başka rolde değeri yok sayar. */}
              <style>{`.partner-field{display:none} form:has(select[name="roleId"] option[value="${partnerRole.id}"]:checked) .partner-field{display:contents}`}</style>
              <F label="Partner firma">
                <select name="partnerId" defaultValue={u?.partnerId ?? ""}><option value="">—</option>{partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
              </F>
            </div>
          ) : null}
          <F label="Şube">
            <select name="branchId" defaultValue={u ? u.branchId ?? "" : main?.id ?? ""}><option value="">Yok</option>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
          </F>
        </div>
        <p className="small muted">{FEATURES.partner ? "Partner rolündeki kullanıcı yalnız kendi firmasının ekranını görür. " : ""}Saha personeli yetkili rolde kasa kendiliğinden açılır.</p>
        <div className="actions"><Link className="btn" href="/ayarlar/kullanicilar">Vazgeç</Link><Submit className="primary">Kullanıcıyı kaydet</Submit></div>
      </Card>
    </KeepForm>
  );
}
