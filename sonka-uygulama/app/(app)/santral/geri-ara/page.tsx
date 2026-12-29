import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt, showPhone } from "@/lib/format";
import { openCallbacks, pbxInfo } from "@/lib/pbx";
import { PageHead, Card, Table, Empty } from "@/components/ui";
import { Submit } from "@/components/client";
import { callbackAction, clickToCall } from "@/app/actions/pbx";
import { PbxNav } from "../nav";
import { KeepForm } from "@/components/keep-form";

export default async function GeriAra() {
  const u = await requirePerm("pbx.recordings", "pbx.clickToCall");
  const { active } = await pbxInfo();
  const now = new Date();
  const open = await openCallbacks();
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
                  <td><Link href={`/santral/aramalar/${r.id}`}>{dt(r.startedAt)}</Link>{r.line === "PORTAL" ? <div className="small muted">Beni arayın talebi (portal)</div> : null}</td>
                  <td>{showPhone(r.fromNumber)}</td>
                  <td>{r.customer ? <Link href={`/musteriler/${r.customer.id}`}>{r.customer.name}</Link> : <Link href={`/musteriler/yeni?phone=${r.fromNumber}`}>Müşteri ekle</Link>}</td>
                  <td style={min > 30 ? { color: "var(--bad)", fontWeight: 600 } : undefined}>{min < 60 ? `${min} dk` : `${Math.floor(min / 60)} sa ${min % 60} dk`}</td>
                  <td>{users.find((x) => x.id === r.callbackClaimedById)?.name ?? "—"}</td>
                  <td><div className="actions">
                    <KeepForm action={callbackAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="op" value={mine ? "release" : "claim"} /><Submit className="sm">{mine ? "Bırak" : "Üstlen"}</Submit></KeepForm>
                    {active && can(u, "pbx.clickToCall") ? <KeepForm action={clickToCall}><input type="hidden" name="number" value={r.fromNumber} /><input type="hidden" name="customerId" value={r.customer?.id ?? ""} /><Submit className="sm">Santralden ara</Submit></KeepForm> : <a className="btn sm" href={`tel:0${r.fromNumber}`}>Ara</a>}
                    <KeepForm action={callbackAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="op" value="done" /><Submit className="sm primary">Geri arandı</Submit></KeepForm>
                  </div></td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
    </>
  );
}
