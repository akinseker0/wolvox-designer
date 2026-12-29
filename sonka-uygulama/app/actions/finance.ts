"use server";
import type { PaymentMethod, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { can, requirePerm, requireUser } from "@/lib/auth";
import { attempt, done, fail, UserError } from "@/lib/action";
import { audit } from "@/lib/audit";
import { n, num, optStr, parseDate, str, tl } from "@/lib/format";
import { cashMove } from "@/lib/ledger";
import { copyRecurring, duplicateFor, guessCategory } from "@/lib/incomeExpense";
import { addDays, monthBounds, validMonth } from "@/lib/finance";
import { FEATURES } from "@/lib/features";

type Tx = Prisma.TransactionClient;
type Src = { cashboxId?: string; bankAccountId?: string; method: PaymentMethod; label: string };

const r2 = (x: number) => Math.round(x * 100) / 100;

/** "box:<id>" | "bank:<id>" → hareketin yazılacağı yer */
async function source(tx: Tx | typeof db, v: string): Promise<Src> {
  const [k, id] = v.split(":");
  if (k === "box" && id) {
    const b = await tx.cashbox.findUnique({ where: { id } });
    if (b) return { cashboxId: b.id, method: "CASH", label: b.name };
  }
  if (k === "bank" && id) {
    const b = await tx.bankAccount.findUnique({ where: { id } });
    if (b) return { bankAccountId: b.id, method: "TRANSFER", label: b.name };
  }
  throw new UserError("Kasa veya banka seçin");
}
async function balanceOf(tx: Tx | typeof db, s: { cashboxId?: string; bankAccountId?: string }, method?: PaymentMethod) {
  const r = await tx.cashMovement.aggregate({ _sum: { amount: true }, where: { ...(s.cashboxId ? { cashboxId: s.cashboxId } : { bankAccountId: s.bankAccountId }), ...(method ? { method } : {}) } });
  return n(r._sum.amount);
}

// ─────────────── Kasa ───────────────

/** Teknisyen kasasındaki nakdi merkeze teslim */
export async function handoverCash(fd: FormData) {
  const me = await requireUser();
  const id = str(fd, "cashboxId");
  const amount = r2(num(fd, "amount"));
  await attempt(async () => {
    const box = await db.cashbox.findUnique({ where: { id }, include: { technician: { select: { name: true } } } });
    if (!box || box.type !== "TECHNICIAN") throw new UserError("Personel kasası bulunamadı");
    if (!can(me, "finance.allCash") && !(box.technicianId === me.id && can(me, "finance.ownCash"))) throw new UserError("Bu kasa için yetkiniz yok");
    if (!(amount > 0)) throw new UserError("Tutar girin");
    await db.$transaction(async (tx) => {
      const bal = await balanceOf(tx, { cashboxId: id }, "CASH");
      if (amount - bal > 0.009) throw new UserError(`Kasada ${tl(bal)} nakit var; daha fazlası teslim edilemez`);
      const center = await tx.cashbox.findFirst({ where: { type: "CENTER", active: true }, orderBy: [{ isDefault: "desc" }, { name: "asc" }] });
      if (!center) throw new UserError("Merkez kasa yok");
      const note = optStr(fd, "note") ?? `${box.technician?.name ?? box.name} merkeze teslim`;
      await cashMove(tx, { cashboxId: id, amount: -amount, method: "CASH", kind: "TESLIM_CIKIS", refType: "Cashbox", refId: center.id, note, userId: me.id });
      await cashMove(tx, { cashboxId: center.id, amount, method: "CASH", kind: "TESLIM_GIRIS", refType: "Cashbox", refId: id, note, userId: me.id });
    });
    await audit(me, "CREATE", "CashMovement", { entityId: id, label: `Merkeze teslim ${tl(amount)}` });
  });
  return done("Nakit merkeze teslim edildi");
}

export async function transferCash(fd: FormData) {
  const me = await requirePerm("finance.allCash");
  const amount = r2(num(fd, "amount"));
  await attempt(async () => {
    if (str(fd, "from") === str(fd, "to")) throw new UserError("Kaynak ve hedef aynı olamaz");
    if (!(amount > 0)) throw new UserError("Tutar girin");
    await db.$transaction(async (tx) => {
      const from = await source(tx, str(fd, "from")), to = await source(tx, str(fd, "to"));
      // [2026-12-29] kasadan aktarım engellenmez, kasa eksiye düşerse uyarılır (cashMove); bankada bugünkü kural sürer
      if (from.bankAccountId) {
        const bal = await balanceOf(tx, from);
        if (amount - bal > 0.009) throw new UserError(`${from.label} bakiyesi ${tl(bal)}; daha fazlası aktarılamaz`);
      }
      const method: PaymentMethod = from.cashboxId && to.cashboxId ? "CASH" : "TRANSFER";
      const note = optStr(fd, "note") ?? `${from.label} → ${to.label}`;
      // iki bacak birbirine bağlanır (refType CashMovement): geri alma ikisini birlikte bulur
      const out = await cashMove(tx, { cashboxId: from.cashboxId, bankAccountId: from.bankAccountId, amount: -amount, method: from.cashboxId ? "CASH" : method, kind: "TRANSFER", note, userId: me.id });
      const inn = await cashMove(tx, { cashboxId: to.cashboxId, bankAccountId: to.bankAccountId, amount, method: to.cashboxId ? "CASH" : method, kind: "TRANSFER", refType: "CashMovement", refId: out?.id, note, userId: me.id });
      if (out && inn) await tx.cashMovement.update({ where: { id: out.id }, data: { refType: "CashMovement", refId: inn.id } });
    });
    await audit(me, "CREATE", "CashMovement", { label: `Kasa transferi ${tl(amount)}` });
  });
  return done("Aktarıldı");
}

/** Dönemi kayda al: bakiye sıfırlanmaz, beklenen ve sayılan nakit saklanır */
export async function closeCashPeriod(fd: FormData) {
  const me = await requirePerm("finance.allCash");
  const cashboxId = str(fd, "cashboxId");
  const from = parseDate(str(fd, "from")), toDay = parseDate(str(fd, "to"));
  await attempt(async () => {
    if (!from || !toDay) throw new UserError("Dönem seçin (Tümü seçiliyken kasa kapatılmaz)");
    const to = addDays(new Date(`${str(fd, "to")}T00:00:00+03:00`), 1);
    const start = new Date(`${str(fd, "from")}T00:00:00+03:00`);
    const box = await db.cashbox.findUnique({ where: { id: cashboxId } });
    if (!box || box.type === "TECHNICIAN") throw new UserError(FEATURES.partner ? "Kasa kapatma merkez ve partner kasasında yapılır" : "Kasa kapatma merkez kasada yapılır");
    if (await db.cashPeriod.findFirst({ where: { cashboxId, from: start, to, undoneAt: null } })) throw new UserError("Bu dönem zaten kapatılmış");
    const r = await db.cashMovement.aggregate({ _sum: { amount: true }, where: { cashboxId, method: "CASH", createdAt: { lt: to } } });
    const counted = fd.get("counted") ? r2(num(fd, "counted")) : null;
    await db.cashPeriod.create({ data: { cashboxId, from: start, to, expected: n(r._sum.amount), counted, note: optStr(fd, "note") } });
    await audit(me, "CREATE", "CashPeriod", { entityId: cashboxId, label: `${box.name} dönem kapatıldı` });
  });
  return done("Dönem kapatıldı");
}

export async function undoCashPeriod(fd: FormData) {
  const me = await requirePerm("finance.allCash");
  const id = str(fd, "id");
  await db.cashPeriod.update({ where: { id }, data: { undoneAt: new Date() } });
  await audit(me, "UPDATE", "CashPeriod", { entityId: id, label: "Kapatılan dönem geri alındı" });
  return done("Geri alındı");
}

// ─────────────── Hakediş ───────────────

/** Tek kayıt (id), ekranda görünen bekleyenler (ids) ya da bir personelin seçili aydaki bekleyenleri (userId + month).
 *  "₺X öde" düğmesi ekranda listelenen tüm bekleyenleri (ay fark etmeksizin) ids ile gönderir; düğmedeki tutar ile ödenen aynı olur. */
export async function payEarnings(fd: FormData) {
  const me = await requirePerm("earnings.pay");
  const src = str(fd, "source");
  await attempt(async () => {
    const id = optStr(fd, "id");
    const ids = str(fd, "ids").split(",").map((x) => x.trim()).filter(Boolean);
    const where: Prisma.EarningWhereInput = id
      ? { id, status: "PENDING" }
      : ids.length
        ? { id: { in: ids }, userId: str(fd, "userId"), status: "PENDING", type: { not: "FIRMA_PAYI" } }
        : { userId: str(fd, "userId"), status: "PENDING", type: { not: "FIRMA_PAYI" }, createdAt: (() => { const b = monthBounds(validMonth(str(fd, "month"))); return { gte: b.from, lt: b.to }; })() };
    const list = await db.earning.findMany({ where, include: { user: { select: { id: true, name: true } }, workOrder: { select: { orderNo: true } } } });
    if (!list.length) throw new UserError("Ödenecek bekleyen hakediş yok");
    if (list.some((e) => !e.userId || e.type === "FIRMA_PAYI")) throw new UserError("Firma payı personel hakedişi değildir");
    const total = r2(list.reduce((s, e) => s + n(e.amount), 0));
    const expected = optStr(fd, "expected");
    if (ids.length && (list.length !== ids.length || (expected && Math.abs(Number(expected) - total) > 0.009))) throw new UserError("Bekleyen hakedişler bu arada değişti; sayfayı yenileyip tekrar deneyin");
    await db.$transaction(async (tx) => {
      let s: Src;
      if (src === "MAHSUP") {
        const box = await tx.cashbox.findUnique({ where: { technicianId: list[0].userId! } });
        if (!box) throw new UserError("Bu personelin kendi kasası yok; mahsup yapılamaz");
        s = { cashboxId: box.id, method: "CASH", label: "Kendi kasasından mahsup" };
      } else s = await source(tx, src);
      // [2026-12-29] mahsup teknisyenin elindeki paradır: engel kalır; öbür kasalar eksiye düşerse uyarılır (cashMove)
      if (s.cashboxId && src === "MAHSUP") {
        const bal = await balanceOf(tx, s, "CASH");
        if (total - bal > 0.009) throw new UserError(`${s.label} kasasında ${tl(bal)} nakit var; ${tl(total)} ödenemez`);
      }
      for (const e of list) {
        await tx.earning.update({ where: { id: e.id }, data: { status: "PAID", paidAt: new Date(), paidFrom: src } });
        await cashMove(tx, { ...s, amount: -n(e.amount), kind: "HAKEDIS_ODEME", refType: "Earning", refId: e.id, note: `${e.user?.name} hakediş${e.workOrder ? ` #${e.workOrder.orderNo}` : ""}`, userId: me.id });
      }
    });
    await audit(me, "UPDATE", "Earning", { label: `${list[0].user?.name} için ${tl(total)} hakediş ödendi (${list.length} kayıt)` });
  });
  return done("Hakediş ödendi");
}

function pushHistory(h: unknown, entry: Record<string, unknown>): Prisma.InputJsonValue {
  const arr = Array.isArray(h) ? h : [];
  return [...arr, { ...entry, at: new Date().toISOString() }] as Prisma.InputJsonValue;
}

export async function undoEarningPayment(fd: FormData) {
  const me = await requirePerm("earnings.pay");
  const id = str(fd, "id"), reason = str(fd, "reason");
  await attempt(async () => {
    if (!reason) throw new UserError("Geri alma sebebi zorunlu");
    const e = await db.earning.findUnique({ where: { id } });
    if (!e || e.status !== "PAID") throw new UserError("Ödenmiş hakediş bulunamadı");
    await db.$transaction(async (tx) => {
      const moves = await tx.cashMovement.findMany({ where: { refType: "Earning", refId: id, kind: "HAKEDIS_ODEME" } });
      for (const m of moves) await cashMove(tx, { cashboxId: m.cashboxId, bankAccountId: m.bankAccountId, amount: -n(m.amount), method: m.method, kind: "DUZELTME", refType: "Earning", refId: id, note: `Hakediş ödemesi geri alındı: ${reason}`, userId: me.id });
      await tx.earning.update({ where: { id }, data: { status: "PENDING", paidAt: null, paidFrom: null, history: pushHistory(e.history, { action: "undo", reason, by: me.name }) } });
    });
    await audit(me, "UPDATE", "Earning", { entityId: id, label: `Hakediş ödemesi geri alındı: ${reason}` });
  });
  return done("Ödeme geri alındı");
}

export async function fixEarning(fd: FormData) {
  const me = await requirePerm("earnings.pay");
  const id = str(fd, "id"), reason = str(fd, "reason");
  const amount = r2(num(fd, "amount"));
  await attempt(async () => {
    if (!reason) throw new UserError("Düzeltme sebebi zorunlu");
    if (!(amount > 0)) throw new UserError("Tutar girin");
    const e = await db.earning.findUnique({ where: { id } });
    if (!e || e.status !== "PENDING") throw new UserError("Yalnız bekleyen hakediş düzeltilir; ödenmişse önce geri alın");
    const userId = optStr(fd, "userId") ?? e.userId;
    await db.earning.update({ where: { id }, data: { amount, userId, history: pushHistory(e.history, { action: "fix", reason, before: n(e.amount), after: amount, by: me.name }) } });
    await audit(me, "UPDATE", "Earning", { entityId: id, label: `Hakediş düzeltildi: ${reason}`, changes: [{ field: "amount", label: "Tutar", before: n(e.amount), after: amount }] });
  });
  return done("Hakediş düzeltildi");
}

export async function deleteEarning(fd: FormData) {
  const me = await requirePerm("earnings.pay");
  const id = str(fd, "id"), reason = str(fd, "reason");
  await attempt(async () => {
    if (!reason) throw new UserError("Silme sebebi zorunlu");
    const e = await db.earning.findUnique({ where: { id } });
    if (!e || e.status !== "PENDING") throw new UserError("Yalnız bekleyen hakediş silinir; ödenmişse önce geri alın");
    await db.earning.delete({ where: { id } });
    await audit(me, "DELETE", "Earning", { entityId: id, label: `Hakediş silindi (${tl(e.amount)}): ${reason}` });
  });
  return done("Hakediş silindi");
}

// [MÜŞTERİ REVİZE 2026-12-17] Satış faturasına elle hakediş: personel + tutar. O kişinin hakedişlerinde "Satış primi" olarak
// bekler, ödemesi Hakedişler sayfasından yapılır. Taslak silinince / fatura iptal edilince bekleyen hakediş de silinir.
export async function addInvoiceEarning(fd: FormData) {
  const me = await requirePerm("earnings.pay");
  const invoiceId = str(fd, "invoiceId"), userId = str(fd, "userId");
  const amount = r2(num(fd, "amount"));
  await attempt(async () => {
    if (!userId) throw new UserError("Personel seçin");
    if (!(amount > 0)) throw new UserError("Tutar girin");
    const inv = await db.invoice.findUnique({ where: { id: invoiceId }, select: { id: true, status: true, docType: true, direction: true, invoiceNo: true, buyerName: true, customerId: true } });
    if (!inv || inv.docType || inv.direction !== "GIDEN" || !["DRAFT", "SENT"].includes(inv.status)) throw new UserError("Hakediş yalnız taslak ya da kesilmiş satış faturasına eklenir");
    const u = await db.user.findFirst({ where: { id: userId, isActive: true }, select: { id: true, name: true } });
    if (!u) throw new UserError("Personel bulunamadı");
    const note = optStr(fd, "note")?.slice(0, 200) ?? `Fatura ${inv.invoiceNo ?? "taslağı"} · ${inv.buyerName ?? ""}`.trim();
    const e = await db.earning.create({ data: { type: "SATIS_PRIMI", userId: u.id, invoiceId: inv.id, amount, note } });
    await audit(me, "CREATE", "Earning", { entityId: e.id, label: `Faturaya hakediş · ${u.name} · ${tl(amount)}`, customerId: inv.customerId });
  });
  return done("Hakediş eklendi");
}

export async function removeInvoiceEarning(fd: FormData) {
  const me = await requirePerm("earnings.pay");
  const id = str(fd, "id");
  await attempt(async () => {
    const e = await db.earning.findUnique({ where: { id }, include: { user: { select: { name: true } } } });
    if (!e?.invoiceId) throw new UserError("Hakediş bulunamadı");
    if (e.status !== "PENDING") throw new UserError("Ödenmiş hakediş silinmez; önce Hakedişler sayfasından ödemeyi geri alın");
    await db.earning.delete({ where: { id } });
    await audit(me, "DELETE", "Earning", { entityId: id, label: `Faturadan hakediş silindi · ${e.user?.name ?? ""} · ${tl(e.amount)}` });
  });
  return done("Hakediş silindi");
}

// ─────────────── Gelir / gider ───────────────

async function settleLedger(tx: Tx, item: { id: string; kind: string; title: string; amount: unknown; costCenterId?: string | null; projectId?: string | null; branchId?: string | null; staffUserId?: string | null }, src: string, userId: string) {
  if (src === "MARK") return null;
  const s = await source(tx, src);
  const amt = n(item.amount as never);
  await cashMove(tx, { ...s, amount: item.kind === "EXPENSE" ? -amt : amt, kind: item.kind === "EXPENSE" ? "GIDER" : "GELIR", refType: "LedgerItem", refId: item.id, note: item.title, userId });
  // masraf merkezi, proje, şube, personel kasa hareketine de geçer
  await tx.cashMovement.updateMany({ where: { refType: "LedgerItem", refId: item.id, kind: { in: ["GIDER", "GELIR"] } }, data: { costCenterId: item.costCenterId ?? null, projectId: item.projectId ?? null, branchId: item.branchId ?? null, staffUserId: item.staffUserId ?? null } });
  return src;
}
async function unsettleLedger(tx: Tx, id: string, userId: string) {
  const moves = await tx.cashMovement.findMany({ where: { refType: "LedgerItem", refId: id, kind: { in: ["GIDER", "GELIR"] } } });
  const net = moves.reduce((s, m) => s + n(m.amount), 0);
  if (Math.abs(net) > 0.009) {
    const m = moves[0];
    await cashMove(tx, { cashboxId: m.cashboxId, bankAccountId: m.bankAccountId, amount: -net, method: m.method, kind: "DUZELTME", refType: "LedgerItem", refId: id, note: `${m.note ?? ""} · geri alındı`, userId });
  }
}

export async function saveLedgerItem(fd: FormData) {
  const me = await requirePerm("finance.incomeExpense");
  const id = optStr(fd, "id");
  const kind = str(fd, "kind") === "INCOME" ? "INCOME" : "EXPENSE";
  const title = str(fd, "title"), amount = r2(num(fd, "amount"));
  await attempt(async () => {
    if (!title) throw new UserError("Kalem adını yazın");
    if (!(amount > 0)) throw new UserError("Tutar girin");
    // [MÜŞTERİ 12a.1-2, 12b.5] Kategori (seçilmezse kalem adından tahmin), harcama tarihi ve araç
    let categoryId = optStr(fd, "categoryId");
    if (categoryId) {
      const c = await db.ledgerCategory.findUnique({ where: { id: categoryId } });
      if (!c || c.kind !== kind) throw new UserError("Kategori seçin");
    } else categoryId = await guessCategory(kind, title);
    const vehicleId = optStr(fd, "vehicleId");
    if (vehicleId && !(await db.vehicle.findUnique({ where: { id: vehicleId }, select: { id: true } }))) throw new UserError("Araç bulunamadı");
    const period0 = validMonth(str(fd, "period"));
    // [ÜST ÜSTE BİNME] Aynı gider masraf faturası, banka / kasa fişi ya da personel kartından da girilmişse uyar
    if (kind === "EXPENSE" && fd.get("notDuplicate") !== "on") {
      const old = id ? await db.ledgerItem.findUnique({ where: { id }, select: { amount: true, period: true, categoryId: true } }) : null;
      const changed = !old || Math.abs(n(old.amount) - amount) > 0.009 || old.period !== period0 || old.categoryId !== categoryId;
      let dup = changed ? await duplicateFor({ id, title, amount, period: period0, categoryId }) : null;
      const pid = optStr(fd, "projectId");
      if (!dup && changed && pid) {
        const items = await db.projectItem.findMany({ where: { projectId: pid, kind: { in: ["EXPENSE", "SUBCONTRACT"] } }, select: { title: true, quantity: true, unitPrice: true } });
        const hit = items.find((i) => Math.abs(n(i.quantity) * n(i.unitPrice) - amount) <= 1);
        if (hit) dup = `Seçilen projede aynı tutarda masraf kalemi var: ${hit.title ?? ""}`;
      }
      if (dup) throw new UserError(`${dup}. Aynı giderse ikinci kez girmeyin; ayrı bir giderse "Ayrı bir gider, yine de kaydet" kutusunu işaretleyip tekrar kaydedin`);
    }
    const data = { kind, title, amount, note: optStr(fd, "note"), category: optStr(fd, "category"), period: validMonth(str(fd, "period")), dueDate: parseDate(str(fd, "dueDate")), date: parseDate(str(fd, "date")), categoryId, vehicleId, recurring: fd.get("recurring") === "on", costCenterId: optStr(fd, "costCenterId"), projectId: optStr(fd, "projectId"), branchId: optStr(fd, "branchId"), staffUserId: optStr(fd, "staffUserId") };
    await db.$transaction(async (tx) => {
      if (id) {
        const old = await tx.ledgerItem.findUniqueOrThrow({ where: { id }, include: { allocations: true } });
        if (old.paid && Math.abs(n(old.amount) - amount) > 0.009) throw new UserError("Ödenmiş kalemin tutarı değiştirilemez; önce ödemeyi geri alın");
        if (old.kind !== kind && old.allocations.length) throw new UserError("Projelere dağıtılmış kalemin türü değiştirilemez");
        await tx.ledgerItem.update({ where: { id }, data });
        // tutar değiştiyse proje payları yeniden hesaplanır
        for (const a of old.allocations) await tx.ledgerAllocation.update({ where: { id: a.id }, data: { amount: r2((amount * n(a.pct)) / 100) } });
      } else {
        const item = await tx.ledgerItem.create({ data });
        if (fd.get("paid") === "on") {
          const src = await settleLedger(tx, item, str(fd, "source") || "MARK", me.id);
          await tx.ledgerItem.update({ where: { id: item.id }, data: { paid: true, settledAt: new Date(), source: src, cashboxId: src?.startsWith("box:") ? src.slice(4) : null } });
        }
      }
    });
    await audit(me, id ? "UPDATE" : "CREATE", "LedgerItem", { entityId: id ?? undefined, label: `${kind === "EXPENSE" ? "Gider" : "Gelir"}: ${title} ${tl(amount)}` });
  });
  return done("Kaydedildi");
}

/** Ödendi / tahsil edildi ↔ geri al */
export async function toggleLedgerPaid(fd: FormData) {
  const me = await requirePerm("finance.incomeExpense");
  const id = str(fd, "id");
  await attempt(async () => {
    const item = await db.ledgerItem.findUniqueOrThrow({ where: { id } });
    if (item.source?.startsWith("card:")) throw new UserError("Bu gider kredi kartından ödendi; değiştirmek için Kredi kartları sayfasında hareketi geri alın");
    await db.$transaction(async (tx) => {
      if (item.paid) {
        await unsettleLedger(tx, id, me.id);
        await tx.ledgerItem.update({ where: { id }, data: { paid: false, settledAt: null, source: null, cashboxId: null } });
      } else {
        const src = await settleLedger(tx, item, str(fd, "source") || "MARK", me.id);
        await tx.ledgerItem.update({ where: { id }, data: { paid: true, settledAt: new Date(), source: src, cashboxId: src?.startsWith("box:") ? src.slice(4) : null } });
      }
    });
    await audit(me, "UPDATE", "LedgerItem", { entityId: id, label: `${item.title}: ${item.paid ? "ödeme geri alındı" : "ödendi"}` });
  });
  return done("Kaydedildi");
}

export async function deleteLedgerItem(fd: FormData) {
  const me = await requirePerm("finance.incomeExpense");
  const id = str(fd, "id");
  const item = await db.ledgerItem.findUnique({ where: { id } });
  if (!item) return fail("Kalem bulunamadı");
  if (item.source?.startsWith("card:")) return fail("Bu gider kredi kartından ödendi; silmek için Kredi kartları sayfasında hareketi geri alın");
  await db.$transaction(async (tx) => {
    if (item.paid) await unsettleLedger(tx, id, me.id);
    await tx.ledgerItem.delete({ where: { id } });
  });
  await audit(me, "DELETE", "LedgerItem", { entityId: id, label: `${item.title} silindi` });
  return done("Silindi");
}

/** Önceki ayın "her ay tekrarlanır" kalemlerini bu aya kopyala (aynı adlı kalem varsa atla); kategori, etiket, araç ve proje dağıtımı da gelir */
export async function copyRecurringItems(fd: FormData) {
  const me = await requirePerm("finance.incomeExpense");
  const month = validMonth(str(fd, "month"));
  const k = await db.$transaction((tx) => copyRecurring(month, tx));
  await audit(me, "CREATE", "LedgerItem", { label: `${k} tekrarlanan kalem ${month} ayına aktarıldı` });
  return done(k ? `${k} kalem bu aya aktarıldı` : "Aktarılacak kalem yok");
}

// ─────────────── Partner ödeşme ───────────────

export async function savePartnerSettlement(fd: FormData) {
  const me = await requirePerm("finance.reports", "partners.manage");
  const partnerId = str(fd, "partnerId");
  const direction = str(fd, "direction") === "BIZ_ALDIK" ? "BIZ_ALDIK" : "BIZ_ODEDIK";
  const amount = r2(num(fd, "amount"));
  await attempt(async () => {
    if (!(amount > 0)) throw new UserError("Tutar girin");
    const p = await db.partner.findUnique({ where: { id: partnerId } });
    if (!p) throw new UserError("Partner seçin");
    await db.$transaction(async (tx) => {
      const s = await source(tx, str(fd, "source"));
      // [2026-12-29] kasa eksiye düşerse engellenmez, uyarılır (cashMove)
      const st = await tx.partnerSettlement.create({ data: { partnerId, direction, amount, cashboxId: str(fd, "source"), note: optStr(fd, "note") } });
      await cashMove(tx, { ...s, amount: direction === "BIZ_ODEDIK" ? -amount : amount, kind: "ODESME", refType: "PartnerSettlement", refId: st.id, note: `${p.name} · ${direction === "BIZ_ODEDIK" ? "ödeme yaptık" : "ödeme aldık"}${optStr(fd, "note") ? ` · ${optStr(fd, "note")}` : ""}`, userId: me.id });
    });
    await audit(me, "CREATE", "PartnerSettlement", { label: `${p.name} ödeşme ${tl(amount)}` });
  });
  return done("Ödeşme kaydedildi");
}



type EarnRow = { date?: string; person?: string; type?: string; orderNo?: string; note?: string; amount?: number; status?: string };

/** "Excel'den yükle": hakediş satırları Bekliyor olarak eklenir; ödeme her zaman kasa/banka hareketiyle ayrıca yapılır */
export async function importEarnings(fd: FormData) {
  const me = await requirePerm("earnings.pay");
  let rows: EarnRow[];
  try { rows = JSON.parse(str(fd, "rows") || "[]"); } catch { return fail("Dosya okunamadı"); }
  rows = rows.filter((r) => r.person?.trim() || Number(r.amount) > 0);
  if (!rows.length) return fail("Dosyada işlenecek satır yok");
  if (rows.length > 2000) return fail("Tek seferde en çok 2000 satır yüklenebilir");
  const result = await attempt(async () => db.$transaction(async (tx) => {
    const users = await tx.user.findMany({ select: { id: true, name: true, email: true } });
    const low = (s: string) => s.trim().toLocaleLowerCase("tr");
    const findUser = (s: string) => users.filter((u) => low(u.name) === low(s) || (u.email && low(u.email) === low(s)));
    const typeOf = (s: string | undefined): "IS_EMRI" | "SATICI_PRIMI" | "SATIS_PRIMI" | null => {
      const t = low(s ?? "");
      if (!t || t.startsWith("iş") || t.startsWith("servis")) return "IS_EMRI";
      if (t.includes("satıcı")) return "SATICI_PRIMI";
      if (t.includes("satış")) return "SATIS_PRIMI";
      return null;
    };
    const errs: string[] = [];
    const ready: { userId: string; type: "IS_EMRI" | "SATICI_PRIMI" | "SATIS_PRIMI"; workOrderId: string | null; amount: number; note: string | null; createdAt?: Date }[] = [];
    let paidSkipped = 0;
    for (const [i, r] of rows.entries()) {
      const line = `Satır ${i + 2}`;
      if (/ödendi/i.test(r.status ?? "")) { paidSkipped++; continue; }
      const who = r.person?.trim() ?? "";
      const us = who ? findUser(who) : [];
      if (!who) { errs.push(`${line}: personel boş`); continue; }
      if (!us.length) { errs.push(`${line}: "${who}" adında personel yok`); continue; }
      if (us.length > 1) { errs.push(`${line}: "${who}" adında birden fazla personel var, e-posta yazın`); continue; }
      const amount = r2(Number(r.amount));
      if (!(amount > 0)) { errs.push(`${line}: tutar sıfırdan büyük olmalı`); continue; }
      const type = typeOf(r.type);
      if (!type) { errs.push(`${line}: tür "${r.type}" tanınmadı (Servis, Satıcı primi ya da Satış primi)`); continue; }
      let workOrderId: string | null = null;
      const no = (r.orderNo ?? "").replace(/\D/g, "");
      if (no) {
        const wo = await tx.workOrder.findUnique({ where: { orderNo: Number(no) }, select: { id: true } });
        if (!wo) { errs.push(`${line}: ${no} numaralı servis yok`); continue; }
        workOrderId = wo.id;
      }
      let createdAt: Date | undefined;
      const dm = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec((r.date ?? "").trim());
      if (dm) {
        const dt = parseDate(`${dm[3]}-${dm[2].padStart(2, "0")}-${dm[1].padStart(2, "0")}T12:00`);
        if (!dt || Number.isNaN(dt.getTime()) || dt.getTime() > Date.now() + 86400000) { errs.push(`${line}: tarih geçersiz`); continue; }
        createdAt = dt;
      } else if ((r.date ?? "").trim()) { errs.push(`${line}: tarih gg.aa.yyyy olmalı`); continue; }
      ready.push({ userId: us[0].id, type, workOrderId, amount, note: r.note?.trim() || null, createdAt });
    }
    if (errs.length) throw new UserError(`Dosya kaydedilmedi, ${errs.length} satırda sorun var. ${errs.slice(0, 5).join(" · ")}${errs.length > 5 ? " …" : ""}`);
    let created = 0, dup = 0;
    for (const x of ready) {
      const same = await tx.earning.findFirst({ where: { userId: x.userId, type: x.type, workOrderId: x.workOrderId, amount: x.amount, note: x.note } });
      if (same) { dup++; continue; }
      await tx.earning.create({ data: { ...x, status: "PENDING", history: pushHistory(null, { action: "import", by: me.name }) } });
      created++;
    }
    return { created, dup, paidSkipped };
  }, { timeout: 60000 }));
  const { created, dup, paidSkipped } = result;
  await audit(me, "CREATE", "Earning", { label: `Excel'den ${created} hakediş yüklendi${dup ? `, ${dup} tekrar atlandı` : ""}${paidSkipped ? `, ${paidSkipped} ödenmiş satır atlandı` : ""}` });
  return done(`${created} hakediş Bekliyor olarak eklendi${dup ? `, ${dup} satır zaten kayıtlı olduğu için atlandı` : ""}${paidSkipped ? `, ${paidSkipped} "Ödendi" satırı atlandı (ödeme kasa/banka hareketiyle yapılır)` : ""}`, "/finans/hakedisler");
}
