"use server";
// Cari hesap elle hareketleri (Wolvox: Cari > Açılış fişi, Borç / Alacak dekontu, Tahsilat / Tediye).
// Belgeden gelen satırlar (iş emri, satış, kiralama, proje) burada değil, belge kaydedilince lib/cari-core.ts'te yazılır.
import type { PaymentMethod, Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requirePerm } from "@/lib/auth";
import { attempt, done, UserError } from "@/lib/action";
import { audit } from "@/lib/audit";
import { num, optStr, parseDate, str, tl } from "@/lib/format";
import { cashMove } from "@/lib/ledger";
import { CARI_KIND, MANUAL_KINDS, rebuildAllCari, syncCustomerCari } from "@/lib/cari-core";
import { cariDocNo } from "@/lib/doc-counter";
import { rateOf } from "@/lib/fx";
import { cariStatement } from "@/lib/cari-statement";
import { randomBytes } from "node:crypto";
import { moveDate, reversalData, toAccountAmount } from "@/lib/bank";
import { installmentsOf } from "@/lib/bank-labels";

type Tx = Prisma.TransactionClient;
const r2 = (x: number) => Math.round(x * 100) / 100;

/** "box:<id>" | "bank:<id>" (lib/finance payoutSources ile aynı biçim) */
async function source(tx: Tx, v: string): Promise<{ cashboxId?: string; bankAccountId?: string; method: PaymentMethod; label: string; posDeviceId?: string }> {
  const [k, id] = v.split(":");
  // kartla tahsilat: para POS'un bağlı olduğu bankaya düşer, POS raporunda komisyon / valör hesaplanır
  if (k === "pos" && id) { const p = await tx.posDevice.findUnique({ where: { id } }); if (p) return { bankAccountId: p.bankAccountId, method: "CARD", label: p.name, posDeviceId: p.id }; }
  if (k === "box" && id) { const b = await tx.cashbox.findUnique({ where: { id } }); if (b) return { cashboxId: b.id, method: "CASH", label: b.name }; }
  if (k === "bank" && id) { const b = await tx.bankAccount.findUnique({ where: { id } }); if (b && b.kind !== "KREDI_KARTI") return { bankAccountId: b.id, method: "TRANSFER", label: b.name }; }
  throw new UserError("Kasa veya banka seçin");
}

/** Dövizli giriş: para birimi TRY değilse döviz tutarı × kur = TL tutar (Wolvox DVZ_BTUT / DOVIZ_KURU). */
async function fxInput(fd: FormData): Promise<{ currency: string; amount: number; rate: number; tl: number } | null> {
  const currency = str(fd, "currency") || "TRY";
  if (currency === "TRY") return null;
  const amount = r2(num(fd, "fxAmount"));
  if (!(amount > 0)) throw new UserError(`${currency} tutarını yazın`);
  let rate = num(fd, "fxRate");
  if (!(rate > 0)) rate = (await rateOf(currency)) ?? 0;
  if (!(rate > 0)) throw new UserError(`${currency} kuru yok; kuru yazın ya da Stok > Dolar kuru sayfasından alın`);
  return { currency, amount, rate, tl: r2(amount * rate) };
}

/** Elle cari hareket: açılış, borç / alacak dekontu (kasasız) ya da tahsilat / ödeme (kasa veya banka hareketiyle). */
export async function addCariMovement(fd: FormData) {
  const me = await requirePerm("cari.manage");
  const customerId = str(fd, "customerId");
  await attempt(async () => {
    const c = await db.customer.findFirst({ where: { id: customerId, deletedAt: null }, select: { id: true, name: true } });
    if (!c) throw new UserError("Cari bulunamadı");
    const kind = str(fd, "kind") as (typeof MANUAL_KINDS)[number];
    if (!MANUAL_KINDS.includes(kind)) throw new UserError("Hareket türünü seçin");
    const fx = await fxInput(fd);
    const amount = fx ? fx.tl : r2(num(fd, "amount"));
    if (!(amount > 0)) throw new UserError("Tutar sıfırdan büyük olmalı");
    const date = moveDate(str(fd, "date"));
    const dueDate = parseDate(str(fd, "dueDate"));
    const docNo = optStr(fd, "docNo");
    // Açılışta yön seçilir: BORC = cari bize borçlu, ALACAK = biz cariye borçluyuz
    const side = kind === "ACILIS" ? str(fd, "side") : kind === "BORC_DEKONTU" || kind === "CARI_ODEME" ? "BORC" : "ALACAK";
    if (side !== "BORC" && side !== "ALACAK") throw new UserError("Borç mu alacak mı, seçin");
    const withCash = kind === "CARI_TAHSILAT" || kind === "CARI_ODEME";
    const invoiceId = optStr(fd, "invoiceId");
    const inv = invoiceId ? await db.invoice.findFirst({ where: { id: invoiceId, customerId: c.id }, select: { id: true, invoiceNo: true, docNo: true } }) : null;
    if (invoiceId && !inv) throw new UserError("Fatura bu cariye ait değil");
    // [MÜŞTERİ 8c.8] Sipariş avansı: tahsilat siparişe bağlanır (Wolvox SIPARIS avans)
    const salesOrderId = optStr(fd, "salesOrderId");
    const so = salesOrderId ? await db.salesOrder.findFirst({ where: { id: salesOrderId, customerId: c.id, cancelledAt: null }, select: { id: true, docNo: true } }) : null;
    if (salesOrderId && !so) throw new UserError("Sipariş bu cariye ait değil ya da iptal edilmiş");
    if (so && kind !== "CARI_TAHSILAT") throw new UserError("Siparişe yalnız tahsilat (avans) bağlanır");
    const note = [so ? `Sipariş ${so.docNo} avansı` : null, inv ? `Fatura ${inv.invoiceNo ?? inv.docNo ?? ""}`.trim() : null, optStr(fd, "note")].filter(Boolean).join(" · ") || null;
    if ((kind === "BORC_DEKONTU" || kind === "ALACAK_DEKONTU") && !note) throw new UserError("Dekont için açıklama yazın");
    await db.$transaction(async (tx) => {
      let cashMovementId: string | null = null;
      let posPay: { posDeviceId: string; bankAccountId: string; amount: number } | null = null;
      if (withCash) {
        const src = await source(tx, str(fd, "source"));
        // dövizli banka hesabına hesabın kendi para biriminde yazılır
        const acc = await toAccountAmount(tx, src, amount, fx);
        const signed = kind === "CARI_TAHSILAT" ? acc.amount : -acc.amount;
        const cm = await tx.cashMovement.create({
          // geriye tarihli tahsilat / ödeme kasa raporlarında da o güne düşsün
          data: { cashboxId: src.cashboxId ?? null, bankAccountId: src.bankAccountId ?? null, amount: signed, method: src.method, kind: kind === "CARI_TAHSILAT" ? "TAHSILAT" : "CARI_ODEME", refType: "AccountMovement", note: `${CARI_KIND[kind]} · ${c.name}${note ? ` · ${note}` : ""}`, userId: me.id, createdAt: date, docNo, customerId: c.id, currency: acc.currency, fxRate: acc.fxRate },
        });
        cashMovementId = cm.id;
        if (src.posDeviceId) {
          if (kind !== "CARI_TAHSILAT") throw new UserError("POS yalnız tahsilatta seçilir");
          if (fx) throw new UserError("Kartla tahsilat TL olarak girilir");
          posPay = { posDeviceId: src.posDeviceId, bankAccountId: src.bankAccountId!, amount };
        }
      }
      // Numara boş bırakılırsa cari hareket sayacından (Ayarlar > Belge numaraları, CH...) alınır
      const no = await cariDocNo(tx, docNo);
      const m = await tx.accountMovement.create({
        data: {
          customerId: c.id, date, dueDate, debit: side === "BORC" ? amount : 0, credit: side === "ALACAK" ? amount : 0, kind, auto: false, docNo: no, note, cashMovementId, userId: me.id, salesOrderId: so?.id ?? null,
          ...(fx ? { currency: fx.currency, fxRate: fx.rate, fxDebit: side === "BORC" ? fx.amount : 0, fxCredit: side === "ALACAK" ? fx.amount : 0 } : {}),
        },
      });
      if (cashMovementId) await tx.cashMovement.update({ where: { id: cashMovementId }, data: { refId: m.id } });
      if (posPay) await tx.payment.create({ data: { customerId: c.id, accountMovementId: m.id, invoiceId: inv?.id ?? null, amount: posPay.amount, method: "CARD", posDeviceId: posPay.posDeviceId, bankAccountId: posPay.bankAccountId, installments: installmentsOf(fd.get("installments")), note: note ?? `Cari tahsilat · ${c.name}`, createdById: me.id, createdAt: date } });
    });
    await audit(me, "CREATE", "AccountMovement", { label: `${c.name} · ${CARI_KIND[kind]} ${tl(amount)}${fx ? ` (${fx.amount} ${fx.currency} × ${fx.rate})` : ""}`, customerId: c.id });
  });
  const back = str(fd, "back");
  return done("Cari hareket kaydedildi", /^\/siparisler\/[A-Za-z0-9_-]+$/.test(back) ? back : `/musteriler/${customerId}/cari`);
}

/** Elle girilmiş hareketi geri alır. Tahsilat / ödemeyse kasaya ters hareket (İADE) yazılır; kasa izi kalır, cari satırı silinir. */
export async function deleteCariMovement(fd: FormData) {
  const me = await requirePerm("cari.manage");
  let customerId = "";
  await attempt(async () => {
    const m = await db.accountMovement.findUnique({ where: { id: str(fd, "id") }, include: { customer: { select: { name: true } } } });
    if (!m) throw new UserError("Hareket bulunamadı");
    if (m.auto) throw new UserError("Belgeden gelen hareket buradan silinmez; belgeyi (iş emri, satış, kiralama, proje) düzeltin");
    customerId = m.customerId;
    await db.$transaction(async (tx) => {
      // cari tahsilat iadesi: iade satırı ve kasadan çıkan para birlikte geri alınır
      if (m.kind === "TAHSILAT_IADE" && m.sourceId) {
        const rp = await tx.payment.updateMany({ where: { id: m.sourceId, refundOfId: { not: null }, reversedAt: null }, data: { reversedAt: new Date() } });
        if (rp.count) {
          const out = await tx.cashMovement.findMany({ where: { refType: "Payment", refId: m.sourceId, kind: "IADE" } });
          for (const r of out) await tx.cashMovement.create({ data: { ...reversalData(r, `Tahsilat iadesi geri alındı · ${m.customer.name}`, me.id) } });
        }
      }
      if (m.cashMovementId) {
        const cm = await tx.cashMovement.findUnique({ where: { id: m.cashMovementId } });
        // Banka / kasa fişinden gelen satır fişin kendisiyle geri alınır (fiş sayfası "geri alındı" görür, ikinci kez geri alınamaz)
        const isFis = cm && (cm.kind === "BANKA_FIS" || cm.kind === "KASA_FIS");
        const already = cm ? await tx.cashMovement.findFirst({ where: { kind: "IADE", OR: [{ refType: "CashMovement", refId: cm.id }, { refType: "AccountMovement", refId: m.id }] } }) : null;
        if (cm && !already) {
          if (isFis) {
            // fişin masraf satırı da birlikte geri alınır
            const related = [cm, ...(await tx.cashMovement.findMany({ where: { refType: "CashMovement", refId: cm.id, kind: { not: "IADE" } } }))];
            for (const r of related) await tx.cashMovement.create({ data: reversalData(r, `${CARI_KIND[m.kind] ?? m.kind} geri alındı · ${m.customer.name}`, me.id) });
          }
          else await cashMove(tx, { cashboxId: cm.cashboxId, bankAccountId: cm.bankAccountId, amount: -Number(cm.amount), method: cm.method, kind: "IADE", refType: "AccountMovement", refId: m.id, note: `${CARI_KIND[m.kind] ?? m.kind} geri alındı · ${m.customer.name}`, userId: me.id });
        }
      }
      // kartla tahsilatın POS kaydı da geri alınır (POS raporundan düşer); iadesi yapılmışsa önce iade geri alınmalı
      const pays = await tx.payment.findMany({ where: { accountMovementId: m.id, reversedAt: null } });
      if (pays.length && (await tx.payment.count({ where: { refundOfId: { in: pays.map((p) => p.id) }, reversedAt: null } }))) throw new UserError("Bu tahsilatın iadesi var; önce iadeyi geri alın");
      if (pays.length) await tx.payment.updateMany({ where: { id: { in: pays.map((p) => p.id) } }, data: { reversedAt: new Date() } });
      // virman: karşı carideki satır da silinir
      if (m.pairId) await tx.accountMovement.deleteMany({ where: { pairId: m.pairId } });
      else await tx.accountMovement.delete({ where: { id: m.id } });
    });
    const amt = Number(m.debit) || Number(m.credit);
    await audit(me, "DELETE", "AccountMovement", { entityId: m.id, label: `${m.customer.name} · ${CARI_KIND[m.kind] ?? m.kind} ${tl(amt)}`, customerId: m.customerId });
  });
  return done("Hareket geri alındı", customerId ? `/musteriler/${customerId}/cari` : undefined);
}

/** Bir carinin belgeden gelen satırlarını belgelerden yeniden yazar. */
export async function resyncCustomerCari(fd: FormData) {
  const me = await requirePerm("cari.manage");
  const customerId = str(fd, "customerId");
  await attempt(async () => {
    await db.$transaction((tx) => syncCustomerCari(tx, customerId), { timeout: 60_000 });
    await audit(me, "UPDATE", "AccountMovement", { label: "Cari satırları belgelerden yeniden yazıldı", customerId });
  });
  return done("Cari satırları belgelerden yeniden yazıldı", `/musteriler/${customerId}/cari`);
}

/** Bütün carilerin belgeden gelen satırlarını yeniden yazar (ilk kurulumda bir kez, ya da tutarsızlık uyarısında). */
export async function rebuildCari() {
  const me = await requirePerm("cari.manage");
  const count = await attempt(() => rebuildAllCari(db));
  await audit(me, "UPDATE", "AccountMovement", { label: `Cari satırları ${count} belgeden yeniden yazıldı`, isSystem: false });
  return done(`Cari satırları ${count} belgeden yeniden yazıldı`, "/finans/cari");
}

/** Cariler arası virman (Wolvox TK_CariVirmanF): bir cari borçlanır, diğeri alacaklanır; tek belge no, birlikte geri alınır. */
export async function addCariVirman(fd: FormData) {
  const me = await requirePerm("cari.manage");
  const back = optStr(fd, "back");
  await attempt(async () => {
    const fromId = str(fd, "debitId"), toId = str(fd, "creditId");
    if (!fromId || !toId) throw new UserError("İki cariyi de seçin");
    if (fromId === toId) throw new UserError("Aynı cari seçilemez");
    const [a, b] = await Promise.all([
      db.customer.findFirst({ where: { id: fromId, deletedAt: null }, select: { id: true, name: true } }),
      db.customer.findFirst({ where: { id: toId, deletedAt: null }, select: { id: true, name: true } }),
    ]);
    if (!a || !b) throw new UserError("Cari bulunamadı");
    const amount = r2(num(fd, "amount"));
    if (!(amount > 0)) throw new UserError("Tutar sıfırdan büyük olmalı");
    const date = moveDate(str(fd, "date"));
    const note = optStr(fd, "note");
    const pairId = randomBytes(12).toString("hex");
    await db.$transaction(async (tx) => {
      const no = await cariDocNo(tx, optStr(fd, "docNo"));
      await tx.accountMovement.createMany({
        data: [
          { customerId: a.id, date, debit: amount, credit: 0, kind: "VIRMAN", auto: false, docNo: no, note: [`Virman · karşı cari ${b.name}`, note].filter(Boolean).join(" · "), pairId, userId: me.id },
          { customerId: b.id, date, debit: 0, credit: amount, kind: "VIRMAN", auto: false, docNo: no, note: [`Virman · karşı cari ${a.name}`, note].filter(Boolean).join(" · "), pairId, userId: me.id },
        ],
      });
    });
    await audit(me, "CREATE", "AccountMovement", { label: `Virman ${tl(amount)}: ${a.name} borç, ${b.name} alacak`, customerId: a.id });
  });
  return done("Virman kaydedildi", back ?? "/finans/cari");
}

/** Kur farkı dekontu (Wolvox: Dövizli cari kur farkı): döviz bakiyesi × güncel kur − TL bakiye. */
export async function addKurFarki(fd: FormData) {
  const me = await requirePerm("cari.manage");
  const customerId = str(fd, "customerId");
  await attempt(async () => {
    const s = await cariStatement(customerId);
    if (!s) throw new UserError("Cari bulunamadı");
    if (s.c.currency === "TRY") throw new UserError("Carinin döviz birimi TL; kur farkı yalnız dövizli caride hesaplanır");
    let rate = num(fd, "rate");
    if (!(rate > 0)) rate = (await rateOf(s.c.currency)) ?? 0;
    if (!(rate > 0)) throw new UserError(`${s.c.currency} kuru yok`);
    const diff = r2(s.fxBalance * rate - s.fxTl);
    if (Math.abs(diff) < 0.01) throw new UserError("Kur farkı yok");
    await db.$transaction(async (tx) => {
      const no = await cariDocNo(tx, null);
      await tx.accountMovement.create({
        data: {
          customerId, date: new Date(), debit: diff > 0 ? diff : 0, credit: diff < 0 ? -diff : 0, kind: "KUR_FARKI", auto: false, docNo: no,
          note: `${r2(s.fxBalance)} ${s.c.currency} × ${rate} = ${tl(r2(s.fxBalance * rate))}; kayıtlı TL ${tl(r2(s.fxTl))}`,
          currency: s.c.currency, fxRate: rate, fxDebit: 0, fxCredit: 0, userId: me.id,
        },
      });
    });
    await audit(me, "CREATE", "AccountMovement", { label: `${s.c.name} · kur farkı ${tl(diff)}`, customerId });
  });
  return done("Kur farkı dekontu yazıldı", `/musteriler/${customerId}/cari`);
}

/** Mutabakat mektubu hazırlar (Wolvox TK_OnlineMutabakatF): seçilen tarihteki bakiye + yanıt bağlantısı. */
export async function createReconciliation(fd: FormData) {
  const me = await requirePerm("cari.manage");
  const customerId = str(fd, "customerId");
  await attempt(async () => {
    const c = await db.customer.findFirst({ where: { id: customerId, deletedAt: null }, select: { id: true, name: true } });
    if (!c) throw new UserError("Cari bulunamadı");
    const day = parseDate(str(fd, "asOf")) ?? parseDate(new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" }))!;
    const asOf = new Date(+day + 86400_000 - 1);
    const sum = await db.accountMovement.aggregate({ where: { customerId, date: { lte: asOf } }, _sum: { debit: true, credit: true } });
    const balance = r2(Number(sum._sum.debit ?? 0) - Number(sum._sum.credit ?? 0));
    const r = await db.cariReconciliation.create({ data: { customerId, asOf, balance, token: randomBytes(18).toString("base64url"), userId: me.id } });
    await audit(me, "CREATE", "CariReconciliation", { entityId: r.id, label: `${c.name} · mutabakat ${tl(balance)}`, customerId });
  });
  return done("Mutabakat mektubu hazırlandı", `/musteriler/${customerId}/cari`);
}

/** Mutabakatın gönderildiğini işaretler (WhatsApp / e-posta / elden). */
export async function markReconciliationSent(fd: FormData) {
  const me = await requirePerm("cari.manage");
  const r = await db.cariReconciliation.findUnique({ where: { id: str(fd, "id") }, include: { customer: { select: { name: true } } } });
  if (r && r.status === "HAZIR") {
    const channel = ["EPOSTA", "WHATSAPP", "ELDEN"].includes(str(fd, "channel")) ? str(fd, "channel") : "ELDEN";
    await db.cariReconciliation.update({ where: { id: r.id }, data: { status: "GONDERILDI", channel, sentAt: new Date() } });
    await audit(me, "UPDATE", "CariReconciliation", { entityId: r.id, label: `${r.customer.name} · mutabakat gönderildi (${channel})`, customerId: r.customerId });
  }
  return done("Gönderildi olarak işaretlendi", optStr(fd, "back") ?? (r ? `/musteriler/${r.customerId}/cari` : undefined));
}

/** Yanıtı elle işler (telefonla / imzalı kâğıtla gelen cevap). */
export async function answerReconciliationManual(fd: FormData) {
  const me = await requirePerm("cari.manage");
  const r = await db.cariReconciliation.findUnique({ where: { id: str(fd, "id") }, include: { customer: { select: { name: true } } } });
  if (r) {
    const ok = str(fd, "answer") === "ONAYLANDI";
    await db.cariReconciliation.update({ where: { id: r.id }, data: { status: ok ? "ONAYLANDI" : "ITIRAZ", answeredAt: new Date(), answerName: optStr(fd, "answerName"), answerNote: optStr(fd, "answerNote") } });
    await audit(me, "UPDATE", "CariReconciliation", { entityId: r.id, label: `${r.customer.name} · mutabakat ${ok ? "onaylandı" : "itiraz"} (elle)`, customerId: r.customerId });
  }
  return done("Yanıt kaydedildi", optStr(fd, "back") ?? (r ? `/musteriler/${r.customerId}/cari` : undefined));
}

export async function deleteReconciliation(fd: FormData) {
  const me = await requirePerm("cari.manage");
  const r = await db.cariReconciliation.findUnique({ where: { id: str(fd, "id") }, include: { customer: { select: { name: true } } } });
  if (r) {
    await db.cariReconciliation.delete({ where: { id: r.id } });
    await audit(me, "DELETE", "CariReconciliation", { entityId: r.id, label: `${r.customer.name} · mutabakat silindi`, customerId: r.customerId });
  }
  return done("Mutabakat silindi", r ? `/musteriler/${r.customerId}/cari` : undefined);
}

/** WhatsApp / e-posta bağlantısına basılınca (TrackedLink): mutabakatı gönderildi işaretler, sayfa değişmez. */
export async function markReconciliationShared(fd: FormData) {
  const me = await requirePerm("cari.manage");
  const r = await db.cariReconciliation.findUnique({ where: { id: str(fd, "id") }, include: { customer: { select: { name: true } } } });
  if (!r || r.status !== "HAZIR") return;
  const channel = str(fd, "via") === "EPOSTA" ? "EPOSTA" : "WHATSAPP";
  await db.cariReconciliation.update({ where: { id: r.id }, data: { status: "GONDERILDI", channel, sentAt: new Date() } });
  await audit(me, "UPDATE", "CariReconciliation", { entityId: r.id, label: `${r.customer.name} · mutabakat ${channel === "EPOSTA" ? "e-postayla" : "WhatsApp'la"} gönderildi`, customerId: r.customerId });
  revalidatePath(`/musteriler/${r.customerId}/cari`);
}

/** Ekstre bağlantısı paylaşıldığında işlem geçmişine yazar. */
export async function markStatementShared(fd: FormData) {
  const me = await requirePerm("cari.view");
  const customerId = str(fd, "customerId");
  await audit(me, "UPDATE", "AccountMovement", { label: `Cari ekstre bağlantısı ${str(fd, "via") === "EPOSTA" ? "e-postayla" : "WhatsApp'la"} paylaşıldı`, customerId });
}
