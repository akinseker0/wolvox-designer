"use server";
import { db } from "@/lib/db";
import { requirePerm } from "@/lib/auth";
import { done, attempt, UserError } from "@/lib/action";
import { str, optStr, parseDate, tl, n } from "@/lib/format";
import { audit } from "@/lib/audit";
import { takeDocNo } from "@/lib/doc-counter";
import { poTotal, PO_STATUS } from "@/lib/purchaseOrder";

/** [MÜŞTERİ 11b.2] Satın alma siparişi: tedarikçiye verilen sipariş. Stok ve cari alış faturasıyla değişir. */
type RawLine = { productId?: string | null; name?: string; quantity?: number; unit?: string | null; unitPrice?: number; vatRate?: number; discountPct?: number };

async function readLines(fd: FormData) {
  let raw: RawLine[];
  try { raw = JSON.parse(str(fd, "lines") || "[]"); } catch { throw new UserError("Satırlar okunamadı"); }
  if (!Array.isArray(raw)) throw new UserError("Satırlar okunamadı");
  const lines = raw.filter((l) => (l.name ?? "").trim() && Number(l.quantity) > 0).slice(0, 300).map((l, i) => {
    const quantity = Math.round(Number(l.quantity) * 1000) / 1000, unitPrice = Number(l.unitPrice) || 0, vatRate = Math.round(Number(l.vatRate) || 0), discountPct = Number(l.discountPct) || 0;
    if (!(quantity > 0)) throw new UserError(`${l.name}: miktar sıfırdan büyük olmalı`);
    if (unitPrice < 0) throw new UserError(`${l.name}: fiyat eksi olamaz`);
    if (vatRate < 0 || vatRate > 100) throw new UserError(`${l.name}: KDV oranı geçersiz`);
    if (discountPct < 0 || discountPct > 100) throw new UserError(`${l.name}: iskonto 0 ile 100 arasında olmalı`);
    return { sort: i, productId: l.productId || null, name: String(l.name).trim().slice(0, 200), unit: l.unit ? String(l.unit).slice(0, 20) : null, quantity, unitPrice, vatRate, discountPct };
  });
  if (!lines.length) throw new UserError("En az bir satır ekleyin");
  const pids = [...new Set(lines.map((l) => l.productId).filter((x): x is string => !!x))];
  if (pids.length && (await db.product.count({ where: { id: { in: pids }, deletedAt: null } })) !== pids.length) throw new UserError("Satırdaki ürün bulunamadı");
  return lines;
}

export async function savePurchaseOrder(fd: FormData) {
  const me = await requirePerm("purchase.manage");
  const id = await attempt(async () => {
    const supplier = await db.customer.findFirst({ where: { id: str(fd, "supplierId"), deletedAt: null }, select: { id: true, name: true } });
    if (!supplier) throw new UserError("Tedarikçi seçin");
    const date = parseDate(str(fd, "date"));
    if (!date) throw new UserError("Sipariş tarihini seçin");
    const deliveryDate = parseDate(str(fd, "deliveryDate"));
    if (deliveryDate && deliveryDate < date) throw new UserError("Teslim tarihi sipariş tarihinden önce olamaz");
    const warehouseId = optStr(fd, "warehouseId");
    if (warehouseId && !(await db.warehouse.findFirst({ where: { id: warehouseId, isActive: true }, select: { id: true } }))) throw new UserError("Depo bulunamadı");
    const projectId = optStr(fd, "projectId");
    if (projectId && !(await db.project.findUnique({ where: { id: projectId }, select: { id: true } }))) throw new UserError("Proje bulunamadı");
    const lines = await readLines(fd);
    const data = { supplierId: supplier.id, date, deliveryDate, warehouseId, projectId, note: optStr(fd, "note") };
    const prevId = optStr(fd, "id");
    if (prevId) {
      const prev = await db.purchaseOrder.findUnique({ where: { id: prevId }, include: { lines: true } });
      if (!prev) throw new UserError("Sipariş bulunamadı");
      if (prev.status !== "ACIK" || prev.lines.some((l) => n(l.receivedQty) > 0)) throw new UserError("Malı gelmeye başlamış ya da kapanmış sipariş değiştirilemez");
      await db.$transaction(async (tx) => {
        await tx.purchaseOrderLine.deleteMany({ where: { orderId: prevId } });
        await tx.purchaseOrder.update({ where: { id: prevId }, data: { ...data, lines: { create: lines } } });
      });
      await audit(me, "UPDATE", "PurchaseOrder", { entityId: prevId, label: `Satın alma siparişi ${prev.docNo} · ${supplier.name} · ${tl(poTotal(lines))}`, customerId: supplier.id });
      return prevId;
    }
    const o = await db.$transaction(async (tx) => {
      const docNo = await takeDocNo(tx, "ALIS_SIPARIS", { taken: async (no) => !!(await tx.purchaseOrder.findFirst({ where: { docNo: no }, select: { id: true } })) });
      if (!docNo) throw new UserError("Satın alma siparişi numara sayacı yok (Ayarlar > Belge numaraları)");
      return tx.purchaseOrder.create({ data: { ...data, docNo, createdById: me.id, lines: { create: lines } } });
    });
    await audit(me, "CREATE", "PurchaseOrder", { entityId: o.id, label: `Satın alma siparişi ${o.docNo} · ${supplier.name} · ${tl(poTotal(lines))}`, customerId: supplier.id });
    return o.id;
  });
  return done("Sipariş kaydedildi", `/satin-alma/${id}`);
}

/** Hiç mal gelmediyse iptal; bir kısmı geldiyse kalan kapatılır (sipariş Tamamlandı olur). */
export async function closePurchaseOrder(fd: FormData) {
  const me = await requirePerm("purchase.manage");
  const msg = await attempt(async () => {
    const o = await db.purchaseOrder.findUnique({ where: { id: str(fd, "id") }, include: { lines: true, supplier: { select: { name: true } } } });
    if (!o) throw new UserError("Sipariş bulunamadı");
    if (o.status === "IPTAL" || o.status === "TAMAM") throw new UserError("Sipariş zaten kapalı");
    const reason = optStr(fd, "reason");
    const got = o.lines.some((l) => n(l.receivedQty) > 0);
    const status = got ? "TAMAM" : "IPTAL";
    await db.purchaseOrder.update({ where: { id: o.id }, data: { status, cancelReason: reason } });
    await audit(me, "UPDATE", "PurchaseOrder", { entityId: o.id, label: `Satın alma siparişi ${o.docNo} · ${o.supplier.name}`, customerId: o.supplierId, changes: [{ field: "status", label: "Durum", before: PO_STATUS[o.status], after: `${PO_STATUS[status]}${reason ? ` (${reason})` : ""}` }] });
    return got ? "Kalan miktarlar kapatıldı; sipariş tamamlandı" : "Sipariş iptal edildi";
  });
  return done(msg);
}

export async function deletePurchaseOrder(fd: FormData) {
  const me = await requirePerm("purchase.manage");
  await attempt(async () => {
    const o = await db.purchaseOrder.findUnique({ where: { id: str(fd, "id") }, include: { lines: true, supplier: { select: { name: true } } } });
    if (!o) throw new UserError("Sipariş bulunamadı");
    if (o.lines.some((l) => n(l.receivedQty) > 0)) throw new UserError("Malı gelmiş sipariş silinmez; kalanı kapatın");
    const used = await db.invoiceLine.findFirst({ where: { source: { in: o.lines.map((l) => `PO:${l.id}`) } }, select: { id: true } });
    if (used) throw new UserError("Bu siparişten alış faturası taslağı var; önce taslağı silin");
    await db.purchaseOrder.delete({ where: { id: o.id } });
    await audit(me, "DELETE", "PurchaseOrder", { entityId: o.id, label: `Satın alma siparişi ${o.docNo} · ${o.supplier.name}`, customerId: o.supplierId });
  });
  return done("Sipariş silindi", "/satin-alma");
}
