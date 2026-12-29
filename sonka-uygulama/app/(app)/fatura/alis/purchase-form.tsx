"use client";
import { startTransition, useActionState, useEffect, useMemo, useState } from "react";
import { UrunBul } from "@/components/finder";
import { DiscInput, discFix } from "@/components/disc-input";
import { invCalc, fracText, grossUnit, netFromGross, type InvLine } from "@/lib/invoiceCalc";
import type { InvoiceFormRefs } from "../invoice-form";

type Line = InvLine & { gp?: number | null }; // gp: KDV dahil yazılan birim fiyat (yalnız formda, gönderilmez)
type P = { id: string; name: string; price: number; vatRate: number; trackMode?: string | null; unit2?: string | null; unit2Factor?: number | null; disc?: number; src?: string };
export type PurchaseInit = { id?: string; docType: string; customerId: string; customerName: string; supplierInvoiceNo: string; issuedAt: string; dueDate: string; installmentCount?: number; installmentMonths?: number; note: string; warehouseId?: string | null; lines: Line[];
  currency?: string; fxRate?: number | null; discountPct?: number | null; discountAmount?: number | null; projectId?: string | null; costCenterId?: string | null; counterId?: string | null; expenseCategory?: string | null };

const TYPES: [string, string][] = [["ALIS", "Alış faturası"], ["ALIS_IADE", "Alış iade faturası"], ["MASRAF", "Masraf faturası"]];
const money = (v: number, c = "TRY") => v.toLocaleString("tr-TR", { style: "currency", currency: c, minimumFractionDigits: 2 });
const COUNTER: Record<string, string> = { ALIS: "ALIS_FATURASI", ALIS_IADE: "ALIS_IADE", MASRAF: "MASRAF_FATURASI" };

/** Alış / alış iade / masraf faturası formu. Satır düzeni satış faturası formuyla aynı; fiyatlar ürün kartındaki alış fiyatından gelir. */
export function PurchaseForm({ action: act, init, products, warehouses, changeHref, refs, categories }: { action: (prev: { error?: string; at?: number } | null, fd: FormData) => Promise<{ error?: string; at?: number }>; init: PurchaseInit; products: P[]; warehouses: { id: string; name: string; projectId?: string | null }[]; changeHref: string; refs: InvoiceFormRefs; categories: string[] }) {
  const { defs } = refs;
  // [2026-12-29] Kaydet hataya takılırsa sayfadan ayrılmaz: hata formda görünür, yazılanlar durur
  const [st, action, pending] = useActionState(act, null);
  // form action ile değil onSubmit ile gönderilir: React, action'dan sonra formdaki kutuları sıfırlamaz
  const [netErr, setNetErr] = useState<string | null>(null);
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); if (pending) return;
    if (!navigator.onLine) { setNetErr("İnternet yok; alış faturası internet ister. Yazdıklarınız duruyor, internet gelince yeniden basın."); return; }
    setNetErr(null);
    const fd = new FormData(e.currentTarget); startTransition(() => action(fd));
  };
  useEffect(() => { if (st?.error) document.getElementById("alis-hata")?.scrollIntoView({ block: "center", behavior: "smooth" }); }, [st]);
  const whRate = (code?: string | null) => defs.withholding.find((w) => w.code === code)?.rate ?? null;
  const fix = (l: Line): Line => ({ ...l, exemptionCode: l.vatRate === 0 ? l.exemptionCode ?? null : null, withholdingCode: l.vatRate === 0 ? null : l.withholdingCode ?? null, withholdingRate: l.vatRate === 0 ? null : whRate(l.withholdingCode), ...discFix(l) });
  const empty: Line = { productId: null, name: "", quantity: 1, unitPrice: 0, vatRate: defs.vatRates.includes(20) ? 20 : defs.vatRates[defs.vatRates.length - 1] ?? 0, discountPct: 0 };
  const [lines, setLines] = useState<Line[]>(init.lines.length ? init.lines.map(fix) : [empty]);
  // [Wolvox KDV_DURUMU] "Fiyatlar KDV dahil": fiyat dahil yazılır, faturaya KDV hariç birim fiyat (4 hane) gider; hesap aynı (invCalc)
  const [incl, setIncl] = useState(false);
  const shown = (l: Line) => (incl ? l.gp ?? grossUnit(l.unitPrice, l.vatRate) : l.unitPrice);
  const upd = (x: Line, patch: Partial<Line>): Line => {
    const l: Line = { ...x, ...patch };
    if (incl && l.gp == null && "vatRate" in patch && patch.vatRate !== x.vatRate) l.gp = grossUnit(x.unitPrice, x.vatRate); // KDV % değişince dahil fiyat kalır
    if (incl && l.gp != null) l.unitPrice = netFromGross(l.gp, l.vatRate, l.quantity, discFix(l).discountPct);
    return fix(l);
  };
  const toggleIncl = (on: boolean) => { setIncl(on); if (!on) setLines((r) => r.map((l) => ({ ...l, gp: null }))); }; // kayıtlı KDV hariç fiyat değişmez
  const [currency, setCurrency] = useState(init.currency ?? "TRY");
  const [fxRate, setFxRate] = useState<string>(init.fxRate ? String(init.fxRate) : "");
  const [discPct, setDiscPct] = useState<string>(init.discountPct ? String(init.discountPct) : "");
  const [discAmt, setDiscAmt] = useState<string>(init.discountAmount ? String(init.discountAmount) : "");
  const rate = currency === "TRY" ? 1 : Number(fxRate.replace(",", ".")) || 0;
  const cur = (v: number) => money(v, currency);
  const [pick, setPick] = useState("");
  const [docType, setDocType] = useState(init.docType);
  // [MÜŞTERİ proje deposu] proje seçilince o projenin deposu önerilir
  const plainWh = warehouses.find((w) => !w.projectId)?.id ?? warehouses[0]?.id ?? "";
  const [wh, setWh] = useState(init.warehouseId ?? (init.projectId ? warehouses.find((w) => w.projectId === init.projectId)?.id : null) ?? plainWh);
  const onProject = (pid: string) => { const w = warehouses.find((x) => x.projectId && x.projectId === pid); if (w) setWh(w.id); else if (warehouses.find((x) => x.id === wh)?.projectId) setWh(plainWh); };
  const masraf = docType === "MASRAF";
  const set = (i: number, patch: Partial<Line>) => setLines((r) => r.map((x, k) => (k === i ? upd(x, patch) : x)));
  // [MÜŞTERİ 7a.12] ürünün ikinci birimi; miktar elle değişince ikinci birim miktarı tutmazsa silinir
  const u2 = (l: Line) => { const p = l.productId ? products.find((x) => x.id === l.productId) : null; return p?.unit2 && p.unit2Factor ? p : null; };
  const t = useMemo(() => invCalc(lines, { discountPct: Number(discPct) || 0, discountAmount: Number(discAmt) || 0 }), [lines, discPct, discAmt]);
  const ownCounters = refs.counters.filter((c) => c.docType === COUNTER[docType]);
  const addProduct = (id: string) => {
    const p = products.find((x) => x.id === id);
    if (!p) return;
    setLines((r) => [...r.filter((x) => x.name || x.unitPrice), fix({ productId: p.id, name: p.name, quantity: 1, unitPrice: currency === "TRY" || !rate ? p.price : Math.round((p.price / rate) * 100) / 100, vatRate: p.vatRate, discountPct: p.disc ?? 0 })]);
    setPick("");
  };
  const sent = lines.map(({ gp: _gp, ...l }) => (masraf ? { ...l, productId: null } : l));
  const hasProduct = !masraf && lines.some((l) => l.productId);
  return (
    <form onSubmit={onSubmit}>
      {init.id ? <input type="hidden" name="id" value={init.id} /> : null}
      <input type="hidden" name="customerId" value={init.customerId} />
      <input type="hidden" name="lines" value={JSON.stringify(sent)} />
      <section className="card">
        <div className="page-head" style={{ marginBottom: 8 }}><div className="grow"><h2 style={{ margin: 0 }}>Belge bilgileri</h2></div></div>
        <div className="form-grid">
          <label className="f">Belge türü<select name="docType" value={docType} onChange={(e) => setDocType(e.target.value)}>{TYPES.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className="f">Tedarikçi<span className="inline" style={{ fontWeight: 400 }}><b>{init.customerName}</b><a className="btn sm" href={changeHref}>Değiştir</a></span></label>
          <label className="f">Belge tarihi *<input type="date" name="issuedAt" defaultValue={init.issuedAt} required /></label>
          <label className="f">{masraf ? "Fatura no" : "Tedarikçinin fatura no"}<input name="supplierInvoiceNo" defaultValue={init.supplierInvoiceNo} placeholder="Kağıt ya da e-Fatura üzerindeki no" /></label>
          <label className="f">Vade tarihi (ilk taksit)<input type="date" name="dueDate" defaultValue={init.dueDate} /></label>
          <label className="f">Taksit<select name="installmentCount" defaultValue={String(init.installmentCount ?? 1)}>{Array.from({ length: 36 }, (_, i) => i + 1).map((k) => <option key={k} value={k}>{k === 1 ? "Tek vade" : `${k} taksit`}</option>)}</select></label>
          <label className="f">Taksit aralığı<select name="installmentMonths" defaultValue={String(init.installmentMonths ?? 1)}>{[1, 2, 3, 6, 12].map((k) => <option key={k} value={k}>{k} ay</option>)}</select></label>
          {ownCounters.length > 1 ? <label className="f">Seri<select name="counterId" defaultValue={init.counterId ?? ""}><option value="">Varsayılan</option>{ownCounters.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label> : null}
          <label className="f">Para birimi<select name="currency" value={currency} onChange={(e) => { setCurrency(e.target.value); setFxRate(e.target.value === "TRY" ? "" : String(refs.rates[e.target.value] ?? "")); }}>{refs.currencies.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
          {currency !== "TRY" ? <label className="f">Kur (1 {currency} = ? TL)<input name="fxRate" inputMode="decimal" value={fxRate} onChange={(e) => setFxRate(e.target.value)} required /></label> : null}
          <label className="f">Genel iskonto %<input name="discountPct" type="number" step="0.01" min="0" max="100" value={discPct} onChange={(e) => { setDiscPct(e.target.value); if (e.target.value) setDiscAmt(""); }} /></label>
          <label className="f">ya da tutar ({currency})<input name="discountAmount" type="number" step="0.01" min="0" value={discAmt} onChange={(e) => { setDiscAmt(e.target.value); if (e.target.value) setDiscPct(""); }} /></label>
          {masraf ? <label className="f">Gider kalemi<input name="expenseCategory" list="gider-kalemleri" defaultValue={init.expenseCategory ?? ""} placeholder="Listeden gider kategorisi seçin" /><datalist id="gider-kalemleri">{categories.map((c) => <option key={c} value={c} />)}</datalist></label> : null}
          {refs.projects.length ? <label className="f">Proje<select name="projectId" defaultValue={init.projectId ?? ""} onChange={(e) => onProject(e.target.value)}><option value="">—</option>{refs.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label> : null}
          {refs.costCenters.length ? <label className="f">Masraf merkezi<select name="costCenterId" defaultValue={init.costCenterId ?? ""}><option value="">—</option>{refs.costCenters.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label> : null}
          {!masraf ? (
            <label className="f">{docType === "ALIS_IADE" ? "Stoktaki ürünler bu depodan çıkar" : "Stoktaki ürünler bu depoya girer"}<select name="warehouseId" value={wh} onChange={(e) => setWh(e.target.value)}>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
          ) : null}
          <label className="f wide">Açıklama<input name="note" defaultValue={init.note} placeholder="Hesap ekstresinde de görünür" /></label>
          {masraf ? <p className="small muted wide">Masraf faturası stoğa dokunmaz; tutar carinin hesabına alacak yazılır.</p> : !hasProduct ? <p className="small muted wide">Faturada stoklu ürün yoksa depo kullanılmaz.</p> : null}
        </div>
      </section>
      <section className="card">
        <div className="page-head" style={{ marginBottom: 8 }}><div className="grow"><h2 style={{ margin: 0 }}>{masraf ? "Masraf kalemleri" : "Mal / hizmet bilgileri"}</h2></div></div>
        <div className="inline" style={{ marginBottom: 8 }}>
          {!masraf ? (
            <select value={pick} onChange={(e) => addProduct(e.target.value)} style={{ minWidth: 280 }}>
              <option value="">Ürün seç…</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name}{p.src ? ` · ${p.src}` : ""}</option>)}
            </select>
          ) : null}
          {!masraf ? <UrunBul alis onPick={(id) => { if (!products.some((x) => x.id === id)) return false; addProduct(id); }} /> : null}
          {!masraf && products.some((p) => p.src) ? <span className="small muted">Adının yanında liste adı olan ürünlerin fiyatı tedarikçinin fiyat listesinden gelir; değiştirilebilir.</span> : null}
          <button type="button" className="btn" onClick={() => setLines((r) => [...r, { ...empty }])}>Satır ekle</button>
          <label className="chk"><input type="checkbox" checked={incl} onChange={(e) => toggleIncl(e.target.checked)} /> Fiyatlar KDV dahil</label>
        </div>
        <table className="table stack doc-lines">
          <thead><tr><th>{masraf ? "Masraf" : "Mal / hizmet"}</th><th style={{ width: 90 }}>Miktar</th><th style={{ width: 130 }}>Birim fiyat ({incl ? "KDV dahil" : "KDV hariç"})</th><th style={{ width: 80 }}>KDV %</th><th style={{ width: 80 }}>İskonto % / TL</th><th className="r">KDV</th><th className="r">Tutar (KDV dahil)</th><th /></tr></thead>
          <tbody>
            {lines.map((l, i) => [
              <tr key={`l${i}`}>
                <td data-label="Mal / hizmet"><input value={l.name} onChange={(e) => set(i, { name: e.target.value })} placeholder={masraf ? "Örn. kira, elektrik, kargo" : "Mal / hizmet adı"} />{l.productId && !masraf ? <span className="small muted">stoklu ürün</span> : null}</td>
                <td data-label="Miktar"><input type="number" step="0.001" min="0" value={l.quantity} onChange={(e) => set(i, { quantity: Number(e.target.value), qty2: null })} /></td>
                <td data-label={incl ? "Birim fiyat (KDV dahil)" : "Birim fiyat"}><input type="number" step="any" min="0" value={shown(l)} onChange={(e) => set(i, incl ? { gp: Number(e.target.value) } : { unitPrice: Number(e.target.value) })} /></td>
                <td data-label="KDV %"><select value={l.vatRate} onChange={(e) => set(i, { vatRate: Number(e.target.value) })}>{defs.vatRates.map((v) => <option key={v} value={v}>{v}</option>)}</select></td>
                <td data-label="İskonto % / TL"><DiscInput line={l} onChange={(p) => set(i, p)} /></td>
                <td className="r" data-label="KDV">{cur(t.rows[i]?.vat ?? 0)}</td>
                <td className="r" data-label="Tutar">{cur(t.rows[i]?.gross ?? 0)}</td>
                <td>{lines.length > 1 ? <button type="button" className="btn sm" onClick={() => setLines((r) => r.filter((_, k) => k !== i))}>Sil</button> : null}</td>
              </tr>,
              <tr key={`x${i}`} className="sub-row">
                <td colSpan={8}>
                  <div className="inline small" style={{ gap: 8, flexWrap: "wrap" }}>
                    {l.vatRate === 0 ? <label>İstisna kodu <select value={l.exemptionCode ?? ""} onChange={(e) => set(i, { exemptionCode: e.target.value || null })}><option value="">—</option>{defs.exemptions.map((x) => <option key={x.code} value={x.code}>{x.code} {x.name}</option>)}</select></label>
                      : <label>Tevkifat <select value={l.withholdingCode ?? ""} onChange={(e) => set(i, { withholdingCode: e.target.value || null })}><option value="">Yok</option>{defs.withholding.map((x) => <option key={x.code} value={x.code}>{x.code} {x.name} ({fracText(x.rate)})</option>)}</select></label>}
                    {(t.rows[i]?.withholding ?? 0) > 0 ? <span className="muted">Tevkifat {cur(t.rows[i].withholding)} (vergi dairesine siz ödersiniz)</span> : null}
                    {refs.costCenters.length ? <label>Masraf merkezi <select value={l.costCenterId ?? ""} onChange={(e) => set(i, { costCenterId: e.target.value || null })}><option value="">Faturadaki</option>{refs.costCenters.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label> : null}
                    {refs.projects.length ? <label>Proje <select value={l.projectId ?? ""} onChange={(e) => set(i, { projectId: e.target.value || null })}><option value="">Faturadaki</option>{refs.projects.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label> : null}
                    {!masraf && u2(l) ? <label>{u2(l)!.unit2} <input type="number" step="any" min="0" value={l.qty2 ?? ""} onChange={(e) => { const v = Number(e.target.value); set(i, v > 0 ? { qty2: v, quantity: Math.round(v * u2(l)!.unit2Factor! * 1000) / 1000 } : { qty2: null }); }} style={{ width: 80 }} /> <span className="muted">× {u2(l)!.unit2Factor!.toLocaleString("tr-TR")} = {l.quantity.toLocaleString("tr-TR")}</span></label> : null}
                    {(() => {
                      // [MÜŞTERİ 7c.8] seri / lot izlenen ürün: alışta numara depoya girer, alış iadesinde çıkar (irsaliyeden gelen satırda irsaliyede sorulur)
                      const track = !masraf && l.productId && !(l.source ?? "").startsWith("WB:") ? products.find((p) => p.id === l.productId)?.trackMode ?? null : null;
                      return track ? <label>{track === "SERI" ? `Seri no (${l.quantity} adet)` : "Lot no"} <textarea value={l.serials ?? ""} onChange={(e) => set(i, { serials: e.target.value })} rows={track === "SERI" && l.quantity > 1 ? 2 : 1} placeholder={track === "SERI" ? "Virgül ya da satırla ayırın" : "Tek lot numarası"} style={{ width: 240, verticalAlign: "middle" }} /></label> : null;
                    })()}
                  </div>
                </td>
              </tr>,
            ])}
          </tbody>
        </table>
        <div className="quote-totals" style={{ maxWidth: 340, marginLeft: "auto", marginTop: 10 }}>
          <div className="row-between"><span>Ara toplam</span><b>{cur(t.subtotal)}</b></div>
          {t.discount ? <div className="row-between"><span>Genel iskonto</span><b>−{cur(t.discount)}</b></div> : null}
          <div className="row-between"><span>KDV</span><b>{cur(t.vat)}</b></div>
          <div className="row-between"><span>Genel toplam</span><b>{cur(t.total)}</b></div>
          {t.withholding ? <div className="row-between"><span>Tevkifat</span><b>−{cur(t.withholding)}</b></div> : null}
          {t.withholding ? <div className="row-between"><span>Tedarikçiye ödenecek</span><b>{cur(t.payable)}</b></div> : null}
          {currency !== "TRY" && rate ? <div className="row-between small muted"><span>TL karşılığı</span><span>{money(t.payable * rate)}</span></div> : null}
        </div>
      </section>
      {docType === "ALIS" && lines.some((l) => l.productId) ? <label className="chk"><input type="checkbox" name="updatePrice" defaultChecked /> Ürün kartlarındaki alış fiyatını bu faturadaki fiyatla güncelle</label> : null}
      <p className="small muted">Kaydet ile belge no verilir, {docType === "ALIS_IADE" ? "tutar carinin hesabına borç yazılır" : "tutar carinin hesabına alacak yazılır"}{docType === "MASRAF" ? "" : docType === "ALIS" ? ", stoklu ürünler depoya girer" : ", stoklu ürünler depodan çıkar"}. Yanlış girilirse belge iptal edilir; stok ve cari geri alınır.</p>
      {netErr || st?.error ? <div className="flash err" id="alis-hata" role="alert">{netErr ?? st?.error}</div> : null}
      <div className="actions"><button className="btn primary" disabled={pending}>{pending ? "Kaydediliyor…" : "Kaydet"}</button></div>
    </form>
  );
}
