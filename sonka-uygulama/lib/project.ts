import type { Prisma } from "@prisma/client";
import { n } from "./format";

/** Projeler (06-projeler.md): kalem türleri ve gelir / gider / kâr hesabı. */
export const ITEM_KIND: Record<string, { label: string; add: string; income: boolean }> = {
  PRODUCT_SALE: { label: "Satılan ürün", add: "Satılan ürünü ekle", income: true },
  PRODUCT_USE: { label: "Malzeme çıkışı", add: "Malzeme çıkışını kaydet", income: false },
  EXPENSE: { label: "Masraf", add: "Masraf ekle", income: false },
  // [MÜŞTERİ 2026-12-17] "masrafta zaten işçilik var, işçilik geliri ekstradan olmasın, taşeron da olmasın":
  // bu iki tür artık eklenemez (ADD_KINDS'ta yok). Eski kayıtlar silinmez: taşeron masraf olarak gösterilir,
  // eski işçilik geliri gelir sayılmaya devam eder (cari borcu zaten yazılmış) ama faturaya getirilmez.
  LABOR: { label: "İşçilik geliri (eski kayıt)", add: "", income: true },
  SUBCONTRACT: { label: "Masraf", add: "", income: false },
};
/** Projeye eklenebilen kalem türleri. */
export const ADD_KINDS = ["PRODUCT_SALE", "PRODUCT_USE", "EXPENSE"] as const;
export const canAddKind = (k: string) => (ADD_KINDS as readonly string[]).includes(k);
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

// ───────── [MÜŞTERİ 11a.7, 11a.8, 11b.6-11] bütçe, aşama, gider türü, hakediş ─────────
/** Gider türleri: bütçe satırı kategorisi ve masraf kaleminin türü aynı listeden. Eski "TASERON" bütçe satırı "Diğer" sayılır. */
export const COST_CAT: Record<string, string> = { MALZEME: "Malzeme", ISCILIK: "İşçilik", MONTAJ: "Montaj", NAKLIYE: "Nakliye", DIGER: "Diğer" };
/** Masraf kaleminde seçilebilen türler (eski taşeron kaleminde tür boşsa "Diğer" sayılır). */
export const EXPENSE_TYPE: Record<string, string> = { ISCILIK: "İşçilik", MONTAJ: "Montaj", NAKLIYE: "Nakliye", MALZEME: "Malzeme", DIGER: "Diğer" };
export const PHASE_STATUS: Record<string, string> = { BEKLIYOR: "Bekliyor", DEVAM: "Devam ediyor", TAMAM: "Tamamlandı" };
export const PHASE_BADGE: Record<string, string> = { BEKLIYOR: "b-CENTER", DEVAM: "b-ASSIGNED", TAMAM: "b-COMPLETED" };
export const COLLECTION_TYPE: Record<string, string> = { AVANS: "Avans", HAKEDIS: "Hakediş tahsilatı", DIGER: "Diğer tahsilat" };
export const BILL_STATUS: Record<string, string> = { TASLAK: "Taslak", ONAYLI: "Onaylandı", IPTAL: "İptal" };
export const BILL_BADGE: Record<string, string> = { TASLAK: "b-warn", ONAYLI: "b-COMPLETED", IPTAL: "b-CANCELLED" };

/** Kalemin gider türü (rapor ve bütçe karşılaştırması için). Gelir kalemleri (işçilik geliri) gider değildir. */
export function costCat(i: { kind: string; expenseType?: string | null }): string | null {
  if (i.kind === "PRODUCT_SALE" || i.kind === "PRODUCT_USE") return "MALZEME";
  if (i.kind === "EXPENSE" || i.kind === "SUBCONTRACT") return i.expenseType && EXPENSE_TYPE[i.expenseType] ? i.expenseType : "DIGER";
  return null;
}

/** Türe göre gider toplamları; extra: projeye bağlı masraf faturası ve gelir-gider kayıtları (kategori DIGER ya da verilen). */
export function costByCat(items: (Item & { expenseType?: string | null })[], extra: { cat?: string; amount: number }[] = []) {
  const out: Record<string, number> = Object.fromEntries(Object.keys(COST_CAT).map((k) => [k, 0]));
  for (const i of items) { const c = costCat(i); if (c) out[c] += itemCost(i); }
  for (const e of extra) out[e.cat && COST_CAT[e.cat] ? e.cat : "DIGER"] += e.amount;
  return out;
}

/** Hakediş net tutarı = yapılan iş − avans mahsubu − teminat − diğer kesinti */
export function billNet(b: { workAmount: Prisma.Decimal | number; advanceDeduction: Prisma.Decimal | number; retention: Prisma.Decimal | number; otherDeduction: Prisma.Decimal | number }) {
  return Math.round((n(b.workAmount) - n(b.advanceDeduction) - n(b.retention) - n(b.otherDeduction)) * 100) / 100;
}

/** Avans bakiyesi = alınan avans − onaylı hakedişlerde yapılan avans mahsubu */
export function advanceBalance(collections: { type: string; amount: Prisma.Decimal }[], bills: { status: string; advanceDeduction: Prisma.Decimal }[]) {
  const got = collections.filter((c) => c.type === "AVANS").reduce((a, c) => a + n(c.amount), 0);
  const used = bills.filter((b) => b.status === "ONAYLI").reduce((a, b) => a + n(b.advanceDeduction), 0);
  return Math.round((got - used) * 100) / 100;
}

/** Belge formlarında proje seçimi: müşterinin devam eden projeleri (ve belgede zaten seçili olan). */
export async function projectChoices(customerId: string | null | undefined, keepId?: string | null) {
  if (!customerId && !keepId) return [];
  const { db } = await import("./db");
  const rows = await db.project.findMany({ where: { OR: [...(customerId ? [{ customerId, status: "DEVAM" as const }] : []), ...(keepId ? [{ id: keepId }] : [])] }, select: { id: true, name: true, code: true }, orderBy: { startDate: "desc" } });
  return rows.map((p) => ({ id: p.id, name: `${p.code ? `${p.code} · ` : ""}${p.name}` }));
}

/** Belgeye bağlanacak proje: aynı müşterinin olmalı. */
export async function checkProject(projectId: string | null, customerId: string | null) {
  if (!projectId) return null;
  const { db } = await import("./db");
  const p = await db.project.findUnique({ where: { id: projectId }, select: { id: true, customerId: true } });
  if (!p) throw new (await import("./action")).UserError("Proje bulunamadı");
  if (customerId && p.customerId !== customerId) throw new (await import("./action")).UserError("Seçilen proje bu müşterinin değil");
  return p.id;
}
