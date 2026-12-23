import { startScheduler } from "./lib/jobs";
import { veriDuzelt } from "./lib/veriDuzelt";
import { ensureOzelUser } from "./lib/dbUser";

/** Canlıda açık kalmaması gereken geliştirme ayarları için sunucu açılışında uyarı (cPanel kurulumu bunları hiç kabul etmez). */
function warnDevFlags() {
  if (process.env.NODE_ENV !== "production") return;
  if (process.env.MOCK_INTEGRATION_URL) console.warn("[güvenlik] MOCK_INTEGRATION_URL dolu: tüm SMS/santral/ödeme/e-Fatura istekleri ve şifreleri bu adrese gider. Canlıda boş bırakın.");
  if (process.env.ALLOW_PRIVATE_INTEGRATION_HOSTS === "1") console.warn("[güvenlik] ALLOW_PRIVATE_INTEGRATION_HOSTS=1: ayarlardan iç ağ adreslerine istek atılabilir. Canlıda boş bırakın.");
  if (process.env.PORTAL_TEST_CODE) console.warn("[güvenlik] PORTAL_TEST_CODE dolu: deneme numaraları SMS'siz bu kodla müşteri portalına girer. Canlıda kullanmıyorsanız boş bırakın.");
}

export function startNodeJobs() {
  warnDevFlags();
  // Bir kerelik veri düzeltmeleri (ör. eski biten işleri "Faturası kesilmeyenler"e almak); her ortamda, bir kez
  void veriDuzelt();
  // pgAdmin / DBeaver için ayrı veritabanı kullanıcısı ve "ozel" şeması (lib/dbUser.ts); izinler her açılışta yenilenir
  void ensureOzelUser().catch(() => undefined);
  // Geliştirmede kapalı; istenirse .env'e ZAMANLAYICI="acik" yazılır
  if (process.env.NODE_ENV !== "production" && process.env.ZAMANLAYICI !== "acik") return;
  startScheduler();
}
