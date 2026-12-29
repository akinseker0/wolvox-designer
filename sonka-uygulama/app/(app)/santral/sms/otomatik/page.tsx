import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { normPhone, showPhone } from "@/lib/format";
import { getSetting } from "@/lib/settings";
import { AUTO_EVENTS, AUTO_VARS, BASIC_VARS, D_MAINT_SMS, D_WA_REMINDER, MAINT_OFFSETS, smsProvider } from "@/lib/pbx";
import { PageHead, Card, F } from "@/components/ui";
import { Submit } from "@/components/client";
import { SmsText } from "@/components/sms-text";
import { saveAutoSms } from "@/app/actions/pbx";
import { maintenanceDueToday } from "@/lib/sms/auto";
import { SmsNav, SmsOff } from "../../nav";
import { FEATURES } from "@/lib/features";
import { jl } from "@/lib/jsonList";
import { KeepForm } from "@/components/keep-form";

const H = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => String(from + i).padStart(2, "0"));
const D_MAINT = D_MAINT_SMS;
const D_MISS_IN = "Sayın {musteri}, aramanızı kaçırdık; en kısa sürede sizi arayacağız. {firma}";
const D_MISS_OUT = "Sayın {musteri}, mesai saatlerimiz dışında aradınız; ilk iş günü sizi arayacağız. {firma} {firmatel}";
const D_SAT = "Sayın {musteri}, {isno} numaralı servisimizden memnun kaldınız mı? Görüşleriniz için {firmatel}. Servis kayıtlarınız: {hesabim} {firma}";
const D_WA = D_WA_REMINDER;

export default async function OtomatikSms() {
  await requirePerm("settings.integrations");
  const [provider, rules, partners, maint, missed, sat, wa, tests] = await Promise.all([
    smsProvider(), db.autoSmsRule.findMany(), FEATURES.partner ? db.partner.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }) : Promise.resolve([]),
    db.maintenanceSmsSetting.findFirst(), db.missedCallSmsSetting.findFirst(), db.satisfactionSmsSetting.findFirst(),
    getSetting<string>("whatsappReminderTemplate", D_WA), db.portalTestNumber.findMany({ orderBy: { phone: "asc" } }),
  ]);
  const due = await maintenanceDueToday(jl<number>(maint?.offsets).length ? jl<number>(maint?.offsets) : [-30, -7]);
  const dueCount = new Set(due.map((r) => normPhone(r.customer.phone))).size;
  const groups: [string, string][] = [["COMPANY", "Kendi müşterilerimiz"], ...partners.map((p) => [`PARTNER:${p.id}`, p.name] as [string, string])];
  return (
    <>
      <PageHead title="Otomatik SMS" sub="Müşterinin cep telefonu yoksa SMS gitmez." />
      <SmsNav active="/santral/sms/otomatik" />
      {!provider ? <SmsOff admin /> : null}
      <Card title="Ne zaman SMS gitsin?">
        <KeepForm action={saveAutoSms} className="form-grid">
          <input type="hidden" name="section" value="events" />
          {AUTO_EVENTS.map((e) => {
            const r = rules.find((x) => x.event === e.key);
            return (
              <div key={e.key} className="wide card" style={{ margin: 0 }}>
                <label className="inline"><input type="checkbox" name={`on_${e.key}`} defaultChecked={!!r?.enabled} /> <b>{e.label}</b></label>
                {/* Partner modülü kapalıyken grup seçimi yok: kendi müşterilerimiz hep dahil, eski partner seçimleri korunur */}
                {!FEATURES.partner ? ["COMPANY", ...jl(r?.groups).filter((g) => g.startsWith("PARTNER:"))].map((g) => <input key={g} type="hidden" name={`groups_${e.key}`} value={g} />) : <div className="inline small">Müşteri grubu: {groups.map(([k, l]) => <label key={k} className="inline"><input type="checkbox" name={`groups_${e.key}`} value={k} defaultChecked={r ? jl(r.groups).includes(k) : true} /> {l}</label>)}</div>}
                <SmsText name={`body_${e.key}`} defaultValue={r?.body ?? e.body} vars={e.key === "WORK_DONE" ? AUTO_VARS : AUTO_VARS.filter((x) => x !== "{degerlendirme}")} rows={2} />
                {e.key === "WORK_DONE" ? <p className="small muted">{"{degerlendirme}"}: müşterinin servisi 1-5 yıldızla değerlendireceği bağlantı. Programın internet adresi tanımlı değilse boş kalır.</p> : null}
              </div>
            );
          })}
          <div className="wide"><Submit className="primary">Kaydet</Submit></div>
        </KeepForm>
      </Card>
      <Card title="Periyodik bakım SMS'i">
        <KeepForm action={saveAutoSms} className="form-grid">
          <input type="hidden" name="section" value="maintenance" />
          <label className="wide inline"><input type="checkbox" name="enabled" defaultChecked={!!maint?.enabled} /> Otomatik gönderim açık</label>
          <div className="wide inline small">Ne zaman gitsin? {MAINT_OFFSETS.map(([o, l]) => <label key={o} className="inline"><input type="checkbox" name="offsets" value={o} defaultChecked={maint ? jl<number>(maint.offsets).includes(o) : o === -30 || o === -7} /> {l}</label>)}</div>
          <F label="Gönderim saati"><select name="hour" defaultValue={String(maint?.hour ?? 10).padStart(2, "0")}>{H(8, 20).map((h) => <option key={h} value={h}>{h}:00</option>)}</select></F>
          <F label="Mesaj" wide><SmsText name="template" defaultValue={maint?.template ?? D_MAINT} vars={[...BASIC_VARS, "{bakimtarihi}"]} rows={2} /></F>
          <p className="wide small"><b>Seçili zamanlara göre bugün {dueCount} müşteriye gidecek</b>{maint?.enabled ? ` (saat ${String(maint.hour).padStart(2, "0")}:00'dan sonra)` : " (otomatik gönderim kapalı)"}.</p>
          <p className="wide small muted">Her zaman dilimi için bir kez; yalnız kendi müşterilerimiz. Bu metin periyodik bakım listesindeki SMS düğmesinde de hazır gelir.</p>
          <div className="wide"><Submit className="primary">Kaydet</Submit></div>
        </KeepForm>
      </Card>
      {FEATURES.santral ? (
      <Card title="Kaçan çağrı SMS'i">
        <KeepForm action={saveAutoSms} className="form-grid">
          <input type="hidden" name="section" value="missed" />
          <label className="wide inline"><input type="checkbox" name="enabled" defaultChecked={!!missed?.enabled} /> Kaçan çağrılara SMS gönderilsin</label>
          <F label="Mesai başlangıcı"><select name="workStart" defaultValue={missed?.workStart ?? "09"}>{H(0, 23).map((h) => <option key={h} value={h}>{h}:00</option>)}</select></F>
          <F label="Mesai bitişi"><select name="workEnd" defaultValue={missed?.workEnd ?? "18"}>{H(1, 24).map((h) => <option key={h} value={h}>{h}:00</option>)}</select></F>
          <label className="inline"><input type="checkbox" name="saturdayOff" defaultChecked={!!missed?.saturdayOff} /> Cumartesi mesai dışı</label>
          <label className="inline"><input type="checkbox" name="sundayOff" defaultChecked={missed ? missed.sundayOff : true} /> Pazar mesai dışı</label>
          <F label="Mesai içinde" wide><SmsText name="templateInHours" defaultValue={missed?.templateInHours ?? D_MISS_IN} vars={BASIC_VARS} rows={2} /></F>
          <F label="Mesai dışında" wide><SmsText name="templateOutHours" defaultValue={missed?.templateOutHours ?? D_MISS_OUT} vars={BASIC_VARS} rows={2} /></F>
          <p className="wide small muted">3 dakika içinde geri dönülürse ya da müşteri tekrar arayıp görüşülürse gitmez; aynı numaraya 12 saatte en fazla bir; yalnız cep numaralarına.</p>
          <div className="wide"><Submit className="primary">Kaydet</Submit></div>
        </KeepForm>
      </Card>
      ) : null}
      <Card title="Memnuniyet SMS'i">
        <KeepForm action={saveAutoSms} className="form-grid">
          <input type="hidden" name="section" value="satisfaction" />
          <label className="wide inline"><input type="checkbox" name="enabled" defaultChecked={!!sat?.enabled} /> Servis tamamlanınca ertesi gün memnuniyet SMS'i gönderilsin</label>
          <F label="Gönderim saati"><select name="hour" defaultValue={String(sat?.delayHours ?? 11).padStart(2, "0")}>{H(8, 20).map((h) => <option key={h} value={h}>{h}:00</option>)}</select></F>
          <F label="Mesaj" wide><SmsText name="template" defaultValue={sat?.template ?? D_SAT} vars={[...BASIC_VARS, "{isno}"]} rows={2} /></F>
          <p className="wide small muted">{FEATURES.partner ? "Partner müşterileri hariç, aynı" : "Aynı"} müşteriye günde bir.</p>
          <div className="wide"><Submit className="primary">Kaydet</Submit></div>
        </KeepForm>
      </Card>
      <Card title="Borç hatırlatma mesajı (WhatsApp)">
        <KeepForm action={saveAutoSms} className="form-grid">
          <input type="hidden" name="section" value="whatsapp" />
          <F label="Mesaj" wide><SmsText name="template" defaultValue={wa} vars={["{musteri}", "{tutar}", "{isno}", "{iban}", "{firma}", "{firmatel}"]} rows={4} /></F>
          <p className="wide small muted">IBAN Ayarlar → Genel'den gelir; IBAN yoksa {"{iban}"} geçen satır gönderilmez.</p>
          <div className="wide"><Submit className="primary">Kaydet</Submit></div>
        </KeepForm>
      </Card>
      <Card title="Müşteri portalı deneme girişi">
        <KeepForm action={saveAutoSms} className="form-grid">
          <input type="hidden" name="section" value="portal" />
          <F label="Deneme numaraları (her satıra bir, en fazla 20, kayıtlı müşteriye ait)" wide><textarea name="phones" rows={4} defaultValue={tests.map((t) => showPhone(t.phone)).join("\n")} /></F>
          <div className="wide"><Submit className="primary">Deneme numaralarını kaydet</Submit></div>
        </KeepForm>
      </Card>
    </>
  );
}
