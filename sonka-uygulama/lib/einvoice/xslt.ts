// Fatura tasarımından (Ayarlar > Fatura tasarımı) üretilen XSLT 1.0 şablonu. UBL-TR faturayı HTML olarak gösterir:
// alıcının e-Fatura görüntüleyicisi ve e-Arşiv çıktısı bu şablonla açılır. İki kullanım:
//  1) Ayarlar'dan indirilip entegratör portalına "fatura şablonu" olarak yüklenir;
//  2) "Kesilen faturaya göm" açıksa UBL'de AdditionalDocumentReference (DocumentType XSLT) olarak gider.
// Doğrulanmadı: GİB / entegratör doğrulayıcısında denenmedi. Sabit metinler (başlık, üst not, alt not, banka satırları) şablona yazılır;
// tutarlar, taraflar, satırlar ve notlar faturadan okunur. İmza alanı yalnız Sonka PDF'inde; "Yalnız …" UBL notundan toplamların altına yazılır.
// Karekod (509 sıra no VUK Genel Tebliği; GİB Karekod Standardı Kılavuzu v1.0 §2.1-2.2) faturadan okunan alanlarla tarayıcıda çizilir
// (gömülü qrcode betiği). Doğrulanmadı: entegratör görüntüleyicisi betik çalıştırmıyorsa karekod çıkmaz; entegratör testinde bakılmalı.
import { esc } from "./xml";
import type { InvoiceLookFull } from "../invoiceDesign";
import { EARSIV_ELEKTRONIK, INTERNET_IBARE, RETURN_SECTION } from "../saleInfo";

// Notlar kapalı olsa da yasal ibareler (internet satışı, elektronik iletim) ve internet satışı bilgileri yazılır.
const WORDS_NOTE = "cbc:Note[starts-with(.,'Yalnız ')]"; // tutar yazıyla: toplamların altında, Not listesinde değil
const LEGAL_NOTE = `cbc:Note[.='${INTERNET_IBARE}' or .='${EARSIV_ELEKTRONIK}' or starts-with(.,'Satışın yapıldığı web adresi:')]`;
import { QRCODE_JS } from "./qrcodeJs";

const FONT_PX: Record<InvoiceLookFull["size"], number> = { kucuk: 11.5, normal: 12.5, buyuk: 14 };
const LOGO_PX: Record<InvoiceLookFull["logoSize"], number> = { kucuk: 50, normal: 70, buyuk: 95 };

/** Karekod içeriği: GİB Karekod Standardı Kılavuzu v1.0 §2.1 (e-Fatura) ve §2.2 (e-Arşiv) anahtarları, aynı sırayla; tutarlar noktalı, 2 hane.
 *  Oran başına "kdvmatrah(20)" / "hesaplanankdv(20)" çifti (kılavuzdaki örnekteki gibi). */
const KAREKOD = `<script><![CDATA[${QRCODE_JS}]]></script>
<script>(function(){var v=[
["vkntckn","<xsl:value-of select="cac:AccountingSupplierParty/cac:Party/cac:PartyIdentification/cbc:ID[@schemeID='VKN' or @schemeID='TCKN']"/>"],
["avkntckn","<xsl:value-of select="cac:AccountingCustomerParty/cac:Party/cac:PartyIdentification/cbc:ID[@schemeID='VKN' or @schemeID='TCKN']"/>"],
["senaryo","<xsl:value-of select="cbc:ProfileID"/>"],["tip","<xsl:value-of select="cbc:InvoiceTypeCode"/>"],["tarih","<xsl:value-of select="cbc:IssueDate"/>"],
["no","<xsl:value-of select="cbc:ID"/>"],["ettn","<xsl:value-of select="cbc:UUID"/>"],["parabirimi","<xsl:value-of select="cbc:DocumentCurrencyCode"/>"],
["malhizmettoplam","<xsl:value-of select="format-number(cac:LegalMonetaryTotal/cbc:LineExtensionAmount,'0.00')"/>"],
<xsl:for-each select="cac:TaxTotal/cac:TaxSubtotal">["kdvmatrah(<xsl:value-of select="cbc:Percent"/>)","<xsl:value-of select="format-number(cbc:TaxableAmount,'0.00')"/>"],["hesaplanankdv(<xsl:value-of select="cbc:Percent"/>)","<xsl:value-of select="format-number(cbc:TaxAmount,'0.00')"/>"],
</xsl:for-each>["vergidahil","<xsl:value-of select="format-number(cac:LegalMonetaryTotal/cbc:TaxInclusiveAmount,'0.00')"/>"],
["odenecek","<xsl:value-of select="format-number(cac:LegalMonetaryTotal/cbc:PayableAmount,'0.00')"/>"]];
var o={};for(var i=0;i&lt;v.length;i++)o[v[i][0]]=v[i][1];var el=document.getElementById("karekod");el.setAttribute("data-karekod",JSON.stringify(o));
try{QRCode.toString(JSON.stringify(o),{type:"svg",errorCorrectionLevel:"M",margin:1},function(e,svg){if(!e)el.innerHTML=svg;});}catch(e){}})();</script>`;

/** Tasarımdan XSLT metni. logo: data:image/png;base64,... ya da null. banks: faturada yazılacak banka satırları. */
export function buildXslt(look: InvoiceLookFull, opts: { logo: string | null; banks: string[] }): string {
  const acc = /^#[0-9a-f]{6}$/i.test(look.accent) ? look.accent : "#1f4e79";
  const c = look.cols, f = look.fields;
  const logoImg = opts.logo && look.logo !== "yok" ? `<img src="${esc(opts.logo)}" alt="" style="max-height:${LOGO_PX[look.logoSize]}px;max-width:${LOGO_PX[look.logoSize] * 2.2}px"/>` : "";
  const th = (t: string, r = false) => `<th${r ? ' class="r"' : ""}>${esc(t)}</th>`;
  const head = [
    c.sira ? th("#") : "", c.kod ? th("Kod") : "", th("Mal / hizmet"), th("Miktar", true), th("Birim fiyat", true),
    c.indirim ? th("İnd.", true) : "", c.kdvOran ? th("KDV %", true) : "", c.kdvTutar ? th("KDV", true) : "", th("Tutar", true),
  ].join("");
  const cells = [
    c.sira ? `<td><xsl:value-of select="cbc:ID"/></td>` : "",
    c.kod ? `<td><xsl:value-of select="cac:Item/cac:SellersItemIdentification/cbc:ID"/></td>` : "",
    `<td><xsl:value-of select="cac:Item/cbc:Name"/><xsl:if test="cac:TaxTotal/cac:TaxSubtotal/cac:TaxCategory/cbc:TaxExemptionReasonCode"><div class="sub">İstisna kodu <xsl:value-of select="cac:TaxTotal/cac:TaxSubtotal/cac:TaxCategory/cbc:TaxExemptionReasonCode"/></div></xsl:if><xsl:if test="cac:WithholdingTaxTotal"><div class="sub">Tevkifat <xsl:value-of select="cac:WithholdingTaxTotal/cac:TaxSubtotal/cac:TaxCategory/cac:TaxScheme/cbc:TaxTypeCode"/>: <xsl:call-template name="para"><xsl:with-param name="v" select="cac:WithholdingTaxTotal/cbc:TaxAmount"/></xsl:call-template></div></xsl:if></td>`,
    `<td class="r"><xsl:value-of select="format-number(cbc:InvoicedQuantity, '#.##0,###', 'tr')"/>&#160;<xsl:call-template name="birim"><xsl:with-param name="k" select="cbc:InvoicedQuantity/@unitCode"/></xsl:call-template></td>`,
    `<td class="r"><xsl:call-template name="para"><xsl:with-param name="v" select="cac:Price/cbc:PriceAmount"/></xsl:call-template></td>`,
    c.indirim ? `<td class="r"><xsl:if test="cac:AllowanceCharge/cbc:MultiplierFactorNumeric &gt; 0">%<xsl:value-of select="format-number(cac:AllowanceCharge/cbc:MultiplierFactorNumeric * 100, '#.##0,##', 'tr')"/></xsl:if></td>` : "",
    c.kdvOran ? `<td class="r">%<xsl:value-of select="cac:TaxTotal/cac:TaxSubtotal/cbc:Percent"/></td>` : "",
    c.kdvTutar ? `<td class="r"><xsl:call-template name="para"><xsl:with-param name="v" select="cac:TaxTotal/cbc:TaxAmount"/></xsl:call-template></td>` : "",
    `<td class="r"><xsl:call-template name="para"><xsl:with-param name="v" select="cbc:LineExtensionAmount"/></xsl:call-template></td>`,
  ].join("");
  const meta = [
    `<div>Fatura no: <b><xsl:value-of select="cbc:ID"/></b></div>`,
    `<div>Tarih: <b><xsl:value-of select="concat(substring(cbc:IssueDate,9,2),'.',substring(cbc:IssueDate,6,2),'.',substring(cbc:IssueDate,1,4))"/><xsl:if test="cbc:ProfileID='EARSIVFATURA' and cbc:IssueTime"><xsl:text> </xsl:text><xsl:value-of select="substring(cbc:IssueTime,1,5)"/></xsl:if></b></div>`, // e-Arşiv Başvuru Kılavuzu 5.1.3: saat ve dakika
    f.vade ? `<xsl:if test="cac:PaymentMeans[cac:PayeeFinancialAccount]/cbc:PaymentDueDate"><div>Son ödeme: <b><xsl:value-of select="concat(substring(cac:PaymentMeans[cac:PayeeFinancialAccount]/cbc:PaymentDueDate,9,2),'.',substring(cac:PaymentMeans[cac:PayeeFinancialAccount]/cbc:PaymentDueDate,6,2),'.',substring(cac:PaymentMeans[cac:PayeeFinancialAccount]/cbc:PaymentDueDate,1,4))"/></b></div></xsl:if>` : "",
    f.tip ? `<div>Senaryo: <b><xsl:value-of select="cbc:ProfileID"/></b> · Tip: <b><xsl:value-of select="cbc:InvoiceTypeCode"/></b></div>` : "",
    f.kur ? `<xsl:if test="cac:PricingExchangeRate"><div>Döviz kuru: 1 <xsl:value-of select="cbc:DocumentCurrencyCode"/> = <xsl:value-of select="format-number(cac:PricingExchangeRate/cbc:CalculationRate, '#.##0,0000', 'tr')"/> TL</div></xsl:if>` : "",
    `<xsl:for-each select="cac:DespatchDocumentReference"><div>İrsaliye: <b><xsl:value-of select="cbc:ID"/></b> · <xsl:value-of select="concat(substring(cbc:IssueDate,9,2),'.',substring(cbc:IssueDate,6,2),'.',substring(cbc:IssueDate,1,4))"/></div></xsl:for-each>`,
    f.ettn ? `<div class="small">ETTN: <xsl:value-of select="cbc:UUID"/></div>` : "",
  ].join("");
  const title = look.title ? esc(look.title.toLocaleUpperCase("tr")) : `<xsl:choose><xsl:when test="cbc:ProfileID='EARSIVFATURA'">E-ARŞİV FATURA</xsl:when><xsl:otherwise>E-FATURA</xsl:otherwise></xsl:choose>`;
  const tableCss = look.template === "cizgili"
    ? `th{background:${acc};color:#fff}td,th{border:1px solid #e3e3e3}tbody tr:nth-child(even) td{background:#f5f6f8}`
    : look.template === "sade" ? `th{border-bottom:1px solid #222}tbody tr:last-child td{border-bottom:1px solid #222}`
    : `th{background:#f4f8fb}td,th{border-bottom:1px solid #e3e3e3}`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
 xmlns:inv="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
 xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
 xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"
 exclude-result-prefixes="inv cac cbc">
<xsl:output method="html" encoding="UTF-8" indent="no"/>
<xsl:decimal-format name="tr" decimal-separator="," grouping-separator="."/>
<!-- Sonka fatura tasarımı: ${esc(look.template)} -->
<xsl:template name="para"><xsl:param name="v"/><xsl:value-of select="format-number($v, '#.##0,00', 'tr')"/>&#160;<xsl:choose><xsl:when test="$v/@currencyID='TRY' or not($v/@currencyID)">TL</xsl:when><xsl:otherwise><xsl:value-of select="$v/@currencyID"/></xsl:otherwise></xsl:choose></xsl:template>
<xsl:template name="birim"><xsl:param name="k"/><xsl:choose><xsl:when test="$k='C62' or $k='NIU'">Adet</xsl:when><xsl:when test="$k='KGM'">Kg</xsl:when><xsl:when test="$k='LTR'">Lt</xsl:when><xsl:when test="$k='MTR'">m</xsl:when><xsl:when test="$k='MTK'">m²</xsl:when><xsl:when test="$k='HUR'">Saat</xsl:when><xsl:when test="$k='DAY'">Gün</xsl:when><xsl:when test="$k='SET'">Set</xsl:when><xsl:when test="$k='BX'">Kutu</xsl:when><xsl:when test="$k='PA'">Paket</xsl:when><xsl:otherwise><xsl:value-of select="$k"/></xsl:otherwise></xsl:choose></xsl:template>
<xsl:template name="taraf"><xsl:param name="p"/>
 <b><xsl:choose><xsl:when test="$p/cac:PartyName/cbc:Name"><xsl:value-of select="$p/cac:PartyName/cbc:Name"/></xsl:when><xsl:otherwise><xsl:value-of select="concat($p/cac:Person/cbc:FirstName,' ',$p/cac:Person/cbc:FamilyName)"/></xsl:otherwise></xsl:choose></b>
 <div><xsl:value-of select="$p/cac:PostalAddress/cbc:StreetName"/>&#160;<xsl:value-of select="$p/cac:PostalAddress/cbc:BuildingNumber"/>&#160;<xsl:value-of select="$p/cac:PostalAddress/cbc:CitySubdivisionName"/> / <xsl:value-of select="$p/cac:PostalAddress/cbc:CityName"/></div>
 <xsl:if test="$p/cac:Contact/cbc:Telephone or $p/cac:Contact/cbc:ElectronicMail"><div><xsl:value-of select="$p/cac:Contact/cbc:Telephone"/>&#160;<xsl:value-of select="$p/cac:Contact/cbc:ElectronicMail"/></div></xsl:if>
 <div>Vergi dairesi: <xsl:value-of select="$p/cac:PartyTaxScheme/cac:TaxScheme/cbc:Name"/> · <xsl:value-of select="$p/cac:PartyIdentification/cbc:ID[@schemeID='VKN' or @schemeID='TCKN']/@schemeID"/>: <xsl:value-of select="$p/cac:PartyIdentification/cbc:ID[@schemeID='VKN' or @schemeID='TCKN']"/></div>
 <xsl:if test="$p/cac:PartyIdentification/cbc:ID[@schemeID='MERSISNO' or @schemeID='TICARETSICILNO']"><div><xsl:if test="$p/cac:PartyIdentification/cbc:ID[@schemeID='MERSISNO']">MERSİS no: <xsl:value-of select="$p/cac:PartyIdentification/cbc:ID[@schemeID='MERSISNO']"/></xsl:if><xsl:if test="$p/cac:PartyIdentification/cbc:ID[@schemeID='MERSISNO'] and $p/cac:PartyIdentification/cbc:ID[@schemeID='TICARETSICILNO']"> · </xsl:if><xsl:if test="$p/cac:PartyIdentification/cbc:ID[@schemeID='TICARETSICILNO']">Ticaret sicil no: <xsl:value-of select="$p/cac:PartyIdentification/cbc:ID[@schemeID='TICARETSICILNO']"/></xsl:if></div></xsl:if>
 <xsl:if test="$p/cbc:WebsiteURI"><div><xsl:value-of select="$p/cbc:WebsiteURI"/></div></xsl:if>
</xsl:template>
<xsl:template match="/"><xsl:apply-templates select="inv:Invoice"/></xsl:template>
<xsl:template match="inv:Invoice">
<html lang="tr"><head><meta charset="UTF-8"/><title>Fatura <xsl:value-of select="cbc:ID"/></title>
<style>body{font-family:Arial,Helvetica,sans-serif;color:#222;font-size:${FONT_PX[look.size]}px;background:#fff}.page{max-width:794px;margin:0 auto;padding:28px}
.head{display:flex;justify-content:space-between;gap:20px;border-bottom:2px solid ${acc};padding-bottom:12px}.co{display:flex;gap:12px}.meta{text-align:right}
h1{color:${acc};font-size:1.4em;margin:0 0 6px}.hnote{color:${acc};margin-top:4px}.to{margin:16px 0 8px}.small{font-size:.85em}
table{width:100%;border-collapse:collapse;margin-top:8px}td,th{padding:6px;text-align:left;vertical-align:top}.r{text-align:right;white-space:nowrap}${tableCss}
.sub{color:#666;font-size:.9em}.tot{margin:10px 0 0 auto;width:320px}.tot div{display:flex;justify-content:space-between;padding:3px 0}.grand{border-top:2px solid ${acc};font-weight:bold;font-size:1.1em;padding-top:6px}
.notes{margin-top:20px;border-top:1px solid #e3e3e3;padding-top:8px;white-space:pre-wrap}.lbl{color:#777;font-size:.85em;text-transform:uppercase}.foot{margin-top:18px;text-align:center;color:#777;font-size:.85em}.kk{margin:8px 0 0 auto;width:150px;height:150px}.kk svg{width:150px;height:150px}</style></head>
<body><div class="page">
<div class="head">
 <div class="co">${look.logo === "sol" ? logoImg : ""}<div><xsl:call-template name="taraf"><xsl:with-param name="p" select="cac:AccountingSupplierParty/cac:Party"/></xsl:call-template>${look.headerNote ? `<div class="hnote">${esc(look.headerNote)}</div>` : ""}</div></div>
 <div class="meta">${look.logo === "sag" ? `<div>${logoImg}</div>` : ""}<h1>${title}</h1>${meta}<div id="karekod" class="kk"></div></div>
</div>
<div class="to"><div class="lbl">Sayın</div><xsl:call-template name="taraf"><xsl:with-param name="p" select="cac:AccountingCustomerParty/cac:Party"/></xsl:call-template></div>
<table><thead><tr>${head}</tr></thead><tbody><xsl:for-each select="cac:InvoiceLine"><tr>${cells}</tr></xsl:for-each></tbody></table>
<div class="tot">
 <div><span>Mal / hizmet toplamı</span><b><xsl:call-template name="para"><xsl:with-param name="v" select="cac:LegalMonetaryTotal/cbc:LineExtensionAmount"/></xsl:call-template></b></div>
 <xsl:for-each select="cac:TaxTotal/cac:TaxSubtotal"><div><span>KDV (%<xsl:value-of select="cbc:Percent"/>)</span><b><xsl:call-template name="para"><xsl:with-param name="v" select="cbc:TaxAmount"/></xsl:call-template></b></div></xsl:for-each>
 <div><span>Vergiler dahil toplam</span><b><xsl:call-template name="para"><xsl:with-param name="v" select="cac:LegalMonetaryTotal/cbc:TaxInclusiveAmount"/></xsl:call-template></b></div>
 <xsl:if test="cac:WithholdingTaxTotal"><div><span>Tevkif edilen KDV</span><b>−<xsl:call-template name="para"><xsl:with-param name="v" select="cac:WithholdingTaxTotal/cbc:TaxAmount"/></xsl:call-template></b></div></xsl:if>
 <div class="grand"><span>Ödenecek tutar</span><span><xsl:call-template name="para"><xsl:with-param name="v" select="cac:LegalMonetaryTotal/cbc:PayableAmount"/></xsl:call-template></span></div>
 ${f.yaziyla ? `<xsl:for-each select="${WORDS_NOTE}"><div><i><xsl:value-of select="."/></i></div></xsl:for-each>` : ""}
</div>
${f.not ? `<xsl:if test="cbc:Note[not(starts-with(.,'Yalnız '))]"><div class="notes"><div class="lbl">Not</div><xsl:for-each select="cbc:Note[not(starts-with(.,'Yalnız '))]"><div><xsl:value-of select="."/></div></xsl:for-each></div></xsl:if>` : `<xsl:if test="${LEGAL_NOTE}"><div class="notes"><xsl:for-each select="${LEGAL_NOTE}"><div><xsl:value-of select="."/></div></xsl:for-each></div></xsl:if>`}
<xsl:if test="cbc:Note[.='${INTERNET_IBARE}']"><div class="notes"><div class="lbl">İade bölümü</div><div>${RETURN_SECTION.split("\n").map(esc).join("</div><div>")}</div></div></xsl:if>
${f.banka && opts.banks.length ? `<div class="notes"><div class="lbl">Ödeme</div>${opts.banks.map((b) => `<div>${esc(b)}</div>`).join("")}</div>` : ""}
${look.footer ? `<div class="foot">${esc(look.footer)}</div>` : ""}
</div>
${KAREKOD}</body></html>
</xsl:template>
</xsl:stylesheet>
`;
}
