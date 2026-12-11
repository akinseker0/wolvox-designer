import { requireUser } from "@/lib/auth";
import { PageHead, Card, F, Stub } from "@/components/ui";
import { Submit } from "@/components/client";
import { changeOwnPassword } from "@/app/actions/auth";

export default async function ProfilPage() {
  const u = await requireUser();
  return (
    <>
      <PageHead title="Profil" sub={`${u.name} · ${u.email} · ${u.roleName}`} />
      <Card title="Şifre değiştir">
        <form action={changeOwnPassword} className="form-grid">
          <F label="Mevcut şifre"><input type="password" name="current" required /></F>
          <F label="Yeni şifre (en az 8)"><input type="password" name="password" minLength={8} required /></F>
          <F label="Yeni şifre tekrar"><input type="password" name="passwordConfirm" minLength={8} required /></F>
          <div className="wide"><Submit className="primary">Şifreyi kaydet</Submit></div>
        </form>
      </Card>
      <Card title="Telefon bildirimleri">
        <Stub>Sonka'da "Bildirimleri aç" ve "Deneme bildirimi gönder" Web Push (VAPID) ile çalışıyor. Kopyada servis çalışanı push olayını karşılıyor, ama VAPID anahtarları ve gönderim henüz bağlanmadı.</Stub>
      </Card>
    </>
  );
}
