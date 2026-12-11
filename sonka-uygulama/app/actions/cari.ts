"use server";
// Cari hesap elle hareketleri (Wolvox: Cari > Açılış fişi, Borç / Alacak dekontu, Tahsilat / Tediye).
// Belgeden gelen satırlar (iş emri, satış, kiralama, proje) burada değil, belge kaydedilince lib/cari-core.ts'te yazılır.
import type { PaymentMethod, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requirePerm } from "@/lib/auth";
import { attempt, done, UserError } from "@/lib/action";
import { audit } from "@/lib/audit";
import { num, optStr, parseDate, str, tl } from "@/lib/format";
import { cashMove } from "@/lib/ledger";
import { CARI_KIND, MANUAL_KINDS, rebuildAllCari, syncCustomerCari } from "@/lib/cari-core";
import { cariDocNo } from "@/lib/doc-counter";

type Tx = Prisma.TransactionClient;
const r2 = (x: number) => Math.round(x * 100) / 100;

/** "box:<id>" | "bank:<id>" (lib/finance payoutSources ile aynı biçim) */
async function source(tx: Tx, v: string): Promise<{ cashboxId?: string; bankAccountId?: string; method: PaymentMethod; label: string }> {
  const [k, id] = v.split(":");
  if (k === "box" && id) { const b = await tx.cashbox.findUnique({ where: { id } }); if (b) return { cashboxId: b.id, method: "CASH", label: b.name }; }
  if (k === "bank" && id) { const b = await tx.bankAccount.findUnique({ where: { id } }); if (b) return { bankAccountId: b.id, method: "TRANSFER", label: b.name }; }
  throw new UserError("Kasa veya banka seçin");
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
    const amount = r2(num(fd, "amount"));
    if (!(amount > 0)) throw new UserError("Tutar sıfırdan büyük olmalı");
    const date = parseDate(str(fd, "date")) ?? new Date();
    const dueDate = parseDate(str(fd, "dueDate"));
    const note = optStr(fd, "note");
    const docNo = optStr(fd, "docNo");
    // Açılışta yön seçilir: BORC = cari bize borçlu, ALACAK = biz cariye borçluyuz
    const side = kind === "ACILIS" ? str(fd, "side") : kind === "BORC_DEKONTU" || kind === "CARI_ODEME" ? "BORC" : "ALACAK";
    if (side !== "BORC" && side !== "ALACAK") throw new UserError("Borç mu alacak mı, seçin");
    if ((kind === "BORC_DEKONTU" || kind === "ALACAK_DEKONTU") && !note) throw new UserError("Dekont için açıklama yazın");
    const withCash = kind === "CARI_TAHSILAT" || kind === "CARI_ODEME";
    await db.$transaction(async (tx) => {
      let cashMovementId: string | null = null;
      if (withCash) {
        const src = await source(tx, str(fd, "source"));
        const signed = kind === "CARI_TAHSILAT" ? amount : -amount;
        const cm = await tx.cashMovement.create({
          data: { cashboxId: src.cashboxId ?? null, bankAccountId: src.bankAccountId ?? null, amount: signed, method: src.method, kind: kind === "CARI_TAHSILAT" ? "TAHSILAT" : "CARI_ODEME", refType: "AccountMovement", note: `${CARI_KIND[kind]} · ${c.name}${note ? ` · ${note}` : ""}`, userId: me.id },
        });
        cashMovementId = cm.id;
      }
      // Numara boş bırakılırsa cari hareket sayacından (Ayarlar > Belge numaraları, CH...) alınır
      const no = await cariDocNo(tx, docNo);
      const m = await tx.accountMovement.create({
        data: { customerId: c.id, date, dueDate, debit: side === "BORC" ? amount : 0, credit: side === "ALACAK" ? amount : 0, kind, auto: false, docNo: no, note, cashMovementId, userId: me.id },
      });
      if (cashMovementId) await tx.cashMovement.update({ where: { id: cashMovementId }, data: { refId: m.id } });
    });
    await audit(me, "CREATE", "AccountMovement", { label: `${c.name} · ${CARI_KIND[kind]} ${tl(amount)}`, customerId: c.id });
  });
  return done("Cari hareket kaydedildi", `/musteriler/${customerId}/cari`);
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
      if (m.cashMovementId) {
        const cm = await tx.cashMovement.findUnique({ where: { id: m.cashMovementId } });
        if (cm) await cashMove(tx, { cashboxId: cm.cashboxId, bankAccountId: cm.bankAccountId, amount: -Number(cm.amount), method: cm.method, kind: "IADE", refType: "AccountMovement", refId: m.id, note: `${CARI_KIND[m.kind] ?? m.kind} geri alındı · ${m.customer.name}`, userId: me.id });
      }
      await tx.accountMovement.delete({ where: { id: m.id } });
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
