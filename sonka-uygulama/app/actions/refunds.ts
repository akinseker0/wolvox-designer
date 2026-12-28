"use server";
// Tek tahsilatı ya da bir kısmını iade etme (müşteri istek listesi 5c.4). İade, eksi tutarlı bir Payment satırıdır (refundOfId);
// para aynı kasadan / bankadan IADE hareketiyle çıkar, cari ve kalan alacak kendiliğinden düzelir. Online ödemenin sağlayıcıda
// iadesi Sonka'dan yapılmaz; "sağlayıcıda iade edildi" işareti nota yazılır.
import { db } from "@/lib/db";
import { can, requirePerm } from "@/lib/auth";
import { attempt, done, UserError } from "@/lib/action";
import { audit } from "@/lib/audit";
import { bool, n, num, optStr, str, tl } from "@/lib/format";
import { cashMove } from "@/lib/ledger";
import { syncCari } from "@/lib/cari-core";

const r2 = (x: number) => Math.round(x * 100) / 100;

export async function refundPayment(fd: FormData) {
  const me = await requirePerm("finance.receivables", "finance.allCash", "sales.pos");
  const back = optStr(fd, "back") ?? undefined;
  await attempt(async () => {
    const p = await db.payment.findUnique({ where: { id: str(fd, "id") }, include: { workOrder: { select: { orderNo: true, customerId: true } }, sale: { select: { saleNo: true, customerId: true, cancelledAt: true } } } });
    if (!p || p.reversedAt) throw new UserError("Tahsilat bulunamadı ya da geri alınmış");
    // Yalnız kasa (satış) yetkisi olan kullanıcı yalnız iptal edilmemiş satışın tahsilatını iade edebilir
    if (!can(me, "finance.receivables", "finance.allCash") && (!p.saleId || !p.sale || p.sale.cancelledAt)) throw new UserError("Bu tahsilatı iade etme yetkiniz yok");
    if (p.refundOfId || n(p.amount) <= 0) throw new UserError("İade satırı yeniden iade edilmez");
    if (p.method === "OPEN") throw new UserError("Açık hesap satırı iade edilmez");
    if (p.collectedByPartner) throw new UserError("Partnerin tahsil ettiği tutarı partner iade eder");
    if (!p.cashboxId && !p.bankAccountId) throw new UserError("Bu tahsilatın kasası / bankası yok; iade yazılamaz");
    const amount = r2(num(fd, "amount"));
    if (!(amount > 0)) throw new UserError("İade tutarını girin");
    const reason = optStr(fd, "reason");
    if (!reason) throw new UserError("İade sebebini yazın");
    const label = p.workOrder ? `Servis #${p.workOrder.orderNo}` : p.sale ? `Satış #${p.sale.saleNo}` : "Cari tahsilat";
    await db.$transaction(async (tx) => {
      const prev = await tx.payment.aggregate({ _sum: { amount: true }, where: { refundOfId: p.id, reversedAt: null } });
      const left = r2(n(p.amount) + n(prev._sum.amount));
      if (amount - left > 0.009) throw new UserError(`Bu tahsilattan en çok ${tl(left)} iade edilebilir`);
      if (p.cashboxId && p.method === "CASH") {
        const bal = await tx.cashMovement.aggregate({ _sum: { amount: true }, where: { cashboxId: p.cashboxId, method: "CASH" } });
        if (amount - n(bal._sum.amount) > 0.009) throw new UserError(`Kasada yeterli nakit yok (${tl(bal._sum.amount)})`);
      }
      const note = `İade: ${reason}${bool(fd, "providerRefunded") ? " · sağlayıcıda iade edildi" : ""}`;
      const r = await tx.payment.create({
        data: {
          workOrderId: p.workOrderId, saleId: p.saleId, customerId: p.customerId, amount: -amount, method: p.method, cashboxId: p.cashboxId, posDeviceId: p.posDeviceId,
          bankAccountId: p.bankAccountId, installments: p.installments, refundOfId: p.id, invoiceId: p.invoiceId, note, createdById: me.id,
        },
      });
      await cashMove(tx, { cashboxId: p.cashboxId, bankAccountId: p.bankAccountId, amount: -amount, method: p.method, kind: "IADE", refType: "Payment", refId: r.id, note: `${label} · ${note}`, userId: me.id });
      if (p.workOrderId) await syncCari(tx, "WorkOrder", p.workOrderId);
      else if (p.saleId) await syncCari(tx, "Sale", p.saleId);
      else if (p.customerId) {
        await tx.accountMovement.create({ data: { customerId: p.customerId, date: new Date(), debit: amount, credit: 0, kind: "TAHSILAT_IADE", auto: false, sourceId: r.id, note, userId: me.id, invoiceId: p.invoiceId ?? null } }); // faturaya bağlı tahsilatın iadesi faturayı yeniden açar
      }
    });
    await audit(me, "CREATE", "Payment", { entityId: p.id, label: `${label} · tahsilat iadesi ${tl(amount)} (${reason})`, customerId: p.workOrder?.customerId ?? p.sale?.customerId ?? p.customerId ?? undefined });
  });
  return done("İade kaydedildi", back);
}
