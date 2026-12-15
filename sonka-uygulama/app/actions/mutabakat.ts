"use server";
// Mutabakat yanıtı (oturumsuz): cari, kendisine gönderilen bağlantıdan "mutabıkız / değiliz" der.
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { optStr, str } from "@/lib/format";
import { audit } from "@/lib/audit";
import { reconciliationExpired } from "@/lib/cari-statement";

export async function answerReconciliation(fd: FormData) {
  const token = str(fd, "token");
  if (!/^[\w-]{16,64}$/.test(token)) redirect("/");
  const r = await db.cariReconciliation.findUnique({ where: { token }, include: { customer: { select: { name: true } } } });
  if (!r || r.status === "ONAYLANDI" || r.status === "ITIRAZ" || reconciliationExpired(r)) redirect(`/mutabakat/${token}`);
  const ok = str(fd, "answer") === "ONAYLANDI";
  const name = (optStr(fd, "answerName") ?? "").slice(0, 120);
  if (!name) redirect(`/mutabakat/${token}?hata=ad`);
  const note = (optStr(fd, "answerNote") ?? "").slice(0, 2000) || null;
  if (!ok && !note) redirect(`/mutabakat/${token}?hata=not`);
  await db.cariReconciliation.update({ where: { id: r.id }, data: { status: ok ? "ONAYLANDI" : "ITIRAZ", answeredAt: new Date(), answerName: name, answerNote: note } });
  await audit(null, "UPDATE", "CariReconciliation", { entityId: r.id, label: `${r.customer.name} · mutabakat ${ok ? "onaylandı" : "itiraz"} (bağlantıdan, ${name})`, customerId: r.customerId, isSystem: true });
  redirect(`/mutabakat/${token}`);
}
