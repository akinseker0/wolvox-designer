import "server-only";
import { redirect } from "next/navigation";
import { db } from "./db";
import { requireUser, type CurrentUser } from "./auth";
import { n } from "./format";

/** Partner ekranı (14-partnerler.md "Partner ekranı"): yalnız Partner rolünde ve bir partner firmaya bağlı kullanıcı. */
export async function requirePartner(): Promise<{ me: CurrentUser; partner: { id: string; name: string; phone: string | null; email: string | null } }> {
  const me = await requireUser();
  if (me.roleCode !== "PARTNER" || !me.partnerId) redirect("/");
  const partner = await db.partner.findUnique({ where: { id: me.partnerId }, select: { id: true, name: true, phone: true, email: true } });
  if (!partner) redirect("/yetkisiz");
  return { me, partner };
}

export const isPartnerUser = (u: CurrentUser) => u.roleCode === "PARTNER" && !!u.partnerId;

/** Partnerin tahsil etmesi gerekenler: yapılmış partner işlerinde kalan tutar (partner henüz "ödeme alındı" demediyse). */
export async function partnerDue(partnerId: string) {
  const wos = await db.workOrder.findMany({
    where: { partnerId, status: { in: ["DONE", "COMPLETED"] }, partnerCollectedAt: null },
    select: {
      id: true, orderNo: true, doneAt: true, totalAmount: true, remainderMethod: true,
      customer: { select: { name: true, phone: true } }, service: { select: { name: true } },
      payments: { where: { reversedAt: null, method: { not: "OPEN" } }, select: { amount: true } },
    },
    orderBy: { doneAt: "desc" },
  });
  return wos
    .map((w) => ({ ...w, paid: w.payments.reduce((s, p) => s + n(p.amount), 0) }))
    .map((w) => ({ ...w, remaining: Math.round((n(w.totalAmount) - w.paid) * 100) / 100 }))
    .filter((w) => w.remaining > 0.009);
}
