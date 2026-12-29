import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { intBySlug, type IntField } from "@/lib/integrations";
import { PageHead, Card, F, Stub } from "@/components/ui";
import { Submit, PasswordInput, ShowByProvider } from "@/components/client";
import { saveIntegration } from "@/app/actions/settings";
import { checkSmsProvider, testSms } from "@/app/actions/pbx";
import { LOG_PROVIDER } from "@/lib/sms/deliver";
import { nbsp, showPhone } from "@/lib/format";
import { testPaymentProvider } from "@/app/actions/pay";
import { testMapsKey } from "@/app/actions/maps";
import { testEinvoice } from "@/app/actions/efatura";
import { yzDeneAction } from "@/app/actions/sor";
import { PAY_STATUS } from "@/lib/pay/core";
import { tl } from "@/lib/format";
import type { PaymentProvider } from "@prisma/client";
import { KeepForm } from "@/components/keep-form";

const GEO_LABEL = { EXACT: "Kapı düzeyinde (kesin)", STREET: "Sokak düzeyinde", NEIGHBORHOOD: "Mahalle düzeyinde", DISTRICT: "İlçe düzeyinde (yaklaşık)", NONE: "Konumu yok" } as const;
const PAY_OF: Record<string, PaymentProvider> = { ODEAL_PAY: "ODEAL", PAYTR: "PAYTR", IYZICO: "IYZICO" };

export default async function EntegrasyonDuzenle({ params }: { params: Promise<{ slug: string }> }) {
  await requirePerm("settings.integrations");
  const def = intBySlug((await params).slug);
  if (!def) notFound();
  const provider = PAY_OF[def.key];
  const smsLogs = def.group === "SMS" && LOG_PROVIDER[def.key] ? await db.smsLog.findMany({ where: { provider: LOG_PROVIDER[def.key] as never }, orderBy: { createdAt: "desc" }, take: 20, select: { id: true, createdAt: true, kind: true, to: true, status: true, error: true } }) : [];
  const [s, banks, geo, recent] = await Promise.all([
    db.integrationSetting.findUnique({ where: { key: def.key } }),
    db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" } }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    def.key === "GOOGLE_MAPS" ? db.customerAddress.groupBy({ by: ["geoPrecision"], where: { deletedAt: null }, _count: { _all: true } }) : Promise.resolve([]),
    provider ? db.paymentAttempt.findMany({ where: { provider }, orderBy: { createdAt: "desc" }, take: 10, include: { link: { select: { id: true, customer: { select: { name: true } } } } } }) : Promise.resolve([]),
  ]);
  const cfg = (s?.config ?? {}) as Record<string, unknown>;
  const field = (f: IntField) => {
              const val = cfg[f.k];
              if (f.secret) {
                // Gizli değer sayfaya hiç yazılmaz; yalnız kayıtlı olup olmadığı söylenir.
                return <F key={f.k} label={f.label}><PasswordInput name={f.k} autoComplete="new-password" placeholder={val ? "Kayıtlı · değiştirmek için yazın" : ""} /></F>;
              }
              if (f.type === "bank") return (
                <F key={f.k} label={f.label}><select name={f.k} defaultValue={(val as string) ?? ""}><option value="">Seçin</option>{banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></F>
              );
              if (f.type === "select") return (
                <F key={f.k} label={f.label}><select name={f.k} defaultValue={(val as string) || f.def || ""}>{f.options!.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></F>
              );
              return (
                <F key={f.k} label={f.label}>
                  <input name={f.k} type={f.type === "number" ? "number" : "text"} step="any" defaultValue={val != null && val !== "" ? String(val) : f.def ?? ""} />
                  {f.hint ? <small className="muted">{f.hint}</small> : null}
                </F>
              );
  };
  if (def.key === "EFATURA") return <EfaturaForm def={def} s={s} cfg={cfg} field={field} />;
  return (
    <>
      <PageHead title={def.label} sub={def.desc}><Link className="btn" href="/ayarlar/entegrasyonlar">Entegrasyonlara dön</Link></PageHead>
      <KeepForm action={saveIntegration}>
        <input type="hidden" name="key" value={def.key} />
        <Card>
          {def.note ? <p className="small muted">{def.note}</p> : null}
          <div className="form-grid">
            {def.fields.map(field)}
            {def.testMode ? <label className="f"><span><input type="checkbox" name="testMode" defaultChecked={s ? s.testMode : true} /> {def.testMode}</span></label> : null}
            <label className="f"><span><input type="checkbox" name="enabled" defaultChecked={s?.enabled ?? false} /> {def.label} aktif</span></label>
          </div>
          {def.group === "SMS" ? <p className="small muted">Aynı anda tek SMS sağlayıcısı aktif olur; bunu açınca diğeri kapanır.</p> : null}
          <div className="actions" style={{ marginTop: 10 }}><Submit className="primary">Kaydet</Submit></div>
        </Card>
      </KeepForm>
      {def.group === "SMS" ? (
        <>
        <Card title="Bağlantıyı test et">
          <p className="small muted">{def.key === "ILETIMERKEZI" ? "Kayıtlı bilgilerle hesaba bağlanır; bakiyeyi ve onaylı SMS başlıklarını gösterir. SMS gitmez, kontör düşmez." : "Bu sağlayıcıda SMS göndermeden bağlantı testi yok; aşağıdaki deneme SMS'ini kullanın."}</p>
          {def.key === "ILETIMERKEZI" ? <KeepForm action={checkSmsProvider}><input type="hidden" name="key" value={def.key} /><Submit className="btn">Bağlantıyı test et</Submit></KeepForm> : null}
        </Card>
        <Card title="Son gönderimler">
          {smsLogs.length === 0 ? <p className="small muted">Bu sağlayıcıdan gönderim yok.</p> : (
            <div className="tbl-wrap"><table><thead><tr><th>Zaman</th><th>Tür</th><th>Numara</th><th>Durum</th></tr></thead>
              <tbody>{smsLogs.map((l) => <tr key={l.id}><td>{nbsp(l.createdAt.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" }))}</td><td>{l.kind}</td><td>{showPhone(l.to)}</td><td>{l.status}{l.error ? <div className="small muted">{l.error}</div> : null}</td></tr>)}</tbody>
            </table></div>
          )}
          <p className="small muted"><Link href="/santral/sms/gecmis">Tüm SMS geçmişi</Link></p>
        </Card>
        <Card title="Deneme SMS'i">
          <p className="small muted">Kaydedilmiş bilgilerle yazdığınız numaraya tek bir deneme mesajı gönderir (kontör düşer). Sağlayıcı aktif olmasa da denenebilir.</p>
          <KeepForm action={testSms} className="inline">
            <input type="hidden" name="key" value={def.key} />
            <input name="phone" placeholder="05xxxxxxxxx" inputMode="tel" />
            <Submit className="btn" confirm="Bu numaraya gerçek bir deneme SMS'i gönderilecek. Devam edilsin mi?">Deneme SMS'i gönder</Submit>
          </KeepForm>
          {def.fields.some((f) => f.k === "sendUrl") ? <p className="small muted" style={{ marginTop: 8 }}>Bu sağlayıcının API belgesine kopyadan ulaşılamadı; gönderim adresini sağlayıcının verdiği HTTP API belgesinden şablon olarak girin.</p> : null}
        </Card>
        </>
      ) : provider ? (
        <>
          <Card title="Bağlantıyı dene">
            <p className="small muted">Kayıtlı bilgilerle {def.label.replace(" online tahsilat", "")} hesabına bağlanmayı dener; ödeme ya da para hareketi oluşturmaz.
              Yeni kurulumda önce test kutusu işaretliyken deneyin, sağlayıcının test kartıyla bir ödeme yapın, sonra canlıya alın.</p>
            <KeepForm action={testPaymentProvider} className="inline"><input type="hidden" name="provider" value={provider} /><Submit className="btn">Bağlantıyı dene</Submit></KeepForm>
          </Card>
          <Card title="Son ödeme denemeleri">
            {recent.length === 0 ? <p className="small muted">Henüz yok.</p> : (
              <div className="tscroll"><table className="table"><thead><tr><th>Zaman</th><th>Müşteri</th><th className="r">Tutar</th><th>Durum</th><th>Not</th></tr></thead><tbody>
                {recent.map((a) => (
                  <tr key={a.id}>
                    <td><Link href={`/finans/odeme-linki/${a.link.id}`}>{nbsp(a.createdAt.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" }))}</Link></td>
                    <td>{a.link.customer.name}</td><td className="r">{tl(a.amount)}</td>
                    <td>{PAY_STATUS[a.status]}{a.testMode ? " · TEST" : ""}</td><td className="small">{a.failReason ?? a.providerPaymentNo ?? ""}</td>
                  </tr>
                ))}
              </tbody></table></div>
            )}
          </Card>
        </>
      ) : def.key === "YAPAY_ZEKA" ? (
        <Card title="Servisleri dene">
          <p className="small muted">Kayıtlı anahtarlarla her servise örnek bir soru sorar ve cevap süresini gösterir. Firmanın hiçbir verisi gönderilmez. Anahtarı yanlış ya da kotası dolmuş servis burada görünür.</p>
          <KeepForm action={yzDeneAction}><Submit className="btn">Servisleri dene</Submit></KeepForm>
        </Card>
      ) : def.key === "GOOGLE_MAPS" ? (
        <>
          <Card title="Sunucu anahtarını test et">
            <p className="small muted">Kayıtlı sunucu anahtarıyla sabit bir deneme adresini Google'da arar; müşteri bilgisi gönderilmez.</p>
            <KeepForm action={testMapsKey} className="inline"><Submit className="btn">Sunucu anahtarını test et</Submit></KeepForm>
          </Card>
          <Card title="Müşteri konumlarının doğruluğu">
            <div className="tscroll"><table className="table"><thead><tr><th>Doğruluk</th><th className="r">Adres</th></tr></thead><tbody>
              {(["EXACT", "STREET", "NEIGHBORHOOD", "DISTRICT", "NONE"] as const).map((k) => (
                <tr key={k}><td>{GEO_LABEL[k]}</td><td className="r">{geo.find((g) => g.geoPrecision === k)?._count._all ?? 0}</td></tr>
              ))}
            </tbody></table></div>
            <p className="small muted" style={{ marginTop: 8 }}>Müşteri kartında &quot;Adresten bul&quot; ile tek tek yeniden aranabilir.</p>
          </Card>
        </>
      ) : (
        <Stub>Bilgiler saklanıyor, ama bu servise henüz gerçek bağlantı yok: kaydetmek dış servise istek göndermez.</Stub>
      )}
    </>
  );
}

/** e-Fatura ayarları: genel ayarlar, seçili entegratörün bilgileri ve e-İrsaliye ayrı bölümlerde; teknik adresler "Gelişmiş" altında. */
function EfaturaForm({ def, s, cfg, field }: { def: NonNullable<ReturnType<typeof intBySlug>>; s: { enabled: boolean; testMode: boolean } | null; cfg: Record<string, unknown>; field: (f: IntField) => React.ReactNode }) {
  const prov = cfg.provider === "EDM" ? "EDM" : "BIRFATURA";
  const of = (sec: IntField["sec"], adv = false) => def.fields.filter((f) => f.sec === sec && !!f.adv === adv);
  const adv = (sec: IntField["sec"]) => of(sec, true).length ? (
    <details style={{ marginTop: 10 }}><summary>Gelişmiş (servis adresleri)</summary><div className="form-grid" style={{ marginTop: 8 }}>{of(sec, true).map(field)}</div></details>
  ) : null;
  return (
    <>
      <PageHead title={def.label} sub={def.desc}><Link className="btn" href="/ayarlar/entegrasyonlar">Entegrasyonlara dön</Link></PageHead>
      <KeepForm action={saveIntegration}>
        <input type="hidden" name="key" value={def.key} />
        <ShowByProvider />
        <Card title="Genel ayarlar">
          {def.note ? <p className="small muted">{def.note}</p> : null}
          <div className="form-grid">
            {of("genel").map(field)}
            <label className="f"><span><input type="checkbox" name="testMode" defaultChecked={s ? s.testMode : true} /> {def.testMode}</span></label>
            <label className="f"><span><input type="checkbox" name="enabled" defaultChecked={s?.enabled ?? false} /> {def.label} aktif</span></label>
          </div>
        </Card>
        <div data-prov="BIRFATURA" hidden={prov !== "BIRFATURA"}>
          <Card title="BirFatura bilgileri"><div className="form-grid">{of("BIRFATURA").map(field)}</div>{adv("BIRFATURA")}</Card>
        </div>
        <div data-prov="EDM" hidden={prov !== "EDM"}>
          <Card title="EDM bilgileri"><div className="form-grid">{of("EDM").map(field)}</div>{adv("EDM")}</Card>
        </div>
        <Card title="e-İrsaliye">
          <div className="form-grid">{of("irs").map(field)}</div>
          <div data-prov="EDM" hidden={prov !== "EDM"}><div className="form-grid" style={{ marginTop: 8 }}>{of("irs-EDM").map(field)}</div>{adv("irs-EDM")}</div>
          <div className="actions" style={{ marginTop: 10 }}><Submit className="primary">Kaydet</Submit></div>
        </Card>
      </KeepForm>
      <Card title="Bağlantıyı test et">
        <p className="small muted">Kayıtlı bilgilerle seçili entegratöre bağlanır ve kalan kontörü gösterir; fatura göndermez, kontör harcamaz.
          Önce &quot;Entegratörün test ortamı&quot; işaretliyken deneyin. Kaydetmeden önce yapılan değişiklikler denenmez.</p>
        <KeepForm action={testEinvoice} className="inline"><Submit className="btn">Bağlantıyı test et</Submit></KeepForm>
        <p className="small muted" style={{ marginTop: 8 }}>EDM ile canlıda fatura numarasını Sonka verir: Ayarlar &gt; <Link href="/ayarlar/belge-numaralari">Belge numaraları</Link>&apos;ndaki e-Fatura ve e-Arşiv sayaçlarının 3 harflik serisi EDM&apos;de tanımlı seriyle aynı olmalı. BirFatura numarayı kendisi verir.</p>
      </Card>
    </>
  );
}
