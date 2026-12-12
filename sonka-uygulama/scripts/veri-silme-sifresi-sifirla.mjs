// Veri silme şifresi unutulursa sunucuda çalıştırın: node --env-file=.env scripts/veri-silme-sifresi-sifirla.mjs
// Şifre kaldırılır; Ayarlar > Toplu veri silme sayfasından yenisi belirlenir (giriş şifresi ister).
import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
const r = await db.setting.deleteMany({ where: { key: "security.deletePassword" } });
await db.auditLog.create({ data: { isSystem: true, action: "DELETE", entityType: "Setting", entityLabel: "Veri silme şifresi sunucudan sıfırlandı" } });
console.log(r.count ? "Veri silme şifresi kaldırıldı. Uygulamadan yenisini belirleyin." : "Kayıtlı veri silme şifresi yoktu.");
await db.$disconnect();
