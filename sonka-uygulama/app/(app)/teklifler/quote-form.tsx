"use client";
import { useMemo, useState } from "react";
import { quoteCalc, lineCalc, VAT_RATES, QUOTE_STATUS, type QLine } from "@/lib/quoteCalc";

export type PickItem = { id: string; kind: "P" | "S"; name: string; code: string | null; unit: string | null; price: number; vatRate: number; incl: boolean };
type Row = QLine & { key: number; label: string };

const tl = (v: number) => "₺" + v.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
let seq = 1;

export function QuoteForm({ action, items, init, customer, picker }: {
  action: (fd: FormData) => void; items: PickItem[]; customer: { id: string; name: string; info: string } | null; picker: React.ReactNode;
  init: { id?: string; subject: string; validUntil: string; incl: boolean; status: string; notes: string; generalDiscount: number; manual: { name: string; phone: string; address: string; tax: string } | null; lines: (QLine & { label?: string })[] };
}) {
  const [incl, setIncl] = useState(init.incl);
  const [rows, setRows] = useState<Row[]>(init.lines.map((l) => ({ ...l, key: seq++, label: l.label ?? (l.productId ? "Kayıtlı ürün" : "Özel satır") })));
  const [disc, setDisc] = useState(init.generalDiscount);
  const [q, setQ] = useState("");
  const calc = useMemo(() => quoteCalc(rows, incl, disc), [rows, incl, disc]);
  const matches = q.trim().length >= 2 ? items.filter((i) => `${i.name} ${i.code ?? ""}`.toLocaleLowerCase("tr").includes(q.trim().toLocaleLowerCase("tr"))).slice(0, 8) : [];

  const set = (k: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === k ? { ...r, ...patch } : r)));
  const [drag, setDrag] = useState<number | null>(null);
  const moveTo = (from: number, to: number) => setRows((rs) => { if (from === to || from < 0 || to < 0 || from >= rs.length || to >= rs.length) return rs; const a = [...rs]; const [x] = a.splice(from, 1); a.splice(to, 0, x); return a; });
  const move = (i: number, d: number) => setRows((rs) => { const a = [...rs]; const j = i + d; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a; });
  const add = (it?: PickItem) => {
    // Kayıtlı fiyatı seçilen moda (KDV dahil / hariç) çevir; ürün kartı değişmez.
    const price = it ? (it.incl === incl ? it.price : incl ? it.price * (1 + it.vatRate / 100) : it.price / (1 + it.vatRate / 100)) : 0;
    setRows((rs) => [...rs, { key: seq++, productId: it?.kind === "P" ? it.id : null, name: it?.name ?? "", description: "", quantity: 1, unit: it?.unit ?? "adet", unitPrice: Math.round(price * 100) / 100, vatRate: it?.vatRate ?? 20, discountPct: 0, label: it ? (it.kind === "P" ? it.name : "Hizmet") : "Özel satır" }]);
    setQ("");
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
        {!customer ? (
          <div className="form-grid" style={{ marginTop: 10 }}>
            <p className="small muted wide">Kayıtlı değilse elle yazın:</p>
            <label className="f">Müşteri / firma adı<input form="qf" name="mName" defaultValue={init.manual?.name ?? ""} /></label>
            <label className="f">Telefon<input form="qf" name="mPhone" defaultValue={init.manual?.phone ?? ""} inputMode="tel" /></label>
            <label className="f wide">Adres<input form="qf" name="mAddress" defaultValue={init.manual?.address ?? ""} /></label>
            <label className="f">Vergi dairesi / no (isteğe bağlı)<input form="qf" name="mTax" defaultValue={init.manual?.tax ?? ""} /></label>
          </div>
        ) : null}
      </div>

      <form id="qf" action={action}>
      {init.id ? <input type="hidden" name="id" value={init.id} /> : null}
      <input type="hidden" name="lines" value={payload} />
      <input type="hidden" name="vatMode" value={incl ? "INCL" : "EXCL"} />
      {customer ? <input type="hidden" name="customerId" value={customer.id} /> : null}
      <div className="card">
        <h2 style={{ margin: "0 0 8px" }}>Teklif</h2>
        <div className="form-grid">
          <label className="f wide">Konu<input name="subject" defaultValue={init.subject} placeholder="Örn. Su arıtma cihazı teklifi" /></label>
          <label className="f">Geçerlilik tarihi<input type="date" name="validUntil" defaultValue={init.validUntil} /></label>
          <div className="f">Fiyatlar
            <span className="seg">
              <button type="button" className={incl ? "on" : ""} onClick={() => setIncl(true)}>KDV dahil</button>
              <button type="button" className={!incl ? "on" : ""} onClick={() => setIncl(false)}>KDV hariç</button>
            </span>
          </div>
          <label className="f">Durum<select name="status" defaultValue={init.status}>{Object.entries(QUOTE_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        </div>
      </div>

      <div className="card">
        <h2 style={{ margin: "0 0 8px" }}>Ürün ve hizmetler</h2>
        <div className="quote-add">
          <div className="quote-search">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kayıtlı ürün ekle..." onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (matches[0]) add(matches[0]); } }} />
            {matches.length ? (
              <div className="quote-matches">
                {matches.map((m) => <button type="button" key={m.kind + m.id} onClick={() => add(m)}><span>{m.name}{m.code ? <span className="muted"> · {m.code}</span> : null}{m.kind === "S" ? <span className="muted"> · hizmet</span> : null}</span><b>{tl(m.price)}</b></button>)}
              </div>
            ) : q.trim().length >= 2 ? <div className="quote-matches"><span className="small muted" style={{ padding: 8 }}>Eşleşen ürün yok</span></div> : null}
          </div>
          <button type="button" onClick={() => add()}>Özel satır</button>
        </div>
        {!rows.length ? <div className="empty">Henüz satır yok. Kayıtlı ürün arayın ya da özel satır ekleyin.</div> : null}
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
                  <label className="f">Açıklama (isteğe bağlı)<input value={r.description ?? ""} onChange={(e) => set(r.key, { description: e.target.value })} /></label>
                  <span className="small muted">{r.label}</span>
                </div>
                <div className="ql-nums">
                  <label className="f">Adet<input type="number" step="any" min="0" value={r.quantity} onChange={(e) => set(r.key, { quantity: Number(e.target.value) })} /></label>
                  <label className="f">Birim<input value={r.unit ?? ""} onChange={(e) => set(r.key, { unit: e.target.value })} /></label>
                  <label className="f">Birim fiyat ({incl ? "KDV dahil" : "KDV hariç"})<input type="number" step="0.01" min="0" value={r.unitPrice} onChange={(e) => set(r.key, { unitPrice: Number(e.target.value) })} /></label>
                  <label className="f">KDV<select value={r.vatRate} onChange={(e) => set(r.key, { vatRate: Number(e.target.value) })}>{VAT_RATES.map((v) => <option key={v} value={v}>%{v}</option>)}</select></label>
                  <label className="f">İnd. %<input type="number" step="0.01" min="0" max="100" value={r.discountPct} onChange={(e) => set(r.key, { discountPct: Number(e.target.value) })} /></label>
                  <div className="f">Tutar<b className="ql-amount">{tl(c.amount)}</b></div>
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
          <label className="f wide">Notlar ve koşullar (PDF altına yazılır)<textarea name="notes" rows={4} defaultValue={init.notes} /></label>
          <label className="f">Genel indirim (TL, toplamdan düşülür)<input type="number" name="generalDiscount" step="0.01" min="0" value={disc} onChange={(e) => setDisc(Number(e.target.value) || 0)} /></label>
          <div className="quote-totals">
            <div><span>Ara toplam (KDV hariç)</span><b>{tl(calc.subtotal)}</b></div>
            <div><span>KDV</span><b>{tl(calc.vat)}</b></div>
            {calc.discount ? <div><span>Genel indirim</span><b>−{tl(calc.discount)}</b></div> : null}
            <div className="grand"><span>Genel toplam</span><b>{tl(calc.total)}</b></div>
          </div>
        </div>
      </div>

      <div className="quote-bar">
        <span>{rows.length} satır · {tl(calc.total)}</span>
        <button className="primary" disabled={!rows.length}>{init.id ? "Kaydet ve PDF'e git" : "Teklifi oluştur"}</button>
      </div>
      </form>
    </div>
  );
}
