import { db } from "./db";

/**
 * [MÜŞTERİ 2026-12-18] Giriş hesabı (User) ile personel kartı (Employee) ayrı kayıt; teknisyen girişi açılınca
 * personel listesinde kimse görünmüyordu. Yönetici (Süperadmin) ve Partner hesapları dışındaki her girişe
 * bağlı bir personel kartı açılır. Hesabın zaten kartı varsa dokunulmaz (çift kart olmaz); girişi olmayan ve adı
 * aynı tek bir kart varsa yeni kart açılmaz, o kart bu girişe bağlanır.
 */
export type KartSonucu = "var" | "atlandi" | "baglandi" | "acildi";

const KARTSIZ_ROLLER = new Set(["SUPERADMIN", "PARTNER"]);

function adSoyad(ad: string) {
  const p = ad.trim().split(/\s+/).filter(Boolean);
  if (p.length < 2) return { firstName: p[0] ?? ad.trim(), lastName: "" };
  return { firstName: p.slice(0, -1).join(" "), lastName: p[p.length - 1] };
}

export async function kullaniciPersonelKarti(userId: string): Promise<KartSonucu> {
  const u = await db.user.findUnique({ where: { id: userId }, include: { role: { select: { code: true, name: true } }, employee: { select: { id: true } } } });
  if (!u) return "atlandi";
  if (u.employee) return "var";
  if (KARTSIZ_ROLLER.has(u.role.code) || u.partnerId) return "atlandi";
  const { firstName, lastName } = adSoyad(u.name);
  const ayniAd = await db.employee.findMany({
    where: { userId: null, firstName: { equals: firstName, mode: "insensitive" }, lastName: { equals: lastName, mode: "insensitive" } },
    select: { id: true },
    take: 2,
  });
  if (ayniAd.length === 1) {
    await db.employee.update({ where: { id: ayniAd[0].id }, data: { userId: u.id } });
    return "baglandi";
  }
  await db.employee.create({
    data: { firstName, lastName, userId: u.id, title: u.role.name, branchId: u.branchId, mobile: u.phone, email: u.email, active: u.isActive },
  });
  return "acildi";
}
