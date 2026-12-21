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

/** [2026-12-21] Kod ekranındaki "Firma logosunu ekle" bu adresi yazar; çizimde, gönderimde ve indirmede Ayarlar > Genel'deki
 *  güncel firma logosuyla (data: adresi) değiştirilir. Logo yoksa saydam 1x1 görsel konur. */
export const FIRMA_LOGO = "sonka:firma-logo";
export const EMPTY_IMG = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
export const fillLogo = (text: string, logo: string | null) => (text.includes(FIRMA_LOGO) ? text.split(FIRMA_LOGO).join(logo || EMPTY_IMG) : text);
