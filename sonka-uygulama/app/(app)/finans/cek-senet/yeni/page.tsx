import Link from "next/link";
import { FEATURES } from "@/lib/features";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { isoDate, parseDate, tl } from "@/lib/format";
import { bookNo, DOC_TYPE, isCheck, isDocType, isOwn, type ChequeDocType } from "@/lib/cheque";
import { counterFor, previewDocNo } from "@/lib/doc-counter";
import { PageHead, Card } from "@/components/ui";
import { AddRowButton, Submit } from "@/components/client";
import { CustomerPick } from "@/components/customer-pick";
import { enterChequeBordro } from "@/app/actions/cheque";
import { CekSenetNav } from "../nav";
import { readNumText } from "@/lib/numparse";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

type SP = { tur?: string; yon?: string; customerId?: string; mq?: string; adet?: string; ilk?: string; artis?: string; tutar?: string; banka?: string; defter?: string; no?: string };
type Row = { serialNo: string; dueDate: string; amount: string };
const dec = (s?: string) => { const t = (s ?? "").trim(); if (!t) return null; const r = readNumText(t, "money"); return r.ok ? r.value : null; };

/** Toplu girişte ilk vadeye ay ekler; saat diliminden bağımsız, ay sonunu aşmaz (31 Ocak + 1 ay = 28 / 29 Şubat). */
function vadeAy(ilk: string, ay: number): string {
  const [y, m, d] = ilk.split("-").map(Number);
  const son = new Date(Date.UTC(y, m - 1 + ay + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + ay, Math.min(d, son))).toISOString().slice(0, 10);
}

/** [WOLVOX] Çek / senet giriş bordrosu (TK_CekSenBordroF), sade hali: "Çek / senet al" (müşteriden) ve "Çek / senet ver" (satıcıya).
 *  İçeride yalnız Çek / Senet seçilir; toplu giriş, açıklama, teminat, açılış ve ek sütunlar "Diğer seçenekler"de.
 *  Eski /finans/cek-senet/yeni?tur=... bağlantıları aynen çalışır. */
export default async function YeniBordro({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("ceksenet.manage");
  const sp = await searchParams;
  const tur: ChequeDocType = sp.tur && isDocType(sp.tur) ? sp.tur : sp.yon === "ver" ? "KENDI_CEKI" : "MUSTERI_CEKI";
  const own = isOwn(tur);
  const cek = isCheck(tur);
  const [cust, banks, books, counter] = await Promise.all([
    sp.customerId ? db.customer.findFirst({ where: { id: sp.customerId, deletedAt: null }, select: { id: true, name: true, isSupplier: true } }) : null,
    db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" } }, orderBy: [{ isDefault: "desc" }, { name: "asc" }], select: { id: true, name: true } }),
    tur === "KENDI_CEKI" && FEATURES.cekDefteri ? db.chequeBook.findMany({ where: { active: true }, orderBy: { createdAt: "asc" }, include: { bankAccount: { select: { name: true } } } }) : [],
    counterFor(db, "CEK_SENET_BORDRO"),
  ]);
  const book = books.find((b) => b.id === sp.defter) ?? null;
  // Toplu giriş: adet, ilk vade, vade artışı (ay), evrak başına tutar, ilk evrak no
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
        dueDate: vadeAy(sp.ilk!, i * artis),
        amount: tutar != null ? tutar.toFixed(2).replace(".", ",") : "",
      });
  }
  while (rows.length < (adet ? adet : 3)) rows.push({ serialNo: "", dueDate: "", amount: "" });
  const keep = { tur, banka: sp.banka, defter: sp.defter };
  const path = "/finans/cek-senet/yeni";
  const pair: [ChequeDocType, ChequeDocType] = own ? ["KENDI_CEKI", "KENDI_SENEDI"] : ["MUSTERI_CEKI", "MUSTERI_SENEDI"];
  const typeHref = (t: string) => `${path}?${new URLSearchParams(Object.entries({ tur: t, customerId: cust?.id }).filter(([, v]) => v) as [string, string][]).toString()}`;
  const today = isoDate(new Date());
  const title = own ? "Çek / senet ver" : "Çek / senet al";
  const noLabel = cek ? "Çek no" : "Senet no";
  return (
    <>
      <PageHead title={title} sub={`${own ? "Satıcıya verdiğiniz kendi çekiniz ya da senediniz. Satıcının alacağı düşer, vadesinde ödersiniz." : "Müşteriden aldığınız çek ya da senet. Müşterinin borcu düşer, evrak portföye girer."}${counter ? ` Bordro numarası kayıtta verilir (sıradaki ${previewDocNo(counter)}).` : ""}`} />
      <CekSenetNav u={u} active={own ? `${path}?yon=ver` : path} />
      <Card title={own ? "Kime veriyorsunuz?" : "Kimden aldınız?"}>
        <div className="tabs">{pair.map((k) => <Link key={k} href={typeHref(k)} className={k === tur ? "on" : ""}>{isCheck(k) ? "Çek" : "Senet"}</Link>)}</div>
        {cust ? (
          <p><b>{cust.name}</b> {own && !cust.isSupplier ? <span className="small muted">(cari kartında tedarikçi işaretli değil)</span> : null} · <Link href={`${path}?tur=${tur}`}>Başka cari seç</Link></p>
        ) : (
          <>
            <p className="small muted">{own ? "Evrakı verdiğiniz satıcıyı (tedarikçiyi) seçin." : "Evrakı aldığınız müşteriyi seçin."}</p>
            <CustomerPick path={path} q={sp.mq} keep={keep} />
          </>
        )}
      </Card>
      {cust ? (
        <Card title={`${DOC_TYPE[tur]} · ${cust.name}`}>
          <form id="toplu" action={path} />
          <KeepForm action={enterChequeBordro} className="cek-giris">
            <input type="hidden" name="docType" value={tur} />
            <input type="hidden" name="customerId" value={cust.id} />
            <input type="hidden" form="toplu" name="tur" value={tur} /><input type="hidden" form="toplu" name="customerId" value={cust.id} />
            {sp.banka ? <input type="hidden" form="toplu" name="banka" value={sp.banka} /> : null}
            {sp.defter ? <input type="hidden" form="toplu" name="defter" value={sp.defter} /> : null}
            <div className="form-grid">
              <label className="f">Tarih<input type="date" name="date" defaultValue={today} required /></label>
              {tur === "KENDI_CEKI" ? (
                <label className="f">Banka hesabımız<select name="bankAccountId" defaultValue={book?.bankAccountId ?? sp.banka ?? banks[0]?.id ?? ""} required>{banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
              ) : null}
            </div>
            <div className="tbl-wrap">
              <table>
                <thead><tr>
                  <th>{noLabel}</th><th>Vade</th><th>Tutar</th>
                  {tur === "MUSTERI_CEKI" ? <><th>Banka</th><th className="ek">Şube</th><th className="ek">Hesap no</th></> : null}
                  {!own ? <th className="ek">{cek ? "Keşideci" : "Borçlu"}</th> : null}
                  <th className="ek">Keşide yeri</th>{tur === "MUSTERI_SENEDI" ? <th className="ek">Kefil</th> : null}<th className="ek">Açıklama</th>
                </tr></thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={i}>
                      <td><input name="serialNo" defaultValue={r.serialNo} style={{ width: 120 }} placeholder={tur === "KENDI_CEKI" && FEATURES.cekDefteri ? "defterden" : cek ? "" : "boşsa portföy no"} /></td>
                      <td><input type="date" name="dueDate" defaultValue={r.dueDate} /></td>
                      <td><NumInput kind="money" name="amount" defaultValue={r.amount} style={{ width: 120 }} /></td>
                      {tur === "MUSTERI_CEKI" ? (
                        <>
                          <td><input name="drawerBank" style={{ width: 130 }} /></td>
                          <td className="ek"><input name="drawerBranch" style={{ width: 100 }} /></td>
                          <td className="ek"><input name="drawerAccount" style={{ width: 110 }} /></td>
                        </>
                      ) : null}
                      {!own ? <td className="ek"><input name="debtorName" style={{ width: 140 }} placeholder={cust.name} /></td> : null}
                      <td className="ek"><input name="placeOfIssue" style={{ width: 100 }} /></td>
                      {tur === "MUSTERI_SENEDI" ? <td className="ek"><input name="guarantor" style={{ width: 120 }} /></td> : null}
                      <td className="ek"><input name="rowNote" style={{ width: 160 }} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="actions">
              <AddRowButton>Satır ekle</AddRowButton>
              <Submit className="primary" confirm={`Evraklar kaydedilsin mi? ${own ? "Satıcının alacağı" : "Müşterinin borcu"} düşer.`}>Kaydet</Submit>
            </div>
            <p className="small muted">Boş satırlar atlanır. {tutar && adet ? `Toplam ${tl(tutar * adet)}.` : ""} Aynı türde, aynı bankada aynı numaralı evrak ikinci kez kaydedilmez.</p>
            <details className="diger" open={!!adet}>
              <summary>Diğer seçenekler</summary>
              <p className="small muted">Açıkken tabloda {tur === "MUSTERI_CEKI" ? "şube, hesap no, keşideci, " : !own ? "borçlu, " : ""}keşide yeri{tur === "MUSTERI_SENEDI" ? ", kefil" : ""} ve açıklama sütunları da görünür.</p>
              <div className="form-grid">
                {tur === "KENDI_CEKI" && FEATURES.cekDefteri ? (
                  <label className="f">Çek defteri<select name="chequeBookId" defaultValue={book?.id ?? ""}><option value="">Defter yok (numarayı yazın)</option>{books.map((b) => <option key={b.id} value={b.id}>{b.name} · {b.bankAccount.name} (sıradaki {bookNo(b) ?? "bitti"})</option>)}</select>
                    <span className="small muted">Numara boş bırakılan satıra defterin sıradaki yaprağı verilir.</span></label>
                ) : null}
                <label className="f wide">Bordro açıklaması<input name="note" maxLength={200} /></label>
                <label className="f wide"><span><input type="checkbox" name="collateral" /> Teminat evrakı (cari bakiyesine yazılmaz; tahsil ya da ödeme edildikçe borçtan düşer)</span></label>
                <label className="f wide"><span><input type="checkbox" name="opening" /> Açılış evrakı: önceki programdan devreden çek / senet (tutarı carinin açılış bakiyesinde olduğu için cariye tekrar yazılmaz)</span></label>
              </div>
              <h4 style={{ margin: "14px 0 6px" }}>Toplu giriş</h4>
              <p className="small muted">Aynı tutarda, ayda bir vadeli birden çok evrak için satırları hazırlar.</p>
              <div className="form-grid">
                <label className="f">Adet<input form="toplu" name="adet" type="number" min={1} max={60} defaultValue={sp.adet ?? ""} required /></label>
                <label className="f">İlk vade<input form="toplu" type="date" name="ilk" defaultValue={sp.ilk ?? ""} required /></label>
                <label className="f">Vade artışı (ay)<input form="toplu" name="artis" type="number" min={0} max={24} defaultValue={sp.artis ?? "1"} /></label>
                <label className="f">Evrak başına tutar<NumInput kind="money" form="toplu" name="tutar" defaultValue={sp.tutar ?? ""} /></label>
                {tur !== "KENDI_CEKI" ? <label className="f">İlk evrak no<input form="toplu" name="no" defaultValue={sp.no ?? ""} placeholder="ör. 0001234" /><span className="small muted">Sonraki satırlara birer artırılarak yazılır</span></label> : null}
                <div className="f wide"><button form="toplu">Satırları oluştur</button></div>
              </div>
            </details>
          </KeepForm>
        </Card>
      ) : null}
    </>
  );
}
