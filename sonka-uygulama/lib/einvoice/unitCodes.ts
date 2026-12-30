// [MÜŞTERİ 2026-12-30] Birimin e-Fatura / e-İrsaliye karşılığı (UBL unitCode). Birimler ekranındaki kısa liste ve
// gelen faturada / fatura ve irsaliye görünümünde kodun Türkçe adı. Kodların hepsi GİB'in kod listesinde var
// (kurallar/gib/schematron/UBL-TR_Codelist.xml, UnitCodeList; scripts/ubl-kural-test.ts denetler).
// Kodu boş birim belgeye C62 (Adet) olarak gider (build.ts, despatchManager.ts).

export const UNIT_CODES: [string, string][] = [
  ["C62", "Adet"], ["SET", "Set"], ["PR", "Çift"], ["PA", "Paket"], ["BX", "Kutu"], ["CT", "Koli"], ["BG", "Torba"],
  ["RO", "Rulo"], ["PF", "Palet"], ["BO", "Şişe"], ["JR", "Bidon"], ["KGM", "Kilogram"], ["GRM", "Gram"], ["TNE", "Ton"],
  ["LTR", "Litre"], ["MTR", "Metre"], ["MTK", "Metrekare"], ["MTQ", "Metreküp"], ["HUR", "Saat"], ["DAY", "Gün"], ["MON", "Ay"],
];

/** Kod → Türkçe ad (NIU da adettir). */
export const UNIT_NAME: Record<string, string> = { ...Object.fromEntries(UNIT_CODES), NIU: "Adet" };

/** Fatura ve irsaliye görünümünün (XSLT) birim şablonu: kod Türkçe adıyla, listede yoksa kodun kendisi. */
export function unitXslTemplate(): string {
  const when = Object.entries(UNIT_NAME).map(([k, v]) => `<xsl:when test="$k='${k}'">${v}</xsl:when>`).join("");
  return `<xsl:template name="birim"><xsl:param name="k"/><xsl:choose>${when}<xsl:otherwise><xsl:value-of select="$k"/></xsl:otherwise></xsl:choose></xsl:template>`;
}
