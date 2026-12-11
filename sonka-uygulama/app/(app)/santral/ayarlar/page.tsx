import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt } from "@/lib/format";
import { PageHead, Card, F, Stub } from "@/components/ui";
import { Submit } from "@/components/client";
import { pbxNotConnected, savePbxSetting } from "@/app/actions/pbx";
import { PbxNav } from "../nav";

export default async function SantralAyarlar() {
  await requirePerm("settings.integrations");
  const s = await db.pbxSetting.findFirst();
  const calls = await db.call.count();
  return (
    <>
      <PageHead title="Santral ayarları" sub="Bulut santral bağlantısı. “Santralden ara” düğmesini kimin göreceği rol yetkisiyle belirlenir; arayanın cep numarası Profil'den alınır." />
      <PbxNav active="/santral/ayarlar" />
      <Stub>Kopya santrale istek göndermez: bilgiler kaydedilir, ama arama başlatma, arama kayıtlarını çekme, olay adresi kaydı ve bağlantı testi çalışmaz.</Stub>
      <Card title="Bağlantı bilgileri">
        <form action={savePbxSetting} className="form-grid">
          <F label="Santral firması"><select name="provider" defaultValue="NCVAV"><option value="NCVAV">NCVAV Bulut Santral</option></select></F>
          <F label="API adresi"><input name="apiUrl" defaultValue={s?.apiUrl ?? ""} placeholder="https://api.ornek-santral.local" /></F>
          <F label="API anahtarı (token)"><input type="password" name="token" autoComplete="new-password" placeholder={s?.token ? "Kayıtlı; değiştirmek için yeniden yazın" : ""} /></F>
          <F label="Karşıda görünen hat"><input name="callerLine" defaultValue={s?.callerLine ?? ""} placeholder="Santralde tanımlı numaralardan biri" /></F>
          <label className="wide inline"><input type="checkbox" name="isActive" defaultChecked={!!s?.isActive} /> Entegrasyon aktif (kapalıyken Santralden ara düğmesi hiç görünmez)</label>
          <div className="wide"><Submit className="primary">Kaydet</Submit></div>
        </form>
      </Card>
      <Card title="Anlık olaylar (arayan müşteri penceresi)">
        <p className="small">Santral her olayı (çalıyor, açıldı, kapandı) bu programa gönderir; santralde tek olay adresi tanımlanır. Durum: {s?.webhookRegisteredAt ? `Kaydedildi (${dt(s.webhookRegisteredAt)})` : "Henüz kaydedilmedi."}</p>
        <form action={pbxNotConnected}><Submit>Olay adresini santrale kaydet</Submit></form>
      </Card>
      <Card title="Bağlantıyı test et">
        <p className="small">Kayıtlı anahtarla firma bilgisini okur, arama yapmaz.</p>
        <form action={pbxNotConnected}><Submit>Bağlantıyı test et</Submit></form>
      </Card>
      <Card title="Arama kayıtlarını çekme">
        <p className="small">Sistemde {calls} arama kaydı var. Son çekme: {s?.lastSyncAt ? dt(s.lastSyncAt) : "—"}. Santral sık sorguya izin vermediği için geçmiş çekme gün başına yaklaşık 1 dakika sürer.</p>
        <div className="inline">
          <form action={pbxNotConnected}><Submit>Şimdi güncelle</Submit></form>
          <form action={pbxNotConnected}><Submit>Son 30 günü çek</Submit></form>
          <form action={pbxNotConnected}><Submit>Son 90 günü çek</Submit></form>
        </div>
      </Card>
    </>
  );
}
