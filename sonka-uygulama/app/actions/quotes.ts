"use server";
import { withYearFloor } from "@/lib/numbering";
import { Prisma, type QuoteStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { assertQtys } from "@/lib/units";
import { requirePerm } from "@/lib/auth";
import { fail, done, attempt } from "@/lib/action";
import { str, optStr, num, parseDate, normPhone } from "@/lib/format";
import { audit } from "@/lib/audit";
import { quoteCalc, VAT_RATES, QUOTE_STATUS, type QLine } from "@/lib/quoteCalc";

const STATUSES = Object.keys(QUOTE_STATUS) as QuoteStatus[];

function parseLines(raw: string): QLine[] | string {
  let arr: unknown;
  try { arr = JSON.parse(raw || "[]"); } catch { return "Satırlar okunamadı"; }
  if (!Array.isArray(arr)) return "Satırlar okunamadı";
  const out: QLine[] = [];
  for (const x of arr as Record<string, unknown>[]) {
    const name = String(x.name ?? "").trim();
    if (!name) return "Her satırın ürün / hizmet adı olmalı";
    const quantity = Number(x.quantity), unitPrice = Number(x.unitPrice), vatRate = Number(x.vatRate), discountPct = Number(x.discountPct || 0);
    if (!(quantity > 0)) return `"${name}" için adet sıfırdan büyük olmalı`;
    if (!(unitPrice >= 0)) return `"${name}" için birim fiyat geçersiz`;
    if (!VAT_RATES.includes(vatRate)) return `"${name}" için KDV oranı geçersiz`;
    if (!(discountPct >= 0 && discountPct <= 100)) return `"${name}" için indirim 0 ile 100 arasında olmalı`;
    out.push({ productId: typeof x.productId === "string" && x.productId ? x.productId : null, name: name.slice(0, 200), description: String(x.description ?? "").trim().slice(0, 500) || null, quantity, unit: String(x.unit ?? "").trim().slice(0, 30) || null, unitPrice, vatRate, discountPct });
  }
  return out;
}

async function nextQuoteNo(): Promise<number> {
  const y = Number(new Intl.DateTimeFormat("en", { timeZone: "Europe/Istanbul", year: "numeric" }).format(new Date()));
  const last = await db.quote.findFirst({ where: { quoteNo: { gte: y * 10000, lt: (y + 1) * 10000 } }, orderBy: { quoteNo: "desc" }, select: { quoteNo: true } });
  return withYearFloor(db, "quoteNo", last ? last.quoteNo + 1 : y * 10000 + 1, y);
}

export async function saveQuote(fd: FormData) {
  const me = await requirePerm("quotes.manage");
  const id = optStr(fd, "id");
  const lines = parseLines(str(fd, "lines"));
  if (typeof lines === "string") return fail(lines);
  if (!lines.length) return fail("En az bir ürün veya hizmet satırı ekleyin");
  await attempt(() => assertQtys(db, lines));
  const customerId = optStr(fd, "customerId");
  let manual: Record<string, string> | null = null;
  if (customerId) {
    if (!(await db.customer.findFirst({ where: { id: customerId, deletedAt: null } }))) return fail("Müşteri bulunamadı");
  } else {
    const name = str(fd, "mName");
    if (!name) return fail("Kayıtlı müşteri seçin ya da müşteri / firma adını yazın");
    manual = { name, phone: normPhone(str(fd, "mPhone")) ?? str(fd, "mPhone"), address: str(fd, "mAddress"), tax: str(fd, "mTax") };
  }
  const status = (STATUSES.includes(str(fd, "status") as QuoteStatus) ? str(fd, "status") : "DRAFT") as QuoteStatus;
  const incl = str(fd, "vatMode") !== "EXCL";
  const generalDiscount = Math.max(0, num(fd, "generalDiscount") || 0);
  const calc = quoteCalc(lines, incl, generalDiscount);
  if (calc.total < 0) return fail("Genel indirim, toplamdan büyük olamaz");
  const data = {
    customerId: customerId ?? null, manualCustomer: manual ?? undefined, subject: optStr(fd, "subject"), validUntil: parseDate(str(fd, "validUntil")) ?? null,
    pricesIncludeVat: incl, generalDiscount, notes: optStr(fd, "notes"), status,
  };
  const lineRows = lines.map((l, i) => ({ sort: i, productId: l.productId, name: l.name, description: l.description, quantity: l.quantity, unit: l.unit, unitPrice: l.unitPrice, vatRate: l.vatRate, discountPct: l.discountPct }));
  let qid = id;
  if (id) {
    const old = await db.quote.findUnique({ where: { id } });
    if (!old) return fail("Teklif bulunamadı");
    await db.$transaction([
      db.quoteLine.deleteMany({ where: { quoteId: id } }),
      db.quote.update({ where: { id }, data: { ...data, manualCustomer: manual ?? (customerId ? Prisma.DbNull : undefined), lines: { create: lineRows } } }),
    ]);
    await audit(me, "UPDATE", "Quote", { entityId: id, label: `Teklif #${old.quoteNo}`, customerId });
  } else {
    let created = null;
    for (let i = 0; i < 3 && !created; i++) {
      try { created = await db.quote.create({ data: { ...data, quoteNo: await nextQuoteNo(), createdById: me.id, lines: { create: lineRows } } }); }
      catch (e) { if ((e as { code?: string }).code !== "P2002") throw e; }
    }
    if (!created) return fail("Teklif numarası alınamadı, tekrar deneyin");
    qid = created.id;
    await audit(me, "CREATE", "Quote", { entityId: created.id, label: `Teklif #${created.quoteNo}`, customerId });
  }
  return done(id ? "Teklif kaydedildi" : "Teklif oluşturuldu", `/teklifler/${qid}`);
}

export async function setQuoteStatus(fd: FormData) {
  const me = await requirePerm("quotes.manage");
  const q = await db.quote.findUnique({ where: { id: str(fd, "id") } });
  const status = str(fd, "status") as QuoteStatus;
  if (!q || !STATUSES.includes(status)) return fail("Teklif bulunamadı");
  if (q.status === status) return done();
  await db.quote.update({ where: { id: q.id }, data: { status } });
  await audit(me, "UPDATE", "Quote", { entityId: q.id, label: `Teklif #${q.quoteNo}`, customerId: q.customerId, changes: [{ field: "status", label: "Durum", before: QUOTE_STATUS[q.status], after: QUOTE_STATUS[status] }] });
  return done(`Durum: ${QUOTE_STATUS[status]}`);
}

export async function deleteQuote(fd: FormData) {
  const me = await requirePerm("quotes.delete");
  const q = await db.quote.findUnique({ where: { id: str(fd, "id") } });
  if (!q) return fail("Teklif bulunamadı");
  await db.quote.delete({ where: { id: q.id } });
  await audit(me, "DELETE", "Quote", { entityId: q.id, label: `Teklif #${q.quoteNo}`, customerId: q.customerId });
  return done("Teklif silindi", "/teklifler");
}

/** E-posta: bu kopyada dış servise bağlanmıyor; SMTP kurulu olsa da gönderim yapılmaz. */
export async function mailQuote(fd: FormData) {
  await requirePerm("quotes.manage");
  const smtp = await db.integrationSetting.findFirst({ where: { key: "SMTP", enabled: true } });
  void fd;
  if (!smtp) return fail("E-posta gönderimi henüz kurulmadı");
  return fail("Bu kopyada e-posta gönderimi henüz bağlı değil; PDF'i indirip kendiniz gönderebilirsiniz");
}
