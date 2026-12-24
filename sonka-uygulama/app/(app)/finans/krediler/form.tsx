"use client";
// [MÜŞTERİ 2026-12-24] Wolvox "kredi kullanımı" gibi: oranla (aylık faiz, BSMV, KKDF) eşit taksit ya da bankanın Excel planı;
// kaydetmeden önce ödeme planı ön izlemesi, plan elle değiştirilebilir.
import { useMemo, useState } from "react";
import { closeLoanEarly, createLoan } from "@/app/actions/bank";
import { Submit } from "@/components/client";
import { d, isoDate, tl } from "@/lib/format";
import { readTableFile } from "@/lib/sheetRead";
import { earlyClose, leftAfter, parseBankPlan, ratePlan, type PlanRow } from "@/lib/loan-plan";

type Row = { due: string; principal: number; interest: number; tax: number };
const r2 = (x: number) => Math.round(x * 100) / 100;
const val = (s: string) => { const v = Number(String(s).replace(",", ".")); return Number.isFinite(v) ? v : 0; };
const toRow = (p: PlanRow): Row => ({ due: isoDate(p.dueDate), principal: p.principal, interest: p.interest, tax: p.tax });

export function LoanForm({ banks }: { banks: { id: string; name: string }[] }) {
  const [mode, setMode] = useState<"oran" | "excel">("oran");
  const [principal, setPrincipal] = useState("");
  const [rate, setRate] = useState(""), [bsmv, setBsmv] = useState(""), [kkdf, setKkdf] = useState("");
  const [count, setCount] = useState("12"), [months, setMonths] = useState("1"), [first, setFirst] = useState("");
  const [excel, setExcel] = useState<Row[] | null>(null), [excelErr, setExcelErr] = useState("");
  const [edited, setEdited] = useState<Row[] | null>(null);

  // oranla hesaplanan plan (alanlar değişince yeniden; elle değiştirilen plan alanlar değişince bırakılır)
  const calc = useMemo<Row[]>(() => {
    const p = val(principal), c = Math.round(val(count)), m = Math.max(1, Math.round(val(months) || 1));
    if (mode !== "oran" || !(p > 0) || !(c >= 1 && c <= 360) || !first) return [];
    return ratePlan({ principal: p, count: c, monthlyRate: val(rate), bsmv: val(bsmv), kkdf: val(kkdf), first: new Date(`${first}T12:00:00+03:00`), months: m }).map(toRow);
  }, [mode, principal, rate, bsmv, kkdf, count, months, first]);
  const base = mode === "excel" ? excel ?? [] : calc;
  const rows = edited ?? base;
  const change = <T,>(set: (v: T) => void) => (v: T) => { setEdited(null); set(v); };

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    setExcel(null); setExcelErr(""); setEdited(null);
    if (!f) return;
    try {
      const res = parseBankPlan(await readTableFile(f));
      if (res.error) { setExcelErr(res.error); return; }
      const list = res.rows.map(toRow);
      setExcel(list);
      if (!val(principal)) setPrincipal(String(r2(list.reduce((s, x) => s + x.principal, 0))));
    } catch (err) { setExcelErr(err instanceof Error ? err.message : "Dosya okunamadı"); }
  }
  const edit = (i: number, k: keyof Row, v: string) => setEdited(rows.map((x, j) => (j === i ? { ...x, [k]: k === "due" ? v : val(v) } : x)));

  const sum = (k: "principal" | "interest" | "tax") => r2(rows.reduce((s, x) => s + x[k], 0));
  const left = leftAfter(rows, val(principal));
  const diff = rows.length ? r2(sum("principal") - val(principal)) : 0;
  const custom = mode === "excel" || !!edited;

  return (
    <form action={createLoan} className="form-grid loan-form" style={{ marginTop: 10 }}>
      <label className="f">Kredi adı *<input name="name" required placeholder="Ör. İşletme kredisi" /></label>
      <label className="f">Kredi no<input name="loanNo" /></label>
      <label className="f">Paranın gireceği hesap *<select name="bankAccountId" required defaultValue=""><option value="" disabled>Seçin</option>{banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
      <label className="f">Kullanım tarihi *<input name="startDate" type="date" required defaultValue={isoDate(new Date())} /></label>
      <label className="f">Anapara (₺) *<input name="principal" type="number" step="0.01" min="0.01" required value={principal} onChange={(e) => change(setPrincipal)(e.target.value)} /></label>
      <label className="f">Dosya masrafı (₺)<input name="fee" type="number" step="0.01" min="0" /></label>
      <div className="wide"><span className="pills">
        <button type="button" className={mode === "oran" ? "on" : ""} onClick={() => { setMode("oran"); setEdited(null); }}>Oranla hesapla</button>
        <button type="button" className={mode === "excel" ? "on" : ""} onClick={() => { setMode("excel"); setEdited(null); }}>Bankanın planını Excel'den al</button>
      </span></div>
      {mode === "oran" ? (
        <>
          <label className="f">Aylık faiz oranı (%)<input name="monthlyRate" type="number" step="0.0001" min="0" max="99" value={rate} onChange={(e) => change(setRate)(e.target.value)} placeholder="Ör. 3,25" /></label>
          <label className="f">BSMV (faizin %)<input name="bsmv" type="number" step="0.01" min="0" max="99" value={bsmv} onChange={(e) => change(setBsmv)(e.target.value)} /></label>
          <label className="f">KKDF (faizin %)<input name="kkdf" type="number" step="0.01" min="0" max="99" value={kkdf} onChange={(e) => change(setKkdf)(e.target.value)} /></label>
          <label className="f">Taksit sayısı *<input name="count" type="number" min="1" max="360" required value={count} onChange={(e) => change(setCount)(e.target.value)} /></label>
          <label className="f">Taksit aralığı (ay)<input name="months" type="number" min="1" max="12" value={months} onChange={(e) => change(setMonths)(e.target.value)} /></label>
          <label className="f">İlk taksit tarihi *<input name="firstDue" type="date" required value={first} onChange={(e) => change(setFirst)(e.target.value)} /></label>
        </>
      ) : (
        <label className="f wide">Bankanın ödeme planı (.xlsx ya da .csv)<input type="file" accept=".xlsx,.csv,.txt" onChange={onFile} />
          <span className="small muted">Sütun başlıklarından vade, anapara, faiz, BSMV / KKDF ve taksit tutarı okunur.</span>
          {excelErr ? <span className="small neg">{excelErr}</span> : null}
        </label>
      )}
      <label className="f wide">Not<input name="note" /></label>
      {custom ? <><input type="hidden" name="planMode" value="banka" /><input type="hidden" name="planRows" value={JSON.stringify(rows)} /></> : null}
      {rows.length ? (
        <div className="wide">
          <b>Ödeme planı ön izlemesi</b> <span className="small muted">{edited ? "Elle değiştirildi. " : ""}Hücreler değiştirilebilir.{edited ? " " : ""}</span>
          {edited ? <button type="button" className="btn sm" onClick={() => setEdited(null)}>Değişiklikleri geri al</button> : null}
          <div className="tbl-wrap" style={{ marginTop: 6 }}>
            <table className="loan-plan">
              <thead><tr><th>No</th><th>Vade</th><th className="r">Taksit</th><th className="r">Anapara</th><th className="r">Faiz</th><th className="r">BSMV + KKDF</th><th className="r">Kalan anapara</th></tr></thead>
              <tbody>
                {rows.map((x, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td><input type="date" value={x.due} onChange={(e) => edit(i, "due", e.target.value)} aria-label={`${i + 1}. taksit vadesi`} /></td>
                    <td className="r"><b>{tl(r2(x.principal + x.interest + x.tax))}</b></td>
                    <td className="r"><input type="number" step="0.01" min="0" value={x.principal} onChange={(e) => edit(i, "principal", e.target.value)} aria-label={`${i + 1}. taksit anapara`} /></td>
                    <td className="r"><input type="number" step="0.01" min="0" value={x.interest} onChange={(e) => edit(i, "interest", e.target.value)} aria-label={`${i + 1}. taksit faiz`} /></td>
                    <td className="r"><input type="number" step="0.01" min="0" value={x.tax} onChange={(e) => edit(i, "tax", e.target.value)} aria-label={`${i + 1}. taksit vergi`} /></td>
                    <td className="r">{tl(left[i])}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><td colSpan={2}>{rows.length} taksit · ilk {d(rows[0].due)}</td><td className="r"><b>{tl(r2(sum("principal") + sum("interest") + sum("tax")))}</b></td><td className="r">{tl(sum("principal"))}</td><td className="r">{tl(sum("interest"))}</td><td className="r">{tl(sum("tax"))}</td><td /></tr></tfoot>
            </table>
          </div>
          {Math.abs(diff) > 0.05 ? <p className="small neg">Plandaki anapara toplamı kredi anaparasından {tl(Math.abs(diff))} {diff > 0 ? "fazla" : "az"}; kaydetmek için eşit olmalı.</p> : null}
        </div>
      ) : null}
      <div className="wide"><Submit className="primary">Krediyi kaydet</Submit></div>
    </form>
  );
}

/** Erken kapatma (Wolvox "krediyi kapat"): seçilen gün kapatılırsa ödenecek tutar; banka farklı tutar söylerse yazılır. */
export function EarlyCloseForm({ id, startDate, installments, sources, defaultSource }: {
  id: string; startDate: string;
  installments: { no: number; dueDate: string; principal: number; interest: number; tax: number; open: boolean }[];
  sources: { id: string; label: string }[]; defaultSource: string;
}) {
  const [date, setDate] = useState(isoDate(new Date()));
  const [amount, setAmount] = useState<string | null>(null);
  const c = useMemo(() => earlyClose({
    startDate: new Date(startDate), at: new Date(`${date}T12:00:00+03:00`),
    installments: installments.map((i) => ({ ...i, dueDate: new Date(i.dueDate) })),
  }), [date, startDate, installments]);
  return (
    <form action={closeLoanEarly} className="form-grid" style={{ marginTop: 10 }}>
      <input type="hidden" name="id" value={id} />
      <label className="f">Kapatma tarihi<input name="date" type="date" value={date} onChange={(e) => { setDate(e.target.value); setAmount(null); }} /></label>
      <label className="f">Ödeme yeri<select name="source" defaultValue={defaultSource}>{sources.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
      <label className="f">Ödenecek tutar (₺)<input name="amount" type="number" step="0.01" min={c.principal} value={amount ?? String(c.total)} onChange={(e) => setAmount(e.target.value)} /></label>
      <p className="small wide">Kalan anapara <b>{tl(c.principal)}</b> + işlemiş faiz {tl(c.interest)} + vergi {tl(c.tax)} = <b>{tl(c.total)}</b>. Kalan taksitlerin faizi ödenmez. Banka farklı bir tutar söylerse tutarı değiştirin; fark faiz olarak yazılır.</p>
      <div className="wide"><Submit className="primary" confirm={`Kredi ${d(`${date}T12:00:00+03:00`)} tarihinde ${tl(val(amount ?? String(c.total)))} ödenerek kapatılsın mı? Kalan taksitler kapanır.`}>Krediyi kapat</Submit></div>
    </form>
  );
}
