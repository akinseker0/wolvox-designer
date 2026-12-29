"use client";
import { useMemo, useState } from "react";
import { UrunBul, SeriBul } from "@/components/finder";
import { DiscInput, discFix } from "@/components/disc-input";
import { invCalc, fracText, grossUnit, netFromGross, type InvLine } from "@/lib/invoiceCalc";
import type { TaxDefs } from "@/lib/taxCodes";
import { isLinkedSource } from "@/lib/linked-source";
import { PAY_METHODS, PAY_DATE_REQUIRED, EARSIV_ELEKTRONIK, INTERNET_IBARE, type SaleInfo } from "@/lib/saleInfo";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

type Line = InvLine & { unit?: string | null; gp?: number | null }; // gp: KDV dahil yazılan birim fiyat (yalnız formda, gönderilmez)
type P = { id: string; name: string; price: number; vatRate: number; exemptionCode?: string | null; withholdingCode?: string | null; trackMode?: string | null; unit2?: string | null; unit2Factor?: number | null };
type Opt = { id: string; name: string };
export type ExportInit = { incoterm?: string; transport?: string; country?: string; buyerTaxId?: string | null };
export type InvoiceInit = {
  id?: string; customerId?: string | null; buyerName: string; buyerTaxNo: string; buyerTaxOffice: string; buyerAddress: string; type: string; warehouseId?: string | null; workOrderIds: string[]; lines: Line[];
  refInvoiceId?: string | null; refInvoiceNo?: string | null; refInvoiceDate?: string | null; dueDate?: string | null; installmentCount?: number; installmentMonths?: number; note?: string | null;
  currency?: string; fxRate?: number | null; discountPct?: number | null; discountAmount?: number | null; projectId?: string | null; costCenterId?: string | null; counterId?: string | null; exportInfo?: ExportInit | null; saleInfo?: SaleInfo | null;
  /** [MÜŞTERİ 2026-12-28] başka yerde (Wolvox, GİB portalı) kesilmiş fatura: kendi numarası ve tarihi */
  external?: { no: string; date: string } | null;
  /** fatura tarihi (taslakta saklanan); boşsa bugün */
  date?: string | null;
};
export type InvoiceFormRefs = { defs: TaxDefs; rates: Record<string, number>; currencies: string[]; counters: { id: string; name: string; docType: string }[]; projects: Opt[]; costCenters: Opt[]; website?: string };

const TYPES: [string, string][] = [["SATIS", "Satış"], ["IADE", "İade"], ["ISTISNA", "İstisna"], ["TEVKIFAT", "Tevkifat"], ["IHRAC_KAYITLI", "İhraç kayıtlı"], ["IHRACAT", "İhracat"]];
const ZERO_DEFAULT: Record<string, string> = { IHRAC_KAYITLI: "701", IHRACAT: "301" };
const ZERO_TYPES = ["ISTISNA", "IHRAC_KAYITLI", "IHRACAT"];
const INCOTERMS = ["EXW", "FCA", "FAS", "FOB", "CFR", "CIF", "CPT", "CIP", "DAP", "DPU", "DDP"];
const TRANSPORT: [string, string][] = [["1", "Deniz"], ["2", "Demiryolu"], ["3", "Karayolu"], ["4", "Hava"], ["5", "Posta / kargo"]];
const money = (v: number, c = "TRY") => v.toLocaleString("tr-TR", { style: "currency", currency: c, minimumFractionDigits: 2 });

export function InvoiceForm({ action, init, products, warehouses, refs, issue, canIssue, maxBackDays }: { action: (fd: FormData) => void; init: InvoiceInit; products: P[]; warehouses: Opt[]; refs: InvoiceFormRefs; issue?: string | null; canIssue?: boolean; maxBackDays?: number | null }) {
  const [ack, setAck] = useState(false);
  // e-Fatura kapalıyken de başka yerde kesilmiş fatura kaydedilebilir (entegratöre gitmez)
  const [ext, setExt] = useState(!!init.external);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });
  // entegratöre giden faturada en eski tarih (başka yerde kesilen faturada sınır yok)
  const minDate = maxBackDays && !ext ? new Date(Date.now() - maxBackDays * 864e5).toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" }) : undefined;
  const { defs } = refs;
  const whRate = (code?: string | null) => defs.withholding.find((w) => w.code === code)?.rate ?? null;
  // KDV %0 değilse istisna kodu, KDV %0 ise tevkifat olmaz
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
  const [pick, setPick] = useState("");
  const [type, setType] = useState(init.type);
  const [currency, setCurrency] = useState(init.currency ?? "TRY");
  const [fxRate, setFxRate] = useState<string>(init.fxRate ? String(init.fxRate) : "");
  const [discPct, setDiscPct] = useState<string>(init.discountPct ? String(init.discountPct) : "");
  const [discAmt, setDiscAmt] = useState<string>(init.discountAmount ? String(init.discountAmount) : "");
  // [GİB] e-Arşiv gönderim şekli ve internet satışı (lib/saleInfo.ts); normal faturada boş kalır
  const si = init.saleInfo ?? null;
  const [internet, setInternet] = useState(!!si?.internet);
  const [sendMethod, setSendMethod] = useState<string>(si?.send ?? "");
  const [payMethod, setPayMethod] = useState(si?.internet?.payMethod ?? "");
  const fromSource = lines.some((l) => isLinkedSource(l.source));
  const set = (i: number, patch: Partial<Line>) => setLines((r) => r.map((x, k) => (k === i ? upd(x, patch) : x)));
  // [MÜŞTERİ 7a.12] ürünün ikinci birimi; miktar elle değişince ikinci birim miktarı tutmazsa silinir
  const u2 = (l: Line) => { const p = l.productId ? products.find((x) => x.id === l.productId) : null; return p?.unit2 && p.unit2Factor ? p : null; };
  const changeCurrency = (c: string) => { setCurrency(c); setFxRate(c === "TRY" ? "" : String(refs.rates[c] ?? "")); };
  const changeType = (t: string) => {
    setType(t);
    setLines((r) => r.map((l) => {
      if (ZERO_TYPES.includes(t)) return upd(l, { vatRate: 0, exemptionCode: l.exemptionCode || ZERO_DEFAULT[t] || null });
      if (t !== "TEVKIFAT") return upd(l, { withholdingCode: null });
      return l;
    }));
    if (t === "IHRACAT" && currency === "TRY" && !fromSource) changeCurrency(refs.currencies.find((c) => c !== "TRY") ?? "USD");
  };
  const t = useMemo(() => invCalc(lines, { discountPct: Number(discPct) || 0, discountAmount: Number(discAmt) || 0 }), [lines, discPct, discAmt]);
  const rate = currency === "TRY" ? 1 : Number(fxRate.replace(",", ".")) || 0;
  const addProduct = (id: string) => {
    const p = products.find((x) => x.id === id);
    if (!p) return;
    const zero = ZERO_TYPES.includes(type);
    setLines((r) => [...r.filter((x) => x.name || x.unitPrice), fix({ productId: p.id, name: p.name, quantity: 1, unitPrice: currency === "TRY" || !rate ? p.price : Math.round((p.price / rate) * 100) / 100, vatRate: zero ? 0 : p.vatRate, discountPct: 0, exemptionCode: zero ? ZERO_DEFAULT[type] ?? p.exemptionCode ?? null : p.exemptionCode ?? null, withholdingCode: type === "TEVKIFAT" ? p.withholdingCode ?? null : null })]);
    setPick("");
  };
  const hasProduct = lines.some((l) => l.productId);
  const ownCounters = refs.counters.filter((c) => c.docType === (type === "IADE" ? "SATIS_IADE" : "SATIS_FATURASI"));
  const ex = init.exportInfo ?? {};
  const cur = (v: number) => money(v, currency);
  return (
    <KeepForm action={action}>
      {init.id ? <input type="hidden" name="id" value={init.id} /> : null}
      <input type="hidden" name="customerId" value={init.customerId ?? ""} />
      <input type="hidden" name="workOrderIds" value={init.workOrderIds.join(",")} />
      <input type="hidden" name="lines" value={JSON.stringify(lines.map(({ gp: _gp, ...l }) => l))} />
      <section className="card">
        <div className="page-head" style={{ marginBottom: 8 }}><div className="grow"><h2 style={{ margin: 0 }}>Alıcı</h2></div></div>
        <div className="form-grid">
          <label className="f">Ad soyad / unvan<input name="buyerName" defaultValue={init.buyerName} required /></label>
          <label className="f">Vergi no / TC kimlik no<input name="buyerTaxNo" defaultValue={init.buyerTaxNo} inputMode="numeric" placeholder={type === "IHRACAT" ? "Yurt dışı alıcıda boş bırakın" : "10 ya da 11 hane"} /></label>
          <label className="f">Vergi dairesi<input name="buyerTaxOffice" list="vergi-daireleri" autoComplete="off" defaultValue={init.buyerTaxOffice} /></label>
          <label className="f wide">Adres<textarea name="buyerAddress" rows={2} defaultValue={init.buyerAddress} required /></label>
          {!init.customerId ? <p className="small muted wide">Kayıtlı müşteri seçilmezse fatura kesilince bu bilgilerle yeni müşteri oluşur.</p> : null}
        </div>
      </section>
      <section className="card">
        <div className="page-head" style={{ marginBottom: 8 }}><div className="grow"><h2 style={{ margin: 0 }}>Fatura bilgileri</h2></div></div>
        <div className="form-grid">
          <label className="f">Fatura tarihi<input type="date" name="invDate" defaultValue={init.date ?? init.external?.date ?? today} required max={today} min={minDate} title={minDate ? `Entegratöre giden faturada en çok ${maxBackDays} gün geriye` : undefined} /></label>
          <label className="f">Fatura tipi<select name="type" value={type} onChange={(e) => changeType(e.target.value)}>{TYPES.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          {ownCounters.length > 1 ? <label className="f">Seri<select name="counterId" defaultValue={init.counterId ?? ""}><option value="">Varsayılan</option>{ownCounters.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label> : null}
          {fromSource ? <input type="hidden" name="currency" value="TRY" /> : <label className="f">Para birimi<select name="currency" value={currency} onChange={(e) => changeCurrency(e.target.value)}>{refs.currencies.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>}
          {currency !== "TRY" ? <label className="f">Kur (1 {currency} = ? TL)<NumInput kind="rate" name="fxRate" value={fxRate} onValue={(v) => setFxRate(v)} required placeholder="Kur yazın" /></label> : null}
          <label className="f">Stoktaki ürünler bu depodan düşer<select name="warehouseId" defaultValue={init.warehouseId ?? warehouses[0]?.id ?? ""}>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
          {!hasProduct ? <p className="small muted">Faturada stoklu ürün yoksa depo kullanılmaz.</p> : null}
          <label className="f">Vade tarihi (ilk taksit)<input type="date" name="dueDate" defaultValue={init.dueDate ?? ""} /></label>
          <label className="f">Taksit<select name="installmentCount" defaultValue={String(init.installmentCount ?? 1)}>{Array.from({ length: 36 }, (_, i) => i + 1).map((k) => <option key={k} value={k}>{k === 1 ? "Tek vade" : `${k} taksit`}</option>)}</select></label>
          <label className="f">Taksit aralığı<select name="installmentMonths" defaultValue={String(init.installmentMonths ?? 1)}>{[1, 2, 3, 6, 12].map((k) => <option key={k} value={k}>{k} ay</option>)}</select></label>
          <label className="f">Genel iskonto %<NumInput kind="pct" name="discountPct" min="0" max="100" value={discPct} onValue={(v) => { setDiscPct(v); if (v) setDiscAmt(""); }} /></label>
          <label className="f">ya da tutar ({currency})<NumInput kind="money" name="discountAmount" min="0" value={discAmt} onValue={(v) => { setDiscAmt(v); if (v) setDiscPct(""); }} /></label>
          {refs.projects.length ? <label className="f">Proje<select name="projectId" defaultValue={init.projectId ?? ""}><option value="">—</option>{refs.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label> : null}
          {refs.costCenters.length ? <label className="f">Masraf merkezi<select name="costCenterId" defaultValue={init.costCenterId ?? ""}><option value="">—</option>{refs.costCenters.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label> : null}
          <label className="f wide">Açıklama<input name="note" defaultValue={init.note ?? ""} placeholder="Hesap ekstresinde de görünür" /></label>
          {fromSource ? <p className="small muted wide">Servis, satış ve projeden gelen satırlar TL faturalanır.</p> : null}
          {type === "IADE" ? (
            <>
              {init.refInvoiceId ? <input type="hidden" name="refInvoiceId" value={init.refInvoiceId} /> : null}
              <label className="f">İade edilen fatura no *<input name="refInvoiceNo" defaultValue={init.refInvoiceNo ?? ""} required readOnly={!!init.refInvoiceId} /></label>
              <label className="f">İade edilen fatura tarihi *<input type="date" name="refInvoiceDate" defaultValue={init.refInvoiceDate ?? ""} required readOnly={!!init.refInvoiceId} /></label>
              <p className="small muted wide">İade faturası servisi ya da satışı faturalandı işaretinden çıkarmaz. Elle eklenen stoklu ürünler seçilen depoya geri girer; servis ve satıştan gelen satırlar stoğa dokunmaz.</p>
            </>
          ) : null}
          {type === "IHRACAT" ? (
            <>
              <label className="f">Teslim şekli (Incoterms) *<select name="incoterm" defaultValue={ex.incoterm ?? "FOB"}>{INCOTERMS.map((k) => <option key={k} value={k}>{k}</option>)}</select></label>
              <label className="f">Gönderim şekli *<select name="transport" defaultValue={ex.transport ?? "3"}>{TRANSPORT.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
              <label className="f">Alıcı ülkesi *<input name="country" defaultValue={ex.country ?? ""} required /></label>
              <label className="f">Alıcının yurt dışı vergi no<input name="buyerTaxId" defaultValue={ex.buyerTaxId ?? ""} /></label>
              <p className="small muted wide">İhracat e-Faturası alıcıya değil Ticaret Bakanlığı'na gider; satırlarda GTİP ve istisna kodu olmalı.</p>
            </>
          ) : null}
          {type !== "IHRACAT" ? (
            <>
              <label className="f">e-Arşiv gönderim şekli
                {internet ? <><input type="hidden" name="sendMethod" value="ELEKTRONIK" /><select value="ELEKTRONIK" disabled aria-label="e-Arşiv gönderim şekli"><option value="ELEKTRONIK">Elektronik (e-posta)</option></select></>
                  : <select name="sendMethod" value={sendMethod} onChange={(e) => setSendMethod(e.target.value)}><option value="">Belirtilmedi</option><option value="KAGIT">Kâğıt</option><option value="ELEKTRONIK">Elektronik (e-posta)</option></select>}
              </label>
              {type !== "IADE" ? <label className="chk" style={{ alignSelf: "end" }}><input type="checkbox" name="internetSale" value="1" checked={internet} onChange={(e) => setInternet(e.target.checked)} /> İnternet satışı</label> : null}
              {internet || sendMethod === "ELEKTRONIK" ? <p className="small muted wide">Alıcı e-Fatura kullanıcısı değilse (e-Arşiv) faturaya “{EARSIV_ELEKTRONIK}” yazılır. Fatura alıcının e-posta adresine gider; müşteri kartında e-posta olmalı.</p> : null}
              {internet && type !== "IADE" ? (
                <>
                  <p className="small muted wide">İnternet satışında GİB'in istediği bilgiler (509 sıra no.lu VUK Genel Tebliği); faturaya “{INTERNET_IBARE}” ve iade bölümü yazılır.</p>
                  <label className="f">Satışın yapıldığı web adresi *<input name="isWeb" defaultValue={si?.internet?.web ?? refs.website ?? ""} placeholder="www.ornek.com" required /></label>
                  <label className="f">Ödeme şekli *<select name="isPayMethod" value={payMethod} onChange={(e) => setPayMethod(e.target.value)} required><option value="">Seçin</option>{PAY_METHODS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
                  {payMethod === "DIGER" ? <label className="f">Nasıl ödendi *<input name="isPayOther" defaultValue={si?.internet?.payOther ?? ""} required /></label> : null}
                  <label className="f">Ödeme aracısı{payMethod === "ODEMEARACISI" ? " *" : ""}<input name="isPayAgent" defaultValue={si?.internet?.payAgent ?? ""} placeholder="Pazar yeri ya da ödeme platformu" required={payMethod === "ODEMEARACISI"} /></label>
                  <label className="f">Ödeme tarihi{PAY_DATE_REQUIRED.includes(payMethod) ? " *" : ""}<input type="date" name="isPayDate" defaultValue={si?.internet?.payDate ?? ""} required={PAY_DATE_REQUIRED.includes(payMethod)} /></label>
                  <label className="f">Gönderim / hizmet tarihi *<input type="date" name="isShipDate" defaultValue={si?.internet?.shipDate ?? ""} required /></label>
                  <label className="f">Gönderiyi taşıyan (kargo firması){hasProduct ? " *" : ""}<input name="isCarrierName" defaultValue={si?.internet?.carrierName ?? ""} placeholder="Kendiniz teslim ettiyseniz firmanız" required={hasProduct} /></label>
                  <label className="f">Taşıyanın vergi no / TC kimlik no{hasProduct ? " *" : ""}<input name="isCarrierTaxNo" defaultValue={si?.internet?.carrierTaxNo ?? ""} inputMode="numeric" required={hasProduct} /></label>
                </>
              ) : null}
            </>
          ) : null}
        </div>
      </section>
      <section className="card">
        <div className="page-head" style={{ marginBottom: 8 }}><div className="grow"><h2 style={{ margin: 0 }}>Mal / hizmet bilgileri</h2></div></div>
        <div className="inline" style={{ marginBottom: 8 }}>
          <select value={pick} onChange={(e) => addProduct(e.target.value)} style={{ minWidth: 280 }}>
            <option value="">Ürün seç…</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <UrunBul onPick={(id) => { if (!products.some((x) => x.id === id)) return false; addProduct(id); }} />
          <button type="button" className="btn" onClick={() => setLines((r) => [...r, fix({ ...empty, vatRate: ZERO_TYPES.includes(type) ? 0 : empty.vatRate, exemptionCode: ZERO_DEFAULT[type] ?? null })])}>Satır ekle</button>
          <label className="chk"><input type="checkbox" checked={incl} onChange={(e) => toggleIncl(e.target.checked)} /> Fiyatlar KDV dahil</label>
        </div>
        <table className="table stack doc-lines">
          <thead><tr><th>Mal / hizmet</th><th style={{ width: 90 }}>Miktar</th><th style={{ width: 130 }}>Birim fiyat ({incl ? "KDV dahil" : "KDV hariç"})</th><th style={{ width: 80 }}>KDV %</th><th style={{ width: 80 }}>İskonto % / TL</th><th className="r">KDV</th><th className="r">Tutar (KDV dahil)</th><th /></tr></thead>
          <tbody>
            {lines.map((l, i) => {
              // seri / lot izlenen ürün, stoğu bu faturadan düşüyorsa (servis, satış, irsaliye satırı değilse) numara ister
              const back = type === "IADE" && /^(WO|SALE):/.test(l.source ?? ""); // iadede servis / satış ürünü de depoya girer
              const track = l.productId && (back || !isLinkedSource(l.source)) && !(l.source ?? "").startsWith("WB:") ? products.find((p) => p.id === l.productId)?.trackMode ?? null : null;
              const extra = !!track || !!u2(l) || l.vatRate === 0 || type === "TEVKIFAT" || type === "IHRACAT" || refs.costCenters.length > 0 || refs.projects.length > 0;
              return [
                <tr key={`l${i}`}>
                  <td data-label="Mal / hizmet"><input value={l.name} onChange={(e) => set(i, { name: e.target.value })} placeholder="Mal / hizmet adı" /></td>
                  <td data-label="Miktar"><NumInput kind="qty" min="0" value={l.quantity} onValue={(v) => set(i, { quantity: Number(v), qty2: null })} /></td>
                  <td data-label={incl ? "Birim fiyat (KDV dahil)" : "Birim fiyat"}><NumInput kind="price" min="0" value={shown(l)} onValue={(v) => set(i, incl ? { gp: Number(v) } : { unitPrice: Number(v) })} /></td>
                  <td data-label="KDV %"><select value={l.vatRate} onChange={(e) => set(i, { vatRate: Number(e.target.value) })}>{defs.vatRates.map((v) => <option key={v} value={v}>{v}</option>)}</select></td>
                  <td data-label="İskonto % / TL"><DiscInput line={l} onChange={(p) => set(i, p)} /></td>
                  <td className="r" data-label="KDV">{cur(t.rows[i]?.vat ?? 0)}</td>
                  <td className="r" data-label="Tutar">{cur(t.rows[i]?.gross ?? 0)}</td>
                  <td>{lines.length > 1 ? <button type="button" className="btn sm" onClick={() => setLines((r) => r.filter((_, k) => k !== i))}>Sil</button> : null}</td>
                </tr>,
                extra ? (
                  <tr key={`x${i}`} className="sub-row">
                    <td colSpan={8}>
                      <div className="inline small" style={{ gap: 8, flexWrap: "wrap" }}>
                        {u2(l) ? <label>{u2(l)!.unit2} <NumInput kind="qty" min="0" value={l.qty2 ?? ""} onValue={(t) => { const v = Number(t); set(i, v > 0 ? { qty2: v, quantity: Math.round(v * u2(l)!.unit2Factor! * 1000) / 1000 } : { qty2: null }); }} style={{ width: 80 }} /> <span className="muted">× {u2(l)!.unit2Factor!.toLocaleString("tr-TR")} = {l.quantity.toLocaleString("tr-TR")}</span></label> : null}
                        {track ? <label>{track === "SERI" ? `Seri no (${l.quantity} adet)` : "Lot no"} <span className="finder-row"><textarea value={l.serials ?? ""} onChange={(e) => set(i, { serials: e.target.value })} rows={track === "SERI" && l.quantity > 1 ? 2 : 1} placeholder={track === "SERI" ? "Virgül ya da satırla ayırın" : "Tek lot numarası"} style={{ width: 240, verticalAlign: "middle" }} />{type === "IADE" ? null : <span className="finder-host"><SeriBul getProduct={() => l.productId} getWarehouse={() => document.querySelector<HTMLSelectElement>('select[name="warehouseId"]')?.value} value={() => l.serials ?? ""} onChange={(v) => set(i, { serials: v })} /></span>}</span></label> : null}
                        {l.vatRate === 0 ? <label>İstisna kodu <select value={l.exemptionCode ?? ""} onChange={(e) => set(i, { exemptionCode: e.target.value || null })}><option value="">Seçin</option>{defs.exemptions.map((x) => <option key={x.code} value={x.code}>{x.code} {x.name}</option>)}</select></label> : null}
                        {type === "TEVKIFAT" && l.vatRate > 0 ? <label>Tevkifat <select value={l.withholdingCode ?? ""} onChange={(e) => set(i, { withholdingCode: e.target.value || null })}><option value="">Yok</option>{defs.withholding.map((x) => <option key={x.code} value={x.code}>{x.code} {x.name} ({fracText(x.rate)})</option>)}</select></label> : null}
                        {(t.rows[i]?.withholding ?? 0) > 0 ? <span className="muted">Tevkifat {cur(t.rows[i].withholding)}</span> : null}
                        {type === "IHRACAT" ? <label>GTİP <input value={l.gtip ?? ""} onChange={(e) => set(i, { gtip: e.target.value })} inputMode="numeric" style={{ width: 130 }} /></label> : null}
                        {refs.costCenters.length ? <label>Masraf merkezi <select value={l.costCenterId ?? ""} onChange={(e) => set(i, { costCenterId: e.target.value || null })}><option value="">Faturadaki</option>{refs.costCenters.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label> : null}
                        {refs.projects.length ? <label>Proje <select value={l.projectId ?? ""} onChange={(e) => set(i, { projectId: e.target.value || null })}><option value="">Faturadaki</option>{refs.projects.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label> : null}
                      </div>
                    </td>
                  </tr>
                ) : null,
              ];
            })}
          </tbody>
        </table>
        <div className="quote-totals" style={{ maxWidth: 340, marginLeft: "auto", marginTop: 10 }}>
          <div className="row-between"><span>Ara toplam</span><b>{cur(t.subtotal)}</b></div>
          {t.discount ? <div className="row-between"><span>Genel iskonto</span><b>−{cur(t.discount)}</b></div> : null}
          {t.discount ? <div className="row-between"><span>KDV matrahı</span><b>{cur(t.net)}</b></div> : null}
          <div className="row-between"><span>KDV</span><b>{cur(t.vat)}</b></div>
          <div className="row-between"><span>Genel toplam</span><b>{cur(t.total)}</b></div>
          {t.withholding ? <div className="row-between"><span>Tevkifat (alıcı öder)</span><b>−{cur(t.withholding)}</b></div> : null}
          {t.withholding ? <div className="row-between"><span>Ödenecek</span><b>{cur(t.payable)}</b></div> : null}
          {currency !== "TRY" && rate ? <div className="row-between small muted"><span>TL karşılığı</span><span>{money(t.payable * rate)}</span></div> : null}
        </div>
      </section>
      {issue || canIssue ? (
        <section className="card">
          <input type="hidden" name="extShown" value="1" />
          <label className="chk"><input type="checkbox" name="external" checked={ext} onChange={(e) => setExt(e.target.checked)} /> Başka yerde kesildi (yalnız kaydet)</label>
          {ext ? (
            <div className="form-grid" style={{ marginTop: 8 }}>
              <label className="f">Fatura no *<input name="extNo" defaultValue={init.external?.no ?? ""} required maxLength={40} autoComplete="off" placeholder="Ör. ABC2026000000123" /></label>
              <p className="small muted wide">Wolvox&apos;ta ya da GİB portalında kesilmiş fatura bu numarayla ve yukarıdaki fatura tarihiyle kaydedilir; entegratöre gönderilmez. Cari ve stoğa normal fatura gibi, o tarihle işlenir.</p>
            </div>
          ) : <p className="small muted">{issue ?? "e-Fatura / e-Arşiv kapalı; fatura kesilemez, taslak kaydedilir (Ayarlar > Entegrasyonlar > e-Fatura / e-Arşiv)."}</p>}
          {ext || issue ? <label className="f"><span><input type="checkbox" name="ack" checked={ack} onChange={(e) => setAck(e.target.checked)} /> Alıcı bilgilerini ve tutarları kontrol ettim</span></label> : null}
          <div className="actions"><button className="btn" name="go" value="taslak">Taslak olarak kaydet</button>{ext || issue ? <button className="btn primary" name="go" value="kes" disabled={!ack} title={ack ? undefined : "Önce kontrol kutusunu işaretleyin"}>{ext ? "Faturayı kaydet" : "Faturayı kes"}</button> : null}</div>
        </section>
      ) : <div className="actions"><button className="btn primary">Taslak olarak kaydet</button></div>}
    </KeepForm>
  );
}
