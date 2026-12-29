"use server";
// Banka ve kasa işlemleri (müşteri istek listesi bölüm 2-3; Wolvox: Banka fişi, Kasa fişi, Kredi kullanımı, POS, döviz alış-satış).
// Para her zaman CashMovement ile değişir; geri alma ters hareket yazar, kayıt silinmez.
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requirePerm } from "@/lib/auth";
import { attempt, done, fail, UserError } from "@/lib/action";
import { bankPos } from "@/lib/ledger";
import { earlyClose, ratePlan, type PlanRow } from "@/lib/loan-plan";
import { audit } from "@/lib/audit";
import { bool, money, n, num, optNum, optStr, parseDate, str, tl } from "@/lib/format";
import { cariDocNo } from "@/lib/doc-counter";
import { rateOf } from "@/lib/fx";
import { loanPlan, moveDate, posRows, reversalData, sourceOf } from "@/lib/bank";
import { CATEGORY_LABEL, FIS_KIND } from "@/lib/bank-labels";
import { parseAmount, parseDay } from "@/lib/statement-parse";
import { FEATURES } from "@/lib/features";

type Tx = Prisma.TransactionClient;
const r2 = (x: number) => Math.round(x * 100) / 100;

async function balance(tx: Tx | typeof db, s: { cashboxId?: string; bankAccountId?: string }, cashOnly: boolean) {
  const r = await tx.cashMovement.aggregate({ _sum: { amount: true }, where: { ...(s.cashboxId ? { cashboxId: s.cashboxId, ...(cashOnly ? { method: "CASH" as const } : {}) } : { bankAccountId: s.bankAccountId }) } });
  return n(r._sum.amount);
}

/** Masraf merkezi, proje, şube, personel seçimi (formda boş bırakılabilir) */
function tags(fd: FormData) {
  return { costCenterId: optStr(fd, "costCenterId"), projectId: optStr(fd, "projectId"), branchId: optStr(fd, "branchId"), staffUserId: optStr(fd, "staffUserId") };
}

// ─────────────── Banka / kasa fişi ───────────────

/** Banka fişi (havale, EFT, masraf, komisyon, faiz) ya da kasa fişi (nakit giriş / çıkış, masraf). Cari seçilirse cariye de yazılır. */
export async function saveFis(fd: FormData) {
  const me = await requirePerm("finance.allCash");
  const target = str(fd, "target");
  const back = optStr(fd, "back") ?? undefined;
  await attempt(async () => {
    const kind = str(fd, "category");
    const k = FIS_KIND[kind];
    if (!k) throw new UserError("Fiş türünü seçin");
    const amount = r2(num(fd, "amount"));
    if (!(amount > 0)) throw new UserError("Tutar sıfırdan büyük olmalı");
    const fee = r2(optNum(fd, "fee") ?? 0);
    if (fee < 0) throw new UserError("Masraf eksi olamaz");
    const date = moveDate(str(fd, "date"));
    const note = optStr(fd, "note");
    const docNo = optStr(fd, "docNo");
    const customerId = k.cari ? optStr(fd, "customerId") : null;
    // dövizli hesapta kur her satıra yazılır (gelir-gider TL karşılığı için)
    const pre = await sourceOf(db, target);
    const fxRate = pre.currency === "TRY" ? null : (n(optNum(fd, "fxRate")) || (await rateOf(pre.currency)) || null);
    if (pre.currency !== "TRY" && !fxRate) throw new UserError(`${pre.currency} kuru yok; kuru yazın`);
    await db.$transaction(async (tx) => {
      const src = await sourceOf(tx, target);
      if (src.cashboxId && !k.box) throw new UserError(`${k.label} kasada değil bankada yapılır`);
      if (src.bankAccountId && !k.bank) throw new UserError(`${k.label} bankada değil kasada yapılır`);
      const c = customerId ? await tx.customer.findFirst({ where: { id: customerId, deletedAt: null }, select: { id: true, name: true } }) : null;
      if (customerId && !c) throw new UserError("Cari bulunamadı");
      // kasada yalnız nakit çıkabilir
      if (k.sign < 0 && src.cashboxId) {
        const bal = await balance(tx, { cashboxId: src.cashboxId }, true);
        if (amount + fee - bal > 0.009) throw new UserError(`${src.label} nakit bakiyesi ${tl(bal)}; daha fazlası çıkamaz`);
      }
      const label = `${k.label}${c ? ` · ${c.name}` : ""}${note ? ` · ${note}` : ""}`;
      const cm = await tx.cashMovement.create({
        data: {
          cashboxId: src.cashboxId ?? null, bankAccountId: src.bankAccountId ?? null, amount: k.sign * amount, method: src.method, kind: src.cashboxId ? "KASA_FIS" : "BANKA_FIS", category: kind,
          note: label, docNo, userId: me.id, createdAt: date, customerId: c?.id ?? null, currency: src.currency === "TRY" ? null : src.currency, fxRate, ...tags(fd),
        },
      });
      if (fee > 0) {
        await tx.cashMovement.create({
          data: { cashboxId: src.cashboxId ?? null, bankAccountId: src.bankAccountId ?? null, amount: -fee, method: src.method, kind: src.cashboxId ? "KASA_FIS" : "BANKA_FIS", category: "KOMISYON", note: `${k.label} masrafı${c ? ` · ${c.name}` : ""}`, docNo, userId: me.id, createdAt: date, refType: "CashMovement", refId: cm.id, currency: src.currency === "TRY" ? null : src.currency, fxRate, ...tags(fd) },
        });
      }
      if (c) {
        // dövizli hesapta cariye TL karşılığı yazılır
        const rate = src.currency === "TRY" ? 1 : fxRate!;
        const tlAmount = r2(amount * rate);
        const no = await cariDocNo(tx, docNo);
        const am = await tx.accountMovement.create({
          data: {
            customerId: c.id, date, debit: k.sign < 0 ? tlAmount : 0, credit: k.sign > 0 ? tlAmount : 0, kind: k.sign > 0 ? "CARI_TAHSILAT" : "CARI_ODEME", auto: false, docNo: no, note: `${k.label}${note ? ` · ${note}` : ""}`, cashMovementId: cm.id, userId: me.id,
            ...(src.currency !== "TRY" ? { currency: src.currency, fxRate: rate, fxDebit: k.sign < 0 ? amount : 0, fxCredit: k.sign > 0 ? amount : 0 } : {}),
          },
        });
        await tx.cashMovement.update({ where: { id: cm.id }, data: { refType: "AccountMovement", refId: am.id } });
      }
    });
    await audit(me, "CREATE", "CashMovement", { label: `${k.label} ${tl(amount)}${fee ? ` + masraf ${tl(fee)}` : ""}`, customerId: customerId ?? undefined });
  });
  return done("Fiş kaydedildi", back);
}

/** Fişi geri alır: ters hareket yazar (iz kalır), varsa cari satırını ve masraf satırını da geri alır. */
export async function reverseFis(fd: FormData) {
  const me = await requirePerm("finance.allCash");
  const back = optStr(fd, "back") ?? undefined;
  await attempt(async () => {
    const m = await db.cashMovement.findUnique({ where: { id: str(fd, "id") } });
    // Yalnız elle girilen fiş (cari seçilmişse AccountMovement'a bağlı); kart ödemesi, kredi, POS komisyonu kendi sayfasından geri alınır
    if (!m || !["BANKA_FIS", "KASA_FIS"].includes(m.kind) || (m.refType !== null && m.refType !== "AccountMovement")) throw new UserError("Yalnız elle girilen banka / kasa fişi buradan geri alınır");
    if (await db.cashMovement.findFirst({ where: { kind: "IADE", OR: [{ refType: "CashMovement", refId: m.id }, ...(m.refType === "AccountMovement" && m.refId ? [{ refType: "AccountMovement", refId: m.refId }] : [])] } })) throw new UserError("Bu fiş zaten geri alınmış");
    await db.$transaction(async (tx) => {
      const related = [m, ...(await tx.cashMovement.findMany({ where: { refType: "CashMovement", refId: m.id, kind: { not: "IADE" } } }))];
      for (const r of related) {
        await tx.cashMovement.create({
          data: reversalData(r, `Geri alındı · ${r.note ?? CATEGORY_LABEL[r.category ?? ""] ?? ""}`, me.id),
        });
      }
      if (m.refType === "AccountMovement" && m.refId) await tx.accountMovement.deleteMany({ where: { id: m.refId } });
    });
    await audit(me, "DELETE", "CashMovement", { entityId: m.id, label: `Fiş geri alındı: ${m.note ?? ""} ${tl(m.amount)}` });
  });
  return done("Fiş geri alındı", back);
}

// ─────────────── Transfer ve döviz alış-satış ───────────────

/** Kasa / banka arası aktarım. Para birimleri farklıysa hedef tutar girilir (döviz alış / satış), kur ikisinden hesaplanır. */
export async function transferMoney(fd: FormData) {
  const me = await requirePerm("finance.allCash");
  const back = optStr(fd, "back") ?? undefined;
  await attempt(async () => {
    if (str(fd, "from") === str(fd, "to")) throw new UserError("Kaynak ve hedef aynı olamaz");
    const amount = r2(num(fd, "amount"));
    if (!(amount > 0)) throw new UserError("Tutar girin");
    const date = moveDate(str(fd, "date"));
    const docNo = optStr(fd, "docNo");
    let label = "";
    await db.$transaction(async (tx) => {
      const from = await sourceOf(tx, str(fd, "from")), to = await sourceOf(tx, str(fd, "to"));
      const bal = await balance(tx, { cashboxId: from.cashboxId, bankAccountId: from.bankAccountId }, !!from.cashboxId);
      if (amount - bal > 0.009) throw new UserError(`${from.label} bakiyesi ${money(bal, from.currency)}; daha fazlası aktarılamaz`);
      let toAmount = amount, fxRate: number | null = null, cat: string | null = null;
      if (from.currency !== to.currency) {
        toAmount = r2(num(fd, "toAmount"));
        if (!(toAmount > 0)) throw new UserError(`Para birimleri farklı (${from.currency} → ${to.currency}); hedef hesaba geçecek tutarı yazın`);
        // kur: 1 döviz = ? TL
        if (from.currency === "TRY") { fxRate = amount / toAmount; cat = "DOVIZ_ALIS"; }
        else if (to.currency === "TRY") { fxRate = toAmount / amount; cat = "DOVIZ_SATIS"; }
        else { fxRate = toAmount / amount; cat = "DOVIZ_ALIS"; }
      }
      const method = from.cashboxId && to.cashboxId ? "CASH" : "TRANSFER";
      label = `${from.label} → ${to.label}`;
      const note = optStr(fd, "note") ?? label;
      const kind = cat ? "DOVIZ" : "TRANSFER";
      const out = await tx.cashMovement.create({ data: { cashboxId: from.cashboxId ?? null, bankAccountId: from.bankAccountId ?? null, amount: -amount, method: from.cashboxId ? "CASH" : method, kind, category: cat, note, docNo, userId: me.id, createdAt: date, currency: from.currency === "TRY" ? null : from.currency, fxRate, fxAmount: cat ? toAmount : null } });
      const inn = await tx.cashMovement.create({ data: { cashboxId: to.cashboxId ?? null, bankAccountId: to.bankAccountId ?? null, amount: toAmount, method: to.cashboxId ? "CASH" : method, kind, category: cat, note, docNo, userId: me.id, createdAt: date, currency: to.currency === "TRY" ? null : to.currency, fxRate, fxAmount: cat ? amount : null, refType: "CashMovement", refId: out.id } });
      // çıkan bacak da girene bağlanır; geri alma iki bacağı birlikte bulur (eski kayıtlarda yalnız giren bacak çıkana bağlı)
      await tx.cashMovement.update({ where: { id: out.id }, data: { refType: "CashMovement", refId: inn.id } });
    });
    await audit(me, "CREATE", "CashMovement", { label: `Aktarım ${label} ${tl(amount)}` });
  });
  return done("Aktarıldı", back);
}

/** [WOLVOX] Aktarımı / döviz işlemini geri alır: iki bacağa da ters hareket (IADE) yazar, kayıt silinmez (kasa izi kalır).
 *  Wolvox'ta kasa transferi silinince bağlı karşı hareket de gider; burada ikisi tek işlemde geri alınır, iki bakiye eski haline döner.
 *  Döviz işleminde iki para birimi de taşındığı tutarla geri döner; döviz işlemi gelir / gider (kur farkı) satırı yazmadığı için başka satır yoktur. */
export async function reverseTransfer(fd: FormData) {
  const me = await requirePerm("finance.allCash");
  const back = optStr(fd, "back") ?? undefined;
  let label = "", firstId = "";
  await attempt(async () => {
    await db.$transaction(async (tx) => {
      const m = await tx.cashMovement.findUnique({ where: { id: str(fd, "id") } });
      if (!m || !["TRANSFER", "DOVIZ"].includes(m.kind)) throw new UserError("Yalnız aktarım / döviz işlemi buradan geri alınır");
      // karşı bacak: bağlantıdan (refType CashMovement); bağlantısız eski kayıt için tahmin yapılmaz
      let other = m.refType === "CashMovement" && m.refId ? await tx.cashMovement.findUnique({ where: { id: m.refId } }) : null;
      if (!other || other.kind !== m.kind) other = await tx.cashMovement.findFirst({ where: { refType: "CashMovement", refId: m.id, kind: m.kind } });
      if (!other || Math.sign(n(other.amount)) === Math.sign(n(m.amount))) throw new UserError("Bu aktarımın karşı hareketi bulunamadı; geri alınamaz. Gerekirse kasa / banka fişiyle düzeltin");
      const [out, inn] = n(m.amount) < 0 ? [m, other] : [other, m];
      if (await tx.cashMovement.findFirst({ where: { kind: "IADE", refType: "CashMovement", refId: { in: [out.id, inn.id] } } })) throw new UserError("Bu aktarım zaten geri alınmış");
      // paranın geçtiği taraf geri verebilmeli (kasada nakit, bankada hesap bakiyesi; aktarımdaki denetimle aynı)
      const dest = inn.cashboxId ? { cashboxId: inn.cashboxId } : { bankAccountId: inn.bankAccountId ?? undefined };
      const bal = await balance(tx, dest, !!inn.cashboxId);
      const amt = n(inn.amount);
      if (amt - bal > 0.009) {
        const name = inn.cashboxId ? (await tx.cashbox.findUnique({ where: { id: inn.cashboxId }, select: { name: true } }))?.name : (await tx.bankAccount.findUnique({ where: { id: inn.bankAccountId ?? "" }, select: { name: true } }))?.name;
        throw new UserError(`${name ?? "Hedef"} ${inn.cashboxId ? "nakit " : ""}bakiyesi ${money(bal, inn.currency ?? "TRY")}; aktarılan ${money(amt, inn.currency ?? "TRY")} geri alınamaz`);
      }
      const title = m.kind === "DOVIZ" ? "Döviz işlemi geri alındı" : "Aktarım geri alındı";
      // [2026-12-29 prova] ters hareket aktarımın kendi tarihini taşır (geçmiş tarihli aktarımın geri alması bugüne yazılıyordu,
      // iki tarafın o günkü bakiyesi ve ekstresi bozuluyordu)
      for (const r of [out, inn]) {
        await tx.cashMovement.create({ data: { ...reversalData(r, `${title} · ${r.note ?? ""}`, me.id), fxAmount: r.fxAmount, docNo: r.docNo, createdAt: r.createdAt } });
      }
      label = `${title}: ${out.note ?? ""} ${money(-n(out.amount), out.currency ?? "TRY")} → ${money(n(inn.amount), inn.currency ?? "TRY")}`;
      firstId = out.id;
    });
    await audit(me, "DELETE", "CashMovement", { entityId: firstId, label });
  });
  return done("Geri alındı; iki tarafa da ters hareket yazıldı", back);
}

// ─────────────── POS komisyonu ───────────────

/** Seçilen dönemde POS çekimlerinin komisyonunu, daha önce işlenmemiş kısmıyla bankaya gider olarak yazar. */
export async function bookPosCommission(fd: FormData) {
  const me = await requirePerm("finance.allCash");
  const back = optStr(fd, "back") ?? undefined;
  await attempt(async () => {
    const pos = await db.posDevice.findUnique({ where: { id: str(fd, "posId") } });
    if (!pos) throw new UserError("Kartla ödeme bilgisi bulunamadı");
    if (!parseDate(str(fd, "from")) || !parseDate(str(fd, "to"))) throw new UserError("Dönem seçin");
    const from = new Date(`${str(fd, "from")}T00:00:00+03:00`), to = new Date(+new Date(`${str(fd, "to")}T00:00:00+03:00`) + 86400000);
    const rows = await posRows({ from, to }, pos.id);
    const due = r2(rows.reduce((s, r) => s + r.commission, 0));
    const tag = `${str(fd, "from")}..${str(fd, "to")}`;
    // [ÜST ÜSTE BİNME] Daha önce işlenmiş, bu dönemle çakışan başka bir dönem varsa o günler iki kez yazılmasın
    const others = await db.cashMovement.findMany({ where: { category: "POS_KOMISYON", refType: "PosDevice", refId: pos.id, docNo: { not: tag } }, select: { docNo: true, amount: true } });
    const net = new Map<string, number>();
    for (const o of others) if (o.docNo) net.set(o.docNo, (net.get(o.docNo) ?? 0) + n(o.amount));
    const fromS = str(fd, "from"), toS = str(fd, "to");
    const clash = [...net].find(([t, a]) => { const [f, e] = t.split(".."); return a < -0.009 && f && e && f <= toS && e >= fromS; });
    if (clash) throw new UserError(`${clash[0].replace("..", " – ")} dönemi bu POS için zaten işlenmiş; çakışmayan günleri seçin`);
    const booked = await db.cashMovement.aggregate({ _sum: { amount: true }, where: { category: "POS_KOMISYON", refType: "PosDevice", refId: pos.id, docNo: tag } });
    const left = r2(due + n(booked._sum.amount));
    if (!(left > 0.009)) throw new UserError("Bu dönemin komisyonu zaten işlenmiş");
    await db.cashMovement.create({ data: { bankAccountId: pos.bankAccountId, amount: -left, method: "CARD", kind: "BANKA_FIS", category: "POS_KOMISYON", refType: "PosDevice", refId: pos.id, docNo: tag, note: `${pos.name} komisyonu ${tag.replace("..", " – ")}`, userId: me.id, createdAt: to.getTime() > Date.now() ? new Date() : new Date(+to - 3600_000) } });
    await audit(me, "CREATE", "CashMovement", { entityId: pos.id, label: `${pos.name} POS komisyonu ${tl(left)}` });
  });
  return done("Komisyon bankaya işlendi", back);
}

// ─────────────── Banka kredisi ───────────────

export async function createLoan(fd: FormData) {
  const me = await requirePerm("finance.allCash");
  let id = "";
  await attempt(async () => {
    const bank = await db.bankAccount.findUnique({ where: { id: str(fd, "bankAccountId") } });
    if (!bank) throw new UserError("Kredinin geçeceği banka hesabını seçin");
    const name = str(fd, "name");
    if (!name) throw new UserError("Kredi adını yazın");
    const principal = r2(num(fd, "principal")), fee = r2(optNum(fd, "fee") ?? 0);
    const months = Math.max(1, Math.round(optNum(fd, "months") ?? 1));
    if (!(principal > 0)) throw new UserError("Anaparayı yazın");
    if (fee < 0) throw new UserError("Masraf eksi olamaz");
    const start = parseDate(str(fd, "startDate"));
    if (!start) throw new UserError("Kullanım tarihini seçin");
    const date = moveDate(str(fd, "startDate"));
    // [MÜŞTERİ 2026-12-24] Wolvox gibi: oranla eşit taksit (aylık faiz, BSMV, KKDF), bankanın Excel planı ya da (eski) toplam tutarla
    const monthlyRate = optNum(fd, "monthlyRate"), bsmv = optNum(fd, "bsmv") ?? 0, kkdf = optNum(fd, "kkdf") ?? 0;
    let plan: PlanRow[];
    if (str(fd, "planMode") === "banka") {
      let raw: { due: string; principal: number; interest: number; tax: number }[] = [];
      try { raw = JSON.parse(str(fd, "planRows") || "[]"); } catch { throw new UserError("Banka planı okunamadı; dosyayı yeniden seçin"); }
      if (!Array.isArray(raw) || !raw.length || raw.length > 360) throw new UserError("Banka planında 1 ile 360 arası taksit olmalı");
      plan = raw.map((x, i) => {
        const due = parseDate(String(x.due ?? ""));
        const p = r2(Number(x.principal)), fi = r2(Number(x.interest)), t = r2(Number(x.tax));
        if (!due || ![p, fi, t].every((v) => Number.isFinite(v) && v >= 0)) throw new UserError(`Banka planının ${i + 1}. satırı geçersiz`);
        return { no: i + 1, dueDate: new Date(+due + 12 * 3600_000), principal: p, interest: fi, tax: t, total: r2(p + fi + t) };
      });
      const sumP = r2(plan.reduce((x, y) => x + y.principal, 0));
      if (Math.abs(sumP - principal) > 0.05) throw new UserError(`Banka planındaki anapara toplamı ${tl(sumP)}, kredi anaparası ${tl(principal)}; ikisi aynı olmalı`);
    } else {
      const count = Math.round(num(fd, "count"));
      if (!(count >= 1 && count <= 360)) throw new UserError("Taksit sayısı 1 ile 360 arasında olmalı");
      const first = parseDate(str(fd, "firstDue"));
      if (!first) throw new UserError("İlk taksit tarihini seçin");
      if (monthlyRate != null) {
        if (!(monthlyRate >= 0 && monthlyRate < 100) || bsmv < 0 || kkdf < 0 || bsmv >= 100 || kkdf >= 100) throw new UserError("Faiz, BSMV ve KKDF oranı 0 ile 100 arasında olmalı");
        plan = ratePlan({ principal, count, monthlyRate, bsmv, kkdf, first: new Date(+first + 12 * 3600_000), months });
      } else {
        const interest = r2(optNum(fd, "interest") ?? 0), tax = r2(optNum(fd, "tax") ?? 0);
        if (interest < 0 || tax < 0) throw new UserError("Faiz ve vergi eksi olamaz");
        plan = loanPlan({ principal, interest, tax, count, first: new Date(+first + 12 * 3600_000), months });
      }
    }
    const count = plan.length, interest = r2(plan.reduce((x, y) => x + y.interest, 0)), tax = r2(plan.reduce((x, y) => x + y.tax, 0));
    const loan = await db.$transaction(async (tx) => {
      const l = await tx.bankLoan.create({ data: { bankAccountId: bank.id, name, loanNo: optStr(fd, "loanNo"), principal, interest, tax, fee, annualRate: monthlyRate != null ? Math.round(monthlyRate * 12 * 10000) / 10000 : optNum(fd, "annualRate"), startDate: date, installmentCount: count, note: optStr(fd, "note"), createdById: me.id, installments: { create: plan } } });
      const use = await tx.cashMovement.create({ data: { bankAccountId: bank.id, amount: principal, method: "TRANSFER", kind: "BANKA_FIS", category: "KREDI_KULLANIM", refType: "BankLoan", refId: l.id, note: `${name} kullanımı`, docNo: l.loanNo, userId: me.id, createdAt: date } });
      if (fee > 0) await tx.cashMovement.create({ data: { bankAccountId: bank.id, amount: -fee, method: "TRANSFER", kind: "BANKA_FIS", category: "KREDI_MASRAF", refType: "BankLoan", refId: l.id, note: `${name} dosya masrafı`, userId: me.id, createdAt: date } });
      await tx.bankLoan.update({ where: { id: l.id }, data: { cashMovementId: use.id } });
      return l;
    });
    id = loan.id;
    await audit(me, "CREATE", "BankLoan", { entityId: loan.id, label: `${name} ${tl(principal)}, ${count} taksit` });
  });
  return done("Kredi kaydedildi", id ? `/finans/krediler/${id}` : undefined);
}

/** Taksit ödemesi: anapara ve faiz / vergi ayrı satır olarak bankadan çıkar (faiz masraf raporuna girer). */
export async function payLoanInstallment(fd: FormData) {
  const me = await requirePerm("finance.allCash");
  const back = optStr(fd, "back") ?? undefined;
  await attempt(async () => {
    const inst = await db.bankLoanInstallment.findUnique({ where: { id: str(fd, "id") }, include: { loan: true } });
    if (!inst) throw new UserError("Taksit bulunamadı");
    if (inst.paidAt) throw new UserError("Bu taksit ödenmiş");
    if (inst.cancelledAt) throw new UserError("Kredi erken kapatıldı; bu taksit ödenmez");
    const target = optStr(fd, "source") ?? `bank:${inst.loan.bankAccountId}`;
    const date = moveDate(str(fd, "date"));
    await db.$transaction(async (tx) => {
      const src = await sourceOf(tx, target);
      const total = n(inst.total);
      const bal = await balance(tx, { cashboxId: src.cashboxId, bankAccountId: src.bankAccountId }, !!src.cashboxId);
      if (src.cashboxId && total - bal > 0.009) throw new UserError(`${src.label} nakit bakiyesi ${tl(bal)}`);
      const base = { cashboxId: src.cashboxId ?? null, bankAccountId: src.bankAccountId ?? null, method: src.method, kind: "BANKA_FIS", refType: "BankLoanInstallment", refId: inst.id, userId: me.id, createdAt: date, docNo: inst.loan.loanNo };
      const a = await tx.cashMovement.create({ data: { ...base, amount: -n(inst.principal), category: "KREDI_ANAPARA", note: `${inst.loan.name} ${inst.no}. taksit anapara` } });
      const fi = r2(n(inst.interest) + n(inst.tax));
      if (fi > 0) await tx.cashMovement.create({ data: { ...base, amount: -fi, category: "KREDI_FAIZ", note: `${inst.loan.name} ${inst.no}. taksit faiz ve vergi` } });
      await tx.bankLoanInstallment.update({ where: { id: inst.id }, data: { paidAt: date, paidAmount: total, cashMovementId: a.id } });
      const left = await tx.bankLoanInstallment.count({ where: { loanId: inst.loanId, paidAt: null, cancelledAt: null } });
      if (!left) await tx.bankLoan.update({ where: { id: inst.loanId }, data: { closedAt: date } });
    });
    await audit(me, "UPDATE", "BankLoan", { entityId: inst.loanId, label: `${inst.loan.name} ${inst.no}. taksit ödendi ${tl(inst.total)}` });
  });
  return done("Taksit ödendi", back);
}

/** Taksit ödemesini geri alır (ters hareket yazılır). */
export async function undoLoanInstallment(fd: FormData) {
  const me = await requirePerm("finance.allCash");
  const back = optStr(fd, "back") ?? undefined;
  await attempt(async () => {
    const inst = await db.bankLoanInstallment.findUnique({ where: { id: str(fd, "id") }, include: { loan: true } });
    if (!inst?.paidAt) throw new UserError("Ödenmemiş taksit");
    if (inst.earlyClose) throw new UserError("Erken kapatmayı kredi sayfasındaki \"Erken kapatmayı geri al\" ile geri alın");
    if (await db.bankLoanInstallment.count({ where: { loanId: inst.loanId, earlyClose: true } })) throw new UserError("Kredi erken kapatıldı; önce erken kapatmayı geri alın");
    await db.$transaction(async (tx) => {
      const rows = await tx.cashMovement.findMany({ where: { refType: "BankLoanInstallment", refId: inst.id, kind: "BANKA_FIS" } });
      for (const r of rows) await tx.cashMovement.create({ data: reversalData(r, `Geri alındı · ${r.note ?? ""}`, me.id) });
      await tx.cashMovement.updateMany({ where: { id: { in: rows.map((r) => r.id) } }, data: { refType: "BankLoanInstallmentUndone" } });
      await tx.bankLoanInstallment.update({ where: { id: inst.id }, data: { paidAt: null, paidAmount: null, cashMovementId: null } });
      await tx.bankLoan.update({ where: { id: inst.loanId }, data: { closedAt: null } });
    });
    await audit(me, "UPDATE", "BankLoan", { entityId: inst.loanId, label: `${inst.loan.name} ${inst.no}. taksit ödemesi geri alındı` });
  });
  return done("Taksit ödemesi geri alındı", back);
}

/** Hiç taksiti ödenmemiş krediyi siler; kullanım ve masraf satırları ters hareketle kapatılır. */
export async function deleteLoan(fd: FormData) {
  const me = await requirePerm("finance.allCash");
  const loan = await db.bankLoan.findUnique({ where: { id: str(fd, "id") }, include: { installments: { where: { paidAt: { not: null } }, select: { id: true } } } });
  if (!loan) return fail("Kredi bulunamadı");
  if (loan.installments.length) return fail("Ödenmiş taksiti olan kredi silinmez; önce ödemeleri geri alın");
  await db.$transaction(async (tx) => {
    const rows = await tx.cashMovement.findMany({ where: { refType: "BankLoan", refId: loan.id } });
    for (const r of rows) await tx.cashMovement.create({ data: reversalData(r, `Kredi silindi · ${r.note ?? ""}`, me.id) });
    await tx.bankLoan.delete({ where: { id: loan.id } });
  });
  await audit(me, "DELETE", "BankLoan", { entityId: loan.id, label: `${loan.name} silindi` });
  return done("Kredi silindi", "/finans/krediler");
}

/** [MÜŞTERİ 2026-12-24] Erken kapatma (Wolvox "krediyi kapat"): girilen tutar bankadan / kasadan çıkar; kalan anapara anapara,
 *  fazlası faiz ve vergi satırına yazılır. Ödenmemiş taksitler kapanır (silinmez), geri alınabilir. */
export async function closeLoanEarly(fd: FormData) {
  const me = await requirePerm("finance.allCash");
  const id = str(fd, "id");
  const back = `/finans/krediler/${id}`;
  await attempt(async () => {
    const loan = await db.bankLoan.findUnique({ where: { id }, include: { installments: { orderBy: { no: "asc" } } } });
    if (!loan) throw new UserError("Kredi bulunamadı");
    const open = loan.installments.filter((i) => !i.paidAt && !i.cancelledAt);
    if (!open.length) throw new UserError("Kredinin ödenmemiş taksiti yok");
    const date = moveDate(str(fd, "date"));
    const calc = earlyClose({ startDate: loan.startDate, at: date, installments: loan.installments.map((i) => ({ no: i.no, dueDate: i.dueDate, principal: n(i.principal), interest: n(i.interest), tax: n(i.tax), open: !i.paidAt && !i.cancelledAt })) });
    const amount = r2(optNum(fd, "amount") ?? calc.total);
    if (amount - calc.principal < -0.009) throw new UserError(`Kapatma tutarı kalan anaparadan (${tl(calc.principal)}) az olamaz`);
    const extra = r2(amount - calc.principal);
    // faiz / vergi ayrımı hesaplanan orana göre; banka farklı tutar bildirdiyse fark faize yazılır
    const tax = calc.interest + calc.tax > 0 ? Math.min(extra, r2((extra * calc.tax) / (calc.interest + calc.tax))) : 0;
    const interest = r2(extra - tax);
    const target = optStr(fd, "source") ?? `bank:${loan.bankAccountId}`;
    await db.$transaction(async (tx) => {
      const src = await sourceOf(tx, target);
      const bal = await balance(tx, { cashboxId: src.cashboxId, bankAccountId: src.bankAccountId }, !!src.cashboxId);
      if (src.cashboxId && amount - bal > 0.009) throw new UserError(`${src.label} nakit bakiyesi ${tl(bal)}`);
      const no = Math.max(...loan.installments.map((i) => i.no)) + 1;
      const row = await tx.bankLoanInstallment.create({ data: { loanId: loan.id, no, dueDate: date, principal: calc.principal, interest, tax, total: amount, paidAt: date, paidAmount: amount, earlyClose: true } });
      const base = { cashboxId: src.cashboxId ?? null, bankAccountId: src.bankAccountId ?? null, method: src.method, kind: "BANKA_FIS", refType: "BankLoanInstallment", refId: row.id, userId: me.id, createdAt: date, docNo: loan.loanNo };
      const a = await tx.cashMovement.create({ data: { ...base, amount: -calc.principal, category: "KREDI_ANAPARA", note: `${loan.name} erken kapatma anapara` } });
      if (extra > 0) await tx.cashMovement.create({ data: { ...base, amount: -extra, category: "KREDI_FAIZ", note: `${loan.name} erken kapatma faiz ve vergi` } });
      await tx.bankLoanInstallment.update({ where: { id: row.id }, data: { cashMovementId: a.id } });
      await tx.bankLoanInstallment.updateMany({ where: { id: { in: open.map((i) => i.id) } }, data: { cancelledAt: date } });
      await tx.bankLoan.update({ where: { id: loan.id }, data: { closedAt: date } });
    });
    await audit(me, "UPDATE", "BankLoan", { entityId: loan.id, label: `${loan.name} erken kapatıldı ${tl(amount)}` });
  });
  return done("Kredi erken kapatıldı", back);
}

/** Erken kapatmayı geri alır: ödeme ters hareketle kapanır, kapanan taksitler yeniden açılır. */
export async function undoLoanEarlyClose(fd: FormData) {
  const me = await requirePerm("finance.allCash");
  const id = str(fd, "id");
  await attempt(async () => {
    const row = await db.bankLoanInstallment.findFirst({ where: { loanId: id, earlyClose: true }, include: { loan: true } });
    if (!row) throw new UserError("Erken kapatma bulunamadı");
    await db.$transaction(async (tx) => {
      const rows = await tx.cashMovement.findMany({ where: { refType: "BankLoanInstallment", refId: row.id, kind: "BANKA_FIS" } });
      for (const r of rows) await tx.cashMovement.create({ data: reversalData(r, `Geri alındı · ${r.note ?? ""}`, me.id) });
      await tx.cashMovement.updateMany({ where: { id: { in: rows.map((r) => r.id) } }, data: { refType: "BankLoanInstallmentUndone" } });
      await tx.bankLoanInstallment.delete({ where: { id: row.id } });
      await tx.bankLoanInstallment.updateMany({ where: { loanId: id, cancelledAt: { not: null } }, data: { cancelledAt: null } });
      await tx.bankLoan.update({ where: { id }, data: { closedAt: null } });
    });
    await audit(me, "UPDATE", "BankLoan", { entityId: id, label: `${row.loan.name} erken kapatma geri alındı` });
  });
  return done("Erken kapatma geri alındı", `/finans/krediler/${id}`);
}

// ─────────────── Banka ekstresi aktarımı ───────────────

/**
 * Bankanın internet şubesinden alınan ekstreyi (CSV ya da Excel'den kopyalanan satırlar: tarih; açıklama; tutar) içe aktarır.
 * Aynı gün, aynı tutar ve aynı açıklamalı satır ikinci kez yazılmaz. Doğrudan banka bağlantısı yoktur.
 */
export async function importBankStatement(fd: FormData) {
  const me = await requirePerm("finance.allCash");
  const back = optStr(fd, "back") ?? undefined;
  let added = 0, skipped = 0, bad = 0;
  await attempt(async () => {
    const bank = await db.bankAccount.findUnique({ where: { id: str(fd, "bankAccountId") } });
    if (!bank) throw new UserError("Banka hesabı bulunamadı");
    let text = str(fd, "rows");
    const file = fd.get("file");
    if (file && typeof file === "object" && "size" in file && file.size > 0) {
      if (file.size > 2_000_000) throw new UserError("Dosya en çok 2 MB olabilir");
      text = await (file as File).text();
    }
    if (!text.trim()) throw new UserError("Ekstre satırlarını yapıştırın ya da CSV dosyası seçin");
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length > 2000) throw new UserError("Bir seferde en çok 2000 satır aktarılır");
    const seen = new Map<string, number>(), made = new Map<string, number>();
    await db.$transaction(async (tx) => {
      for (const [i, line] of lines.entries()) {
        const cells = line.split(/\t|;/).map((c) => c.trim().replace(/^"|"$/g, ""));
        if (i === 0 && !parseDay(cells[0])) continue; // başlık satırı
        if (cells.length < 3) { bad++; continue; }
        const day = parseDay(cells[0]);
        const amount = r2(parseAmount(cells[cells.length - 1]));
        const desc = cells.slice(1, -1).join(" ").slice(0, 300);
        if (!day || !Number.isFinite(amount) || !amount) { bad++; continue; }
        const date = moveDate(day);
        const dayStart = new Date(`${day}T00:00:00+03:00`), dayEnd = new Date(+dayStart + 86400000);
        // aynı gün aynı tutarlı iki gerçek satır olabilir: dosyadaki n. tekrar, önceden kayıtlı n. satırla eşleşir
        const key = `${day}|${amount}|${desc}`;
        const occ = (seen.get(key) ?? 0) + 1; seen.set(key, occ);
        const existing = (await tx.cashMovement.count({ where: { bankAccountId: bank.id, amount, createdAt: { gte: dayStart, lt: dayEnd }, OR: [{ note: desc }, { category: null }, { category: { not: "AKTARIM" } }] } })) - (made.get(key) ?? 0);
        if (occ <= existing) { skipped++; continue; }
        made.set(key, (made.get(key) ?? 0) + 1);
        await tx.cashMovement.create({ data: { bankAccountId: bank.id, amount, method: "TRANSFER", kind: "BANKA_FIS", category: "AKTARIM", note: desc || "Ekstreden aktarıldı", userId: me.id, createdAt: date, currency: bank.currency === "TRY" ? null : bank.currency } });
        added++;
      }
    }, { timeout: 60_000 });
    await audit(me, "CREATE", "CashMovement", { entityId: bank.id, label: `${bank.name} ekstre aktarımı: ${added} satır` });
  });
  return done(`${added} satır eklendi${skipped ? `, ${skipped} satır zaten kayıtlıydı` : ""}${bad ? `, ${bad} satır okunamadı` : ""}`, back);
}

// ─────────────── Tanımlar: kasalar, masraf merkezleri, POS taksit oranları ───────────────

export async function saveCashbox(fd: FormData) {
  const me = await requirePerm("settings.bankPos");
  const id = optStr(fd, "id");
  const name = str(fd, "name");
  if (!name) return fail("Kasa adını yazın");
  const data = { name, isOfficial: bool(fd, "isOfficial"), isDefault: bool(fd, "isDefault"), active: id ? bool(fd, "active") : true, branchId: optStr(fd, "branchId"), note: optStr(fd, "note") };
  const box = await db.$transaction(async (tx) => {
    if (id) {
      const b = await tx.cashbox.findUnique({ where: { id } });
      if (!b) throw new UserError("Kasa bulunamadı");
      if (b.type !== "CENTER") throw new UserError(FEATURES.partner ? "Personel ve partner kasaları kendiliğinden açılır; yalnız adı değişir" : "Personel kasaları kendiliğinden açılır; yalnız adı değişir");
    }
    if (data.isDefault) await tx.cashbox.updateMany({ where: { type: "CENTER", isDefault: true, ...(id ? { NOT: { id } } : {}) }, data: { isDefault: false } });
    if (!data.active && data.isDefault) throw new UserError("Ana kasa pasif yapılamaz");
    return id ? tx.cashbox.update({ where: { id }, data }) : tx.cashbox.create({ data: { ...data, type: "CENTER" } });
  }).catch((e) => e as Error);
  if (box instanceof Error) return fail(box.message);
  await audit(me, id ? "UPDATE" : "CREATE", "Cashbox", { entityId: box.id, label: name });
  return done("Kasa kaydedildi", "/finans/kasalar#tanimlar");
}

export async function saveCostCenter(fd: FormData) {
  const me = await requirePerm("settings.bankPos");
  const id = optStr(fd, "id");
  const name = str(fd, "name");
  if (!name) return fail("Masraf merkezi adını yazın");
  const data = { name, code: optStr(fd, "code"), active: id ? bool(fd, "active") : true };
  const dup = await db.costCenter.findFirst({ where: { name, ...(id ? { NOT: { id } } : {}) } });
  if (dup) return fail("Bu adda masraf merkezi var");
  const c = id ? await db.costCenter.update({ where: { id }, data }) : await db.costCenter.create({ data });
  await audit(me, id ? "UPDATE" : "CREATE", "CostCenter", { entityId: c.id, label: name });
  return done("Masraf merkezi kaydedildi", "/finans/kasalar#tanimlar");
}

export async function savePosRate(fd: FormData) {
  const me = await requirePerm("settings.bankPos");
  const installments = Math.round(num(fd, "installments"));
  const commissionRate = num(fd, "commissionRate");
  const valorDays = Math.max(0, Math.round(optNum(fd, "valorDays") ?? 0));
  // Peşin (tek çekim) oranı ve valörü POS kartının kendisinde tutulur; burada yalnız taksitli oranlar
  if (!(installments >= 2 && installments <= 36)) return fail("Taksit sayısı 2 ile 36 arasında olmalı; peşin oran banka hesabının kartında");
  if (!(commissionRate >= 0 && commissionRate < 100)) return fail("Komisyon oranı 0 ile 100 arasında olmalı");
  // [MÜŞTERİ 2026-12-24] oranlar banka hesabının kartında: bankanın POS kaydı yoksa açılır
  const bankId = str(fd, "bankId");
  const pos = await attempt(() => db.$transaction((tx) => bankPos(tx, bankId)).then((x) => db.posDevice.findUniqueOrThrow({ where: { id: x.id } })));
  const posDeviceId = pos.id;
  await db.posRate.upsert({ where: { posDeviceId_installments: { posDeviceId, installments } }, update: { commissionRate, valorDays }, create: { posDeviceId, installments, commissionRate, valorDays } });
  await audit(me, "UPDATE", "PosDevice", { entityId: pos.id, label: `${pos.name}: ${installments} taksit %${commissionRate}, ${valorDays} gün valör` });
  return done("Taksit oranı kaydedildi", `/finans/bankalar/${pos.bankAccountId}`);
}

export async function deletePosRate(fd: FormData) {
  const me = await requirePerm("settings.bankPos");
  const r = await db.posRate.findUnique({ where: { id: str(fd, "id") }, include: { posDevice: { select: { bankAccountId: true } } } });
  if (!r) return fail("Kayıt bulunamadı");
  await db.posRate.delete({ where: { id: r.id } });
  await audit(me, "DELETE", "PosDevice", { entityId: r.posDeviceId, label: `${r.installments} taksit oranı silindi` });
  return done("Taksit oranı silindi", `/finans/bankalar/${r.posDevice.bankAccountId}`);
}

/** Ödenmemiş taksiti bankanın ödeme planına göre düzeltir (vade, anapara, faiz, vergi). */
export async function saveLoanInstallment(fd: FormData) {
  const me = await requirePerm("finance.allCash");
  const back = optStr(fd, "back") ?? undefined;
  await attempt(async () => {
    const inst = await db.bankLoanInstallment.findUnique({ where: { id: str(fd, "id") }, include: { loan: true } });
    if (!inst) throw new UserError("Taksit bulunamadı");
    if (inst.paidAt) throw new UserError("Ödenmiş taksit düzeltilmez; önce ödemeyi geri alın");
    if (inst.cancelledAt) throw new UserError("Kredi erken kapatıldı; bu taksit düzeltilmez");
    const due = parseDate(str(fd, "dueDate"));
    const principal = r2(num(fd, "principal")), interest = r2(optNum(fd, "interest") ?? 0), tax = r2(optNum(fd, "tax") ?? 0);
    if (!due) throw new UserError("Vade tarihini seçin");
    if (principal < 0 || interest < 0 || tax < 0) throw new UserError("Tutarlar eksi olamaz");
    await db.bankLoanInstallment.update({ where: { id: inst.id }, data: { dueDate: new Date(+due + 12 * 3600_000), principal, interest, tax, total: r2(principal + interest + tax) } });
    await audit(me, "UPDATE", "BankLoan", { entityId: inst.loanId, label: `${inst.loan.name} ${inst.no}. taksit düzeltildi` });
  });
  return done("Taksit kaydedildi", back);
}
