import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, dt, isoDate, n, parseDate, tl } from "@/lib/format";
import { payoutSources } from "@/lib/finance";
import { INSTALLMENTS } from "@/lib/bank-labels";
import { cariText } from "@/lib/cari-core";
import { cariStatement, statementToken } from "@/lib/cari-statement";
import { REC_STATUS } from "@/lib/cari-aging";
import { CURRENCIES, rateOf } from "@/lib/fx";
import { appBaseUrl } from "@/lib/pay/core";
import { companyInfo } from "@/lib/quoteData";
import { waPhone } from "@/lib/wa";
import { PageHead, Card, Table, Empty, Stat, F, Badge } from "@/components/ui";
import { Submit, TrackedLink } from "@/components/client";
import { RevokeStatementLinks } from "@/components/revoke-links";
import { RefundForm, refundLeft } from "@/components/refund-form";
import { FEATURES } from "@/lib/features";
import {
  addCariMovement, deleteCariMovement, resyncCustomerCari, addKurFarki, createReconciliation, deleteReconciliation,
  markReconciliationSent, markReconciliationShared, answerReconciliationManual, markStatementShared,
} from "@/app/actions/cari";

const DOC_HREF: Record<string, string> = { WorkOrder: "/is-emirleri/", Sale: "/satis/", RentalContract: "/kiralama/", Project: "/projeler/", Invoice: "/fatura/", Cheque: "/finans/cek-senet/" };

/** Hesap ekstresi (Wolvox: Cari hesap ekstresi). Devreden bakiye + dönem hareketleri + yürüyen bakiye + açık / kapalı durumu. */
export default async function CariEkstre({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ bas?: string; bit?: string; durum?: string }> }) {
  const u = await requirePerm("cari.view");
  const { id } = await params;
  const sp = await searchParams;
  const durum = sp.durum === "acik" ? "acik" : sp.durum === "kapali" ? "kapali" : null;
  const s = await cariStatement(id, { from: parseDate(sp.bas ?? ""), to: parseDate(sp.bit ?? ""), durum });
  if (!s) notFound();
  const { c, now } = s;
  const manage = can(u, "cari.manage");
  const [sources, recs, rate, base, co, token, poses, invs] = await Promise.all([
    manage ? payoutSources() : Promise.resolve([]),
    db.cariReconciliation.findMany({ where: { customerId: id }, orderBy: { createdAt: "desc" }, take: 20 }),
    c.currency !== "TRY" ? rateOf(c.currency) : Promise.resolve(null),
    appBaseUrl(),
    companyInfo(),
    statementToken(id),
    manage ? db.posDevice.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }) : Promise.resolve([]),
    manage ? db.invoice.findMany({ where: { customerId: id, cancelledAt: null, status: { not: "CANCELLED" } }, orderBy: { createdAt: "desc" }, take: 50, select: { id: true, invoiceNo: true, docNo: true, direction: true, createdAt: true, issuedAt: true } }) : Promise.resolve([]),
  ]);
  // POS ile alınan cari tahsilatlar: satırın yanında iade formu (iadeler aynı tahsilata bağlanır)
  const canRefund = can(u, "finance.receivables", "finance.allCash");
  const cariPays = canRefund ? await db.payment.findMany({ where: { customerId: id, workOrderId: null, saleId: null }, select: { id: true, amount: true, method: true, reversedAt: true, refundOfId: true, accountMovementId: true } }) : [];
  const payLeft = refundLeft(cariPays);
  const payByAm = new Map(cariPays.filter((p) => p.accountMovementId && !p.refundOfId).map((p) => [p.accountMovementId!, p]));
  const phone = c.phone;
  const type = [c.isCustomer ? "Müşteri" : null, c.isSupplier ? "Tedarikçi" : null, c.isEmployee ? "Personel" : null].filter(Boolean).join(", ") || "Müşteri";
  const today = isoDate(now);
  const qs = new URLSearchParams(Object.entries({ bas: sp.bas, bit: sp.bit, durum: durum ?? undefined }).filter(([, v]) => v) as [string, string][]).toString();
  const shareUrl = `${base}/ekstre/${token}`;
  const shareText = `Merhaba, ${co.name} cari hesap ekstreniz: ${shareUrl}\nGüncel bakiye: ${cariText(s.balance)}. Bağlantı 14 gün geçerlidir.`;
  const fxDiff = rate ? Math.round((s.fxBalance * rate - s.fxTl) * 100) / 100 : 0;
  const curOpts = CURRENCIES.map((x) => <option key={x} value={x}>{x === "TRY" ? "TL" : x}</option>);
  return (
    <>
      <PageHead title={`${c.name} · cari ekstre`} sub={`Cari No ${c.customerNo ?? "—"} · ${type}${c.currency !== "TRY" ? ` · Döviz ${c.currency}` : ""}${c.dueDays ? ` · Vade ${c.dueDays} gün` : ""} · (B) cari bize borçlu, (A) biz cariye borçluyuz`}>
        <Link className="btn" href={`/musteriler/${c.id}`}>Müşteri kartı</Link>
      </PageHead>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Stat color="red" label="Borç toplamı (bugüne kadar)" value={tl(s.totDebit)} />
        <Stat color="green" label="Alacak toplamı (bugüne kadar)" value={tl(s.totCredit)} />
        <Stat color="blue" label="Bakiye" value={cariText(s.balance)} />
        <Stat color="orange" label="İleri tarihli (vadesi gelmemiş)" value={cariText(s.future)} />
      </div>

      <Card title="Hareketler" right={
        <form className="inline" method="get">
          <label className="f">Başlangıç<input type="date" name="bas" defaultValue={sp.bas ?? ""} /></label>
          <label className="f">Bitiş<input type="date" name="bit" defaultValue={sp.bit ?? ""} /></label>
          <select name="durum" defaultValue={durum ?? ""}><option value="">Açık ve kapalı</option><option value="acik">Yalnız açık</option><option value="kapali">Yalnız kapalı</option></select>
          <button className="btn sm" type="submit">Süz</button>
          <a className="btn sm" href={`/musteriler/${c.id}/cari/disa-aktar?${qs}`}>Excel</a>
          <a className="btn sm" href={`/musteriler/${c.id}/cari/disa-aktar?${qs}${qs ? "&" : ""}bicim=pdf`} target="_blank" rel="noreferrer">PDF</a>
        </form>
      }>
        {s.lines.length === 0 && !s.opening ? <Empty>{durum ? "Bu süzgeçte hareket yok." : "Bu carinin hareketi yok."}</Empty> : (
          <Table head={["Tarih", "Vade", "Tür", "Belge", "Açıklama", <span key="b" className="r">Borç</span>, <span key="a" className="r">Alacak</span>, <span key="k" className="r">Bakiye</span>, "Durum", ""]}>
            {s.opening ? <tr><td>{sp.bas ? d(parseDate(sp.bas)!) : ""}</td><td /><td>Devreden</td><td /><td className="muted">Başlangıç tarihinden önceki hareketler</td><td /><td /><td className="r">{cariText(s.opening)}</td><td /><td /></tr> : null}
            {s.lines.map((r) => (
              <tr key={r.id} className={r.date > now ? "muted" : ""}>
                <td>{d(r.date)}</td>
                <td>{r.dueDate ? d(r.dueDate) : "—"}</td>
                <td>{r.kindLabel}</td>
                <td>{r.refType && r.refId && DOC_HREF[r.refType] ? <Link href={(/^(ALIS_|MASRAF_)/.test(r.kind) ? "/fatura/alis/" : DOC_HREF[r.refType]) + r.refId}>{r.docNo ?? "Belge"}</Link> : (r.docNo ?? "—")}</td>
                <td>{r.note ?? ""}{r.currency !== "TRY" && (r.fxDebit || r.fxCredit) ? <div className="small muted">{n(r.fxDebit) || n(r.fxCredit)} {r.currency} × {r.fxRate}</div> : null}</td>
                <td className="r">{r.debit ? tl(r.debit) : ""}</td>
                <td className="r">{r.credit ? tl(r.credit) : ""}</td>
                <td className="r">{cariText(r.run)}</td>
                <td>{r.open ? <Badge kind="warn">Açık {tl(Math.abs(r.open))}</Badge> : <span className="small muted">Kapalı</span>}</td>
                <td className="nowrap">
                  {payByAm.get(r.id) ? <RefundForm p={payByAm.get(r.id)!} left={payLeft.get(payByAm.get(r.id)!.id) ?? 0} back={`/musteriler/${c.id}/cari`} /> : null}
                  {!r.auto && (r.kind === "CARI_TAHSILAT" || r.kind === "CARI_ODEME") ? <a className="btn sm" href={`/makbuz-pdf/${r.id}`} target="_blank" rel="noreferrer">Makbuz</a> : null}
                  {manage && !r.auto ? <form action={deleteCariMovement} style={{ display: "inline" }}><input type="hidden" name="id" value={r.id} /><Submit className="sm danger" confirm={r.pairId ? "Virman iki caride birden geri alınsın mı?" : r.cashMovementId ? "Hareket geri alınsın mı? Kasaya / bankaya ters kayıt yazılır." : "Hareket silinsin mi?"}>Geri al</Submit></form> : null}
                </td>
              </tr>
            ))}
            <tr><td colSpan={5}><b>Dönem toplamı</b></td><td className="r"><b>{tl(s.pDebit)}</b></td><td className="r"><b>{tl(s.pCredit)}</b></td><td className="r"><b>{durum ? "" : cariText(s.end)}</b></td><td /><td /></tr>
          </Table>
        )}
        <p className="small muted">Servis, satış, fatura, {FEATURES.kiralama ? "kiralama, " : ""}çek ve proje satırları belgeden gelir; belge değişince kendiliğinden güncellenir. &quot;Açık&quot; satırlar henüz ödemeyle kapanmamış tutardır (eskiden yeniye kapatılır).</p>
      </Card>

      {manage ? (
        <div className="grid g2">
          <Card title="Tahsilat / ödeme">
            <form action={addCariMovement} className="form-grid" data-offline="cariTahsilat" data-offline-if="kind=CARI_TAHSILAT;currency=TRY|" data-offline-summary={c.name}>
              <input type="hidden" name="customerId" value={c.id} />
              <F label="İşlem">
                <select name="kind" defaultValue={c.isSupplier && !c.isCustomer ? "CARI_ODEME" : "CARI_TAHSILAT"}>
                  <option value="CARI_TAHSILAT">Tahsilat (cariden para alındı)</option>
                  <option value="CARI_ODEME">Ödeme (cariye para verildi)</option>
                </select>
              </F>
              <F label="Para birimi"><select name="currency" defaultValue={c.currency}>{curOpts}</select></F>
              <F label="Tutar (₺)"><input name="amount" type="number" step="0.01" min="0" /></F>
              <F label="Döviz tutarı"><input name="fxAmount" type="number" step="0.01" min="0" placeholder="Dövizliyse" /></F>
              <F label="Kur"><input name="fxRate" type="number" step="0.0001" min="0" placeholder={rate ? String(rate) : "Boşsa güncel kur"} /></F>
              <F label="Kasa / banka / POS"><select name="source" required defaultValue={sources[0]?.id ?? ""}>{sources.map((x) => <option key={x.id} value={x.id}>{x.label} ({tl(x.balance)})</option>)}{poses.length ? <optgroup label="Kredi kartı (yalnız tahsilat)">{poses.map((p) => <option key={p.id} value={`pos:${p.id}`}>{p.name} · kart</option>)}</optgroup> : null}</select></F>
              <F label="Taksit (kartla)"><select name="installments" defaultValue="1">{INSTALLMENTS.map((k) => <option key={k} value={k}>{k === 1 ? "Peşin" : `${k} taksit`}</option>)}</select></F>
              {invs.length ? <F label="İlgili fatura"><select name="invoiceId" defaultValue=""><option value="">—</option>{invs.map((v) => <option key={v.id} value={v.id}>{v.invoiceNo ?? v.docNo ?? "Taslak"} · {d(v.issuedAt ?? v.createdAt)}{v.direction === "GELEN" ? " · gelen" : ""}</option>)}</select></F> : null}
              <F label="Tarih"><input name="date" type="date" defaultValue={today} /></F>
              <F label="Belge no"><input name="docNo" placeholder="Boş bırakılırsa sayaçtan verilir" /></F>
              <F label="Açıklama" wide><input name="note" /></F>
              <div className="wide"><Submit className="primary">Kaydet</Submit></div>
              <p className="small muted wide">TL işlemde &quot;Tutar&quot;, dövizli işlemde döviz tutarı ve kur yazılır (TL karşılığı = döviz × kur). Belgeye bağlı tahsilatı (servis, satış, {FEATURES.kiralama ? "kiralama, " : ""}proje) kendi ekranından alın. Kaydettikten sonra satırdaki &quot;Makbuz&quot; ile makbuz yazdırılır.</p>
            </form>
          </Card>
          <Card title="Açılış bakiyesi / dekont">
            <form action={addCariMovement} className="form-grid">
              <input type="hidden" name="customerId" value={c.id} />
              <F label="İşlem">
                <select name="kind" defaultValue="ACILIS">
                  <option value="ACILIS">Açılış bakiyesi</option>
                  <option value="BORC_DEKONTU">Borç dekontu (cariyi borçlandır)</option>
                  <option value="ALACAK_DEKONTU">Alacak dekontu (cariyi alacaklandır)</option>
                </select>
              </F>
              <F label="Açılışta yön">
                <select name="side" defaultValue={c.isSupplier && !c.isCustomer ? "ALACAK" : "BORC"}>
                  <option value="BORC">Borç (cari bize borçlu)</option>
                  <option value="ALACAK">Alacak (biz cariye borçluyuz)</option>
                </select>
              </F>
              <F label="Para birimi"><select name="currency" defaultValue={c.currency}>{curOpts}</select></F>
              <F label="Tutar (₺)"><input name="amount" type="number" step="0.01" min="0" /></F>
              <F label="Döviz tutarı"><input name="fxAmount" type="number" step="0.01" min="0" placeholder="Dövizliyse" /></F>
              <F label="Kur"><input name="fxRate" type="number" step="0.0001" min="0" placeholder={rate ? String(rate) : "Boşsa güncel kur"} /></F>
              <F label="Tarih"><input name="date" type="date" defaultValue={today} /></F>
              <F label="Vade"><input name="dueDate" type="date" /></F>
              <F label="Belge no"><input name="docNo" placeholder="Boş bırakılırsa sayaçtan verilir" /></F>
              <F label="Açıklama (dekontta zorunlu)" wide><input name="note" /></F>
              <div className="wide"><Submit className="primary">Kaydet</Submit></div>
              <p className="small muted wide">Kasaya ya da bankaya hareket yazılmaz. &quot;Açılışta yön&quot; yalnız açılış bakiyesinde kullanılır. Başka bir cariye aktarım için <Link href="/finans/cari/virman">virman</Link> kullanın.</p>
            </form>
          </Card>
        </div>
      ) : null}

      {c.currency !== "TRY" ? (
        <Card title={`Dövizli cari · ${c.currency}`}>
          <div className="grid g4">
            <Stat color="blue" label={`${c.currency} bakiye`} value={`${(Math.round(s.fxBalance * 100) / 100).toLocaleString("tr-TR")} ${c.currency}`} />
            <Stat color="gray" label="Kayıtlı TL karşılığı" value={tl(s.fxTl)} />
            <Stat color="gray" label="Güncel kur" value={rate ? rate.toLocaleString("tr-TR", { maximumFractionDigits: 4 }) : "Kur yok"} />
            <Stat color={fxDiff > 0 ? "red" : "green"} label="Kur farkı" value={rate ? cariText(fxDiff) : "—"} />
          </div>
          {manage ? (
            <form action={addKurFarki} className="inline" style={{ marginTop: 10 }}>
              <input type="hidden" name="customerId" value={c.id} />
              <label className="f">Kur<input name="rate" type="number" step="0.0001" min="0" placeholder={rate ? String(rate) : ""} /></label>
              <Submit confirm="Kur farkı dekontu yazılsın mı?">Kur farkı dekontu yaz</Submit>
            </form>
          ) : null}
          <p className="small muted">Kur farkı = döviz bakiyesi × kur − kayıtlı TL karşılığı. Pozitifse cari borçlandırılır, negatifse alacaklandırılır.</p>
        </Card>
      ) : null}

      <div className="grid g2">
        <Card title="Ekstreyi paylaş">
          <p>Cariye salt-okunur ekstre bağlantısı gönderilir; bağlantı 14 gün geçerlidir ve giriş istemez.</p>
          <div className="actions">
            {phone ? <TrackedLink className="btn" href={`https://wa.me/${waPhone(phone)}?text=${encodeURIComponent(shareText)}`} action={markStatementShared} fields={{ customerId: c.id, via: "WHATSAPP" }}>WhatsApp ile gönder</TrackedLink> : <span className="small muted">Kartta telefon yok.</span>}
            {c.email ? <TrackedLink className="btn" href={`mailto:${c.email}?subject=${encodeURIComponent(`${co.name} cari hesap ekstresi`)}&body=${encodeURIComponent(shareText)}`} action={markStatementShared} fields={{ customerId: c.id, via: "EPOSTA" }}>E-postayla gönder</TrackedLink> : null}
            <a className="btn" href={shareUrl} target="_blank" rel="noreferrer">Bağlantıyı aç</a>
          </div>
          <p className="small muted">WhatsApp, telefondaki ya da bilgisayardaki WhatsApp&apos;ı hazır mesajla açar; gönderme düğmesine siz basarsınız.</p>
          <RevokeStatementLinks customerId={c.id} />
        </Card>

        <Card title="Mutabakat">
          <a id="mutabakat" />
          {manage ? (
            <form action={createReconciliation} className="inline">
              <input type="hidden" name="customerId" value={c.id} />
              <label className="f">Tarih itibarıyla<input type="date" name="asOf" defaultValue={today} /></label>
              <Submit className="primary">Mutabakat mektubu hazırla</Submit>
            </form>
          ) : null}
          {recs.length === 0 ? <p className="small muted">Bu cariye mutabakat gönderilmedi.</p> : (
            <Table head={["Tarih", "Bakiye", "Durum", ""]}>
              {recs.map((r) => {
                const link = `${base}/mutabakat/${r.token}`;
                const text = `Merhaba, ${co.name} olarak ${d(r.asOf)} tarihi itibarıyla cari hesap bakiyeniz ${cariText(Number(r.balance))}. Mutabakat için lütfen yanıtlayın: ${link}`;
                return (
                  <tr key={r.id}>
                    <td>{d(r.asOf)}</td>
                    <td className="r">{cariText(Number(r.balance))}</td>
                    <td><Badge kind={REC_STATUS[r.status]?.[1] ?? ""}>{REC_STATUS[r.status]?.[0] ?? r.status}</Badge>{r.answeredAt ? <div className="small muted">{dt(r.answeredAt)}{r.answerName ? ` · ${r.answerName}` : ""}{r.answerNote ? ` · ${r.answerNote}` : ""}</div> : null}</td>
                    <td className="nowrap">
                      <a className="btn sm" href={`/mutabakat-pdf/${r.id}`} target="_blank" rel="noreferrer">Mektup</a>
                      {manage && r.status === "HAZIR" ? <>
                        {phone ? <TrackedLink className="btn sm" href={`https://wa.me/${waPhone(phone)}?text=${encodeURIComponent(text)}`} action={markReconciliationShared} fields={{ id: r.id, via: "WHATSAPP" }}>WhatsApp</TrackedLink> : null}
                        {c.email ? <TrackedLink className="btn sm" href={`mailto:${c.email}?subject=${encodeURIComponent(`${co.name} cari hesap mutabakatı`)}&body=${encodeURIComponent(text)}`} action={markReconciliationShared} fields={{ id: r.id, via: "EPOSTA" }}>E-posta</TrackedLink> : null}
                        <form action={markReconciliationSent} style={{ display: "inline" }}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="channel" value="ELDEN" /><Submit className="sm">Elden verildi</Submit></form>
                      </> : null}
                      {manage && (r.status === "HAZIR" || r.status === "GONDERILDI") ? (
                        <details style={{ display: "inline-block" }}><summary className="btn sm">Yanıtı gir</summary>
                          <form action={answerReconciliationManual} className="inline" style={{ marginTop: 6 }}>
                            <input type="hidden" name="id" value={r.id} />
                            <select name="answer" defaultValue="ONAYLANDI"><option value="ONAYLANDI">Mutabık</option><option value="ITIRAZ">Mutabık değil</option></select>
                            <input name="answerName" placeholder="Yanıtlayan" />
                            <input name="answerNote" placeholder="Not / fark" />
                            <Submit className="sm">Kaydet</Submit>
                          </form>
                        </details>
                      ) : null}
                      {manage ? <form action={deleteReconciliation} style={{ display: "inline" }}><input type="hidden" name="id" value={r.id} /><Submit className="sm danger" confirm="Mutabakat silinsin mi? Gönderilen bağlantı çalışmaz.">Sil</Submit></form> : null}
                    </td>
                  </tr>
                );
              })}
            </Table>
          )}
          <p className="small muted">Cari, bağlantıdan &quot;Mutabıkız / Mutabık değiliz&quot; diye yanıt verir; yanıt burada ve Muhasebe &gt; Cari hesaplar &gt; Mutabakatlar&apos;da görünür.</p>
        </Card>
      </div>

      {manage ? (
        <form action={resyncCustomerCari} style={{ marginTop: 10 }}>
          <input type="hidden" name="customerId" value={c.id} />
          <Submit className="sm">Belgeden gelen satırları yeniden yaz</Submit>
        </form>
      ) : null}
    </>
  );
}
