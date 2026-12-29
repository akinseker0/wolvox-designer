import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { invoiceLookFull } from "@/lib/bank";
import { DESIGN_COLS, DESIGN_FIELDS, DESIGN_LOGO, DESIGN_LOGO_SIZE, DESIGN_SIZES, DESIGN_TEMPLATES } from "@/lib/invoiceDesign";
import { PageHead, Card } from "@/components/ui";
import { Submit } from "@/components/client";
import { saveInvoiceDesign, saveXsltDesign, xsltDesignOp, saveDespatchEmbed } from "@/app/actions/invoices";
import { designText, listDesigns, despatchEmbed, isXsltDoc, companyLogoData, type XsltDoc } from "@/lib/einvoice/xsltData";
import { SERVICE_XML_FIELDS } from "@/lib/serviceDoc";
import { XsltView } from "./xslt-view";
import { xsltAccess, XSLT_PERM_MSG, XSLT_PHONE_MSG } from "@/lib/einvoice/xsltAccess";
import { PreviewFrame } from "./preview";
import { XsltEditor } from "./xslt-editor";
import { KeepForm } from "@/components/keep-form";

export const metadata = { title: "Fatura tasarımı" };

/** Müşteri isteği 6a.5 ve 6a.6: fatura çıktısını uygulamadan tasarlama. Sağdaki önizleme kaydetmeden yenilenir. */
export default async function FaturaTasarimi({ searchParams }: { searchParams: Promise<{ tasarim?: string; mod?: string; belge?: string }> }) {
  const me = await requirePerm("settings.general");
  const sp = await searchParams;
  // [2026-12-21] Belge türü: fatura, e-Arşiv, e-İrsaliye ya da servis fişi; her birinin kendi tasarım listesi var.
  // e-Arşivde tasarım seçilmezse faturanınki kullanılır. Servis fişi e-belge değil; servisten üretilen XML'e uygulanır.
  const belge: XsltDoc = isXsltDoc(sp.belge) ? sp.belge : "fatura";
  const irs = belge === "irsaliye", ea = belge === "earsiv", sv = belge === "servis";
  const q = belge === "fatura" ? "" : `belge=${belge}&`;
  const onTxt = ({ fatura: "Faturada", earsiv: "e-Arşivde", irsaliye: "e-İrsaliyede", servis: "Servis fişinde" } as const)[belge];
  const baseTxt = ea ? "faturanın tasarımı" : "hazır şablon";
  const [look, banks, hasInvoice, access, { designs, activeId }, embedDespatch] = await Promise.all([
    invoiceLookFull(),
    db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" }, iban: { not: null }, closedAt: null }, orderBy: { name: "asc" }, select: { id: true, name: true, currency: true } }),
    db.invoice.count({ where: { direction: "GIDEN" } }),
    xsltAccess(me),
    listDesigns(belge),
    despatchEmbed(),
  ]);
  const active = designs.find((d) => d.id === activeId) ?? null;
  // [MÜŞTERİ 2026-12-18] İki çalışma şekli: "Hazır şablon kullan" (yalnız Görünüm seçenekleri) ya da "XSLT tasarım" (yalnız kod ekranı
  // ve kayıtlı tasarımlar). Ekran, faturada kullanılanın türüyle açılır; ?mod= ya da ?tasarim= ile değişir.
  const mode: "hazir" | "xslt" = sp.mod === "hazir" || sp.mod === "xslt" ? sp.mod : sp.tasarim ? "xslt" : active ? "xslt" : "hazir";
  // [MÜŞTERİ 2026-12-18] Kod yalnız XSLT yetkisi olana ve bilgisayardan gelene gönderilir.
  // Açık tasarım: ?tasarim=<id>, ?tasarim=varsayilan, yoksa faturada kullanılan.
  const open = access !== "ok" || mode !== "xslt" || sp.tasarim === "varsayilan" ? null : (designs.find((d) => d.id === sp.tasarim) ?? active);
  const openText = open ? await designText(open.id, belge) : null;
  // [2026-12-21] Önizlemede "sonka:firma-logo" yer tutucusunun yerine konan güncel firma logosu (yalnız XSLT yetkilisine)
  const firmaLogo = access === "ok" ? await companyLogoData() : null;
  const opts = (o: Record<string, string>) => Object.entries(o).map(([k, v]) => <option key={k} value={k}>{v}</option>);
  return (
    <>
      <PageHead title="Fatura tasarımı" sub="Faturanın, e-Arşivin, e-İrsaliyenin ve servis fişinin görünümünü hazır şablonla ya da kendi XSLT kodunuzla belirleyin. Önizleme kaydetmeden yenilenir." />
      <div className="tabs" style={{ marginBottom: 10 }}>
        {([["fatura", "Fatura"], ["earsiv", "e-Arşiv"], ["irsaliye", "e-İrsaliye"], ["servis", "Servis fişi"]] as const).map(([k, v]) => (
          <Link key={k} href={`/ayarlar/fatura-tasarimi${k === "fatura" ? (mode === "xslt" ? "?mod=xslt" : "") : `?belge=${k}${mode === "xslt" ? "&mod=xslt" : ""}`}`} className={belge === k ? "on" : ""} aria-current={belge === k ? "page" : undefined}>{v}</Link>
        ))}
      </div>
      <div className="xslt-modes" style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 12 }}>
        <Link href={`/ayarlar/fatura-tasarimi?${q}mod=hazir`} className={mode === "hazir" ? "btn primary" : "btn"} aria-current={mode === "hazir" ? "page" : undefined}>{ea ? "Faturanın tasarımını kullan" : "Hazır şablon kullan"}</Link>
        <Link href={`/ayarlar/fatura-tasarimi?${q}mod=xslt`} className={mode === "xslt" ? "btn primary" : "btn"} aria-current={mode === "xslt" ? "page" : undefined}>XSLT tasarım</Link>
        <span className="small muted">{onTxt} kullanılan: <b>{active ? `XSLT tasarım "${active.name}"` : ea ? "Faturanın tasarımı" : "Hazır şablon"}</b></span>
      </div>
      {(ea || sv) && mode === "hazir" ? (
      <div className="grid g2" style={{ alignItems: "start" }}>
        <Card title={ea ? "e-Arşivde faturanın tasarımı" : "Hazır servis fişi şablonu"}>
          {active ? (
            <div className="flash" style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <span>{onTxt} şu an &quot;{active.name}&quot; XSLT tasarımı kullanılıyor.</span>
              {access === "ok" ? <KeepForm action={xsltDesignOp}><input type="hidden" name="belge" value={belge} /><input type="hidden" name="tasarimId" value="varsayilan" /><Submit className="btn small" name="op" value="aktif">{ea ? "e-Arşivde faturanın tasarımını kullan" : "Servis fişinde hazır şablonu kullan"}</Submit></KeepForm> : null}
            </div>
          ) : null}
          {ea ? (
            <p className="small" style={{ marginTop: 0 }}>
              e-Arşiv faturası, ayrı bir tasarım seçilmedikçe faturada kullanılan tasarımla (XSLT tasarımı ya da hazır şablon) çıkar.
              e-Arşive özel görünüm isterseniz &quot;XSLT tasarım&quot;dan e-Arşiv tasarımı kaydedip e-Arşivde kullanın; e-Fatura etkilenmez.
              Tasarımı kesilen faturaya gömme kutusu <Link href="/ayarlar/fatura-tasarimi?mod=hazir">Fatura</Link> sekmesinde ({look.embedXslt ? "açık" : "kapalı"}); açıksa e-Arşive e-Arşivde kullanılan tasarım gömülür.
              {access === "ok" ? <> <a href="/ayarlar/fatura-tasarimi/xslt?belge=earsiv&indir=1">e-Arşivde kullanılan XSLT dosyasını indir</a> (entegratör portalına e-Arşiv şablonu olarak yüklemek için).</> : null}
            </p>
          ) : (
            <p className="small" style={{ marginTop: 0 }}>
              Servis fişi e-belge değildir. Hazır şablon, Sonka&apos;nın sabit servis fişidir: firma, müşteri, cihaz,
              randevu ve çalışma saatleri, geliş / teslim, arıza, tespit, yapılan işlemler ve malzemeler, toplamlar, personel notu ve imza kutuları.
              Kendi düzeninizi &quot;XSLT tasarım&quot;dan yazıp servis fişinde kullanabilirsiniz; yazdırma ve tarayıcının &quot;PDF olarak kaydet&quot;i o tasarımla çıkar.
            </p>
          )}
        </Card>
        <Card title="Önizleme">
          {access === "ok" ? <XsltView belge={belge} firmaLogo={firmaLogo} /> : <p className="small muted">{access === "telefon" ? XSLT_PHONE_MSG : "Önizleme XSLT yetkisiyle görülür. Yönetici, Personel > Yetkiler'den verebilir."}</p>}
        </Card>
      </div>
      ) : irs && mode === "hazir" ? (
      <div className="grid g2" style={{ alignItems: "start" }}>
        <Card title="Hazır e-İrsaliye şablonu">
          {active ? (
            <div className="flash" style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <span>e-İrsaliyede şu an &quot;{active.name}&quot; XSLT tasarımı kullanılıyor.</span>
              {access === "ok" ? <KeepForm action={xsltDesignOp}><input type="hidden" name="belge" value="irsaliye" /><input type="hidden" name="tasarimId" value="varsayilan" /><Submit className="btn small" name="op" value="aktif">e-İrsaliyede hazır şablonu kullan</Submit></KeepForm> : null}
            </div>
          ) : null}
          <p className="small" style={{ marginTop: 0 }}>
            e-İrsaliye faturadan ayrı bir belge (fiyat, KDV ve karekod yok; sevk tarihi, araç, sürücü, taşıyıcı ve sevk edilen miktar var), bu yüzden kendi şablonu var.
            Hazır şablon, faturanın görünüm seçeneklerini izler: şablon, renk, logo ve boyutu, yazı boyutu, firma altı not ve alt not. Bunları <Link href="/ayarlar/fatura-tasarimi?mod=hazir">Fatura</Link> sekmesinde değiştirin.
          </p>
          <KeepForm action={saveDespatchEmbed}>
            <fieldset className="f wide"><legend>e-İrsaliye görünümü (XSLT)</legend>
              <label className="small" style={{ display: "block" }}><input type="checkbox" name="embedXslt" value="1" defaultChecked={embedDespatch} disabled={!!activeId && access !== "ok"} /> Gönderilen e-İrsaliyeye, e-İrsaliyede kullanılan tasarımı (XSLT) göm</label>
              <span className="small muted" style={{ display: "block" }}>
                Resmi e-İrsaliyeyi alıcı, entegratörün şablonuyla görür. Bu tasarımı kullanmak için XSLT dosyasını indirip entegratör portalına irsaliye şablonu olarak yükleyin
                ya da kutuyu işaretleyin. Entegratörle denenmedi; ilk e-İrsaliyeyi test ortamında gönderin.
              </span>
              {access === "ok" ? <span className="small" style={{ display: "block", marginTop: 4 }}><a href="/ayarlar/fatura-tasarimi/xslt?belge=irsaliye&indir=1">e-İrsaliyede kullanılan XSLT dosyasını indir</a></span> : null}
            </fieldset>
            {!activeId || access === "ok" ? <div className="actions"><Submit className="primary">Kaydet</Submit></div> : null}
          </KeepForm>
        </Card>
        <Card title="Önizleme">
          {access === "ok" ? <XsltView belge="irsaliye" firmaLogo={firmaLogo} /> : <p className="small muted">{access === "telefon" ? XSLT_PHONE_MSG : "e-İrsaliye şablonunun önizlemesi XSLT yetkisiyle görülür. Yönetici, Personel > Yetkiler'den verebilir."}</p>}
        </Card>
      </div>
      ) : mode === "hazir" ? (<>
      {active ? (
        <div className="flash" style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <span>Faturada şu an &quot;{active.name}&quot; XSLT tasarımı kullanılıyor. Buradaki seçenekler yalnız Sonka&apos;nın PDF&apos;ini ve yazdırma görünümünü değiştirir.</span>
          {access === "ok" ? <KeepForm action={xsltDesignOp}><input type="hidden" name="tasarimId" value="varsayilan" /><Submit className="btn small" name="op" value="aktif">Faturada hazır şablonu kullan</Submit></KeepForm> : null}
        </div>
      ) : null}
      <div className="grid g2" style={{ alignItems: "start" }}>
        <Card title="Görünüm">
          <KeepForm id="tasarim" action={saveInvoiceDesign} className="form-grid">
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
              {banks.length ? banks.map((b) => <label key={b.id} className="small" style={{ display: "block" }}><input type="checkbox" name="banks" value={b.id} defaultChecked={look.bankIds.includes(b.id)} /> {b.name} · {b.currency}</label>) : <span className="small muted">IBAN'lı banka hesabı yok (Muhasebe &gt; Bankalar).</span>}
              <span className="small muted" style={{ display: "block" }}>Hiçbiri seçilmezse varsayılan TL hesabı yazılır.</span>
            </fieldset>
            <label className="f wide">Alt not<input name="footer" maxLength={300} defaultValue={look.footer} placeholder="Boşsa: bilgilendirme amaçlı olduğu yazılır" /></label>
            <label className="f">Önizlemede<select name="ornek" defaultValue="ornek"><option value="ornek">Örnek fatura</option><option value="doviz">Örnek dövizli fatura</option>{hasInvoice ? <option value="son">Son kesilen fatura</option> : null}</select></label>
            <fieldset className="f wide"><legend>e-Fatura / e-Arşiv görünümü (XSLT)</legend>
              <label className="small" style={{ display: "block" }}><input type="checkbox" name="embedXslt" value="1" defaultChecked={look.embedXslt} disabled={!!activeId && access !== "ok"} /> Kesilen faturaya, faturada kullanılan tasarımı (XSLT) göm{activeId && access !== "ok" ? " (faturada XSLT tasarımı kullanıldığı için XSLT yetkisiyle değişir)" : ""}</label>
              <span className="small muted" style={{ display: "block" }}>
                Resmi faturayı alıcı, entegratörün şablonuyla görür. Bu tasarımı resmi faturada kullanmak için XSLT dosyasını indirip entegratör portalına
                şablon olarak yükleyin ya da kutuyu işaretleyin (fatura, tasarımla birlikte UBL olarak gönderilir). Entegratörle denenmedi; ilk faturayı test ortamında kesin.
              </span>
              <span className="small" style={{ display: "block", marginTop: 4 }}>
                {access === "ok" ? <a href="/ayarlar/fatura-tasarimi/xslt?indir=1">Faturada kullanılan XSLT dosyasını indir</a> : null}
              </span>
            </fieldset>
            <div className="actions wide"><Submit className="primary">Kaydet</Submit> <Link href="/ayarlar/fatura-tanimlari" className="btn">Fatura tanımları</Link></div>
          </KeepForm>
        </Card>
        <Card title="Önizleme">
          <PreviewFrame form="tasarim" base="/ayarlar/fatura-tasarimi/onizleme" />
        </Card>
      </div>
      </>) : (
      <div id="xslt-kod">
        <Card title={irs ? "XSLT tasarım (e-İrsaliye görünümü)" : ea ? "XSLT tasarım (e-Arşiv görünümü)" : sv ? "XSLT tasarım (servis fişi)" : "XSLT tasarım (e-Fatura / e-Arşiv görünümü)"}>
          {sv ? (
          <div className="small muted" style={{ marginTop: 0 }}>
            <p style={{ marginTop: 0 }}>
              Servis fişinin yazdırma görünümünü buradan kodla belirleyebilirsiniz. Şablon, servisten üretilen ServisFisi XML&apos;ine uygulanır
              (alanlar Wolvox&apos;un servis fişi raporlarındaki alanlarla aynı). &quot;Yeni tasarım&quot; hazır servis fişinin kodundan başlar.
              Birden fazla tasarım kaydedip &quot;Tasarımlar&quot;dan servis fişinde kullanılacak olanı seçebilirsiniz; önizleme yazdıkça örnek servis fişine uygulanır.
              Tarihler yyyy-aa-gg (saatliyse yyyy-aa-gg SS:dd), tutarlar noktalı ondalıkla gelir (format-number ile biçimlendirin).
              Başka dosya ya da adres okuyan yapılar (document(), xsl:include, DOCTYPE) kullanılamaz; görseller yalnız data: adresiyle çizilir.
            </p>
            <details><summary>ServisFisi XML alanları</summary>
              <table className="small"><tbody>{SERVICE_XML_FIELDS.map(([k, v]) => <tr key={k}><td><code>{k}</code></td><td>{v}</td></tr>)}</tbody></table>
            </details>
          </div>
          ) : ea ? (
          <p className="small muted" style={{ marginTop: 0 }}>
            Alıcının gördüğü e-Arşiv fatura görünümünü faturadan ayrı belirleyebilirsiniz. e-Arşivde tasarım seçilmezse faturada kullanılan tasarım geçerlidir.
            &quot;Yeni tasarım&quot; faturada kullanılan tasarımın kodundan başlar. Önizleme yazdıkça örnek e-Arşiv faturaya uygulanır (kaydetmeden).
            Karekod, ETTN, fatura no, tarih, taraflar, satırlar, KDV, ödenecek tutar ve notlar (internet satışı ve e-Arşiv ibareleri) kalmalı; eksikse uyarı çıkar.
            Başka dosya ya da adres okuyan yapılar (document(), xsl:include, DOCTYPE) kullanılamaz.
          </p>
          ) : irs ? (
          <p className="small muted" style={{ marginTop: 0 }}>
            Alıcının gördüğü e-İrsaliye görünümünü buradan kodla değiştirebilirsiniz. Birden fazla tasarım kaydedip &quot;Tasarımlar&quot;dan e-İrsaliyede kullanılacak olanı seçebilirsiniz.
            Önizleme, yazdıkça örnek e-İrsaliyeye uygulanır (kaydetmeden). &quot;Yeni tasarım&quot; hazır e-İrsaliye şablonunun kodundan başlar.
            İrsaliye no, ETTN, tarih, fiili sevk tarihi, gönderici, alıcı, araç / sürücü ya da taşıyıcı ve satırlar (sevk edilen miktar) kalmalı; eksikse uyarı çıkar.
            Başka dosya ya da adres okuyan yapılar (document(), xsl:include, DOCTYPE) kullanılamaz.
          </p>
          ) : (
          <p className="small muted" style={{ marginTop: 0 }}>
            Alıcının gördüğü e-Fatura / e-Arşiv görünümünü buradan kodla değiştirebilirsiniz. Birden fazla tasarım kaydedip &quot;Tasarımlar&quot;dan faturada kullanılacak olanı seçebilirsiniz.
            Önizleme, yazdıkça örnek faturaya uygulanır (kaydetmeden).
            Hazır şablonun seçenekleri (renk, logo, sütunlar…) XSLT tasarımına uygulanmaz; bunları kodda kendiniz yazarsınız.
            &quot;Yeni tasarım&quot; hazır şablonun kodundan başlar. Satıcı bilgisi Ayarlar &gt; Genel&apos;den gelir. Karekod, ETTN, fatura no, tarih, taraflar, satırlar, KDV, ödenecek tutar ve notlar kalmalı; eksikse uyarı çıkar.
            Başka dosya ya da adres okuyan yapılar (document(), xsl:include, DOCTYPE) kullanılamaz.
          </p>
          )}
          {access === "ok" ? (
            <XsltEditor
              key={`${belge}-${open?.id ?? "varsayilan"}-${open?.updatedAt ?? ""}`}
              belge={belge}
              saved={openText}
              designs={designs}
              activeId={activeId}
              openId={open?.id ?? null}
              openName={open?.name ?? (irs ? "Hazır e-İrsaliye şablonunun kodu" : ea ? "Faturanın tasarımının kodu" : sv ? "Hazır servis fişi şablonunun kodu" : "Hazır şablonun kodu")}
              openVersion={open?.updatedAt ?? ""}
              saveAction={saveXsltDesign}
              opAction={xsltDesignOp}
              firmaLogo={firmaLogo}
            />
          ) : (
            <p className="flash">{access === "telefon" ? XSLT_PHONE_MSG : XSLT_PERM_MSG} {onTxt} şu an {active ? <>&quot;{active.name}&quot; XSLT tasarımı</> : baseTxt} kullanılıyor.</p>
          )}
          {sv ? null : <p className="small muted">
            {irs
              ? <>Gönderilen e-İrsaliyeye şablonu gömme: {embedDespatch ? "açık" : "kapalı"} (&quot;Hazır şablon kullan&quot; ekranındaki kutudan değişir; e-İrsaliyede kullanılan tasarım gömülür).</>
              : ea ? <>Kesilen e-Arşive şablonu gömme: {look.embedXslt ? "açık" : "kapalı"} (Fatura sekmesinin &quot;Hazır şablon kullan&quot; ekranındaki kutudan değişir; e-Arşivde kullanılan tasarım gömülür).</>
              : <>Kesilen faturaya şablonu gömme: {look.embedXslt ? "açık" : "kapalı"} (&quot;Hazır şablon kullan&quot; ekranındaki kutudan değişir; faturada kullanılan tasarım gömülür).</>}
          </p>}
        </Card>
      </div>
      )}
    </>
  );
}
