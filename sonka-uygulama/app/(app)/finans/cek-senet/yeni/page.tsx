import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { addMonths, isoDate, parseDate, tl } from "@/lib/format";
import { bookNo, DOC_TYPE, isCheck, isDocType, isOwn, type ChequeDocType } from "@/lib/cheque";
import { counterFor, previewDocNo } from "@/lib/doc-counter";
import { PageHead, Card } from "@/components/ui";
import { AddRowButton, Submit } from "@/components/client";
import { CustomerPick } from "@/components/customer-pick";
import { enterChequeBordro } from "@/app/actions/cheque";
import { CekSenetNav } from "../nav";

type SP = { tur?: string; customerId?: string; mq?: string; adet?: string; ilk?: string; artis?: string; tutar?: string; banka?: string; defter?: string; no?: string };
type Row = { serialNo: string; dueDate: string; amount: string };
const dec = (s?: string) => { const t = (s ?? "").trim(); if (!t) return null; const v = Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t); return Number.isFinite(v) ? v : null; };

/** [WOLVOX] Çek / senet giriş bordrosu (TK_CekSenBordroF): tek cariye bir ya da birden çok evrak; "Toplu Giriş" ile vade ve tutar dağıtılır. */
export default async function YeniBordro({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("ceksenet.manage");
  const sp = await searchParams;
  const tur: ChequeDocType = sp.tur && isDocType(sp.tur) ? sp.tur : "MUSTERI_CEKI";
  const own = isOwn(tur);
  const [cust, banks, books, counter] = await Promise.all([
    sp.customerId ? db.customer.findFirst({ where: { id: sp.customerId, deletedAt: null }, select: { id: true, name: true, isSupplier: true } }) : null,
    db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" } }, orderBy: [{ isDefault: "desc" }, { name: "asc" }], select: { id: true, name: true } }),
    tur === "KENDI_CEKI" ? db.chequeBook.findMany({ where: { active: true }, orderBy: { createdAt: "asc" }, include: { bankAccount: { select: { name: true } } } }) : [],
    counterFor(db, "CEK_SENET_BORDRO"),
  ]);
  const book = books.find((b) => b.id === sp.defter) ?? null;
  // Toplu giriş: adet, ilk vade, vade artışı (ay), evrak başına tutar; çek defterinden sıradaki numaralar
  const adet = Math.min(60, Math.max(0, Number(sp.adet) || 0));
  const ilk = parseDate(sp.ilk ?? "");
  const artis = Math.max(0, Number(sp.artis) || 1);
  const tutar = dec(sp.tutar);
  const rows: Row[] = [];
  if (adet && ilk) {
    const startNo = Number((sp.no ?? "").replace(/\D/g, "")) || null;
    const prefix = (sp.no ?? "").replace(/\d+$/, "");
    const width = (sp.no ?? "").match(/\d+$/)?.[0].length ?? 0;
    for (let i = 0; i < adet; i++)
      rows.push({
        serialNo: startNo != null ? `${prefix}${String(startNo + i).padStart(width, "0")}` : "",
        dueDate: isoDate(addMonths(ilk, i * artis)),
        amount: tutar != null ? tutar.toFixed(2).replace(".", ",") : "",
      });
  }
  while (rows.length < (adet ? adet : 5)) rows.push({ serialNo: "", dueDate: "", amount: "" });
  const keep = { tur, banka: sp.banka, defter: sp.defter };
  const path = "/finans/cek-senet/yeni";
  const typeHref = (t: string) => `${path}?${new URLSearchParams(Object.entries({ tur: t, customerId: cust?.id }).filter(([, v]) => v) as [string, string][]).toString()}`;
  const today = isoDate(new Date());
  return (
    <>
      <PageHead title="Yeni giriş bordrosu" sub={`Müşteriden alınan evrak portföye girer ve müşterinin carisine alacak yazılır; satıcıya verdiğimiz kendi evrakımız "ödenmedi" olarak girer ve satıcının carisine borç yazılır.${counter ? ` Bordro numarası kayıtta verilir (sıradaki ${previewDocNo(counter)}).` : ""}`} />
      <CekSenetNav u={u} active="/finans/cek-senet/yeni" />
      <Card title="1. Evrak türü ve cari">
        <div className="tabs">{Object.entries(DOC_TYPE).map(([k, v]) => <Link key={k} href={typeHref(k)} className={k === tur ? "on" : ""}>{v}</Link>)}</div>
        {cust ? (
          <p><b>{cust.name}</b> {own && !cust.isSupplier ? <span className="small muted">(cari kartında tedarikçi işaretli değil)</span> : null} · <Link href={`${path}?tur=${tur}`}>Başka cari seç</Link></p>
        ) : (
          <>
            <p className="small muted">{own ? "Evrakı verdiğimiz satıcıyı (tedarikçiyi) seçin." : "Evrakı aldığımız müşteriyi seçin."}</p>
            <CustomerPick path={path} q={sp.mq} keep={keep} />
          </>
        )}
      </Card>
      {cust ? (
        <>
          <Card title="2. Toplu giriş (isteğe bağlı)">
            <form action={path} className="form-grid">
              <input type="hidden" name="tur" value={tur} /><input type="hidden" name="customerId" value={cust.id} />
              {sp.banka ? <input type="hidden" name="banka" value={sp.banka} /> : null}
              {tur === "KENDI_CEKI" ? (
                <label className="f">Çek defteri<select name="defter" defaultValue={sp.defter ?? ""}><option value="">Defter yok</option>{books.map((b) => <option key={b.id} value={b.id}>{b.name} · {b.bankAccount.name} (sıradaki {bookNo(b) ?? "bitti"})</option>)}</select></label>
              ) : null}
              <label className="f">Adet<input name="adet" type="number" min={1} max={60} defaultValue={sp.adet ?? ""} required /></label>
              <label className="f">İlk vade<input type="date" name="ilk" defaultValue={sp.ilk ?? ""} required /></label>
              <label className="f">Vade artışı (ay)<input name="artis" type="number" min={0} max={24} defaultValue={sp.artis ?? "1"} /></label>
              <label className="f">Evrak başına tutar<input name="tutar" inputMode="decimal" defaultValue={sp.tutar ?? ""} /></label>
              {tur !== "KENDI_CEKI" ? <label className="f">İlk evrak no<input name="no" defaultValue={sp.no ?? ""} placeholder="ör. 0001234" /><span className="small muted">Sonraki satırlara birer artırılarak yazılır</span></label> : null}
              <div className="f wide"><button>Satırları oluştur</button></div>
            </form>
          </Card>
          <Card title={`3. Evraklar: ${DOC_TYPE[tur]} · ${cust.name}`}>
            <form action={enterChequeBordro}>
              <input type="hidden" name="docType" value={tur} />
              <input type="hidden" name="customerId" value={cust.id} />
              <div className="form-grid">
                <label className="f">Bordro tarihi<input type="date" name="date" defaultValue={today} required /></label>
                {tur === "KENDI_CEKI" ? (
                  <>
                    <label className="f">Banka hesabımız<select name="bankAccountId" defaultValue={book?.bankAccountId ?? sp.banka ?? banks[0]?.id ?? ""} required>{banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
                    <label className="f">Çek defteri<select name="chequeBookId" defaultValue={book?.id ?? ""}><option value="">Defter yok (numarayı yazın)</option>{books.map((b) => <option key={b.id} value={b.id}>{b.name} · {b.bankAccount.name} (sıradaki {bookNo(b) ?? "bitti"})</option>)}</select>
                      <span className="small muted">Numara boş bırakılan satıra defterin sıradaki yaprağı verilir.</span></label>
                  </>
                ) : null}
                <label className="f wide">Bordro açıklaması<input name="note" maxLength={200} /></label>
                <label className="f wide"><span><input type="checkbox" name="collateral" /> Teminat evrakı (cari bakiyesine yazılmaz; tahsil ya da ödeme edildikçe borçtan düşer)</span></label>
                <label className="f wide"><span><input type="checkbox" name="opening" /> Açılış evrakı: önceki programdan devreden çek / senet (tutarı carinin açılış bakiyesinde olduğu için cariye tekrar yazılmaz)</span></label>
              </div>
              <div className="tbl-wrap">
                <table>
                  <thead><tr>
                    <th>{isCheck(tur) ? "Çek no" : "Senet no"}</th><th>Vade</th><th>Tutar</th>
                    {tur === "MUSTERI_CEKI" ? <><th>Banka</th><th>Şube</th><th>Hesap no</th></> : null}{!own ? <th>{isCheck(tur) ? "Keşideci" : "Borçlu"}</th> : null}
                    <th>Keşide yeri</th>{tur === "MUSTERI_SENEDI" ? <th>Kefil</th> : null}<th>Açıklama</th>
                  </tr></thead>
                  <tbody>
                    {rows.map((r, i) => (
                      <tr key={i}>
                        <td><input name="serialNo" defaultValue={r.serialNo} style={{ width: 110 }} placeholder={own && tur === "KENDI_CEKI" ? "defterden" : isCheck(tur) ? "" : "boşsa portföy no"} /></td>
                        <td><input type="date" name="dueDate" defaultValue={r.dueDate} /></td>
                        <td><input name="amount" inputMode="decimal" defaultValue={r.amount} style={{ width: 110 }} /></td>
                        {tur === "MUSTERI_CEKI" ? (
                          <>
                            <td><input name="drawerBank" style={{ width: 120 }} /></td>
                            <td><input name="drawerBranch" style={{ width: 100 }} /></td>
                            <td><input name="drawerAccount" style={{ width: 110 }} /></td>
                          </>
                        ) : null}
                        {!own ? <td><input name="debtorName" style={{ width: 140 }} placeholder={cust.name} /></td> : null}
                        <td><input name="placeOfIssue" style={{ width: 100 }} /></td>
                        {tur === "MUSTERI_SENEDI" ? <td><input name="guarantor" style={{ width: 120 }} /></td> : null}
                        <td><input name="rowNote" style={{ width: 160 }} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="actions">
                <AddRowButton>Satır ekle</AddRowButton>
                <Submit confirm="Bordro işlensin mi? Evraklar kaydedilir ve cariye yazılır.">Bordroyu işle</Submit>
              </div>
              <p className="small muted">Boş satırlar atlanır. {tutar && adet ? `Toplam ${tl(tutar * adet)}.` : ""} Aynı türde, aynı bankada aynı numaralı evrak ikinci kez kaydedilmez.</p>
            </form>
          </Card>
        </>
      ) : null}
    </>
  );
}
