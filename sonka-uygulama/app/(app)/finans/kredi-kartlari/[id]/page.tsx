import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, isoDate, n, tl } from "@/lib/format";
import { finTabs, monthLabel, payoutSources } from "@/lib/finance";
import { addMonth, CARD_TX_KIND, cardSummaries, dueOfMonth, statementDate } from "@/lib/cards";
import { INSTALLMENTS } from "@/lib/bank-labels";
import { PageHead, Card, SubTabs, Table, Empty, F, Badge } from "@/components/ui";
import { Submit } from "@/components/client";
import { addCardTransaction, deleteCardTransaction, importCardStatement, linkCardInvoice, payCard } from "@/app/actions/cards";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

type SP = Record<string, string | undefined>;

/** Kredi kartı detayı: dönem ekstresi, harcama / iade / faiz, borç ödemesi, ekstre aktarımı. */
export default async function KrediKarti({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SP> }) {
  const u = await requirePerm("finance.allCash");
  const { id } = await params;
  const sp = await searchParams;
  const card = await db.bankAccount.findUnique({ where: { id } });
  if (!card || card.kind !== "KREDI_KARTI") notFound();
  const [s] = await cardSummaries({ id });
  const ay = /^\d{4}-\d{2}$/.test(sp.ay ?? "") ? sp.ay! : s.lastMonth;
  const [rows, sources, centers, projects, holder] = await Promise.all([
    db.cardTransaction.findMany({ where: { bankAccountId: id, statementMonth: ay }, orderBy: [{ date: "asc" }, { createdAt: "asc" }] }),
    payoutSources(),
    db.costCenter.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    db.project.findMany({ orderBy: { startDate: "desc" }, take: 300, select: { id: true, name: true } }),
    card.cardHolderUserId ? db.user.findUnique({ where: { id: card.cardHolderUserId }, select: { name: true } }) : null,
  ]);
  const invIds = [...new Set(rows.map((r) => r.invoiceId).filter((x): x is string => !!x))];
  const invs = new Map((invIds.length ? await db.invoice.findMany({ where: { id: { in: invIds } }, select: { id: true, docNo: true, supplierInvoiceNo: true, status: true } }) : []).map((i) => [i.id, i]));
  const total = rows.reduce((t, r) => t + n(r.amount), 0);
  const back = `/finans/kredi-kartlari/${id}?ay=${ay}`;
  const closed = statementDate(card, ay).getTime() < Date.now();
  const sel = (name: string, label: string, list: { id: string; name: string }[]) => (
    <F label={label}><select name={name} defaultValue=""><option value="">—</option>{list.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></F>
  );
  return (
    <>
      <PageHead title={card.name} sub={[card.bankName, card.last4 ? `•••• ${card.last4}` : null, holder?.name ? `Kullanan: ${holder.name}` : null, `Kesim günü ${card.statementDay ?? "—"}, son ödeme günü ${card.dueDay ?? "—"}`].filter(Boolean).join(" · ")}>
        <a className="btn" href={`/finans/kredi-kartlari/${id}/disa-aktar?ay=${ay}`}>Excel&apos;e aktar</a>
        <a className="btn" href={`/finans/kredi-kartlari/${id}/disa-aktar?ay=${ay}&bicim=pdf`} target="_blank">PDF</a>
        <Link className="btn" href={`/finans/bankalar/${id}`}>Kart ayarları</Link>
      </PageHead>
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/kredi-kartlari" />
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <div className="stat"><div className="v">{tl(s.debt)}</div><div className="l">Toplam borç{s.limit ? ` · limit ${tl(s.limit)}` : ""}</div></div>
        <div className="stat"><div className="v">{s.available != null ? tl(s.available) : "—"}</div><div className="l">Kullanılabilir limit</div></div>
        <div className="stat"><div className={`v ${s.overdue ? "neg" : ""}`}>{tl(s.lastLeft)}</div><div className="l">{monthLabel(s.lastMonth)} ekstresinden ödenecek · son ödeme {d(s.lastDue)}{s.overdue ? " (gecikti)" : ""}</div></div>
      </div>
      <Card title={`${monthLabel(ay)} ekstresi`} right={<span className="pills"><Link href={`/finans/kredi-kartlari/${id}?ay=${addMonth(ay, -1)}`}>‹ Önceki</Link><Link href={`/finans/kredi-kartlari/${id}`}>Son ekstre</Link><Link href={`/finans/kredi-kartlari/${id}?ay=${addMonth(ay, 1)}`}>Sonraki ›</Link></span>}>
        <p className="small muted">Kesim {d(statementDate(card, ay))}{closed ? "" : " (henüz kesilmedi)"} · son ödeme {d(dueOfMonth(card, ay))}</p>
        {rows.length === 0 ? <Empty>Bu ekstrede hareket yok.</Empty> : (
          <Table head={["Tarih", "İşlem", "İşyeri / açıklama", "Kategori", "Taksit", <span key="t" className="r">Tutar</span>, "Fatura", ""]} foot={`Dönem toplamı ${tl(total)} (borç +, ödeme ve iade −)`}>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{d(r.date)}</td>
                <td>{r.kind === "ODEME" ? <Badge kind="ok">{CARD_TX_KIND[r.kind]}</Badge> : CARD_TX_KIND[r.kind] ?? r.kind}</td>
                <td>{r.merchant ?? r.note ?? "—"}{r.ledgerItemId ? <span className="small muted"> · gidere işlendi</span> : null}</td>
                <td>{r.category ?? "—"}</td>
                <td>{r.installmentCount > 1 ? `${r.installmentNo} / ${r.installmentCount}` : "—"}</td>
                <td className={`r ${n(r.amount) < 0 ? "pos" : ""}`}>{tl(r.amount)}</td>
                <td>
                  {r.kind === "HARCAMA" || r.kind === "IADE" ? (() => {
                    const inv = r.invoiceId ? invs.get(r.invoiceId) : undefined;
                    return (
                      <KeepForm action={linkCardInvoice} className="inline">
                        <input type="hidden" name="id" value={r.id} /><input type="hidden" name="back" value={back} />
                        {inv ? (
                          <><Link href={`/fatura/alis/${inv.id}`}>{inv.docNo ?? inv.supplierInvoiceNo ?? "Fatura"}</Link>{inv.status === "CANCELLED" ? <span className="small neg"> (iptal)</span> : null} <input type="hidden" name="ref" value="" /><Submit className="sm">Kaldır</Submit></>
                        ) : (
                          <><input name="ref" placeholder="Fatura no" style={{ width: 110 }} /> <Submit className="sm">Bağla</Submit></>
                        )}
                      </KeepForm>
                    );
                  })() : "—"}
                </td>
                <td>
                  <KeepForm action={deleteCardTransaction} className="inline"><input type="hidden" name="id" value={r.id} /><input type="hidden" name="back" value={back} />
                    <Submit className="sm danger" confirm={r.kind === "ODEME" ? "Ödeme geri alınsın mı? Tutar kasaya / bankaya geri yazılır." : r.installmentCount > 1 ? `Bu harcamanın ${r.installmentCount} taksidi${r.ledgerItemId ? " ve gider kaydı" : ""} silinsin mi?` : `Hareket silinsin mi?${r.ledgerItemId ? " Bağlı gider kaydı da silinir." : ""}`}>Geri al</Submit>
                  </KeepForm>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      {card.closedAt ? <Card><p className="small">Bu kart kapatılmış; yalnız borç ödemesi girilebilir.</p></Card> : (
        <details className="card" open={!rows.length}>
          <summary><b>Harcama, iade ya da faiz / masraf gir</b></summary>
          <KeepForm action={addCardTransaction} className="form-grid" style={{ marginTop: 10 }}>
            <input type="hidden" name="cardId" value={id} /><input type="hidden" name="back" value={back} />
            <F label="İşlem *"><select name="kind" defaultValue="HARCAMA"><option value="HARCAMA">Harcama</option><option value="IADE">İade</option><option value="FAIZ_MASRAF">Faiz / masraf</option></select></F>
            <F label="Tutar *"><NumInput kind="money" name="amount" min="0.01" required /></F>
            <F label="Tarih *"><input name="date" type="date" required defaultValue={isoDate(new Date())} /></F>
            <F label="Taksit (yalnız harcama)"><select name="installments" defaultValue="1">{INSTALLMENTS.map((k) => <option key={k} value={k}>{k === 1 ? "Peşin" : `${k} taksit`}</option>)}</select></F>
            <F label="İşyeri"><input name="merchant" placeholder="Ör. akaryakıt istasyonu" /></F>
            <F label="Kategori"><input name="category" placeholder="Ör. Yakıt, Yemek, Malzeme" /></F>
            {sel("costCenterId", "Masraf merkezi", centers)}
            {sel("projectId", "Proje", projects)}
            <F label="Not" wide><input name="note" /></F>
            <label className="wide"><input type="checkbox" name="asExpense" defaultChecked /> Harcamayı gelir-gider listesine ödenmiş gider olarak da işle</label>
            <div className="wide"><Submit className="primary">Kart hareketini kaydet</Submit></div>
            <p className="small muted wide">Taksitli harcama eşit bölünür, her taksit sıradaki ayın ekstresine düşer; kuruş farkı son taksitte.</p>
          </KeepForm>
        </details>
      )}
      <details className="card">
        <summary><b>Borç öde</b></summary>
        <KeepForm action={payCard} className="form-grid" style={{ marginTop: 10 }}>
          <input type="hidden" name="cardId" value={id} /><input type="hidden" name="back" value={back} />
          <F label="Tutar *"><NumInput kind="money" name="amount" min="0.01" required defaultValue={s.lastLeft > 0 ? s.lastLeft.toFixed(2) : ""} /></F>
          <F label="Ödeme tarihi *"><input name="date" type="date" required defaultValue={isoDate(new Date())} /></F>
          <F label="Nereden ödendi *"><select name="source" required defaultValue=""><option value="" disabled>Seçin</option>{sources.map((x) => <option key={x.id} value={x.id}>{x.label} ({tl(x.balance)})</option>)}</select></F>
          <F label="Not"><input name="note" /></F>
          <div className="wide"><Submit className="primary">Ödemeyi kaydet</Submit></div>
        </KeepForm>
      </details>
      <details className="card">
        <summary><b>Ekstre aktar (CSV / Excel'den kopyala)</b></summary>
        <KeepForm action={importCardStatement} className="form-grid" style={{ marginTop: 10 }}>
          <input type="hidden" name="cardId" value={id} /><input type="hidden" name="back" value={back} />
          <F label="CSV dosyası"><input type="file" name="file" accept=".csv,.txt" /></F>
          <F label="ya da satırları yapıştırın" wide><textarea name="rows" rows={5} placeholder={"tarih; açıklama; tutar\n03.12.2026; Akaryakıt; 1.250,00\n05.12.2026; İade; -200,00"} /></F>
          <div className="wide"><Submit className="primary">Aktar</Submit></div>
          <p className="small muted wide">Pozitif tutar harcama, negatif tutar iade olarak yazılır. Bankanın kartla doğrudan bağlantısı yoktur; aynı satır ikinci kez yazılmaz. Borç ödemesi satırları atlanır, ödemeyi para çıkışıyla birlikte “Borç öde” formundan girin.</p>
        </KeepForm>
      </details>
    </>
  );
}
