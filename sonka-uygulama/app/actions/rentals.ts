"use server";
import { installmentsOf } from "@/lib/bank-labels";
import { withFloor } from "@/lib/numbering";
import { notifyAssigned } from "@/lib/push";
import type { PaymentMethod, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requirePerm, requireUser, can } from "@/lib/auth";
import { fail, done, attempt, UserError } from "@/lib/action";
import { str, optStr, num, n, tl, parseDate } from "@/lib/format";
import { audit } from "@/lib/audit";
import { cashMove, centerCashboxId, paymentTarget, nextOrderNo, woEvent } from "@/lib/ledger";
import { EVENT, mustStaff, snapshotOf } from "@/lib/wo";
import { schedule, parseItems, type RentalItem } from "@/lib/rental";
import { dayStart } from "@/lib/finance";
import { syncCari } from "@/lib/cari-core";

type Tx = Prisma.TransactionClient;
const r2 = (v: number) => Math.round(v * 100) / 100;

function readItems(fd: FormData): RentalItem[] {
  const pids = fd.getAll("itemProduct").map(String), names = fd.getAll("itemName").map(String), serials = fd.getAll("itemSerial").map(String), qtys = fd.getAll("itemQty").map(String);
  const out: RentalItem[] = [];
  for (let i = 0; i < Math.max(pids.length, names.length); i++) {
    const productId = pids[i] || null, name = (names[i] ?? "").trim(), qty = Math.max(1, Math.round(Number(qtys[i] || 1)));
    if (!productId && !name) continue;
    out.push({ productId, name, serialNo: (serials[i] ?? "").trim() || null, qty });
  }
  return out;
}
async function resolveItems(items: RentalItem[]) {
  const ps = await db.product.findMany({ where: { id: { in: items.map((i) => i.productId).filter((x): x is string => !!x) } }, select: { id: true, name: true } });
  return items.map((i) => ({ ...i, name: i.productId ? ps.find((p) => p.id === i.productId)?.name ?? i.name : i.name })).filter((i) => i.name);
}

async function nextContractNo(tx: Tx) {
  const last = await tx.rentalContract.findFirst({ where: { contractNo: { not: null } }, orderBy: { contractNo: "desc" }, select: { contractNo: true } });
  return withFloor(tx, "contractNo", (last?.contractNo ?? 1000) + 1);
}

export async function createRental(fd: FormData) {
  const me = await requirePerm("rentals.manage");
  const id = await attempt(async () => {
    const customer = await db.customer.findFirst({ where: { id: str(fd, "customerId"), deletedAt: null } });
    if (!customer) throw new UserError("Müşteri seçin");
    const startDate = parseDate(str(fd, "startDate"));
    const months = Math.round(num(fd, "months")), paymentDay = Math.round(num(fd, "paymentDay")), monthly = r2(num(fd, "monthlyAmount"));
    if (!startDate) throw new UserError("Başlangıç tarihini girin");
    if (!(months >= 1 && months <= 120)) throw new UserError("Kiralama süresi 1 ile 120 ay arasında olmalı");
    if (!(paymentDay >= 1 && paymentDay <= 31)) throw new UserError("Ödeme günü 1 ile 31 arasında olmalı");
    if (!(monthly > 0)) throw new UserError("Aylık kira bedelini girin");
    const items = await resolveItems(readItems(fd));
    if (!items.length) throw new UserError("En az bir kiralanan ürün ekleyin");
    const deposit = num(fd, "deposit") || null, maint = Math.round(num(fd, "maintenanceMonths")) || null;
    const c = await db.$transaction(async (tx) => {
      const created = await tx.rentalContract.create({
        data: { customerId: customer.id, startDate, months, paymentDay, monthlyAmount: monthly, deposit, maintenanceMonths: maint, notes: optStr(fd, "notes"), contractNo: await nextContractNo(tx), items: items as unknown as Prisma.InputJsonValue, createdById: me.id },
      });
      await tx.rentalInstallment.createMany({ data: schedule(startDate, months, paymentDay).map((d) => ({ contractId: created.id, dueDate: d, amount: monthly })) });
      await syncCari(tx, "RentalContract", created.id);
      return created;
    });
    await audit(me, "CREATE", "RentalContract", { entityId: c.id, label: `Kiralama #${c.contractNo}`, customerId: customer.id });
    return c.id;
  });
  return done("Sözleşme oluşturuldu", `/kiralama/${id}`);
}

export async function updateRental(fd: FormData) {
  const me = await requirePerm("rentals.manage");
  await attempt(async () => {
    const c = await db.rentalContract.findUnique({ where: { id: str(fd, "id") }, include: { installments: { orderBy: { dueDate: "asc" } } } });
    if (!c) throw new UserError("Sözleşme bulunamadı");
    const items = await resolveItems(readItems(fd));
    if (!items.length) throw new UserError("En az bir kiralanan ürün ekleyin");
    const data: Prisma.RentalContractUncheckedUpdateInput = { deposit: num(fd, "deposit") || null, maintenanceMonths: Math.round(num(fd, "maintenanceMonths")) || null, notes: optStr(fd, "notes"), items: items as unknown as Prisma.InputJsonValue };
    // Başlangıç, süre, ödeme günü, aylık tutar (09-kiralama.md "Düzenle"): alanlar formda varsa
    const changes: { field: string; label: string; before: unknown; after: unknown }[] = [];
    let rebuild = false;
    const startDate = fd.has("startDate") ? parseDate(str(fd, "startDate")) : c.startDate;
    const months = fd.has("months") ? Math.round(num(fd, "months")) : c.months;
    const paymentDay = fd.has("paymentDay") ? Math.round(num(fd, "paymentDay")) : c.paymentDay;
    const monthly = fd.has("monthlyAmount") ? r2(num(fd, "monthlyAmount")) : n(c.monthlyAmount);
    if (!startDate) throw new UserError("Başlangıç tarihini girin");
    if (!(months >= 1 && months <= 240)) throw new UserError("Kiralama süresi 1 ile 240 ay arasında olmalı");
    if (!(paymentDay >= 1 && paymentDay <= 31)) throw new UserError("Ödeme günü 1 ile 31 arasında olmalı");
    if (!(monthly > 0)) throw new UserError("Aylık kira bedelini girin");
    // Tahsilatı olan taksitler olduğu gibi kalır; yalnız hiç ödenmemiş taksitler yeni koşullarla yeniden yazılır
    const kept = c.installments.filter((i) => n(i.paid) > 0.009);
    const startChanged = +startDate !== +c.startDate;
    if (startChanged) { changes.push({ field: "startDate", label: "Başlangıç", before: c.startDate.toISOString().slice(0, 10), after: startDate.toISOString().slice(0, 10) }); rebuild = true; }
    if (months !== c.months) { changes.push({ field: "months", label: "Süre (ay)", before: c.months, after: months }); rebuild = true; }
    if (paymentDay !== c.paymentDay) { changes.push({ field: "paymentDay", label: "Ödeme günü", before: c.paymentDay, after: paymentDay }); rebuild = true; }
    if (Math.abs(monthly - n(c.monthlyAmount)) > 0.009) { changes.push({ field: "monthlyAmount", label: "Aylık tutar", before: n(c.monthlyAmount), after: monthly }); rebuild = true; }
    if (rebuild) {
      if (c.status !== "ACTIVE") throw new UserError("Yalnız aktif sözleşmenin koşulları değişir");
      if (startChanged && kept.length) throw new UserError("Tahsilatı olan sözleşmenin başlangıç tarihi değişmez");
      if (months < kept.length) throw new UserError(`Süre, tahsilatı olan ${kept.length} taksitten az olamaz`);
      Object.assign(data, { startDate, months, paymentDay, monthlyAmount: monthly });
    }
    await db.$transaction(async (tx) => {
      await tx.rentalContract.update({ where: { id: c.id }, data });
      if (rebuild) {
        await tx.rentalInstallment.deleteMany({ where: { contractId: c.id, id: { notIn: kept.map((k) => k.id) } } });
        const dates = schedule(startDate, months - kept.length, paymentDay, kept.length);
        if (dates.length) await tx.rentalInstallment.createMany({ data: dates.map((d) => ({ contractId: c.id, dueDate: d, amount: monthly })) });
      }
      await syncCari(tx, "RentalContract", c.id);
    });
    await audit(me, "UPDATE", "RentalContract", { entityId: c.id, label: `Kiralama #${c.contractNo}`, customerId: c.customerId, changes: changes.length ? changes : undefined });
  });
  return done("Sözleşme kaydedildi", `/kiralama/${str(fd, "id")}`);
}

export async function extendRental(fd: FormData) {
  const me = await requirePerm("rentals.manage");
  await attempt(async () => {
    const c = await db.rentalContract.findUnique({ where: { id: str(fd, "id") } });
    if (!c || c.status !== "ACTIVE") throw new UserError("Yalnız aktif sözleşmenin süresi uzatılır");
    const add = Math.round(num(fd, "months"));
    if (!(add >= 1 && add <= 120)) throw new UserError("Uzatma 1 ile 120 ay arasında olmalı");
    await db.$transaction(async (tx) => {
      await tx.rentalInstallment.createMany({ data: schedule(c.startDate, add, c.paymentDay, c.months).map((d) => ({ contractId: c.id, dueDate: d, amount: c.monthlyAmount })) });
      await tx.rentalContract.update({ where: { id: c.id }, data: { months: c.months + add } });
      await syncCari(tx, "RentalContract", c.id);
    });
    await audit(me, "UPDATE", "RentalContract", { entityId: c.id, label: `Kiralama #${c.contractNo}`, customerId: c.customerId, changes: [{ field: "months", label: "Süre (ay)", before: c.months, after: c.months + add }] });
  });
  return done("Süre uzatıldı");
}

export async function closeRental(fd: FormData) {
  const me = await requirePerm("rentals.close");
  await attempt(async () => {
    const c = await db.rentalContract.findUnique({ where: { id: str(fd, "id") } });
    const to = str(fd, "to") as "ENDED" | "CANCELLED" | "ACTIVE";
    if (!c || !["ENDED", "CANCELLED", "ACTIVE"].includes(to)) throw new UserError("Sözleşme bulunamadı");
    if (c.status === to) return;
    await db.$transaction(async (tx) => {
      if (to !== "ACTIVE" && str(fd, "dropFuture") === "on") await tx.rentalInstallment.deleteMany({ where: { contractId: c.id, dueDate: { gt: dayStart(new Date()) }, paid: 0 } });
      if (to === "ACTIVE") {
        // Kapatırken silinen gelecek taksitler geri yazılır (süre ile taksit tablosu tutsun)
        const have = await tx.rentalInstallment.count({ where: { contractId: c.id } });
        if (have < c.months) await tx.rentalInstallment.createMany({ data: schedule(c.startDate, c.months - have, c.paymentDay, have).map((d) => ({ contractId: c.id, dueDate: d, amount: c.monthlyAmount })) });
      }
      await tx.rentalContract.update({ where: { id: c.id }, data: { status: to, endedAt: to === "ACTIVE" ? null : new Date() } });
      await syncCari(tx, "RentalContract", c.id);
    });
    const label: Record<string, string> = { ACTIVE: "Aktif", ENDED: "Sona erdi", CANCELLED: "İptal" };
    await audit(me, "UPDATE", "RentalContract", { entityId: c.id, label: `Kiralama #${c.contractNo}`, customerId: c.customerId, changes: [{ field: "status", label: "Durum", before: label[c.status], after: label[to] }] });
  });
  return done(str(fd, "to") === "ACTIVE" ? "Sözleşme yeniden aktif" : str(fd, "to") === "ENDED" ? "Sözleşme sona erdirildi" : "Sözleşme iptal edildi");
}

export async function deleteRental(fd: FormData) {
  const me = await requirePerm("rentals.close");
  await attempt(async () => {
    const c = await db.rentalContract.findUnique({ where: { id: str(fd, "id") }, include: { _count: { select: { payments: { where: { reversedAt: null } }, workOrders: true } } } });
    if (!c) throw new UserError("Sözleşme bulunamadı");
    if (c._count.payments) throw new UserError("Tahsilatı olan sözleşme silinmez; sona erdirin ya da iptal edin");
    if (c._count.workOrders) throw new UserError("Bakım iş emri açılmış sözleşme silinmez; sona erdirin ya da iptal edin");
    await db.$transaction(async (tx) => {
      await tx.rentalContract.delete({ where: { id: c.id } });
      await syncCari(tx, "RentalContract", c.id);
    });
    await audit(me, "DELETE", "RentalContract", { entityId: c.id, label: `Kiralama #${c.contractNo}`, customerId: c.customerId });
  });
  return done("Sözleşme silindi", "/kiralama");
}

/** Tahsilat: önce seçilen taksit, artan en eski ödenmemiş taksitten başlayarak dağıtılır. Nakit merkez kasa, kart/havale banka. */
export async function collectRental(fd: FormData) {
  const me = await requirePerm("rentals.close");
  await attempt(async () => {
    const c = await db.rentalContract.findUnique({ where: { id: str(fd, "id") }, include: { installments: { orderBy: { dueDate: "asc" } } } });
    if (!c) throw new UserError("Sözleşme bulunamadı");
    const amount = r2(num(fd, "amount"));
    const method = str(fd, "method") as PaymentMethod;
    const paidAt = parseDate(str(fd, "paidAt")) ?? new Date();
    if (!(amount > 0)) throw new UserError("Alınan tutarı girin");
    if (!["CASH", "CARD", "TRANSFER"].includes(method)) throw new UserError("Ödeme şeklini seçin");
    const open = c.installments.filter((i) => n(i.paid) < n(i.amount) - 0.009);
    const owed = r2(open.reduce((a, i) => a + n(i.amount) - n(i.paid), 0));
    if (amount - owed > 0.009) throw new UserError(`Ödenmemiş taksit toplamı ${tl(owed)}; daha fazlası alınamaz`);
    const first = optStr(fd, "installmentId");
    const order = [...open.filter((i) => i.id === first), ...open.filter((i) => i.id !== first)];
    let left = amount;
    const alloc: { installmentId: string; amount: number }[] = [];
    for (const i of order) {
      if (left <= 0.009) break;
      const take = r2(Math.min(left, n(i.amount) - n(i.paid)));
      alloc.push({ installmentId: i.id, amount: take });
      left = r2(left - take);
    }
    await db.$transaction(async (tx) => {
      const target = method === "CASH" ? { cashboxId: await centerCashboxId(tx) } : await paymentTarget(tx, method, { userId: me.id, isTechnician: false, posDeviceId: optStr(fd, "posDeviceId"), bankId: optStr(fd, "bankId") });
      const p = await tx.rentalPayment.create({ data: { contractId: c.id, amount, paidAt, method, cashboxId: target.cashboxId ?? null, bankAccountId: target.bankAccountId ?? null, posDeviceId: method === "CARD" ? optStr(fd, "posDeviceId") : null, installments: method === "CARD" ? installmentsOf(fd.get("installments")) : 1, allocations: alloc, createdById: me.id } });
      for (const a of alloc) {
        const i = c.installments.find((x) => x.id === a.installmentId)!;
        const paid = r2(n(i.paid) + a.amount);
        await tx.rentalInstallment.update({ where: { id: i.id }, data: { paid, status: paid >= n(i.amount) - 0.009 ? "ODENDI" : "KISMI" } });
      }
      await cashMove(tx, { ...target, amount, method, kind: "TAHSILAT", refType: "RentalInstallment", refId: p.id, note: `Kiralama #${c.contractNo} kira tahsilatı`, userId: me.id });
      await syncCari(tx, "RentalContract", c.id);
    });
    await audit(me, "UPDATE", "RentalContract", { entityId: c.id, label: `Kiralama #${c.contractNo} tahsilat ${tl(amount)}`, customerId: c.customerId });
  });
  return done("Tahsil edildi");
}

export async function deleteRentalPayment(fd: FormData) {
  const me = await requirePerm("rentals.close");
  await attempt(async () => {
    const p = await db.rentalPayment.findUnique({ where: { id: str(fd, "id") }, include: { contract: true } });
    if (!p || p.reversedAt) throw new UserError("Tahsilat bulunamadı");
    const alloc = (p.allocations as { installmentId: string; amount: number }[]) ?? [];
    await db.$transaction(async (tx) => {
      for (const a of alloc) {
        const i = await tx.rentalInstallment.findUnique({ where: { id: a.installmentId } });
        if (!i) continue;
        const paid = Math.max(0, r2(n(i.paid) - a.amount));
        await tx.rentalInstallment.update({ where: { id: i.id }, data: { paid, status: paid <= 0.009 ? "ODENMEDI" : paid >= n(i.amount) - 0.009 ? "ODENDI" : "KISMI" } });
      }
      await tx.rentalPayment.update({ where: { id: p.id }, data: { reversedAt: new Date() } });
      await cashMove(tx, { cashboxId: p.cashboxId, bankAccountId: p.bankAccountId, amount: -n(p.amount), method: p.method, kind: "IADE", refType: "RentalInstallment", refId: p.id, note: `Kiralama #${p.contract.contractNo} tahsilatı geri alındı`, userId: me.id });
      await syncCari(tx, "RentalContract", p.contractId);
    });
    await audit(me, "DELETE", "RentalPayment", { entityId: p.id, label: `Kiralama #${p.contract.contractNo} tahsilat ${tl(p.amount)}`, customerId: p.contract.customerId });
  });
  return done("Tahsilat geri alındı");
}

export async function openRentalMaintenance(fd: FormData) {
  const me = await requireUser();
  if (!can(me, "workorders.create") || !can(me, "rentals.manage")) return fail("İş emri açma yetkiniz yok");
  const woId = await attempt(async () => {
    const c = await db.rentalContract.findUnique({ where: { id: str(fd, "id") }, include: { customer: { include: { addresses: { where: { isPrimary: true }, take: 1 } } } } });
    if (!c || c.status !== "ACTIVE") throw new UserError("Yalnız aktif sözleşmeye bakım açılır");
    const service = await db.service.findFirst({ where: { id: str(fd, "serviceId"), active: true } });
    if (!service) throw new UserError("Hizmet seçin");
    const technicianId = optStr(fd, "technicianId");
    if (technicianId && !can(me, "workorders.assign")) throw new UserError("Teknisyen atama yetkiniz yok");
    if (technicianId) await mustStaff(db, technicianId, "technician");
    const addr = c.customer.addresses[0] ?? null;
    const items = parseItems(c.items);
    const wo = await db.$transaction(async (tx) => {
      const w = await tx.workOrder.create({
        data: {
          orderNo: await nextOrderNo(tx), customerId: c.customerId, partnerId: c.customer.partnerId, addressId: addr?.id ?? null, addressSnapshot: addr ? snapshotOf(addr as never) : undefined,
          serviceId: service.id, technicianId, createdById: me.id, status: technicianId ? "ASSIGNED" : "CENTER", scheduledAt: parseDate(str(fd, "scheduledAt")) ?? null, rentalId: c.id,
          description: `Kiralama #${c.contractNo} bakımı · ${items.map((i) => `${i.name}${i.serialNo ? ` (${i.serialNo})` : ""}`).join(", ")}`,
        },
      });
      await woEvent(tx, w.id, me.id, EVENT.CREATED, `Kiralama #${c.contractNo} bakımı`);
      return w;
    });
    await audit(me, "CREATE", "WorkOrder", { entityId: wo.id, label: `İş emri #${wo.orderNo}`, customerId: c.customerId });
    notifyAssigned(technicianId, [wo.id], me.id);
    return wo.id;
  });
  return done("Bakım iş emri açıldı", `/is-emirleri/${woId}`);
}
