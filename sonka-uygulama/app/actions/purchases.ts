"use server";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { assertQtys } from "@/lib/units";
import { requirePerm } from "@/lib/auth";
import { fail, done, attempt, UserError } from "@/lib/action";
import { str, optStr, parseDate } from "@/lib/format";
import { audit } from "@/lib/audit";
import { VAT_RATES } from "@/lib/quoteCalc";
import { invTotals, buyerOf } from "@/lib/invoice";
import { writeInvoiceLines } from "@/lib/invoice-lines";
import { PURCHASE_TYPES, PURCHASE_STOCK, isPurchaseType, postPurchaseCore, cancelPurchaseCore, duplicateSupplierNo, type PLine } from "@/lib/purchase";

/** Çekirdekteki düz hataları kullanıcıya gösterilecek hataya çevirir. */
async function core<T>(fn: () => Promise<T>): Promise<T> {
  try { return await fn(); } catch (e) { if (e instanceof UserError || !(e instanceof Error) || e.constructor !== Error) throw e; throw new UserError(e.message); }
}

function readLines(fd: FormData, masraf: boolean): PLine[] {
  let raw: unknown;
  try { raw = JSON.parse(str(fd, "lines") || "[]"); } catch { throw new UserError("Satırlar okunamadı"); }
  const lines = (Array.isArray(raw) ? raw : []).map((l: Record<string, unknown>) => ({
    productId: masraf ? null : (typeof l.productId === "string" && l.productId) || null,
    name: String(l.name ?? "").trim(), quantity: Number(l.quantity), unitPrice: Number(l.unitPrice), vatRate: Number(l.vatRate), discountPct: Number(l.discountPct) || 0,
  })).filter((l) => l.name || l.unitPrice);
  if (!lines.length) throw new UserError("En az bir satır ekleyin");
  for (const l of lines) {
    if (!l.name) throw new UserError("Her satırda mal / hizmet adı olmalı");
    if (!(l.quantity > 0)) throw new UserError(`${l.name}: miktar sıfırdan büyük olmalı`);
    if (!(l.unitPrice >= 0)) throw new UserError(`${l.name}: birim fiyat eksi olamaz`);
    if (!VAT_RATES.includes(l.vatRate)) throw new UserError(`${l.name}: KDV oranı ${VAT_RATES.join(", ")} olabilir`);
    if (l.discountPct < 0 || l.discountPct > 100) throw new UserError(`${l.name}: indirim yüzde 0 ile 100 arasında olmalı`);
  }
  return lines;
}

/** Alış / alış iade / masraf faturası taslağı. Stok ve cariye "İşle" ile yazılır. */
export async function savePurchase(fd: FormData) {
  const me = await requirePerm("purchase.manage");
  const id = await attempt(async () => {
    const docType = str(fd, "docType");
    if (!isPurchaseType(docType)) throw new UserError("Belge türünü seçin");
    const lines = readLines(fd, docType === "MASRAF");
    await assertQtys(db, lines);
    const customerId = str(fd, "customerId");
    const c = customerId ? await db.customer.findFirst({ where: { id: customerId, deletedAt: null }, include: { addresses: { where: { isPrimary: true }, take: 1 } } }) : null;
    if (!c) throw new UserError("Cari seçin");
    const issuedAt = parseDate(str(fd, "issuedAt"));
    if (!issuedAt) throw new UserError("Belge tarihini seçin");
    if (issuedAt.getTime() > Date.now() + 86400000) throw new UserError("Belge tarihi ileri bir gün olamaz");
    const supplierInvoiceNo = optStr(fd, "supplierInvoiceNo");
    const prevId = optStr(fd, "id");
    if (supplierInvoiceNo) {
      const dup = await duplicateSupplierNo(db, c.id, supplierInvoiceNo, prevId);
      if (dup) throw new UserError(`${c.name} için ${supplierInvoiceNo} numaralı fatura zaten girilmiş (${dup.docNo ?? "taslak"})`);
    }
    const warehouseId = PURCHASE_STOCK[docType] && lines.some((l) => l.productId) ? optStr(fd, "warehouseId") : null;
    if (PURCHASE_STOCK[docType] && lines.some((l) => l.productId) && !warehouseId) throw new UserError("Stoklu ürün için depo seçin");
    const t = invTotals(lines);
    const b = buyerOf(c);
    const data = {
      direction: "GELEN", docType, type: docType === "ALIS_IADE" ? ("IADE" as const) : ("SATIS" as const), customerId: c.id,
      buyerName: b.buyerName, buyerTaxNo: b.buyerTaxNo || null, buyerTaxOffice: b.buyerTaxOffice || null, buyerAddress: b.buyerAddress || null,
      supplierInvoiceNo, issuedAt, dueDate: parseDate(str(fd, "dueDate")), note: optStr(fd, "note"), warehouseId,
      lines: lines as unknown as Prisma.InputJsonValue, totals: { subtotal: t.subtotal, vat: t.vat, total: t.total },
    };
    if (prevId) {
      const prev = await db.invoice.findUnique({ where: { id: prevId } });
      if (!prev || prev.status !== "DRAFT" || !prev.docType) throw new UserError("Yalnız taslak alış belgesi değiştirilebilir");
      await db.$transaction(async (tx) => { await tx.invoice.update({ where: { id: prevId }, data }); await writeInvoiceLines(tx, prevId, lines); });
      return prevId;
    }
    const inv = await db.$transaction(async (tx) => {
      const f = await tx.invoice.create({ data: { ...data, status: "DRAFT", createdById: me.id } });
      await writeInvoiceLines(tx, f.id, lines);
      return f;
    });
    await audit(me, "CREATE", "Invoice", { entityId: inv.id, label: `${PURCHASE_TYPES[docType]} taslağı · ${c.name}`, customerId: c.id });
    return inv.id;
  });
  return done("Taslak kaydedildi", `/fatura/alis/${id}`);
}

export async function postPurchase(fd: FormData) {
  const me = await requirePerm("purchase.manage");
  const id = str(fd, "id");
  if (str(fd, "ack") !== "on") return fail("Önce 'Tutarları ve depoyu kontrol ettim' kutusunu işaretleyin");
  const no = await attempt(async () => {
    const inv = await db.invoice.findUnique({ where: { id }, select: { docType: true, customerId: true, buyerName: true, supplierInvoiceNo: true } });
    if (!inv || !isPurchaseType(inv.docType)) throw new UserError("Alış belgesi bulunamadı");
    if (inv.customerId && inv.supplierInvoiceNo) {
      const dup = await duplicateSupplierNo(db, inv.customerId, inv.supplierInvoiceNo, id);
      if (dup) throw new UserError(`${inv.buyerName ?? "Bu cari"} için ${inv.supplierInvoiceNo} numaralı fatura zaten girilmiş (${dup.docNo ?? "taslak"})`);
    }
    const docNo = await core(() => db.$transaction((tx) => postPurchaseCore(tx, id, { userId: me.id, updatePrice: str(fd, "updatePrice") === "on" })));
    await audit(me, "UPDATE", "Invoice", { entityId: id, label: `${PURCHASE_TYPES[inv.docType]} işlendi · ${docNo}`, customerId: inv.customerId });
    return docNo;
  });
  return done(`Belge işlendi: ${no}`, `/fatura/alis/${id}`);
}

export async function cancelPurchase(fd: FormData) {
  const me = await requirePerm("purchase.manage");
  const id = str(fd, "id");
  if (str(fd, "ack") !== "on") return fail("Önce onay kutusunu işaretleyin");
  await attempt(async () => {
    const inv = await db.invoice.findUnique({ where: { id }, select: { docType: true, docNo: true, customerId: true } });
    if (!inv || !isPurchaseType(inv.docType)) throw new UserError("Alış belgesi bulunamadı");
    await core(() => db.$transaction((tx) => cancelPurchaseCore(tx, id, { userId: me.id })));
    await audit(me, "UPDATE", "Invoice", { entityId: id, label: `${PURCHASE_TYPES[inv.docType]} iptal · ${inv.docNo ?? ""}`, customerId: inv.customerId });
  });
  return done("Belge iptal edildi", `/fatura/alis/${id}`);
}

export async function deletePurchaseDraft(fd: FormData) {
  const me = await requirePerm("purchase.manage");
  await attempt(async () => {
    const inv = await db.invoice.findUnique({ where: { id: str(fd, "id") } });
    if (!inv || inv.status !== "DRAFT" || !isPurchaseType(inv.docType)) throw new UserError("Yalnız taslak silinir");
    await db.invoice.delete({ where: { id: inv.id } });
    await audit(me, "DELETE", "Invoice", { entityId: inv.id, label: `${PURCHASE_TYPES[inv.docType]} taslağı · ${inv.buyerName ?? ""}`, customerId: inv.customerId });
  });
  return done("Taslak silindi", "/fatura/alis");
}
