"use server";
import { FEATURES } from "@/lib/features";
import type { Prisma, PaymentMethod, ProjectItemType } from "@prisma/client";
import { db } from "@/lib/db";
import { assertQty } from "@/lib/units";
import { requirePerm } from "@/lib/auth";
import { done, attempt, UserError } from "@/lib/action";
import { str, optStr, num, n, tl, parseDate, dayStart } from "@/lib/format";
import { audit } from "@/lib/audit";
import { applyStock, cashMove } from "@/lib/ledger";
import { ITEM_KIND, canAddKind, isExpense, PROJECT_STATUS, EXPENSE_TYPE, COST_CAT, PHASE_STATUS, COLLECTION_TYPE, BILL_STATUS, billNet, advanceBalance } from "@/lib/project";
import { takeDocNo } from "@/lib/doc-counter";
import { syncCari } from "@/lib/cari-core";
import { ensureProjectWarehouse, closeProjectWarehouseIfEmpty, projectStock, projectUnitCost } from "@/lib/project-stock";
import { moveSerials, parseCodes } from "@/lib/stockExtra";

type Tx = Prisma.TransactionClient;
const r2 = (v: number) => Math.round(v * 100) / 100;

/** "C:<kasa>" ya da "B:<banka>" */
async function source(v: string | null) {
  const [t, id] = (v ?? "").split(":");
  if (t === "C" && id && (await db.cashbox.findUnique({ where: { id }, select: { id: true } }))) return { cashboxId: id, bankAccountId: null, method: "CASH" as PaymentMethod };
  if (t === "B" && id && (await db.bankAccount.findUnique({ where: { id }, select: { id: true } }))) return { cashboxId: null, bankAccountId: id, method: "TRANSFER" as PaymentMethod };
  throw new UserError("Kasa ya da banka seçin");
}

/** [MÜŞTERİ 11a.2, 11a.6] proje kodu, sorumlu ve sözleşme bedeli */
async function cardFields(fd: FormData, selfId?: string) {
  const code = optStr(fd, "code")?.toUpperCase() ?? null;
  if (code && code.length > 30) throw new UserError("Proje kodu en çok 30 karakter");
  if (code && (await db.project.findFirst({ where: { code, ...(selfId ? { id: { not: selfId } } : {}) }, select: { id: true } }))) throw new UserError(`${code} kodu başka bir projede var`);
  const managerId = optStr(fd, "managerId");
  if (managerId && !(await db.user.findFirst({ where: { id: managerId, isActive: true }, select: { id: true } }))) throw new UserError("Sorumlu kişi bulunamadı");
  const contractAmount = r2(num(fd, "contractAmount"));
  if (contractAmount < 0) throw new UserError("Sözleşme bedeli eksi olamaz");
  return { code, managerId, contractAmount };
}

/** Proje kapanınca (tamamlandı / iptal) projeye ayrılan ve kullanılmayan stok serbest kalır. */
async function releaseReservations(tx: Tx, projectId: string) {
  if (!FEATURES.rezervasyon) return 0; // [MÜŞTERİ 2026-12-25] ayrılan stok kalktı; eski kayıtlara dokunulmaz
  const r = await tx.stockReservation.updateMany({ where: { refType: "Project", refId: projectId, status: "ACTIVE" }, data: { status: "RELEASED", closedAt: new Date() } });
  return r.count;
}

/** [MÜŞTERİ 11b.4] Projede ürün kullanılınca / satılınca projeye ayrılan stoktan düşer (aynı depo ya da depo seçilmeden ayrılan). */
async function consumeReservation(tx: Tx, projectId: string, productId: string, warehouseId: string, qty: number) {
  if (!FEATURES.rezervasyon) return;
  const rs = await tx.stockReservation.findMany({ where: { refType: "Project", refId: projectId, productId, status: "ACTIVE", OR: [{ warehouseId }, { warehouseId: null }] }, orderBy: [{ warehouseId: { sort: "desc", nulls: "last" } }, { createdAt: "asc" }] });
  let left = qty;
  for (const r of rs) {
    if (left <= 0.0005) break;
    const have = n(r.quantity), take = Math.min(have, left);
    if (take >= have - 0.0005) await tx.stockReservation.update({ where: { id: r.id }, data: { status: "USED", closedAt: new Date() } });
    else {
      await tx.stockReservation.update({ where: { id: r.id }, data: { quantity: Math.round((have - take) * 1000) / 1000 } });
      await tx.stockReservation.create({ data: { productId: r.productId, warehouseId: r.warehouseId, quantity: take, refType: r.refType, refId: r.refId, refLabel: r.refLabel, customerId: r.customerId, note: "Projede kullanıldı", userId: r.userId, status: "USED", closedAt: new Date() } });
    }
    left -= take;
  }
}

export async function createProject(fd: FormData) {
  const me = await requirePerm("projects.manage");
  const id = await attempt(async () => {
    const c = await db.customer.findFirst({ where: { id: str(fd, "customerId"), deletedAt: null } });
    if (!c) throw new UserError("Ana müşteriyi seçin");
    const name = str(fd, "name");
    if (!name) throw new UserError("Proje adını girin");
    const startDate = parseDate(str(fd, "startDate"));
    if (!startDate) throw new UserError("Başlangıç tarihini girin");
    const endDate = parseDate(str(fd, "endDate"));
    if (endDate && endDate < startDate) throw new UserError("Bitiş tarihi başlangıçtan önce olamaz");
    const card = await cardFields(fd);
    const p = await db.$transaction(async (tx) => {
      const code = card.code ?? (await takeDocNo(tx, "PROJE", { taken: async (no) => !!(await tx.project.findFirst({ where: { code: no }, select: { id: true } })) }));
      const pr = await tx.project.create({ data: { customerId: c.id, name, startDate, endDate, description: optStr(fd, "description"), createdById: me.id, ...card, code } });
      await ensureProjectWarehouse(tx, pr);
      return pr;
    });
    await audit(me, "CREATE", "Project", { entityId: p.id, label: `Proje: ${name}`, customerId: c.id });
    return p.id;
  });
  return done("Proje oluşturuldu", `/projeler/${id}`);
}

export async function updateProject(fd: FormData) {
  const me = await requirePerm("projects.manage");
  const msg = await attempt(async () => {
    const p = await db.project.findUnique({ where: { id: str(fd, "id") } });
    if (!p) throw new UserError("Proje bulunamadı");
    const name = str(fd, "name"), startDate = parseDate(str(fd, "startDate")), endDate = parseDate(str(fd, "endDate"));
    const status = str(fd, "status") as keyof typeof PROJECT_STATUS;
    if (!name) throw new UserError("Proje adını girin");
    if (!startDate) throw new UserError("Başlangıç tarihini girin");
    if (endDate && endDate < startDate) throw new UserError("Bitiş tarihi başlangıçtan önce olamaz");
    if (!PROJECT_STATUS[status]) throw new UserError("Durum seçin");
    const card = await cardFields(fd, p.id);
    let released = 0, stockLeft = false;
    await db.$transaction(async (tx) => {
      const up = await tx.project.update({ where: { id: p.id }, data: { name, startDate, endDate, status: status as never, description: optStr(fd, "description"), managerId: card.managerId, contractAmount: card.contractAmount, ...(card.code ? { code: card.code } : {}) } });
      if (status !== "DEVAM") released = await releaseReservations(tx, p.id);
      // proje deposu: devam eden projede açık; kapanınca boşsa listelerden kalkar
      const whId = await ensureProjectWarehouse(tx, up);
      if (status !== "DEVAM" && !(await closeProjectWarehouseIfEmpty(tx, p.id))) stockLeft = !!(await tx.stockLevel.findFirst({ where: { warehouseId: whId, NOT: { quantity: 0 } }, select: { id: true } }));
      await syncCari(tx, "Project", p.id);
    });
    const changes = [
      ...(p.name !== name ? [{ field: "name", label: "Proje adı", before: p.name, after: name }] : []),
      ...(p.status !== status ? [{ field: "status", label: "Durum", before: PROJECT_STATUS[p.status], after: PROJECT_STATUS[status] }] : []),
      ...(n(p.contractAmount) !== card.contractAmount ? [{ field: "contractAmount", label: "Sözleşme bedeli", before: tl(p.contractAmount), after: tl(card.contractAmount) }] : []),
      ...(card.code && p.code !== card.code ? [{ field: "code", label: "Proje kodu", before: p.code ?? "", after: card.code }] : []),
      ...((p.managerId ?? null) !== card.managerId ? [{ field: "managerId", label: "Sorumlu", before: p.managerId ?? "", after: card.managerId ?? "" }] : []),
    ];
    await audit(me, "UPDATE", "Project", { entityId: p.id, label: `Proje: ${name}`, customerId: p.customerId, changes });
    return { released, stockLeft };
  }).then(({ released, stockLeft }) => [
    "Kaydedildi",
    released ? `projeye ayrılan ${released} stok kaydı serbest bırakıldı` : "",
    stockLeft ? "proje deposunda mal kaldı; Proje deposu bölümünden kullanıldı sayın ya da depoya geri gönderin" : "",
  ].filter(Boolean).join("; "));
  return done(msg);
}

export async function deleteProject(fd: FormData) {
  const me = await requirePerm("projects.delete");
  await attempt(async () => {
    const p = await db.project.findUnique({ where: { id: str(fd, "id") }, include: { _count: { select: { items: true, collections: true, progressBills: true, ledgerAllocations: true } } } });
    if (!p) throw new UserError("Proje bulunamadı");
    if (p._count.ledgerAllocations) throw new UserError(`Bu projeye ${p._count.ledgerAllocations} gider dağıtılmış; önce Gelir / gider kaleminden dağıtımı değiştirin`);
    if (p._count.items || p._count.collections || p._count.progressBills) throw new UserError("Kalemi, tahsilatı ya da hakedişi olan proje silinmez; önce onları silin");
    const wh = await db.warehouse.findUnique({ where: { projectId: p.id }, select: { id: true, _count: { select: { movements: true } } } });
    if (wh?._count.movements) throw new UserError("Proje deposunda stok hareketi var; proje silinmez, durumunu İptal yapın");
    await db.$transaction(async (tx) => {
      await releaseReservations(tx, p.id);
      if (wh) { await tx.stockLevel.deleteMany({ where: { warehouseId: wh.id } }); await tx.productLocation.deleteMany({ where: { warehouseId: wh.id } }); await tx.warehouse.delete({ where: { id: wh.id } }); }
      await tx.project.delete({ where: { id: p.id } });
      await syncCari(tx, "Project", p.id);
    });
    await audit(me, "DELETE", "Project", { entityId: p.id, label: `Proje: ${p.name}`, customerId: p.customerId });
  });
  return done("Proje silindi", "/projeler");
}

export async function addProjectItem(fd: FormData) {
  const me = await requirePerm("projects.manage");
  await attempt(async () => {
    const p = await db.project.findUnique({ where: { id: str(fd, "projectId") } });
    if (!p) throw new UserError("Proje bulunamadı");
    const kind = str(fd, "kind");
    if (!canAddKind(kind)) throw new UserError("Kalem türü geçersiz");
    const qty = num(fd, "quantity") || 1;
    if (!(qty > 0)) throw new UserError("Miktar sıfırdan büyük olmalı");
    const qtyProduct = optStr(fd, "productId");
    if (qtyProduct && (kind === "PRODUCT_SALE" || kind === "PRODUCT_USE")) await assertQty(db, qtyProduct, qty);
    if (p.status !== "DEVAM") throw new UserError("Kapanmış projeye kalem eklenmez; önce durumu Devam ediyor yapın");
    const date = parseDate(str(fd, "date")) ?? new Date();
    const note = optStr(fd, "note");
    const phaseId = optStr(fd, "phaseId");
    if (phaseId && !(await db.projectPhase.findFirst({ where: { id: phaseId, projectId: p.id }, select: { id: true } }))) throw new UserError("Aşama bulunamadı");
    const et = optStr(fd, "expenseType");
    const expenseType = isExpense(kind) && et && EXPENSE_TYPE[et] ? et : null;
    let data: Prisma.ProjectItemUncheckedCreateInput;
    if (kind === "PRODUCT_SALE" || kind === "PRODUCT_USE") {
      const prod = await db.product.findFirst({ where: { id: str(fd, "productId"), deletedAt: null } });
      if (!prod) throw new UserError("Ürün seçin");
      const wh = await db.warehouse.findUnique({ where: { id: str(fd, "warehouseId") } });
      if (!wh) throw new UserError("Hangi depodan düşeceğini seçin");
      // [MÜŞTERİ proje deposu] başka projenin deposundan düşülmez; kendi deposunda olandan fazlası kullanılmaz
      if (wh.type === "PROJE" && wh.projectId !== p.id) throw new UserError(`${wh.name} başka bir projenin deposu`);
      if (wh.projectId === p.id) {
        const have = n((await db.stockLevel.aggregate({ where: { warehouseId: wh.id, productId: prod.id, owner: "FIRMA" }, _sum: { quantity: true } }))._sum.quantity);
        if (qty > have + 0.0005) throw new UserError(`Projede bekleyen ${prod.name} ${have.toLocaleString("tr-TR")}; fazlası için \"Hangi depodan düşsün?\" kutusunda başka depo seçin`);
      }
      const price = kind === "PRODUCT_SALE" ? (str(fd, "unitPrice") ? num(fd, "unitPrice") : n(prod.salePrice ?? 0)) : 0;
      if (price < 0) throw new UserError("Fiyat eksi olamaz");
      // gider: o tarihe kadarki ortalama alış maliyeti (KDV hariç), yoksa kartındaki alış fiyatı
      const unitCost = await projectUnitCost(db, prod.id, date, prod.purchasePrice);
      data = { projectId: p.id, kind: kind as ProjectItemType, productId: prod.id, warehouseId: wh.id, title: prod.name, quantity: qty, unitPrice: r2(price), unitCost, date, note, createdById: me.id };
    } else {
      const title = str(fd, "title");
      const amount = num(fd, "unitPrice");
      if (!title) throw new UserError("Açıklama girin");
      if (!(amount > 0)) throw new UserError("Tutarı girin");
      const supplier = optStr(fd, "supplier");
      data = { projectId: p.id, kind: kind as ProjectItemType, title, supplier, quantity: qty, unitPrice: r2(amount), date, note, createdById: me.id };
    }
    const paid = isExpense(kind) && str(fd, "paid") === "on";
    const src = paid ? await source(optStr(fd, "source")) : null;
    await db.$transaction(async (tx) => {
      const it = await tx.projectItem.create({ data: { ...data, phaseId, expenseType, paid, paidFromCashboxId: src?.cashboxId ?? null, paidFromBankId: src?.bankAccountId ?? null } });
      if (it.productId && it.warehouseId) {
        await applyStock(tx, { productId: it.productId, warehouseId: it.warehouseId, quantity: -qty, kind: "OUT", refType: "ProjectItem", refId: it.id, note: `Proje: ${p.name}`, userId: me.id });
        await consumeReservation(tx, p.id, it.productId, it.warehouseId, qty);
      }
      if (src) await cashMove(tx, { cashboxId: src.cashboxId, bankAccountId: src.bankAccountId, amount: -r2(qty * n(it.unitPrice)), method: src.method, kind: "PROJE", refType: "ProjectItem", refId: it.id, note: `Proje: ${p.name} · ${it.title}`, userId: me.id });
      await syncCari(tx, "Project", p.id);
    });
    await audit(me, "UPDATE", "Project", { entityId: p.id, label: `Proje: ${p.name} · ${ITEM_KIND[kind].label} eklendi`, customerId: p.customerId });
  });
  return done("Eklendi");
}

async function payMove(tx: Tx, it: { id: string; quantity: Prisma.Decimal; unitPrice: Prisma.Decimal; title: string | null; paidFromCashboxId: string | null; paidFromBankId: string | null }, sign: 1 | -1, userId: string, label: string) {
  await cashMove(tx, { cashboxId: it.paidFromCashboxId, bankAccountId: it.paidFromBankId, amount: sign * r2(n(it.quantity) * n(it.unitPrice)), method: it.paidFromBankId ? "TRANSFER" : "CASH", kind: sign < 0 ? "PROJE" : "IADE", refType: "ProjectItem", refId: it.id, note: label, userId });
}

export async function setProjectItemPaid(fd: FormData) {
  const me = await requirePerm("projects.manage");
  const pay = str(fd, "paid") === "1";
  await attempt(async () => {
    const it = await db.projectItem.findUnique({ where: { id: str(fd, "id") }, include: { project: true } });
    if (!it || !isExpense(it.kind)) throw new UserError("Kalem bulunamadı");
    if (it.paid === pay) return;
    const src = pay ? await source(optStr(fd, "source")) : null;
    await db.$transaction(async (tx) => {
      if (pay) {
        const u = await tx.projectItem.update({ where: { id: it.id }, data: { paid: true, paidFromCashboxId: src!.cashboxId, paidFromBankId: src!.bankAccountId } });
        await payMove(tx, u, -1, me.id, `Proje: ${it.project.name} · ${it.title}`);
      } else {
        await payMove(tx, it, 1, me.id, `Proje: ${it.project.name} · ${it.title} ödemesi geri alındı`);
        await tx.projectItem.update({ where: { id: it.id }, data: { paid: false, paidFromCashboxId: null, paidFromBankId: null } });
      }
    });
    await audit(me, "UPDATE", "Project", { entityId: it.projectId, label: `Proje: ${it.project.name} · ${it.title} ${pay ? "ödendi" : "ödemesi geri alındı"}`, customerId: it.project.customerId });
  });
  return done(pay ? "Ödendi olarak işaretlendi" : "Ödeme geri alındı, para kasaya / bankaya döndü");
}

export async function deleteProjectItem(fd: FormData) {
  const me = await requirePerm("projects.delete");
  await attempt(async () => {
    const it = await db.projectItem.findUnique({ where: { id: str(fd, "id") }, include: { project: true } });
    if (!it) throw new UserError("Kalem bulunamadı");
    const inv = await db.invoiceLine.findFirst({ where: { source: `PRJ:${it.id}`, invoice: { status: { in: ["SENT", "ERROR"] } } }, select: { invoice: { select: { docNo: true, invoiceNo: true } } } });
    if (inv) throw new UserError(`Kalem ${inv.invoice.docNo ?? inv.invoice.invoiceNo ?? ""} faturasında kesildi; önce faturayı iptal edin`);
    await db.$transaction(async (tx) => {
      if (it.productId && it.warehouseId) await applyStock(tx, { productId: it.productId, warehouseId: it.warehouseId, quantity: n(it.quantity), kind: "IN", refType: "ProjectItem", refId: it.id, note: `Proje: ${it.project.name} · kalem silindi`, userId: me.id });
      if (it.paid) await payMove(tx, it, 1, me.id, `Proje: ${it.project.name} · ${it.title} silindi`);
      await tx.projectItem.delete({ where: { id: it.id } });
      await syncCari(tx, "Project", it.projectId);
    });
    await audit(me, "DELETE", "ProjectItem", { entityId: it.id, label: `Proje: ${it.project.name} · ${ITEM_KIND[it.kind].label}: ${it.title}`, customerId: it.project.customerId });
  });
  return done("Kalem silindi");
}

export async function addProjectCollection(fd: FormData) {
  const me = await requirePerm("projects.manage");
  await attempt(async () => {
    const p = await db.project.findUnique({ where: { id: str(fd, "projectId") } });
    if (!p) throw new UserError("Proje bulunamadı");
    const amount = r2(num(fd, "amount"));
    if (!(amount > 0)) throw new UserError("Tutarı girin");
    const src = await source(optStr(fd, "source"));
    const date = parseDate(str(fd, "date")) ?? new Date();
    const note = optStr(fd, "note");
    const type = COLLECTION_TYPE[str(fd, "type")] ? str(fd, "type") : "DIGER";
    let progressBillId: string | null = null;
    if (type === "HAKEDIS" && optStr(fd, "progressBillId")) {
      const b = await db.projectProgressBill.findFirst({ where: { id: str(fd, "progressBillId"), projectId: p.id }, include: { collections: { select: { amount: true } } } });
      if (!b || b.status !== "ONAYLI") throw new UserError("Onaylı hakediş seçin");
      const rest = billNet(b) - b.collections.reduce((a, c) => a + n(c.amount), 0);
      if (amount > rest + 0.004) throw new UserError(`Hakediş ${b.billNo} için kalan ${tl(rest)}; daha fazlası girilmez`);
      progressBillId = b.id;
    }
    await db.$transaction(async (tx) => {
      const c = await tx.projectCollection.create({ data: { projectId: p.id, amount, date, cashboxId: src.cashboxId, bankAccountId: src.bankAccountId, note, type, progressBillId, createdById: me.id } });
      await cashMove(tx, { cashboxId: src.cashboxId, bankAccountId: src.bankAccountId, amount, method: src.method, kind: "TAHSILAT", refType: "ProjectCollection", refId: c.id, note: `Proje: ${p.name}${note ? ` · ${note}` : ""}`, userId: me.id });
      await syncCari(tx, "Project", p.id);
    });
    await audit(me, "UPDATE", "Project", { entityId: p.id, label: `Proje: ${p.name} · ${COLLECTION_TYPE[type].toLowerCase()} ${tl(amount)}`, customerId: p.customerId });
  });
  return done("Tahsilat eklendi");
}

export async function deleteProjectCollection(fd: FormData) {
  const me = await requirePerm("projects.delete");
  await attempt(async () => {
    const c = await db.projectCollection.findUnique({ where: { id: str(fd, "id") }, include: { project: true } });
    if (!c) throw new UserError("Tahsilat bulunamadı");
    await db.$transaction(async (tx) => {
      await cashMove(tx, { cashboxId: c.cashboxId, bankAccountId: c.bankAccountId, amount: -n(c.amount), method: c.bankAccountId ? "TRANSFER" : "CASH", kind: "IADE", refType: "ProjectCollection", refId: c.id, note: `Proje: ${c.project.name} · tahsilat silindi`, userId: me.id });
      await tx.projectCollection.delete({ where: { id: c.id } });
      await syncCari(tx, "Project", c.projectId);
    });
    await audit(me, "DELETE", "ProjectCollection", { entityId: c.id, label: `Proje: ${c.project.name} · tahsilat ${tl(c.amount)}`, customerId: c.project.customerId });
  });
  return done("Tahsilat silindi");
}

// ───────── [MÜŞTERİ 11a.7] bütçe ─────────
export async function addBudgetLine(fd: FormData) {
  const me = await requirePerm("projects.manage");
  await attempt(async () => {
    const p = await db.project.findUnique({ where: { id: str(fd, "projectId") } });
    if (!p) throw new UserError("Proje bulunamadı");
    const category = str(fd, "category");
    if (!COST_CAT[category]) throw new UserError("Gider türünü seçin");
    const amount = r2(num(fd, "amount"));
    if (!(amount > 0)) throw new UserError("Tutarı girin");
    const b = await db.projectBudgetLine.create({ data: { projectId: p.id, category, amount, note: optStr(fd, "note") } });
    await audit(me, "UPDATE", "Project", { entityId: p.id, label: `Proje: ${p.name} · bütçe ${COST_CAT[category]} ${tl(amount)}`, customerId: p.customerId, changes: [{ field: "budget", label: "Bütçe", before: "", after: `${COST_CAT[category]} ${tl(amount)}` }] });
    return b.id;
  });
  return done("Bütçe satırı eklendi");
}

export async function deleteBudgetLine(fd: FormData) {
  const me = await requirePerm("projects.manage");
  await attempt(async () => {
    const b = await db.projectBudgetLine.findUnique({ where: { id: str(fd, "id") }, include: { project: true } });
    if (!b) throw new UserError("Bütçe satırı bulunamadı");
    await db.projectBudgetLine.delete({ where: { id: b.id } });
    await audit(me, "UPDATE", "Project", { entityId: b.projectId, label: `Proje: ${b.project.name} · bütçe satırı silindi (${COST_CAT[b.category] ?? b.category} ${tl(b.amount)})`, customerId: b.project.customerId });
  });
  return done("Bütçe satırı silindi");
}

// ───────── [MÜŞTERİ 11a.8] aşamalar ─────────
export async function savePhase(fd: FormData) {
  const me = await requirePerm("projects.manage");
  await attempt(async () => {
    const id = optStr(fd, "id");
    const prev = id ? await db.projectPhase.findUnique({ where: { id }, include: { project: true } }) : null;
    if (id && !prev) throw new UserError("Aşama bulunamadı");
    const p = prev?.project ?? (await db.project.findUnique({ where: { id: str(fd, "projectId") } }));
    if (!p) throw new UserError("Proje bulunamadı");
    const name = str(fd, "name");
    if (!name) throw new UserError("Aşama adını girin");
    const status = PHASE_STATUS[str(fd, "status")] ? str(fd, "status") : "BEKLIYOR";
    const plannedStart = parseDate(str(fd, "plannedStart")), plannedEnd = parseDate(str(fd, "plannedEnd"));
    let actualStart = parseDate(str(fd, "actualStart")), actualEnd = parseDate(str(fd, "actualEnd"));
    if (plannedStart && plannedEnd && plannedEnd < plannedStart) throw new UserError("Planlanan bitiş başlangıçtan önce olamaz");
    let percent = Math.round(num(fd, "percent"));
    if (percent < 0 || percent > 100) throw new UserError("Tamamlanma yüzdesi 0 ile 100 arasında olmalı");
    const today = dayStart(); // İstanbul bugünü
    if (status === "TAMAM") { percent = 100; actualEnd ??= today; actualStart ??= plannedStart ?? actualEnd; }
    if (status === "DEVAM") actualStart ??= today;
    if (actualStart && actualEnd && actualEnd < actualStart) throw new UserError("Gerçek bitiş başlangıçtan önce olamaz");
    const sort = str(fd, "sort") ? Math.round(num(fd, "sort")) : prev?.sort ?? (await db.projectPhase.count({ where: { projectId: p.id } })) + 1;
    const data = { name, status, plannedStart, plannedEnd, actualStart, actualEnd, percent, sort, note: optStr(fd, "note") };
    if (prev) await db.projectPhase.update({ where: { id: prev.id }, data });
    else await db.projectPhase.create({ data: { ...data, projectId: p.id } });
    const changes = prev ? [
      ...(prev.status !== status ? [{ field: "phase", label: `Aşama ${name}`, before: PHASE_STATUS[prev.status], after: PHASE_STATUS[status] }] : []),
      ...(prev.percent !== percent ? [{ field: "percent", label: `Aşama ${name} yüzde`, before: String(prev.percent), after: String(percent) }] : []),
    ] : [];
    await audit(me, "UPDATE", "Project", { entityId: p.id, label: `Proje: ${p.name} · aşama ${prev ? "güncellendi" : "eklendi"}: ${name}`, customerId: p.customerId, changes });
  });
  return done("Aşama kaydedildi");
}

export async function deletePhase(fd: FormData) {
  const me = await requirePerm("projects.manage");
  await attempt(async () => {
    const ph = await db.projectPhase.findUnique({ where: { id: str(fd, "id") }, include: { project: true } });
    if (!ph) throw new UserError("Aşama bulunamadı");
    await db.projectPhase.delete({ where: { id: ph.id } });
    await audit(me, "UPDATE", "Project", { entityId: ph.projectId, label: `Proje: ${ph.project.name} · aşama silindi: ${ph.name}`, customerId: ph.project.customerId });
  });
  return done("Aşama silindi; bağlı kalemler aşamasız kaldı");
}

export async function setItemPhase(fd: FormData) {
  const me = await requirePerm("projects.manage");
  await attempt(async () => {
    const it = await db.projectItem.findUnique({ where: { id: str(fd, "id") }, include: { project: true } });
    if (!it) throw new UserError("Kalem bulunamadı");
    const phaseId = optStr(fd, "phaseId");
    if (phaseId && !(await db.projectPhase.findFirst({ where: { id: phaseId, projectId: it.projectId }, select: { id: true } }))) throw new UserError("Aşama bulunamadı");
    await db.projectItem.update({ where: { id: it.id }, data: { phaseId } });
    await audit(me, "UPDATE", "ProjectItem", { entityId: it.id, label: `Proje: ${it.project.name} · ${it.title} aşaması değişti`, customerId: it.project.customerId });
  });
  return done("Kaydedildi");
}

// ───────── [MÜŞTERİ 11b.10, 11b.11] proje hakedişi ─────────
export async function createProgressBill(fd: FormData) {
  const me = await requirePerm("projects.manage");
  const no = await attempt(async () => {
    const p = await db.project.findUnique({ where: { id: str(fd, "projectId") }, include: { collections: { select: { type: true, amount: true } }, progressBills: { select: { status: true, advanceDeduction: true, workAmount: true } } } });
    if (!p) throw new UserError("Proje bulunamadı");
    if (p.status === "IPTAL") throw new UserError("İptal edilmiş projeye hakediş yazılmaz");
    const date = parseDate(str(fd, "date")) ?? new Date();
    const periodStart = parseDate(str(fd, "periodStart")), periodEnd = parseDate(str(fd, "periodEnd"));
    if (periodStart && periodEnd && periodEnd < periodStart) throw new UserError("Dönem bitişi başlangıçtan önce olamaz");
    const pctRaw = str(fd, "percent") ? num(fd, "percent") : null;
    if (pctRaw != null && (pctRaw <= 0 || pctRaw > 100)) throw new UserError("Yüzde 0 ile 100 arasında olmalı");
    let workAmount = r2(num(fd, "workAmount"));
    if (!(workAmount > 0) && pctRaw != null) {
      if (!(n(p.contractAmount) > 0)) throw new UserError("Yüzdeyle hesap için önce projeye sözleşme bedeli girin ya da tutarı yazın");
      workAmount = r2(n(p.contractAmount) * pctRaw / 100);
    }
    if (!(workAmount > 0)) throw new UserError("Bu dönem yapılan işin tutarını ya da sözleşme yüzdesini girin");
    const advanceDeduction = r2(num(fd, "advanceDeduction")), retention = r2(num(fd, "retention")), otherDeduction = r2(num(fd, "otherDeduction"));
    if (advanceDeduction < 0 || retention < 0 || otherDeduction < 0) throw new UserError("Kesintiler eksi olamaz");
    const bal = advanceBalance(p.collections, p.progressBills);
    if (advanceDeduction > bal + 0.004) throw new UserError(`Avans bakiyesi ${tl(bal)}; mahsup daha fazla olamaz`);
    if (billNet({ workAmount, advanceDeduction, retention, otherDeduction }) < 0) throw new UserError("Kesintiler yapılan iş tutarını aşıyor");
    const billed = p.progressBills.filter((b) => b.status !== "IPTAL").reduce((a, b) => a + n(b.workAmount), 0);
    const b = await db.$transaction(async (tx) => {
      const billNo = await takeDocNo(tx, "PROJE_HAKEDIS", { taken: async (x) => !!(await tx.projectProgressBill.findFirst({ where: { billNo: x }, select: { id: true } })) });
      if (!billNo) throw new UserError("Hakediş numara sayacı yok (Ayarlar > Belge numaraları)");
      return tx.projectProgressBill.create({ data: { billNo, projectId: p.id, date, periodStart, periodEnd, percent: pctRaw, workAmount, advanceDeduction, retention, otherDeduction, note: optStr(fd, "note"), createdById: me.id } });
    });
    await audit(me, "CREATE", "ProjectProgressBill", { entityId: b.id, label: `Proje: ${p.name} · hakediş ${b.billNo} ${tl(workAmount)}`, customerId: p.customerId });
    const over = n(p.contractAmount) > 0 && billed + workAmount > n(p.contractAmount) + 0.004;
    return `Hakediş ${b.billNo} taslak olarak yazıldı${over ? `; hakedişler toplamı sözleşme bedelini (${tl(p.contractAmount)}) aşıyor` : ""}`;
  });
  return done(no);
}

export async function setProgressBillStatus(fd: FormData) {
  const me = await requirePerm("projects.manage");
  const status = str(fd, "status");
  await attempt(async () => {
    if (!BILL_STATUS[status]) throw new UserError("Durum geçersiz");
    const b = await db.projectProgressBill.findUnique({ where: { id: str(fd, "id") }, include: { project: { include: { collections: { select: { type: true, amount: true } }, progressBills: { select: { id: true, status: true, advanceDeduction: true } } } }, _count: { select: { collections: true } } } });
    if (!b) throw new UserError("Hakediş bulunamadı");
    if (b.status === status) return;
    if (b.status === "IPTAL") throw new UserError("İptal edilen hakediş geri açılmaz; yenisini yazın");
    if (status !== "ONAYLI" && b._count.collections) throw new UserError("Tahsilatı bağlı hakediş geri alınmaz; önce tahsilatı silin");
    if (status !== "ONAYLI" && b.invoiceId) {
      const inv = await db.invoice.findUnique({ where: { id: b.invoiceId }, select: { status: true, docNo: true, invoiceNo: true } });
      if (inv && inv.status !== "CANCELLED") throw new UserError(`Hakediş ${inv.docNo ?? inv.invoiceNo ?? ""} faturasında; önce faturayı iptal edin`);
    }
    if (status === "ONAYLI") {
      const others = b.project.progressBills.filter((x) => x.id !== b.id);
      const bal = advanceBalance(b.project.collections, others);
      if (n(b.advanceDeduction) > bal + 0.004) throw new UserError(`Avans bakiyesi ${tl(bal)}; bu hakedişteki mahsup (${tl(b.advanceDeduction)}) onaylanamaz`);
    }
    await db.projectProgressBill.update({ where: { id: b.id }, data: { status } });
    await audit(me, "UPDATE", "ProjectProgressBill", { entityId: b.id, label: `Proje: ${b.project.name} · hakediş ${b.billNo}`, customerId: b.project.customerId, changes: [{ field: "status", label: "Durum", before: BILL_STATUS[b.status], after: BILL_STATUS[status] }] });
  });
  return done(status === "ONAYLI" ? "Hakediş onaylandı" : status === "IPTAL" ? "Hakediş iptal edildi" : "Hakediş taslağa alındı");
}

export async function deleteProgressBill(fd: FormData) {
  const me = await requirePerm("projects.delete");
  await attempt(async () => {
    const b = await db.projectProgressBill.findUnique({ where: { id: str(fd, "id") }, include: { project: true, _count: { select: { collections: true } } } });
    if (!b) throw new UserError("Hakediş bulunamadı");
    if (b.status === "ONAYLI") throw new UserError("Onaylı hakediş silinmez; önce taslağa alın ya da iptal edin");
    if (b._count.collections) throw new UserError("Tahsilatı bağlı hakediş silinmez");
    await db.projectProgressBill.delete({ where: { id: b.id } });
    await audit(me, "DELETE", "ProjectProgressBill", { entityId: b.id, label: `Proje: ${b.project.name} · hakediş ${b.billNo}`, customerId: b.project.customerId });
  });
  return done("Hakediş silindi");
}

// ───────── [MÜŞTERİ proje deposu] projeye stok aktarma, geri gönderme, kalanı kullanıldı sayma, hedef kâr oranı ─────────

/** Depodan proje deposuna transfer (Wolvox Depo Transferi): projeye ayrılan mal fiziken projeye geçer, başka işte kullanılmaz. */
export async function transferToProject(fd: FormData) {
  const me = await requirePerm("projects.manage");
  const msg = await attempt(async () => {
    const p = await db.project.findUnique({ where: { id: str(fd, "projectId") } });
    if (!p) throw new UserError("Proje bulunamadı");
    if (p.status !== "DEVAM") throw new UserError("Kapanmış projeye stok aktarılmaz; önce durumu Devam ediyor yapın");
    const q = num(fd, "quantity");
    if (!(q > 0)) throw new UserError("Miktar sıfırdan büyük olmalı");
    const prod = await db.product.findFirst({ where: { id: str(fd, "productId"), deletedAt: null } });
    if (!prod) throw new UserError("Ürün seçin");
    await assertQty(db, prod.id, q, prod.name);
    const from = await db.warehouse.findFirst({ where: { id: str(fd, "fromWarehouseId"), isActive: true } });
    if (!from) throw new UserError("Hangi depodan aktarılacağını seçin");
    if (from.type === "PROJE") throw new UserError("Proje deposundan başka projeye doğrudan aktarılmaz; önce ana depoya geri gönderin");
    const codes = parseCodes(str(fd, "serials"));
    if (!prod.trackMode && codes.length) throw new UserError("Bu ürün seri / lot ile izlenmiyor; numaraları silin");
    const have = n((await db.stockLevel.aggregate({ where: { warehouseId: from.id, productId: prod.id, owner: "FIRMA" }, _sum: { quantity: true } }))._sum.quantity);
    if (q > have + 0.0005) throw new UserError(`${from.name} içinde ${prod.name} ${have.toLocaleString("tr-TR")} var`);
    await db.$transaction(async (tx) => {
      const to = await ensureProjectWarehouse(tx, p);
      const note = optStr(fd, "note");
      const a = await applyStock(tx, { productId: prod.id, warehouseId: from.id, quantity: -q, kind: "TRANSFER", refType: "ProjectTransfer", refId: p.id, note: note ?? `Projeye aktarıldı → ${p.code ?? p.name}`, userId: me.id });
      const b = await applyStock(tx, { productId: prod.id, warehouseId: to, quantity: q, kind: "TRANSFER", refType: "ProjectTransfer", refId: p.id, note: note ?? `Projeye aktarıldı ← ${from.name}`, userId: me.id });
      if (prod.trackMode) await moveSerials(tx, { productId: prod.id, trackMode: prod.trackMode, codes, qty: q, from: { warehouseId: from.id, movementId: a }, to: { warehouseId: to, movementId: b } });
    });
    await audit(me, "UPDATE", "Project", { entityId: p.id, label: `Proje: ${p.name} · ${prod.name} × ${q} sahaya gönderildi (${from.name})`, customerId: p.customerId });
    return `${prod.name} × ${q.toLocaleString("tr-TR")} sahaya gönderildi`;
  });
  return done(msg);
}

/** Proje deposundan bir depoya geri gönderme (kullanılmayan mal). */
export async function returnFromProject(fd: FormData) {
  const me = await requirePerm("projects.manage");
  const msg = await attempt(async () => {
    const p = await db.project.findUnique({ where: { id: str(fd, "projectId") } });
    if (!p) throw new UserError("Proje bulunamadı");
    const wh = await db.warehouse.findUnique({ where: { projectId: p.id } });
    if (!wh) throw new UserError("Projenin deposu yok");
    const q = num(fd, "quantity");
    if (!(q > 0)) throw new UserError("Miktar sıfırdan büyük olmalı");
    const prod = await db.product.findFirst({ where: { id: str(fd, "productId") } });
    if (!prod) throw new UserError("Ürün seçin");
    const to = await db.warehouse.findFirst({ where: { id: str(fd, "toWarehouseId"), isActive: true } });
    if (!to || to.type === "PROJE") throw new UserError("Geri gönderilecek depoyu seçin");
    const have = n((await db.stockLevel.aggregate({ where: { warehouseId: wh.id, productId: prod.id, owner: "FIRMA" }, _sum: { quantity: true } }))._sum.quantity);
    if (q > have + 0.0005) throw new UserError(`Proje deposunda ${prod.name} ${have.toLocaleString("tr-TR")} var`);
    const codes = parseCodes(str(fd, "serials"));
    if (!prod.trackMode && codes.length) throw new UserError("Bu ürün seri / lot ile izlenmiyor; numaraları silin");
    await db.$transaction(async (tx) => {
      const a = await applyStock(tx, { productId: prod.id, warehouseId: wh.id, quantity: -q, kind: "TRANSFER", refType: "ProjectTransfer", refId: p.id, note: `Projeden geri gönderildi → ${to.name}`, userId: me.id });
      const b = await applyStock(tx, { productId: prod.id, warehouseId: to.id, quantity: q, kind: "TRANSFER", refType: "ProjectTransfer", refId: p.id, note: `Projeden geri geldi ← ${p.code ?? p.name}`, userId: me.id });
      if (prod.trackMode) await moveSerials(tx, { productId: prod.id, trackMode: prod.trackMode, codes, qty: q, from: { warehouseId: wh.id, movementId: a }, to: { warehouseId: to.id, movementId: b } });
      await closeProjectWarehouseIfEmpty(tx, p.id);
    });
    await audit(me, "UPDATE", "Project", { entityId: p.id, label: `Proje: ${p.name} · ${prod.name} × ${q} ${to.name} deposuna geri gönderildi`, customerId: p.customerId });
    return `${prod.name} × ${q.toLocaleString("tr-TR")} depoya iade edildi (${to.name})`;
  });
  return done(msg);
}

/** Proje deposunda kalanın tamamı projede kullanıldı sayılır: her ürün için ortalama maliyetle "Projede kullanılan ürün" kalemi yazılır.
 *  Proje kapandıktan sonra da yapılabilir (kapanışta depoyu boşaltmak için). */
export async function consumeProjectStock(fd: FormData) {
  const me = await requirePerm("projects.manage");
  const msg = await attempt(async () => {
    const p = await db.project.findUnique({ where: { id: str(fd, "projectId") } });
    if (!p) throw new UserError("Proje bulunamadı");
    if (p.status === "IPTAL") throw new UserError("İptal edilen projede kalan mal kullanıldı sayılmaz; depoya geri gönderin");
    const wh = await db.warehouse.findUnique({ where: { projectId: p.id }, select: { id: true } });
    const rows = (await projectStock(db, wh?.id)).filter((r) => r.qty > 0);
    if (!wh || !rows.length) throw new UserError("Proje deposunda mal yok");
    const date = new Date();
    await db.$transaction(async (tx) => {
      for (const r of rows) {
        const unitCost = await projectUnitCost(tx, r.productId, date, r.avg);
        const it = await tx.projectItem.create({ data: { projectId: p.id, kind: "PRODUCT_USE", productId: r.productId, warehouseId: wh.id, title: r.name, quantity: r.qty, unitPrice: 0, unitCost, date, note: "Projede bekleyen, kullanıldı sayıldı", createdById: me.id } });
        await applyStock(tx, { productId: r.productId, warehouseId: wh.id, quantity: -r.qty, kind: "OUT", refType: "ProjectItem", refId: it.id, note: `Proje: ${p.name} · kalan kullanıldı`, userId: me.id });
      }
      await closeProjectWarehouseIfEmpty(tx, p.id);
      await syncCari(tx, "Project", p.id);
    });
    await audit(me, "UPDATE", "Project", { entityId: p.id, label: `Proje: ${p.name} · proje deposunda kalan ${rows.length} ürün kullanıldı sayıldı`, customerId: p.customerId });
    return `${rows.length} ürün projede kullanıldı sayıldı`;
  });
  return done(msg);
}

/** Fiyat önerisi için hedef kâr oranı (% maliyetin üstüne). Boş bırakılırsa silinir. */
export async function setTargetMargin(fd: FormData) {
  const me = await requirePerm("projects.manage");
  await attempt(async () => {
    const p = await db.project.findUnique({ where: { id: str(fd, "projectId") } });
    if (!p) throw new UserError("Proje bulunamadı");
    const raw = str(fd, "targetMargin").replace(",", ".");
    const v = raw ? Number(raw) : null;
    if (v != null && !(v >= 0 && v <= 1000)) throw new UserError("Kâr oranı 0 ile 1000 arasında bir yüzde olmalı");
    await db.project.update({ where: { id: p.id }, data: { targetMargin: v == null ? null : r2(v) } });
    await audit(me, "UPDATE", "Project", { entityId: p.id, label: `Proje: ${p.name} · hedef kâr oranı ${v == null ? "silindi" : `%${r2(v)}`}`, customerId: p.customerId });
  });
  return done("Kâr oranı kaydedildi");
}

/** [MÜŞTERİ 2026-12-17] Malzeme iadesi: projeye çıkılmış (kullanılan ürün) maldan artan kısım seçilen depoya döner, maliyetten düşer.
 *  Kalemin miktarı azalır; hepsi dönerse kalem silinir. Sevk irsaliyesine yazılmış miktarın altına inilmez. Seri / lot izlenen üründe kalem silinip yeniden girilir. */
export async function returnProjectItem(fd: FormData) {
  const me = await requirePerm("projects.manage");
  const msg = await attempt(async () => {
    const it = await db.projectItem.findUnique({ where: { id: str(fd, "id") }, include: { project: true } });
    if (!it || it.kind !== "PRODUCT_USE" || !it.productId) throw new UserError("İade edilecek malzeme kalemi bulunamadı");
    const prod = await db.product.findUnique({ where: { id: it.productId }, select: { trackMode: true } });
    if (prod?.trackMode) throw new UserError("Seri / lot izlenen üründe iade için kalemi silip gerekirse yeniden girin");
    const q = num(fd, "quantity");
    if (!(q > 0)) throw new UserError("İade miktarı sıfırdan büyük olmalı");
    const have = n(it.quantity);
    if (q > have + 0.0005) throw new UserError(`Bu kalemde ${have.toLocaleString("tr-TR")} var; en çok o kadar iade edilir`);
    const to = await db.warehouse.findFirst({ where: { id: str(fd, "toWarehouseId"), isActive: true } });
    if (!to) throw new UserError("İadenin gireceği depoyu seçin");
    if (to.type === "PROJE" && to.projectId !== it.projectId) throw new UserError("Başka projenin deposuna iade edilmez");
    const shipped = n((await db.waybillLine.aggregate({ where: { projectItemId: it.id, waybill: { cancelledAt: null } }, _sum: { quantity: true } }))._sum.quantity);
    const left = Math.round((have - q) * 1000) / 1000;
    if (left < shipped - 0.0005) throw new UserError(`Bu malzemenin ${shipped.toLocaleString("tr-TR")} adedi sevk irsaliyesinde; en çok ${Math.max(0, have - shipped).toLocaleString("tr-TR")} iade edilir`);
    await db.$transaction(async (tx) => {
      await applyStock(tx, { productId: it.productId!, warehouseId: to.id, quantity: q, kind: "IN", refType: "ProjectItem", refId: it.id, unitCost: it.unitCost != null ? n(it.unitCost) : null, note: `Proje: ${it.project.name} · malzeme iadesi`, userId: me.id });
      if (left <= 0.0005) await tx.projectItem.delete({ where: { id: it.id } });
      else await tx.projectItem.update({ where: { id: it.id }, data: { quantity: left } });
      await syncCari(tx, "Project", it.projectId);
    });
    await audit(me, "UPDATE", "Project", { entityId: it.projectId, label: `Proje: ${it.project.name} · ${it.title} × ${q} iade (${to.name})`, customerId: it.project.customerId });
    return `${it.title} × ${q.toLocaleString("tr-TR")} iade edildi (${to.type === "PROJE" ? "projede bekleyen" : to.name})`;
  });
  return done(msg);
}
