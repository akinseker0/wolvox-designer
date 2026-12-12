import "server-only";
import type { PaymentMethod, Prisma } from "@prisma/client";
import { n, tl } from "./format";
import { cashMove, partnerCashboxId, woEvent, woPaid } from "./ledger";
import { EVENT } from "./wo";

type Tx = Prisma.TransactionClient;
const LABEL: Record<string, string> = { CASH: "Nakit", CARD: "Kredi kartı", TRANSFER: "Havale / EFT" };

/** Partner işinin kalanını partner tahsil etti: kalan partner kasasına "Partner tahsil etti" ödemesi olarak yazılır. Kalanı döner. */
export async function applyPartnerCollected(tx: Tx, wo: { id: string; orderNo: number; totalAmount: Prisma.Decimal | number; partnerId: string }, method: PaymentMethod, userId: string, by?: string) {
  const rem = Math.round((n(wo.totalAmount) - (await woPaid(tx, wo.id))) * 100) / 100;
  if (rem > 0.009) {
    const cashboxId = await partnerCashboxId(tx, wo.partnerId);
    await tx.payment.create({ data: { workOrderId: wo.id, amount: rem, method, cashboxId, collectedByPartner: true, note: "Partner tahsil etti", createdById: userId } });
    await cashMove(tx, { cashboxId, amount: rem, method, kind: "TAHSILAT", refType: "WorkOrder", refId: wo.id, note: `#${wo.orderNo} · partner tahsil etti`, userId });
  }
  await tx.workOrder.update({ where: { id: wo.id }, data: { partnerCollectedAt: new Date() } });
  await woEvent(tx, wo.id, userId, EVENT.PARTNER_COLLECTED, [rem > 0.009 ? `${tl(rem)} · ${LABEL[method] ?? method}` : null, by].filter(Boolean).join(" · ") || null);
  return rem;
}
