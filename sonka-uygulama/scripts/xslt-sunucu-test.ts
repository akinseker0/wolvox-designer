// Sunucuda XSLT çizimi (lib/xsltServer.ts): hazır servis şablonu, güvenlik reddi, süre sınırı. Veritabanı gerekmez.
// Çalıştırma: NODE_OPTIONS="--require ./scripts/server-only-bos.cjs" npx tsx scripts/xslt-sunucu-test.ts
import assert from "node:assert/strict";
import { renderXslt, XsltRenderError, withTrLang } from "../lib/xsltServer";
import { buildServiceXml, buildServiceXslt, sampleServiceData } from "../lib/serviceDoc";

const firma = { unvan: "Örnek <Firma> & Co", adres: "", telefonlar: [], epostalar: [], web: "", vergi: "", yasal: "", logo: null };
const xml = buildServiceXml(sampleServiceData("atolye", firma, new Date("2026-12-21T09:00:00Z")));
const X = 'xmlns:xsl="http://www.w3.org/1999/XSL/Transform"';
(async () => {
  const html = await renderXslt(xml, buildServiceXslt());
  assert.match(html, /SERVİS FORMU/); assert.match(html, /20260124/); assert.match(html, /₺1\.850,00/); assert.match(html, /Örnek &lt;Firma&gt; &amp; Co/);
  assert.match(html, /<html lang="tr"/);
  assert.equal(withTrLang('<html class="a"><body/>'), '<html lang="tr" class="a"><body/>');
  assert.equal(withTrLang('<html lang="en">'), '<html lang="en">');
  console.log("✓ hazır servis şablonu sunucuda çizildi, belge Türkçe işaretli");
  await assert.rejects(renderXslt(xml, `<xsl:stylesheet version="1.0" ${X}><xsl:template match="/"><xsl:copy-of select="document('file:///etc/passwd')"/></xsl:template></xsl:stylesheet>`), XsltRenderError);
  console.log("✓ dış belge okuyan tasarım çizilmeden reddedildi");
  const t0 = Date.now();
  const loop = `<xsl:stylesheet version="1.0" ${X}><xsl:template match="/"><p><xsl:call-template name="b"><xsl:with-param name="n" select="40"/></xsl:call-template></p></xsl:template><xsl:template name="b"><xsl:param name="n"/><xsl:if test="$n &gt; 0"><xsl:call-template name="b"><xsl:with-param name="n" select="$n - 1"/></xsl:call-template><xsl:call-template name="b"><xsl:with-param name="n" select="$n - 1"/></xsl:call-template></xsl:if></xsl:template></xsl:stylesheet>`;
  await assert.rejects(renderXslt(xml, loop), /uzun sürdü/);
  assert.ok(Date.now() - t0 < 15_000);
  console.log("✓ bitmeyen tasarım süre sınırında kesildi");
  console.log("3 test geçti");
})();
