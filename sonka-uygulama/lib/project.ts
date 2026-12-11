import type { Prisma } from "@prisma/client";
import { n } from "./format";

/** Projeler (06-projeler.md): kalem türleri ve gelir / gider / kâr hesabı. */
export const ITEM_KIND: Record<string, { label: string; add: string; income: boolean }> = {
  PRODUCT_SALE: { label: "Satılan ürün", add: "Satılan ürünü ekle", income: true },
  LABOR: { label: "İşçilik", add: "İşçilik ekle", income: true },
  PRODUCT_USE: { label: "Kullanılan ürün", add: "Kullanılan ürünü ekle", income: false },
  EXPENSE: { label: "Masraf", add: "Masraf ekle", income: false },
  SUBCONTRACT: { label: "Taşeron", add: "Taşeron ekle", income: false },
};
export const PROJECT_STATUS: Record<string, string> = { DEVAM: "Devam ediyor", TAMAMLANDI: "Tamamlandı", IPTAL: "İptal" };
export const PROJECT_BADGE: Record<string, string> = { DEVAM: "b-ASSIGNED", TAMAMLANDI: "b-COMPLETED", IPTAL: "b-CANCELLED" };

type Item = { kind: string; quantity: Prisma.Decimal; unitPrice: Prisma.Decimal; unitCost: Prisma.Decimal | null };
export function itemIncome(i: Item) { return i.kind === "PRODUCT_SALE" || i.kind === "LABOR" ? n(i.quantity) * n(i.unitPrice) : 0; }
export function itemCost(i: Item) {
  if (i.kind === "PRODUCT_SALE" || i.kind === "PRODUCT_USE") return n(i.quantity) * n(i.unitCost ?? 0);
  if (i.kind === "EXPENSE" || i.kind === "SUBCONTRACT") return n(i.quantity) * n(i.unitPrice);
  return 0;
}
export const isExpense = (k: string) => k === "EXPENSE" || k === "SUBCONTRACT";

export function projectTotals(p: { items: Item[]; collections: { amount: Prisma.Decimal }[] }) {
  const income = p.items.reduce((a, i) => a + itemIncome(i), 0);
  const cost = p.items.reduce((a, i) => a + itemCost(i), 0);
  const collected = p.collections.reduce((a, c) => a + n(c.amount), 0);
  return { income, cost, profit: income - cost, collected, rest: income - collected };
}
