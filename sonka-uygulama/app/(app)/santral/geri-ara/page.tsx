import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt, showPhone } from "@/lib/format";
import { addDays, dayStart } from "@/lib/finance";
import { pbxInfo } from "@/lib/pbx";
import { PageHead, Card, Table, Empty } from "@/components/ui";
import { Submit } from "@/components/client";
import { callbackAction, clickToCall } from "@/app/actions/pbx";
import { PbxNav } from "../nav";

export default async function GeriAra() {
  const u = await requirePerm("pbx.recordings", "pbx.clickToCall");
  const { active } = await pbxInfo();
  const now = new Date();
  const rows = await db.call.findMany({
    where: { direction: "IN", answered: false, callbackDoneAt: null, startedAt: { gte: addDays(dayStart(now), -7) } },
    orderBy: { startedAt: "asc" }, include: { customer: { select: { id: true, name: true } } },
  });
  // Aynı numarayla sonradan görüşüldüyse listeden kendiliğinden düşer
  const later = rows.length ? await db.call.findMany({ where: { answered: true, OR: rows.flatMap((r) => [{ fromNumber: r.fromNumber }, { toNumber: r.fromNumber }]) }, select: { fromNumber: true, toNumber: true, startedAt: true } }) : [];
  const open = rows.filter((r) => !later.some((l) => (l.fromNumber === r.fromNumber || l.toNumber === r.fromNumber) && l.startedAt > r.startedAt));
  const users = await db.user.findMany({ where: { id: { in: open.map((r) => r.callbackClaimedById).filter(Boolean) as string[] } }, select: { id: true, name: true } });
  return (
    <>
      <PageHead title="Geri aranacak" sub="Son 7 günde cevapsız kalan gelen aramalar ve “beni arayın” talepleri. Sonradan görüşüldüyse kendiliğinden düşer; 30 dakikayı geçen kırmızıdır." />
      <PbxNav active="/santral/geri-ara" />
      <Card>
        {open.length === 0 ? <Empty>Geri aranacak çağrı yok.</Empty> : (
          <Table head={["Arama", "Numara", "Müşteri", "Bekliyor", "Üstlenen", ""]}>
            {open.map((r) => {
              const min = Math.floor((now.getTime() - r.startedAt.getTime()) / 60000);
              const mine = r.callbackClaimedById === u.id;
              return (
                <tr key={r.id}>
                  <td><Link href={`/santral/aramalar/${r.id}`}>{dt(r.startedAt)}</Link></td>
                  <td>{showPhone(r.fromNumber)}</td>
                  <td>{r.customer ? <Link href={`/musteriler/${r.customer.id}`}>{r.customer.name}</Link> : <Link href={`/musteriler/yeni?phone=${r.fromNumber}`}>Müşteri ekle</Link>}</td>
                  <td style={min > 30 ? { color: "var(--bad)", fontWeight: 600 } : undefined}>{min < 60 ? `${min} dk` : `${Math.floor(min / 60)} sa ${min % 60} dk`}</td>
                  <td>{users.find((x) => x.id === r.callbackClaimedById)?.name ?? "—"}</td>
                  <td className="inline">
                    <form action={callbackAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="op" value={mine ? "release" : "claim"} /><Submit className="sm">{mine ? "Bırak" : "Üstlen"}</Submit></form>
                    {active && can(u, "pbx.clickToCall") ? <form action={clickToCall}><input type="hidden" name="number" value={r.fromNumber} /><input type="hidden" name="customerId" value={r.customer?.id ?? ""} /><Submit className="sm">Santralden ara</Submit></form> : <a className="btn sm" href={`tel:0${r.fromNumber}`}>Ara</a>}
                    <form action={callbackAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="op" value="done" /><Submit className="sm primary">Geri arandı</Submit></form>
                  </td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
    </>
  );
}
