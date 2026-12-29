"use client";
import { pctAmount } from "@/lib/quoteCalc";
import { useEffect, useMemo, useRef, useState } from "react";
import { NoBankNote } from "@/components/bank-pick";
import { UrunBul, SeriBul } from "@/components/finder";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

export type PosItem = { id: string; kind: "P" | "S"; name: string; code: string | null; barcode: string | null; price: number; isDevice: boolean; stock: number | null; track?: string | null };
type Line = { key: string; id: string; kind: "P" | "S"; name: string; quantity: number; unitPrice: number; discPct: number; isDevice: boolean; stock: number | null; track?: string | null; serials?: string };
type Pay = { k: number; method: "CASH" | "CARD" | "TRANSFER"; amount: number; bankId: string; installments?: number };

// [MÜŞTERİ 2026-12-29] iskonto yüzde: sepet anahtarı v2. v1 sepetindeki TL indirim yüzdeye çevrilerek yüklenir (yüzde sanılmaz).
const CART = "satis.sepet.v2", CART_V1 = "satis.sepet.v1";
const disc = (l: { quantity: number; unitPrice: number; discPct: number }) => pctAmount(l.quantity * Math.round(l.unitPrice * 100) / 100, l.discPct);
const tl = (v: number) => "₺" + v.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const r2 = (v: number) => Math.round(v * 100) / 100;
let pk = 1;

export function ClearCart() {
  useEffect(() => { try { localStorage.removeItem(CART); localStorage.removeItem(CART_V1); } catch { /* */ } }, []);
  return null;
}

export function SalePos({ action, items, banks, canAddBank, customer }: {
  action: (fd: FormData) => void; items: PosItem[]; banks: { id: string; name: string }[]; canAddBank: boolean;
  customer: { id: string; name: string } | null;
}) {
  const [lines, setLines] = useState<Line[]>([]);
  const [pays, setPays] = useState<Pay[]>([]);
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const loaded = useRef(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const s = localStorage.getItem(CART);
      const old = s ? null : localStorage.getItem(CART_V1);
      const ls: Line[] = s ? JSON.parse(s) : old ? (JSON.parse(old) as (Line & { discount?: number })[]).map(({ discount, ...l }) => {
        const g = l.quantity * l.unitPrice;
        return { ...l, discPct: discount && g > 0 ? Math.min(100, Math.round((discount / g) * 10000) / 100) : 0 };
      }) : [];
      if (old) localStorage.removeItem(CART_V1);
      setLines(ls.filter((l) => items.some((i) => i.id === l.id && i.kind === l.kind)));
    } catch { /* */ }
    loaded.current = true;
    input.current?.focus();
  }, [items]);
  useEffect(() => { if (loaded.current) try { localStorage.setItem(CART, JSON.stringify(lines)); } catch { /* */ } }, [lines]);

  const total = useMemo(() => r2(lines.reduce((a, l) => a + r2(l.quantity * r2(l.unitPrice) - disc(l)), 0)), [lines]);
  const discTotal = r2(lines.reduce((a, l) => a + disc(l), 0));
  const paid = r2(pays.reduce((a, p) => a + (p.amount || 0), 0));
  const rest = r2(total - paid);
  const term = q.trim().toLocaleLowerCase("tr");
  const matches = term.length >= 2 ? items.filter((i) => `${i.name} ${i.code ?? ""} ${i.barcode ?? ""}`.toLocaleLowerCase("tr").includes(term)).slice(0, 8) : [];

  const add = (it: PosItem) => {
    setLines((ls) => {
      const ex = ls.find((l) => l.id === it.id && l.kind === it.kind);
      if (ex) return ls.map((l) => (l === ex ? { ...l, quantity: l.quantity + 1 } : l));
      return [...ls, { key: `${it.kind}${it.id}${Date.now()}`, id: it.id, kind: it.kind, name: it.name, quantity: 1, unitPrice: it.price, discPct: 0, isDevice: it.isDevice, stock: it.stock, track: it.track ?? null, serials: "" }];
    });
    setQ(""); setMsg(null); input.current?.focus();
  };
  const onEnter = () => {
    const exact = items.find((i) => i.barcode && i.barcode === q.trim()) ?? items.find((i) => i.code && i.code.toLocaleLowerCase("tr") === term);
    if (exact) return add(exact);
    if (matches.length === 1) return add(matches[0]);
    if (!matches.length) setMsg("Bu barkod / adla ürün bulunamadı");
  };
  const set = (key: string, patch: Partial<Line>) => setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  const all = (method: Pay["method"]) => setPays([{ k: pk++, method, amount: total, bankId: banks[0]?.id ?? "" }]);
  const setPay = (k: number, patch: Partial<Pay>) => setPays((ps) => ps.map((p) => (p.k === k ? { ...p, ...patch } : p)));

  const lineJson = JSON.stringify(lines.map((l) => ({ productId: l.kind === "P" ? l.id : null, serviceId: l.kind === "S" ? l.id : null, quantity: l.quantity, unitPrice: l.unitPrice, discountPct: l.discPct, serials: l.track ? l.serials ?? "" : null })));
  const payJson = JSON.stringify(pays.map((p) => ({ method: p.method, amount: p.amount, installments: p.method === "CARD" ? p.installments ?? 1 : 1, bankId: p.method === "CASH" ? null : p.bankId })));
  const blocked = !lines.length ? "Sepet boş" : paid - total > 0.009 ? "Alınan tutar toplamdan fazla" : !customer && rest > 0.009 ? "Müşteri seçilmeden borç bırakılamaz" : null;

  return (
    <KeepForm action={action} className="pos-grid" data-offline="sale" data-offline-block={blocked ?? undefined} data-offline-summary={customer?.name ?? "Satış (müşteri seçilmedi)"} onSubmit={(e) => { if (blocked) { e.preventDefault(); setMsg(blocked); } }}>
      <input type="hidden" name="lines" value={lineJson} />
      <input type="hidden" name="payments" value={payJson} />
      {customer ? <input type="hidden" name="customerId" value={customer.id} /> : null}
      <div className="pos-left">
        <div className="card">
          <h2 style={{ margin: "0 0 8px" }}>Ürün ekle</h2>
          <div className="finder-row">
            <div className="quote-search" style={{ maxWidth: "none", flex: 1 }}>
              <input ref={input} value={q} onChange={(e) => { setQ(e.target.value); setMsg(null); }} placeholder="Barkodu okutun ya da ürün / hizmet adını yazın" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); onEnter(); } }} />
              {matches.length ? (
                <div className="quote-matches">
                  {matches.map((m) => <button type="button" key={m.kind + m.id} onClick={() => add(m)}><span>{m.name}{m.code ? <span className="muted"> · {m.code}</span> : null}{m.kind === "S" ? <span className="muted"> · hizmet</span> : m.stock != null ? <span className={m.stock <= 0 ? "neg" : "muted"}> · stok {m.stock.toLocaleString("tr-TR")}</span> : null}</span><b>{tl(m.price)}</b></button>)}
                </div>
              ) : null}
            </div>
            <UrunBul onPick={(id) => { const it = items.find((x) => x.kind === "P" && x.id === id); if (!it) return false; add(it); }} />
          </div>
          {msg ? <p className="small neg" style={{ marginTop: 6 }}>{msg}</p> : null}
        </div>
        <div className="card">
          {!lines.length ? <div className="empty">Sepet boş. Barkod okutun ya da ürün adını yazın.</div> : (
            <table className="table stack">
              <thead><tr><th>Ürün / hizmet</th><th>Miktar</th><th>Birim fiyat</th><th>İskonto %</th><th className="r">Tutar</th><th /></tr></thead>
              <tbody>
                {lines.map((l) => (
                  <tr key={l.key}>
                    <td>
                      {l.name}
                      {l.kind === "P" && l.stock != null && l.stock < l.quantity ? <div className="small neg">Depoda {l.stock.toLocaleString("tr-TR")} var; satış depoyu eksiye düşürür</div> : null}
                      {l.track ? <label className="small" style={{ display: "block" }}>{l.track === "SERI" ? `Seri no (${l.quantity} adet)` : "Lot no"} <span className="finder-row"><textarea value={l.serials ?? ""} onChange={(e) => set(l.key, { serials: e.target.value })} rows={1} placeholder={l.track === "SERI" ? "Virgül ya da satırla ayırın" : "Tek lot numarası"} style={{ width: 220, verticalAlign: "middle" }} /><span className="finder-host"><SeriBul getProduct={() => l.id} getWarehouse={() => document.querySelector<HTMLSelectElement>('form select[name="warehouseId"]')?.value} value={() => l.serials ?? ""} onChange={(v) => set(l.key, { serials: v })} /></span></span></label> : null}
                      {l.isDevice ? (customer ? <div className="small muted">Müşterinin cihazlarına eklenir</div> : <div className="small muted">Cihaz olarak eklemek için müşteri seçin</div>) : null}
                    </td>
                    <td data-label="Miktar"><span className="qty"><button type="button" className="sm" onClick={() => set(l.key, { quantity: Math.max(1, l.quantity - 1) })}>−</button><NumInput kind="qty" min="0" value={l.quantity} onValue={(v) => set(l.key, { quantity: Number(v) })} /><button type="button" className="sm" onClick={() => set(l.key, { quantity: l.quantity + 1 })}>+</button></span></td>
                    <td data-label="Birim fiyat"><NumInput kind="price" min="0" value={l.unitPrice} onValue={(v) => set(l.key, { unitPrice: Number(v) })} style={{ width: 110 }} /></td>
                    <td data-label="İskonto %"><NumInput kind="pct" min="0" max="100" value={l.discPct} onValue={(v) => set(l.key, { discPct: Math.min(100, Math.max(0, Number(v) || 0)) })} style={{ width: 80 }} aria-label={`${l.name} iskonto yüzdesi`} />{disc(l) ? <div className="small muted">−{tl(disc(l))}</div> : null}</td>
                    <td className="r" data-label="Tutar">{tl(r2(l.quantity * r2(l.unitPrice) - disc(l)))}</td>
                    <td><button type="button" className="sm danger" title="Sil" onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))}>Sil</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
      <aside className="card pos-right">
        {discTotal ? <div className="small muted" style={{ textAlign: "right" }}>İskonto: −{tl(discTotal)}</div> : null}
        <div className="pos-total"><span>Toplam (KDV dahil)</span><b>{tl(total)}</b></div>
        <div className="actions">
          <button type="button" onClick={() => all("CASH")} disabled={!total}>Tamamı nakit</button>
          <button type="button" onClick={() => all("CARD")} disabled={!total || !banks.length}>Tamamı kart</button>
          <button type="button" onClick={() => all("TRANSFER")} disabled={!total || !banks.length}>Havale</button>
        </div>
        {banks.length ? null : <NoBankNote canAdd={canAddBank} />}
        {pays.map((p) => (
          <div key={p.k} className="pos-pay">
            <select value={p.method} onChange={(e) => setPay(p.k, { method: e.target.value as Pay["method"] })}>
              <option value="CASH">Nakit</option>
              <option value="CARD" disabled={!banks.length}>Kart</option>
              <option value="TRANSFER" disabled={!banks.length}>Havale</option>
            </select>
            {p.method === "CARD" ? <select value={p.installments ?? 1} onChange={(e) => setPay(p.k, { installments: Number(e.target.value) })} title="Taksit">{[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((x) => <option key={x} value={x}>{x === 1 ? "Peşin" : `${x} taksit`}</option>)}</select> : null}
            {p.method !== "CASH" ? <select value={p.bankId} title="Banka hesabı" onChange={(e) => setPay(p.k, { bankId: e.target.value })}>{banks.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select> : null}
            <NumInput kind="money" min="0" value={p.amount} onValue={(v) => setPay(p.k, { amount: Number(v) || 0 })} />
            <button type="button" className="sm danger" onClick={() => setPays((ps) => ps.filter((x) => x.k !== p.k))}>Sil</button>
          </div>
        ))}
        <button type="button" className="sm" onClick={() => setPays((ps) => [...ps, { k: pk++, method: "CASH", amount: Math.max(0, rest), bankId: banks[0]?.id ?? "" }])} disabled={!total}>+ Parçalı ödeme ekle</button>
        <div className="pos-sum">
          <div><span>Alınan</span><b>{tl(paid)}</b></div>
          <div><span>Kalan (müşteri borcu)</span><b className={rest > 0.009 ? "neg" : ""}>{tl(Math.max(0, rest))}</b></div>
        </div>
        {!customer && rest > 0.009 && lines.length ? <p className="small neg">Müşteri seçilmeden borç bırakılamaz; tamamını tahsil edin ya da müşteri seçin.</p> : null}
        <label className="f">Not<input name="note" placeholder="Ör. montaj randevusu cumartesi" /></label>
        <button className="primary" style={{ width: "100%" }}>Satışı tamamla</button>
      </aside>
    </KeepForm>
  );
}
