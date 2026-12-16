import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { invoiceLookFull } from "@/lib/bank";
import { DESIGN_COLS, DESIGN_FIELDS, DESIGN_LOGO, DESIGN_LOGO_SIZE, DESIGN_SIZES, DESIGN_TEMPLATES } from "@/lib/invoiceDesign";
import { PageHead, Card } from "@/components/ui";
import { Submit } from "@/components/client";
import { saveInvoiceDesign } from "@/app/actions/invoices";
import { PreviewFrame } from "./preview";

export const metadata = { title: "Fatura tasarımı" };

/** Müşteri isteği 6a.5 ve 6a.6: fatura çıktısını uygulamadan tasarlama. Sağdaki önizleme kaydetmeden yenilenir. */
export default async function FaturaTasarimi() {
  await requirePerm("settings.general");
  const [look, banks, hasInvoice] = await Promise.all([
    invoiceLookFull(),
    db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" }, iban: { not: null }, closedAt: null }, orderBy: { name: "asc" }, select: { id: true, name: true, currency: true } }),
    db.invoice.count({ where: { direction: "GIDEN" } }),
  ]);
  const opts = (o: Record<string, string>) => Object.entries(o).map(([k, v]) => <option key={k} value={k}>{v}</option>);
  return (
    <>
      <PageHead title="Fatura tasarımı" sub="Sonka'nın fatura PDF'i ve yazdırma görünümü bu ayarlarla çıkar. Sağdaki önizleme kaydetmeden yenilenir." />
      <div className="grid g2" style={{ alignItems: "start" }}>
        <Card title="Görünüm">
          <form id="tasarim" action={saveInvoiceDesign} className="form-grid">
            <label className="f">Şablon<select name="template" defaultValue={look.template}>{opts(DESIGN_TEMPLATES)}</select></label>
            <label className="f">Yazı boyutu<select name="size" defaultValue={look.size}>{opts(DESIGN_SIZES)}</select></label>
            <label className="f">Renk<input type="color" name="accent" defaultValue={look.accent} /></label>
            <label className="f">Logo<select name="logo" defaultValue={look.logo}>{opts(DESIGN_LOGO)}</select></label>
            <label className="f">Logo boyutu<select name="logoSize" defaultValue={look.logoSize}>{opts(DESIGN_LOGO_SIZE)}</select></label>
            <label className="f">Başlık<input name="title" maxLength={40} defaultValue={look.title} placeholder="Boşsa e-Fatura / e-Arşiv" /></label>
            <label className="f wide">Firma bilgisinin altına not<input name="headerNote" maxLength={200} defaultValue={look.headerNote} placeholder="Ör. yetkili bayi, servis hattı" /></label>
            <fieldset className="f wide"><legend>Tabloda gösterilecek sütunlar</legend>
              {(Object.entries(DESIGN_COLS) as [keyof typeof DESIGN_COLS, string][]).map(([k, v]) => <label key={k} className="small" style={{ display: "inline-block", marginRight: 14 }}><input type="checkbox" name={`col_${k}`} value="1" defaultChecked={look.cols[k]} /> {v}</label>)}
              <span className="small muted" style={{ display: "block" }}>Mal / hizmet, miktar, birim fiyat ve tutar her zaman yazılır.</span>
            </fieldset>
            <fieldset className="f wide"><legend>Gösterilecek alanlar</legend>
              {(Object.entries(DESIGN_FIELDS) as [keyof typeof DESIGN_FIELDS, string][]).map(([k, v]) => <label key={k} className="small" style={{ display: "block" }}><input type="checkbox" name={`fld_${k}`} value="1" defaultChecked={look.fields[k]} /> {v}</label>)}
            </fieldset>
            <fieldset className="f wide"><legend>Faturada gösterilecek banka hesapları</legend>
              {banks.length ? banks.map((b) => <label key={b.id} className="small" style={{ display: "block" }}><input type="checkbox" name="banks" value={b.id} defaultChecked={look.bankIds.includes(b.id)} /> {b.name} · {b.currency}</label>) : <span className="small muted">IBAN'lı banka hesabı yok (Ayarlar &gt; Banka ve POS).</span>}
              <span className="small muted" style={{ display: "block" }}>Hiçbiri seçilmezse varsayılan TL hesabı yazılır.</span>
            </fieldset>
            <label className="f wide">Alt not<input name="footer" maxLength={300} defaultValue={look.footer} placeholder="Boşsa: bilgilendirme amaçlı olduğu yazılır" /></label>
            <label className="f">Önizlemede<select name="ornek" defaultValue="ornek"><option value="ornek">Örnek fatura</option><option value="doviz">Örnek dövizli fatura</option>{hasInvoice ? <option value="son">Son kesilen fatura</option> : null}</select></label>
            <fieldset className="f wide"><legend>e-Fatura / e-Arşiv görünümü (XSLT)</legend>
              <label className="small" style={{ display: "block" }}><input type="checkbox" name="embedXslt" value="1" defaultChecked={look.embedXslt} /> Kesilen faturaya bu tasarımı göm</label>
              <span className="small muted" style={{ display: "block" }}>
                Resmi faturayı alıcı, entegratörün şablonuyla görür. Bu tasarımı resmi faturada kullanmak için XSLT dosyasını indirip entegratör portalına
                şablon olarak yükleyin ya da kutuyu işaretleyin (fatura, tasarımla birlikte UBL olarak gönderilir). Entegratörle denenmedi; ilk faturayı test ortamında kesin.
              </span>
              <span className="small" style={{ display: "block", marginTop: 4 }}>
                <Link href="/ayarlar/fatura-tasarimi/xslt">Kayıtlı tasarımın XSLT dosyasını indir</Link> · <a href="/ayarlar/fatura-tasarimi/ubl" target="_blank" rel="noreferrer">Örnek e-Faturayı bu şablonla aç</a>
              </span>
            </fieldset>
            <div className="actions wide"><Submit className="primary">Kaydet</Submit> <Link href="/ayarlar/fatura-tanimlari" className="btn">Fatura tanımları</Link></div>
          </form>
        </Card>
        <Card title="Önizleme">
          <PreviewFrame form="tasarim" base="/ayarlar/fatura-tasarimi/onizleme" />
        </Card>
      </div>
    </>
  );
}
