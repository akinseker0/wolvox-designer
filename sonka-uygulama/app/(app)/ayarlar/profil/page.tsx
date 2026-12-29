import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, F } from "@/components/ui";
import { PushToggle } from "@/components/push";
import { Submit, PasswordInput } from "@/components/client";
import { saveProfile } from "@/app/actions/auth";
import { KeepForm } from "@/components/keep-form";

export default async function ProfilPage() {
  const me = await requireUser();
  const u = await db.user.findUniqueOrThrow({ where: { id: me.id }, select: { name: true, email: true, phone: true } });
  return (
    <>
      <PageHead title="Profil ayarları" sub={me.roleName} />
      <Card>
        <KeepForm action={saveProfile} className="form-grid">
          <F label="Ad"><input name="name" defaultValue={u.name} required /></F>
          <F label="E-posta"><input defaultValue={u.email} disabled /></F>
          <F label="Telefon (cep)"><input name="phone" defaultValue={u.phone ? "0" + u.phone : ""} placeholder="05xxxxxxxxx" /></F>
          <F label="Mevcut şifre (şifre değiştirecekseniz)"><PasswordInput name="current" autoComplete="current-password" /></F>
          <F label="Yeni şifre (boş bırakılırsa değişmez, en az 8 karakter)"><PasswordInput name="password" autoComplete="new-password" /></F>
          <F label="Yeni şifre (tekrar)"><PasswordInput name="passwordConfirm" autoComplete="new-password" /></F>
          <div className="wide"><Submit className="primary">Kaydet</Submit></div>
        </KeepForm>
      </Card>
      <Card title="Telefon bildirimleri">
        <p className="small">Size servis atandığında bu cihaza bildirim gelir. Her telefon için ayrı açılır.</p>
        <PushToggle />
      </Card>
    </>
  );
}
