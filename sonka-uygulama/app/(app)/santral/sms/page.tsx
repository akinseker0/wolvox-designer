import Link from "next/link";
import { loadGroupOptions } from "@/lib/customerGroups";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { showPhone } from "@/lib/format";
import { BASIC_VARS, smsProvider } from "@/lib/pbx";
import { PageHead, Card, F, Stub } from "@/components/ui";
import { Submit } from "@/components/client";
import { CustomerPick } from "@/components/customer-pick";
import { SmsText } from "@/components/sms-text";
import { SmsRecipients } from "@/components/sms-recipients";
import { bulkSmsTargets, BULK_SMS_MAX } from "@/lib/smsTargets";
import { sendSms } from "@/app/actions/pbx";
import { FEATURES } from "@/lib/features";
import { SmsNav, SmsOff } from "../nav";
import { KeepForm } from "@/components/keep-form";

type SP = { mod?: string; mq?: string; customerId?: string; sablon?: string; grup?: string; il?: string; ilce?: string; liste?: string; mgrup?: string; ok1?: string; ok2?: string; ok3?: string };

export default async function SmsGonder({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("sms.send");
  const sp = await searchParams;
  const provider = await smsProvider();
  const mode = sp.mod === "BULK" || sp.mod === "ALL" ? sp.mod : "MANUAL";
  const [templates, partners, picked] = await Promise.all([
    db.smsTemplate.findMany({ orderBy: { title: "asc" } }),
    FEATURES.partner ? db.partner.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }) : Promise.resolve([]),
    sp.customerId ? db.customer.findUnique({ where: { id: sp.customerId }, select: { id: true, name: true, phone: true } }) : null,
  ]);
  const tpl = templates.find((t) => t.id === sp.sablon);
  const groupOpts = mode === "BULK" ? await loadGroupOptions(db) : [];
  // [MÜŞTERİ 2026-12-25] toplu gönderimde alıcılar işaretli liste olarak görünür (components/sms-recipients.tsx)
  const filt = { grup: sp.grup ?? "", il: sp.il ?? "", ilce: sp.ilce ?? "", mgrup: sp.mgrup ?? "", ok1: sp.ok1 ?? "", ok2: sp.ok2 ?? "", ok3: sp.ok3 ?? "" };
  const listed = mode !== "MANUAL" && (sp.liste || mode === "ALL") ? await bulkSmsTargets(mode, filt) : null;
  const cities = mode === "BULK" ? await db.customerAddress.findMany({ where: { deletedAt: null }, distinct: ["city", "district"], select: { city: true, district: true }, orderBy: [{ city: "asc" }, { district: "asc" }] }) : [];
  const tabs: [string, string][] = [["MANUAL", "Tek kişiye"], ["BULK", "Toplu (seçerek)"], ["ALL", "Tüm müşterilere"]];
  return (
    <>
      <PageHead title="SMS gönder" sub={provider ? `Gönderen: ${provider.label} (firmanın gönderici başlığıyla)` : undefined} />
      <SmsNav active="/santral/sms" />
      {!provider ? <SmsOff admin={can(u, "settings.integrations")} />  : null}
      {provider ? (
        <>
          <div className="tabs">{tabs.map(([k, l]) => <Link key={k} href={`?mod=${k}`} className={mode === k ? "on" : ""}>{l}</Link>)}</div>
          {mode === "MANUAL" ? (
            <Card title="Müşteri (isteğe bağlı)">
              {picked ? <p>{picked.name} · {showPhone(picked.phone)} <Link className="small" href="?mod=MANUAL">Değiştir</Link></p> : <CustomerPick path="/santral/sms" q={sp.mq} keep={{ mod: "MANUAL", sablon: sp.sablon }} />}
            </Card>
          ) : null}
          {mode === "BULK" ? (
            <Card title="Alıcılar">
              <form className="form-grid" id="sms-filter">
                <input type="hidden" name="mod" value="BULK" /><input type="hidden" name="liste" value="1" />
                {FEATURES.partner ? <F label="Müşteri grubu"><select name="grup" defaultValue={sp.grup ?? "COMPANY"}><option value="COMPANY">Kendi müşterilerimiz</option>{partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></F> : null}
                {groupOpts.length ? <F label="Müşteri grubu"><select name="mgrup" defaultValue={sp.mgrup ?? ""}><option value="">Tümü</option><option value="-">Grupsuz</option>{groupOpts.map((g) => <option key={g.id} value={g.id}>{g.path}</option>)}</select></F> : null}
                <F label="Özel kod 1"><input name="ok1" defaultValue={sp.ok1 ?? ""} maxLength={20} /></F>
                <F label="İl"><select name="il" defaultValue={sp.il ?? ""}><option value="">Tümü</option>{[...new Set(cities.map((c) => c.city))].map((c) => <option key={c} value={c}>{c}</option>)}</select></F>
                <F label="İlçe"><select name="ilce" defaultValue={sp.ilce ?? ""}><option value="">Tümü</option>{cities.filter((c) => !sp.il || c.city === sp.il).map((c) => <option key={c.city + c.district} value={c.district}>{c.district}</option>)}</select></F>
                <div className="wide"><button className="btn">Alıcıları listele</button></div>
              </form>
            </Card>
          ) : null}
          <Card title="Mesaj">
            <form className="inline" style={{ marginBottom: 8 }}>
              <input type="hidden" name="mod" value={mode} />{sp.customerId ? <input type="hidden" name="customerId" value={sp.customerId} /> : null}
              {mode === "BULK" ? <><input type="hidden" name="liste" value={sp.liste ?? ""} /><input type="hidden" name="grup" value={sp.grup ?? ""} /><input type="hidden" name="il" value={sp.il ?? ""} /><input type="hidden" name="ilce" value={sp.ilce ?? ""} /><input type="hidden" name="mgrup" value={sp.mgrup ?? ""} /><input type="hidden" name="ok1" value={sp.ok1 ?? ""} /><input type="hidden" name="ok2" value={sp.ok2 ?? ""} /><input type="hidden" name="ok3" value={sp.ok3 ?? ""} /></> : null}
              <select name="sablon" defaultValue={sp.sablon ?? ""}><option value="">Boş mesaj (kendim yazacağım)</option>{templates.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}</select>
              <button className="btn sm">Hazır metni getir</button>
            </form>
            {mode === "MANUAL" ? (
              <KeepForm action={sendSms} className="form-grid">
                <input type="hidden" name="mode" value={mode} />
                <input type="hidden" name="customerId" value={picked?.id ?? ""} /><F label={picked ? "Farklı numara (boşsa müşterinin cebi)" : "Cep telefonu"}><input name="phone" placeholder="05xxxxxxxxx" /></F>
                <F label="Mesaj" wide><SmsText name="message" key={tpl?.id ?? "bos"} defaultValue={tpl?.body ?? ""} vars={BASIC_VARS} required /></F>
                <div className="wide"><Submit className="primary">SMS gönder</Submit></div>
              </KeepForm>
            ) : listed?.tooMany ? <p className="small warn">Liste {BULK_SMS_MAX} kişiyi aşıyor; süzgeci daraltın.</p> : listed ? (
              <SmsRecipients filterFormId="sms-filter" action={sendSms} keep={{ mode, ...filt }} staleText="Süzgeç değişti. Alıcılar için önce Alıcıları listele'ye basın."
                columns={["Ad Soyad", "Telefon"]} targets={listed.targets.map((r) => ({ id: r.id, cells: [r.name, showPhone(r.phone)] }))}
                skipped={listed.skipped.map((x) => ({ ...x, phone: x.phone ? showPhone(x.phone) : "" }))}>
                <F label="Mesaj" wide><SmsText name="message" key={tpl?.id ?? "bos"} defaultValue={tpl?.body ?? ""} vars={BASIC_VARS} required /></F>
                <p className="small muted">Ticari ileti içeren toplu mesajlar için alıcıların İYS onayı gerekir.</p>
              </SmsRecipients>
            ) : <p className="small muted">Önce alıcıları listeleyin.</p>}
          </Card>
        </>
      ) : null}
    </>
  );
}
