// Tasarım (XSLT) kayıt anahtarları. Saf modül: testlerden ve sunucu kodundan içe aktarılır.
/** [2026-12-21] e-İrsaliye (DespatchAdvice) faturadan ayrı UBL olduğu için ayrı tasarımları var: despatch.* anahtarları. */
export type XsltDoc = "fatura" | "irsaliye";
export const isXsltDoc = (v: unknown): v is XsltDoc => v === "fatura" || v === "irsaliye";
const PFX: Record<XsltDoc, string> = { fatura: "invoice", irsaliye: "despatch" };
export const designsKey = (doc: XsltDoc = "fatura") => `${PFX[doc]}.xsltDesigns`;
export const activeKey = (doc: XsltDoc = "fatura") => `${PFX[doc]}.xsltActive`;
export const xsltDesignKey = (id: string, doc: XsltDoc = "fatura") => `${PFX[doc]}.xsltDesign.${id}`;
export const XSLT_DESIGNS_KEY = designsKey("fatura");
export const XSLT_ACTIVE_KEY = activeKey("fatura");
/** e-İrsaliyeye görüntüleme şablonu (XSLT) gömülsün mü (Hazır şablon ekranındaki kutu). */
export const DESPATCH_EMBED_KEY = "despatch.embedXslt";
