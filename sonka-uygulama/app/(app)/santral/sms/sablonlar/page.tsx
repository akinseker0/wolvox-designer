import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { BASIC_VARS } from "@/lib/pbx";
import { PageHead, Card, F, Empty } from "@/components/ui";
import { Submit } from "@/components/client";
import { SmsText } from "@/components/sms-text";
import { deleteSmsTemplate, saveSmsTemplate } from "@/app/actions/pbx";
import { SmsNav } from "../../nav";
import { KeepForm } from "@/components/keep-form";

const VARS = [...BASIC_VARS, "{bakimtarihi}"];

export default async function Sablonlar() {
  await requirePerm("sms.send");
  const rows = await db.smsTemplate.findMany({ orderBy: { title: "asc" } });
  return (
    <>
      <PageHead title="Hazır metinler" sub="Tek kişiye, toplu ve periyodik bakım SMS'lerinde seçilebilen metinler. {bakimtarihi} yalnız periyodik bakım listesinden gönderimde dolar." />
      <SmsNav active="/santral/sms/sablonlar" />
      {rows.length === 0 ? <Empty>Henüz hazır metin yok. Sık gönderdiğiniz SMS metinlerini aşağıdan ekleyin.</Empty> : rows.map((t) => (
        <Card key={t.id}>
          <KeepForm action={saveSmsTemplate} className="form-grid">
            <input type="hidden" name="id" value={t.id} />
            <F label="Başlık"><input name="title" defaultValue={t.title} required /></F>
            <F label="Metin" wide><SmsText name="body" defaultValue={t.body} vars={VARS} rows={3} required /></F>
            <div className="wide"><Submit className="primary">Kaydet</Submit></div>
          </KeepForm>
          <KeepForm action={deleteSmsTemplate} style={{ marginTop: 6 }}><input type="hidden" name="id" value={t.id} /><Submit className="sm danger" confirm="Bu metin silinsin mi?">Bu metni sil</Submit></KeepForm>
        </Card>
      ))}
      <Card title="Yeni hazır metin">
        <KeepForm action={saveSmsTemplate} className="form-grid">
          <F label="Başlık"><input name="title" placeholder="Ör. Yılbaşı kutlaması" required /></F>
          <F label="Metin" wide><SmsText name="body" vars={VARS} rows={3} required /></F>
          <div className="wide"><Submit className="primary">Ekle</Submit></div>
        </KeepForm>
      </Card>
    </>
  );
}
