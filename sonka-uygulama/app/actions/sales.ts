"use server";
import { actionAt } from "@/lib/actionTime";
import { addSoldDevices, untouchedDevice } from "@/lib/sold-devices";
import { installmentsOf } from "@/lib/bank-labels";
import { notifyAssigned } from "@/lib/push";
import { syncCari } from "@/lib/cari-core";
import type { PaymentMethod } from "@prisma/client";
import { db } from "@/lib/db";
import { assertQtys } from "@/lib/units";
import { requirePerm, requireUser, can } from "@/lib/auth";
import { fail, done, attempt, UserError } from "@/lib/action";
import { str, optStr, num, n, tl, parseDate } from "@/lib/format";
import { serviceTime } from "@/lib/service-time";
import { audit } from "@/lib/audit";
import { moveSerials, parseCodes } from "@/lib/stockExtra";
import { applyStock, cashMove, centerCashboxId, paymentTarget, salePaid, nextOrderNo, woEvent } from "@/lib/ledger";
import { nextSaleNo, saleWarehouse, isDeviceCategory } from "@/lib/sale";
import { addSaleItems, EVENT, isStaff, snapshotOf } from "@/lib/wo";
import { FEATURES } from "@/lib/features";
import { parsePct, pctAmount } from "@/lib/quoteCalc";

type InLine = { productId?: string | null; serviceId?: string | null; quantity: number; unitPrice: number; discount?: number; discountPct?: number | string | null; serials?: string | null };
type InPay = { method: PaymentMethod; amount: number; posDeviceId?: string | null; bankId?: string | null; installments?: number };
const r2 = (v: number) => Math.round(v * 100) / 100;

function parse<T>(raw: string, what: string): T[] {
  try { const v = JSON.parse(raw || "[]"); if (Array.isArray(v)) return v as T[]; } catch { /* */ }
  throw new UserError(`${what} okunamadı`);
}

/** Ödemeyi yazar: Payment + kasa/banka hareketi. Nakit merkez kasaya, kart ve havale seçilen banka hesabına. */
async function writePayment(tx: Parameters<Parameters<typeof db.$transaction>[0]>[0], saleId: string, saleNo: number, p: InPay, userId: string, note?: string | null) {
  const target = p.method === "CASH" ? { cashboxId: await centerCashboxId(tx) } : await paymentTarget(tx, p.method, { userId, isTechnician: false, posDeviceId: p.posDeviceId, bankId: p.bankId });
  await tx.payment.create({ data: { saleId, amount: p.amount, method: p.method, cashboxId: target.cashboxId ?? null, posDeviceId: p.method === "CARD" ? target.posDeviceId ?? null : null, installments: p.method === "CARD" ? installmentsOf(String(p.installments ?? 1)) : 1, bankAccountId: target.bankAccountId ?? null, note: note ?? null, createdById: userId, createdAt: actionAt() } });
  await cashMove(tx, { ...target, amount: p.amount, method: p.method, kind: "TAHSILAT", refType: "Sale", refId: saleId, note: `Satış #${saleNo}`, userId });
  await syncCari(tx, "Sale", saleId);
}

function checkPays(pays: InPay[]) {
  for (const p of pays) {
    if (!["CASH", "CARD", "TRANSFER"].includes(p.method)) throw new UserError("Ödeme şekli geçersiz");
    if (!(p.amount > 0)) throw new UserError("Ödeme tutarı sıfırdan büyük olmalı");
    if (p.method === "CARD" && !p.posDeviceId && !p.bankId) throw new UserError("Kartla ödeme için banka hesabı seçin");
    if (p.method === "TRANSFER" && !p.bankId) throw new UserError("Havale için banka hesabı seçin");
  }
}

export async function completeSale(fd: FormData) {
  const me = await requirePerm("sales.pos");
  const saleId = await attempt(async () => {
    const lines = parse<InLine>(str(fd, "lines"), "Sepet");
    const pays = parse<InPay>(str(fd, "payments"), "Ödemeler").map((p) => ({ ...p, amount: r2(Number(p.amount)) })).filter((p) => p.amount);
    if (!lines.length) throw new UserError("Sepet boş");
    checkPays(pays);
    const customerId = optStr(fd, "customerId");
    const customer = customerId ? await db.customer.findFirst({ where: { id: customerId, deletedAt: null }, include: { addresses: { where: { isPrimary: true }, take: 1 } } }) : null;
    if (customerId && !customer) throw new UserError("Müşteri bulunamadı");
    const pIds = lines.map((l) => l.productId).filter((x): x is string => !!x);
    const sIds = lines.map((l) => l.serviceId).filter((x): x is string => !!x);
    const [products, services] = await Promise.all([
      db.product.findMany({ where: { id: { in: pIds }, deletedAt: null }, include: { category: true } }),
      db.service.findMany({ where: { id: { in: sIds }, active: true } }),
    ]);
    const rows = lines.map((l) => {
      const p = l.productId ? products.find((x) => x.id === l.productId) : null;
      const s = !p && l.serviceId ? services.find((x) => x.id === l.serviceId) : null;
      if (!p && !s) throw new UserError("Sepetteki bir ürün artık bulunamıyor; sepeti yenileyin");
      const quantity = Number(l.quantity), unitPrice = r2(Number(l.unitPrice));
      const name = p?.name ?? s!.name;
      // [MÜŞTERİ 2026-12-29] iskonto yüzde (discountPct); eski sepet / sıradaki internetsiz satış TL (discount) getirir, olduğu gibi alınır
      let discountPct: number | null = null, discount: number;
      if (l.discountPct != null && l.discountPct !== "") {
        const r = parsePct(String(l.discountPct));
        if (r.err) throw new UserError(`${name}: ${r.err}`);
        discountPct = r.pct ?? 0; discount = pctAmount(quantity * unitPrice, discountPct);
      } else discount = r2(Number(l.discount || 0));
      if (!(quantity > 0)) throw new UserError(`${name}: miktar sıfırdan büyük olmalı`);
      if (!(unitPrice >= 0)) throw new UserError(`${name}: birim fiyat geçersiz`);
      if (discount < 0 || discount > r2(quantity * unitPrice)) throw new UserError(`${name}: indirim satır tutarını aşamaz`);
      return { p, s, name, quantity, unitPrice, discount, discountPct, serials: String(l.serials ?? ""), amount: r2(quantity * unitPrice - discount), addAsDevice: !!(p && customer && isDeviceCategory(p.category?.name)) };
    });
    const total = r2(rows.reduce((a, x) => a + x.amount, 0));
    const paid = r2(pays.reduce((a, p) => a + p.amount, 0));
    if (paid - total > 0.009) throw new UserError(`Alınan (${tl(paid)}) toplamdan (${tl(total)}) fazla olamaz`);
    if (!customer && total - paid > 0.009) throw new UserError("Müşteri seçilmeden borç bırakılamaz; tamamını tahsil edin ya da müşteri seçin");
    const wh = rows.some((x) => x.p) ? await saleWarehouse(me.id) : null;
    if (rows.some((x) => x.p) && !wh) throw new UserError("Satış deposu bulunamadı; Stok > Depolar'dan merkez depo tanımlayın");
    await assertQtys(db, rows.map((x) => ({ productId: x.p?.id, quantity: x.quantity, name: x.name })));
    const productBonus = r2(rows.reduce((a, x) => a + (x.p?.salesBonus ? n(x.p.salesBonus) * x.quantity : 0), 0));

    const sale = await db.$transaction(async (tx) => {
      let created = null;
      for (let i = 0; i < 3 && !created; i++) {
        const saleNo = await nextSaleNo(tx);
        if (await tx.sale.findUnique({ where: { saleNo }, select: { id: true } })) continue;
        created = await tx.sale.create({
          data: {
            saleNo, customerId: customer?.id ?? null, sellerId: me.id, total, ...(customer && total > 0 ? { invoiceStatus: "PENDING" as const } : {}), discount: r2(rows.reduce((a, x) => a + x.discount, 0)), note: optStr(fd, "note"), warehouseId: wh?.id ?? null, createdAt: actionAt(),
            lines: { create: rows.map((x) => ({ productId: x.p?.id ?? null, serviceId: x.s?.id ?? null, name: x.name, quantity: x.quantity, unitPrice: x.unitPrice, discount: x.discount, discountPct: x.discountPct, unitCost: x.p ? (x.p.purchasePrice != null ? n(x.p.purchasePrice) : null) : 0, addAsDevice: x.addAsDevice })) },
          },
        });
      }
      if (!created) throw new UserError("Satış numarası alınamadı, tekrar deneyin");
      // Stok: merkez depodan düşer; yetmese de satılır (depo eksiye düşer)
      for (const x of rows) if (x.p && wh) {
        const mid = await applyStock(tx, { productId: x.p.id, warehouseId: wh.id, quantity: -x.quantity, kind: "OUT", refType: "Sale", refId: created.id, note: `Satış #${created.saleNo}`, userId: me.id });
        // [MÜŞTERİ 7c.8] seri / lot izlenen ürün: numara satış deposundan çıkar
        if (x.p.trackMode) await moveSerials(tx, { productId: x.p.id, trackMode: x.p.trackMode, codes: parseCodes(x.serials), qty: x.quantity, from: { warehouseId: wh.id, movementId: mid } })
          .catch((e: Error) => { throw new UserError(`${x.name}: ${e.message}`); });
      }
      for (const p of pays) await writePayment(tx, created.id, created.saleNo, p, me.id);
      // [MÜŞTERİ 2026-12-24] müşteri seçiliyse satılan cihaz kendiliğinden müşterinin kartına eklenir (kutu kalktı)
      if (customer) await addSoldDevices(tx, customer.id, rows.filter((x) => x.addAsDevice).map((x) => ({ productId: x.p!.id, name: x.name, quantity: x.quantity })), { saleId: created.id });
      if (productBonus) await tx.earning.create({ data: { type: "SATIS_PRIMI", userId: me.id, saleId: created.id, amount: productBonus, note: `Satış #${created.saleNo} · primli ürün` } });
      await syncCari(tx, "Sale", created.id);
      return created;
    });
    await audit(me, "CREATE", "Sale", { entityId: sale.id, label: `Satış #${sale.saleNo}`, customerId: customer?.id ?? null });
    return sale.id;
  });
  return done("Satış tamamlandı", `/satis/${saleId}`);
}

export async function collectSale(fd: FormData) {
  const me = await requirePerm("sales.pos");
  await attempt(async () => {
    const sale = await db.sale.findUnique({ where: { id: str(fd, "id") } });
    if (!sale || sale.cancelledAt) throw new UserError("Satış bulunamadı veya iptal edilmiş");
    const p: InPay = { method: str(fd, "method") as PaymentMethod, amount: r2(num(fd, "amount")), posDeviceId: optStr(fd, "posDeviceId"), bankId: optStr(fd, "bankId"), installments: installmentsOf(fd.get("installments")) };
    checkPays([p]);
    const rest = r2(n(sale.total) - (await salePaid(db, sale.id)));
    if (p.amount - rest > 0.009) throw new UserError(`Kalan bakiye ${tl(rest)}; daha fazlası tahsil edilemez`);
    await db.$transaction((tx) => writePayment(tx, sale.id, sale.saleNo, p, me.id, "Kalan bakiye tahsilatı"));
    await audit(me, "UPDATE", "Sale", { entityId: sale.id, label: `Satış #${sale.saleNo} tahsilat ${tl(p.amount)}`, customerId: sale.customerId });
  });
  return done("Tahsil edildi");
}

export async function cancelSale(fd: FormData) {
  const me = await requirePerm("sales.cancel");
  await attempt(async () => {
    const sale = await db.sale.findUnique({ where: { id: str(fd, "id") }, include: { lines: true, payments: { where: { reversedAt: null } } } });
    if (!sale || sale.cancelledAt) throw new UserError("Satış bulunamadı veya zaten iptal edilmiş");
    const reason = str(fd, "reason");
    if (!reason) throw new UserError("İptal nedenini yazın");
    const wo = await db.workOrder.findFirst({ where: { saleId: sale.id, status: { not: "CANCELLED" } }, select: { orderNo: true } });
    if (wo) throw new UserError(`Önce montaj servisini (#${wo.orderNo}) iptal edin`);
    // Fatura işareti: Sonka'da e-Fatura / e-Arşiv olarak kesilmiş (birleşik faturalar dahil) ya da elle fatura no girilmiş satış
    const inv = sale.invoiceStatus === "ISSUED" || sale.invoiceStatus === "SENT" || !!(await db.invoice.findFirst({ where: { saleId: sale.id, status: { not: "CANCELLED" } }, select: { id: true } }));
    if (inv && str(fd, "invoiceAck") !== "on") throw new UserError("Bu satışın faturası var; faturanın ayrıca iptal / iade edileceğini onaylayın");
    const paidEarn = await db.earning.count({ where: { saleId: sale.id, status: "PAID" } });
    await db.$transaction(async (tx) => {
      // seri / lot çıkışları geri alınır (numaralar depoya döner)
      const outs = await tx.stockMovement.findMany({ where: { refType: "Sale", refId: sale.id }, select: { id: true } });
      if (outs.length) await tx.stockSerialMove.deleteMany({ where: { movementId: { in: outs.map((m) => m.id) } } });
      for (const l of sale.lines) if (l.productId && sale.warehouseId) await applyStock(tx, { productId: l.productId, warehouseId: sale.warehouseId, quantity: n(l.quantity), kind: "IN", refType: "Sale", refId: sale.id, note: `Satış #${sale.saleNo} iptali`, userId: me.id });
      for (const p of sale.payments) {
        if (p.method === "OPEN") continue;
        await tx.payment.update({ where: { id: p.id }, data: { reversedAt: new Date() } });
        await cashMove(tx, { cashboxId: p.cashboxId, bankAccountId: p.bankAccountId, amount: -n(p.amount), method: p.method, kind: "IADE", refType: "Sale", refId: sale.id, note: `Satış #${sale.saleNo} iptali`, userId: me.id });
      }
      await tx.customerDevice.deleteMany({ where: { saleId: sale.id, ...untouchedDevice } }); // servisi açılmış ya da elle değiştirilmiş kart kalır
      await tx.earning.deleteMany({ where: { saleId: sale.id, status: "PENDING" } });
      // Kesilmemiş fatura işareti ve bu satışa bağlı taslak fatura kalkar (kesilmiş fatura ayrıca iptal / iade edilir)
      await tx.sale.update({ where: { id: sale.id }, data: { cancelledAt: new Date(), cancelReason: reason, ...(sale.invoiceStatus === "PENDING" ? { invoiceStatus: "NONE" } : {}) } });
      await tx.invoice.updateMany({ where: { saleId: sale.id, status: "DRAFT" }, data: { status: "CANCELLED" } });
      await syncCari(tx, "Sale", sale.id);
    });
    await audit(me, "UPDATE", "Sale", { entityId: sale.id, label: `Satış #${sale.saleNo} iptal`, customerId: sale.customerId, changes: [{ field: "cancelReason", label: "İptal nedeni", before: null, after: reason + (paidEarn ? " (ödenmiş prim geri alınmadı)" : "") }] });
  });
  return done("Satış iptal edildi");
}

/** Satıştan montaj servis: müşteri, ana adres ve satıştan eklenen cihazla. */
export async function openInstallWorkOrder(fd: FormData) {
  const me = await requireUser();
  if (!can(me, "workorders.create")) return fail("Servis açma yetkiniz yok");
  const woId = await attempt(async () => {
    const sale = await db.sale.findUnique({ where: { id: str(fd, "id") }, include: { customer: { include: { addresses: { where: { isPrimary: true }, take: 1 } } } } });
    if (!sale || sale.cancelledAt) throw new UserError("Satış bulunamadı veya iptal edilmiş");
    if (!sale.customer) throw new UserError("Müşteri seçilmeden yapılan satıştan montaj servisi açılamaz");
    const existing = await db.workOrder.findFirst({ where: { saleId: sale.id, status: { not: "CANCELLED" } }, select: { id: true } });
    if (existing) return existing.id;
    const service = await db.service.findFirst({ where: { id: str(fd, "serviceId"), active: true } });
    if (!service) throw new UserError("Hizmet seçin");
    const technicianId = optStr(fd, "technicianId");
    if (technicianId && !can(me, "workorders.assign")) throw new UserError("Personel atama yetkiniz yok");
    if (technicianId && !(await isStaff(db, technicianId, "technician"))) throw new UserError("Seçilen kişi personel değil veya pasif");
    const device = await db.customerDevice.findFirst({ where: { saleId: sale.id }, select: { id: true } });
    const day = parseDate(str(fd, "scheduledAt")) ?? null;
    if (fd.has("scheduledTime") && !day) throw new UserError("Planlanan tarihi seçin");
    const time = serviceTime(fd, day);
    const addr = sale.customer.addresses[0] ?? null;
    const wo = await db.$transaction(async (tx) => {
      const w = await tx.workOrder.create({
        data: {
          orderNo: await nextOrderNo(tx), customerId: sale.customer!.id, partnerId: FEATURES.partner ? sale.customer!.partnerId : null, addressId: addr?.id ?? null, addressSnapshot: addr ? snapshotOf(addr as never) : undefined, serviceId: service.id, technicianId, sellerId: sale.sellerId, createdById: me.id,
          status: technicianId ? "ASSIGNED" : "CENTER", scheduledAt: day, appointmentAt: time ?? null, customerDeviceId: device?.id ?? null, saleId: sale.id,
          description: `Satış #${sale.saleNo} montajı`,
        },
      });
      await addSaleItems(tx, w.id, sale.id);
      await woEvent(tx, w.id, me.id, EVENT.CREATED, `Satış #${sale.saleNo} üzerinden açıldı`);
      return w;
    });
    await audit(me, "CREATE", "WorkOrder", { entityId: wo.id, label: `Servis #${wo.orderNo}`, customerId: sale.customer.id });
    notifyAssigned(technicianId, [wo.id], me.id);
    return wo.id;
  });
  return done("Montaj servis açıldı", `/is-emirleri/${woId}`);
}
