"use server";
// [WOLVOX] Çek / senet (CEK_SENET + CEK_SENET_DT + CEK_SENET_BORDRO + BANKA_CEKSENET). Durum geçişleri, kasa ve cari yazımı lib/cheque.ts'de.
import { db } from "@/lib/db";
import { requirePerm } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { attempt, done, fail, UserError } from "@/lib/action";
import { FEATURES } from "@/lib/features";
import { bool, optStr, parseDate, str, tl } from "@/lib/format";
import {
  bulkMove, ChequeError, deleteCheque, DOC_TYPE, editCheque, enterBordro, isDocType, MOVE_KIND, moveCheque, NEEDS, undoLastMove,
  type ChequeInput, type MoveKind,
} from "@/lib/cheque";

/** Çekirdekteki çek/senet hatalarını kullanıcıya gösterilecek hataya çevirir. */
async function core<T>(fn: () => Promise<T>): Promise<T> {
  try { return await fn(); } catch (e) { if (e instanceof ChequeError) throw new UserError(e.message); throw e; }
}

/** "1.250,50" ya da "1250.50" */
function decStr(t: string): number | null {
  const s = t.replace(/\s/g, "").replace(/₺|TL/gi, "");
  if (!s) return null;
  const v = Number(s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s);
  return Number.isFinite(v) ? v : NaN;
}

/** "box:<id>" | "bank:<id>" */
function source(v: string | null): { cashboxId?: string; bankAccountId?: string } {
  const [k, id] = (v ?? "").split(":");
  if (k === "box" && id) return { cashboxId: id };
  if (k === "bank" && id) return { bankAccountId: id };
  return {};
}

/** Bordro girişi: tek cariye ait satırlar (Wolvox: Çek/Senet Giriş Bordrosu → "Hrk. İşle"). */
export async function enterChequeBordro(fd: FormData) {
  const me = await requirePerm("ceksenet.manage");
  const res = await attempt(async () => {
    const docType = str(fd, "docType");
    if (!isDocType(docType)) throw new UserError("Evrak türünü seçin");
    const date = parseDate(str(fd, "date")) ?? new Date();
    const col = (k: string) => fd.getAll(k).map((v) => (typeof v === "string" ? v : ""));
    const serial = col("serialNo"), due = col("dueDate"), amt = col("amount"), bank = col("drawerBank"), branch = col("drawerBranch"), acc = col("drawerAccount"), place = col("placeOfIssue"), debtor = col("debtorName"), guar = col("guarantor"), note = col("rowNote");
    const items: ChequeInput[] = [];
    for (let i = 0; i < amt.length; i++) {
      if (!amt[i]?.trim() && !serial[i]?.trim() && !due[i]?.trim()) continue; // boş satır
      const amount = decStr(amt[i] ?? "");
      if (amount == null || Number.isNaN(amount) || amount <= 0) throw new UserError(`${i + 1}. satır: tutarı sayı olarak yazın`);
      const dueDate = parseDate(due[i] ?? "");
      if (!dueDate) throw new UserError(`${i + 1}. satır: vade tarihini yazın`);
      items.push({ serialNo: serial[i], dueDate, amount, drawerBank: bank[i], drawerBranch: branch[i], drawerAccount: acc[i], placeOfIssue: place[i], debtorName: debtor[i], guarantor: guar[i], note: note[i] });
    }
    const r = await core(() => db.$transaction((tx) => enterBordro(tx, {
      docType, customerId: str(fd, "customerId"), date, note: optStr(fd, "note"), bankAccountId: optStr(fd, "bankAccountId"), chequeBookId: optStr(fd, "chequeBookId"), items, userId: me.id, collateral: bool(fd, "collateral"), opening: bool(fd, "opening"),
    }), { timeout: 30000 }));
    const total = items.reduce((a, x) => a + x.amount, 0);
    const c = await db.customer.findUnique({ where: { id: str(fd, "customerId") }, select: { id: true, name: true } });
    await audit(me, "CREATE", "ChequeBordro", { entityId: r.bordroId, label: `Bordro ${r.bordroNo} · ${DOC_TYPE[docType]} ${items.length} adet ${tl(total)} · ${c?.name ?? ""}`, customerId: c?.id });
    return r;
  });
  return done(`${res.chequeIds.length} evrak kaydedildi`, `/finans/cek-senet/bordro/${res.bordroId}`);
}

function moveInput(fd: FormData, kind: MoveKind) {
  const need = NEEDS[kind];
  const src = source(optStr(fd, "source"));
  const amount = need.amount ? decStr(str(fd, "amount")) : null;
  const cost = need.cost ? decStr(str(fd, "cost")) : null;
  if (Number.isNaN(amount) || Number.isNaN(cost)) throw new UserError("Tutarı sayı olarak yazın");
  return {
    kind, date: parseDate(str(fd, "date")) ?? new Date(), note: optStr(fd, "note"),
    customerId: optStr(fd, "customerId"),
    cashboxId: src.cashboxId ?? optStr(fd, "cashboxId"), bankAccountId: src.bankAccountId ?? optStr(fd, "bankAccountId"),
    amount, cost,
  };
}

/** Tek evrakta durum değişikliği (ciro, takas, tahsil, ödeme, iade, kısmi ödeme, protesto). */
export async function moveChequeAction(fd: FormData) {
  const me = await requirePerm("ceksenet.manage");
  const id = str(fd, "id");
  await attempt(async () => {
    const kind = str(fd, "kind") as MoveKind;
    if (!(kind in MOVE_KIND) || kind === "GIRIS") throw new UserError("İşlemi seçin");
    const input = moveInput(fd, kind);
    await core(() => db.$transaction((tx) => moveCheque(tx, { ...input, chequeId: id, userId: me.id })));
    const c = await db.cheque.findUnique({ where: { id }, select: { serialNo: true, portfolioNo: true, amount: true, customerId: true, customer: { select: { name: true } } } });
    await audit(me, "UPDATE", "Cheque", { entityId: id, label: `${c?.serialNo} (${c?.portfolioNo}) · ${MOVE_KIND[kind]}${input.amount ? ` ${tl(input.amount)}` : ""} · ${c?.customer.name ?? ""}`, customerId: c?.customerId });
  });
  return done("İşlem kaydedildi", `/finans/cek-senet/${id}`);
}

/** Listeden seçilen evraklara toplu işlem; bir durum bordrosu açılır. */
export async function bulkMoveCheques(fd: FormData) {
  const me = await requirePerm("ceksenet.manage");
  const res = await attempt(async () => {
    const ids = fd.getAll("ids").filter((v): v is string => typeof v === "string" && !!v);
    if (!ids.length) throw new UserError("Listeden evrak seçin");
    const kind = str(fd, "kind") as MoveKind;
    if (!(kind in MOVE_KIND) || kind === "GIRIS") throw new UserError("Yapılacak işlemi seçin");
    const input = moveInput(fd, kind);
    const b = await core(() => db.$transaction((tx) => bulkMove(tx, { ...input, chequeIds: ids, userId: me.id }), { timeout: 60000 }));
    await audit(me, "UPDATE", "ChequeBordro", { entityId: b.id, label: `Bordro ${b.bordroNo} · ${MOVE_KIND[kind]} · ${ids.length} evrak`, count: ids.length });
    return b;
  });
  return done(`${MOVE_KIND[str(fd, "kind") as MoveKind]}: bordro ${res.bordroNo}`, `/finans/cek-senet/bordro/${res.id}`);
}

/** Son yapılan işlemi sil (Wolvox Shift+F3). */
export async function undoChequeMove(fd: FormData) {
  const me = await requirePerm("ceksenet.manage");
  const id = str(fd, "id");
  await attempt(async () => {
    const last = await core(() => db.$transaction((tx) => undoLastMove(tx, id, me.id)));
    const c = await db.cheque.findUnique({ where: { id }, select: { serialNo: true, customerId: true } });
    await audit(me, "UPDATE", "Cheque", { entityId: id, label: `${c?.serialNo} · son işlem geri alındı: ${MOVE_KIND[last.kind as MoveKind] ?? last.kind}`, customerId: c?.customerId });
  });
  return done("Son işlem geri alındı", `/finans/cek-senet/${id}`);
}

export async function deleteChequeAction(fd: FormData) {
  const me = await requirePerm("ceksenet.manage");
  const id = str(fd, "id");
  await attempt(async () => {
    const c = await core(() => db.$transaction((tx) => deleteCheque(tx, id)));
    await audit(me, "DELETE", "Cheque", { entityId: id, label: `${DOC_TYPE[c.docType as keyof typeof DOC_TYPE] ?? c.docType} ${c.serialNo} (${c.portfolioNo}) ${tl(c.amount)}`, customerId: c.customerId });
  });
  return done("Evrak silindi", "/finans/cek-senet");
}

export async function editChequeAction(fd: FormData) {
  const me = await requirePerm("ceksenet.manage");
  const id = str(fd, "id");
  await attempt(async () => {
    const amount = decStr(str(fd, "amount"));
    if (amount == null || Number.isNaN(amount)) throw new UserError("Tutarı sayı olarak yazın");
    const dueDate = parseDate(str(fd, "dueDate"));
    if (!dueDate) throw new UserError("Vade tarihini yazın");
    await core(() => db.$transaction((tx) => editCheque(tx, id, {
      serialNo: str(fd, "serialNo"), issueDate: parseDate(str(fd, "issueDate")), dueDate, amount,
      drawerBank: str(fd, "drawerBank"), drawerBranch: str(fd, "drawerBranch"), drawerAccount: str(fd, "drawerAccount"), placeOfIssue: str(fd, "placeOfIssue"),
      debtorName: str(fd, "debtorName"), guarantor: str(fd, "guarantor"), note: str(fd, "note"), specialCode: str(fd, "specialCode"), isCollateral: bool(fd, "collateral"), isOpening: bool(fd, "opening"),
    })));
    const c = await db.cheque.findUnique({ where: { id }, select: { serialNo: true, customerId: true } });
    await audit(me, "UPDATE", "Cheque", { entityId: id, label: `${c?.serialNo} · evrak bilgileri düzeltildi`, customerId: c?.customerId });
  });
  return done("Evrak düzeltildi", `/finans/cek-senet/${id}`);
}

/** Giriş bordrosunu evraklarıyla siler; evraklardan biri işlem görmüşse silinmez. */
export async function deleteChequeBordro(fd: FormData) {
  const me = await requirePerm("ceksenet.manage");
  await attempt(async () => {
    const b = await db.chequeBordro.findUnique({ where: { id: str(fd, "id") }, include: { cheques: { select: { id: true } }, _count: { select: { movements: true } } } });
    if (!b) throw new UserError("Bordro bulunamadı");
    if (b.kind === "DURUM") throw new UserError("Durum bordrosu silinmez; evrakların kartından son işlemi geri alın");
    await core(() => db.$transaction(async (tx) => {
      for (const c of b.cheques) await deleteCheque(tx, c.id);
      await tx.chequeBordro.delete({ where: { id: b.id } });
    }, { timeout: 30000 }));
    await audit(me, "DELETE", "ChequeBordro", { entityId: b.id, label: `Bordro ${b.bordroNo} · ${b.cheques.length} evrak`, customerId: b.customerId });
  });
  return done("Bordro silindi", "/finans/cek-senet/bordrolar");
}

/** Kendi çek defterimiz (Wolvox BANKA_CEKSENET: tanım, başlangıç / bitiş no, hazır no, başına ekle, basamak). */
export async function saveChequeBook(fd: FormData) {
  const me = await requirePerm("ceksenet.manage");
  if (!FEATURES.cekDefteri) return fail("Çek defteri kaldırıldı; kendi çekimizde numarayı yazın");
  await attempt(async () => {
    const id = optStr(fd, "id");
    const name = str(fd, "name");
    if (!name) throw new UserError("Defterin adını yazın");
    const startNo = Number(str(fd, "startNo")), endNo = Number(str(fd, "endNo"));
    const nextNo = str(fd, "nextNo") ? Number(str(fd, "nextNo")) : startNo;
    const digits = str(fd, "digits") ? Number(str(fd, "digits")) : 7;
    if (![startNo, endNo, nextNo, digits].every((v) => Number.isInteger(v) && v >= 0)) throw new UserError("Numaraları tam sayı olarak yazın");
    if (endNo < startNo) throw new UserError("Bitiş numarası başlangıçtan küçük olamaz");
    if (nextNo < startNo || nextNo > endNo + 1) throw new UserError("Sıradaki numara defterin aralığında olmalı");
    const bank = await db.bankAccount.findUnique({ where: { id: str(fd, "bankAccountId") }, select: { id: true } });
    if (!bank) throw new UserError("Banka hesabını seçin");
    const data = { name, bankAccountId: bank.id, prefix: str(fd, "prefix"), digits: Math.min(12, Math.max(1, digits)), startNo, endNo, nextNo, active: id ? bool(fd, "active") : true };
    if (id) await db.chequeBook.update({ where: { id }, data });
    else await db.chequeBook.create({ data });
    await audit(me, id ? "UPDATE" : "CREATE", "ChequeBook", { entityId: id, label: `Çek defteri ${name}` });
  });
  return done("Çek defteri kaydedildi", "/finans/cek-senet/defterler");
}
