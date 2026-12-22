// [2026-12-21] Servis fişi tasarımı (XSLT). Servis fişi e-belge değil; servisten bu dosyadaki düz XML üretilir ve
// Ayarlar > Fatura tasarımı > Servis fişi'nde kaydedilen XSLT tasarımı bu XML'e uygulanır (önizleme, yazdırma, tarayıcıdan PDF).
// Alanlar Wolvox'un servis fişi rapor veri kümelerinden alındı (scripts/arpview/arp_fields.json: SERVISFIS 57 hazır tasarımda,
// HRKSERVISHRK, SERVISFISISLEMLER, SERVISOZEL). Her öğenin Wolvox karşılığı aşağıdaki SERVICE_XML_FIELDS listesinde.
// Hazır şablon (buildServiceXslt) Sonka'nın sabit servis formunun (app/servis-formu/[id]/page.tsx) görünümünü korur.
// Saf modül: tarayıcıda da (tasarım ekranı), sunucuda da (servis formu, testler) çalışır.

export const SERVICE_XML_ROOT = "ServisFisi";

/** Tarih "yyyy-mm-dd", tarih-saat "yyyy-mm-dd SS:dd" (İstanbul saati). Tutarlar ve miktarlar noktalı ondalık ("1234.50"). */
export type ServiceXmlData = {
  firma: { unvan: string; adres: string; telefonlar: string[]; epostalar: string[]; web: string; vergi: string; yasal: string; logo: string | null };
  fisNo: string;
  tarih: string;
  kayitTarihi: string;
  durum: { kod: string; ad: string };
  iptal: boolean;
  hizmet: string;
  talepTuru: { kod: string; ad: string };
  oncelik: { kod: string; ad: string };
  musteri: { unvan: string; telefon: string; telefon2: string; eposta: string; adres: string; ilce: string; il: string; vergiDairesi: string; vergiNo: string };
  cihaz: { urunAdi: string; marka: string; model: string; seriNo: string; garantiBitis: string } | null;
  teknisyen: string;
  musteriGrubu: string;
  randevu: { baslangic: string; bitis: string };
  calisma: { baslama: string; bitis: string };
  gelis: { tarih: string; getiren: string; personel: string };
  teslim: { tarih: string; teslimAlan: string; personel: string };
  garanti: boolean;
  musteriAriza: string;
  tespit: string;
  ekParcalar: string;
  aciklama: string;
  teknisyenNotu: string;
  satirlar: { ad: string; turKod: string; tur: string; miktar: number; birimFiyat: number; tutar: number; garanti: boolean; seriNolar: string[] }[];
  toplamlar: { parca: number; iscilik: number; ulasim: number; diger: number; genel: number; tahsil: number; kalan: number; yaziIle: string };
  imza: { ad: string; tarih: string; resim: string | null };
};

/** Tasarım ekranındaki açıklama: XML yolu → anlamı (Wolvox alanı). */
export const SERVICE_XML_FIELDS: [string, string][] = [
  ["Firma/Unvan, Adres, Telefon, Eposta, Web, Vergi, Yasal, Logo", "Ayarlar > Genel'deki firma bilgisi; Logo data: adresi (png / jpg, 300 KB'a kadar)"],
  ["FisNo", "servis fişi no (Wolvox SERVIS_NO)"],
  ["Tarih, KayitTarihi", "fiş tarihi (bitiş, plan ya da kayıt) ve kayıt tarihi"],
  ["Durum (@kod), Iptal", "servis durumu; iptal edildiyse Iptal = evet"],
  ["Hizmet, TalepTuru, Oncelik", "hizmet adı, talep türü, öncelik"],
  ["Musteri/Unvan, Telefon, Telefon2, Eposta, Adres, Ilce, Il, VergiDairesi, VergiNo", "TICARI_UNVANI, ADRESI, ILCESI, ILI, VERGI_DAIRESI, VERGI_NO"],
  ["Cihaz/UrunAdi, Marka, Model, SeriNo, GarantiBitis", "URUN_ADI, MARKASI, MODELI, SERI_NO"],
  ["Teknisyen, MusteriGrubu", "atanan teknisyen, müşteri grubu (partner)"],
  ["Randevu/Baslangic, Bitis · Calisma/Baslama, Bitis", "randevu saati; servisin başlama ve bitişi (SERVISFISISLEMLER BSL / BTS)"],
  ["Gelis/Tarih, Getiren, Personel", "GELIS_TARIHI, GELIS_MUSTERI, GELIS_PERSONEL"],
  ["Teslim/Tarih, TeslimAlan, Personel", "TESLIM_TARIHI, TESLIM_MUSTERI, TESLIM_PERSONEL"],
  ["Garanti", "garanti kapsamında mı (evet / hayir)"],
  ["MusteriAriza, Tespit, EkParcalar, Aciklama, TeknisyenNotu", "MUSTERI_ARIZA, teknisyenin tespiti, EK_PARCALAR, servis açıklaması, kapanış notu"],
  ["Satirlar/Satir: SiraNo, Ad, Tur (@kod), Miktar, BirimFiyat, Tutar, Garanti, SeriNolar/SeriNo", "yapılan işlemler ve malzemeler (HRKSERVISHRK)"],
  ["Toplamlar/Parca, Iscilik, Ulasim, Diger, Genel, Tahsil, Kalan, YaziIle", "TOPLAM_PARCA_KPB, TOPLAM_ISCILIK_KPB, TOPLAM_GENEL_KPB, YAZI_ILE_KPB"],
  ["Imza/Ad, Tarih, Resim", "müşterinin ekranda attığı imza (Resim data: adresi)"],
];

// XML 1.0'da yazılamayan denetim karakterleri (kullanıcı metninden gelebilir) atılır; yoksa belge okunamaz.
// eslint-disable-next-line no-control-regex
const CTRL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g;
export const xmlText = (v: unknown) => String(v ?? "").replace(CTRL, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const num = (v: number) => (Number.isFinite(v) ? (Math.round(v * 1000) / 1000).toString() : "0");
const yn = (b: boolean) => (b ? "evet" : "hayir");
/** Yalnız png / jpg data: adresi geçer (görüntüleyicide başka adrese istek gitmesin). */
const dataImg = (v: string | null) => (v && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v) ? v : "");

/** Servisten üretilen servis fişi XML'i. */
export function buildServiceXml(x: ServiceXmlData): string {
  const e = (tag: string, v: unknown, attrs = "") => `<${tag}${attrs}>${xmlText(v)}</${tag}>`;
  const f = x.firma, m = x.musteri, c = x.cihaz, t = x.toplamlar;
  return `<?xml version="1.0" encoding="UTF-8"?>
<${SERVICE_XML_ROOT} surum="1">
<Firma>${e("Unvan", f.unvan)}${e("Adres", f.adres)}${f.telefonlar.map((p) => e("Telefon", p)).join("")}${f.epostalar.map((p) => e("Eposta", p)).join("")}${e("Web", f.web)}${e("Vergi", f.vergi)}${e("Yasal", f.yasal)}${e("Logo", dataImg(f.logo))}</Firma>
${e("FisNo", x.fisNo)}${e("Tarih", x.tarih)}${e("KayitTarihi", x.kayitTarihi)}${e("Durum", x.durum.ad, ` kod="${xmlText(x.durum.kod)}"`)}${e("Iptal", yn(x.iptal))}
${e("Hizmet", x.hizmet)}${e("TalepTuru", x.talepTuru.ad, ` kod="${xmlText(x.talepTuru.kod)}"`)}${e("Oncelik", x.oncelik.ad, ` kod="${xmlText(x.oncelik.kod)}"`)}
<Musteri>${e("Unvan", m.unvan)}${e("Telefon", m.telefon)}${e("Telefon2", m.telefon2)}${e("Eposta", m.eposta)}${e("Adres", m.adres)}${e("Ilce", m.ilce)}${e("Il", m.il)}${e("VergiDairesi", m.vergiDairesi)}${e("VergiNo", m.vergiNo)}</Musteri>
${c ? `<Cihaz>${e("UrunAdi", c.urunAdi)}${e("Marka", c.marka)}${e("Model", c.model)}${e("SeriNo", c.seriNo)}${e("GarantiBitis", c.garantiBitis)}</Cihaz>` : ""}
${e("Teknisyen", x.teknisyen)}${e("MusteriGrubu", x.musteriGrubu)}
<Randevu>${e("Baslangic", x.randevu.baslangic)}${e("Bitis", x.randevu.bitis)}</Randevu>
<Calisma>${e("Baslama", x.calisma.baslama)}${e("Bitis", x.calisma.bitis)}</Calisma>
<Gelis>${e("Tarih", x.gelis.tarih)}${e("Getiren", x.gelis.getiren)}${e("Personel", x.gelis.personel)}</Gelis>
<Teslim>${e("Tarih", x.teslim.tarih)}${e("TeslimAlan", x.teslim.teslimAlan)}${e("Personel", x.teslim.personel)}</Teslim>
${e("Garanti", yn(x.garanti))}${e("MusteriAriza", x.musteriAriza)}${e("Tespit", x.tespit)}${e("EkParcalar", x.ekParcalar)}${e("Aciklama", x.aciklama)}${e("TeknisyenNotu", x.teknisyenNotu)}
<Satirlar>
${x.satirlar.map((s, i) => `<Satir>${e("SiraNo", i + 1)}${e("Ad", s.ad)}${e("Tur", s.tur, ` kod="${xmlText(s.turKod)}"`)}${e("Miktar", num(s.miktar))}${e("BirimFiyat", num(s.birimFiyat))}${e("Tutar", num(s.tutar))}${e("Garanti", yn(s.garanti))}<SeriNolar>${s.seriNolar.map((n) => e("SeriNo", n)).join("")}</SeriNolar></Satir>`).join("\n")}
</Satirlar>
<Toplamlar>${e("Parca", num(t.parca))}${e("Iscilik", num(t.iscilik))}${e("Ulasim", num(t.ulasim))}${e("Diger", num(t.diger))}${e("Genel", num(t.genel))}${e("Tahsil", num(t.tahsil))}${e("Kalan", num(t.kalan))}${e("YaziIle", t.yaziIle)}</Toplamlar>
<Imza>${e("Ad", x.imza.ad)}${e("Tarih", x.imza.tarih)}${e("Resim", dataImg(x.imza.resim))}</Imza>
</${SERVICE_XML_ROOT}>
`;
}

/** Önizleme örnekleri: saha işi (montaj / bakım) ve atölyeye gelen cihaz. Firma bilgisi çağırandan gelir. */
export function sampleServiceData(kind: string, firma: ServiceXmlData["firma"], today = new Date()): ServiceXmlData {
  const ymd = today.toISOString().slice(0, 10);
  const atolye = kind === "atolye";
  const satirlar: ServiceXmlData["satirlar"] = atolye
    ? [
      { ad: "Pompa motoru değişimi", turKod: "ISCILIK", tur: "İşçilik", miktar: 1, birimFiyat: 450, tutar: 450, garanti: false, seriNolar: [] },
      { ad: "Pompa motoru 24V", turKod: "PARCA", tur: "Parça", miktar: 1, birimFiyat: 1850, tutar: 1850, garanti: false, seriNolar: ["PM-2026-0042"] },
      { ad: "Membran 75 GPD", turKod: "PARCA", tur: "Parça", miktar: 1, birimFiyat: 0, tutar: 0, garanti: true, seriNolar: [] },
    ]
    : [
      { ad: "Periyodik bakım", turKod: "ISCILIK", tur: "İşçilik", miktar: 1, birimFiyat: 600, tutar: 600, garanti: false, seriNolar: [] },
      { ad: "Yedek filtre seti", turKod: "PARCA", tur: "Parça", miktar: 2, birimFiyat: 750, tutar: 1500, garanti: false, seriNolar: [] },
      { ad: "Yol ücreti", turKod: "ULASIM", tur: "Ulaşım", miktar: 1, birimFiyat: 150, tutar: 150, garanti: false, seriNolar: [] },
    ];
  const sum = (k: string) => satirlar.filter((s) => s.turKod === k).reduce((a, s) => a + s.tutar, 0);
  const genel = satirlar.reduce((a, s) => a + s.tutar, 0);
  const tahsil = atolye ? 1000 : genel;
  return {
    firma, fisNo: atolye ? "20260124" : "20260123", tarih: ymd, kayitTarihi: ymd,
    durum: { kod: "DONE", ad: "Yapıldı" }, iptal: false, hizmet: atolye ? "Cihaz tamiri" : "Periyodik bakım",
    talepTuru: atolye ? { kod: "ARIZA", ad: "Arıza" } : { kod: "BAKIM", ad: "Bakım" }, oncelik: { kod: "NORMAL", ad: "Normal" },
    musteri: { unvan: "Örnek Müşteri Ltd. Şti.", telefon: "0555 000 00 00", telefon2: "", eposta: "musteri@ornek.com", adres: "Örnek Mah. Deneme Sok. No 1, Kadıköy / İstanbul", ilce: "Kadıköy", il: "İstanbul", vergiDairesi: "Kadıköy", vergiNo: "1234567890" },
    cihaz: { urunAdi: "Su arıtma cihazı (5 aşamalı)", marka: "Örnek", model: "RO-500", seriNo: "SN-2026-0001", garantiBitis: `${today.getFullYear() + 1}${ymd.slice(4)}` },
    teknisyen: "Ali Yılmaz", musteriGrubu: "",
    randevu: atolye ? { baslangic: "", bitis: "" } : { baslangic: `${ymd} 10:00`, bitis: `${ymd} 11:00` },
    calisma: { baslama: `${ymd} 10:05`, bitis: `${ymd} 10:50` },
    gelis: atolye ? { tarih: ymd, getiren: "Ayşe Demir", personel: "Mehmet Kaya" } : { tarih: "", getiren: "", personel: "" },
    teslim: atolye ? { tarih: ymd, teslimAlan: "Ayşe Demir", personel: "Mehmet Kaya" } : { tarih: "", teslimAlan: "", personel: "" },
    garanti: false,
    musteriAriza: atolye ? "Cihaz su vermiyor, motor sesi geliyor." : "",
    tespit: atolye ? "Pompa motoru yanmış; membran garanti kapsamında değiştirildi." : "Filtreler değiştirildi, kaçak kontrolü yapıldı.",
    ekParcalar: atolye ? "Adaptör, hortum" : "", aciklama: "", teknisyenNotu: "Bir sonraki bakım 6 ay sonra.",
    satirlar,
    toplamlar: { parca: sum("PARCA"), iscilik: sum("ISCILIK"), ulasim: sum("ULASIM"), diger: sum("DIGER"), genel, tahsil, kalan: genel - tahsil, yaziIle: "" },
    imza: { ad: atolye ? "Ayşe Demir" : "Örnek Müşteri", tarih: `${ymd} 10:55`, resim: null },
  };
}

// ---- Hazır şablon (XSLT 1.0): sabit servis formunun görünümü ----
const DT = (x: string) => `<xsl:if test="string(${x})"><xsl:value-of select="concat(substring(${x},9,2),'.',substring(${x},6,2),'.',substring(${x},1,4))"/><xsl:if test="string-length(${x}) &gt; 10"><xsl:value-of select="concat('&#160;',substring(${x},12,5))"/></xsl:if></xsl:if>`;
const TL = (x: string) => `<xsl:value-of select="concat('₺',format-number(${x},'#.##0,00','tr'))"/>`;

/** Sonka'nın hazır servis formu (Firma/Logo varsa başlığa konur). */
export function buildServiceXslt(): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
<xsl:output method="html" encoding="UTF-8" indent="no"/>
<xsl:decimal-format name="tr" decimal-separator="," grouping-separator="."/>
<!-- Sonka servis fişi: hazır şablon. Veri: ServisFisi XML'i (alanlar tasarım ekranında listelenir). -->
<xsl:template match="/"><xsl:apply-templates select="ServisFisi"/></xsl:template>
<xsl:template match="ServisFisi">
<html lang="tr"><head><meta charset="UTF-8"/><title>Servis formu <xsl:value-of select="FisNo"/></title>
<style>body{margin:0;background:#fff;color:#000;font-family:Arial,Helvetica,sans-serif}.sf{max-width:800px;margin:20px auto;padding:24px;font-size:13px}
header{display:flex;justify-content:space-between;border-bottom:2px solid #000;padding-bottom:8px;margin-bottom:12px}.co{display:flex;gap:12px;align-items:flex-start}
h1{margin:0;font-size:20px}h2{margin:0}h3{font-size:14px;margin:14px 0 6px}.banner{border:2px solid #b00;color:#b00;font-weight:700;text-align:center;padding:4px;margin-bottom:10px}
table{width:100%;border-collapse:collapse;margin-bottom:12px}th,td{border:1px solid #000;padding:5px 6px;text-align:left;vertical-align:top}th{background:#f8fafc;font-size:12px;text-transform:uppercase}
.items td:nth-child(n+3),tfoot td{text-align:right}.box{border:1px solid #000;min-height:60px;padding:6px;margin-bottom:10px;white-space:pre-wrap}.small{font-size:11px}
.sign{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:24px}.sign&gt;div{border:1px solid #000;padding:8px;min-height:110px;display:flex;flex-direction:column;gap:10px}
@media print{.sf{margin:0;padding:0 1px;font-size:12px}th,td{padding:3px 5px}.box{min-height:40px}.sign{margin-top:14px}.sign&gt;div{min-height:90px;gap:6px}@page{size:A4;margin:10mm}}</style></head>
<body><div class="sf">
<xsl:if test="Iptal='evet'"><div class="banner">İPTAL EDİLDİ</div></xsl:if>
<header>
 <div class="co"><xsl:if test="string(Firma/Logo)"><img src="{Firma/Logo}" alt="" style="max-height:60px;max-width:140px"/></xsl:if>
  <div><h1><xsl:value-of select="Firma/Unvan"/></h1><div><xsl:value-of select="Firma/Adres"/></div>
  <div><xsl:for-each select="Firma/Telefon"><xsl:if test="position() &gt; 1"> · </xsl:if><xsl:value-of select="."/></xsl:for-each></div></div></div>
 <div style="text-align:right"><h2>SERVİS FORMU</h2><div>Form No: <b><xsl:value-of select="FisNo"/></b></div><div>Tarih: ${DT("Tarih")}</div></div>
</header>
<table class="info"><tbody>
 <tr><th>Müşteri</th><td><xsl:value-of select="Musteri/Unvan"/></td><th>Telefon</th><td><xsl:value-of select="Musteri/Telefon"/></td></tr>
 <tr><th>Adres</th><td colspan="3"><xsl:value-of select="Musteri/Adres"/></td></tr>
 <tr><th>Cihaz</th><td><xsl:for-each select="Cihaz"><xsl:value-of select="normalize-space(concat(UrunAdi,' ',Marka,' ',Model))"/><xsl:if test="string(SeriNo)"> · <xsl:value-of select="SeriNo"/></xsl:if><xsl:if test="string(GarantiBitis)"> · garanti ${DT("GarantiBitis")}</xsl:if></xsl:for-each></td><th>Hizmet</th><td><xsl:value-of select="Hizmet"/></td></tr>
 <tr><th>Talep türü</th><td><xsl:value-of select="TalepTuru"/><xsl:if test="Oncelik/@kod='ACIL'"> · Acil</xsl:if></td><th>Randevu</th><td>${DT("Randevu/Baslangic")}<xsl:if test="string(Randevu/Bitis)">–<xsl:value-of select="substring(Randevu/Bitis,12,5)"/></xsl:if></td></tr>
 <tr><th>Başlama</th><td>${DT("Calisma/Baslama")}</td><th>Bitiş</th><td>${DT("Calisma/Bitis")}</td></tr>
 <xsl:choose>
  <xsl:when test="string(MusteriGrubu)"><tr><th>Müşteri grubu</th><td><xsl:value-of select="MusteriGrubu"/></td><th>Teknisyen</th><td><xsl:value-of select="Teknisyen"/></td></tr></xsl:when>
  <xsl:otherwise><tr><th>Teknisyen</th><td colspan="3"><xsl:value-of select="Teknisyen"/></td></tr></xsl:otherwise>
 </xsl:choose>
 <xsl:if test="string(Tespit)"><tr><th>Tespit</th><td colspan="3"><xsl:value-of select="Tespit"/></td></tr></xsl:if>
 <xsl:if test="string(Gelis/Tarih) or string(MusteriAriza) or string(EkParcalar) or Garanti='evet'">
  <tr><th>Geliş</th><td>${DT("Gelis/Tarih")}<xsl:if test="string(Gelis/Getiren)"> · <xsl:value-of select="Gelis/Getiren"/></xsl:if></td><th>Garanti</th><td><xsl:choose><xsl:when test="Garanti='evet'">Garanti kapsamında</xsl:when><xsl:otherwise>Garanti dışı</xsl:otherwise></xsl:choose></td></tr>
  <tr><th>Bildirilen arıza</th><td colspan="3"><xsl:value-of select="MusteriAriza"/></td></tr>
  <tr><th>Ek parçalar</th><td colspan="3"><xsl:value-of select="EkParcalar"/></td></tr>
 </xsl:if>
 <xsl:if test="string(Teslim/Tarih)"><tr><th>Teslim</th><td>${DT("Teslim/Tarih")}</td><th>Teslim alan</th><td><xsl:value-of select="Teslim/TeslimAlan"/></td></tr></xsl:if>
</tbody></table>
<h3>YAPILAN İŞLEMLER VE KULLANILAN MALZEMELER</h3>
<table class="items">
 <thead><tr><th>#</th><th>Ürün / Hizmet</th><th>Tür</th><th>Miktar</th><th>Birim fiyat</th><th>Tutar</th></tr></thead>
 <tbody>
  <xsl:for-each select="Satirlar/Satir"><tr><td><xsl:value-of select="SiraNo"/></td><td><xsl:value-of select="Ad"/><xsl:if test="Garanti='evet'"> (garanti)</xsl:if><xsl:if test="SeriNolar/SeriNo"> · No: <xsl:for-each select="SeriNolar/SeriNo"><xsl:if test="position() &gt; 1">, </xsl:if><xsl:value-of select="."/></xsl:for-each></xsl:if></td><td><xsl:value-of select="Tur"/></td><td><xsl:value-of select="format-number(Miktar,'#.##0,###','tr')"/></td><td>${TL("BirimFiyat")}</td><td>${TL("Tutar")}</td></tr></xsl:for-each>
  <xsl:call-template name="bos"><xsl:with-param name="i" select="count(Satirlar/Satir) + 1"/></xsl:call-template>
 </tbody>
 <tfoot>
  <xsl:if test="Toplamlar/Parca != 0"><tr><th colspan="5">Parça</th><td>${TL("Toplamlar/Parca")}</td></tr></xsl:if>
  <xsl:if test="Toplamlar/Iscilik != 0"><tr><th colspan="5">İşçilik</th><td>${TL("Toplamlar/Iscilik")}</td></tr></xsl:if>
  <xsl:if test="Toplamlar/Ulasim != 0"><tr><th colspan="5">Ulaşım</th><td>${TL("Toplamlar/Ulasim")}</td></tr></xsl:if>
  <xsl:if test="Toplamlar/Diger != 0"><tr><th colspan="5">Diğer</th><td>${TL("Toplamlar/Diger")}</td></tr></xsl:if>
  <tr><th colspan="5">TOPLAM</th><td>${TL("Toplamlar/Genel")}</td></tr>
  <tr><th colspan="5">Tahsil edilen</th><td>${TL("Toplamlar/Tahsil")}</td></tr>
  <tr><th colspan="5">Kalan</th><td>${TL("Toplamlar/Kalan")}</td></tr>
 </tfoot>
</table>
<div class="box"><b>Teknisyen notu:</b><xsl:text> </xsl:text><xsl:value-of select="TeknisyenNotu"/></div>
<p class="small">Yukarıda belirtilen işlemler yapılmış, cihaz çalışır durumda teslim edilmiştir. Müşteri, cihazı kontrol ederek teslim almıştır.</p>
<div class="sign">
 <div><b>TESLİM EDEN (Teknisyen)</b><div>Ad Soyad: <xsl:value-of select="Teknisyen"/></div><div>Tarih:</div><div>İmza:</div></div>
 <div><b>TESLİM ALAN (Müşteri)</b><div>Ad Soyad: <xsl:value-of select="Imza/Ad"/></div><div>Tarih: ${DT("Imza/Tarih")}</div><div>İmza: <xsl:if test="string(Imza/Resim)"><img src="{Imza/Resim}" alt="Müşteri imzası" style="max-height:70px;vertical-align:middle"/></xsl:if></div></div>
</div>
</div></body></html>
</xsl:template>
<!-- Formda en az 5 satır görünsün (boş satırlar elle doldurulur) -->
<xsl:template name="bos"><xsl:param name="i"/><xsl:if test="$i &lt;= 5"><tr><td><xsl:value-of select="$i"/></td><td>&#160;</td><td></td><td></td><td></td><td></td></tr><xsl:call-template name="bos"><xsl:with-param name="i" select="$i + 1"/></xsl:call-template></xsl:if></xsl:template>
</xsl:stylesheet>
`;
}
