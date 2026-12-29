"use client";
import { useMemo, useState } from "react";
import { UrunBul } from "@/components/finder";
import { money } from "@/lib/format";
import { quoteCalc, lineCalc, convertPrice, parsePct, pctAmount, QUOTE_STATUS, DOC_CURRENCIES, type QLine } from "@/lib/quoteCalc";

/** Kayıtlı ürün / hizmet: fiyat müşterinin fiyat listesinden (lib/pricing.ts) kendi para biriminde gelir. */
export type PickItem = { id: string; kind: "P" | "S"; name: string; code: string | null; unit: string | null; price: number; currency: string; vatRate: number; incl: boolean; discountPct: number; source: string; description?: string | null };
type Row = QLine & { key: number; label: string };

export type DocInit = {
  id?: string; subject: string; validUntil: string; incl: boolean; status: string; notes: string; generalDiscount: number;
  /** [MÜŞTERİ 2026-12-29] teklifte genel iskonto %; null = eski teklif (tutar olarak girilmiş) ya da sipariş */
  generalDiscountPct?: number | null;
  manual: { name: string; phone: string; address: string; tax: string } | null; lines: (QLine & { label?: string })[];
  currency: string; fxRate: number | null; paymentTerms: string; deliveryTerms: string; warrantyTerms: string; showImages: boolean;
  // sipariş
  deliveryDate?: string; warehouseId?: string | null; shipAddress?: string; quoteId?: string | null; date?: string;
  projectId?: string | null; // [MÜŞTERİ 11b.1]
};

let seq = 1;

/** Teklif ve satış siparişi formu (aynı satır / toplam hesabı: lib/quoteCalc.ts). */
export function QuoteForm({ action, items, init, customer, picker, vatRates, rates, mode = "quote", warehouses = [], addresses = [], projects = [] }: {
  action: (fd: FormData) => void; items: PickItem[]; customer: { id: string; name: string; info: string } | null; picker: React.ReactNode;
  init: DocInit; vatRates: number[]; rates: Record<string, number>; mode?: "quote" | "order";
  warehouses?: { id: string; name: string }[]; addresses?: string[]; projects?: { id: string; name: string }[];
}) {
  const order = mode === "order";
  const [incl, setIncl] = useState(init.incl);
  const [cur, setCur] = useState(init.currency || "TRY");
  const [rate, setRate] = useState<string>(init.fxRate ? String(init.fxRate) : cur !== "TRY" && rates[cur] ? String(rates[cur]) : "");
  const [rows, setRows] = useState<Row[]>(init.lines.map((l) => ({ ...l, key: seq++, label: l.label ?? (l.productId ? "Kayıtlı ürün" : "Özel satır") })));
  const [disc, setDisc] = useState(init.generalDiscount);
  // Teklifte genel iskonto yüzde; eski teklifin tutarı, yüzde yazılana kadar olduğu gibi kalır
  const legacy = !order && init.generalDiscountPct == null && init.generalDiscount > 0;
  const [pctTxt, setPctTxt] = useState(!order && init.generalDiscountPct ? String(init.generalDiscountPct).replace(".", ",") : "");
  const [touched, setTouched] = useState(false);
  const keepOld = legacy && !touched;
  const pctOk = parsePct(pctTxt);
  const [q, setQ] = useState("");
  const [warn, setWarn] = useState("");
  const discAmt = useMemo(() => {
    if (order) return disc;
    if (keepOld) return init.generalDiscount;
    const b = quoteCalc(rows, incl, 0);
    return pctAmount(b.subtotal + b.vat, pctOk.pct ?? 0);
  }, [order, disc, keepOld, init.generalDiscount, rows, incl, pctOk.pct]);
  const calc = useMemo(() => quoteCalc(rows, incl, discAmt), [rows, incl, discAmt]);
  const fmt = (v: number) => money(v, cur);
  const matches = q.trim().length >= 2 ? items.filter((i) => `${i.name} ${i.code ?? ""}`.toLocaleLowerCase("tr").includes(q.trim().toLocaleLowerCase("tr"))).slice(0, 8) : [];
  // belgedeki kur (elle değiştirilebilir) ürün fiyatı çevriminde kullanılır
  const docRates = { ...rates, ...(cur !== "TRY" && Number(rate) > 0 ? { [cur]: Number(rate) } : {}) };

  const set = (k: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === k ? { ...r, ...patch } : r)));
  const [drag, setDrag] = useState<number | null>(null);
  const moveTo = (from: number, to: number) => setRows((rs) => { if (from === to || from < 0 || to < 0 || from >= rs.length || to >= rs.length) return rs; const a = [...rs]; const [x] = a.splice(from, 1); a.splice(to, 0, x); return a; });
  const move = (i: number, d: number) => setRows((rs) => { const a = [...rs]; const j = i + d; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a; });
  const add = (it?: PickItem) => {
    let price = 0;
    if (it) {
      const v = convertPrice(it, it.vatRate, { currency: cur, incl }, docRates);
      setWarn(v == null ? `${it.currency} → ${cur} kuru yok; fiyatı elle yazın.` : "");
      price = v ?? 0;
    }
    setRows((rs) => [...rs, { key: seq++, productId: it?.kind === "P" ? it.id : null, name: it?.name ?? "", description: it?.description ?? "", quantity: 1, unit: it?.unit ?? "adet", unitPrice: price, vatRate: it?.vatRate ?? 20, discountPct: it?.discountPct ?? 0, label: it ? `${it.kind === "P" ? "Ürün" : "Hizmet"} · ${it.source}` : "Özel satır" }]);
    setQ("");
  };
  // Para birimi değişince satır fiyatları yeni para birimine çevrilir (kur varsa)
  const changeCur = (next: string) => {
    const nextRate = next === "TRY" ? "" : rates[next] ? String(rates[next]) : "";
    const toRates = { ...docRates, ...(next !== "TRY" && Number(nextRate) > 0 ? { [next]: Number(nextRate) } : {}) };
    if (rows.length) {
      const conv = rows.map((r) => convertPrice({ price: r.unitPrice, currency: cur, incl }, r.vatRate, { currency: next, incl }, toRates));
      if (conv.some((v) => v == null)) setWarn(`${next} kuru yok; satır fiyatları çevrilmedi, kontrol edin.`);
      else { setWarn(""); setRows((rs) => rs.map((r, i) => ({ ...r, unitPrice: conv[i]! }))); }
    }
    setCur(next); setRate(nextRate);
  };
  const payload = JSON.stringify(rows.map(({ productId, name, description, quantity, unit, unitPrice, vatRate, discountPct }) => ({ productId, name, description, quantity, unit, unitPrice, vatRate, discountPct })));

  return (
    <div className="quote-form">
      {/* Müşteri kartı ana formun dışında: müşteri arama kendi formuyla çalışır; elle girilen alanlar form="qf" ile ana forma bağlı. */}
      <div className="card">
        <h2 style={{ margin: "0 0 8px" }}>Müşteri</h2>
        {customer ? (
          <div className="row-between"><span><b>{customer.name}</b> <span className="small muted">{customer.info}</span></span></div>
        ) : null}
        {picker}
        {!customer && !order ? (
          <div className="form-grid" style={{ marginTop: 10 }}>
            <p className="small muted wide">Kayıtlı değilse elle yazın:</p>
            <label className="f">Müşteri / firma adı<input form="qf" name="mName" defaultValue={init.manual?.name ?? ""} /></label>
            <label className="f">Telefon<input form="qf" name="mPhone" defaultValue={init.manual?.phone ?? ""} inputMode="tel" /></label>
            <label className="f wide">Adres<input form="qf" name="mAddress" defaultValue={init.manual?.address ?? ""} /></label>
            <label className="f">Vergi dairesi / no (isteğe bağlı)<input form="qf" name="mTax" defaultValue={init.manual?.tax ?? ""} /></label>
          </div>
        ) : null}
        {!customer && order ? <p className="small muted" style={{ marginTop: 8 }}>Sipariş kayıtlı bir müşteriye açılır.</p> : null}
        {customer && items.some((i) => i.source !== "Ürün kartı" && i.source !== "Hizmet") ? <p className="small muted" style={{ marginTop: 6 }}>Ürün fiyatları bu müşterinin fiyat listesinden gelir.</p> : null}
      </div>

      <form id="qf" action={action}>
      {init.id ? <input type="hidden" name="id" value={init.id} /> : null}
      {init.quoteId ? <input type="hidden" name="quoteId" value={init.quoteId} /> : null}
      <input type="hidden" name="lines" value={payload} />
      <input type="hidden" name="vatMode" value={incl ? "INCL" : "EXCL"} />
      {customer ? <input type="hidden" name="customerId" value={customer.id} /> : null}
      <div className="card">
        <h2 style={{ margin: "0 0 8px" }}>{order ? "Sipariş" : "Teklif"}</h2>
        <div className="form-grid">
          {order ? (
            <>
              <label className="f">Sipariş tarihi<input type="date" name="date" defaultValue={init.date} required /></label>
              <label className="f">Teslim tarihi<input type="date" name="deliveryDate" defaultValue={init.deliveryDate ?? ""} /></label>
              <label className="f">Depo (sevk)<select name="warehouseId" defaultValue={init.warehouseId ?? ""}><option value="">Ana depo</option>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
              <label className="f wide">Sevk adresi<input name="shipAddress" list="ship-addr" defaultValue={init.shipAddress ?? addresses[0] ?? ""} /></label>
              {addresses.length ? <datalist id="ship-addr">{addresses.map((a) => <option key={a} value={a} />)}</datalist> : null}
            </>
          ) : (
            <>
              <label className="f wide">Konu<input name="subject" defaultValue={init.subject} placeholder="Örn. Su arıtma cihazı teklifi" /></label>
              <label className="f">Geçerlilik tarihi<input type="date" name="validUntil" defaultValue={init.validUntil} /></label>
              <label className="f">Durum<select name="status" defaultValue={init.status}>{Object.entries(QUOTE_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
            </>
          )}
          {projects.length ? <label className="f">Proje<select name="projectId" defaultValue={init.projectId ?? ""}><option value="">Projeye bağlı değil</option>{projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label> : null}
          <div className="f">Fiyatlar
            <span className="seg">
              <button type="button" className={incl ? "on" : ""} onClick={() => setIncl(true)}>KDV dahil</button>
              <button type="button" className={!incl ? "on" : ""} onClick={() => setIncl(false)}>KDV hariç</button>
            </span>
          </div>
          <label className="f">Para birimi<select name="currency" value={cur} onChange={(e) => changeCur(e.target.value)}>{DOC_CURRENCIES.map((c) => <option key={c} value={c}>{c === "TRY" ? "TL" : c}</option>)}</select></label>
          {cur !== "TRY" ? <label className="f">Kur (1 {cur} = ? TL)<input name="fxRate" type="number" step="0.0001" min="0" value={rate} onChange={(e) => setRate(e.target.value)} required /></label> : null}
          {!order ? <label className="f"><span><input type="checkbox" name="showImages" defaultChecked={init.showImages} /> PDF&apos;te ürün görselleri</span></label> : null}
        </div>
      </div>

      <div className="card">
        <h2 style={{ margin: "0 0 8px" }}>Ürün ve hizmetler</h2>
        <div className="quote-add">
          <div className="quote-search">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kayıtlı ürün ekle..." onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (matches[0]) add(matches[0]); } }} />
            {matches.length ? (
              <div className="quote-matches">
                {matches.map((m) => <button type="button" key={m.kind + m.id} onClick={() => add(m)}><span>{m.name}{m.code ? <span className="muted"> · {m.code}</span> : null}{m.kind === "S" ? <span className="muted"> · hizmet</span> : null}{m.source !== "Ürün kartı" && m.source !== "Hizmet" ? <span className="muted"> · {m.source}</span> : null}</span><b>{money(m.price, m.currency)}{m.discountPct ? <span className="muted"> −%{m.discountPct}</span> : null}</b></button>)}
              </div>
            ) : q.trim().length >= 2 ? <div className="quote-matches"><span className="small muted" style={{ padding: 8 }}>Eşleşen ürün yok</span></div> : null}
          </div>
          <UrunBul onPick={(id) => { const it = items.find((x) => x.kind === "P" && x.id === id); if (!it) return false; add(it); }} />
          <button type="button" onClick={() => add()}>Özel satır</button>
        </div>
        {warn ? <div className="flash err">{warn}</div> : null}
        {!rows.length ? <div className="empty">Henüz satır yok. Kayıtlı ürün arayın ya da özel satır ekleyin (montaj, nakliye gibi).</div> : null}
        <ol className="quote-lines">
          {rows.map((r, i) => {
            const c = calc.rows[i] ?? lineCalc(r, incl);
            return (
              <li key={r.key} className={`quote-line${drag === i ? " dragging" : ""}`}
                onDragOver={(e) => { if (drag !== null) e.preventDefault(); }}
                onDrop={(e) => { e.preventDefault(); if (drag !== null) moveTo(drag, i); setDrag(null); }}>
                <span className="ql-handle" draggable title="Sürükleyerek sırasını değiştirin" aria-hidden
                  onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(i)); setDrag(i); }}
                  onDragEnd={() => setDrag(null)}>⠿</span>
                <div className="ql-main">
                  <label className="f">Ürün / hizmet adı<input value={r.name} onChange={(e) => set(r.key, { name: e.target.value })} required /></label>
                  <label className="f">Açıklama / teknik bilgi (isteğe bağlı)<input value={r.description ?? ""} onChange={(e) => set(r.key, { description: e.target.value })} /></label>
                  <span className="small muted">{r.label}</span>
                </div>
                <div className="ql-nums">
                  <label className="f">Adet<input type="number" step="any" min="0" value={r.quantity} onChange={(e) => set(r.key, { quantity: Number(e.target.value) })} /></label>
                  <label className="f">Birim<input value={r.unit ?? ""} onChange={(e) => set(r.key, { unit: e.target.value })} /></label>
                  <label className="f">Birim fiyat ({cur === "TRY" ? "TL" : cur}, {incl ? "KDV dahil" : "KDV hariç"})<input type="number" step="0.01" min="0" value={r.unitPrice} onChange={(e) => set(r.key, { unitPrice: Number(e.target.value) })} /></label>
                  <label className="f">KDV<select value={r.vatRate} onChange={(e) => set(r.key, { vatRate: Number(e.target.value) })}>{[...new Set([...vatRates, r.vatRate])].map((v) => <option key={v} value={v}>%{v}</option>)}</select></label>
                  <label className="f">İnd. %<input type="number" step="0.01" min="0" max="100" value={r.discountPct} onChange={(e) => set(r.key, { discountPct: Number(e.target.value) })} /></label>
                  <div className="f">Tutar<b className="ql-amount">{fmt(c.amount)}</b></div>
                  <div className="ql-ops">
                    <button type="button" className="sm" title="Yukarı" onClick={() => move(i, -1)} disabled={i === 0}>↑</button>
                    <button type="button" className="sm" title="Aşağı" onClick={() => move(i, 1)} disabled={i === rows.length - 1}>↓</button>
                    <button type="button" className="sm danger" title="Satırı sil" onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))}>Sil</button>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="card">
        <div className="form-grid">
          <label className="f wide">Ödeme koşulları<textarea name="paymentTerms" rows={2} defaultValue={init.paymentTerms} placeholder="Örn. %30 peşin, kalanı teslimde" /></label>
          <label className="f wide">Teslimat koşulları<textarea name="deliveryTerms" rows={2} defaultValue={init.deliveryTerms} placeholder="Örn. Siparişten sonra 5 iş günü, montaj dahil" /></label>
          {!order ? <label className="f wide">Garanti koşulları<textarea name="warrantyTerms" rows={2} defaultValue={init.warrantyTerms} placeholder="Örn. Cihaz 2 yıl garantili; filtreler sarf malzemesidir" /></label> : null}
          <label className="f wide">{order ? "Not" : "Diğer notlar (PDF altına yazılır)"}<textarea name="notes" rows={3} defaultValue={init.notes} /></label>
          {order ? (
            <label className="f">Genel indirim ({cur === "TRY" ? "TL" : cur}, toplamdan düşülür)<input type="number" name="generalDiscount" step="0.01" min="0" value={disc} onChange={(e) => setDisc(Number(e.target.value) || 0)} /></label>
          ) : (
            <label className="f">Genel iskonto %
              <input name="generalDiscountPct" inputMode="decimal" value={keepOld ? "" : pctTxt} placeholder={keepOld ? "Eski teklif: tutar olarak girilmiş" : "0"} onChange={(e) => { setTouched(true); setPctTxt(e.target.value); }} aria-invalid={!!pctOk.err} />
              {keepOld ? <input type="hidden" name="generalDiscount" value={init.generalDiscount} /> : null}
              {pctOk.err && !keepOld ? <span className="small neg">{pctOk.err}</span> : null}
            </label>
          )}
          <div className="quote-totals">
            <div><span>Ara toplam (KDV hariç)</span><b>{fmt(calc.subtotal)}</b></div>
            <div><span>KDV</span><b>{fmt(calc.vat)}</b></div>
            {calc.discount ? <div><span>{order ? "Genel indirim" : keepOld ? "Genel iskonto" : `Genel iskonto (%${(pctOk.pct ?? 0).toLocaleString("tr-TR")})`}</span><b>−{fmt(calc.discount)}</b></div> : null}
            <div className="grand"><span>Genel toplam</span><b>{fmt(calc.total)}</b></div>
            {cur !== "TRY" && Number(rate) > 0 ? <div className="small muted"><span>TL karşılığı</span><span>{money(calc.total * Number(rate))}</span></div> : null}
          </div>
        </div>
      </div>

      <div className="quote-bar">
        <span>{rows.length} satır · {fmt(calc.total)}</span>
        <button className="primary" disabled={!rows.length || (order && !customer)}>{order ? (init.id ? "Siparişi kaydet" : "Siparişi oluştur") : init.id ? "Kaydet ve PDF'e git" : "Teklifi oluştur"}</button>
      </div>
      </form>
    </div>
  );
}
