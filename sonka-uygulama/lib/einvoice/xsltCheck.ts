// Fatura tasarımı XSLT kod ekranı: kullanıcının yazdığı XSLT'nin denetimi. Saf işlev: hem tarayıcıda (düzenleyici) hem sunucuda (kaydet) çalışır.
// XSLT güvenilmeyen girdi sayılır: dış belge / varlık yükleyen, dosya yazan ya da kod çalıştıran yapılar reddedilir.
// Önizleme tarayıcıda, ayrı bir çerçevede ve korumalı (sandbox) alanda çizilir; bu denetim kaydedilen şablonun entegratörde de güvenli kalması içindir.

export const XSLT_MAX = 1_500_000; // logo gömülü şablon ~400 KB

export type XsltCheck = { errors: string[]; warnings: string[] };

/** Yasak yapılar: [desen, açıklama] */
const FORBIDDEN: [RegExp, string][] = [
  [/<!DOCTYPE/i, "DOCTYPE tanımı kullanılamaz (dış varlık yükleme riski)"],
  [/<!ENTITY/i, "ENTITY tanımı kullanılamaz (dış varlık yükleme riski)"],
  [/<([\w.-]+:)?(import|include)\b/, "Başka dosya ekleyen xsl:import / xsl:include kullanılamaz; şablon tek dosya olmalı"],
  [/\bdocument\s*\(/, "document() işlevi kullanılamaz (dış belge okuma)"],
  [/\bunparsed-(text|entity-uri)\w*\s*\(/, "unparsed-text() / unparsed-entity-uri() kullanılamaz"],
  [/<([\w.-]+:)?result-document\b/, "xsl:result-document kullanılamaz (dosya yazma)"],
  [/<[\w.-]+:(script|document|write|output-document)\b/, "Uzantı öğeleri (msxsl:script, exsl:document gibi) kullanılamaz"],
  [/\bsystem-property\s*\(/, "system-property() kullanılamaz"],
];

/** Faturada görünmesi gereken alanlar: şablonda bu UBL alanlarına başvuru yoksa uyarı. */
const REQUIRED: [RegExp, string][] = [
  [/cbc:ID\b/, "fatura numarası (cbc:ID)"],
  [/cbc:UUID\b/, "ETTN (cbc:UUID)"],
  [/cbc:IssueDate\b/, "fatura tarihi (cbc:IssueDate)"],
  [/AccountingSupplierParty/, "satıcı bilgisi (cac:AccountingSupplierParty)"],
  [/AccountingCustomerParty/, "alıcı bilgisi (cac:AccountingCustomerParty)"],
  [/InvoiceLine/, "fatura satırları (cac:InvoiceLine)"],
  [/TaxTotal/, "KDV toplamı (cac:TaxTotal)"],
  [/PayableAmount/, "ödenecek tutar (cbc:PayableAmount)"],
  [/cbc:Note\b/, "notlar (cbc:Note): internet satışı ve e-Arşiv ibareleri buradan yazılır"],
];

export function checkXslt(text: string): XsltCheck {
  const errors: string[] = [];
  const warnings: string[] = [];
  const t = text.trim();
  if (!t) return { errors: ["XSLT boş"], warnings };
  if (t.length > XSLT_MAX) errors.push(`XSLT çok büyük (${Math.round(t.length / 1000)} KB; en çok ${XSLT_MAX / 1000} KB)`);
  if (!t.includes("http://www.w3.org/1999/XSL/Transform")) errors.push("XSLT ad alanı (http://www.w3.org/1999/XSL/Transform) yok; dosya bir XSLT şablonu değil");
  else if (!/<([\w.-]+:)?(stylesheet|transform)\b/.test(t)) errors.push("Kök öğe xsl:stylesheet ya da xsl:transform olmalı");
  for (const [re, msg] of FORBIDDEN) {
    const m = re.exec(t);
    if (m) errors.push(`${msg} (satır ${lineOf(t, m.index)})`);
  }
  for (const [re, what] of REQUIRED) if (!re.test(t)) warnings.push(`Şablonda ${what} görünmüyor`);
  if (!/id=["']karekod["']/.test(t)) warnings.push("Karekod alanı (id=\"karekod\") yok: GİB e-Arşiv faturada karekod ister");
  return { errors, warnings };
}

export function lineOf(text: string, index: number): number {
  let n = 1;
  for (let i = 0; i < index && i < text.length; i++) if (text.charCodeAt(i) === 10) n++;
  return n;
}
