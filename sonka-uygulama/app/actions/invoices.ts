"use server";
import { randomUUID } from "node:crypto";
import { readDuePlan } from "@/lib/duePlan";
import type { InvoiceFlag, InvoiceType, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { assertQtys } from "@/lib/units";
import { can, requirePerm } from "@/lib/auth";
import { fail, done, attempt, UserError } from "@/lib/action";
import { str, optStr, n, parseDate, isoDate } from "@/lib/format";
import { audit } from "@/lib/audit";
import { applyStock, mainWarehouseId, woEvent } from "@/lib/ledger";
import { parseCodes, moveSerials, serialBalances, unsoldReturnCodes } from "@/lib/stockExtra";
import { EVENT } from "@/lib/wo";
import { INVOICE_TYPE, INVOICE_MAX_BACK_DAYS, asLines, invTotals, issuedInvoiceFor, totalsOf, buyerOf, type ILine } from "@/lib/invoice";
import { readInvLines, readInvHeader } from "@/lib/invoiceRead";
import { setSetting } from "@/lib/settings";
import { lookFromParams, DESIGN_TEMPLATES } from "@/lib/invoiceDesign";
import { invoiceLookFull } from "@/lib/bank";
import { checkXslt, xsltBytes } from "@/lib/einvoice/xsltCheck";
import { XSLT_DESIGN_MAX, DESPATCH_EMBED_KEY, activeKey, designsKey, isXsltDoc, listDesigns, newDesignId, txSet, withDesignList, xsltDesignKey, type XsltDesign, type XsltDoc } from "@/lib/einvoice/xsltData";
import { xsltAccess, XSLT_PHONE_MSG } from "@/lib/einvoice/xsltAccess";
import { redirect } from "next/navigation";
import { rateOf } from "@/lib/fx";
import { mailboxNeedsChoice } from "@/lib/einvoice/mailbox";
import { gibCodeProblems } from "@/lib/einvoice/gibCodes";
import { einvState, einvProvider, companyParty, outFor, resolveKind, deliver, PROVIDER_LABEL, PROVIDER_TO } from "@/lib/einvoice/manager";
import { writeInvoiceLines } from "@/lib/invoice-lines";
import { takeDocNo, thisYear } from "@/lib/doc-counter";
import { uniqueTestNo } from "@/lib/einvoice/testNo";
import { syncCari } from "@/lib/cari-core";
import { assertOrderLines, applyOrderInvoice, assertOrderReturn, applyOrderReturn } from "@/lib/order";
import { assertWaybillSales, applyWaybillInvoice, isWaybillSource } from "@/lib/waybill";
import { isLinkedSource } from "@/lib/linked-source";
import { assertProjectLines, applyProjectInvoice } from "@/lib/projectInvoice";
import { jl, jsonHas } from "@/lib/jsonList";
import { addSoldDevices, untouchedDevice } from "@/lib/sold-devices";

type Tx = Prisma.TransactionClient;

/** Bağlı kayıtlar: servisler workOrderIds'te, satışlar satır kaynağında (SALE:<id>). */
const saleIdsOf = (lines: ILine[]) => [...new Set(lines.map((l) => l.source).filter((s): s is string => !!s && s.startsWith("SALE:")).map((s) => s.slice(5)))];

/** Çift faturayı önler: bağlı servis / satış başka bir kesilmiş faturada ya da elle "Faturalandı" işaretliyse durur. */
async function assertNotInvoiced(tx: Tx | typeof db, workOrderIds: string[], saleIds: string[], exceptId?: string | null) {
  if (saleIds.length) {
    const gone = await tx.sale.findFirst({ where: { id: { in: saleIds }, cancelledAt: { not: null } }, select: { saleNo: true } });
    if (gone) throw new UserError(`Satış #${gone.saleNo} iptal edilmiş; bu satışın satırlarını faturadan çıkarın`);
  }
  if (workOrderIds.length) {
    const gone = await tx.workOrder.findFirst({ where: { id: { in: workOrderIds }, status: "CANCELLED" }, select: { orderNo: true } });
    if (gone) throw new UserError(`Servis #${gone.orderNo} iptal edilmiş; bu servisi faturadan çıkarın`);
  }
  if (workOrderIds.length) {
    const done = await tx.workOrder.findMany({ where: { id: { in: workOrderIds }, invoiceStatus: "ISSUED" }, select: { orderNo: true, externalInvoiceNo: true } });
    if (done.length) throw new UserError(`Servis #${done[0].orderNo} zaten faturalandı${done[0].externalInvoiceNo ? ` (${done[0].externalInvoiceNo})` : ""}; önce o faturayı iptal edin`);
  }
  if (saleIds.length) {
    const done = await tx.sale.findMany({ where: { id: { in: saleIds }, invoiceStatus: "ISSUED" }, select: { saleNo: true, externalInvoiceNo: true } });
    if (done.length) throw new UserError(`Satış #${done[0].saleNo} zaten faturalandı${done[0].externalInvoiceNo ? ` (${done[0].externalInvoiceNo})` : ""}; önce o faturayı iptal edin`);
  }
  const or: Prisma.InvoiceWhereInput[] = [];
  if (workOrderIds.length) or.push(...workOrderIds.map((w) => ({ workOrderIds: jsonHas(w) })));
  if (saleIds.length) or.push({ saleId: { in: saleIds } });
  if (!or.length) return;
  const other = await tx.invoice.findFirst({ where: { OR: or, status: "SENT", ...(exceptId ? { id: { not: exceptId } } : {}) }, select: { invoiceNo: true } });
  if (other) throw new UserError(`Bu kayıt ${other.invoiceNo ?? "başka bir"} faturasında kesildi; önce o faturayı iptal edin`);
}

/** Fatura stok etkisi: elle eklenen stoklu satırlar (siparişten gelenler dahil) seçilen depodan düşer (iadede geri girer).
 *  Servis ve satış satırları stoktan zaten düşmüştür (araç / satış deposu), satış faturasında onlara dokunulmaz; iadede geri girer.
 *  Seri / lot izlenen üründe satırdaki numaralar depodan çıkar (iadede girer). */
async function invoiceStock(tx: Tx, inv: { id: string; type: InvoiceType; warehouseId: string | null; lines: Prisma.JsonValue; invoiceNo: string | null }, userId: string, date?: Date | null) {
  // servis, mağaza satışı ve irsaliyeden gelen satırların stoğu kendi belgesinde hareket etti
  // [MÜŞTERİ 2026-12-28] iade faturasında servis / mağaza satışından gelen ürün de seçili depoya geri girer
  const back = (s: string | null | undefined) => inv.type === "IADE" && !!s && (s.startsWith("WO:") || s.startsWith("SALE:"));
  const own = asLines(inv.lines).filter((l) => l.productId && (back(l.source) || !isLinkedSource(l.source)) && !isWaybillSource(l.source));
  if (!own.length) return;
  const wh = inv.warehouseId ?? (await mainWarehouseId(tx));
  if (!wh) throw new UserError("Stoklu ürün için depo seçin");
  const sign = inv.type === "IADE" ? 1 : -1;
  const modes = new Map((await tx.product.findMany({ where: { id: { in: own.map((l) => l.productId!) } }, select: { id: true, trackMode: true } })).map((p) => [p.id, p.trackMode]));
  for (const l of own) {
    const q = n(l.quantity);
    const mid = await applyStock(tx, { productId: l.productId!, warehouseId: wh, quantity: sign * q, kind: sign < 0 ? "OUT" : "IN", refType: "Invoice", refId: inv.id, note: `Fatura ${inv.invoiceNo ?? ""} · ${l.name}`, userId, date: date ?? null });
    const mode = modes.get(l.productId!);
    if (mode) {
      const leg = { warehouseId: wh, movementId: mid };
      await moveSerials(tx, { productId: l.productId!, trackMode: mode, codes: parseCodes(l.serials ?? ""), qty: q, ...(sign < 0 ? { from: leg } : { to: leg }) })
        .catch((e: Error) => { throw new UserError(`${l.name}: ${e.message}`); });
    }
  }
}

/** [MÜŞTERİ 2026-12-24] Satış faturasındaki cihaz ürünleri müşterinin cihaz kartına eklenir (kesimde, taslakta değil).
 *  Servis (WO:) ve hakediş (HK:) satırları cihaz satışı değildir. Mağaza satışından gelen satırın cihazı satışta eklendiyse
 *  (satışta müşteri seçiliyse) ikinci kez açılmaz; müşterisiz satış sonradan faturalanırsa cihaz faturayla eklenir.
 *  İrsaliye, sipariş ve proje satırları cihaz açmadığı için faturada eklenir. */
async function invoiceDevices(tx: Tx, invoiceId: string, customerId: string, lines: ILine[]) {
  const saleIds = saleIdsOf(lines);
  const withCustomer = new Set(saleIds.length ? (await tx.sale.findMany({ where: { id: { in: saleIds }, customerId: { not: null } }, select: { id: true } })).map((x) => x.id) : []);
  const items = lines.filter((l) => {
    const src = l.source ?? "";
    if (!l.productId || src.startsWith("WO:") || src.startsWith("HK:")) return false;
    return !(src.startsWith("SALE:") && withCustomer.has(src.slice(5)));
  }).map((l) => ({ productId: l.productId, name: l.name, quantity: n(l.quantity) }));
  if (items.length) await addSoldDevices(tx, customerId, items, { invoiceId });
}

/** İptalde stok ve seri / lot hareketleri geri alınır. İade faturasıyla giren numara sonradan çıkmışsa iptal durur. */
async function reverseInvoiceStock(tx: Tx, invId: string, invoiceNo: string | null, userId: string) {
  const all = await tx.stockMovement.findMany({ where: { refType: "Invoice", refId: invId }, select: { id: true } });
  const sm = all.length ? await tx.stockSerialMove.findMany({ where: { movementId: { in: all.map((m) => m.id) } }, include: { serial: { select: { productId: true, code: true } } } }) : [];
  for (const x of sm.filter((y) => n(y.quantity) > 0)) {
    const here = (await serialBalances(tx, x.serial.productId, [x.serial.code])).find((b) => b.serialId === x.serialId && b.warehouseId === x.warehouseId)?.qty ?? 0;
    if (here + 1e-9 < n(x.quantity)) throw new UserError(`${x.serial.code} numaralı mal bu faturadan sonra depodan çıkmış; önce o çıkışı geri alın`);
  }
  if (sm.length) await tx.stockSerialMove.deleteMany({ where: { id: { in: sm.map((x) => x.id) } } });
  const moves = await tx.stockMovement.groupBy({ by: ["productId", "warehouseId", "owner", "ownerPartnerId"], where: { refType: "Invoice", refId: invId }, _sum: { quantity: true } });
  for (const m of moves) {
    const q = -n(m._sum.quantity);
    if (Math.abs(q) > 0.0001) await applyStock(tx, { productId: m.productId, warehouseId: m.warehouseId, owner: m.owner, ownerPartnerId: m.ownerPartnerId, quantity: q, kind: q > 0 ? "IN" : "OUT", refType: "Invoice", refId: invId, note: `Fatura ${invoiceNo ?? ""} iptal · stok geri alındı`, userId });
  }
}

/** İade faturası: iade edilen faturanın no ve tarihi zorunlu. Kayıtlı faturaya bağlıysa o fatura kesilmiş
 *  (iade olmayan) olmalı ve bu fatura ile önceki kesilmiş iadelerin toplamı asıl fatura tutarını aşmamalı. */
async function iadeTotalOk(tx: Tx | typeof db, refId: string, total: number, exceptId: string | null | undefined, lines: ILine[]) {
  const orig = await tx.invoice.findUnique({ where: { id: refId } });
  if (!orig || orig.status !== "SENT" || orig.type === "IADE") throw new UserError("İade edilen fatura kesilmiş bir satış faturası olmalı");
  const prev = await tx.invoice.findMany({ where: { refInvoiceId: refId, type: "IADE", status: "SENT", ...(exceptId ? { id: { not: exceptId } } : {}) }, select: { totals: true, lines: true } });
  // [MÜŞTERİ 2026-12-28] adet de denetlenir: ürün başına asıl faturadaki miktardan, önceki kesilmiş iadeler düşülünce kalan kadar iade edilir
  const qty = (ls: ILine[]) => { const m = new Map<string, number>(); for (const l of ls) if (l.productId) m.set(l.productId, (m.get(l.productId) ?? 0) + n(l.quantity)); return m; };
  const sold = qty(asLines(orig.lines)), back = qty(prev.flatMap((p) => asLines(p.lines))), now = qty(lines);
  for (const [pid, q] of now) {
    const left = Math.round(((sold.get(pid) ?? 0) - (back.get(pid) ?? 0)) * 1000) / 1000;
    if (q > left + 0.0005) {
      const l = asLines(orig.lines).find((x) => x.productId === pid) ?? lines.find((x) => x.productId === pid)!;
      const u = l.unit || (await tx.product.findUnique({ where: { id: pid }, select: { unit: { select: { name: true } } } }))?.unit?.name || "adet";
      const f = (v: number) => v.toLocaleString("tr-TR", { maximumFractionDigits: 3 });
      throw new UserError(sold.has(pid)
        ? `${l.name}: asıl faturada ${f(sold.get(pid)!)} ${u} satıldı, daha önce ${f(back.get(pid) ?? 0)} ${u} iade edildi; en çok ${f(Math.max(0, left))} ${u} iade edilebilir`
        : `${l.name} asıl faturada yok; iade edilemez`);
    }
  }
  const used = prev.reduce((a, p) => a + totalsOf(p.totals).total, 0);
  const max = totalsOf(orig.totals).total;
  // [2026-12-29 prova] KDV satır satır yuvarlandığı için tek tek kesilen iadeler toplamı kuruşla aşabilir: satır başına 1 kuruş pay
  if (used + total > max + 0.005 + 0.01 * Math.max(1, lines.length)) throw new UserError(`İade tutarı asıl faturayı aşıyor: fatura ${max.toFixed(2)} TL, daha önce iade edilen ${used.toFixed(2)} TL`);
  return orig;
}

async function readRef(fd: FormData, total: number, exceptId: string | null | undefined, lines: ILine[]) {
  const refInvoiceId = optStr(fd, "refInvoiceId");
  if (refInvoiceId) {
    const orig = await iadeTotalOk(db, refInvoiceId, total, exceptId, lines);
    return { refInvoiceId, refInvoiceNo: orig.invoiceNo, refInvoiceDate: orig.issuedAt };
  }
  const refInvoiceNo = optStr(fd, "refInvoiceNo"), d = str(fd, "refInvoiceDate");
  if (!refInvoiceNo) throw new UserError("İade edilen faturanın numarasını yazın");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) throw new UserError("İade edilen faturanın tarihini seçin");
  const refInvoiceDate = new Date(`${d}T12:00:00+03:00`);
  if (refInvoiceDate.getTime() > Date.now()) throw new UserError("İade edilen fatura tarihi ileri bir gün olamaz");
  return { refInvoiceId: null, refInvoiceNo, refInvoiceDate };
}

/** [MÜŞTERİ 2026-12-28] Başka yerde (Wolvox, GİB portalı) kesilmiş satış faturası: kendi numarası ve tarihiyle kaydedilir.
 *  Taslakta einvProvider HARICI, invoiceNo ve issuedAt yazılan değerdir; "Faturayı kes" onu normal kesim gibi cariye ve stoğa
 *  işler ama entegratöre göndermez. Aynı numara (iptal edilmemiş giden faturada) ikinci kez girilemez (Wolvox'taki uyarı gibi). */
const HARICI = "HARICI";

async function assertNewInvoiceNo(tx: Tx | typeof db, no: string, exceptId?: string | null) {
  // veritabanı karşılaştırması büyük / küçük harf duyarsız (utf8mb4_turkish_ci); i / I farkı için iki biçim de aranır
  const other = await tx.invoice.findFirst({
    where: { direction: "GIDEN", invoiceNo: { in: [...new Set([no, no.toUpperCase(), no.toLowerCase()])] }, status: { not: "CANCELLED" }, ...(exceptId ? { id: { not: exceptId } } : {}) },
    select: { docNo: true, buyerName: true, status: true, issuedAt: true },
  });
  if (other) throw new UserError(`Bu fatura numarası daha önce kaydedilmiş (${[other.status === "DRAFT" ? "taslak" : other.docNo ? `belge no ${other.docNo}` : null, other.buyerName, other.issuedAt && other.status !== "DRAFT" ? other.issuedAt.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }) : null].filter(Boolean).join(" · ") || "başka bir fatura"})`);
}

/** [Wolvox FATURA.TARIHI] Satış faturası tarihi: varsayılan bugün, ileri bir gün olamaz. Entegratöre giden faturada en çok
 *  INVOICE_MAX_BACK_DAYS gün geriye (lib/invoice.ts). Başka yerde kesilen faturada sınır yok. */
const todayIso = () => isoDate(new Date());
function readInvDate(fd: FormData): string {
  const d = str(fd, "invDate") || str(fd, "extDate") || todayIso();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) throw new UserError("Fatura tarihini seçin");
  if (d > todayIso()) throw new UserError("Fatura tarihi ileri bir gün olamaz");
  return d;
}
function assertLiveDate(d: string) {
  const min = isoDate(new Date(Date.now() - INVOICE_MAX_BACK_DAYS * 864e5));
  if (d < min) throw new UserError(`Entegratöre giden faturanın tarihi en çok ${INVOICE_MAX_BACK_DAYS} gün geriye olabilir; tarihi düzeltin ya da "Başka yerde kesildi" ile kaydedin`);
}
/** Bugünün tarihi seçiliyse kesim anı, geçmiş bir gün seçiliyse o günün öğlesi (cari, stok ve KDV raporu bu tarihi kullanır). */
const dateAt = (d: string) => (d === todayIso() ? new Date() : new Date(`${d}T12:00:00+03:00`));

async function readExternal(fd: FormData, exceptId: string | null) {
  if (str(fd, "external") !== "on") return null;
  const no = str(fd, "extNo").replace(/\s+/g, " ");
  if (!no) throw new UserError("Başka yerde kesilen faturanın numarasını yazın");
  if (no.length > 40) throw new UserError("Fatura numarası en çok 40 karakter olabilir");
  const d = readInvDate(fd);
  await assertNewInvoiceNo(db, no, exceptId);
  return { einvProvider: HARICI, invoiceNo: no, issuedAt: new Date(`${d}T12:00:00+03:00`) };
}

export async function saveInvoiceDraft(fd: FormData) {
  const me = await requirePerm("invoice.draft", "invoice.issue");
  // [2026-12-29 prova] Yeni iade faturası "Faturayı kes" ile gönderildiyse kesilemeyen iade geride taslak bırakmaz:
  // kontrol kutusu ve yetki taslaktan önce denetlenir, kesim reddedilirse aynı adımda açılan taslak silinir.
  const newIade = str(fd, "type") === "IADE" && !optStr(fd, "id") && str(fd, "go") === "kes";
  if (newIade && !can(me, "invoice.issue")) return fail("İade faturasını kesme yetkiniz yok; kesme yetkisi olan kişi keser.");
  if (newIade && str(fd, "ack") !== "on") return fail("Kesmek için 'Alıcı bilgilerini ve tutarları kontrol ettim' kutusunu işaretleyin.");
  const id = await attempt(async () => {
    const type = str(fd, "type") as InvoiceType;
    if (!INVOICE_TYPE[type]) throw new UserError("Fatura tipini seçin");
    const lines = await readInvLines(fd, { type });
    await assertQtys(db, lines);
    const head = await readInvHeader(fd, lines, { counterTypes: type === "IADE" ? ["SATIS_IADE"] : ["SATIS_FATURASI"], type, sales: true });
    const buyerName = str(fd, "buyerName"), buyerTaxNo = str(fd, "buyerTaxNo").replace(/\D/g, ""), buyerAddress = str(fd, "buyerAddress");
    if (!buyerName) throw new UserError("Alıcı adını / unvanını girin");
    if (buyerTaxNo && buyerTaxNo.length !== 10 && buyerTaxNo.length !== 11) throw new UserError("Vergi no 10, TC kimlik no 11 hane olmalı");
    if (!buyerAddress) throw new UserError("Alıcı adresini girin");
    if (type === "IHRACAT" && head.currency === "TRY") throw new UserError("İhracat faturasını alıcının para biriminde kesin (TL dışı)");
    const customerId = optStr(fd, "customerId");
    if (customerId && !(await db.customer.findFirst({ where: { id: customerId, deletedAt: null }, select: { id: true } }))) throw new UserError("Müşteri bulunamadı");
    const iade = type === "IADE";
    const workOrderIds = iade ? [] : str(fd, "workOrderIds").split(",").map((s) => s.trim()).filter(Boolean);
    const sales = iade ? [] : saleIdsOf(lines);
    if (!iade) await assertNotInvoiced(db, workOrderIds, sales, optStr(fd, "id"));
    if (!iade) await assertOrderLines(db, lines, customerId, head.currency);
    else await assertOrderReturn(db, lines, customerId, head.currency);
    if (!iade) await assertProjectLines(db, lines, customerId, head.currency, optStr(fd, "id"));
    await assertWaybillSales(db, lines, customerId, head.currency, type);
    const t = invTotals(lines, head);
    const { rows: _rows, ...totals } = t;
    const ref = iade ? await readRef(fd, t.total, optStr(fd, "id"), lines) : { refInvoiceId: null, refInvoiceNo: null, refInvoiceDate: null };
    const dueDate = parseDate(str(fd, "dueDate"));
    const plan = readDuePlan(fd, dueDate);
    if (typeof plan === "string") throw new UserError(plan);
    const prevId = optStr(fd, "id");
    const prev = prevId ? await db.invoice.findUnique({ where: { id: prevId } }) : null;
    if (prevId && (!prev || prev.status !== "DRAFT")) throw new UserError("Yalnız taslak fatura değiştirilebilir");
    // başka yerde kesildi kutusu kaldırılırsa taslaktaki numara ve tarih de silinir (kutu yalnız kesme yetkisi olana görünür;
    // görünmeyen formda taslaktaki değerlere dokunulmaz)
    const ext = !str(fd, "extShown") ? {} : (await readExternal(fd, prevId)) ?? (prev?.einvProvider === HARICI ? { einvProvider: null, invoiceNo: null } : {});
    // taslak seçilen fatura tarihini saklar (issuedAt); kesimde o tarih kullanılır
    const invDate = readInvDate(fd);
    const harici = "issuedAt" in ext || (prev?.einvProvider === HARICI && !("einvProvider" in ext));
    if (!harici) { const st = await einvState(); if (st.active && st.mode === "AKTIF") assertLiveDate(invDate); }
    const data = {
      direction: "GIDEN", type, customerId, buyerName, buyerTaxNo: buyerTaxNo || null, buyerTaxOffice: optStr(fd, "buyerTaxOffice"), buyerAddress,
      warehouseId: optStr(fd, "warehouseId"), workOrderIds, saleId: sales[0] ?? null, ...ref,
      lines: lines as unknown as Prisma.InputJsonValue, totals,
      dueDate, ...plan, note: optStr(fd, "note"), ...head, issuedAt: new Date(`${invDate}T12:00:00+03:00`), ...ext,
    };
    if (prevId) {
      await db.$transaction(async (tx) => { await tx.invoice.update({ where: { id: prevId }, data }); await writeInvoiceLines(tx, prevId, lines); });
      return prevId;
    }
    const inv = await db.$transaction(async (tx) => {
      const f = await tx.invoice.create({ data: { ...data, status: "DRAFT", createdById: me.id } });
      await writeInvoiceLines(tx, f.id, lines);
      return f;
    });
    if (!newIade) await audit(me, "CREATE", "Invoice", { entityId: inv.id, label: `Taslak fatura · ${buyerName}`, customerId });
    return inv.id;
  });
  if (newIade) {
    let res: { msg: string; ok: boolean } | null = null, err: unknown = null;
    try { res = await issueOne(me, id); } catch (e) { err = e; }
    if (!res) {
      // kesim işlemi (issueTx) tek transaction: geri alındı; yalnız taslak kaldı, o da silinir
      await db.invoice.deleteMany({ where: { id, status: "DRAFT" } });
      if (err instanceof UserError) return fail(`İade faturası kesilemedi: ${err.message}`);
      console.error(err);
      return fail("İşlem yapılamadı. Bilgileri kontrol edip tekrar deneyin.");
    }
    const inv = await db.invoice.findUnique({ where: { id }, select: { buyerName: true, customerId: true } });
    await audit(me, "CREATE", "Invoice", { entityId: id, label: `İade faturası · ${inv?.buyerName ?? ""}`, customerId: inv?.customerId ?? null });
    // entegratöre gönderilemese de fatura Sonka'da kesilmiştir (res.ok false): kesilmiş faturada kalır
    return res.ok ? done(res.msg, `/fatura/${id}`) : fail(res.msg, `/fatura/${id}`);
  }
  // "Faturayı kes": taslak kaydedilir ve aynı adımda kesilir. Kesilemezse taslak kalır, sebebi yazar.
  if (str(fd, "go") !== "kes") return done("Taslak kaydedildi", `/fatura/${id}`);
  if (!can(me, "invoice.issue")) return fail("Taslak kaydedildi; faturayı kesme yetkisi olan kişi keser.", `/fatura/${id}`);
  if (str(fd, "ack") !== "on") return fail("Taslak kaydedildi. Kesmek için 'Alıcı bilgilerini ve tutarları kontrol ettim' kutusunu işaretleyin.", `/fatura/${id}`);
  const r = await attempt(async () => {
    try { return await issueOne(me, id, optStr(fd, "pkAlias")); }
    catch (e) { if (e instanceof UserError) throw new UserError(`Taslak kaydedildi ama fatura kesilemedi: ${e.message}`); throw e; }
  });
  if (!r.ok) return fail(r.msg, `/fatura/${id}`);
  return done(r.msg, `/fatura/${id}`);
}

export async function deleteInvoiceDraft(fd: FormData) {
  const me = await requirePerm("invoice.draft", "invoice.issue");
  await attempt(async () => {
    const inv = await db.invoice.findUnique({ where: { id: str(fd, "id") } });
    if (!inv || inv.status !== "DRAFT") throw new UserError("Yalnız taslak silinir");
    if (await db.earning.findFirst({ where: { invoiceId: inv.id, status: "PAID" }, select: { id: true } })) throw new UserError("Bu taslağa eklenmiş hakedişlerden ödenmiş olan var; önce ödemeyi geri alın");
    await db.$transaction([db.earning.deleteMany({ where: { invoiceId: inv.id, status: "PENDING" } }), db.invoice.delete({ where: { id: inv.id } })]);
    await audit(me, "DELETE", "Invoice", { entityId: inv.id, label: `Taslak fatura · ${inv.buyerName ?? ""}`, customerId: inv.customerId });
  });
  return done("Taslak silindi", "/fatura/taslaklar");
}

async function flagSources(tx: Tx, inv: { workOrderIds: Prisma.JsonValue; lines: Prisma.JsonValue }, flag: InvoiceFlag, no: string | null, userId: string, label: string) {
  for (const w of jl(inv.workOrderIds)) {
    await tx.workOrder.update({ where: { id: w }, data: { invoiceStatus: flag, externalInvoiceNo: no } });
    await woEvent(tx, w, userId, EVENT.INVOICE, label);
  }
  const sales = saleIdsOf(asLines(inv.lines));
  if (sales.length) await tx.sale.updateMany({ where: { id: { in: sales } }, data: { invoiceStatus: flag, externalInvoiceNo: no } });
}

/** Faturayı kes: önce taslak, sonra "Alıcı bilgilerini ve tutarları kontrol ettim".
 *  e-Fatura / e-Arşiv ayarı Kapalıysa kesilmez. Deneme modunda Sonka içinde kesilir (TST numara, resmi değil).
 *  "Entegratöre gönder" modunda: alıcının mükellefiyeti entegratöre sorulur (e-Fatura / e-Arşiv), fatura Sonka'da kesilir
 *  (cari, stok, iş / satış işareti), sonra entegratöre gönderilir. Gönderim hatası kaydı geri almaz; hata faturada yazar.
 *  Elle eklenen stoklu satırlar seçilen depodan düşer, iptalde geri girer. */
export async function issueInvoice(fd: FormData) {
  const me = await requirePerm("invoice.issue");
  const id = str(fd, "id");
  if (str(fd, "ack") !== "on") return fail("Önce 'Alıcı bilgilerini ve tutarları kontrol ettim' kutusunu işaretleyin");
  const r = await attempt(() => issueOne(me, id, optStr(fd, "pkAlias")));
  // [2026-12-29] alıcının birden çok posta kutusu var: sayfa yeniden kurulur, kutu seçimi formda çıkar
  if (!r.ok) return fail(r.msg, (await needsPk(id)) ? `/fatura/${id}?kutu=1` : `/fatura/${id}`);
  return done(r.msg, `/fatura/${id}`);
}

type Me = Awaited<ReturnType<typeof requirePerm>>;

async function needsPk(id: string) {
  const inv = await db.invoice.findUnique({ where: { id }, select: { buyerTaxNo: true } });
  return mailboxNeedsChoice("fatura", inv?.buyerTaxNo);
}

async function issueOne(me: Me, id: string, pk?: string | null): Promise<{ msg: string; ok: boolean }> {
  {
    const inv = await db.invoice.findUnique({ where: { id } });
    if (!inv || inv.status !== "DRAFT") throw new UserError("Yalnız taslak fatura kesilir");
    // [MÜŞTERİ 2026-12-28] iadede satılanlarda olmayan seri / lot numarası reddedilmez, kesimden sonra uyarılır
    const unsold = inv.type === "IADE" ? await unsoldReturnCodes(db, asLines(inv.lines)) : [];
    const warn = unsold.length ? ` Uyarı: ${unsold.join("; ")} numarası Sonka'da satılanlar arasında yoktu (Wolvox döneminde satılmış olabilir); stoğa girdi.` : "";
    if (inv.einvProvider === HARICI) return recordExternal(me, inv).then((r) => ({ ...r, msg: r.msg + warn }));
    const st = await einvState();
    if (!st.active) throw new UserError("e-Fatura / e-Arşiv kapalı; fatura kesilemez (Ayarlar > Entegrasyonlar > e-Fatura / e-Arşiv).");
    const live = st.mode === "AKTIF";
    // taslakta seçilen fatura tarihi (eski taslaklarda boşsa bugün)
    const invDate = inv.issuedAt ? isoDate(inv.issuedAt) : todayIso();
    if (invDate > todayIso()) throw new UserError("Fatura tarihi ileri bir gün olamaz; taslağı düzenleyin");
    if (live) assertLiveDate(invDate);
    // EDM canlıda numara yılı Sonka'daki sayaçtan gelir: geçen yılın tarihiyle bu yılın numarası verilmesin (doğrulanmadı)
    if (live && st.provider === "EDM" && st.env === "LIVE" && invDate.slice(0, 4) !== todayIso().slice(0, 4)) throw new UserError("Geçen yılın tarihiyle entegratöre fatura kesilemez; tarihi düzeltin");
    const issuedAt = dateAt(invDate);
    let kind: "EFATURA" | "EARSIV", alias: string | null = null, invoiceNo: string | null = null, cached = false;
    if (live) {
      await companyParty().catch((e) => { throw new UserError(e.message); });
      const p = await einvProvider().catch((e) => { throw new UserError(e.message); });
      if (inv.type === "IHRACAT") { kind = "EFATURA"; alias = GTB_ALIAS; }
      else { const k = await resolveKind(p, inv.buyerTaxNo, pk).catch((e) => { throw new UserError(e.message); }); kind = k.kind; alias = k.alias; cached = k.cached; }
      if (kind === "EFATURA" && st.edmSenderAliasMissing) throw new UserError("Alıcı e-Fatura mükellefi; EDM gönderici etiketi (GB) girilmemiş. Fatura kesilmedi (Ayarlar > Entegrasyonlar > e-Fatura / e-Arşiv > EDM: gönderici etiketi)");
      // [2026-12-29] GİB kod listesine uymayan tevkifat / istisna kodu entegratöre gitmeden söylenir (fatura kesilmez)
      const probe = await outFor({ ...inv, kind, uuid: inv.uuid ?? randomUUID(), receiverAlias: alias }, st).catch(() => null);
      const gp = probe ? gibCodeProblems(probe) : [];
      if (gp.length) throw new UserError(`Fatura kesilmedi, GİB kurallarına uymuyor: ${gp.join("; ")}. Satırı düzeltin ya da Ayarlar > Fatura tanımları'ndan kodu düzeltin.`);
      if (st.provider === "EDM" && st.env === "TEST") invoiceNo = await uniqueTestNo(kind === "EFATURA" ? "EFT" : "ARS", thisYear(), async (no) => !!(await db.invoice.findFirst({ where: { invoiceNo: no, direction: "GIDEN" }, select: { id: true } })));
    } else {
      const gib = inv.buyerTaxNo ? await db.gibTaxpayer.findUnique({ where: { vkn: inv.buyerTaxNo } }) : null;
      kind = inv.type === "IHRACAT" || gib?.isTaxpayer ? "EFATURA" : "EARSIV";
      invoiceNo = await testNo("TST");
    }
    await db.$transaction(async (tx) => {
      invoiceNo = await issueTx(tx, me, inv, async (docNo) => {
        // EDM canlıda GİB numarasını Sonka verir (Belge numaraları > e-Fatura / e-Arşiv numarası); BirFatura numarayı kendisi verir.
        if (live && st.provider === "EDM" && st.env === "LIVE") {
          invoiceNo = await takeDocNo(tx, kind === "EFATURA" ? "EFATURA_NO" : "EARSIV_NO", { taken: async (no) => !!(await tx.invoice.findFirst({ where: { invoiceNo: no, direction: "GIDEN" }, select: { id: true } })) });
          if (!invoiceNo || !/^[A-Z0-9]{3}\d{13}$/.test(invoiceNo)) throw new UserError("e-Fatura / e-Arşiv numara sayacı GİB biçiminde değil (3 harf seri + yıl + 9 hane); Ayarlar > Belge numaraları'ndan düzeltin");
        }
        return { invoiceNo, data: {
          kind, invoiceNo, uuid: inv.uuid ?? randomUUID(), environment: st.env, issuedAt,
          einvProvider: live ? st.provider : "SIMULASYON", einvStatus: live ? "BEKLIYOR" : null, errorMessage: null,
          scenario: kind === "EFATURA" ? (inv.type === "IHRACAT" ? "IHRACAT" : st.scenario) : null, receiverAlias: alias,
        } };
      }, { flagNote: live ? "" : " (deneme)", stockDate: issuedAt });
    });
    await audit(me, "UPDATE", "Invoice", { entityId: inv.id, label: `Fatura kesildi${live ? "" : " (deneme)"} · ${invoiceNo ?? kind}`, customerId: inv.customerId });
    if (!live) return { msg: `Fatura kesildi: ${invoiceNo} (deneme, resmi değil).${warn}`, ok: true };
    const d = await deliver(inv.id);
    await audit(me, "UPDATE", "Invoice", { entityId: inv.id, label: d.ok ? `e-Fatura gönderildi · ${d.invoiceNo ?? ""}` : "e-Fatura gönderilemedi", customerId: inv.customerId });
    const note = cached ? " Mükellef sorgusu yapılamadı, önceki sorgu sonucu kullanıldı." : "";
    return d.ok
      ? { msg: `${kind === "EFATURA" ? "e-Fatura" : "e-Arşiv"} kesildi ve ${PROVIDER_TO[st.provider]} gönderildi${d.invoiceNo ? `: ${d.invoiceNo}` : ""}${st.env === "TEST" ? " (test ortamı)" : ""}.${note}${warn}`, ok: true }
      : { msg: `Fatura Sonka'da kesildi ama ${PROVIDER_TO[st.provider]} gönderilemedi: ${d.message.replace(/[.\s]*$/, ".")} Faturadaki "Yeniden gönder" ile deneyin.${note}${warn}`, ok: false };
  }
}

type DraftInvoice = NonNullable<Awaited<ReturnType<typeof db.invoice.findUnique>>>;

/** Kesimin Sonka içindeki kısmı (normal kesim ve başka yerde kesilmiş fatura aynı yoldan): müşteri, iç belge no, sipariş / proje /
 *  irsaliye / servis / satış işaretleri, cari, stok, cihaz kartı. head, faturanın numara ve e-Fatura alanlarını verir. */
async function issueTx(tx: Tx, me: Me, inv: DraftInvoice,
  head: (docNo: string | null) => Promise<{ invoiceNo: string | null; data: Prisma.InvoiceUncheckedUpdateInput }>,
  o: { flagNote: string; stockDate?: Date | null }) {
  const iade = inv.type === "IADE";
  if (iade) {
    if (!inv.refInvoiceNo || !inv.refInvoiceDate) throw new UserError("İade faturasında iade edilen faturanın no ve tarihi olmalı; taslağı düzenleyin");
    if (inv.refInvoiceId) await iadeTotalOk(tx, inv.refInvoiceId, totalsOf(inv.totals).total, inv.id, asLines(inv.lines));
  } else await assertNotInvoiced(tx, jl(inv.workOrderIds), saleIdsOf(asLines(inv.lines)), inv.id);
  let customerId = inv.customerId;
  if (!customerId) {
    const tax = inv.buyerTaxNo ?? "";
    const c = await tx.customer.create({ data: { name: inv.buyerName ?? "Alıcı", isCompany: tax.length === 10, taxNumber: tax.length === 10 ? tax : null, nationalId: tax.length === 11 ? tax : null, taxOffice: inv.buyerTaxOffice } });
    customerId = c.id;
  }
  // İç belge numarası (Wolvox FATURA_NO): kesimde Ayarlar > Belge numaraları'ndaki satış / satış iade sayacından alınır
  const docNo = inv.docNo ?? (await takeDocNo(tx, iade ? "SATIS_IADE" : "SATIS_FATURASI", { counterId: inv.counterId, taken: async (no) => !!(await tx.invoice.findFirst({ where: { docNo: no }, select: { id: true } })) }));
  const h = await head(docNo);
  await tx.invoice.update({ where: { id: inv.id }, data: { ...h.data, status: "SENT", docNo, customerId } });
  if (!iade) {
    await assertOrderLines(tx, asLines(inv.lines), customerId, inv.currency);
    await applyOrderInvoice(tx, asLines(inv.lines), 1, me.id);
    await assertProjectLines(tx, asLines(inv.lines), customerId, inv.currency, inv.id);
    await applyProjectInvoice(tx, inv.id, asLines(inv.lines), 1);
  } else {
    await assertOrderReturn(tx, asLines(inv.lines), customerId, inv.currency);
    await applyOrderReturn(tx, asLines(inv.lines), 1);
  }
  await assertWaybillSales(tx, asLines(inv.lines), customerId, inv.currency, inv.type);
  await applyWaybillInvoice(tx, asLines(inv.lines), 1, me.id);
  await writeInvoiceLines(tx, inv.id, asLines(inv.lines));
  await syncCari(tx, "Invoice", inv.id);
  const shown = h.invoiceNo ?? docNo;
  if (!iade) await flagSources(tx, inv, "ISSUED", shown, me.id, `Faturalandı · ${shown ?? ""}${o.flagNote}`);
  await invoiceStock(tx, { ...inv, invoiceNo: shown }, me.id, o.stockDate);
  if (!iade) await invoiceDevices(tx, inv.id, customerId, asLines(inv.lines));
  return h.invoiceNo;
}

/** Başka yerde kesilmiş fatura: taslaktaki numara ve tarihle kesilir; entegratöre ve deneme numarasına gitmez,
 *  e-Fatura ayarı kapalı olsa da kaydedilir. Cari ve stok o tarihle yazılır. Türü (e-Fatura / e-Arşiv) GİB listesinden. */
async function recordExternal(me: Me, inv: DraftInvoice): Promise<{ msg: string; ok: boolean }> {
  const no = inv.invoiceNo, at = inv.issuedAt;
  if (!no || !at) throw new UserError("Başka yerde kesilen faturanın numarasını ve tarihini girin; taslağı düzenleyin");
  if (isoDate(at) > isoDate(new Date())) throw new UserError("Fatura tarihi ileri bir gün olamaz");
  const gib = inv.buyerTaxNo ? await db.gibTaxpayer.findUnique({ where: { vkn: inv.buyerTaxNo } }) : null;
  const kind = inv.type === "IHRACAT" || gib?.isTaxpayer ? "EFATURA" : "EARSIV";
  await db.$transaction(async (tx) => {
    await assertNewInvoiceNo(tx, no, inv.id);
    await issueTx(tx, me, inv, async () => ({ invoiceNo: no, data: {
      kind, invoiceNo: no, issuedAt: at, uuid: null, environment: null, einvProvider: HARICI, einvStatus: null, einvSentAt: null, errorMessage: null, scenario: null, receiverAlias: null,
    } }), { flagNote: " (başka yerde kesildi)", stockDate: at });
  });
  await audit(me, "UPDATE", "Invoice", { entityId: inv.id, label: `Başka yerde kesilen fatura kaydedildi · ${no}`, customerId: inv.customerId });
  return { msg: `Fatura kaydedildi: ${no} (başka yerde kesildi; entegratöre gönderilmedi). Cari ve stoğa işlendi.`, ok: true };
}

/** İhracat faturası alıcı yerine Ticaret Bakanlığı'na (GTB) gider. VKN ve posta kutusu etiketi GİB ihracat kılavuzundaki
 *  değerlerdir; canlıya geçmeden entegratörle doğrulanmalıdır (doğrulanmadı). */
const GTB_ALIAS = "urn:mail:ihracatpk@gtb.gov.tr";

/** Deneme / test ortamı numarası: önek + yıl + 9 hane (GİB biçiminde, resmi değil). */
async function testNo(prefix: string) {
  const year = thisYear();
  const last = await db.invoice.findFirst({ where: { environment: "TEST", invoiceNo: { startsWith: `${prefix}${year}` } }, orderBy: { invoiceNo: "desc" }, select: { invoiceNo: true } });
  const next = (Number(last?.invoiceNo?.slice(prefix.length + 4)) || 0) + 1;
  return `${prefix}${year}${String(next).padStart(9, "0")}`;
}

/** e-Arşiv iptal / e-Fatura "İptal olarak işaretle" / hatalıyı "Kapat". Bağlı işler yeniden "Faturalanacak" olur. */
export async function cancelInvoice(fd: FormData) {
  const me = await requirePerm("invoice.issue");
  if (str(fd, "ack") !== "on") return fail("Önce onay kutusunu işaretleyin");
  await attempt(async () => {
    const inv = await db.invoice.findUnique({ where: { id: str(fd, "id") } });
    if (!inv || !["SENT", "ERROR"].includes(inv.status)) throw new UserError("Bu fatura iptal edilemez");
    // [DENETİM 2026-12-28] iadesi kesilmiş fatura iptal edilirse mal iki kez döner, iade alacağı tek başına kalır
    if (inv.type !== "IADE") {
      const ret = await db.invoice.findFirst({ where: { refInvoiceId: inv.id, type: "IADE", status: "SENT" }, select: { invoiceNo: true, docNo: true } });
      if (ret) throw new UserError(`Bu faturanın iadesi kesilmiş (${ret.invoiceNo ?? ret.docNo ?? "iade faturası"}). Önce iade faturasını iptal edin`);
    }
    // Entegratörlerin iptal servisi kullanılmıyor (kullanıcının diğer ERP'sinde de yok): gönderilmiş e-Arşiv entegratör portalından
    // iptal edilir, burada yalnız kayıt iptal edilir. e-Fatura'da iptal alıcıyla anlaşarak (iade faturası ya da GİB portalı) yapılır.
    if (inv.status === "SENT" && inv.einvStatus === "GONDERILDI" && inv.environment === "LIVE" && str(fd, "portalAck") !== "on")
      throw new UserError(`Bu fatura ${PROVIDER_TO[inv.einvProvider ?? ""] ?? "entegratöre"} gönderildi. Önce entegratör portalından iptal edin, sonra "Portaldan iptal ettim" kutusunu işaretleyin`);
    await db.$transaction(async (tx) => {
      // iki kez basılırsa stok ve sayaçlar ikinci kez geri alınmasın
      if (!(await tx.invoice.updateMany({ where: { id: inv.id, status: inv.status }, data: { status: "CANCELLED", cancelledAt: new Date() } })).count) throw new UserError("Fatura zaten iptal edilmiş");
      if (inv.status === "SENT" && inv.type !== "IADE") {
        await flagSources(tx, inv, "PENDING", null, me.id, `Fatura ${inv.invoiceNo} iptal edildi; yeniden faturalanacak`);
        await applyOrderInvoice(tx, asLines(inv.lines), -1, me.id);
        await applyProjectInvoice(tx, inv.id, asLines(inv.lines), -1);
      }
      if (inv.status === "SENT" && inv.type === "IADE") await applyOrderReturn(tx, asLines(inv.lines), -1);
      if (inv.status === "SENT") await applyWaybillInvoice(tx, asLines(inv.lines), -1, me.id);
      await reverseInvoiceStock(tx, inv.id, inv.invoiceNo, me.id);
      await syncCari(tx, "Invoice", inv.id);
      // elle eklenen bekleyen hakedişler faturayla düşer; ödenmiş olan kalır (Hakedişler sayfasından geri alınır)
      await tx.earning.deleteMany({ where: { invoiceId: inv.id, status: "PENDING" } });
      // [MÜŞTERİ 2026-12-24] faturayla açılan cihaz kartı da kalkar; servisi açılmış ya da elle değiştirilmiş kart kalır
      await tx.customerDevice.deleteMany({ where: { invoiceId: inv.id, ...untouchedDevice } });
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
  if (flag === "ISSUED" && !can(me, "invoice.manual", "invoice.issue")) return fail("Elle fatura girme yetkiniz yok");
  await attempt(async () => {
    const s = await db.sale.findUnique({ where: { id: str(fd, "id") } });
    if (!s) throw new UserError("Satış bulunamadı");
    const einv = await issuedInvoiceFor({ saleId: s.id, externalNo: s.externalInvoiceNo });
    if (einv) throw new UserError(`Bu satışın kesilmiş faturası var (${einv.invoiceNo ?? "e-Fatura"}); fatura durumunu değiştirmek için önce faturayı iptal edin`);
    await db.sale.update({ where: { id: s.id }, data: { invoiceStatus: flag, externalInvoiceNo: no } });
    await audit(me, "UPDATE", "Sale", { entityId: s.id, label: `Satış #${s.saleNo} · ${{ NONE: "faturalanmayacak", PENDING: "fatura kesilecek", ISSUED: `faturalandı ${no}` }[flag as "NONE"]}`, customerId: s.customerId });
  });
  return done("Fatura durumu kaydedildi");
}

/** Ayarlar > Fatura tasarımı: şablon, yazı boyutu, renk, logo yeri ve boyutu, başlık, üst not, sütunlar, alanlar,
 *  alt not, gösterilecek banka hesapları ve XSLT gömme. Faturanın PDF'ine ve yazdırma görünümüne uygulanır. */
export async function saveInvoiceDesign(fd: FormData) {
  const me = await requirePerm("settings.general");
  const accent = str(fd, "accent");
  if (accent && !/^#[0-9a-f]{6}$/i.test(accent)) return fail("Renk #RRGGBB biçiminde olmalı");
  const look = lookFromParams((k) => (fd.has(k) ? String(fd.get(k)) : null), (k) => fd.has(k));
  const banks = fd.getAll("banks").map(String).filter(Boolean);
  if (banks.length && (await db.bankAccount.count({ where: { id: { in: banks }, kind: { not: "KREDI_KARTI" } } })) !== banks.length) return fail("Seçilen banka hesabı bulunamadı");
  const { accent: acc, logo, footer, ...design } = look;
  // [DENETİM 2026-12-18] Faturada XSLT tasarımı kullanılırken onu faturaya gömmeyi açıp kapatmak XSLT yetkisi ister
  // (yetkisi olmayan biri, başkasının yazdığı kodu her faturaya gömdüremez). Yetkisizse eski değer korunur.
  // [2026-12-21] e-Arşivde ayrı XSLT tasarımı seçildiyse o da bu kutuyla gömülür
  const [{ activeId }, { activeId: earsivId }] = await Promise.all([listDesigns(), listDesigns("earsiv")]);
  if ((activeId || earsivId) && (await xsltAccess(me)) !== "ok") design.embedXslt = (await invoiceLookFull()).embedXslt;
  await attempt(async () => {
    await setSetting("invoice.pdfAccent", acc);
    await setSetting("invoice.pdfLogo", logo);
    await setSetting("invoice.pdfFooter", footer);
    await setSetting("invoice.pdfBanks", banks);
    await setSetting("invoice.design", design);
    await audit(me, "UPDATE", "Setting", { label: `Fatura tasarımı · ${DESIGN_TEMPLATES[design.template]}${design.embedXslt ? " · XSLT faturaya gömülür" : ""}` });
  });
  return done("Fatura tasarımı kaydedildi");
}

/** XSLT kod ekranı işlemleri için kullanıcı: genel ayarlar + XSLT yetkisi, telefondan değil. */
async function xsltUser() {
  const me = await requirePerm("settings.general");
  const a = await xsltAccess(me);
  if (a === "yetki") redirect("/yetkisiz");
  if (a === "telefon") return fail(XSLT_PHONE_MSG);
  return me;
}
const XSLT_PAGE = "/ayarlar/fatura-tasarimi";
/** [2026-12-21] Belge türü: fatura ya da e-İrsaliye (ayrı tasarım listesi). Sayfa yolu ve metinler buna göre. */
const docOf = (fd: FormData): XsltDoc => (isXsltDoc(fd.get("belge")) ? (fd.get("belge") as XsltDoc) : "fatura");
/** base: tasarım seçilmediğinde kullanılan (e-Arşivde faturanınki). */
const DOC_TXT: Record<XsltDoc, { on: string; label: string; q: string; base: string }> = {
  fatura: { on: "faturada", label: "Fatura tasarımı", q: "", base: "hazır şablon" },
  earsiv: { on: "e-Arşivde", label: "e-Arşiv tasarımı", q: "belge=earsiv&", base: "faturanın tasarımı" },
  irsaliye: { on: "e-İrsaliyede", label: "e-İrsaliye tasarımı", q: "belge=irsaliye&", base: "hazır şablon" },
  servis: { on: "servis fişinde", label: "Servis fişi tasarımı", q: "belge=servis&", base: "hazır şablon" },
};
const designName = (v: FormDataEntryValue | null) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, 60);

/** [MÜŞTERİ 2026-12-18] Kod ekranındaki şablonu kaydet: açık tasarımın üzerine (mod=kaydet) ya da yeni tasarım olarak (mod=farkli).
 *  aktif işaretliyse kaydedilen tasarım faturada kullanılır. Sunucu da denetler (dış dosya / adres okuyan yapılar reddedilir).
 *  [MADDE 4 2026-12-21] Aynı anda kayıt: liste kilitli okunur. Düzenleyici açtığı sürümü (surum) gönderir; o arada başkası aynı
 *  tasarımı kaydettiyse üzerine yazılmaz, bu kişinin hâli "(sizin değişikliğiniz)" adıyla ayrı tasarım olarak saklanır.
 *  Açılan tasarım o arada silindiyse yeni tasarım olarak kaydedilir. */
export async function saveXsltDesign(fd: FormData) {
  const me = await xsltUser();
  const doc = docOf(fd), T = DOC_TXT[doc];
  // Denetlenen metnin kendisi saklanır (önceden kırpılmadan saklanıyordu; boşlukla şişirilip sınır aşılabiliyordu)
  const text = String(fd.get("xslt") ?? "").replace(/\r\n/g, "\n").trim();
  const { errors } = checkXslt(text, doc);
  if (errors.length) return fail(`XSLT kaydedilmedi: ${errors[0]}`);
  const openId = String(fd.get("tasarimId") ?? "");
  const seenVersion = String(fd.get("surum") ?? "");
  const makeActive = !!fd.get("aktif");
  const r = await attempt(() => withDesignList(async (tx, designs, activeId) => {
    const open = designs.find((d) => d.id === openId);
    const wantNew = fd.get("mod") === "farkli";
    const gone = !wantNew && !!openId && !open;
    const clash = !wantNew && !!open && !!seenVersion && open.updatedAt !== seenVersion;
    const asNew = wantNew || !open || clash;
    if (asNew && designs.length >= XSLT_DESIGN_MAX) {
      throw new UserError(clash
        ? `Bu tasarımı siz açtıktan sonra ${open!.updatedBy ?? "başka biri"} kaydetti; sizin hâlinizi ayrı saklamak için yer yok (en fazla ${XSLT_DESIGN_MAX} tasarım). Kodunuz düzenleyicide duruyor: İndir ile saklayıp kullanmadığınız bir tasarımı silin.`
        : `En fazla ${XSLT_DESIGN_MAX} tasarım kaydedilebilir; önce kullanmadığınız bir tasarımı silin`);
    }
    const now = new Date().toISOString();
    const name = clash ? `${open!.name} (sizin değişikliğiniz)`.slice(0, 60)
      : gone ? designName(fd.get("acikAd")) || `Tasarım ${designs.length + 1}`
      : designName(fd.get("ad")) || `Tasarım ${designs.length + 1}`;
    const target: XsltDesign = asNew ? { id: newDesignId(), name, updatedAt: now, updatedBy: me.name } : { ...open!, updatedAt: now, updatedBy: me.name };
    await txSet(tx, xsltDesignKey(target.id, doc), text);
    await txSet(tx, designsKey(doc), asNew ? [...designs, target] : designs.map((d) => (d.id === target.id ? target : d)));
    if (makeActive && activeId !== target.id) await txSet(tx, activeKey(doc), target.id);
    return { target, asNew, clash, gone, other: open?.updatedBy, active: makeActive || activeId === target.id };
  }, doc));
  const { target, asNew, clash, gone, other, active } = r;
  await audit(me, "UPDATE", "Setting", { label: `${T.label} (XSLT) ${asNew ? "yeni kaydedildi" : "güncellendi"}: ${target.name} (${Math.round(xsltBytes(text) / 1000)} KB)${active ? `, ${T.on} kullanılıyor` : ""}${clash ? ", aynı anda değişiklik nedeniyle ayrı kaydedildi" : ""}` });
  const msg = clash
    ? `Bu tasarımı siz açtıktan sonra ${other ?? "başka biri"} kaydetti. Onun hâli korunuyor; sizinki "${target.name}" adıyla ayrı kaydedildi. Tasarımlar'dan karşılaştırıp istemediğinizi silebilirsiniz`
    : gone ? `Açtığınız tasarım siz düzenlerken silinmiş; kodunuz "${target.name}" adıyla yeni tasarım olarak kaydedildi`
    : `"${target.name}" kaydedildi`;
  return done(`${msg}${active ? (clash || gone ? `; ${T.on} bu kullanılıyor` : ` ve ${T.on} kullanılıyor`) : ""}`, `${XSLT_PAGE}?${T.q}tasarim=${target.id}#xslt-kod`);
}

/** [MÜŞTERİ 2026-12-18] Tasarımlar listesi: faturada kullan (aktif; id "varsayilan" = hazır şablon), adını değiştir (ad), sil (sil). Hazır şablon silinemez.
 *  [MADDE 4 2026-12-21] Liste kilitli okunur, aynı anda yapılan işlemler birbirini ezmez. */
export async function xsltDesignOp(fd: FormData) {
  const me = await xsltUser();
  const doc = docOf(fd), T = DOC_TXT[doc];
  // "faturada" → "Faturada"; "e-İrsaliyede", "e-Arşivde" küçük harfle başlar (marka yazımı), olduğu gibi kalır
  const On = T.on.startsWith("e-") ? T.on : T.on.charAt(0).toLocaleUpperCase("tr-TR") + T.on.slice(1);
  // Düğmeler op gönderir; "Adını değiştir" formu düğmesiz gönderildiği için islem alanını kullanır
  const op = String(fd.get("op") ?? fd.get("islem") ?? "");
  const id = String(fd.get("tasarimId") ?? "");
  if (!["aktif", "ad", "sil"].includes(op)) return fail("Geçersiz işlem");
  const name = designName(fd.get("ad"));
  if (op === "ad" && !name) return fail("Tasarım adı boş olamaz");
  const r = await attempt(() => withDesignList(async (tx, designs, activeId) => {
    if (op === "aktif" && id === "varsayilan") {
      await txSet(tx, activeKey(doc), null);
      return { label: `${On} ${T.base} kullanılıyor (XSLT tasarımı bırakıldı)`, msg: `${On} ${T.base} kullanılıyor`, kind: "UPDATE" as const };
    }
    const d = designs.find((x) => x.id === id);
    if (!d) throw new UserError("Tasarım bulunamadı (başka biri silmiş olabilir); sayfayı yenileyin");
    if (op === "aktif") {
      await txSet(tx, activeKey(doc), d.id);
      return { label: `${On} kullanılan XSLT tasarımı: ${d.name}`, msg: `${On} "${d.name}" kullanılıyor`, kind: "UPDATE" as const };
    }
    if (op === "ad") {
      await txSet(tx, designsKey(doc), designs.map((x) => (x.id === d.id ? { ...x, name } : x)));
      return { label: `${T.label}: XSLT tasarımının adı değişti: ${d.name} → ${name}`, msg: `Tasarımın adı "${name}" oldu`, kind: "UPDATE" as const };
    }
    await txSet(tx, designsKey(doc), designs.filter((x) => x.id !== d.id));
    await tx.setting.deleteMany({ where: { key: xsltDesignKey(d.id, doc) } });
    if (activeId === d.id) await txSet(tx, activeKey(doc), null);
    return {
      label: `${T.label}: XSLT tasarımı silindi: ${d.name}${activeId === d.id ? ` (${T.on} ${T.base} kullanılıyor)` : ""}`,
      msg: `"${d.name}" silindi${activeId === d.id ? `; ${T.on} ${T.base} kullanılıyor` : ""}`,
      kind: "DELETE" as const, path: `${XSLT_PAGE}?${T.q}mod=xslt#xslt-kod`,
    };
  }, doc));
  await audit(me, r.kind, "Setting", { label: r.label });
  return done(r.msg, "path" in r ? r.path : undefined);
}

/** [2026-12-21] e-İrsaliyeye görüntüleme şablonunu (XSLT) göm: açık / kapalı. e-İrsaliyede XSLT tasarımı kullanılıyorsa XSLT yetkisi gerekir. */
export async function saveDespatchEmbed(fd: FormData) {
  const me = await requirePerm("settings.general");
  const access = await xsltAccess(me);
  const on = !!fd.get("embedXslt");
  // Tasarım listesi kilidinde: etkin tasarım okuması ile yazma arasında başkası tasarım etkinleştiremez
  await attempt(() => withDesignList(async (tx, _d, activeId) => {
    if (activeId && access !== "ok") throw new UserError("e-İrsaliyede XSLT tasarımı kullanıldığı için bu ayar XSLT yetkisiyle değişir");
    await txSet(tx, DESPATCH_EMBED_KEY, on);
  }, "irsaliye"));
  await audit(me, "UPDATE", "Setting", { label: `e-İrsaliyeye tasarım (XSLT) gömme ${on ? "açıldı" : "kapatıldı"}` });
  return done(`e-İrsaliyeye tasarım gömme ${on ? "açık" : "kapalı"}`, `${XSLT_PAGE}?belge=irsaliye&mod=hazir`);
}

/** Kur farkı faturası (Wolvox: dövizli faturada tahsilat / ödeme kuru farklıysa). Fark TL'dir:
 *  ödenecek döviz tutarı × (yeni kur − fatura kuru). Fark KDV dahil kabul edilir, %20 KDV ile ayrılır.
 *  Satış faturasında kur artışı → müşteriye satış faturası taslağı; düşüş → müşterinin keseceği fatura için masraf taslağı.
 *  Alış faturasında tersi. Taslak açılır; kontrol edip kesmek / işlemek kullanıcıya kalır. */
export async function makeKurFarki(fd: FormData) {
  const me = await requirePerm("invoice.draft", "invoice.issue", "purchase.manage");
  const r = await attempt(async () => {
    const inv = await db.invoice.findUnique({ where: { id: str(fd, "id") }, include: { customer: { include: { addresses: { where: { isPrimary: true }, take: 1 } } } } });
    if (!inv || inv.currency === "TRY" || !inv.fxRate) throw new UserError("Kur farkı yalnız dövizli faturada hesaplanır");
    if (inv.docType ? !can(me, "purchase.manage") : !can(me, "invoice.draft", "invoice.issue")) throw new UserError("Bu belge için yetkiniz yok");
    if (inv.status !== "SENT" && !(inv.docType && inv.docNo)) throw new UserError("Önce faturayı kesin / işleyin");
    if (await db.invoice.findFirst({ where: { kurFarkiOfId: inv.id, status: { not: "CANCELLED" } }, select: { id: true } })) throw new UserError("Bu faturanın kur farkı faturası zaten açılmış");
    const newRate = Number(str(fd, "rate").replace(",", ".")) || (await rateOf(inv.currency)) || 0;
    if (!(newRate > 0)) throw new UserError("Kuru yazın");
    const t = totalsOf(inv.totals);
    const diff = Math.round(t.payable * (newRate - n(inv.fxRate)) * 100) / 100;
    if (Math.abs(diff) < 0.01) throw new UserError("Kur farkı yok");
    const sale = inv.direction === "GIDEN";
    const toUs = sale ? diff < 0 : diff > 0; // karşı taraf bize fatura keser → masraf taslağı
    const gross = Math.abs(diff), netAmt = Math.round((gross / 1.2) * 100) / 100;
    const line: ILine = { productId: null, name: `Kur farkı · ${inv.docNo ?? inv.invoiceNo ?? ""} (${inv.currency} ${n(inv.fxRate)} → ${newRate})`, quantity: 1, unitPrice: netAmt, vatRate: 20, discountPct: 0 };
    const tt = invTotals([line]);
    const { rows: _r, ...totals } = tt;
    const b = buyerOf(inv.customer);
    const base = {
      customerId: inv.customerId, buyerName: inv.buyerName ?? b.buyerName, buyerTaxNo: inv.buyerTaxNo ?? (b.buyerTaxNo || null), buyerTaxOffice: inv.buyerTaxOffice ?? (b.buyerTaxOffice || null), buyerAddress: inv.buyerAddress ?? (b.buyerAddress || null),
      lines: [line] as unknown as Prisma.InputJsonValue, totals, kurFarkiOfId: inv.id, projectId: inv.projectId, costCenterId: inv.costCenterId,
      note: `Kur farkı: ${inv.currency} ${t.payable.toFixed(2)} × (${newRate} − ${n(inv.fxRate)}) = ${diff.toFixed(2)} TL (KDV dahil)`, status: "DRAFT" as const, createdById: me.id,
    };
    const f = await db.$transaction(async (tx) => {
      const x = toUs
        ? await tx.invoice.create({ data: { ...base, direction: "GELEN", docType: "MASRAF", type: "SATIS", issuedAt: new Date(), expenseCategory: "Kur farkı" } })
        : await tx.invoice.create({ data: { ...base, direction: "GIDEN", type: "SATIS" } });
      await writeInvoiceLines(tx, x.id, [line]);
      return x;
    });
    await audit(me, "CREATE", "Invoice", { entityId: f.id, label: `Kur farkı taslağı · ${diff.toFixed(2)} TL`, customerId: inv.customerId });
    return { url: toUs ? `/fatura/alis/${f.id}` : `/fatura/${f.id}`, msg: toUs ? `Kur farkı ${gross.toFixed(2)} TL karşı tarafın lehine: masraf taslağı açıldı, gelen faturayı bununla işleyin` : `Kur farkı ${gross.toFixed(2)} TL: satış faturası taslağı açıldı` };
  });
  return done(r.msg, r.url);
}

/** Faturaya itiraz kaydı (alıcı itiraz etti / sonucu). e-Arşiv iptali entegratör portalından yapılır. */
export async function saveObjection(fd: FormData) {
  const me = await requirePerm("invoice.issue");
  const status = str(fd, "status");
  if (!["ACIK", "KABUL", "RED", ""].includes(status)) return fail("Durumu seçin");
  const note = optStr(fd, "note");
  if (status && !note) return fail("İtiraz açıklamasını yazın");
  await attempt(async () => {
    const inv = await db.invoice.findUnique({ where: { id: str(fd, "id") }, select: { id: true, status: true, invoiceNo: true, customerId: true, objectionAt: true } });
    if (!inv || inv.status === "DRAFT") throw new UserError("Yalnız kesilmiş faturaya itiraz kaydedilir");
    await db.invoice.update({ where: { id: inv.id }, data: status ? { objectionStatus: status, objectionNote: note, objectionAt: inv.objectionAt ?? new Date() } : { objectionStatus: null, objectionNote: null, objectionAt: null } });
    await audit(me, "UPDATE", "Invoice", { entityId: inv.id, label: `İtiraz ${status || "kaldırıldı"} · ${inv.invoiceNo ?? ""}`, customerId: inv.customerId });
  });
  return done("İtiraz kaydedildi");
}

/** [MÜŞTERİ 10b.18] Fatura WhatsApp'ta hazır mesaj + süreli PDF bağlantısıyla açıldı: kaydedilir. */
export async function logInvoiceWhatsApp(id: string, to: string | null) {
  const me = await requirePerm("invoice.view", "invoice.draft", "invoice.issue");
  const inv = await db.invoice.findUnique({ where: { id } });
  if (!inv) return;
  await db.docSendLog.create({ data: { refType: "Invoice", refId: inv.id, channel: "WHATSAPP", to: to ? to.replace(/\D/g, "").slice(0, 15) : null, status: "GONDERILDI", note: "WhatsApp'ta fatura bağlantısıyla açıldı", userId: me.id } });
  await audit(me, "UPDATE", "Invoice", { entityId: inv.id, label: `Fatura ${inv.invoiceNo ?? inv.docNo ?? ""} · WhatsApp'la paylaşıldı`, customerId: inv.customerId ?? undefined });
}
