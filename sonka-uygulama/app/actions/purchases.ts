"use server";
import type { Prisma } from "@prisma/client";
import { readDuePlan } from "@/lib/duePlan";
import { db } from "@/lib/db";
import { assertQtys } from "@/lib/units";
import { requirePerm } from "@/lib/auth";
import { fail, done, attempt, UserError } from "@/lib/action";
import { str, optStr, parseDate } from "@/lib/format";
import { audit } from "@/lib/audit";
import { readInvLines, readInvHeader } from "@/lib/invoiceRead";
import { invTotals, buyerOf } from "@/lib/invoice";
import { writeInvoiceLines } from "@/lib/invoice-lines";
import { checkWaybillLines } from "@/lib/waybill-core";
import { purchaseProjectOf } from "@/lib/project-stock";
import { PURCHASE_TYPES, PURCHASE_STOCK, isPurchaseType, postPurchaseCore, cancelPurchaseCore, duplicateSupplierNo, type PLine } from "@/lib/purchase";
import { assertPOLines } from "@/lib/purchaseOrder";

/** Çekirdekteki düz hataları kullanıcıya gösterilecek hataya çevirir. */
async function core<T>(fn: () => Promise<T>): Promise<T> {
  try { return await fn(); } catch (e) { if (e instanceof UserError || !(e instanceof Error) || e.constructor !== Error) throw e; throw new UserError(e.message); }
}

/** Alış / alış iade / masraf faturası. [MÜŞTERİ 2026-12-29] "Tek Kaydet olsun": Kaydet belgeyi kaydeder ve aynı işlemde işler
 *  (belge no, stok, cari). İşleme bir hataya takılırsa hiçbir şey yazılmaz (yarım kayıt ya da taslak kalmaz). Eski taslak bu formla
 *  açılıp kaydedilince işlenir. */
export async function savePurchase(fd: FormData) {
  const res = await attempt(() => savePurchaseCore(fd));
  return done(`Belge kaydedildi ve işlendi: ${res.docNo}`, `/fatura/alis/${res.id}`);
}

/** Formdan (useActionState): hata sayfadan ayrılmadan formda gösterilir, yazılanlar silinmez. */
export async function savePurchaseForm(_prev: { error?: string; at?: number } | null, fd: FormData): Promise<{ error?: string; at?: number }> {
  let res: { id: string; docNo: string };
  try { res = await savePurchaseCore(fd); } catch (e) {
    if (e instanceof UserError) return { error: e.message, at: Date.now() };
    if (e && typeof e === "object" && "digest" in e) throw e; // yönlendirme
    console.error(e);
    return { error: "İşlem yapılamadı. Bilgileri kontrol edip tekrar deneyin.", at: Date.now() };
  }
  return done(`Belge kaydedildi ve işlendi: ${res.docNo}`, `/fatura/alis/${res.id}`);
}

async function savePurchaseCore(fd: FormData) {
  const me = await requirePerm("purchase.manage");
  {
    const docType = str(fd, "docType");
    if (!isPurchaseType(docType)) throw new UserError("Belge türünü seçin");
    const lines = await readInvLines(fd, { masraf: docType === "MASRAF" });
    await assertQtys(db, lines);
    const head = await readInvHeader(fd, lines, { counterTypes: [{ ALIS: "ALIS_FATURASI", ALIS_IADE: "ALIS_IADE", MASRAF: "MASRAF_FATURASI" }[docType]] });
    const expenseCategory = docType === "MASRAF" ? optStr(fd, "expenseCategory")?.slice(0, 60) ?? null : null;
    // [MÜŞTERİ 12a.2] Gider kalemi tanımlı bir gider kategorisinin adıysa kategoriye bağlanır (gelir / gider raporunda o kategoride görünür)
    const ledgerCategoryId = expenseCategory ? (await db.ledgerCategory.findFirst({ where: { kind: "EXPENSE", name: { equals: expenseCategory } }, select: { id: true } }))?.id ?? null : null;
    const customerId = str(fd, "customerId");
    const c = customerId ? await db.customer.findFirst({ where: { id: customerId, deletedAt: null }, include: { addresses: { where: { isPrimary: true }, take: 1 } } }) : null;
    if (!c) throw new UserError("Cari seçin");
    const wbErr = await checkWaybillLines(db, lines, { customerId: c.id, currency: head.currency, types: docType === "MASRAF" ? [] : [docType] });
    if (wbErr) throw new UserError(wbErr);
    await assertPOLines(db, lines, c.id, head.currency, docType);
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
    // [MÜŞTERİ proje deposu] proje deposuna alış: belge o projeye bağlanır; başka projenin deposu seçilemez
    const projectId = await purchaseProjectOf(db, warehouseId, head.projectId ?? null);
    const { rows: _rows, ...totals } = invTotals(lines, head);
    const b = buyerOf(c);
    const dueDate = parseDate(str(fd, "dueDate"));
    const plan = readDuePlan(fd, dueDate);
    if (typeof plan === "string") throw new UserError(plan);
    const data = {
      direction: "GELEN", docType, type: docType === "ALIS_IADE" ? ("IADE" as const) : ("SATIS" as const), customerId: c.id,
      buyerName: b.buyerName, buyerTaxNo: b.buyerTaxNo || null, buyerTaxOffice: b.buyerTaxOffice || null, buyerAddress: b.buyerAddress || null,
      supplierInvoiceNo, issuedAt, dueDate, ...plan, note: optStr(fd, "note"), warehouseId,
      lines: lines as unknown as Prisma.InputJsonValue, totals, ...head, projectId, exportInfo: undefined, saleInfo: undefined, expenseCategory, ledgerCategoryId,
    };
    if (prevId) {
      const prev = await db.invoice.findUnique({ where: { id: prevId } });
      if (!prev || prev.status !== "DRAFT" || !prev.docType) throw new UserError("Yalnız taslak alış belgesi değiştirilebilir");
    }
    const updatePrice = str(fd, "updatePrice") === "on";
    const out = await core(() => db.$transaction(async (tx) => {
      let invId: string;
      if (prevId) {
        // aynı taslak iki kez işlenmesin (çift tıklama / iki sekme)
        const n = await tx.invoice.updateMany({ where: { id: prevId, status: "DRAFT" }, data });
        if (!n.count) throw new UserError("Bu belge zaten işlenmiş");
        invId = prevId;
      } else invId = (await tx.invoice.create({ data: { ...data, status: "DRAFT", createdById: me.id } })).id;
      await writeInvoiceLines(tx, invId, lines);
      const docNo = await postPurchaseCore(tx, invId, { userId: me.id, updatePrice });
      return { id: invId, docNo };
    }, { timeout: 30000 }));
    await audit(me, prevId ? "UPDATE" : "CREATE", "Invoice", { entityId: out.id, label: `${PURCHASE_TYPES[docType]} kaydedildi ve işlendi · ${out.docNo} · ${c.name}`, customerId: c.id });
    return out as { id: string; docNo: string };
  }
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
    const docNo = await core(() => db.$transaction(async (tx) => {
      const d = await tx.invoice.findUnique({ where: { id }, select: { lines: true, customerId: true, currency: true, docType: true } });
      const wbErr = d ? await checkWaybillLines(tx, (Array.isArray(d.lines) ? d.lines : []) as PLine[], { customerId: d.customerId, currency: d.currency, types: d.docType === "MASRAF" ? [] : [d.docType ?? ""] }) : null;
      if (wbErr) throw new UserError(wbErr);
      return postPurchaseCore(tx, id, { userId: me.id, updatePrice: str(fd, "updatePrice") === "on" });
    }));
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

/** Gelen e-Faturadan alış (ya da alış iade) taslağı. Göndericinin VKN'siyle cari bulunur, yoksa tedarikçi olarak açılır.
 *  Satırlar entegratördeki UBL'den okunur; okunamazsa tek satırlık taslak açılır ve kullanıcı satırları faturaya göre düzeltir.
 *  Taslak cari ve stoğa yazılmaz; "İşle" ile yazılır (Wolvox: Gelen e-Fatura > Alış faturasına aktar). */
export async function incomingToPurchase(fd: FormData) {
  const me = await requirePerm("purchase.manage");
  const id = str(fd, "id");
  const out = await attempt(async () => {
    const g = await db.invoice.findUnique({ where: { id } });
    if (!g || g.direction !== "GELEN" || g.docType) throw new UserError("Gelen fatura bulunamadı");
    if (g.responseStatus === "RED") throw new UserError("Reddedilen fatura alışa aktarılmaz");
    const vkn = g.buyerTaxNo?.trim() || null;
    let c = vkn ? await db.customer.findFirst({ where: { taxNumber: vkn, deletedAt: null, partnerId: null }, orderBy: { createdAt: "asc" } }) : null;
    if (c && g.invoiceNo) {
      const dup = await duplicateSupplierNo(db, c.id, g.invoiceNo, null);
      if (dup) throw new UserError(`Bu fatura zaten alışa aktarılmış (${dup.docNo ?? "taslak"})`);
    }
    // satırlar: entegratördeki UBL
    let parsed: { currency: string; fxRate: number | null; lines: PLine[] } | null = null;
    if (g.uuid && g.einvProvider && g.einvProvider !== "SIMULASYON") {
      try {
        const { einvProvider } = await import("@/lib/einvoice/manager");
        const { parseIncomingUbl } = await import("@/lib/einvoice/parseIncoming");
        const { isZip, unzipFirst } = await import("@/lib/einvoice/zip");
        const p = await einvProvider({ provider: g.einvProvider as "BIRFATURA" | "EDM", testMode: g.environment !== "LIVE" });
        const f = await p.download(g.uuid, (g.kind ?? "EFATURA") as "EFATURA", "xml", "IN");
        const xml = (isZip(f.bytes) ? unzipFirst(f.bytes).data : f.bytes).toString("utf8");
        const r = parseIncomingUbl(xml);
        if (r.lines.length) parsed = r;
      } catch { parsed = null; }
    }
    const { taxDefs } = await import("@/lib/taxCodes");
    const defs = await taxDefs();
    const total = Number((g.totals as { total?: number } | null)?.total ?? 0);
    const lines: PLine[] = parsed
      ? parsed.lines.map((l) => ({ ...l, vatRate: defs.vatRates.includes(l.vatRate) ? l.vatRate : 20, withholdingCode: l.withholdingCode && defs.withholding.some((w) => w.code === l.withholdingCode) ? l.withholdingCode : null, withholdingRate: l.withholdingCode ? defs.withholding.find((w) => w.code === l.withholdingCode)?.rate ?? null : null, exemptionCode: l.exemptionCode && defs.exemptions.some((e) => e.code === l.exemptionCode) ? l.exemptionCode : null }))
      : [{ productId: null, name: `Gelen fatura ${g.invoiceNo ?? ""} (satırları faturaya göre düzeltin)`.trim(), quantity: 1, unitPrice: Math.round((total / 1.2) * 100) / 100, vatRate: 20, discountPct: 0 }];
    const currency = parsed?.currency && ["TRY", "USD", "EUR", "GBP", "CHF"].includes(parsed.currency) ? parsed.currency : "TRY";
    const fxRate = currency === "TRY" ? 1 : parsed?.fxRate ?? (await (await import("@/lib/fx")).rateOf(currency));
    const res = await db.$transaction(async (tx) => {
      if (!c) {
        if (!g.buyerName) throw new UserError("Göndericinin adı yok; önce cariyi elle açın");
        c = await tx.customer.create({ data: { name: g.buyerName.slice(0, 200), taxNumber: vkn, isCompany: (vkn ?? "").length === 10, isCustomer: false, isSupplier: true, notesText: "Gelen e-Faturadan açıldı" } });
      }
      const docType = g.type === "IADE" ? "ALIS_IADE" : "ALIS";
      const { rows: _r, ...totals } = invTotals(lines, {});
      const f = await tx.invoice.create({ data: {
        direction: "GELEN", docType, type: g.type === "IADE" ? "IADE" : "SATIS", status: "DRAFT", customerId: c.id, createdById: me.id,
        buyerName: c.name, buyerTaxNo: vkn, supplierInvoiceNo: g.invoiceNo, issuedAt: g.issuedAt ?? new Date(),
        note: parsed ? "Gelen e-Faturadan aktarıldı" : "Gelen e-Faturadan aktarıldı; satırlar okunamadı, faturaya göre düzeltin",
        lines: lines as unknown as Prisma.InputJsonValue, totals, currency, fxRate,
      } });
      await writeInvoiceLines(tx, f.id, lines);
      return { invId: f.id, customerId: c.id, name: c.name };
    });
    await audit(me, "CREATE", "Invoice", { entityId: res.invId, label: `Gelen e-Fatura ${g.invoiceNo ?? ""} alış taslağına aktarıldı · ${res.name}`, customerId: res.customerId });
    return { id: res.invId, ok: !!parsed };
  });
  return done(out.ok ? "Alış taslağı açıldı; kontrol edip işleyin" : "Alış taslağı açıldı; satırlar okunamadı, faturaya göre düzeltin", `/fatura/alis/${out.id}`);
}
