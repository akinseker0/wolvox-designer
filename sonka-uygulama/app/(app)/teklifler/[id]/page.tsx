import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card } from "@/components/ui";
import { tl } from "@/lib/format";
import { QUOTE_STATUS, QUOTE_BADGE } from "@/lib/quoteCalc";
import { quoteInclude, quoteParty, totals, companyInfo } from "@/lib/quoteData";
import { Submit } from "@/components/client";
import { setQuoteStatus, deleteQuote, mailQuote } from "@/app/actions/quotes";

export default async function Teklif({ params }: { params: Promise<{ id: string }> }) {
  const me = await requirePerm("quotes.manage");
  const { id } = await params;
  const q = await db.quote.findUnique({ where: { id }, include: quoteInclude });
  if (!q) notFound();
  const p = quoteParty(q);
  const t = totals(q);
  const co = await companyInfo();
  const wa = `Merhaba${p.name && p.name !== "—" ? " " + p.name : ""}, ${co.name} olarak hazırladığımız ${q.quoteNo} numaralı${q.subject ? ` "${q.subject}"` : ""} teklifin toplamı ${tl(t.total)}${q.validUntil ? `, geçerlilik tarihi ${q.validUntil.toLocaleDateString("tr-TR")}` : ""}. Teklif PDF'ini ekte gönderiyorum.`;
  const waHref = `https://wa.me/${p.phone ? "90" + p.phone : ""}?text=${encodeURIComponent(wa)}`;
  return (
    <>
      <PageHead title={`Teklif #${q.quoteNo}`} sub={<>{p.name}{q.subject ? ` · ${q.subject}` : ""} · <b>{tl(t.total)}</b> · <span className={`badge ${QUOTE_BADGE[q.status]}`}>{QUOTE_STATUS[q.status]}</span></>}>
        <Link className="btn" href="/teklifler">Teklifler</Link>
        <a className="btn primary" href={`/teklif-pdf/${q.id}?yazdir=1`} target="_blank" rel="noreferrer">PDF indir</a>
        <Link className="btn" href={`/teklifler/${q.id}/duzenle`}>Düzenle</Link>
      </PageHead>
      <div className="quote-view">
        <div>
          <Card title="Durum">
            <div className="actions">
              {Object.entries(QUOTE_STATUS).map(([k, v]) => (
                <form key={k} action={setQuoteStatus}>
                  <input type="hidden" name="id" value={q.id} /><input type="hidden" name="status" value={k} />
                  <button className={q.status === k ? "primary" : ""} disabled={q.status === k}>{v}</button>
                </form>
              ))}
            </div>
            <p className="small muted">Teklif satışa veya iş emrine kendiliğinden dönüşmez.</p>
          </Card>
          <Card title="Mail gönder">
            <form action={mailQuote} className="form-grid">
              <input type="hidden" name="id" value={q.id} />
              <label className="f wide">Alıcı<input type="email" name="to" defaultValue={p.email ?? ""} required /></label>
              <label className="f wide">Mesaj<textarea name="message" rows={3} defaultValue={`Merhaba, ${q.quoteNo} numaralı teklifimiz ektedir.`} /></label>
              {q.customerId ? <label className="f wide"><span><input type="checkbox" name="saveEmail" /> Bu adresi müşteri kartına kaydet</span></label> : null}
              <div className="wide"><button>Gönder (PDF ekli)</button></div>
            </form>
          </Card>
          <Card title="WhatsApp">
            <p className="small">Hazır mesaj açılır; PDF&apos;i indirip sohbete kendiniz ekleyin.</p>
            <a className="btn" href={waHref} target="_blank" rel="noreferrer">WhatsApp&apos;ta aç</a>
          </Card>
          {can(me, "quotes.delete") ? (
            <Card title="Teklifi sil">
              <form action={deleteQuote}>
                <input type="hidden" name="id" value={q.id} />
                <Submit className="danger" confirm="Teklif silinsin mi? Bu geri alınamaz.">Sil</Submit>
              </form>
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
