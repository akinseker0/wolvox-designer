"use server";
import type { Prisma, PaymentMethod, ProjectItemType } from "@prisma/client";
import { db } from "@/lib/db";
import { assertQty } from "@/lib/units";
import { requirePerm } from "@/lib/auth";
import { done, attempt, UserError } from "@/lib/action";
import { str, optStr, num, n, tl, parseDate } from "@/lib/format";
import { audit } from "@/lib/audit";
import { applyStock, cashMove } from "@/lib/ledger";
import { ITEM_KIND, isExpense, PROJECT_STATUS } from "@/lib/project";
import { syncCari } from "@/lib/cari-core";

type Tx = Prisma.TransactionClient;
const r2 = (v: number) => Math.round(v * 100) / 100;

/** "C:<kasa>" ya da "B:<banka>" */
async function source(v: string | null) {
  const [t, id] = (v ?? "").split(":");
  if (t === "C" && id && (await db.cashbox.findUnique({ where: { id }, select: { id: true } }))) return { cashboxId: id, bankAccountId: null, method: "CASH" as PaymentMethod };
  if (t === "B" && id && (await db.bankAccount.findUnique({ where: { id }, select: { id: true } }))) return { cashboxId: null, bankAccountId: id, method: "TRANSFER" as PaymentMethod };
  throw new UserError("Kasa ya da banka seçin");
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
    const p = await db.project.create({ data: { customerId: c.id, name, startDate, endDate, description: optStr(fd, "description"), createdById: me.id } });
    await audit(me, "CREATE", "Project", { entityId: p.id, label: `Proje: ${name}`, customerId: c.id });
    return p.id;
  });
  return done("Proje oluşturuldu", `/projeler/${id}`);
}

export async function updateProject(fd: FormData) {
  const me = await requirePerm("projects.manage");
  await attempt(async () => {
    const p = await db.project.findUnique({ where: { id: str(fd, "id") } });
    if (!p) throw new UserError("Proje bulunamadı");
    const name = str(fd, "name"), startDate = parseDate(str(fd, "startDate")), endDate = parseDate(str(fd, "endDate"));
    const status = str(fd, "status") as keyof typeof PROJECT_STATUS;
    if (!name) throw new UserError("Proje adını girin");
    if (!startDate) throw new UserError("Başlangıç tarihini girin");
    if (endDate && endDate < startDate) throw new UserError("Bitiş tarihi başlangıçtan önce olamaz");
    if (!PROJECT_STATUS[status]) throw new UserError("Durum seçin");
    await db.$transaction(async (tx) => {
      await tx.project.update({ where: { id: p.id }, data: { name, startDate, endDate, status: status as never, description: optStr(fd, "description") } });
      await syncCari(tx, "Project", p.id);
    });
    const changes = [
      ...(p.name !== name ? [{ field: "name", label: "Proje adı", before: p.name, after: name }] : []),
      ...(p.status !== status ? [{ field: "status", label: "Durum", before: PROJECT_STATUS[p.status], after: PROJECT_STATUS[status] }] : []),
    ];
    await audit(me, "UPDATE", "Project", { entityId: p.id, label: `Proje: ${name}`, customerId: p.customerId, changes });
  });
  return done("Kaydedildi");
}

export async function deleteProject(fd: FormData) {
  const me = await requirePerm("projects.delete");
  await attempt(async () => {
    const p = await db.project.findUnique({ where: { id: str(fd, "id") }, include: { _count: { select: { items: true, collections: true } } } });
    if (!p) throw new UserError("Proje bulunamadı");
    if (p._count.items || p._count.collections) throw new UserError("Kalemi ya da tahsilatı olan proje silinmez; önce onları silin");
    await db.$transaction(async (tx) => {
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
    if (!ITEM_KIND[kind]) throw new UserError("Kalem türü geçersiz");
    const qty = num(fd, "quantity") || 1;
    if (!(qty > 0)) throw new UserError("Miktar sıfırdan büyük olmalı");
    const qtyProduct = optStr(fd, "productId");
    if (qtyProduct && (kind === "PRODUCT_SALE" || kind === "PRODUCT_USE")) await assertQty(db, qtyProduct, qty);
    const date = parseDate(str(fd, "date")) ?? new Date();
    const note = optStr(fd, "note");
    let data: Prisma.ProjectItemUncheckedCreateInput;
    if (kind === "PRODUCT_SALE" || kind === "PRODUCT_USE") {
      const prod = await db.product.findFirst({ where: { id: str(fd, "productId"), deletedAt: null } });
      if (!prod) throw new UserError("Ürün seçin");
      const wh = await db.warehouse.findUnique({ where: { id: str(fd, "warehouseId") } });
      if (!wh) throw new UserError("Hangi depodan düşeceğini seçin");
      const price = kind === "PRODUCT_SALE" ? (str(fd, "unitPrice") ? num(fd, "unitPrice") : n(prod.salePrice ?? 0)) : 0;
      if (price < 0) throw new UserError("Fiyat eksi olamaz");
      data = { projectId: p.id, kind: kind as ProjectItemType, productId: prod.id, warehouseId: wh.id, title: prod.name, quantity: qty, unitPrice: r2(price), unitCost: n(prod.purchasePrice ?? 0), date, note, createdById: me.id };
    } else {
      const title = str(fd, "title");
      const amount = num(fd, "unitPrice");
      if (!title) throw new UserError("Açıklama girin");
      if (!(amount > 0)) throw new UserError("Tutarı girin");
      const supplier = optStr(fd, "supplier");
      if (kind === "SUBCONTRACT" && !supplier) throw new UserError("Taşeron firma ya da kişi adını girin");
      data = { projectId: p.id, kind: kind as ProjectItemType, title, supplier, quantity: qty, unitPrice: r2(amount), date, note, createdById: me.id };
    }
    const paid = isExpense(kind) && str(fd, "paid") === "on";
    const src = paid ? await source(optStr(fd, "source")) : null;
    await db.$transaction(async (tx) => {
      const it = await tx.projectItem.create({ data: { ...data, paid, paidFromCashboxId: src?.cashboxId ?? null, paidFromBankId: src?.bankAccountId ?? null } });
      if (it.productId && it.warehouseId) await applyStock(tx, { productId: it.productId, warehouseId: it.warehouseId, quantity: -qty, kind: "OUT", refType: "ProjectItem", refId: it.id, note: `Proje: ${p.name}`, userId: me.id });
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
    await db.$transaction(async (tx) => {
      const c = await tx.projectCollection.create({ data: { projectId: p.id, amount, date, cashboxId: src.cashboxId, bankAccountId: src.bankAccountId, note, createdById: me.id } });
      await cashMove(tx, { cashboxId: src.cashboxId, bankAccountId: src.bankAccountId, amount, method: src.method, kind: "TAHSILAT", refType: "ProjectCollection", refId: c.id, note: `Proje: ${p.name}${note ? ` · ${note}` : ""}`, userId: me.id });
      await syncCari(tx, "Project", p.id);
    });
    await audit(me, "UPDATE", "Project", { entityId: p.id, label: `Proje: ${p.name} · tahsilat ${tl(amount)}`, customerId: p.customerId });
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
