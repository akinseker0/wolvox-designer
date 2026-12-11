import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt, showPhone } from "@/lib/format";
import { smsKind } from "@/lib/pbx";
import { PageHead, Card, Table, Empty } from "@/components/ui";
import { SmsNav } from "../../nav";

export default async function SmsGecmis() {
  await requirePerm("sms.send");
  const rows = await db.smsLog.findMany({ orderBy: { createdAt: "desc" }, take: 300 });
  const users = await db.user.findMany({ where: { id: { in: rows.map((r) => r.sentById).filter(Boolean) as string[] } }, select: { id: true, name: true } });
  return (
    <>
      <PageHead title="SMS geçmişi" sub="Gönderilen son 300 SMS (otomatik, toplu, tek kişi, periyodik bakım)." />
      <SmsNav active="/santral/sms/gecmis" />
      <Card>
        {rows.length === 0 ? <Empty>Henüz SMS gönderilmedi.</Empty> : (
          <Table head={["Tarih", "Tür", "Alıcı", "Mesaj", "Durum", "Gönderen"]}>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{dt(r.createdAt)}</td><td>{smsKind(r.kind)}</td><td>{/^\d+$/.test(r.to) ? showPhone(r.to) : r.to}</td>
                <td className="small" style={{ maxWidth: 380 }}>{r.message}</td>
                <td className="small">{r.status === "SENT" ? "Gönderildi" : <span style={{ color: "var(--bad)" }}>Gönderilemedi{r.error ? `: ${r.error}` : ""}</span>}</td>
                <td>{users.find((u) => u.id === r.sentById)?.name ?? (r.sentById ? "—" : "Otomatik")}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
