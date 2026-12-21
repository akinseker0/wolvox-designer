// Tasarım (XSLT) kayıt anahtarları. Saf modül: testlerden ve sunucu kodundan içe aktarılır.
/** [2026-12-21] e-İrsaliye (DespatchAdvice) faturadan ayrı UBL olduğu için ayrı tasarımları var: despatch.* anahtarları.
 *  [2026-12-21] e-Arşiv (earsiv.*): faturayla aynı UBL, ayrı tasarım listesi; e-Arşivde tasarım seçilmezse faturanınki kullanılır.
 *  Servis fişi (service.*): e-belge değil; iş emrinden üretilen Sonka servis fişi XML'ine (lib/serviceDoc.ts) uygulanır. */
export type XsltDoc = "fatura" | "earsiv" | "irsaliye" | "servis";
export const XSLT_DOCS: readonly XsltDoc[] = ["fatura", "earsiv", "irsaliye", "servis"];
export const isXsltDoc = (v: unknown): v is XsltDoc => typeof v === "string" && (XSLT_DOCS as readonly string[]).includes(v);
const PFX: Record<XsltDoc, string> = { fatura: "invoice", earsiv: "earsiv", irsaliye: "despatch", servis: "service" };
export const designsKey = (doc: XsltDoc = "fatura") => `${PFX[doc]}.xsltDesigns`;
export const activeKey = (doc: XsltDoc = "fatura") => `${PFX[doc]}.xsltActive`;
export const xsltDesignKey = (id: string, doc: XsltDoc = "fatura") => `${PFX[doc]}.xsltDesign.${id}`;
export const XSLT_DESIGNS_KEY = designsKey("fatura");
export const XSLT_ACTIVE_KEY = activeKey("fatura");
/** e-İrsaliyeye görüntüleme şablonu (XSLT) gömülsün mü (Hazır şablon ekranındaki kutu). */
export const DESPATCH_EMBED_KEY = "despatch.embedXslt";
