import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt } from "@/lib/format";
import { PageHead, Card, F } from "@/components/ui";
import { Submit, PasswordInput } from "@/components/client";
import { pbxBackfill, pbxRegisterEvent, pbxRotateSecret, pbxSyncNow, pbxTest, savePbxSetting } from "@/app/actions/pbx";
import { cfgOf, PBX_CFG_FIELDS } from "@/lib/pbxApi";
import { PbxNav } from "../nav";
import { KeepForm } from "@/components/keep-form";

export default async function SantralAyarlar() {
  await requirePerm("settings.integrations");
  const s = await db.pbxSetting.findFirst();
  const cfg = cfgOf(s);
  const calls = await db.call.count();
  const appUrl = process.env.APP_URL?.replace(/\/$/, "");
  const eventUrl = s?.webhookSecret && appUrl ? `${appUrl}/api/santral/olay?k=${s.webhookSecret}` : null;
  return (
    <>
      <PageHead title="Santral ayarları" sub="Bulut santral bağlantısı. “Santralden ara” düğmesini kimin göreceği rol yetkisiyle belirlenir; arayanın cep numarası Profil'den alınır." />
      <PbxNav active="/santral/ayarlar" />
      <div className="warnbox">Santral isteği gerçekten gönderilir. NCVAV'nin uç yolları ve alan adları herkese açık değil: aşağıdaki “API ayrıntıları”nı NCVAV'nin API belgesinden (ya da NCVAV desteğinden) doldurun. Bu bölüm gerçek bir NCVAV hesabıyla denenmedi.</div>
      <Card title="Bağlantı bilgileri">
        <KeepForm action={savePbxSetting} className="form-grid">
          <F label="Santral firması"><select name="provider" defaultValue="NCVAV"><option value="NCVAV">NCVAV Bulut Santral</option></select></F>
          <F label="API adresi"><input name="apiUrl" defaultValue={s?.apiUrl ?? ""} placeholder="https://api.ornek-santral.local" /></F>
          <F label="API anahtarı (token)"><PasswordInput name="token" autoComplete="new-password" placeholder={s?.token ? "Kayıtlı; değiştirmek için yeniden yazın" : ""} /></F>
          <F label="Karşıda görünen hat"><input name="callerLine" defaultValue={s?.callerLine ?? ""} placeholder="Santralde tanımlı numaralardan biri" /></F>
          <label className="wide inline"><input type="checkbox" name="isActive" defaultChecked={!!s?.isActive} /> Entegrasyon aktif (kapalıyken Santralden ara düğmesi hiç görünmez)</label>
          <details className="wide">
            <summary>API ayrıntıları (NCVAV API belgesinden)</summary>
            <div className="form-grid">
              {PBX_CFG_FIELDS.map((f) => (
                <F key={f.k} label={f.label} wide={f.area}>
                  {f.area ? <textarea name={f.k} rows={3} defaultValue={cfg[f.k] ?? ""} placeholder='{"ornek": "{aranan}"}' /> : <input name={f.k} defaultValue={cfg[f.k] ?? ""} />}
                  <span className="small muted">{f.hint}</span>
                </F>
              ))}
            </div>
          </details>
          <div className="wide"><Submit className="primary">Kaydet</Submit></div>
        </KeepForm>
      </Card>
      <Card title="Anlık olaylar (arayan müşteri penceresi)">
        <p className="small">Santral her olayı (çalıyor, açıldı, kapandı) bu programa gönderir; santralde tek olay adresi tanımlanır. Gelen arama, yetkili kullanıcıların ekranının sağ altında görünür. Durum: {s?.webhookRegisteredAt ? `Santrale kaydedildi (${dt(s.webhookRegisteredAt)})` : eventUrl ? "Adres oluşturuldu, santrale kaydı yapılmadı." : "Henüz oluşturulmadı."}</p>
        {eventUrl ? <p className="small">Olay adresi (gizli tutun): <code style={{ wordBreak: "break-all" }}>{eventUrl}</code></p> : null}
        <div className="inline">
          <KeepForm action={pbxRegisterEvent}><Submit>Olay adresini santrale kaydet</Submit></KeepForm>
          {eventUrl ? <KeepForm action={pbxRotateSecret}><Submit confirm="Eski olay adresi çalışmaz olur. Devam edilsin mi?">Adresi yenile</Submit></KeepForm> : null}
        </div>
      </Card>
      <Card title="Bağlantıyı test et">
        <p className="small">Kayıtlı anahtarla firma bilgisi ucunu çağırır, arama yapmaz.</p>
        <KeepForm action={pbxTest}><Submit>Bağlantıyı test et</Submit></KeepForm>
      </Card>
      <Card title="Arama kayıtlarını çekme">
        <p className="small">Sistemde {calls} arama kaydı var. Son çekme: {s?.lastSyncAt ? dt(s.lastSyncAt) : "—"}.{s?.syncStatus ? ` Geçmiş çekme: ${s.syncStatus}.` : ""} Santral sık sorguya izin vermediği için geçmiş çekme gün başına yaklaşık 1 dakika sürer.</p>
        <div className="inline">
          <KeepForm action={pbxSyncNow}><Submit>Şimdi güncelle</Submit></KeepForm>
          <KeepForm action={pbxBackfill}><input type="hidden" name="days" value="30" /><Submit>Son 30 günü çek</Submit></KeepForm>
          <KeepForm action={pbxBackfill}><input type="hidden" name="days" value="90" /><Submit>Son 90 günü çek</Submit></KeepForm>
        </div>
      </Card>
    </>
  );
}
