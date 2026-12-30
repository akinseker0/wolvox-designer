// [MÜŞTERİ 2026-12-30] Kura göre fiyat güncelleme: plan (onay için) ve uygulama. Hesap lib/fxPlan.ts'de.
import "server-only";
import { db } from "./db";
import { n } from "./format";
import { can, type CurrentUser } from "./auth";
import { planSalePrices, type Plan } from "./fxPlan";

/** Fiyatı değiştirebilen ve ücret gören kullanıcı; teknisyen hiç görmez. */
export const canReprice = (u: CurrentUser | null) => !!u && can(u, "catalog.manage") && can(u, "prices.view") && (u.isSuper || !can(u, "staff.technician"));

export type RepricePlan = Plan & { current: number | null; buyCount: number; empty: number; inLists: number };

export async function repricePlan(rate: number): Promise<RepricePlan> {
  const usd = await db.product.findMany({ where: { deletedAt: null, purchaseCurrency: "USD" }, select: { id: true, name: true, code: true, salePrice: true, purchasePriceUsd: true, createdAt: true } });
  const priced = usd.filter((p) => p.salePrice != null);
  const ids = priced.map((p) => p.id);
  const [logs, rates, current, lists] = await Promise.all([
    ids.length ? db.productPriceLog.groupBy({ by: ["productId"], where: { productId: { in: ids }, field: "SALE" }, _max: { createdAt: true } }) : [],
    db.exchangeRate.findMany({ select: { createdAt: true, usdTry: true }, orderBy: { createdAt: "asc" } }),
    db.exchangeRate.findFirst({ orderBy: { createdAt: "desc" }, select: { usdTry: true } }),
    ids.length ? db.priceListLine.findMany({ where: { productId: { in: ids }, priceList: { supplierId: null, isActive: true } }, select: { productId: true }, distinct: ["productId"] }) : [],
  ]);
  const last = new Map(logs.flatMap((l) => (l._max.createdAt ? [[l.productId, l._max.createdAt] as [string, Date]] : [])));
  const plan = planSalePrices(rate, priced.map((p) => ({ id: p.id, name: p.name, code: p.code, salePrice: n(p.salePrice), createdAt: p.createdAt })), last, rates.map((r) => ({ at: r.createdAt, rate: n(r.usdTry) })));
  return { ...plan, current: current ? n(current.usdTry) : null, buyCount: usd.filter((p) => p.purchasePriceUsd != null).length, empty: usd.length - priced.length, inLists: lists.length };
}

/** Satış fiyatlarını yazar ve fiyat geçmişine kaydeder. Yeni kur bundan önce kaydedilmiş olmalı (kayıt anı = yeni kur). */
export async function applyRepricePlan(plan: Plan, userId: string) {
  await db.$transaction(async (tx) => {
    for (const r of plan.rows) {
      await tx.product.update({ where: { id: r.id }, data: { salePrice: r.next } });
      await tx.productPriceLog.create({ data: { productId: r.id, field: "SALE", oldValue: r.old, newValue: r.next, currency: "TRY", userId } });
    }
  });
}
