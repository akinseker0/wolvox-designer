import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt, showPhone } from "@/lib/format";
import { dayStart } from "@/lib/finance";
import { fmtDur, openCallbacks, pbxInfo } from "@/lib/pbx";
import { PageHead, Card, Stat, Table, Empty } from "@/components/ui";
import { PbxNav, PbxOff } from "./nav";
import { jl } from "@/lib/jsonList";

export default async function Santral() {
  const u = await requirePerm("pbx.recordings", "pbx.clickToCall", "pbx.dialAny", "pbx.maintenanceCalls", "pbx.satisfactionCalls", "sms.send");
  const { setting, active } = await pbxInfo();
  const today = dayStart(new Date());
  const todays = (await db.call.findMany({ where: { startedAt: { gte: today } }, select: { direction: true, answered: true, talkSeconds: true, line: true } })).filter((c) => c.line !== "PORTAL");
  const inc = todays.filter((c) => c.direction === "IN");
  const out = todays.filter((c) => c.direction === "OUT");
  const callback = (await openCallbacks()).length;
  const live = await db.call.findMany({ where: { liveState: { not: null }, liveAt: { gte: new Date(Date.now() - 120_000) } }, orderBy: { liveAt: "desc" }, take: 20, include: { customer: { select: { id: true, name: true } } } });
  const userIds = [...new Set(live.flatMap((c) => [c.answeredByUserId, ...jl(c.ringingUserIds)]).filter(Boolean) as string[])];
  const staff = userIds.length ? await db.user.findMany({ where: { id: { in: userIds } }, select: { id: true, name: true } }) : [];
  const who = (id: string | null) => staff.find((x) => x.id === id)?.name;
  const last = await db.call.findMany({ orderBy: { startedAt: "desc" }, take: 15, include: { customer: { select: { id: true, name: true } } } });
  return (
    <>
      <PageHead title="Santral" sub="Bugünün aramaları ve şu an süren görüşmeler." />
      <PbxNav active="/santral" />
      {!active ? <PbxOff admin={can(u, "settings.integrations")} /> : null}
      <div className="grid g4">
        <Stat label="Bugün gelen" value={<>{inc.length} <span className="small muted">{inc.filter((c) => c.answered).length} cevaplandı</span></>} />
        <Stat label="Bugün cevapsız" value={inc.filter((c) => !c.answered).length} color="red" />
        <Stat label="Bugün giden" value={<>{out.length} <span className="small muted">{out.filter((c) => c.answered).length} açıldı</span></>} color="green" />
        <Stat label="Bugün konuşma" value={fmtDur(todays.reduce((s, c) => s + (c.talkSeconds ?? 0), 0))} color="purple" />
        <Stat label="Geri aranacak (son 7 gün)" value={callback} color={callback ? "red" : "blue"} href="/santral/geri-ara" />
      </div>
      <Card title={`Şu an (${live.length})`} right={<span className="small muted">Sayfayı yenileyince güncellenir</span>}>
        {live.length ? (
          <Table head={["Başlangıç", "Yön", "Numara", "Müşteri", "Durum", "Kimde"]}>
            {live.map((c) => (
              <tr key={c.id}>
                <td>{dt(c.startedAt)}</td>
                <td>{c.direction === "IN" ? "Gelen" : "Giden"}</td>
                <td>{showPhone(c.direction === "IN" ? c.fromNumber : c.toNumber)}</td>
                <td>{c.customer ? <Link href={`/musteriler/${c.customer.id}`}>{c.customer.name}</Link> : <Link href={`/musteriler/yeni?phone=${c.direction === "IN" ? c.fromNumber : c.toNumber}`}>Müşteri olarak ekle</Link>}</td>
                <td>{c.liveState === "ANSWERED" ? <b>Görüşülüyor</b> : c.direction === "IN" ? "Arıyor" : "Aranıyor"}</td>
                <td>{who(c.answeredByUserId) ?? (jl(c.ringingUserIds).map(who).filter(Boolean).join(", ") || "—")}</td>
              </tr>
            ))}
          </Table>
        ) : setting?.webhookRegisteredAt ? <Empty>Şu an süren arama yok.</Empty> : <p className="small muted">Çalan ve konuşulan aramaların burada ve sağ altta arayan müşteri penceresinde görünmesi için santral her olayı bu programa göndermeli (Ayarlar → &quot;Olay adresini santrale kaydet&quot;).</p>}
      </Card>
      <Card title="Son aramalar" right={<Link href="/santral/aramalar">Tüm aramalar</Link>}>
        {last.length === 0 ? <Empty>Henüz arama kaydı yok.</Empty> : (
          <Table head={["Tarih", "Yön", "Numara", "Müşteri", "Durum", "Konuşma"]}>
            {last.map((c) => (
              <tr key={c.id}>
                <td><Link href={`/santral/aramalar/${c.id}`}>{dt(c.startedAt)}</Link></td>
                <td>{c.direction === "IN" ? "Gelen" : "Giden"}</td>
                <td>{showPhone(c.direction === "IN" ? c.fromNumber : c.toNumber)}</td>
                <td>{c.customer ? <Link href={`/musteriler/${c.customer.id}`}>{c.customer.name}</Link> : <span className="muted">Kayıtsız</span>}</td>
                <td>{c.line === "PORTAL" ? "Beni arayın talebi" : c.answered ? "Cevaplandı" : c.direction === "IN" ? "Cevapsız" : "Açılmadı"}</td>
                <td>{fmtDur(c.talkSeconds)}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
