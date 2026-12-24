// [MÜŞTERİ 2026-12-24] Filtre değişim takibine kendiliğinden veri: cihazın katalog ürününün aktif reçetesindeki,
// stok kartında "Kaç ayda bir değişir" alanı dolu parçalar cihaza filtre (değişen parça) olarak eklenir.
// - Aynı ürün cihazda varsa ikinci kez eklenmez; elle girilmiş periyot ve tarihlere dokunulmaz.
// - Son değişim = kurulum tarihi, sonraki = kurulum + periyot. Kurulum tarihi yoksa tarih yazılmaz; kurulum işi bitince
//   (ya da kurulum tarihi girilince) tarihi boş kalan parçalara kurulum tarihinden hesaplanır.
// - Reçetesi olmayan ya da katalog ürününe bağlı olmayan cihaza bir şey eklenmez.
import type { Prisma } from "@prisma/client";
import { addMonths } from "@/lib/format";

type Tx = Prisma.TransactionClient;

export async function syncRecipeFilters(tx: Tx, deviceId: string): Promise<number> {
  const dev = await tx.customerDevice.findUnique({ where: { id: deviceId }, select: { productId: true, installedAt: true, components: { select: { id: true, productId: true, periodMonths: true, lastChangedAt: true, nextDueAt: true } } } });
  if (!dev) return 0;
  const at = dev.installedAt;
  // kurulum tarihi sonradan belli olduysa: tarihi hiç girilmemiş parçalara kurulum tarihinden hesapla
  if (at) for (const c of dev.components) {
    if (c.lastChangedAt || c.nextDueAt) continue;
    await tx.deviceComponent.update({ where: { id: c.id }, data: { lastChangedAt: at, nextDueAt: c.periodMonths ? addMonths(at, c.periodMonths) : null } });
  }
  if (!dev.productId) return 0;
  const recipe = await tx.recipe.findFirst({ where: { productId: dev.productId, active: true }, select: { lines: { orderBy: { lineNo: "asc" }, select: { product: { select: { id: true, name: true, changeMonths: true, deletedAt: true } } } } } });
  if (!recipe) return 0;
  const have = new Set(dev.components.map((c) => c.productId).filter(Boolean));
  const add: { id: string; name: string; months: number }[] = [];
  for (const l of recipe.lines) {
    const p = l.product;
    if (!p || p.deletedAt || !p.changeMonths || have.has(p.id)) continue;
    have.add(p.id);
    add.push({ id: p.id, name: p.name, months: p.changeMonths });
  }
  if (!add.length) return 0;
  const start = dev.components.length;
  await tx.deviceComponent.createMany({ data: add.map((p, i) => ({ deviceId, productId: p.id, name: p.name, periodMonths: p.months, sort: start + i, lastChangedAt: at, nextDueAt: at ? addMonths(at, p.months) : null })) });
  return add.length;
}
