import "server-only";
import { integration } from "./integrationCfg";

/** "Sisteme sor" durumu. Yanıt üretme bağlantısı eklenene kadar açık olsa bile soru almaz. */
export async function aiStatus(): Promise<{ enabled: boolean; reason?: string }> {
  const s = await integration("AI");
  if (!s?.enabled || !s.cfg.apiKey) return { enabled: false, reason: "Yapay zeka yardımcısı açık değil. Yönetici Ayarlar > Entegrasyonlar > Yapay zeka yardımcısı bölümünden açabilir." };
  return { enabled: false, reason: "Yapay zeka yardımcısı ayarlı, ancak soru gönderme bağlantısı henüz kurulmadı." };
}
