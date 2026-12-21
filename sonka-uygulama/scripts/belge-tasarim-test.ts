// Servis fişi ve e-Arşiv tasarımı (XSLT): saf işlevlerin testi. Veritabanı gerekmez.
// Çalıştırma: npx tsx scripts/belge-tasarim-test.ts [klasör]  (klasör verilirse örnek XML'ler ve hazır şablon oraya yazılır)
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { checkXslt } from "../lib/einvoice/xsltCheck";
import { activeKey, designsKey, xsltDesignKey, isXsltDoc, XSLT_DOCS, XSLT_ACTIVE_KEY, XSLT_DESIGNS_KEY, DESPATCH_EMBED_KEY, FIRMA_LOGO, EMPTY_IMG, fillLogo } from "../lib/einvoice/xsltKeys";
import { buildServiceXml, buildServiceXslt, sampleServiceData, xmlText, SERVICE_XML_ROOT } from "../lib/serviceDoc";

let passed = 0;
const t = (name: string, fn: () => unknown) => { fn(); passed++; console.log("✓", name); };
const firma = { unvan: "Örnek Su Arıtma & Ortakları", adres: "Deneme Sok. 5, Kadıköy / İstanbul", telefonlar: ["0216 000 00 00", "0555 111 11 11"], epostalar: ["bilgi@ornek.test"], web: "www.ornek.test", vergi: "Kadıköy / 1234567890", yasal: "", logo: null };

t("Belge türleri ayrı anahtarlarda (fatura anahtarları değişmedi)", () => {
  assert.deepEqual([...XSLT_DOCS], ["fatura", "earsiv", "irsaliye", "servis"]);
  assert.equal(XSLT_DESIGNS_KEY, "invoice.xsltDesigns");
  assert.equal(XSLT_ACTIVE_KEY, "invoice.xsltActive");
  assert.equal(designsKey("irsaliye"), "despatch.xsltDesigns");
  const all = XSLT_DOCS.flatMap((d) => [designsKey(d), activeKey(d), xsltDesignKey("abcdefabcdef", d)]);
  assert.equal(new Set(all).size, all.length);
  assert.ok(!all.includes(DESPATCH_EMBED_KEY));
  assert.ok(isXsltDoc("earsiv") && isXsltDoc("servis") && !isXsltDoc("teklif") && !isXsltDoc(null) && !isXsltDoc("__proto__"));
});

t("Hazır şablonlar belgeyi Türkçe işaretler (büyük harfte İ)", () => {
  assert.match(buildServiceXslt(), /<html lang="tr">/);
});

t("Logo: gömülü resim ve firma logosu yer tutucusu denetimden geçer, doğru doldurulur", () => {
  const svg = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnLz4=";
  const png = "data:image/png;base64,iVBORw0KGgo=";
  const x = buildServiceXslt().replace("<h1>", `<img src="${png}" alt="Logo"/><img src="${svg}"/><img src="${FIRMA_LOGO}" alt="Logo"/><h1>`);
  for (const d of ["fatura", "earsiv", "irsaliye", "servis"] as const) assert.deepEqual(checkXslt(x, d).errors, [], d);
  assert.ok(fillLogo(x, png).includes(`<img src="${png}" alt="Logo"/><h1>`) && !fillLogo(x, png).includes(FIRMA_LOGO));
  assert.ok(fillLogo(x, null).includes(EMPTY_IMG));
  assert.equal(fillLogo("abc", png), "abc");
  // dış adresli resim yine yasak değil ama sandbox / CSP engeller; dış belge okuyan yapılar ise denetimde reddedilir
  assert.ok(checkXslt(x.replace("<h1>", "<xsl:copy-of select=\"document('http://x')\"/><h1>"), "servis").errors.length > 0);
});

t("Hazır servis fişi şablonu denetimden uyarısız geçer", () => {
  assert.deepEqual(checkXslt(buildServiceXslt(), "servis"), { errors: [], warnings: [] });
});

t("Servis fişi uyarıları kendi alanlarına göre; fatura uyarıları servis için çıkmaz", () => {
  const bos = `<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform"><xsl:template match="/"><p>boş</p></xsl:template></xsl:stylesheet>`;
  const w = checkXslt(bos, "servis").warnings.join(" | ");
  assert.match(w, /FisNo/); assert.match(w, /Satir/); assert.doesNotMatch(w, /karekod|PayableAmount|DespatchLine/);
  const e = checkXslt(bos, "earsiv").warnings.join(" | ");
  assert.match(e, /karekod/); assert.match(e, /PayableAmount/);
});

t("Güvenlik denetimi e-Arşiv ve servis fişinde de reddeder", () => {
  const X = 'xmlns:xsl="http://www.w3.org/1999/XSL/Transform"';
  const bad = [
    `<xsl:stylesheet version="1.0" ${X}><xsl:template match="/"><xsl:copy-of select="document('file:///etc/passwd')"/></xsl:template></xsl:stylesheet>`,
    `<xsl:stylesheet version="1.0" ${X}><xsl:include href="http://kotu.test/a.xsl"/></xsl:stylesheet>`,
    `<!DOCTYPE x [<!ENTITY e SYSTEM "file:///etc/passwd">]><xsl:stylesheet version="1.0" ${X}/>`,
    `<xsl:stylesheet version="1.0" ${X} xmlns:ms="urn:schemas-microsoft-com:xslt"><ms:script>x</ms:script></xsl:stylesheet>`,
    `<xsl:stylesheet version="1.0" ${X}><xsl:template match="/"><base href="http://kotu.test/"/></xsl:template></xsl:stylesheet>`,
    `<xsl:stylesheet version="1.0" ${X}><xsl:template match="/"><img src="{document&#40;'x')}"/></xsl:template></xsl:stylesheet>`,
  ];
  for (const doc of ["earsiv", "servis"] as const) for (const b of bad) assert.ok(checkXslt(b, doc).errors.length > 0, `${doc}: ${b.slice(0, 70)}`);
});

t("Servis fişi XML'i: kaçış, denetim karakterleri, sayılar", () => {
  const d = sampleServiceData("atolye", firma, new Date("2026-12-21T09:00:00Z"));
  d.musteri.unvan = `A&B <Ltd> "x" 'y'\u0001\u000B`;
  d.teknisyenNotu = "Satır 1\nSatır 2";
  d.firma.logo = "javascript:alert(1)";
  d.imza.resim = "data:image/png;base64,iVBORw0KGgo=";
  const x = buildServiceXml(d);
  assert.ok(x.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(x.includes(`<${SERVICE_XML_ROOT} surum="1">`));
  assert.ok(x.includes("<Unvan>A&amp;B &lt;Ltd&gt; &quot;x&quot; &apos;y&apos;</Unvan>"));
  assert.ok(!/[\u0001\u000B]/.test(x));
  assert.ok(x.includes("<Logo></Logo>"), "data: olmayan logo yazılmaz");
  assert.ok(x.includes("<Resim>data:image/png;base64,iVBORw0KGgo=</Resim>"));
  assert.ok(x.includes("<Miktar>1</Miktar>") && x.includes("<BirimFiyat>1850</BirimFiyat>"));
  assert.ok(x.includes('<Tur kod="PARCA">Parça</Tur>'));
  assert.ok(x.includes("<SeriNolar><SeriNo>PM-2026-0042</SeriNo></SeriNolar>"));
  assert.equal(xmlText("a\u0000b&"), "ab&amp;");
});

const out = process.argv[2];
if (out) {
  writeFileSync(path.join(out, "servis-hazir.xslt"), buildServiceXslt());
  for (const k of ["saha", "atolye"]) writeFileSync(path.join(out, `servis-${k}.xml`), buildServiceXml(sampleServiceData(k, firma, new Date("2026-12-21T09:00:00Z"))));
  const iptal = sampleServiceData("saha", firma, new Date("2026-12-21T09:00:00Z"));
  Object.assign(iptal, { iptal: true, satirlar: [], cihaz: null, musteriGrubu: "Bayi A" });
  writeFileSync(path.join(out, "servis-iptal.xml"), buildServiceXml(iptal));
  console.log("örnekler yazıldı:", out);
}
console.log(`${passed} test geçti`);
