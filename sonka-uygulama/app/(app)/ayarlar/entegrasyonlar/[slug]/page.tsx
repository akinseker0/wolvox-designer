import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { intBySlug } from "@/lib/integrations";
import { PageHead, Card, F, Stub } from "@/components/ui";
import { Submit } from "@/components/client";
import { saveIntegration } from "@/app/actions/settings";
import { testSms } from "@/app/actions/pbx";

export default async function EntegrasyonDuzenle({ params }: { params: Promise<{ slug: string }> }) {
  await requirePerm("settings.integrations");
  const def = intBySlug((await params).slug);
  if (!def) notFound();
  const [s, banks] = await Promise.all([
    db.integrationSetting.findUnique({ where: { key: def.key } }),
    db.bankAccount.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const cfg = (s?.config ?? {}) as Record<string, unknown>;
  return (
    <>
      <PageHead title={def.label} sub={def.desc}><Link className="btn" href="/ayarlar/entegrasyonlar">Entegrasyonlara dön</Link></PageHead>
      <form action={saveIntegration}>
        <input type="hidden" name="key" value={def.key} />
        <Card>
          {def.note ? <p className="small muted">{def.note}</p> : null}
          <div className="form-grid">
            {def.fields.map((f) => {
              const val = cfg[f.k];
              if (f.secret) {
                // Gizli değer sayfaya hiç yazılmaz; yalnız kayıtlı olup olmadığı söylenir.
                return <F key={f.k} label={f.label}><input type="password" name={f.k} autoComplete="new-password" placeholder={val ? "Kayıtlı · değiştirmek için yazın" : ""} /></F>;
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
            })}
            {def.testMode ? <label className="f"><span><input type="checkbox" name="testMode" defaultChecked={s ? s.testMode : true} /> {def.testMode}</span></label> : null}
            <label className="f"><span><input type="checkbox" name="enabled" defaultChecked={s?.enabled ?? false} /> {def.label} aktif</span></label>
          </div>
          {def.group === "SMS" ? <p className="small muted">Aynı anda tek SMS sağlayıcısı aktif olur; bunu açınca diğeri kapanır.</p> : null}
          <div className="actions" style={{ marginTop: 10 }}><Submit className="primary">Kaydet</Submit></div>
        </Card>
      </form>
      {def.group === "SMS" ? (
        <Card title="Deneme SMS'i">
          <p className="small muted">Kaydedilmiş bilgilerle yazdığınız numaraya tek bir deneme mesajı gönderir (kontör düşer). Sağlayıcı aktif olmasa da denenebilir.</p>
          <form action={testSms} className="inline">
            <input type="hidden" name="key" value={def.key} />
            <input name="phone" placeholder="05xxxxxxxxx" inputMode="tel" />
            <Submit className="btn" confirm="Bu numaraya gerçek bir deneme SMS'i gönderilecek. Devam edilsin mi?">Deneme SMS'i gönder</Submit>
          </form>
          {def.fields.some((f) => f.k === "sendUrl") ? <p className="small muted" style={{ marginTop: 8 }}>Bu sağlayıcının API belgesine kopyadan ulaşılamadı; gönderim adresini sağlayıcının verdiği HTTP API belgesinden şablon olarak girin.</p> : null}
        </Card>
      ) : (
        <Stub>Bilgiler saklanıyor, ama kopyada bu servise gerçek bağlantı yok: kaydetmek {def.payment ? "ödeme linki oluşturmaz" : "dış servise istek göndermez"}.</Stub>
      )}
    </>
  );
}
