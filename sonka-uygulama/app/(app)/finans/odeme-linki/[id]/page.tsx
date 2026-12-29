import Link from "next/link";
import { notFound } from "next/navigation";
import { can, requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, nbsp, showPhone, tl } from "@/lib/format";
import { appBaseUrl, linkByToken, linkScope, PAY_STATUS, PROVIDER_LABEL, scopeTotal } from "@/lib/pay/core";
import { getSetting } from "@/lib/settings";
import { PageHead, Card, Table, Empty, Badge } from "@/components/ui";
import { CopyButton, Submit, TrackedLink } from "@/components/client";
import { cancelPaymentLink, checkPaymentLink, markPaymentLinkShared, sendPaymentLinkSms } from "@/app/actions/pay";
import { KeepForm } from "@/components/keep-form";

const dt = (x: Date | null) => (x ? nbsp(x.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" })) : "—");
const waPhone = (p: string) => { const x = p.replace(/\D/g, "").replace(/^0+/, ""); return x.length === 10 ? `90${x}` : x; };

export default async function PayLinkPage({ params }: { params: Promise<{ id: string }> }) {
  const u = await requirePerm("finance.payLink", "finance.receivables");
  const { id } = await params;
  const row = await db.paymentLink.findUnique({ where: { id }, select: { token: true } });
  if (!row) notFound();
  const l = (await linkByToken(row.token))!;
  const [attempts, wo, items, company, creator] = await Promise.all([
    db.paymentAttempt.findMany({ where: { linkId: id }, orderBy: { createdAt: "desc" }, take: 20 }),
    l.workOrderId ? db.workOrder.findUnique({ where: { id: l.workOrderId }, select: { id: true, orderNo: true } }) : null,
    l.status === "PENDING" ? linkScope(db, l) : Promise.resolve([]),
    getSetting<string>("companyName", "Firma"),
    l.createdById ? db.user.findUnique({ where: { id: l.createdById }, select: { name: true } }) : null,
  ]);
  const url = `${await appBaseUrl()}/odeme/${l.token}`;
  const phone = l.sentTo ?? l.customer.phone ?? "";
  const text = `Sayın ${l.customer.name}, ${company} ödemeniz için güvenli ödeme linki: ${url}`;
  const mayAct = can(u, "finance.payLink");
  const now = l.status === "PENDING" ? scopeTotal(items) : null;
  return (
    <>
      <PageHead title="Online ödeme linki" sub={<>{l.customer.name}{wo ? <> · servis <Link href={`/is-emirleri/${wo.id}`}>{wo.orderNo}</Link></> : " · tüm açık borç"}</>}>
        <Link className="btn" href="/finans/alacaklar">Müşteri borçları</Link>
      </PageHead>
      <div className="grid g2">
        <Card title="Link">
          <p><Badge kind={l.status === "PAID" ? "ok" : l.status === "PENDING" ? "warn" : undefined}>{PAY_STATUS[l.status]}</Badge> {PROVIDER_LABEL[l.provider]} · son gün {d(l.expiresAt)}</p>
          <p>Tutar: <b>{tl(now ?? l.amount)}</b>{now != null && Math.abs(now - Number(l.amount)) > 0.009 ? <span className="small muted"> (borç değiştiği için güncellendi)</span> : null}{l.paidAmount != null ? <> · ödenen <b>{tl(l.paidAmount)}</b></> : null}</p>
          {l.note ? <p className="small">{l.note}</p> : null}
          <p className="small muted">Oluşturan: {creator?.name ?? "Müşteri portalı"} · {dt(l.createdAt)}{l.sentTo ? ` · SMS: ${showPhone(l.sentTo)}` : ""}{l.sharedAt ? ` · Son paylaşım: ${l.sharedVia === "SMS" ? "SMS" : "WhatsApp"} ${dt(l.sharedAt)}` : " · Henüz paylaşılmadı"}</p>
          {l.status === "PENDING" ? (
            <>
              <div className="inline" style={{ margin: "8px 0" }}><input readOnly value={url} style={{ flex: 1, minWidth: 0 }} /><CopyButton text={url} /></div>
              <div className="inline">
                {phone ? <TrackedLink className="btn sm" href={`https://wa.me/${waPhone(phone)}?text=${encodeURIComponent(text)}`} action={markPaymentLinkShared} fields={{ id: l.id, via: "WHATSAPP" }}>WhatsApp ile gönder</TrackedLink> : null}
                {mayAct ? <KeepForm action={checkPaymentLink}><input type="hidden" name="id" value={l.id} /><Submit className="sm">Ödeme durumunu sorgula</Submit></KeepForm> : null}
                {mayAct ? <KeepForm action={cancelPaymentLink}><input type="hidden" name="id" value={l.id} /><Submit className="sm danger" confirm="Link iptal edilsin mi? Müşteri bu linkle artık ödeme yapamaz.">Linki iptal et</Submit></KeepForm> : null}
              </div>
            </>
          ) : null}
        </Card>
        {l.status === "PENDING" && mayAct ? (
          <Card title="SMS ile gönder">
            <KeepForm action={sendPaymentLinkSms} className="form-grid">
              <input type="hidden" name="id" value={l.id} />
              <label className="f wide">Cep telefonu<input name="phone" defaultValue={phone} inputMode="tel" required /></label>
              <label className="f wide">Mesaj (ödeme linki mesajda kalmalı)<textarea name="message" rows={4} defaultValue={text} maxLength={600} /></label>
              <div className="wide"><Submit className="primary">SMS gönder</Submit></div>
            </KeepForm>
          </Card>
        ) : null}
      </div>
      {items.length ? (
        <Card title="Kapsanan borçlar">
          <Table head={["Kayıt", "Tarih", <span key="k" className="r">Kalan</span>]}>
            {items.map((i) => <tr key={i.kind + i.id}><td>{i.kind === "wo" ? <Link href={`/is-emirleri/${i.id}`}>{i.label}</Link> : i.label}</td><td>{d(i.date)}</td><td className="r">{tl(i.remaining)}</td></tr>)}
          </Table>
        </Card>
      ) : null}
      <Card title="Ödeme denemeleri">
        {attempts.length === 0 ? <Empty>Müşteri henüz ödeme sayfasında "Kartla öde"ye basmadı.</Empty> : (
          <Table head={["Zaman", "Durum", <span key="t" className="r">Tutar</span>, "Sağlayıcı no", "Not"]}>
            {attempts.map((a) => (
              <tr key={a.id}>
                <td>{dt(a.createdAt)}</td>
                <td>{PAY_STATUS[a.status]}{a.testMode ? " · TEST" : ""}</td>
                <td className="r">{tl(a.amount)}</td>
                <td>{a.providerPaymentNo ?? "—"}</td>
                <td className="small">{a.failReason ?? (a.paidAt ? `Ödendi ${dt(a.paidAt)}` : "")}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
