"use server";
import { randomUUID } from "node:crypto";
import type { InvoiceFlag, InvoiceType, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requirePerm } from "@/lib/auth";
import { fail, done, attempt, UserError } from "@/lib/action";
import { str, optStr } from "@/lib/format";
import { audit } from "@/lib/audit";
import { woEvent } from "@/lib/ledger";
import { EVENT } from "@/lib/wo";
import { VAT_RATES } from "@/lib/quoteCalc";
import { INVOICE_TYPE, asLines, invTotals, turkcell, type ILine } from "@/lib/invoice";

type Tx = Prisma.TransactionClient;

function readLines(fd: FormData): ILine[] {
  let raw: unknown;
  try { raw = JSON.parse(str(fd, "lines") || "[]"); } catch { throw new UserError("Satırlar okunamadı"); }
  const lines = asLines(raw).map((l) => ({ productId: l.productId || null, name: String(l.name ?? "").trim(), quantity: Number(l.quantity), unitPrice: Number(l.unitPrice), vatRate: Number(l.vatRate), discountPct: Number(l.discountPct) || 0, source: l.source ?? null }));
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

/** Bağlı kayıtlar: iş emirleri workOrderIds'te, satışlar satır kaynağında (SALE:<id>). */
const saleIdsOf = (lines: ILine[]) => [...new Set(lines.map((l) => l.source).filter((s): s is string => !!s && s.startsWith("SALE:")).map((s) => s.slice(5)))];

export async function saveInvoiceDraft(fd: FormData) {
  const me = await requirePerm("invoice.draft", "invoice.issue");
  const id = await attempt(async () => {
    const lines = readLines(fd);
    const buyerName = str(fd, "buyerName"), buyerTaxNo = str(fd, "buyerTaxNo").replace(/\D/g, ""), buyerAddress = str(fd, "buyerAddress");
    if (!buyerName) throw new UserError("Alıcı adını / unvanını girin");
    if (buyerTaxNo && buyerTaxNo.length !== 10 && buyerTaxNo.length !== 11) throw new UserError("Vergi no 10, TC kimlik no 11 hane olmalı");
    if (!buyerAddress) throw new UserError("Alıcı adresini girin");
    const type = str(fd, "type") as InvoiceType;
    if (!INVOICE_TYPE[type]) throw new UserError("Fatura tipini seçin");
    const customerId = optStr(fd, "customerId");
    if (customerId && !(await db.customer.findFirst({ where: { id: customerId, deletedAt: null }, select: { id: true } }))) throw new UserError("Müşteri bulunamadı");
    const workOrderIds = str(fd, "workOrderIds").split(",").map((s) => s.trim()).filter(Boolean);
    const sales = saleIdsOf(lines);
    const t = invTotals(lines);
    const data = {
      direction: "GIDEN", type, customerId, buyerName, buyerTaxNo: buyerTaxNo || null, buyerTaxOffice: optStr(fd, "buyerTaxOffice"), buyerAddress,
      warehouseId: optStr(fd, "warehouseId"), workOrderIds, saleId: sales[0] ?? null,
      lines: lines as unknown as Prisma.InputJsonValue, totals: { subtotal: t.subtotal, vat: t.vat, total: t.total },
    };
    const prevId = optStr(fd, "id");
    if (prevId) {
      const prev = await db.invoice.findUnique({ where: { id: prevId } });
      if (!prev || prev.status !== "DRAFT") throw new UserError("Yalnız taslak fatura değiştirilebilir");
      await db.invoice.update({ where: { id: prevId }, data });
      return prevId;
    }
    const inv = await db.invoice.create({ data: { ...data, status: "DRAFT", createdById: me.id } });
    await audit(me, "CREATE", "Invoice", { entityId: inv.id, label: `Taslak fatura · ${buyerName}`, customerId });
    return inv.id;
  });
  return done("Taslak kaydedildi", `/fatura/${id}`);
}

export async function deleteInvoiceDraft(fd: FormData) {
  const me = await requirePerm("invoice.draft", "invoice.issue");
  await attempt(async () => {
    const inv = await db.invoice.findUnique({ where: { id: str(fd, "id") } });
    if (!inv || inv.status !== "DRAFT") throw new UserError("Yalnız taslak silinir");
    await db.invoice.delete({ where: { id: inv.id } });
    await audit(me, "DELETE", "Invoice", { entityId: inv.id, label: `Taslak fatura · ${inv.buyerName ?? ""}`, customerId: inv.customerId });
  });
  return done("Taslak silindi", "/fatura/taslaklar");
}

async function flagSources(tx: Tx, inv: { workOrderIds: string[]; lines: Prisma.JsonValue }, flag: InvoiceFlag, no: string | null, userId: string, label: string) {
  for (const w of inv.workOrderIds) {
    await tx.workOrder.update({ where: { id: w }, data: { invoiceStatus: flag, externalInvoiceNo: no } });
    await woEvent(tx, w, userId, EVENT.INVOICE, label);
  }
  const sales = saleIdsOf(asLines(inv.lines));
  if (sales.length) await tx.sale.updateMany({ where: { id: { in: sales } }, data: { invoiceStatus: flag, externalInvoiceNo: no } });
}

/** Faturayı kes: önce taslak, sonra "Alıcı bilgilerini ve tutarları kontrol ettim".
 *  Kopyada Turkcell'e gerçek istek yok: test ortamında kesim taklit edilir (resmi değil, stoktan düşmez); canlı ortam bağlı değil. */
export async function issueInvoice(fd: FormData) {
  const me = await requirePerm("invoice.issue");
  const id = str(fd, "id");
  if (str(fd, "ack") !== "on") return fail("Önce 'Alıcı bilgilerini ve tutarları kontrol ettim' kutusunu işaretleyin");
  const no = await attempt(async () => {
    const inv = await db.invoice.findUnique({ where: { id } });
    if (!inv || inv.status !== "DRAFT") throw new UserError("Yalnız taslak fatura kesilir");
    const tc = await turkcell();
    if (!tc.active) throw new UserError("Turkcell e-Fatura bağlantısı pasif; fatura kesilemez.");
    if (tc.env === "LIVE") throw new UserError("Canlı ortamda resmi fatura kesimi bu kopyada bağlı değil; Turkcell ayarında Test ortamını seçin.");
    const gib = inv.buyerTaxNo ? await db.gibTaxpayer.findUnique({ where: { vkn: inv.buyerTaxNo } }) : null;
    const kind = gib ? "EFATURA" : "EARSIV";
    const year = new Date().getFullYear();
    const count = await db.invoice.count({ where: { environment: "TEST", invoiceNo: { startsWith: `TST${year}` } } });
    const invoiceNo = `TST${year}${String(count + 1).padStart(9, "0")}`;
    await db.$transaction(async (tx) => {
      let customerId = inv.customerId;
      if (!customerId) {
        const tax = inv.buyerTaxNo ?? "";
        const c = await tx.customer.create({ data: { name: inv.buyerName ?? "Alıcı", isCompany: tax.length === 10, taxNumber: tax.length === 10 ? tax : null, nationalId: tax.length === 11 ? tax : null, taxOffice: inv.buyerTaxOffice } });
        customerId = c.id;
      }
      await tx.invoice.update({ where: { id: inv.id }, data: { status: "SENT", kind, invoiceNo, uuid: randomUUID(), environment: "TEST", issuedAt: new Date(), customerId } });
      await flagSources(tx, inv, "ISSUED", invoiceNo, me.id, `Faturalandı · ${invoiceNo} (test)`);
    });
    await audit(me, "UPDATE", "Invoice", { entityId: inv.id, label: `Fatura kesildi (test) · ${invoiceNo}`, customerId: inv.customerId });
    return invoiceNo;
  });
  return done(`Fatura kesildi: ${no} (test, resmi değil)`, `/fatura/${id}`);
}

/** e-Arşiv iptal / e-Fatura "İptal olarak işaretle" / hatalıyı "Kapat". Bağlı işler yeniden "Faturalanacak" olur. */
export async function cancelInvoice(fd: FormData) {
  const me = await requirePerm("invoice.issue");
  if (str(fd, "ack") !== "on") return fail("Önce onay kutusunu işaretleyin");
  await attempt(async () => {
    const inv = await db.invoice.findUnique({ where: { id: str(fd, "id") } });
    if (!inv || !["SENT", "ERROR"].includes(inv.status)) throw new UserError("Bu fatura iptal edilemez");
    if (inv.environment === "LIVE" && inv.status === "SENT" && inv.kind === "EARSIV") throw new UserError("Canlı e-Arşiv iptali bu kopyada Turkcell'e bağlı değil");
    await db.$transaction(async (tx) => {
      await tx.invoice.update({ where: { id: inv.id }, data: { status: "CANCELLED", cancelledAt: new Date() } });
      if (inv.status === "SENT") await flagSources(tx, inv, "PENDING", null, me.id, `Fatura ${inv.invoiceNo} iptal edildi; yeniden faturalanacak`);
    });
    await audit(me, "UPDATE", "Invoice", { entityId: inv.id, label: `Fatura iptal · ${inv.invoiceNo ?? ""}`, customerId: inv.customerId });
  });
  return done("Fatura iptal edildi");
}

/** Mağaza satışında "Fatura kesilecek" / elle fatura no / faturalanmayacak. */
export async function setSaleInvoiceFlag(fd: FormData) {
  const me = await requirePerm("invoice.mark", "invoice.manual", "invoice.issue");
  const flag = str(fd, "flag") as InvoiceFlag;
  if (!["NONE", "PENDING", "ISSUED"].includes(flag)) return fail("Geçersiz fatura durumu");
  const no = flag === "ISSUED" ? optStr(fd, "externalInvoiceNo") : null;
  if (flag === "ISSUED" && !no) return fail("Fatura numarasını yazın");
  await attempt(async () => {
    const s = await db.sale.findUnique({ where: { id: str(fd, "id") } });
    if (!s) throw new UserError("Satış bulunamadı");
    await db.sale.update({ where: { id: s.id }, data: { invoiceStatus: flag, externalInvoiceNo: no } });
    await audit(me, "UPDATE", "Sale", { entityId: s.id, label: `Satış #${s.saleNo} · ${{ NONE: "faturalanmayacak", PENDING: "fatura kesilecek", ISSUED: `faturalandı ${no}` }[flag as "NONE"]}`, customerId: s.customerId });
  });
  return done("Fatura durumu kaydedildi");
}
