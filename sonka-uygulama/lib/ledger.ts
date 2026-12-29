import { actionAt } from "./actionTime";
import { withYearFloor } from "@/lib/numbering";
import "server-only";
import type { PaymentMethod, Prisma, StockMoveKind, StockOwner } from "@prisma/client";
import { db } from "./db";
import { n } from "./format";
import { UserError } from "./action";
import { syncCari } from "./cari-core";
import { FEATURES } from "./features";
import { negBlocked, noteNegative } from "./negStock";
import { openItems } from "./cari-aging";

type Tx = Prisma.TransactionClient;

// ─────────────── Stok: her değişiklik bir StockMovement + StockLevel güncellemesi ───────────────

export async function applyStock(
  tx: Tx,
  m: {
    productId: string; warehouseId: string; quantity: number; kind: StockMoveKind;
    refType?: string | null; refId?: string | null; note?: string | null; userId?: string | null; manual?: boolean;
    owner?: StockOwner; ownerPartnerId?: string | null;
    /** Maliyetli hareket: birim maliyet (KDV hariç TL), belge tarihi, belge satırı. Tutar |miktar| × birim maliyetten yazılır. */
    unitCost?: number | null; date?: Date | null; docLineId?: string | null;
    /** Çıkışta fire / hurda nedeni (FIRE | HURDA) */
    reason?: string | null;
  },
): Promise<string | null> {
  if (!m.quantity) return null;
  const owner = m.owner ?? "FIRMA";
  const ownerPartnerId = m.ownerPartnerId ?? null;
  const mv = await tx.stockMovement.create({
    data: {
      reason: m.reason ?? null,
      productId: m.productId, warehouseId: m.warehouseId, owner, ownerPartnerId, quantity: m.quantity, kind: m.kind,
      manual: m.manual ?? false, refType: m.refType ?? null, refId: m.refId ?? null, note: m.note ?? null, userId: m.userId ?? null,
      ...(m.unitCost != null ? { unitCost: m.unitCost, amount: Math.round(Math.abs(m.quantity) * m.unitCost * 100) / 100 } : {}),
      date: m.date ?? null, docLineId: m.docLineId ?? null, createdAt: actionAt(),
    },
  });
  const lvl = await tx.stockLevel.findFirst({ where: { productId: m.productId, warehouseId: m.warehouseId, owner, ownerPartnerId } });
  const before = lvl ? n(lvl.quantity) : 0;
  if (m.quantity < 0 && before + m.quantity < -0.0005) await negativeStock(tx, m, before, owner);
  if (lvl) await tx.stockLevel.update({ where: { id: lvl.id }, data: { quantity: before + m.quantity } });
  else await tx.stockLevel.create({ data: { productId: m.productId, warehouseId: m.warehouseId, owner, ownerPartnerId, quantity: m.quantity } });
  return mv.id;
}

/** Çıkış depoyu eksiye düşürüyor: ayarda engel açıksa durur (iş emri hariç), değilse uyarı bırakır. */
async function negativeStock(tx: Tx, m: { productId: string; warehouseId: string; quantity: number; kind: StockMoveKind; refType?: string | null }, before: number, owner: StockOwner) {
  const [p, w] = await Promise.all([
    tx.product.findUnique({ where: { id: m.productId }, select: { name: true } }),
    tx.warehouse.findUnique({ where: { id: m.warehouseId }, select: { name: true } }),
  ]);
  const q = (x: number) => String(Math.round(x * 1000) / 1000).replace(".", ",");
  const who = owner === "PARTNER" ? " (partner malı)" : "";
  const fromWork = (m.refType ?? "").startsWith("WorkOrder");
  if (!fromWork && (m.kind === "OUT" || m.kind === "TRANSFER") && (await negBlocked()))
    throw new UserError(`${p?.name ?? "Ürün"}: yeterli stok yok${who} (${w?.name ?? "depo"}: stokta ${q(Math.max(before, 0))}, çıkan ${q(-m.quantity)})`);
  await noteNegative(`${p?.name ?? "Ürün"} (${w?.name ?? "depo"}: ${q(before + m.quantity)})${who}`);
}

/**
 * [MÜŞTERİ 2026-12-17] Kişiye (teknisyene) ait depo yok: işte kullanılan malzeme, işin teknisyeninin şubesindeki
 * depodan (önce merkez, sonra şube deposu) düşer; şube deposu yoksa ya da teknisyen yoksa merkez depodan.
 */
export async function workWarehouseId(tx: Tx | typeof db, userId: string | null | undefined): Promise<string | null> {
  const u = userId ? await tx.user.findUnique({ where: { id: userId }, select: { branchId: true } }) : null;
  if (u?.branchId) {
    const w = await tx.warehouse.findFirst({ where: { branchId: u.branchId, isActive: true, type: { in: ["MERKEZ", "SUBE"] } }, orderBy: [{ type: "asc" }, { name: "asc" }], select: { id: true } });
    if (w) return w.id;
  }
  return mainWarehouseId(tx);
}

export async function mainWarehouseId(tx: Tx | typeof db): Promise<string | null> {
  const w = await tx.warehouse.findFirst({ where: { type: "MERKEZ", isActive: true }, orderBy: { name: "asc" }, select: { id: true } });
  return w?.id ?? null;
}

// ─────────────── Kasa: bakiye = hareketlerin toplamı ───────────────

export async function cashMove(
  tx: Tx,
  m: {
    cashboxId?: string | null; bankAccountId?: string | null; amount: number; method: PaymentMethod; kind: string;
    refType?: string | null; refId?: string | null; note?: string | null; userId?: string | null;
  },
) {
  if (!m.amount) return null;
  if (!m.cashboxId && !m.bankAccountId) throw new UserError("Kasa veya banka hesabı seçilmeli");
  const cm = await tx.cashMovement.create({
    data: {
      cashboxId: m.cashboxId ?? null, bankAccountId: m.bankAccountId ?? null, amount: m.amount, method: m.method, kind: m.kind,
      refType: m.refType ?? null, refId: m.refId ?? null, note: m.note ?? null, userId: m.userId ?? null, createdAt: actionAt(),
    },
  });
  return cm;
}

export async function centerCashboxId(tx: Tx | typeof db): Promise<string> {
  const c = await tx.cashbox.findFirst({ where: { type: "CENTER", active: true }, orderBy: [{ isDefault: "desc" }, { name: "asc" }], select: { id: true } });
  if (c) return c.id;
  return (await tx.cashbox.create({ data: { type: "CENTER", name: "Merkez kasa" } })).id;
}

export async function techCashboxId(tx: Tx | typeof db, userId: string): Promise<string> {
  const c = await tx.cashbox.findUnique({ where: { technicianId: userId }, select: { id: true } });
  if (c) return c.id;
  const u = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { name: true } });
  return (await tx.cashbox.create({ data: { type: "TECHNICIAN", name: `${u.name} kasası`, technicianId: userId } })).id;
}

export async function cashboxBalances(): Promise<Map<string, number>> {
  const rows = await db.cashMovement.groupBy({ by: ["cashboxId"], _sum: { amount: true }, where: { cashboxId: { not: null } } });
  return new Map(rows.map((r) => [r.cashboxId as string, n(r._sum.amount)]));
}
export async function bankBalances(): Promise<Map<string, number>> {
  const rows = await db.cashMovement.groupBy({ by: ["bankAccountId"], _sum: { amount: true }, where: { bankAccountId: { not: null } } });
  return new Map(rows.map((r) => [r.bankAccountId as string, n(r._sum.amount)]));
}

/**
 * Tahsilatın düşeceği yer: Nakit → kasa (teknisyense kendi kasası, değilse merkez), Kart → seçilen banka hesabı,
 * Havale → seçilen banka hesabı.
 */
/** Partnerin kasası (partner kaydında otomatik açılır; eski kayıtlarda yoksa burada açılır) */
export async function partnerCashboxId(tx: Tx | typeof db, partnerId: string): Promise<string> {
  const c = await tx.cashbox.findFirst({ where: { type: "PARTNER", partnerId }, select: { id: true } });
  if (c) return c.id;
  const p = await tx.partner.findUniqueOrThrow({ where: { id: partnerId }, select: { name: true } });
  return (await tx.cashbox.create({ data: { type: "PARTNER", name: `${p.name} Kasası`, partnerId } })).id;
}

/** [MÜŞTERİ 2026-12-24] Kartla ödemede banka hesabı seçilir (Wolvox gibi; ayrı POS tanımı yok). Komisyon, valör ve taksit
 *  oranları için arkada bankaya bağlı bir POS kaydı (PosDevice) tutulur; yoksa açılır. Bir bankada eski birden çok POS
 *  varsa oranı girilmiş ilk kayıt kullanılır, ötekiler geçmiş ödemeler ve rapor için olduğu gibi kalır. */
/** Bankanın kartla ödemede kullanılan POS kaydı (yoksa null): oranı girilmiş ilk kayıt, yoksa ilk kayıt. */
export async function mainPosOf(tx: Tx | typeof db, bankAccountId: string) {
  const all = await tx.posDevice.findMany({ where: { bankAccountId }, orderBy: { id: "asc" }, include: { rates: true } });
  return all.find((p) => p.commissionRate != null || p.rates.length > 0) ?? all[0] ?? null;
}

export async function bankPos(tx: Tx, bankAccountId: string): Promise<{ id: string; bankAccountId: string }> {
  const bank = await tx.bankAccount.findUnique({ where: { id: bankAccountId }, select: { id: true, name: true, kind: true, closedAt: true } });
  if (!bank || bank.kind === "KREDI_KARTI" || bank.closedAt) throw new UserError("Kartla ödeme için açık bir banka hesabı seçin");
  const main = await mainPosOf(tx, bankAccountId);
  if (main) return { id: main.id, bankAccountId: main.bankAccountId };
  return tx.posDevice.create({ data: { name: bank.name, bankAccountId }, select: { id: true, bankAccountId: true } });
}

/**
 * Tahsilatın düşeceği yer. Firma işinde: nakit -> teknisyen/merkez kasası, kart ve havale -> seçilen banka hesabı.
 * Partner işinde (partnerId verilirse) kart ve havale partner kasasına yazılır; parayı partner kendisi tahsil eder
 * (collectedByPartner). Nakit firma işindeki gibi teknisyen/merkez kasasına düşer ve partnere borcumuz olur.
 */
export async function paymentTarget(
  tx: Tx, method: PaymentMethod, opts: { userId: string; isTechnician: boolean; posDeviceId?: string | null; bankId?: string | null; partnerId?: string | null },
): Promise<{ cashboxId?: string; bankAccountId?: string; posDeviceId?: string; collectedByPartner?: boolean }> {
  if (FEATURES.partner && opts.partnerId && (method === "CARD" || method === "TRANSFER")) {
    return { cashboxId: await partnerCashboxId(tx, opts.partnerId), collectedByPartner: true };
  }
  if (method === "CASH" || method === "OTHER") {
    return { cashboxId: opts.isTechnician ? await techCashboxId(tx, opts.userId) : await centerCashboxId(tx) };
  }
  if (method === "CARD") {
    // eski kayıt (internetsiz bekleyen ya da eski form) POS ile gelebilir; yenisi banka hesabıyla gelir
    const old = opts.posDeviceId ? await tx.posDevice.findUnique({ where: { id: opts.posDeviceId } }) : null;
    if (old) return { bankAccountId: old.bankAccountId, posDeviceId: old.id };
    if (!opts.bankId) throw new UserError("Kartla ödeme için banka hesabı seçin");
    const pos = await bankPos(tx, opts.bankId);
    return { bankAccountId: pos.bankAccountId, posDeviceId: pos.id };
  }
  if (method === "TRANSFER") {
    if (!opts.bankId) throw new UserError("Banka hesabı seçin");
    const bank = await tx.bankAccount.findUnique({ where: { id: opts.bankId }, select: { kind: true } });
    if (!bank || bank.kind === "KREDI_KARTI") throw new UserError("Havale için banka hesabı seçin");
    return { bankAccountId: opts.bankId };
  }
  throw new UserError("Açık hesap bir tahsilat değildir");
}

// ─────────────── Servis yardımcıları ───────────────

/** [2026-12-29 prova] Aynı anda açılan iki servis / satış aynı numarayı alıp biri düşmesin: numara alan işlemler tek bir satırın
 *  kilidinde sıraya girer (işlem bitince bırakılır). Aralık kilidi MariaDB'de kilitlenmeye yol açtığı için tek satır kilitlenir. */
export async function numberLock(tx: Tx | typeof db) {
  try { await tx.$queryRawUnsafe("SELECT `ad` FROM `_sonka_kurulum` ORDER BY `ad` LIMIT 1 FOR UPDATE"); } catch { /* kurulum tablosu yoksa (geliştirme) kilitsiz */ }
}

/** Servis no: YYYY + 4 hane sıra (20260001) */
export async function nextOrderNo(tx: Tx): Promise<number> {
  const y = Number(new Intl.DateTimeFormat("en", { timeZone: "Europe/Istanbul", year: "numeric" }).format(new Date()));
  await numberLock(tx);
  // kilitli okuma: işlemin eski görüntüsünü değil, son kaydedileni görür (sıradaki işlemin numarası çakışmaz)
  const rows = await tx.$queryRaw<{ orderNo: number }[]>`SELECT \`orderNo\` FROM \`WorkOrder\` WHERE \`orderNo\` >= ${y * 10000} AND \`orderNo\` < ${(y + 1) * 10000} ORDER BY \`orderNo\` DESC LIMIT 1 FOR UPDATE`;
  const last = rows[0] ? { orderNo: Number(rows[0].orderNo) } : null;
  return withYearFloor(tx, "orderNo", last ? last.orderNo + 1 : y * 10000 + 1, y);
}

/** Otomatik SMS kuralı olan iş geçmişi olayları (lib/sms/auto EVENT_AUTO ile aynı) */
const AUTO_SMS_TYPES = new Set(["Oluşturma", "Personel atandı", "Ertelendi", "İş yapıldı", "Tahsilat", "İptal"]);

export async function woEvent(tx: Tx, workOrderId: string, userId: string | null, type: string, description?: string | null, data?: Prisma.InputJsonValue) {
  const wo = await tx.workOrder.findUnique({ where: { id: workOrderId }, select: { scheduledAt: true } });
  await tx.workOrderEvent.create({ data: { workOrderId, userId, type, description: description ?? null, plannedAt: wo?.scheduledAt ?? null, data } });
  // Servisteki her değişiklik (durum, kalem, tahsilat, müşteri) olayla biter; cari satırları burada yeniden yazılır
  await syncCari(tx, "WorkOrder", workOrderId);
  // İşlem kaydedildikten sonra otomatik SMS kuralı işlenir (geri alınan işlemin olayı hiç görünmez)
  if (AUTO_SMS_TYPES.has(type)) void import("./sms/auto").then((m) => m.kickAutoSms()).catch(() => undefined);
}

export async function recalcWorkOrder(tx: Tx, workOrderId: string) {
  // [MÜŞTERİ 2026-12-25] "Proje bedeline dahil" serviste müşteriye ayrıca fiyat yazılmaz: kalemler 0 TL, maliyet (unitCost) kalır
  const w = await tx.workOrder.findUnique({ where: { id: workOrderId }, select: { projectMode: true } });
  if (w?.projectMode === "DAHIL") await tx.workOrderItem.updateMany({ where: { workOrderId, NOT: { unitPrice: 0 } }, data: { unitPrice: 0 } });
  const items = await tx.workOrderItem.findMany({ where: { workOrderId } });
  const total = items.filter((i) => i.result !== "CANCELLED").reduce((s, i) => s + n(i.quantity) * n(i.unitPrice), 0);
  await tx.workOrder.update({ where: { id: workOrderId }, data: { totalAmount: total } });
  return total;
}

/** Tahsil edilen (açık hesap ve geri alınanlar hariç) */
export async function woPaid(tx: Tx | typeof db, workOrderId: string): Promise<number> {
  const r = await tx.payment.aggregate({ _sum: { amount: true }, where: { workOrderId, reversedAt: null, method: { not: "OPEN" } } });
  return n(r._sum.amount);
}

export async function salePaid(tx: Tx | typeof db, saleId: string): Promise<number> {
  const r = await tx.payment.aggregate({ _sum: { amount: true }, where: { saleId, reversedAt: null, method: { not: "OPEN" } } });
  return n(r._sum.amount);
}

/** Müşteri alacakları: yapılmış/tamamlanmış işlerin kalanı + iptal edilmemiş satışların kalanı. */
export async function receivables(where: { customerId?: string } = {}) {
  const wos = await db.workOrder.findMany({
    where: { status: { in: ["DONE", "COMPLETED"] }, partnerCollectedAt: null, ...(where.customerId ? { customerId: where.customerId } : {}) },
    select: {
      id: true, orderNo: true, totalAmount: true, doneAt: true, paymentPromiseDate: true, remainderMethod: true, technicianId: true, collectorId: true, invoiceStatus: true, partnerId: true,
      customer: { select: { id: true, name: true, phone: true, isCompany: true, partnerId: true, partner: { select: { name: true } } } }, service: { select: { name: true } },
      payments: { where: { reversedAt: null, method: { not: "OPEN" } }, select: { amount: true } },
    },
    orderBy: { doneAt: "desc" },
  });
  const woRows = wos
    .map((w) => ({ ...w, paid: w.payments.reduce((s, p) => s + n(p.amount), 0) }))
    .map((w) => ({ ...w, remaining: Math.round((n(w.totalAmount) - w.paid) * 100) / 100 }))
    .filter((w) => w.remaining > 0.009);
  const sales = await db.sale.findMany({
    where: { cancelledAt: null, ...(where.customerId ? { customerId: where.customerId } : {}) },
    select: { id: true, saleNo: true, total: true, createdAt: true, customer: { select: { id: true, name: true, phone: true, isCompany: true, partnerId: true, partner: { select: { name: true } } } }, payments: { where: { reversedAt: null, method: { not: "OPEN" } }, select: { amount: true } } },
  });
  const saleRows = sales
    .map((s) => ({ ...s, paid: s.payments.reduce((a, p) => a + n(p.amount), 0) }))
    .map((s) => ({ ...s, remaining: Math.round((n(s.total) - s.paid) * 100) / 100 }))
    .filter((s) => s.remaining > 0.009);
  const total = woRows.reduce((s, w) => s + w.remaining, 0) + saleRows.reduce((s, x) => s + x.remaining, 0);
  return { woRows, saleRows, total };
}

/** [2026-12-29 prova] Müşteri borçları sayfası: carinin bakiyesi (Wolvox gibi; Borç (B) = cari bize borçlu, Alacak (A) = carinin
 *  bizden alacağı). Ana sayfadaki "Toplam borç (B)" kutusuyla aynı kaynaktan (açık cari kalemler, lib/cari-aging.ts openItems):
 *  carinin bütün hareketleri (servis, satış, fatura, dekont, tahsilat, ödeme) kapatılır, kalan bakiye cari başınadır.
 *  total = Borç (B) bakiyelerinin toplamı; late = vadesi bugünden önce geçmiş borç kısmı. */
export async function customerDebts() {
  const items = await openItems(db);
  const today = new Date();
  const by = new Map<string, { balance: number; late: number }>();
  for (const i of items) {
    const e = by.get(i.customerId) ?? { balance: 0, late: 0 };
    e.balance += i.open;
    if (i.open > 0 && i.due < today) e.late += i.open;
    by.set(i.customerId, e);
  }
  const r2 = (x: number) => Math.round(x * 100) / 100;
  const balances = new Map([...by].map(([k, v]) => [k, { balance: r2(v.balance), late: r2(v.late) }]));
  const total = r2([...balances.values()].reduce((s, v) => s + Math.max(0, v.balance), 0));
  return { balances, total };
}
