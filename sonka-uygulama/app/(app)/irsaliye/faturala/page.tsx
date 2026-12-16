import { redirect } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { INVOICE_TARGET, isWaybillType } from "@/lib/waybill-core";

/** Seçilen irsaliyeleri türüne göre satış ya da alış faturası formuna yönlendirir (kontroller formda ve kayıtta yapılır). */
export default async function Faturala({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePerm("waybills.manage");
  const sp = await searchParams;
  const ids = [...new Set((Array.isArray(sp.id) ? sp.id : sp.id ? [sp.id] : []).filter((x) => /^[a-z0-9]{10,40}$/.test(x)))].slice(0, 50);
  if (!ids.length) redirect("/irsaliye?g=faturasiz&hata=" + encodeURIComponent("Faturaya aktarılacak irsaliyeyi işaretleyin"));
  const first = await db.waybill.findUnique({ where: { id: ids[0] }, select: { type: true } });
  const t = first && isWaybillType(first.type) ? INVOICE_TARGET[first.type] : null;
  if (!t) redirect("/irsaliye?g=faturasiz&hata=" + encodeURIComponent("Bu irsaliye faturalanmaz"));
  const q = `irsaliye=${ids.join(",")}`;
  redirect(t.side === "sales" ? `/fatura/yeni?${q}` : `/fatura/alis/yeni?${q}&tur=${t.type}`);
}
