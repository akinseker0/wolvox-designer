import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { INTEGRATIONS, SMS_KEYS } from "@/lib/integrations";
import { PageHead, Card, Badge, Stub } from "@/components/ui";
import { Submit } from "@/components/client";
import { chooseSmsProvider } from "@/app/actions/pbx";
import { SmsNav } from "../../nav";

const NOTES: Record<string, string> = {
  OZTEKCELL: "Günde 10 hatalı sorguda IP 24 saat kilitlenir.", NETGSM: "İYS süzgeçli ticari ileti destekler.", VERIMOR: "Sunucu IP'si izinli listede olmalı.",
  POSTAGUVERCINI: "Hesaptaki başlıkla gider; İYS süzgeci yok.", ILETIMERKEZI: "İYS süzgeçli; panelde API erişimi açık olmalı.",
};

export default async function SmsAyarlar() {
  await requirePerm("settings.integrations");
  const rows = await db.integrationSetting.findMany({ where: { key: { in: SMS_KEYS } } });
  const defs = INTEGRATIONS.filter((i) => SMS_KEYS.includes(i.key));
  const filled = (k: string) => Object.values((rows.find((r) => r.key === k)?.config ?? {}) as Record<string, unknown>).some((v) => v !== "" && v != null);
  const active = rows.find((r) => r.enabled);
  return (
    <>
      <PageHead title="SMS ayarları" sub="Aynı anda tek sağlayıcı aktif. Tek kişi, toplu, periyodik bakım, otomatik iş bildirimi, ödeme linki ve giriş kodu SMS'lerinin hepsi bu sağlayıcıdan gider." />
      <SmsNav active="/santral/sms/ayarlar" />
      <Stub>Seçim kaydedilir, ama kopya sağlayıcıya bağlanmaz ve SMS göndermez.</Stub>
      <Card title={`Şu an: ${active ? defs.find((d) => d.key === active.key)?.label : "hiçbiri (SMS gönderilmiyor)"}`}>
        <form action={chooseSmsProvider} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {defs.map((i) => (
            <label key={i.key} className="inline">
              <input type="radio" name="provider" value={i.key} defaultChecked={active?.key === i.key} disabled={!filled(i.key)} />
              <b>{i.label.replace(" SMS", "")}</b>
              {active?.key === i.key ? <Badge kind="COMPLETED">Aktif</Badge> : filled(i.key) ? <Badge kind="ASSIGNED">Kurulu</Badge> : <Badge kind="CANCELLED">Kurulmadı</Badge>}
              <span className="small muted">{NOTES[i.key]}</span>
              <Link className="small" href={`/ayarlar/entegrasyonlar/${i.slug}`}>Ayarlar</Link>
            </label>
          ))}
          <label className="inline"><input type="radio" name="provider" value="NONE" defaultChecked={!active} /> Hiçbiri (SMS gönderimini kapat)</label>
          <div><Submit className="primary">Seçimi kaydet</Submit></div>
        </form>
        <p className="small muted">Seçim değişince diğerleri kapanır, bilgileri silinmez.</p>
      </Card>
    </>
  );
}
