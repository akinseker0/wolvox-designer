import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, isoDate, n, parseDate, tl } from "@/lib/format";
import { payoutSources } from "@/lib/finance";
import { CARI_KIND, cariText } from "@/lib/cari-core";
import { PageHead, Card, Table, Empty, Stat, F } from "@/components/ui";
import { Submit } from "@/components/client";
import { addCariMovement, deleteCariMovement, resyncCustomerCari } from "@/app/actions/cari";

const DOC_HREF: Record<string, string> = { WorkOrder: "/is-emirleri/", Sale: "/satis/", RentalContract: "/kiralama/", Project: "/projeler/", Invoice: "/fatura/", Cheque: "/finans/cek-senet/" };

/** Cari ekstre (Wolvox: Cari hesap ekstresi). Devreden bakiye + dönem hareketleri + yürüyen bakiye. */
export default async function CariEkstre({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ bas?: string; bit?: string }> }) {
  const u = await requirePerm("cari.view");
  const { id } = await params;
  const sp = await searchParams;
  const c = await db.customer.findUnique({ where: { id }, select: { id: true, name: true, customerNo: true, isCustomer: true, isSupplier: true, deletedAt: true } });
  if (!c || c.deletedAt) notFound();
  const from = parseDate(sp.bas ?? "");
  const toRaw = parseDate(sp.bit ?? "");
  const to = toRaw ? new Date(+toRaw + 86400_000 - 1) : null;
  const now = new Date();
  const [prev, rows, all, sources] = await Promise.all([
    from ? db.accountMovement.aggregate({ where: { customerId: id, date: { lt: from } }, _sum: { debit: true, credit: true } }) : null,
    db.accountMovement.findMany({ where: { customerId: id, date: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } }, orderBy: [{ date: "asc" }, { createdAt: "asc" }], take: 2000 }),
    db.accountMovement.aggregate({ where: { customerId: id, date: { lte: now } }, _sum: { debit: true, credit: true } }),
    can(u, "cari.manage") ? payoutSources() : Promise.resolve([]),
  ]);
  const opening = prev ? n(prev._sum.debit) - n(prev._sum.credit) : 0;
  const totDebit = n(all._sum.debit), totCredit = n(all._sum.credit), balance = totDebit - totCredit;
  const future = rows.filter((r) => r.date > now).reduce((a, r) => a + n(r.debit) - n(r.credit), 0);
  let run = opening;
  const lines = rows.map((r) => { run += n(r.debit) - n(r.credit); return { r, run }; });
  const pDebit = rows.reduce((a, r) => a + n(r.debit), 0), pCredit = rows.reduce((a, r) => a + n(r.credit), 0);
  const manage = can(u, "cari.manage");
  const type = c.isSupplier ? (c.isCustomer ? "Müşteri ve tedarikçi" : "Tedarikçi") : "Müşteri";
  const today = isoDate(now);
  return (
    <>
      <PageHead title={`${c.name} · cari ekstre`} sub={`Cari No ${c.customerNo ?? "—"} · ${type} · (B) cari bize borçlu, (A) biz cariye borçluyuz`}>
        <Link className="btn" href={`/musteriler/${c.id}`}>Müşteri kartı</Link>
      </PageHead>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Stat color="red" label="Borç toplamı (bugüne kadar)" value={tl(totDebit)} />
        <Stat color="green" label="Alacak toplamı (bugüne kadar)" value={tl(totCredit)} />
        <Stat color="blue" label="Bakiye" value={cariText(balance)} />
        <Stat color="orange" label="İleri tarihli (vadesi gelmemiş)" value={cariText(future)} />
      </div>

      <Card title="Hareketler" right={
        <form className="inline" method="get">
          <label className="f">Başlangıç<input type="date" name="bas" defaultValue={sp.bas ?? ""} /></label>
          <label className="f">Bitiş<input type="date" name="bit" defaultValue={sp.bit ?? ""} /></label>
          <button className="btn sm" type="submit">Süz</button>
        </form>
      }>
        {rows.length === 0 && !opening ? <Empty>Bu carinin hareketi yok.</Empty> : (
          <Table head={["Tarih", "Vade", "Tür", "Belge", "Açıklama", <span key="b" className="r">Borç</span>, <span key="a" className="r">Alacak</span>, <span key="k" className="r">Bakiye</span>, ""]}>
            {from ? <tr><td>{d(from)}</td><td /><td>Devreden</td><td /><td className="muted">Başlangıç tarihinden önceki hareketler</td><td /><td /><td className="r">{cariText(opening)}</td><td /></tr> : null}
            {lines.map(({ r, run: b }) => (
              <tr key={r.id} className={r.date > now ? "muted" : ""}>
                <td>{d(r.date)}</td>
                <td>{r.dueDate ? d(r.dueDate) : "—"}</td>
                <td>{CARI_KIND[r.kind] ?? r.kind}</td>
                <td>{r.refType && r.refId && DOC_HREF[r.refType] ? <Link href={(/^(ALIS_|MASRAF_)/.test(r.kind) ? "/fatura/alis/" : DOC_HREF[r.refType]) + r.refId}>{r.docNo ?? "Belge"}</Link> : (r.docNo ?? "—")}</td>
                <td>{r.note ?? ""}</td>
                <td className="r">{n(r.debit) ? tl(r.debit) : ""}</td>
                <td className="r">{n(r.credit) ? tl(r.credit) : ""}</td>
                <td className="r">{cariText(b)}</td>
                <td>{manage && !r.auto ? <form action={deleteCariMovement}><input type="hidden" name="id" value={r.id} /><Submit className="sm danger" confirm={r.cashMovementId ? "Hareket geri alınsın mı? Kasaya / bankaya ters kayıt yazılır." : "Hareket silinsin mi?"}>Geri al</Submit></form> : null}</td>
              </tr>
            ))}
            <tr><td colSpan={5}><b>Dönem toplamı</b></td><td className="r"><b>{tl(pDebit)}</b></td><td className="r"><b>{tl(pCredit)}</b></td><td className="r"><b>{cariText(run)}</b></td><td /></tr>
          </Table>
        )}
        <p className="small muted">İş emri, satış, fatura, kiralama ve proje satırları belgeden gelir; belge değişince kendiliğinden güncellenir. Elle girilen satırlar &quot;Geri al&quot; ile kaldırılır.</p>
      </Card>

      {manage ? (
        <div className="grid g2">
          <Card title="Tahsilat / ödeme">
            <form action={addCariMovement} className="form-grid">
              <input type="hidden" name="customerId" value={c.id} />
              <F label="İşlem">
                <select name="kind" defaultValue={c.isSupplier && !c.isCustomer ? "CARI_ODEME" : "CARI_TAHSILAT"}>
                  <option value="CARI_TAHSILAT">Tahsilat (cariden para alındı)</option>
                  <option value="CARI_ODEME">Ödeme (cariye para verildi)</option>
                </select>
              </F>
              <F label="Tutar (₺)"><input name="amount" type="number" step="0.01" min="0.01" required /></F>
              <F label="Kasa / banka"><select name="source" required defaultValue={sources[0]?.id ?? ""}>{sources.map((s) => <option key={s.id} value={s.id}>{s.label} ({tl(s.balance)})</option>)}</select></F>
              <F label="Tarih"><input name="date" type="date" defaultValue={today} /></F>
              <F label="Belge no"><input name="docNo" placeholder="Boş bırakılırsa sayaçtan verilir" /></F>
              <F label="Açıklama"><input name="note" /></F>
              <div className="wide"><Submit className="primary">Kaydet</Submit></div>
              <p className="small muted wide">Belgeye bağlı tahsilatı (iş emri, satış, kiralama, proje) kendi ekranından alın; burası belgeye bağlı olmayan tahsilat ve tedarikçi ödemesi içindir.</p>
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
              <F label="Tutar (₺)"><input name="amount" type="number" step="0.01" min="0.01" required /></F>
              <F label="Tarih"><input name="date" type="date" defaultValue={today} /></F>
              <F label="Vade"><input name="dueDate" type="date" /></F>
              <F label="Belge no"><input name="docNo" placeholder="Boş bırakılırsa sayaçtan verilir" /></F>
              <F label="Açıklama (dekontta zorunlu)" wide><input name="note" /></F>
              <div className="wide"><Submit className="primary">Kaydet</Submit></div>
              <p className="small muted wide">Kasaya ya da bankaya hareket yazılmaz. &quot;Açılışta yön&quot; yalnız açılış bakiyesinde kullanılır.</p>
            </form>
          </Card>
        </div>
      ) : null}
      {manage ? (
        <form action={resyncCustomerCari} style={{ marginTop: 10 }}>
          <input type="hidden" name="customerId" value={c.id} />
          <Submit className="sm">Belgeden gelen satırları yeniden yaz</Submit>
        </form>
      ) : null}
    </>
  );
}
