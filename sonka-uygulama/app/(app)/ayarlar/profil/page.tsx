import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, F, Stub } from "@/components/ui";
import { Submit } from "@/components/client";
import { saveProfile } from "@/app/actions/auth";

export default async function ProfilPage() {
  const me = await requireUser();
  const u = await db.user.findUniqueOrThrow({ where: { id: me.id }, select: { name: true, email: true, phone: true } });
  return (
    <>
      <PageHead title="Profil ayarları" sub={me.roleName} />
      <Card>
        <form action={saveProfile} className="form-grid">
          <F label="Ad"><input name="name" defaultValue={u.name} required /></F>
          <F label="E-posta"><input defaultValue={u.email} disabled /></F>
          <F label="Telefon (santralden arama için cep)"><input name="phone" defaultValue={u.phone ? "0" + u.phone : ""} placeholder="05xxxxxxxxx" /></F>
          <F label="Mevcut şifre (şifre değiştirecekseniz)"><input type="password" name="current" autoComplete="current-password" /></F>
          <F label="Yeni şifre (boş bırakılırsa değişmez, en az 8 karakter)"><input type="password" name="password" autoComplete="new-password" /></F>
          <F label="Yeni şifre (tekrar)"><input type="password" name="passwordConfirm" autoComplete="new-password" /></F>
          <div className="wide"><Submit className="primary">Kaydet</Submit></div>
        </form>
      </Card>
      <Card title="Telefon bildirimleri">
        <p className="small">Size iş atandığında bu cihaza bildirim gelir. Her telefon için ayrı açılır.</p>
        <Stub>Sonka'da "Bildirimleri aç" ve "Deneme bildirimi gönder" Web Push (VAPID) ile çalışıyor. Kopyada servis çalışanı push olayını karşılıyor, ama VAPID anahtarları ve gönderim henüz bağlanmadı.</Stub>
      </Card>
    </>
  );
}
