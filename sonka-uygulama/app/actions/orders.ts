"use server";
// [MÜŞTERİ 8c] Satış siparişi (Wolvox SIPARIS / SIPARISHR). Yardımcılar: lib/order.ts
import { db } from "@/lib/db";
import { assertQtys } from "@/lib/units";
import { requirePerm } from "@/lib/auth";
import { fail, done, attempt, UserError } from "@/lib/action";
import { str, optStr, num, parseDate } from "@/lib/format";
import { audit } from "@/lib/audit";
import { quoteCalc } from "@/lib/quoteCalc";
import { parseDocLines, readDocCurrency, optText } from "@/lib/docLines";
import { taxDefs } from "@/lib/taxCodes";
import { takeDocNo } from "@/lib/doc-counter";
import { logSend } from "@/lib/docSend";
import { refreshOrder, doneQty, remainingQty, ORDER_STATUS } from "@/lib/order";
import { checkProject } from "@/lib/project";

const r3 = (v: number) => Math.round(v * 1000) / 1000;

export async function saveOrder(fd: FormData) {
  const me = await requirePerm("orders.manage");
  const id = optStr(fd, "id");
  const oid = await attempt(async () => {
    const lines = parseDocLines(str(fd, "lines"), (await taxDefs()).vatRates);
    if (typeof lines === "string") throw new UserError(lines);
    if (!lines.length) throw new UserError("En az bir satır ekleyin");
    await assertQtys(db, lines);
    const pids = [...new Set(lines.map((l) => l.productId).filter((x): x is string => !!x))];
    if (pids.length && (await db.product.count({ where: { id: { in: pids }, deletedAt: null } })) !== pids.length) throw new UserError("Satırdaki ürün bulunamadı");
    const cur = readDocCurrency(fd);
    const incl = str(fd, "vatMode") !== "EXCL";
    const generalDiscount = Math.max(0, num(fd, "generalDiscount") || 0);
    if (quoteCalc(lines, incl, generalDiscount).total < 0) throw new UserError("Genel indirim, toplamdan büyük olamaz");
    const customerId = str(fd, "customerId");
    const c = customerId ? await db.customer.findFirst({ where: { id: customerId, deletedAt: null }, select: { id: true, name: true } }) : null;
    if (!c) throw new UserError("Müşteri seçin");
    const date = parseDate(str(fd, "date"));
    if (!date) throw new UserError("Sipariş tarihini seçin");
    const deliveryDate = parseDate(str(fd, "deliveryDate")) ?? null;
    if (deliveryDate && deliveryDate < date) throw new UserError("Teslim tarihi sipariş tarihinden önce olamaz");
    const warehouseId = optStr(fd, "warehouseId");
    if (warehouseId && !(await db.warehouse.findFirst({ where: { id: warehouseId, isActive: true } }))) throw new UserError("Depo bulunamadı");
    const quoteId = optStr(fd, "quoteId");
    if (quoteId) {
      const q = await db.quote.findUnique({ where: { id: quoteId } });
      if (!q || q.customerId !== c.id) throw new UserError("Teklif bu müşteriye ait değil");
      if (q.status !== "ACCEPTED") throw new UserError("Yalnız kabul edilen teklif siparişe dönüşür");
    }
    const projectId = await checkProject(optStr(fd, "projectId"), c.id);
    const data = {
      projectId, customerId: c.id, date, deliveryDate, currency: cur.currency, fxRate: cur.fxRate, pricesIncludeVat: incl, generalDiscount, warehouseId,
      shipAddress: optText(fd, "shipAddress", 500), paymentTerms: optText(fd, "paymentTerms"), deliveryTerms: optText(fd, "deliveryTerms"), note: optText(fd, "notes", 4000),
    };
    const lineRows = lines.map((l, i) => ({ sort: i, productId: l.productId, name: l.name, description: l.description, quantity: l.quantity, unit: l.unit, unitPrice: l.unitPrice, vatRate: l.vatRate, discountPct: l.discountPct }));
    if (id) {
      const old = await db.salesOrder.findUnique({ where: { id }, include: { lines: true } });
      if (!old) throw new UserError("Sipariş bulunamadı");
      if (old.cancelledAt) throw new UserError("İptal edilen sipariş değiştirilemez");
      if (old.lines.some((l) => doneQty(l) > 0 || Number(l.cancelledQty) > 0)) throw new UserError("Teslim / fatura başlamış siparişin satırları değiştirilemez; kalan miktarı iptal edip yeni sipariş açın");
      if (old.customerId !== c.id && (await db.accountMovement.count({ where: { salesOrderId: id } }))) throw new UserError("Avans alınmış siparişin müşterisi değiştirilemez");
      await db.$transaction(async (tx) => {
        await tx.salesOrderLine.deleteMany({ where: { orderId: id } });
        await tx.salesOrder.update({ where: { id }, data: { ...data, lines: { create: lineRows } } });
        await refreshOrder(tx, id, me.id);
      });
      await audit(me, "UPDATE", "SalesOrder", { entityId: id, label: `Sipariş ${old.docNo}`, customerId: c.id });
      return id;
    }
    const o = await db.$transaction(async (tx) => {
      const docNo = (await takeDocNo(tx, "SATIS_SIPARIS", { taken: async (no) => !!(await tx.salesOrder.findUnique({ where: { docNo: no }, select: { id: true } })) })) ?? `SP${Date.now()}`;
      const created = await tx.salesOrder.create({ data: { ...data, docNo, quoteId, createdById: me.id, lines: { create: lineRows } } });
      await refreshOrder(tx, created.id, me.id);
      return created;
    });
    await audit(me, "CREATE", "SalesOrder", { entityId: o.id, label: `Sipariş ${o.docNo}${quoteId ? " (tekliften)" : ""}`, customerId: c.id });
    return o.id;
  });
  return done(id ? "Sipariş kaydedildi" : "Sipariş oluşturuldu; ürünler stokta ayrıldı", `/siparisler/${oid}`);
}

/** Siparişi iptal: hiç teslim / fatura yoksa sipariş iptal olur; varsa yalnız kalan miktarlar iptal edilir (MIKTARI_IPTAL). */
export async function cancelOrder(fd: FormData) {
  const me = await requirePerm("orders.manage");
  const reason = optText(fd, "reason", 500);
  if (!reason) return fail("İptal nedenini yazın");
  const o = await db.salesOrder.findUnique({ where: { id: str(fd, "id") }, include: { lines: true } });
  if (!o) return fail("Sipariş bulunamadı");
  if (o.cancelledAt) return fail("Sipariş zaten iptal");
  const started = o.lines.some((l) => doneQty(l) > 0);
  await attempt(() => db.$transaction(async (tx) => {
    // iki kez basılırsa ikinci iptal çalışmasın (satır kilidiyle sıraya girer)
    if (!(await tx.salesOrder.updateMany({ where: { id: o.id, cancelledAt: null, updatedAt: o.updatedAt }, data: { updatedAt: new Date() } })).count) throw new UserError("Sipariş bu arada değişti; sayfayı yenileyip tekrar deneyin");
    if (!started) await tx.salesOrder.update({ where: { id: o.id }, data: { cancelledAt: new Date(), cancelReason: reason } });
    else {
      for (const l of o.lines) { const left = remainingQty(l); if (left > 0) await tx.salesOrderLine.update({ where: { id: l.id }, data: { cancelledQty: r3(Number(l.cancelledQty) + left) } }); }
      await tx.salesOrder.update({ where: { id: o.id }, data: { cancelReason: reason } });
    }
    await refreshOrder(tx, o.id, me.id);
  }));
  await audit(me, "UPDATE", "SalesOrder", { entityId: o.id, label: `Sipariş ${o.docNo} · ${started ? "kalan miktar iptal" : "iptal"} (${reason})`, customerId: o.customerId });
  return done(started ? "Kalan miktarlar iptal edildi" : "Sipariş iptal edildi");
}

/** Tek satırda kalan miktarın bir kısmını iptal et. */
export async function cancelOrderLineQty(fd: FormData) {
  const me = await requirePerm("orders.manage");
  const l = await db.salesOrderLine.findUnique({ where: { id: str(fd, "lineId") }, include: { order: true } });
  if (!l || l.order.cancelledAt) return fail("Satır bulunamadı");
  const q = num(fd, "qty");
  const left = remainingQty(l);
  if (!(q > 0) || q > left + 0.0005) return fail(`İptal miktarı 0 ile ${left} arasında olmalı`);
  await db.$transaction(async (tx) => {
    await tx.salesOrderLine.update({ where: { id: l.id }, data: { cancelledQty: r3(Number(l.cancelledQty) + q) } });
    await refreshOrder(tx, l.orderId, me.id);
  });
  await audit(me, "UPDATE", "SalesOrder", { entityId: l.orderId, label: `Sipariş ${l.order.docNo} · ${l.name}: ${q} iptal`, customerId: l.order.customerId });
  return done("Miktar iptal edildi");
}

/** İptal edilen siparişi geri aç (hiç teslim yokken iptal edildiyse). */
export async function reopenOrder(fd: FormData) {
  const me = await requirePerm("orders.manage");
  const o = await db.salesOrder.findUnique({ where: { id: str(fd, "id") } });
  if (!o || !o.cancelledAt) return fail("Sipariş iptal değil");
  await db.$transaction(async (tx) => {
    await tx.salesOrder.update({ where: { id: o.id }, data: { cancelledAt: null, cancelReason: null } });
    await refreshOrder(tx, o.id, me.id);
  });
  await audit(me, "UPDATE", "SalesOrder", { entityId: o.id, label: `Sipariş ${o.docNo} · yeniden açıldı`, customerId: o.customerId });
  return done("Sipariş yeniden açıldı");
}

export async function deleteOrder(fd: FormData) {
  const me = await requirePerm("orders.delete");
  const o = await db.salesOrder.findUnique({ where: { id: str(fd, "id") }, include: { lines: true } });
  if (!o) return fail("Sipariş bulunamadı");
  if (o.lines.some((l) => Number(l.invoicedQty) > 0 || Number(l.deliveredQty) > 0)) return fail("Faturası ya da teslimi olan sipariş silinmez; iptal edin");
  if (await db.accountMovement.count({ where: { salesOrderId: o.id } })) return fail("Siparişe avans alınmış; önce avansı cari hesaptan geri alın");
  if (await db.production.count({ where: { salesOrderLineId: { in: o.lines.map((l) => l.id) } } })) return fail("Siparişe bağlı üretim var; önce üretimi silin");
  await db.$transaction(async (tx) => {
    await tx.stockReservation.deleteMany({ where: { refType: "SalesOrder", refId: o.id } });
    await tx.docSendLog.deleteMany({ where: { refType: "SalesOrder", refId: o.id } });
    await tx.salesOrder.delete({ where: { id: o.id } });
  });
  await audit(me, "DELETE", "SalesOrder", { entityId: o.id, label: `Sipariş ${o.docNo} (${ORDER_STATUS[o.status] ?? o.status})`, customerId: o.customerId });
  return done("Sipariş silindi", "/siparisler");
}

export async function logOrderWhatsApp(id: string, to: string | null) {
  const me = await requirePerm("orders.manage");
  const o = await db.salesOrder.findUnique({ where: { id } });
  if (!o) return;
  await logSend("SalesOrder", o.id, "WHATSAPP", to ? to.replace(/\D/g, "").slice(0, 15) : null, "GONDERILDI", "WhatsApp'ta hazır mesaj ve PDF bağlantısıyla açıldı", me.id);
  await audit(me, "UPDATE", "SalesOrder", { entityId: o.id, label: `Sipariş ${o.docNo} · WhatsApp'la paylaşıldı`, customerId: o.customerId });
}
