"use server";
import { withYearFloor } from "@/lib/numbering";
import { Prisma, type QuoteStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { assertQtys } from "@/lib/units";
import { requirePerm } from "@/lib/auth";
import { fail, done, attempt, UserError } from "@/lib/action";
import { str, optStr, num, parseDate, normPhone } from "@/lib/format";
import { audit } from "@/lib/audit";
import { quoteCalc, QUOTE_STATUS, parsePct, pctAmount } from "@/lib/quoteCalc";
import { parseDocLines, readDocCurrency, optText } from "@/lib/docLines";
import { taxDefs } from "@/lib/taxCodes";
import { logSend } from "@/lib/docSend";
import { sendMail, mailReady } from "@/lib/mail";
import { EMAIL_RE } from "@/lib/mailCore";
import { quotePdf } from "@/lib/pdfDocs";
import { companyInfo } from "@/lib/quoteData";
import { checkProject } from "@/lib/project";

const STATUSES = Object.keys(QUOTE_STATUS) as QuoteStatus[];
const qLabel = (q: { quoteNo: number; revisionNo: number }) => `Teklif #${q.quoteNo}${q.revisionNo ? ` R${q.revisionNo}` : ""}`;

async function nextQuoteNo(): Promise<number> {
  const y = Number(new Intl.DateTimeFormat("en", { timeZone: "Europe/Istanbul", year: "numeric" }).format(new Date()));
  const last = await db.quote.findFirst({ where: { quoteNo: { gte: y * 10000, lt: (y + 1) * 10000 } }, orderBy: { quoteNo: "desc" }, select: { quoteNo: true } });
  return withYearFloor(db, "quoteNo", last ? last.quoteNo + 1 : y * 10000 + 1, y);
}

/** Formdan teklif alanları (yeni teklif, düzenleme ve şablon için ortak). */
async function readQuoteForm(fd: FormData) {
  const lines = parseDocLines(str(fd, "lines"), (await taxDefs()).vatRates);
  if (typeof lines === "string") throw new UserError(lines);
  if (!lines.length) throw new UserError("En az bir ürün veya hizmet satırı ekleyin");
  await assertQtys(db, lines);
  const cur = readDocCurrency(fd);
  const incl = str(fd, "vatMode") !== "EXCL";
  // [MÜŞTERİ 2026-12-29] "Teklifte de yüzde": genel iskonto % girilir, düşen tutar toplamdan (KDV dahil) hesaplanır.
  // Yüzde boş gelirse eski teklif: kayıtlı tutar olduğu gibi kalır (açılıp kaydedilince toplamı değişmez).
  const pctRaw = str(fd, "generalDiscountPct");
  let generalDiscount: number, generalDiscountPct: number | null = null;
  if (pctRaw !== "") {
    const pr = parsePct(pctRaw);
    if (pr.err) throw new UserError(`Genel iskonto: ${pr.err}`);
    const base = quoteCalc(lines, incl, 0);
    generalDiscountPct = pr.pct ?? 0;
    generalDiscount = pctAmount(base.subtotal + base.vat, generalDiscountPct);
  } else generalDiscount = Math.max(0, num(fd, "generalDiscount") || 0);
  const calc = quoteCalc(lines, incl, generalDiscount);
  if (calc.total < 0) throw new UserError("Genel iskonto, toplamdan büyük olamaz");
  const lineRows = lines.map((l, i) => ({ sort: i, productId: l.productId, name: l.name, description: l.description, quantity: l.quantity, unit: l.unit, unitPrice: l.unitPrice, vatRate: l.vatRate, discountPct: l.discountPct }));
  return {
    lines, lineRows, incl, generalDiscount, generalDiscountPct, ...cur,
    terms: { paymentTerms: optText(fd, "paymentTerms"), deliveryTerms: optText(fd, "deliveryTerms"), warrantyTerms: optText(fd, "warrantyTerms"), notes: optText(fd, "notes", 4000) },
  };
}

export async function saveQuote(fd: FormData) {
  const me = await requirePerm("quotes.manage");
  const id = optStr(fd, "id");
  const qid = await attempt(async () => {
    const f = await readQuoteForm(fd);
    const customerId = optStr(fd, "customerId");
    let manual: Record<string, string> | null = null;
    if (customerId) {
      if (!(await db.customer.findFirst({ where: { id: customerId, deletedAt: null } }))) throw new UserError("Müşteri bulunamadı");
    } else {
      const name = str(fd, "mName");
      if (!name) throw new UserError("Kayıtlı müşteri seçin ya da müşteri / firma adını yazın");
      manual = { name, phone: normPhone(str(fd, "mPhone")) ?? str(fd, "mPhone"), address: str(fd, "mAddress"), tax: str(fd, "mTax") };
    }
    const status = (STATUSES.includes(str(fd, "status") as QuoteStatus) ? str(fd, "status") : "DRAFT") as QuoteStatus;
    const projectId = await checkProject(customerId ? optStr(fd, "projectId") : null, customerId ?? null);
    const data = {
      projectId, customerId: customerId ?? null, manualCustomer: manual ?? undefined, subject: optStr(fd, "subject"), validUntil: parseDate(str(fd, "validUntil")) ?? null,
      pricesIncludeVat: f.incl, generalDiscount: f.generalDiscount, generalDiscountPct: f.generalDiscountPct, status, currency: f.currency, fxRate: f.fxRate, showImages: str(fd, "showImages") === "on", ...f.terms,
    };
    if (id) {
      const old = await db.quote.findUnique({ where: { id } });
      if (!old) throw new UserError("Teklif bulunamadı");
      if (old.supersededAt) throw new UserError("Bu teklifin yeni revizyonu var; eski revizyon değiştirilemez");
      await db.$transaction([
        db.quoteLine.deleteMany({ where: { quoteId: id } }),
        db.quote.update({ where: { id }, data: { ...data, manualCustomer: manual ?? (customerId ? Prisma.DbNull : undefined), lines: { create: f.lineRows },
          approvedAt: status === "ACCEPTED" ? old.approvedAt ?? new Date() : null, rejectReason: status === "REJECTED" ? old.rejectReason : null } }),
      ]);
      await audit(me, "UPDATE", "Quote", { entityId: id, label: qLabel(old), customerId });
      return id;
    }
    let created = null;
    for (let i = 0; i < 3 && !created; i++) {
      try { created = await db.quote.create({ data: { ...data, quoteNo: await nextQuoteNo(), createdById: me.id, approvedAt: status === "ACCEPTED" ? new Date() : null, lines: { create: f.lineRows } } }); }
      catch (e) { if ((e as { code?: string }).code !== "P2002") throw e; }
    }
    if (!created) throw new UserError("Teklif numarası alınamadı, tekrar deneyin");
    await audit(me, "CREATE", "Quote", { entityId: created.id, label: qLabel(created), customerId });
    return created.id;
  });
  return done(id ? "Teklif kaydedildi" : "Teklif oluşturuldu", `/teklifler/${qid}`);
}

/** Onay / ret kaydı (Wolvox ONAY_TARIHI). Ret için neden yazılır. */
export async function setQuoteStatus(fd: FormData) {
  const me = await requirePerm("quotes.manage");
  const q = await db.quote.findUnique({ where: { id: str(fd, "id") } });
  const status = str(fd, "status") as QuoteStatus;
  if (!q || !STATUSES.includes(status)) return fail("Teklif bulunamadı");
  if (q.supersededAt) return fail("Eski revizyonun durumu değiştirilemez; son revizyonu açın");
  const reason = optText(fd, "reason", 500);
  if (status === "REJECTED" && !reason) return fail("Ret nedenini yazın");
  if (q.status === status && status !== "REJECTED") return done();
  await db.quote.update({ where: { id: q.id }, data: { status, approvedAt: status === "ACCEPTED" ? new Date() : null, rejectReason: status === "REJECTED" ? reason : null } });
  await audit(me, "UPDATE", "Quote", { entityId: q.id, label: qLabel(q), customerId: q.customerId, changes: [{ field: "status", label: "Durum", before: QUOTE_STATUS[q.status], after: QUOTE_STATUS[status] + (reason ? ` (${reason})` : "") }] });
  return done(`Durum: ${QUOTE_STATUS[status]}`);
}

/** Revizyon (8b.8): eski hali salt okunur kalır, kopyası aynı numara ve bir sonraki revizyon no ile taslak açılır. */
export async function reviseQuote(fd: FormData) {
  const me = await requirePerm("quotes.manage");
  const nid = await attempt(async () => {
    const q = await db.quote.findUnique({ where: { id: str(fd, "id") }, include: { lines: { orderBy: { sort: "asc" } } } });
    if (!q) throw new UserError("Teklif bulunamadı");
    if (q.supersededAt) throw new UserError("Bu revizyonun yenisi zaten var");
    const max = await db.quote.aggregate({ where: { quoteNo: q.quoteNo }, _max: { revisionNo: true } });
    const { id: _id, createdAt: _c, updatedAt: _u, lines, revisionNo: _r, approvedAt: _a, rejectReason: _rr, sentAt: _s, supersededAt: _ss, status: _st, manualCustomer, fxRate, ...rest } = q;
    const n = await db.$transaction(async (tx) => {
      const created = await tx.quote.create({ data: {
        ...rest, manualCustomer: manualCustomer ?? undefined, fxRate, status: "DRAFT", revisionNo: (max._max.revisionNo ?? 0) + 1, rootQuoteId: q.rootQuoteId ?? q.id, createdById: me.id,
        lines: { create: lines.map(({ id: _i, quoteId: _q, ...l }) => l) },
      } });
      await tx.quote.update({ where: { id: q.id }, data: { supersededAt: new Date() } });
      return created;
    });
    await audit(me, "CREATE", "Quote", { entityId: n.id, label: `${qLabel(n)} (revizyon)`, customerId: q.customerId });
    return n.id;
  });
  return done("Yeni revizyon açıldı; değişiklikleri yapıp kaydedin", `/teklifler/${nid}/duzenle`);
}

export async function deleteQuote(fd: FormData) {
  const me = await requirePerm("quotes.delete");
  const q = await db.quote.findUnique({ where: { id: str(fd, "id") }, include: { _count: { select: { salesOrders: true } } } });
  if (!q) return fail("Teklif bulunamadı");
  if (q._count.salesOrders) return fail("Bu tekliften sipariş açılmış; önce siparişi silin ya da iptal edin");
  await db.$transaction(async (tx) => {
    await tx.quote.delete({ where: { id: q.id } });
    // silinen son revizyonsa bir önceki revizyon yeniden düzenlenebilir olur
    if (q.revisionNo > 0) {
      const prev = await tx.quote.findFirst({ where: { quoteNo: q.quoteNo }, orderBy: { revisionNo: "desc" } });
      if (prev && prev.revisionNo < q.revisionNo) await tx.quote.update({ where: { id: prev.id }, data: { supersededAt: null } });
    }
  });
  await audit(me, "DELETE", "Quote", { entityId: q.id, label: qLabel(q), customerId: q.customerId });
  return done("Teklif silindi", "/teklifler");
}

/** [MÜŞTERİ 8b.11] Teklifi PDF ekiyle e-postayla gönderir (Ayarlar > Entegrasyonlar > E-posta (SMTP)). Kapalıysa istek yalnız kaydedilir. */
export async function mailQuote(fd: FormData) {
  const me = await requirePerm("quotes.manage");
  const q = await db.quote.findUnique({ where: { id: str(fd, "id") } });
  if (!q) return fail("Teklif bulunamadı");
  const to = str(fd, "to").trim().toLowerCase();
  if (!EMAIL_RE.test(to) || to.length > 200) return fail("Alıcı e-posta adresi geçersiz");
  const message = optText(fd, "message", 2000);
  if (!(await mailReady())) {
    await logSend("Quote", q.id, "EPOSTA", to, "KAYIT", message, me.id);
    await audit(me, "UPDATE", "Quote", { entityId: q.id, label: `${qLabel(q)} · e-posta isteği kaydedildi (gönderilmedi)`, customerId: q.customerId });
    return fail("E-posta (SMTP) bağlantısı kapalı; istek kaydedildi ama e-posta gitmedi. Ayarlar > Entegrasyonlar > E-posta (SMTP) bölümünden açın.");
  }
  const pdf = await quotePdf(q.id);
  if (!pdf) return fail("Teklif PDF'i hazırlanamadı");
  const co = await companyInfo();
  const r = await sendMail({
    to, subject: `${co.name ? `${co.name} · ` : ""}Fiyat teklifi ${pdf.no}`,
    text: message ?? `Merhaba, ${pdf.no} numaralı teklifimiz ektedir.`,
    replyTo: me.email,
    attachments: [{ filename: `teklif-${pdf.no}.pdf`, content: pdf.buf, contentType: "application/pdf" }],
  });
  if (!r.ok) {
    await logSend("Quote", q.id, "EPOSTA", to, "HATA", r.error, me.id);
    return fail(r.error);
  }
  await logSend("Quote", q.id, "EPOSTA", to, "GONDERILDI", message, me.id);
  if (!q.supersededAt) await db.quote.update({ where: { id: q.id }, data: { sentAt: q.sentAt ?? new Date(), ...(q.status === "DRAFT" ? { status: "SENT" } : {}) } });
  await audit(me, "UPDATE", "Quote", { entityId: q.id, label: `${qLabel(q)} · e-postayla gönderildi`, customerId: q.customerId });
  return done(`Teklif ${to} adresine e-postayla gönderildi`);
}

/** WhatsApp'ta açıldı kaydı (wa.me). Taslak teklif "Gönderildi" olur. */
export async function logQuoteWhatsApp(id: string, to: string | null) {
  const me = await requirePerm("quotes.manage");
  const q = await db.quote.findUnique({ where: { id } });
  if (!q) return;
  await logSend("Quote", q.id, "WHATSAPP", to ? to.replace(/\D/g, "").slice(0, 15) : null, "GONDERILDI", "WhatsApp'ta hazır mesaj ve PDF bağlantısıyla açıldı", me.id);
  if (!q.supersededAt) await db.quote.update({ where: { id: q.id }, data: { sentAt: q.sentAt ?? new Date(), ...(q.status === "DRAFT" ? { status: "SENT" } : {}) } });
  await audit(me, "UPDATE", "Quote", { entityId: q.id, label: `${qLabel(q)} · WhatsApp'la paylaşıldı`, customerId: q.customerId });
}

/** 8a.4: Tekliften şablon. */
export async function saveQuoteTemplate(fd: FormData) {
  const me = await requirePerm("quotes.manage");
  const name = str(fd, "name").slice(0, 120);
  if (!name) return fail("Şablon adını yazın");
  const q = await db.quote.findUnique({ where: { id: str(fd, "id") }, include: { lines: { orderBy: { sort: "asc" } } } });
  if (!q) return fail("Teklif bulunamadı");
  const t = await db.quoteTemplate.create({ data: {
    name, subject: q.subject, currency: q.currency, pricesIncludeVat: q.pricesIncludeVat, notes: q.notes, paymentTerms: q.paymentTerms, deliveryTerms: q.deliveryTerms, warrantyTerms: q.warrantyTerms, createdById: me.id,
    lines: q.lines.map((l) => ({ productId: l.productId, name: l.name, description: l.description, quantity: Number(l.quantity), unit: l.unit, unitPrice: Number(l.unitPrice), vatRate: l.vatRate, discountPct: Number(l.discountPct) })),
  } });
  await audit(me, "CREATE", "QuoteTemplate", { entityId: t.id, label: `Teklif şablonu · ${name}` });
  return done(`"${name}" şablonu kaydedildi; yeni teklifte seçebilirsiniz`);
}

export async function deleteQuoteTemplate(fd: FormData) {
  const me = await requirePerm("quotes.manage");
  const t = await db.quoteTemplate.findUnique({ where: { id: str(fd, "id") } });
  if (!t) return fail("Şablon bulunamadı");
  await db.quoteTemplate.delete({ where: { id: t.id } });
  await audit(me, "DELETE", "QuoteTemplate", { entityId: t.id, label: `Teklif şablonu · ${t.name}` });
  return done("Şablon silindi");
}
