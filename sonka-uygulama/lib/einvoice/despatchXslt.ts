// e-İrsaliye (UBL-TR DespatchAdvice) görüntüleme şablonu (XSLT 1.0). Fatura tasarımının görünümünü izler (şablon, renk, logo,
// logo boyutu, yazı boyutu, firma altı not, alt not); faturaya özgü alanlar (tutarlar, KDV, banka, karekod) yoktur, e-İrsaliyede
// fiyat yazılmaz. İki kullanım (faturadaki gibi): entegratör portalına "irsaliye şablonu" olarak yüklenir ya da "e-İrsaliyeye göm"
// açıksa UBL'de AdditionalDocumentReference (DocumentType XSLT) olarak gider. Doğrulanmadı: GİB / entegratör doğrulayıcısında denenmedi.
import { esc } from "./xml";
import type { InvoiceLookFull } from "../invoiceDesign";

const FONT_PX: Record<InvoiceLookFull["size"], number> = { kucuk: 11.5, normal: 12.5, buyuk: 14 };
const LOGO_PX: Record<InvoiceLookFull["logoSize"], number> = { kucuk: 50, normal: 70, buyuk: 95 };

const DATE = (x: string) => `<xsl:value-of select="concat(substring(${x},9,2),'.',substring(${x},6,2),'.',substring(${x},1,4))"/>`;

export function buildDespatchXslt(look: InvoiceLookFull, opts: { logo: string | null }): string {
  const acc = /^#[0-9a-f]{6}$/i.test(look.accent) ? look.accent : "#1f4e79";
  const logoImg = opts.logo && look.logo !== "yok" ? `<img src="${esc(opts.logo)}" alt="" style="max-height:${LOGO_PX[look.logoSize]}px;max-width:${LOGO_PX[look.logoSize] * 2.2}px"/>` : "";
  const tableCss = look.template === "cizgili"
    ? `th{background:${acc};color:#fff}td,th{border:1px solid #e3e3e3}tbody tr:nth-child(even) td{background:#f5f6f8}`
    : look.template === "sade" ? `th{border-bottom:1px solid #222}tbody tr:last-child td{border-bottom:1px solid #222}`
    : `th{background:#f4f8fb}td,th{border-bottom:1px solid #e3e3e3}`;
  const sh = "cac:Shipment";
  return `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
 xmlns:des="urn:oasis:names:specification:ubl:schema:xsd:DespatchAdvice-2"
 xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
 xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"
 exclude-result-prefixes="des cac cbc">
<xsl:output method="html" encoding="UTF-8" indent="no"/>
<xsl:decimal-format name="tr" decimal-separator="," grouping-separator="."/>
<!-- Sonka e-İrsaliye tasarımı: ${esc(look.template)} -->
<xsl:template name="birim"><xsl:param name="k"/><xsl:choose><xsl:when test="$k='C62' or $k='NIU'">Adet</xsl:when><xsl:when test="$k='KGM'">Kg</xsl:when><xsl:when test="$k='LTR'">Lt</xsl:when><xsl:when test="$k='MTR'">m</xsl:when><xsl:when test="$k='MTK'">m²</xsl:when><xsl:when test="$k='HUR'">Saat</xsl:when><xsl:when test="$k='DAY'">Gün</xsl:when><xsl:when test="$k='SET'">Set</xsl:when><xsl:when test="$k='BX'">Kutu</xsl:when><xsl:when test="$k='PA'">Paket</xsl:when><xsl:otherwise><xsl:value-of select="$k"/></xsl:otherwise></xsl:choose></xsl:template>
<xsl:template name="ad"><xsl:param name="p"/><xsl:choose><xsl:when test="$p/cac:PartyName/cbc:Name"><xsl:value-of select="$p/cac:PartyName/cbc:Name"/></xsl:when><xsl:otherwise><xsl:value-of select="concat($p/cac:Person/cbc:FirstName,' ',$p/cac:Person/cbc:FamilyName)"/></xsl:otherwise></xsl:choose></xsl:template>
<xsl:template name="adres"><xsl:param name="a"/><xsl:value-of select="$a/cbc:StreetName"/>&#160;<xsl:value-of select="$a/cbc:BuildingNumber"/>&#160;<xsl:value-of select="$a/cbc:CitySubdivisionName"/> / <xsl:value-of select="$a/cbc:CityName"/></xsl:template>
<xsl:template name="taraf"><xsl:param name="p"/>
 <b><xsl:call-template name="ad"><xsl:with-param name="p" select="$p"/></xsl:call-template></b>
 <div><xsl:call-template name="adres"><xsl:with-param name="a" select="$p/cac:PostalAddress"/></xsl:call-template></div>
 <xsl:if test="$p/cac:Contact/cbc:Telephone or $p/cac:Contact/cbc:ElectronicMail"><div><xsl:value-of select="$p/cac:Contact/cbc:Telephone"/>&#160;<xsl:value-of select="$p/cac:Contact/cbc:ElectronicMail"/></div></xsl:if>
 <div>Vergi dairesi: <xsl:value-of select="$p/cac:PartyTaxScheme/cac:TaxScheme/cbc:Name"/> · <xsl:value-of select="$p/cac:PartyIdentification/cbc:ID[@schemeID='VKN' or @schemeID='TCKN']/@schemeID"/>: <xsl:value-of select="$p/cac:PartyIdentification/cbc:ID[@schemeID='VKN' or @schemeID='TCKN']"/></div>
 <xsl:if test="$p/cac:PartyIdentification/cbc:ID[@schemeID='MERSISNO']"><div>MERSİS no: <xsl:value-of select="$p/cac:PartyIdentification/cbc:ID[@schemeID='MERSISNO']"/></div></xsl:if>
 <xsl:if test="$p/cbc:WebsiteURI"><div><xsl:value-of select="$p/cbc:WebsiteURI"/></div></xsl:if>
</xsl:template>
<xsl:template match="/"><xsl:apply-templates select="des:DespatchAdvice"/></xsl:template>
<xsl:template match="des:DespatchAdvice">
<html lang="tr"><head><meta charset="UTF-8"/><title>e-İrsaliye <xsl:value-of select="cbc:ID"/></title>
<style>body{font-family:Arial,Helvetica,sans-serif;color:#222;font-size:${FONT_PX[look.size]}px;background:#fff}.page{max-width:794px;margin:0 auto;padding:28px}
.head{display:flex;justify-content:space-between;gap:20px;border-bottom:2px solid ${acc};padding-bottom:12px}.co{display:flex;gap:12px}.meta{text-align:right}
h1{color:${acc};font-size:1.4em;margin:0 0 6px}.hnote{color:${acc};margin-top:4px}.to{margin:16px 0 8px}.small{font-size:.85em}
.two{display:flex;gap:24px;flex-wrap:wrap}.two>div{flex:1 1 300px}
table{width:100%;border-collapse:collapse;margin-top:8px}td,th{padding:6px;text-align:left;vertical-align:top}.r{text-align:right;white-space:nowrap}${tableCss}
.sub{color:#666;font-size:.9em}.box{margin-top:14px;border-top:1px solid #e3e3e3;padding-top:8px}
.notes{margin-top:20px;border-top:1px solid #e3e3e3;padding-top:8px;white-space:pre-wrap}.lbl{color:#777;font-size:.85em;text-transform:uppercase}.foot{margin-top:18px;text-align:center;color:#777;font-size:.85em}</style></head>
<body><div class="page">
<div class="head">
 <div class="co">${look.logo === "sol" ? logoImg : ""}<div><xsl:call-template name="taraf"><xsl:with-param name="p" select="cac:DespatchSupplierParty/cac:Party"/></xsl:call-template>${look.headerNote ? `<div class="hnote">${esc(look.headerNote)}</div>` : ""}</div></div>
 <div class="meta">${look.logo === "sag" ? `<div>${logoImg}</div>` : ""}<h1>E-İRSALİYE</h1>
  <div>İrsaliye no: <b><xsl:value-of select="cbc:ID"/></b></div>
  <div>Düzenleme: <b>${DATE("cbc:IssueDate")}&#160;<xsl:value-of select="substring(cbc:IssueTime,1,5)"/></b></div>
  <div>Fiili sevk: <b>${DATE(`${sh}/cac:Delivery/cac:Despatch/cbc:ActualDespatchDate`)}&#160;<xsl:value-of select="substring(${sh}/cac:Delivery/cac:Despatch/cbc:ActualDespatchTime,1,5)"/></b></div>
  <div>Senaryo: <b><xsl:value-of select="cbc:ProfileID"/></b> · Tip: <b><xsl:value-of select="cbc:DespatchAdviceTypeCode"/></b></div>
  <xsl:for-each select="cac:OrderReference"><div>Sipariş: <b><xsl:value-of select="cbc:ID"/></b> · ${DATE("cbc:IssueDate")}</div></xsl:for-each>
  <div class="small">ETTN: <xsl:value-of select="cbc:UUID"/></div>
 </div>
</div>
<div class="two to">
 <div><div class="lbl">Sayın</div><xsl:call-template name="taraf"><xsl:with-param name="p" select="cac:DeliveryCustomerParty/cac:Party"/></xsl:call-template></div>
 <div><xsl:if test="normalize-space(${sh}/cac:Delivery/cac:DeliveryAddress)"><div class="lbl">Teslimat adresi</div><div><xsl:call-template name="adres"><xsl:with-param name="a" select="${sh}/cac:Delivery/cac:DeliveryAddress"/></xsl:call-template></div></xsl:if></div>
</div>
<div class="box two">
 <div><div class="lbl">Araç ve sürücü</div>
  <xsl:for-each select="${sh}/cac:ShipmentStage/cac:TransportMeans/cac:RoadTransport/cbc:LicensePlateID"><div>Plaka: <b><xsl:value-of select="."/></b></div></xsl:for-each>
  <xsl:for-each select="${sh}/cac:TransportHandlingUnit/cac:TransportEquipment/cbc:ID"><div>Dorse: <b><xsl:value-of select="."/></b></div></xsl:for-each>
  <xsl:for-each select="${sh}/cac:ShipmentStage/cac:DriverPerson"><div>Sürücü: <b><xsl:value-of select="concat(cbc:FirstName,' ',cbc:FamilyName)"/></b> · TCKN <xsl:value-of select="cbc:NationalityID"/></div></xsl:for-each>
  <xsl:if test="not(${sh}/cac:ShipmentStage)"><div>—</div></xsl:if>
 </div>
 <div><div class="lbl">Taşıyıcı</div>
  <xsl:for-each select="${sh}/cac:Delivery/cac:CarrierParty"><div><b><xsl:call-template name="ad"><xsl:with-param name="p" select="."/></xsl:call-template></b> · <xsl:value-of select="cac:PartyIdentification/cbc:ID/@schemeID"/>: <xsl:value-of select="cac:PartyIdentification/cbc:ID"/></div></xsl:for-each>
  <xsl:if test="${sh}/cac:Delivery/cbc:TrackingID"><div>Takip no: <b><xsl:value-of select="${sh}/cac:Delivery/cbc:TrackingID"/></b></div></xsl:if>
  <xsl:if test="not(${sh}/cac:Delivery/cac:CarrierParty) and not(${sh}/cac:Delivery/cbc:TrackingID)"><div>—</div></xsl:if>
 </div>
</div>
<table><thead><tr><th>#</th><th>Kod</th><th>Mal</th><th class="r">Sevk edilen miktar</th></tr></thead><tbody>
<xsl:for-each select="cac:DespatchLine"><tr>
 <td><xsl:value-of select="cbc:ID"/></td>
 <td><xsl:value-of select="cac:Item/cac:SellersItemIdentification/cbc:ID"/></td>
 <td><xsl:value-of select="cac:Item/cbc:Name"/><xsl:for-each select="cbc:Note"><div class="sub"><xsl:value-of select="."/></div></xsl:for-each></td>
 <td class="r"><xsl:value-of select="format-number(cbc:DeliveredQuantity, '#.##0,###', 'tr')"/>&#160;<xsl:call-template name="birim"><xsl:with-param name="k" select="cbc:DeliveredQuantity/@unitCode"/></xsl:call-template></td>
</tr></xsl:for-each>
</tbody></table>
<div class="small" style="text-align:right;margin-top:6px">Toplam kalem: <xsl:value-of select="cbc:LineCountNumeric"/></div>
<xsl:if test="cbc:Note"><div class="notes"><div class="lbl">Not</div><xsl:for-each select="cbc:Note"><div><xsl:value-of select="."/></div></xsl:for-each></div></xsl:if>
${look.footer ? `<div class="foot">${esc(look.footer)}</div>` : ""}
</div></body></html>
</xsl:template>
</xsl:stylesheet>
`;
}
