import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { INTEGRATIONS, PAY_KEYS } from "@/lib/integrations";
import { PageHead, Card, Badge, Stub } from "@/components/ui";
import { pbxInfo } from "@/lib/pbx";
import { FEATURES } from "@/lib/features";
import { PAY_STATUS } from "@/lib/pay/core";
import { nbsp, tl } from "@/lib/format";
import { Submit } from "@/components/client";
import { setDefaultPayProvider } from "@/app/actions/settings";
import { KeepForm } from "@/components/keep-form";

/** Aktif bağlantıdan ilgili ekrana kısa yol (16-ayarlar.md satır 46) */
const SHORTCUT: Record<string, [string, string]> = { SMS: ["/santral/sms", "SMS ekranı"], "Online tahsilat": ["/finans/alacaklar", "Ödeme linkleri"], Fatura: ["/fatura", "Faturalar"] };
const ONE_SHORTCUT: Record<string, [string, string]> = { GOOGLE_MAPS: ["/is-emirleri/harita", "Servis haritası"] };
const PROVIDER_LABEL: Record<string, string> = { ODEAL: "Ödeal", PAYTR: "PayTR", IYZICO: "iyzico" };

export default async function Entegrasyonlar() {
  await requirePerm("settings.integrations");
  const [rows, pbx, payments] = await Promise.all([
    db.integrationSetting.findMany(),
    pbxInfo(),
    db.paymentAttempt.findMany({ orderBy: { createdAt: "desc" }, take: 15, include: { link: { select: { id: true, customer: { select: { name: true } } } } } }),
  ]);
  const by = new Map(rows.map((r) => [r.key, r]));
  const filled = (key: string) => Object.values((by.get(key)?.config ?? {}) as Record<string, unknown>).some((v) => v !== "" && v != null);
  const groups = [...new Set(INTEGRATIONS.map((i) => i.group))];
  const payOn = PAY_KEYS.filter((k) => by.get(k)?.enabled);
  return (
    <>
      <PageHead title="Entegrasyonlar" sub="Gizli bilgiler kaydedildikten sonra ekranda gösterilmez; değiştirmek için yeniden yazılır." />
      <Stub>SMS sağlayıcıları ve online tahsilat gerçek istek gönderir; Google Haritalar adresten konum bulur. e-Fatura / e-Arşiv &quot;Entegratöre gönder&quot; seçiliyken BirFatura ya da EDM&apos;ye bağlanır. E-posta (SMTP) açıkken teklif PDF ekiyle e-postayla gönderilir.</Stub>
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
                  <div className="inline">
                    <Link className="btn sm" href={`/ayarlar/entegrasyonlar/${i.slug}`}>Düzenle</Link>
                    {s?.enabled && (ONE_SHORTCUT[i.key] ?? SHORTCUT[g]) ? <Link className="btn sm" href={(ONE_SHORTCUT[i.key] ?? SHORTCUT[g])[0]}>{(ONE_SHORTCUT[i.key] ?? SHORTCUT[g])[1]}</Link> : null}
                  </div>
                </div>
              );
            })}
          </div>
          {g === "Online tahsilat" ? (
            <KeepForm action={setDefaultPayProvider} className="inline">
              <b>Varsayılan ödeme sağlayıcısı:</b>
              {INTEGRATIONS.filter((i) => i.payment).map((i) => (
                <label key={i.key} className="inline small"><input type="radio" name="provider" value={i.key} defaultChecked={!!by.get(i.key)?.isDefault} disabled={!by.get(i.key)?.enabled} /> {i.label.replace(" online tahsilat", "")}{by.get(i.key)?.enabled ? "" : " (kapalı)"}</label>
              ))}
              <Submit className="sm" >Varsayılanı kaydet</Submit>
              {!payOn.length ? <span className="small warn">Açık sağlayıcı yok; önce birini açın.</span> : null}
            </KeepForm>
          ) : null}
          {g === "Online tahsilat" ? (
            <div style={{ marginTop: 12 }}>
              <h3>Son online ödemeler</h3>
              {payments.length === 0 ? <p className="small muted">Henüz yok.</p> : (
                <div className="tscroll"><table className="table"><thead><tr><th>Zaman</th><th>Müşteri</th><th>Sağlayıcı</th><th className="r">Tutar</th><th>Durum</th><th>Ödeme no</th></tr></thead><tbody>
                  {payments.map((a) => (
                    <tr key={a.id}>
                      <td><Link href={`/finans/odeme-linki/${a.link.id}`}>{nbsp(a.createdAt.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" }))}</Link></td>
                      <td>{a.link.customer.name}</td><td>{PROVIDER_LABEL[a.provider] ?? a.provider}</td><td className="r">{tl(a.amount)}</td>
                      <td>{PAY_STATUS[a.status]}{a.testMode ? " · TEST" : ""}</td><td className="small">{a.providerPaymentNo ?? a.failReason ?? ""}</td>
                    </tr>
                  ))}
                </tbody></table></div>
              )}
            </div>
          ) : null}
          {g === "Diğer" && FEATURES.santral ? (
            <div className="cards" style={{ marginTop: 12 }}>
              <div className="card">
                <div className="inline"><b>Santral (tıkla-ara)</b>{pbx.active ? <Badge kind="COMPLETED">Aktif</Badge> : <Badge kind="CANCELLED">Pasif</Badge>}</div>
                <span className="small muted">Tıkla-ara, gelen arama kayıtları ve ses kayıtları. Ayarları Santral bölümündedir.</span>
                <span className="small">{pbx.active ? "Kurulu" : pbx.setting ? "Bilgiler girili, pasif" : "Kurulmadı"}</span>
                <div className="inline"><Link className="btn sm" href="/santral/ayarlar">Düzenle</Link>{pbx.active ? <Link className="btn sm" href="/santral">Santral</Link> : null}</div>
              </div>
            </div>
          ) : null}
        </Card>
      ))}
    </>
  );
}
