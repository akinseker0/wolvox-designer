"use server";
// Firma kredi kartı işlemleri (müşteri istek listesi bölüm 5; Wolvox KREDI_KARTI hareketleri).
// Kart borcu yalnız CardTransaction ile değişir. Borç ödemesinde para kasadan / bankadan CashMovement ile çıkar; geri almada ters hareket yazılır.
import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";
import { guessCategory } from "@/lib/incomeExpense";
import { requirePerm } from "@/lib/auth";
import { attempt, done, UserError } from "@/lib/action";
import { audit } from "@/lib/audit";
import { bool, isoDate, n, num, optStr, str, tl } from "@/lib/format";
import { moveDate, reversalData, sourceOf } from "@/lib/bank";
import { installmentsOf } from "@/lib/bank-labels";
import { addMonth, CARD_TX_KIND, dueOfMonth, splitInstallments, statementOf } from "@/lib/cards";
import { cellsOf, parseAmount, parseDay, statementLines } from "@/lib/statement-parse";

const r2 = (x: number) => Math.round(x * 100) / 100;

async function cardOf(id: string) {
  const c = await db.bankAccount.findUnique({ where: { id } });
  if (!c || c.kind !== "KREDI_KARTI") throw new UserError("Kredi kartı bulunamadı");
  return c;
}
const tagsOf = (fd: FormData) => ({ costCenterId: optStr(fd, "costCenterId"), projectId: optStr(fd, "projectId") });

/** Harcama (taksitli olabilir), iade ya da faiz / masraf. Harcamada "gider olarak işle" seçilirse gelir-gidere ödenmiş gider açılır. */
export async function addCardTransaction(fd: FormData) {
  const me = await requirePerm("finance.allCash");
  const back = optStr(fd, "back") ?? undefined;
  await attempt(async () => {
    const card = await cardOf(str(fd, "cardId"));
    if (card.closedAt) throw new UserError("Kapanmış karta hareket girilmez");
    const kind = str(fd, "kind");
    if (!["HARCAMA", "IADE", "FAIZ_MASRAF"].includes(kind)) throw new UserError("İşlem türünü seçin");
    const total = r2(num(fd, "amount"));
    if (!(total > 0)) throw new UserError("Tutar girin");
    const date = moveDate(str(fd, "date"));
    const count = kind === "HARCAMA" ? installmentsOf(fd.get("installments")) : 1;
    const merchant = optStr(fd, "merchant"), category = optStr(fd, "category"), note = optStr(fd, "note");
    const tags = tagsOf(fd);
    const first = statementOf(card, date);
    const groupNo = count > 1 || kind === "HARCAMA" ? randomUUID() : null;
    const sign = kind === "IADE" ? -1 : 1;
    const cardCategoryId = kind === "HARCAMA" && bool(fd, "asExpense") ? await guessCategory("EXPENSE", `${merchant ?? ""} ${category ?? ""}`) : null;
    await db.$transaction(async (tx) => {
      let ledgerItemId: string | null = null;
      if (kind === "HARCAMA" && bool(fd, "asExpense")) {
        const li = await tx.ledgerItem.create({
          data: {
            kind: "EXPENSE", title: merchant ?? "Kredi kartı harcaması", amount: total, category, note: `${card.name} kartından${count > 1 ? `, ${count} taksit` : ""}${note ? ` · ${note}` : ""}`,
            period: isoDate(date).slice(0, 7), paid: true, settledAt: date, date, source: `card:${card.id}`, ...tags,
            categoryId: cardCategoryId,
          },
        });
        ledgerItemId = li.id;
      }
      const parts = splitInstallments(total, count);
      for (const [i, amt] of parts.entries()) {
        const month = addMonth(first.month, i);
        await tx.cardTransaction.create({
          data: {
            bankAccountId: card.id, date, kind, amount: sign * amt, groupNo, installmentNo: i + 1, installmentCount: count,
            statementMonth: month, dueDate: dueOfMonth(card, month), merchant, category, note, ledgerItemId, createdById: me.id, ...tags,
          },
        });
      }
    });
    await audit(me, "CREATE", "CardTransaction", { entityId: card.id, label: `${card.name}: ${CARD_TX_KIND[kind]} ${tl(total)}${count > 1 ? ` (${count} taksit)` : ""}${merchant ? ` · ${merchant}` : ""}` });
  });
  return done("Kart hareketi kaydedildi", back);
}

/** Kart borcu ödemesi: seçilen kasadan / bankadan para çıkar, kart borcu düşer. */
export async function payCard(fd: FormData) {
  const me = await requirePerm("finance.allCash");
  const back = optStr(fd, "back") ?? undefined;
  await attempt(async () => {
    const card = await cardOf(str(fd, "cardId"));
    const amount = r2(num(fd, "amount"));
    if (!(amount > 0)) throw new UserError("Ödenen tutarı girin");
    const date = moveDate(str(fd, "date"));
    await db.$transaction(async (tx) => {
      const src = await sourceOf(tx, str(fd, "source"));
      if (src.currency !== card.currency) throw new UserError(`Ödeme hesabı ${src.currency}, kart ${card.currency}; aynı para biriminden ödeyin`);
      if (src.cashboxId) {
        const bal = await tx.cashMovement.aggregate({ _sum: { amount: true }, where: { cashboxId: src.cashboxId, method: "CASH" } });
        if (amount - n(bal._sum.amount) > 0.009) throw new UserError(`${src.label} nakit bakiyesi ${tl(bal._sum.amount)}`);
      }
      const st = statementOf(card, date);
      const t = await tx.cardTransaction.create({ data: { bankAccountId: card.id, date, kind: "ODEME", amount: -amount, statementMonth: st.month, dueDate: st.due, note: optStr(fd, "note"), createdById: me.id } });
      const cm = await tx.cashMovement.create({
        data: {
          cashboxId: src.cashboxId ?? null, bankAccountId: src.bankAccountId ?? null, method: src.method, kind: "BANKA_FIS", category: "KK_ODEME",
          amount: -amount, refType: "CardTransaction", refId: t.id, note: `${card.name} kredi kartı borç ödemesi`, userId: me.id, createdAt: date,
          currency: card.currency === "TRY" ? null : card.currency,
        },
      });
      await tx.cardTransaction.update({ where: { id: t.id }, data: { cashMovementId: cm.id } });
    });
    await audit(me, "CREATE", "CardTransaction", { entityId: card.id, label: `${card.name}: borç ödemesi ${tl(amount)}` });
  });
  return done("Kart borcu ödendi", back);
}

/**
 * [MÜŞTERİ 5b.5] Kart harcamasını / iadesini ilgili alış ya da masraf faturasıyla eşleştirir.
 * Fatura, iç belge no ya da tedarikçinin fatura numarasıyla bulunur; taksitli harcamada bütün taksitler aynı faturaya bağlanır.
 * Boş numara bağı kaldırır. Para ve borç değişmez, yalnız eşleştirme kaydı.
 */
export async function linkCardInvoice(fd: FormData) {
  const me = await requirePerm("finance.allCash");
  const back = optStr(fd, "back") ?? undefined;
  let msg = "Fatura bağı kaldırıldı";
  await attempt(async () => {
    const t = await db.cardTransaction.findUnique({ where: { id: str(fd, "id") }, include: { bankAccount: { select: { name: true } } } });
    if (!t) throw new UserError("Kart hareketi bulunamadı");
    if (!["HARCAMA", "IADE"].includes(t.kind)) throw new UserError("Yalnız harcama ve iade faturaya bağlanır");
    const ref = optStr(fd, "ref")?.trim() ?? null;
    let invoiceId: string | null = null, label = "";
    if (ref) {
      const found = await db.invoice.findMany({
        where: { docType: { in: ["ALIS", "ALIS_IADE", "MASRAF"] }, status: { not: "CANCELLED" }, OR: [{ docNo: ref }, { supplierInvoiceNo: ref }, { invoiceNo: ref }] },
        select: { id: true, docNo: true, supplierInvoiceNo: true, buyerName: true }, take: 3,
      });
      if (!found.length) throw new UserError(`"${ref}" numaralı alış / masraf faturası bulunamadı`);
      if (found.length > 1) throw new UserError(`"${ref}" numarası birden çok faturada var (${found.map((f) => f.docNo ?? f.supplierInvoiceNo).join(", ")}); iç belge numarasını yazın`);
      invoiceId = found[0].id;
      label = found[0].docNo ?? found[0].supplierInvoiceNo ?? ref;
      msg = `Faturaya bağlandı: ${label}`;
    }
    const where = t.groupNo ? { groupNo: t.groupNo } : { id: t.id };
    await db.cardTransaction.updateMany({ where, data: { invoiceId } });
    await audit(me, "UPDATE", "CardTransaction", { entityId: t.bankAccountId, label: `${t.bankAccount.name}: ${t.merchant ?? CARD_TX_KIND[t.kind]} ${invoiceId ? `faturaya bağlandı (${label})` : "fatura bağı kaldırıldı"}` });
  });
  return done(msg, back);
}

/** Hareketi geri alır. Ödemede kasaya / bankaya ters hareket yazılır; taksitli harcamada bütün taksitler ve bağlı gider kaydı silinir. */
export async function deleteCardTransaction(fd: FormData) {
  const me = await requirePerm("finance.allCash");
  const back = optStr(fd, "back") ?? undefined;
  await attempt(async () => {
    const t = await db.cardTransaction.findUnique({ where: { id: str(fd, "id") }, include: { bankAccount: { select: { name: true } } } });
    if (!t) throw new UserError("Kart hareketi bulunamadı");
    await db.$transaction(async (tx) => {
      if (t.kind === "ODEME" && t.cashMovementId) {
        const r = await tx.cashMovement.findUnique({ where: { id: t.cashMovementId } });
        if (r) {
          await tx.cashMovement.create({ data: reversalData(r, `Geri alındı · ${r.note ?? ""}`, me.id) });
          await tx.cashMovement.update({ where: { id: r.id }, data: { refType: "CardTransactionUndone" } });
        }
      }
      const group = t.groupNo ? await tx.cardTransaction.findMany({ where: { groupNo: t.groupNo }, select: { id: true, ledgerItemId: true } }) : [{ id: t.id, ledgerItemId: t.ledgerItemId }];
      await tx.cardTransaction.deleteMany({ where: { id: { in: group.map((g) => g.id) } } });
      const li = [...new Set(group.map((g) => g.ledgerItemId).filter((x): x is string => !!x))];
      if (li.length) await tx.ledgerItem.deleteMany({ where: { id: { in: li }, source: { startsWith: "card:" } } });
    });
    await audit(me, "DELETE", "CardTransaction", { entityId: t.bankAccountId, label: `${t.bankAccount.name}: ${CARD_TX_KIND[t.kind] ?? t.kind} ${tl(Math.abs(n(t.amount)))} silindi` });
  });
  return done("Kart hareketi geri alındı", back);
}

/**
 * Kart ekstresini (internet şubesinden CSV ya da Excel'den kopyalanan "tarih; açıklama; tutar" satırları) içe aktarır.
 * Pozitif tutar harcama, negatif tutar iade / ödeme olarak alınır ("ödeme" geçen satır borç ödemesi sayılmaz, yalnız iade yazılır;
 * borç ödemesi para çıkışıyla birlikte Ödeme formundan girilir). Aynı satır ikinci kez yazılmaz.
 */
export async function importCardStatement(fd: FormData) {
  const me = await requirePerm("finance.allCash");
  const back = optStr(fd, "back") ?? undefined;
  let added = 0, skipped = 0, bad = 0, payments = 0, manual = 0;
  await attempt(async () => {
    const card = await cardOf(str(fd, "cardId"));
    let lines: string[];
    try { lines = await statementLines(fd); } catch (e) { throw new UserError((e as Error).message); }
    if (!lines.length) throw new UserError("Ekstre satırlarını yapıştırın ya da CSV dosyası seçin");
    if (lines.length > 2000) throw new UserError("Bir seferde en çok 2000 satır aktarılır");
    const seen = new Map<string, number>(), made = new Map<string, number>();
    await db.$transaction(async (tx) => {
      for (const [i, line] of lines.entries()) {
        const cells = cellsOf(line);
        if (i === 0 && !parseDay(cells[0])) continue;
        if (cells.length < 3) { bad++; continue; }
        const day = parseDay(cells[0]);
        const amount = Math.round(parseAmount(cells[cells.length - 1]) * 100) / 100;
        const desc = cells.slice(1, -1).join(" ").slice(0, 300);
        if (!day || !Number.isFinite(amount) || !amount) { bad++; continue; }
        if (amount < 0 && /ödeme|odeme|payment/i.test(desc)) { payments++; continue; }
        const key = `${day}|${amount}|${desc}`;
        // aynı gün aynı tutarlı iki gerçek harcama olabilir: dosyadaki n. tekrar, önceden aktarılmış n. satırla eşleşir
        const occ = (seen.get(key) ?? 0) + 1; seen.set(key, occ);
        const imported = (await tx.cardTransaction.count({ where: { bankAccountId: card.id, importKey: key } })) - (made.get(key) ?? 0);
        if (occ <= imported) { skipped++; continue; }
        const date = moveDate(day);
        // [ÜST ÜSTE BİNME] Elle girilmiş aynı gün, aynı tutarlı hareket (taksitli harcamanın satırı dahil) tekrar eklenmez
        if (occ - imported <= await tx.cardTransaction.count({ where: { bankAccountId: card.id, importKey: null, kind: amount > 0 ? { in: ["HARCAMA", "FAIZ_MASRAF"] } : "IADE", OR: [{ amount: { gte: Math.abs(amount) - 0.01, lte: Math.abs(amount) + 0.01 } }, { amount: { gte: -Math.abs(amount) - 0.01, lte: -Math.abs(amount) + 0.01 } }], date: { gte: new Date(+date - 86400000), lte: new Date(+date + 86400000) } } })) { manual++; continue; }
        made.set(key, (made.get(key) ?? 0) + 1);
        const st = statementOf(card, date);
        await tx.cardTransaction.create({ data: { bankAccountId: card.id, date, kind: amount > 0 ? "HARCAMA" : "IADE", amount, statementMonth: st.month, dueDate: st.due, merchant: desc || null, importKey: key, note: "Ekstreden aktarıldı", createdById: me.id } });
        added++;
      }
    }, { timeout: 60_000 });
    await audit(me, "CREATE", "CardTransaction", { entityId: card.id, label: `${card.name} ekstre aktarımı: ${added} satır` });
  });
  return done(`${added} satır eklendi${skipped ? `, ${skipped} satır zaten kayıtlıydı` : ""}${manual ? `, ${manual} satır elle girilmiş harcamayla eşleşti ve atlandı` : ""}${payments ? `, ${payments} ödeme satırı atlandı (ödemeyi Borç öde formundan girin)` : ""}${bad ? `, ${bad} satır okunamadı` : ""}`, back);
}
