import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt, showPhone } from "@/lib/format";
import { PageHead, Card, Table, Empty } from "@/components/ui";
import { PbxNav } from "../nav";

export default async function Programdan() {
  await requirePerm("pbx.recordings");
  const rows = await db.clickToCall.findMany({ orderBy: { createdAt: "desc" }, take: 300 });
  const [users, customers] = await Promise.all([
    db.user.findMany({ where: { id: { in: rows.map((r) => r.userId) } }, select: { id: true, name: true } }),
    db.customer.findMany({ where: { id: { in: rows.map((r) => r.customerId).filter(Boolean) as string[] } }, select: { id: true, name: true } }),
  ]);
  return (
    <>
      <PageHead title="Programdan aramalar" sub="“Santralden ara” ile başlatılan aramalar: kim, kimi, hangi servisten aradı, başlatılabildi mi." />
      <PbxNav active="/santral/programdan" />
      <Card>
        {rows.length === 0 ? <Empty>Henüz santralden arama yapılmadı.</Empty> : (
          <Table head={["Tarih", "Arayan", "Numara", "Müşteri", "Servis", "Durum"]}>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{dt(r.createdAt)}</td><td>{users.find((u) => u.id === r.userId)?.name ?? "—"}</td><td>{showPhone(r.number)}</td>
                <td>{r.customerId ? <Link href={`/musteriler/${r.customerId}`}>{customers.find((c) => c.id === r.customerId)?.name ?? "—"}</Link> : "—"}</td>
                <td>{r.workOrderId ? <Link href={`/is-emirleri/${r.workOrderId}`}>Servis</Link> : "—"}</td>
                <td className="small">{r.startedOk ? "Başlatıldı" : <span style={{ color: "var(--bad)" }}>Başlatılamadı: {r.error}</span>}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
