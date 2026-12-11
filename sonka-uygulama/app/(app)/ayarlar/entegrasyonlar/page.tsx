import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { INTEGRATIONS, PAY_KEYS } from "@/lib/integrations";
import { PageHead, Card, Badge, Stub } from "@/components/ui";
import { Submit } from "@/components/client";
import { setDefaultPayProvider } from "@/app/actions/settings";

export default async function Entegrasyonlar() {
  await requirePerm("settings.integrations");
  const rows = await db.integrationSetting.findMany();
  const by = new Map(rows.map((r) => [r.key, r]));
  const filled = (key: string) => Object.values((by.get(key)?.config ?? {}) as Record<string, unknown>).some((v) => v !== "" && v != null);
  const groups = [...new Set(INTEGRATIONS.map((i) => i.group))];
  const payOn = PAY_KEYS.filter((k) => by.get(k)?.enabled);
  return (
    <>
      <PageHead title="Entegrasyonlar" sub="Gizli bilgiler kaydedildikten sonra ekranda gösterilmez; değiştirmek için yeniden yazılır." />
      <Stub>Bu ekranlar bağlantı bilgilerini saklıyor ama kopyada hiçbir dış servise bağlanmıyor: SMS, e-posta, e-Fatura, ödeme linki ve haritalar gerçek istek göndermez. "Bağlantıyı test et" de bu yüzden yok.</Stub>
      {groups.map((g) => (
        <Card key={g} title={g}>
          <div className="cards">
            {INTEGRATIONS.filter((i) => i.group === g).map((i) => {
              const s = by.get(i.key);
              return (
                <div key={i.key} className="card">
                  <div className="inline"><b>{i.label}</b>{s?.enabled ? <Badge kind="COMPLETED">Aktif</Badge> : <Badge kind="CANCELLED">Pasif</Badge>}{s?.isDefault ? <Badge kind="ASSIGNED">Varsayılan</Badge> : null}</div>
                  <span className="small muted">{i.desc}</span>
                  <span className="small">{s?.enabled ? (s.testMode && i.testMode ? "Test ortamında" : "Kurulu") : filled(i.key) ? "Bilgiler girili, pasif" : "Kurulmadı"}</span>
                  <div><Link className="btn sm" href={`/ayarlar/entegrasyonlar/${i.slug}`}>Düzenle</Link></div>
                </div>
              );
            })}
          </div>
          {g === "Online tahsilat" ? (
            <form action={setDefaultPayProvider} className="inline">
              <b>Varsayılan ödeme sağlayıcısı:</b>
              {INTEGRATIONS.filter((i) => i.payment).map((i) => (
                <label key={i.key} className="inline small"><input type="radio" name="provider" value={i.key} defaultChecked={!!by.get(i.key)?.isDefault} disabled={!by.get(i.key)?.enabled} /> {i.label.replace(" online tahsilat", "")}{by.get(i.key)?.enabled ? "" : " (kapalı)"}</label>
              ))}
              <Submit className="sm" >Varsayılanı kaydet</Submit>
              {!payOn.length ? <span className="small warn">Açık sağlayıcı yok; önce birini açın.</span> : null}
            </form>
          ) : null}
          {g === "Diğer" ? <p className="small muted">Santral (tıkla-ara ve kayıtlar) ayarları Santral bölümündedir; o bölüm kopyada henüz yok.</p> : null}
        </Card>
      ))}
    </>
  );
}
