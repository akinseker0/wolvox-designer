import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table } from "@/components/ui";
import { money, tl, n } from "@/lib/format";
import { QUOTE_STATUS, QUOTE_BADGE } from "@/lib/quoteCalc";
import { quoteInclude, quoteParty, totals, companyInfo, quoteNoText } from "@/lib/quoteData";
import { Submit } from "@/components/client";
import { RevokeDocLinks } from "@/components/revoke-links";
import { DocWhatsApp } from "@/components/doc-whatsapp";
import { setQuoteStatus, deleteQuote, mailQuote, reviseQuote, saveQuoteTemplate, logQuoteWhatsApp } from "@/app/actions/quotes";
import { docShareToken, SEND_STATUS } from "@/lib/docSend";
import { appBaseUrl } from "@/lib/pay/core";
import { mailReady } from "@/lib/mail";
import { KeepForm } from "@/components/keep-form";

export default async function Teklif({ params }: { params: Promise<{ id: string }> }) {
  const me = await requirePerm("quotes.manage");
  const { id } = await params;
  const q = await db.quote.findUnique({ where: { id }, include: quoteInclude });
  if (!q) notFound();
  const [revs, logs, orders, co, base, mailOn] = await Promise.all([
    db.quote.findMany({ where: { quoteNo: q.quoteNo }, orderBy: { revisionNo: "asc" }, select: { id: true, revisionNo: true, status: true, createdAt: true, supersededAt: true } }),
    db.docSendLog.findMany({ where: { refType: "Quote", refId: q.id }, orderBy: { createdAt: "desc" }, take: 20 }),
    db.salesOrder.findMany({ where: { quoteId: q.id }, select: { id: true, docNo: true, status: true } }),
    companyInfo(), appBaseUrl(),
    mailReady(),
  ]);
  const p = quoteParty(q);
  const t = totals(q);
  const old = !!q.supersededAt;
  const no = quoteNoText(q);
  const link = `${base}/belge/${await docShareToken("teklif", q.id)}`;
  const wa = `Merhaba${p.name && p.name !== "—" ? " " + p.name : ""}, ${co.name} olarak hazırladığımız ${no} numaralı${q.subject ? ` "${q.subject}"` : ""} teklifin toplamı ${money(t.total, q.currency)}${q.validUntil ? `, geçerlilik tarihi ${q.validUntil.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })}` : ""}. Teklifi buradan açabilirsiniz: ${link}`;
  const expired = q.validUntil && q.validUntil < new Date() && (q.status === "DRAFT" || q.status === "SENT");
  return (
    <>
      <PageHead title={`Teklif #${no}`} sub={<>{p.name}{q.subject ? ` · ${q.subject}` : ""} · <b>{money(t.total, q.currency)}</b>{q.currency !== "TRY" && q.fxRate ? ` (${tl(t.total * n(q.fxRate))})` : ""} · <span className={`badge ${QUOTE_BADGE[q.status]}`}>{QUOTE_STATUS[q.status]}</span>{expired ? <> · <span className="badge b-warn">Süresi geçti</span></> : null}{old ? <> · <span className="badge">Eski revizyon</span></> : null}</>}>
        <Link className="btn" href="/teklifler">Teklifler</Link>
        <a className="btn primary" href={`/teklif-pdf/${q.id}/indir`}>PDF indir</a>
        {!old ? <Link className="btn" href={`/teklifler/${q.id}/duzenle`}>Düzenle</Link> : null}
        <Link className="btn" href={`/teklifler/yeni?kopya=${q.id}`}>Kopyala</Link>
        {q.status === "ACCEPTED" && q.customerId && !old && can(me, "orders.manage") ? <Link className="btn" href={`/siparisler/yeni?teklif=${q.id}`}>Siparişe dönüştür</Link> : null}
      </PageHead>
      <div className="quote-view">
        <div>
          <Card title="Durum">
            {old ? <p className="small">Bu teklifin yeni revizyonu var; bu hali salt okunur.</p> : (
              <>
                <div className="actions">
                  {Object.entries(QUOTE_STATUS).filter(([k]) => k !== "REJECTED").map(([k, v]) => (
                    <KeepForm key={k} action={setQuoteStatus}>
                      <input type="hidden" name="id" value={q.id} /><input type="hidden" name="status" value={k} />
                      <button className={q.status === k ? "primary" : ""} disabled={q.status === k}>{v}</button>
                    </KeepForm>
                  ))}
                </div>
                <KeepForm action={setQuoteStatus} className="inline" style={{ marginTop: 8 }}>
                  <input type="hidden" name="id" value={q.id} /><input type="hidden" name="status" value="REJECTED" />
                  <input name="reason" placeholder="Ret nedeni (fiyat yüksek, başka firma...)" defaultValue={q.rejectReason ?? ""} required style={{ minWidth: 220 }} />
                  <button className={q.status === "REJECTED" ? "primary" : ""}>Reddedildi</button>
                </KeepForm>
              </>
            )}
            {q.approvedAt ? <p className="small">Onay tarihi: {q.approvedAt.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })}</p> : null}
            {q.status === "REJECTED" && q.rejectReason ? <p className="small">Ret nedeni: {q.rejectReason}</p> : null}
            {orders.length ? <p className="small">Sipariş: {orders.map((o) => <Link key={o.id} href={`/siparisler/${o.id}`} style={{ marginRight: 6 }}>{o.docNo}</Link>)}</p>
              : q.status === "ACCEPTED" && !q.customerId ? <p className="small muted">Siparişe dönüştürmek için teklifi kayıtlı bir müşteriye bağlayın.</p> : null}
          </Card>
          <Card title="Revizyonlar">
            <Table head={["No", "Tarih", "Durum"]}>
              {revs.map((r) => (
                <tr key={r.id}>
                  <td>{r.id === q.id ? <b>{r.revisionNo ? `R${r.revisionNo}` : "İlk hali"}</b> : <Link href={`/teklifler/${r.id}`}>{r.revisionNo ? `R${r.revisionNo}` : "İlk hali"}</Link>}</td>
                  <td>{r.createdAt.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })}</td>
                  <td>{QUOTE_STATUS[r.status]}{r.supersededAt ? " · eski" : ""}</td>
                </tr>
              ))}
            </Table>
            {!old ? <KeepForm action={reviseQuote} style={{ marginTop: 8 }}><input type="hidden" name="id" value={q.id} /><Submit confirm="Yeni revizyon açılsın mı? Bu hali salt okunur kalır.">Revizyon oluştur</Submit></KeepForm> : null}
          </Card>
          <Card title="WhatsApp">
            <p className="small">Mesajda teklifin PDF bağlantısı (30 gün geçerli) vardır. WhatsApp Business API bağlanınca doğrudan gönderilir; şimdilik WhatsApp açılır.</p>
            <DocWhatsApp phone={p.phone} text={wa} log={logQuoteWhatsApp.bind(null, q.id)} />
            <RevokeDocLinks kind="teklif" id={q.id} />
          </Card>
          <Card title="E-posta">
            {mailOn ? <p className="small muted">Teklif PDF ekiyle gönderilir; yanıtlar sizin e-posta adresinize gelir.</p> : <p className="small muted">E-posta (SMTP) bağlantısı kapalı; istek kaydedilir ama e-posta gitmez. Ayarlar &gt; Entegrasyonlar &gt; E-posta (SMTP) bölümünden açılır.</p>}
            <KeepForm action={mailQuote} className="form-grid">
              <input type="hidden" name="id" value={q.id} />
              <label className="f wide">Alıcı<input type="email" name="to" defaultValue={p.email ?? ""} required /></label>
              <label className="f wide">Mesaj<textarea name="message" rows={3} defaultValue={`Merhaba, ${no} numaralı teklifimiz ektedir.`} /></label>
              <div className="wide"><button>{mailOn ? "Gönder" : "Kaydet"}</button></div>
            </KeepForm>
          </Card>
          {logs.length ? (
            <Card title="Gönderim geçmişi">
              <Table head={["Tarih", "Kanal", "Alıcı", "Durum"]}>
                {logs.map((l) => <tr key={l.id}><td>{l.createdAt.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}</td><td>{l.channel === "WHATSAPP" ? "WhatsApp" : "E-posta"}</td><td>{l.to ?? "—"}</td><td>{SEND_STATUS[l.status] ?? l.status}</td></tr>)}
              </Table>
            </Card>
          ) : null}
          <Card title="Şablon olarak kaydet">
            <KeepForm action={saveQuoteTemplate} className="inline">
              <input type="hidden" name="id" value={q.id} />
              <input name="name" placeholder="Örn. 5 aşamalı tezgah altı arıtma" required maxLength={120} />
              <button>Kaydet</button>
            </KeepForm>
          </Card>
          {can(me, "quotes.delete") ? (
            <Card title="Teklifi sil">
              <KeepForm action={deleteQuote}>
                <input type="hidden" name="id" value={q.id} />
                <Submit className="danger" confirm="Teklif silinsin mi? Bu geri alınamaz.">Sil</Submit>
              </KeepForm>
            </Card>
          ) : null}
        </div>
        <Card title="PDF önizleme">
          <iframe src={`/teklif-pdf/${q.id}`} title="Teklif PDF önizleme" className="quote-preview" />
        </Card>
      </div>
    </>
  );
}
