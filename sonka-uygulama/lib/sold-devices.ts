// [MÜŞTERİ 2026-12-24] Satılan cihaz müşterinin cihaz kartına kendiliğinden eklenir ("Müşterinin cihazlarına ekle" kutusu kalktı).
// - Mağaza satışında müşteri seçiliyse, doğrudan kesilen satış faturasında da her zaman (fatura müşterisine) eklenir.
// - Cihaz: stok kartının kategori adında "cihaz" geçen ürün (lib/sale isDeviceCategory). Adet kadar kart açılır.
// - Satış / fatura iptalinde, servisi açılmamış, bakım hatırlatması / sözleşmesi olmayan ve elle değiştirilmemiş kartlar silinir.
import type { Prisma } from "@prisma/client";
import { syncRecipeFilters } from "@/lib/device-filters";
import { isDeviceCategory } from "@/lib/sale";

type Tx = Prisma.TransactionClient;
export type SoldItem = { productId: string | null | undefined; name: string; quantity: number };

export async function addSoldDevices(tx: Tx, customerId: string, items: SoldItem[], ref: { saleId?: string; invoiceId?: string }): Promise<number> {
  const ids = [...new Set(items.map((x) => x.productId).filter((x): x is string => !!x))];
  if (!ids.length) return 0;
  const products = await tx.product.findMany({ where: { id: { in: ids } }, select: { id: true, name: true, category: { select: { name: true } } } });
  const device = new Map(products.filter((p) => isDeviceCategory(p.category?.name)).map((p) => [p.id, p]));
  if (!device.size) return 0;
  const addr = await tx.customerAddress.findFirst({ where: { customerId, isPrimary: true }, select: { id: true } });
  let added = 0;
  for (const x of items) {
    const p = x.productId ? device.get(x.productId) : null;
    if (!p) continue;
    for (let k = 0; k < Math.max(1, Math.floor(x.quantity)); k++) {
      const dev = await tx.customerDevice.create({ data: { customerId, addressId: addr?.id ?? null, productId: p.id, label: x.name || p.name, saleId: ref.saleId ?? null, invoiceId: ref.invoiceId ?? null } });
      await syncRecipeFilters(tx, dev.id); // reçetedeki filtreler; tarih kurulumda
      added++;
    }
  }
  return added;
}

/** Belge iptalinde silinebilecek kartlar: servisi, bakım hatırlatması, sözleşmesi yok ve elle değiştirilmemiş. */
export const untouchedDevice = { workOrders: { none: {} }, reminders: { none: {} }, contracts: { none: {} }, editedAt: null } satisfies Prisma.CustomerDeviceWhereInput;
