"use client";
// İnternetsiz işlemler ekranı. Okuma verisi telefondan (lib/offline-store.ts), kayıtlar sıraya alınır ve
// internet gelince /api/cevrimdisi/gonder ile ekrandaki formların kullandığı sunucu işlemine gider (lib/offline.ts).
// Yeni tür eklerken: lib/offline.ts OFFLINE_KINDS + burada form + lib/offline-store.ts KIND_LABEL.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CHANGED, enqueue, flush, getSnapshot, qAll, qDel, qPut, refreshSnapshot, sentList, type QItem, type SentItem, type Snapshot } from "@/lib/offline-store";

type Cust = Snapshot["customers"][number] & { pending?: boolean };
type Fields = Record<string, string>;
type SaveFn = (kind: string, summary: string, fields: Fields) => Promise<void>;

const tl = (v: number) => "₺" + v.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const when = (iso: string) => new Date(iso).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });
const num = (v: string | undefined) => { const x = Number(String(v ?? "").replace(",", ".")); return Number.isFinite(x) ? x : 0; };
const r2 = (v: number) => Math.round(v * 100) / 100;
const digits = (s: string | null | undefined) => (s ?? "").replace(/\D/g, "").replace(/^(90|0)/, "");
const fold = (s: string) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i");

const TABS = [
  { k: "sale", label: "Satış" },
  { k: "cariTahsilat", label: "Tahsilat" },
  { k: "customer", label: "Yeni müşteri" },
  { k: "workOrder", label: "İş emri" },
  { k: "customerNote", label: "Müşteri notu" },
  { k: "task", label: "Görev" },
  { k: "stock", label: "Stok hareketi" },
] as const;

export function OfflineApp({ userId, userName, isTech, impersonating, iller }: { userId: string; userName: string; isTech: boolean; impersonating: boolean; iller: readonly string[] }) {
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [queue, setQueue] = useState<QItem[]>([]);
  const [sent, setSent] = useState<SentItem[]>([]);
  const [online, setOnline] = useState(true);
  const [tab, setTab] = useState<string>("");
  const [edit, setEdit] = useState<QItem | null>(null);
  const [toast, setToast] = useState<{ ok: boolean; m: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const say = (m: string, ok = true) => { setToast({ ok, m }); setTimeout(() => setToast(null), 5000); };
  const reload = useCallback(async () => {
    try { setQueue((await qAll()).filter((q) => q.userId === userId)); } catch { /* */ }
    setSent(sentList());
    try { const s = await getSnapshot(); setSnap(s && s.user.id === userId ? s : null); } catch { /* */ }
    setLoaded(true);
  }, [userId]);

  useEffect(() => {
    reload();
    setOnline(navigator.onLine);
    const a = () => setOnline(true), b = () => setOnline(false);
    window.addEventListener("online", a); window.addEventListener("offline", b); window.addEventListener(CHANGED, reload);
    return () => { window.removeEventListener("online", a); window.removeEventListener("offline", b); window.removeEventListener(CHANGED, reload); };
  }, [reload]);

  const allow = snap?.allow;
  const tabs = TABS.filter((t) => allow?.[t.k as keyof NonNullable<typeof allow>]);
  const cur = tab && tabs.some((t) => t.k === tab) ? tab : tabs[0]?.k ?? "";

  // Seçicilerde telefonda açılan (henüz gönderilmemiş) ve az önce gönderilen müşteriler de görünür
  const customers: Cust[] = useMemo(() => {
    const base = snap?.customers ?? [];
    const known = new Set(base.map((c) => c.id));
    const extra: Cust[] = [];
    for (const q of queue) if (q.kind === "customer") extra.push({ id: `tmp:${q.clientId}`, name: q.fields.name, phone: digits(q.fields.phone) || null, phone2: null, no: null, addresses: [], devices: [], pending: true });
    for (const s of sent) if (s.kind === "customer" && s.entityId && !known.has(s.entityId)) extra.push({ id: s.entityId, name: s.summary, phone: null, phone2: null, no: null, addresses: [], devices: [] });
    return [...extra, ...base];
  }, [snap, queue, sent]);

  // Çift dokunuşta aynı işlem iki kez sıraya girmesin
  const saving = useRef(false);
  const save: SaveFn = async (kind, summary, fields) => {
    if (saving.current) return;
    saving.current = true;
    try { await enqueue(userId, kind, summary, fields, edit?.clientId); } finally { saving.current = false; }
    setEdit(null);
    say(navigator.onLine ? "Kaydedildi, gönderiliyor…" : "Telefona kaydedildi; internet gelince gönderilecek");
    reload();
  };

  async function syncNow() {
    setBusy(true);
    try {
      const r = await flush(userId);
      if (r.auth) say("Oturum kapanmış. Kayıtlar telefonda duruyor; giriş yapınca gönderilir.", false);
      const s = await refreshSnapshot();
      if (!s) say("Veriler güncellenemedi; internet bağlantısını kontrol edin.", false);
      else if (!r.auth) say(`Veriler güncellendi${r.sent ? `, ${r.sent} işlem gönderildi` : ""}${r.failed ? `, ${r.failed} işlem gönderilemedi` : ""}`, !r.failed);
    } finally { setBusy(false); reload(); }
  }

  if (impersonating) return <div className="card">Başka kullanıcı olarak görüntülerken internetsiz işlem yapılmaz.</div>;
  const pend = queue.filter((q) => q.state !== "failed"), failed = queue.filter((q) => q.state === "failed");

  return (
    <div className="saha">
      <div className="card saha-bar">
        <span className={`badge ${online ? "b-COMPLETED" : "b-CANCELLED"}`}>{online ? "İnternet var" : "İnternet yok, işlem yapmaya devam edebilirsiniz"}</span>
        <span className="small">{snap ? `Veriler: ${when(snap.at)}` : "Veriler telefona henüz kaydedilmedi"}</span>
        <button className="sm" onClick={syncNow} disabled={!online || busy}>{busy ? "Güncelleniyor…" : "Verileri güncelle ve gönder"}</button>
        {pend.length ? <span className="small warn">{pend.length} işlem sırada</span> : null}
        {failed.length ? <span className="small" style={{ color: "var(--bad)" }}>{failed.length} işlem gönderilemedi</span> : null}
        {isTech ? <Link className="btn sm" href="/saha">Saha ekranı (işlerim)</Link> : null}
      </div>
      {toast ? <div className={`flash ${toast.ok ? "ok" : "err"}`} role="status">{toast.m}</div> : null}

      {queue.length ? (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Telefonda bekleyenler</h3>
          {queue.map((q) => (
            <div key={q.clientId} className="cd-q">
              <div>
                <b>{q.label}</b> · {q.summary} <span className="small muted">{when(q.createdAt)}</span>
                <div className="small">
                  {q.state === "failed" ? <><span className="badge b-CANCELLED">Gönderilemedi</span> {q.error}</>
                    : q.state === "waiting" ? <><span className="badge b-POSTPONED">Bekliyor</span> {q.error}</>
                    : <><span className="badge b-POSTPONED">Sırada</span> İnternet gelince gönderilecek.</>}
                </div>
              </div>
              <div className="actions">
                {q.state === "failed" ? <button className="sm" onClick={async () => { await qPut({ ...q, state: "pending", error: undefined }); if (navigator.onLine) await flush(userId); reload(); }}>Tekrar dene</button> : null}
                {q.state !== "pending" || !online ? <button className="sm" onClick={() => { setEdit(q); setTab(q.kind === "woCollect" ? "cariTahsilat" : q.kind); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Düzelt</button> : null}
                <button className="sm danger" onClick={async () => { if (confirm("Bu işlem telefondan silinsin mi? Gönderilmemiş bilgiler kaybolur.")) { await qDel(q.clientId); reload(); } }}>Sil</button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {!loaded ? null : !snap ? (
        <div className="card empty">
          İnternetsiz çalışmak için verilerin (müşteriler, ürünler, fiyatlar, stok) telefona bir kez kaydedilmesi gerekir.
          {online ? <div style={{ marginTop: 8 }}><button className="primary" onClick={syncNow} disabled={busy}>Verileri telefona kaydet</button></div> : " İnternet varken bu sayfayı açın."}
        </div>
      ) : !tabs.length ? (
        <div className="card empty">Rolünüzde internetsiz yapılabilen bir işlem yetkisi yok.</div>
      ) : (
        <div className="card">
          <div className="cd-tabs">{tabs.map((t) => <button key={t.k} className={`sm${cur === t.k ? " on" : ""}`} onClick={() => { setTab(t.k); setEdit(null); }}>{t.label}</button>)}</div>
          {edit ? <div className="flash err small">Düzeltiyorsunuz: {edit.label} · {edit.summary}. Kaydedince yeniden gönderilir. <button className="sm" onClick={() => setEdit(null)}>Vazgeç</button></div> : null}
          {cur === "sale" ? <SaleForm key={"s" + (edit?.clientId ?? "")} snap={snap} customers={customers} init={edit?.kind === "sale" ? edit.fields : undefined} save={save} /> : null}
          {cur === "cariTahsilat" ? <CollectForms key={"c" + (edit?.clientId ?? "")} snap={snap} customers={customers} edit={edit} queued={queue.filter((q) => q.kind === "woCollect").map((q) => q.fields.id)} save={save} /> : null}
          {cur === "customer" ? <CustomerForm key={"m" + (edit?.clientId ?? "")} customers={customers} iller={iller} init={edit?.kind === "customer" ? edit.fields : undefined} save={save} /> : null}
          {cur === "workOrder" ? <WorkOrderForm key={"w" + (edit?.clientId ?? "")} snap={snap} customers={customers} init={edit?.kind === "workOrder" ? edit.fields : undefined} save={save} /> : null}
          {cur === "customerNote" ? <NoteForm key={"n" + (edit?.clientId ?? "")} customers={customers} init={edit?.kind === "customerNote" ? edit.fields : undefined} save={save} /> : null}
          {cur === "task" ? <TaskForm key={"t" + (edit?.clientId ?? "")} customers={customers} init={edit?.kind === "task" ? edit.fields : undefined} save={save} /> : null}
          {cur === "stock" ? <StockForm key={"k" + (edit?.clientId ?? "")} snap={snap} init={edit?.kind === "stock" ? edit.fields : undefined} save={save} /> : null}
        </div>
      )}

      {sent.length ? (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Son gönderilenler</h3>
          {sent.slice(0, 10).map((s) => (
            <div key={s.clientId} className="cd-q"><div><span className="badge b-COMPLETED">Kaydedildi</span> <b>{s.label}</b> · {s.summary} <span className="small muted">{when(s.at)}</span></div>
              {s.path && s.entityId && online ? <Link className="btn sm" href={s.path}>Aç</Link> : null}</div>
          ))}
        </div>
      ) : null}
      {snap?.customersCut ? <p className="small muted">Müşteri sayısı çok olduğu için telefona ilk {snap.customers.length.toLocaleString("tr-TR")} müşteri kaydedildi.</p> : null}
      <p className="small muted">
        {userName} · İnternet gerektirenler: e-Fatura / e-Arşiv gönderimi, SMS, e-posta, online ödeme linki, Excel ve PDF, raporlar.
        Bunları kayıt gönderildikten sonra ilgili ekrandan yapın.
      </p>
    </div>
  );
}

// ───────────────────────── Ortak parçalar ─────────────────────────

function CustPick({ customers, value, onChange, optional }: { customers: Cust[]; value: string; onChange: (id: string) => void; optional?: string }) {
  const [q, setQ] = useState("");
  const sel = customers.find((c) => c.id === value);
  const hits = useMemo(() => {
    const t = q.trim();
    if (t.length < 2) return [];
    const f = fold(t), d = digits(t);
    return customers.filter((c) => fold(c.name).includes(f) || (d.length >= 3 && (digits(c.phone).includes(d) || digits(c.phone2).includes(d))) || (c.no != null && String(c.no) === t)).slice(0, 30);
  }, [q, customers]);
  if (sel) return (
    <div className="wide"><span>Müşteri: <b>{sel.name}</b> {sel.phone ? <span className="small muted">{sel.phone}</span> : null} {sel.pending ? <span className="badge b-POSTPONED">telefonda açıldı</span> : null}</span>{" "}
      <button type="button" className="sm" onClick={() => onChange("")}>Değiştir</button></div>
  );
  return (
    <div className="wide">
      <label className="f">Müşteri {optional ? <span className="small muted">({optional})</span> : null}<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ad, telefon ya da müşteri no yazın" /></label>
      {hits.length ? <div className="cd-list">{hits.map((c) => <button type="button" key={c.id} onClick={() => { onChange(c.id); setQ(""); }}><b>{c.name}</b> <span className="small muted">{[c.no ? `No ${c.no}` : "", c.phone ?? ""].filter(Boolean).join(" · ")}</span>{c.pending ? <span className="badge b-POSTPONED"> telefonda açıldı</span> : null}</button>)}</div>
        : q.trim().length >= 2 ? <div className="small muted">Bulunamadı. Yeni müşteriyse "Yeni müşteri" sekmesinden ekleyin.</div> : null}
    </div>
  );
}

function useErr() {
  const [err, setErr] = useState<string | null>(null);
  return { err, setErr, Err: () => (err ? <div className="flash err wide">{err}</div> : null) };
}

const custName = (customers: Cust[], id: string) => customers.find((c) => c.id === id)?.name ?? "";

// ───────────────────────── Satış ─────────────────────────

type Line = { key: string; kind: "P" | "S"; id: string; name: string; qty: string; price: string; disc: string; serials: string; track: string | null; isDevice: boolean; addAsDevice: boolean };

function SaleForm({ snap, customers, init, save }: { snap: Snapshot; customers: Cust[]; init?: Fields; save: SaveFn }) {
  const items = useMemo(() => [
    ...snap.products.map((p) => ({ kind: "P" as const, ...p })),
    ...snap.services.map((s) => ({ kind: "S" as const, id: s.id, name: s.name, code: null, barcode: null, unit: null, track: null, isDevice: false, price: s.price, saleStock: null })),
  ], [snap]);
  const [customerId, setCustomerId] = useState(init?.customerId ?? "");
  const [lines, setLines] = useState<Line[]>(() => {
    try {
      return (JSON.parse(init?.lines ?? "[]") as { productId?: string; serviceId?: string; quantity: number; unitPrice: number; discount: number; serials?: string; addAsDevice?: boolean }[]).map((l, i) => {
        const it = items.find((x) => x.id === (l.productId ?? l.serviceId));
        return { key: String(i), kind: l.productId ? "P" : "S", id: (l.productId ?? l.serviceId)!, name: it?.name ?? "(listede yok)", qty: String(l.quantity), price: String(l.unitPrice), disc: String(l.discount || ""), serials: l.serials ?? "", track: it?.track ?? null, isDevice: !!it?.isDevice, addAsDevice: !!l.addAsDevice };
      });
    } catch { return []; }
  });
  const initPays = (() => { try { return JSON.parse(init?.payments ?? "[]") as { method: string; amount: number; posDeviceId?: string; bankId?: string; installments?: number }[]; } catch { return []; } })();
  const pv = (m: string) => initPays.find((p) => p.method === m);
  const [cash, setCash] = useState(pv("CASH") ? String(pv("CASH")!.amount) : "");
  const [card, setCard] = useState(pv("CARD") ? String(pv("CARD")!.amount) : "");
  const [pos, setPos] = useState(pv("CARD")?.posDeviceId ?? snap.poses[0]?.id ?? "");
  const [inst, setInst] = useState(String(pv("CARD")?.installments ?? 1));
  const [tr, setTr] = useState(pv("TRANSFER") ? String(pv("TRANSFER")!.amount) : "");
  const [bank, setBank] = useState(pv("TRANSFER")?.bankId ?? snap.banks[0]?.id ?? "");
  const [note, setNote] = useState(init?.note ?? "");
  const [q, setQ] = useState("");
  const { setErr, Err } = useErr();

  const hits = useMemo(() => {
    const t = q.trim(); if (!t) return [];
    const f = fold(t);
    const exact = items.filter((x) => x.barcode === t || x.code === t);
    if (exact.length) return exact;
    return items.filter((x) => fold(x.name).includes(f) || (x.code && fold(x.code).includes(f))).slice(0, 25);
  }, [q, items]);
  const add = (x: (typeof items)[number]) => {
    setLines((ls) => {
      const ex = ls.find((l) => l.id === x.id && !l.track);
      if (ex) return ls.map((l) => (l === ex ? { ...l, qty: String(num(l.qty) + 1) } : l));
      return [...ls, { key: `${Date.now()}`, kind: x.kind, id: x.id, name: x.name, qty: "1", price: String(x.price), disc: "", serials: "", track: x.track, isDevice: x.isDevice, addAsDevice: x.isDevice }];
    });
    setQ("");
  };
  const upd = (k: string, p: Partial<Line>) => setLines((ls) => ls.map((l) => (l.key === k ? { ...l, ...p } : l)));
  const lineAmt = (l: Line) => r2(num(l.qty) * num(l.price) - num(l.disc));
  const total = r2(lines.reduce((a, l) => a + lineAmt(l), 0));
  const paid = r2(num(cash) + num(card) + num(tr));

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(null);
    if (!lines.length) return setErr("Sepet boş");
    for (const l of lines) {
      if (!(num(l.qty) > 0)) return setErr(`${l.name}: miktar sıfırdan büyük olmalı`);
      if (num(l.disc) < 0 || num(l.disc) > r2(num(l.qty) * num(l.price))) return setErr(`${l.name}: indirim satır tutarını aşamaz`);
    }
    if (paid - total > 0.009) return setErr(`Alınan (${tl(paid)}) toplamdan (${tl(total)}) fazla olamaz`);
    if (!customerId && total - paid > 0.009) return setErr("Perakende müşteriye borç bırakılamaz; tamamını tahsil edin ya da müşteri seçin");
    if (num(card) > 0 && !pos) return setErr("Kart ödemesi için POS cihazı seçin");
    if (num(tr) > 0 && !bank) return setErr("Havale için banka hesabı seçin");
    const pays = [
      num(cash) > 0 ? { method: "CASH", amount: r2(num(cash)) } : null,
      num(card) > 0 ? { method: "CARD", amount: r2(num(card)), posDeviceId: pos, installments: Number(inst) || 1 } : null,
      num(tr) > 0 ? { method: "TRANSFER", amount: r2(num(tr)), bankId: bank } : null,
    ].filter(Boolean);
    const out = lines.map((l) => ({ ...(l.kind === "P" ? { productId: l.id } : { serviceId: l.id }), quantity: num(l.qty), unitPrice: r2(num(l.price)), discount: r2(num(l.disc)), serials: l.serials, addAsDevice: l.addAsDevice && !!customerId }));
    await save("sale", `${custName(customers, customerId) || "Perakende"} · ${tl(total)}`, { customerId, lines: JSON.stringify(out), payments: JSON.stringify(pays), note });
    setLines([]); setCash(""); setCard(""); setTr(""); setNote(""); setCustomerId("");
  }

  return (
    <form className="form-grid" onSubmit={submit}>
      <CustPick customers={customers} value={customerId} onChange={setCustomerId} optional="boş bırakılırsa perakende" />
      <label className="f wide">Ürün / hizmet ekle<input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (hits.length === 1) add(hits[0]); } }} placeholder="Ad, stok kodu ya da barkod" /></label>
      {hits.length ? <div className="cd-list wide">{hits.map((x) => <button type="button" key={x.kind + x.id} onClick={() => add(x)}><b>{x.name}</b> <span className="small muted">{[x.code, tl(x.price), x.kind === "S" ? "hizmet" : x.saleStock != null ? `depoda ${x.saleStock.toLocaleString("tr-TR")}` : ""].filter(Boolean).join(" · ")}</span></button>)}</div> : null}
      <div className="wide">
        {lines.map((l) => {
          const p = l.kind === "P" ? snap.products.find((x) => x.id === l.id) : null;
          const low = p && p.saleStock != null && p.saleStock < num(l.qty);
          return (
            <div key={l.key}>
              <div className="cd-line">
                <div><b>{l.name}</b>{low ? <div className="small warn">Son bilinen stok {p!.saleStock}; satış yine kaydedilir, depo eksiye düşer</div> : null}</div>
                <input aria-label="Miktar" value={l.qty} inputMode="decimal" onChange={(e) => upd(l.key, { qty: e.target.value })} />
                <input aria-label="Birim fiyat" value={l.price} inputMode="decimal" onChange={(e) => upd(l.key, { price: e.target.value })} />
                <input aria-label="İndirim" placeholder="İndirim" value={l.disc} inputMode="decimal" onChange={(e) => upd(l.key, { disc: e.target.value })} />
                <button type="button" className="sm danger" onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))}>Çıkar</button>
              </div>
              {l.track ? <label className="f">Seri / lot numaraları<input value={l.serials} onChange={(e) => upd(l.key, { serials: e.target.value })} placeholder="Virgülle ayırın" /></label> : null}
              {l.isDevice && customerId ? <label className="small"><input type="checkbox" checked={l.addAsDevice} onChange={(e) => upd(l.key, { addAsDevice: e.target.checked })} /> Müşterinin cihazlarına ekle</label> : null}
            </div>
          );
        })}
        <div style={{ marginTop: 6 }}>Toplam: <b>{tl(total)}</b> · Alınan: <b>{tl(paid)}</b>{total - paid > 0.009 ? <> · Kalan borç: <b>{tl(r2(total - paid))}</b></> : null}</div>
      </div>
      <label className="f">Nakit<input value={cash} inputMode="decimal" onChange={(e) => setCash(e.target.value)} /></label>
      {snap.poses.length ? <>
        <label className="f">Kredi kartı<input value={card} inputMode="decimal" onChange={(e) => setCard(e.target.value)} /></label>
        <label className="f">POS<select value={pos} onChange={(e) => setPos(e.target.value)}>{snap.poses.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        <label className="f">Taksit<select value={inst} onChange={(e) => setInst(e.target.value)}>{[1, 2, 3, 4, 5, 6, 9, 12].map((x) => <option key={x} value={x}>{x === 1 ? "Peşin" : `${x} taksit`}</option>)}</select></label>
      </> : null}
      {snap.banks.length ? <>
        <label className="f">Havale / EFT<input value={tr} inputMode="decimal" onChange={(e) => setTr(e.target.value)} /></label>
        <label className="f">Banka<select value={bank} onChange={(e) => setBank(e.target.value)}>{snap.banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
      </> : null}
      <div className="wide actions"><button type="button" className="sm" onClick={() => setCash(String(r2(Math.max(0, total - num(card) - num(tr)))))}>Kalanı nakit al</button></div>
      <label className="f wide">Not<input value={note} onChange={(e) => setNote(e.target.value)} /></label>
      <p className="small muted wide">Satış numarası ve stok düşümü gönderildiğinde yapılır. Stok depo: {snap.saleWarehouse?.name ?? "tanımlı değil"}.</p>
      <Err />
      <div className="wide"><button className="primary">Satışı kaydet</button></div>
    </form>
  );
}

// ───────────────────────── Tahsilat ─────────────────────────

function CollectForms({ snap, customers, edit, queued, save }: { snap: Snapshot; customers: Cust[]; edit: QItem | null; queued: string[]; save: SaveFn }) {
  return (
    <>
      {snap.allow.cariTahsilat ? <CariCollect snap={snap} customers={customers} init={edit?.kind === "cariTahsilat" ? edit.fields : undefined} save={save} /> : null}
      {snap.allow.woCollect && snap.collect.length ? (
        <div style={{ marginTop: 16 }}>
          <h3>Tahsilat bekleyen işler</h3>
          {snap.collect.map((w) => {
            const init = edit?.kind === "woCollect" && edit.fields.id === w.id ? edit.fields : undefined;
            return queued.includes(w.id) && !init
              ? <div key={w.id} className="cd-q"><div><b>#{w.orderNo}</b> · {w.customer} <span className="badge b-POSTPONED">Tahsilat sırada</span></div></div>
              : <WoCollect key={w.id} w={w} snap={snap} init={init} save={save} />;
          })}
        </div>
      ) : null}
      {!snap.allow.cariTahsilat && !snap.collect.length ? <p className="muted">Size tahsilata gönderilmiş iş yok.</p> : null}
    </>
  );
}

function CariCollect({ snap, customers, init, save }: { snap: Snapshot; customers: Cust[]; init?: Fields; save: SaveFn }) {
  const [customerId, setCustomerId] = useState(init?.customerId ?? "");
  const [source, setSource] = useState(init?.source ?? snap.sources[0]?.id ?? "");
  const { setErr, Err } = useErr();
  return (
    <form className="form-grid" onSubmit={async (e) => {
      e.preventDefault(); setErr(null);
      const form = e.currentTarget;
      const f = new FormData(form);
      const amount = r2(num(String(f.get("amount"))));
      if (!customerId) return setErr("Müşteri seçin");
      if (!(amount > 0)) return setErr("Tutar sıfırdan büyük olmalı");
      if (!source) return setErr("Kasa, banka ya da POS seçin");
      await save("cariTahsilat", `${custName(customers, customerId)} · ${tl(amount)}`, { customerId, amount: String(amount), source, installments: String(f.get("installments") ?? "1"), date: init?.date ?? today(), note: String(f.get("note") ?? "") });
      form.reset(); setCustomerId("");
    }}>
      <CustPick customers={customers} value={customerId} onChange={setCustomerId} />
      <label className="f">Tutar (₺)<input name="amount" inputMode="decimal" defaultValue={init?.amount} required /></label>
      <label className="f">Kasa / banka / POS<select value={source} onChange={(e) => setSource(e.target.value)}>{snap.sources.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
      {source.startsWith("pos:") ? <label className="f">Taksit<select name="installments" defaultValue={init?.installments ?? "1"}>{[1, 2, 3, 4, 5, 6, 9, 12].map((x) => <option key={x} value={x}>{x === 1 ? "Peşin" : `${x} taksit`}</option>)}</select></label> : null}
      <label className="f wide">Açıklama<input name="note" defaultValue={init?.note} /></label>
      <p className="small muted wide">Tahsilat, yapıldığı günün tarihiyle müşterinin cari hesabına ve seçilen kasaya yazılır.</p>
      <Err />
      <div className="wide"><button className="primary">Tahsilatı kaydet</button></div>
    </form>
  );
}

function WoCollect({ w, snap, init, save }: { w: Snapshot["collect"][number]; snap: Snapshot; init?: Fields; save: SaveFn }) {
  const [method, setMethod] = useState(init?.paymentMethod ?? "CASH");
  const { setErr, Err } = useErr();
  return (
    <form className="form-grid" style={{ borderBottom: "1px solid var(--line-2)", paddingBottom: 10, marginBottom: 10 }} onSubmit={async (e) => {
      e.preventDefault(); setErr(null);
      const form = e.currentTarget;
      const f = new FormData(form);
      const amount = r2(num(String(f.get("amount"))));
      if (!(amount > 0)) return setErr("Tutar girin");
      if (amount - w.rem > 0.009) return setErr(`Kalan alacak ${tl(w.rem)}; daha fazlası alınamaz`);
      if (method === "OTHER" && !String(f.get("note") ?? "").trim()) return setErr("Diğer ödemede ne ile ödendiğini açıklamaya yazın");
      await save("woCollect", `#${w.orderNo} ${w.customer} · ${tl(amount)}`, { id: w.id, amount: String(amount), paymentMethod: method, posDeviceId: String(f.get("posDeviceId") ?? ""), bankId: String(f.get("bankId") ?? ""), installments: String(f.get("installments") ?? "1"), note: String(f.get("note") ?? "") });
    }}>
      <div className="wide"><b>#{w.orderNo}</b> · {w.customer} · kalan <b>{tl(w.rem)}</b> <span className="small muted">(son güncellemedeki tutar)</span></div>
      <label className="f">Alınan tutar<input name="amount" inputMode="decimal" defaultValue={init?.amount ?? w.rem} /></label>
      <label className="f">Ödeme<select value={method} onChange={(e) => setMethod(e.target.value)}><option value="CASH">Nakit</option><option value="CARD">Kredi kartı</option><option value="TRANSFER">Havale / EFT</option><option value="OTHER">Diğer (açıklamaya yazın)</option></select></label>
      {method === "CARD" ? <label className="f">POS<select name="posDeviceId" defaultValue={init?.posDeviceId}><option value="">—</option>{snap.poses.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label> : null}
      {method === "TRANSFER" ? <label className="f">Banka<select name="bankId" defaultValue={init?.bankId}><option value="">—</option>{snap.banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label> : null}
      <label className="f wide">Açıklama<input name="note" defaultValue={init?.note} /></label>
      <Err />
      <div className="wide"><button className="primary">Tahsilatı kaydet</button></div>
    </form>
  );
}

// ───────────────────────── Yeni müşteri ─────────────────────────

function CustomerForm({ customers, iller, init, save }: { customers: Cust[]; iller: readonly string[]; init?: Fields; save: SaveFn }) {
  const [isCompany, setIsCompany] = useState(init?.isCompany === "on");
  const [dup, setDup] = useState<string | null>(null);
  const { setErr, Err } = useErr();
  const v = (k: string) => init?.[k] ?? "";
  return (
    <form className="form-grid" onSubmit={async (e) => {
      e.preventDefault(); setErr(null);
      const form = e.currentTarget;
      const f = new FormData(form);
      const g = (k: string) => String(f.get(k) ?? "").trim();
      if (!g("name")) return setErr("Ad soyad / unvan zorunlu");
      if (!g("city") || !g("district")) return setErr("Adres için il ve ilçe zorunlu");
      const ph = digits(g("phone"));
      const same = ph.length >= 7 ? customers.find((c) => digits(c.phone) === ph || digits(c.phone2) === ph) : null;
      if (same && f.get("allowDuplicate") !== "on") { setDup(same.name); return setErr(`Bu telefon "${same.name}" müşterisinde kayıtlı. Yine de kaydetmek için "Aynı telefonla kaydet" kutusunu işaretleyin.`); }
      const fields: Fields = { partnerId: "SELF" };
      for (const k of ["name", "phone", "phone2", "email", "companyTitle", "taxNumber", "taxOffice", "city", "district", "neighborhood", "avenue", "street", "buildingNo", "apartmentNo", "addressNote", "deviceName", "notes"]) if (g(k)) fields[k] = g(k);
      if (isCompany) fields.isCompany = "on";
      if (f.get("allowDuplicate") === "on") fields.allowDuplicate = "on";
      await save("customer", g("name"), fields);
      form.reset(); setIsCompany(false); setDup(null);
    }}>
      <label className="f wide">Ad soyad / unvan<input name="name" defaultValue={v("name")} required /></label>
      <label className="f">Telefon<input name="phone" type="tel" defaultValue={v("phone")} /></label>
      <label className="f">2. telefon<input name="phone2" type="tel" defaultValue={v("phone2")} /></label>
      <label className="f">E-posta<input name="email" type="email" defaultValue={v("email")} /></label>
      <label className="f"><span><input type="checkbox" checked={isCompany} onChange={(e) => setIsCompany(e.target.checked)} /> Firma</span></label>
      {isCompany ? <>
        <label className="f">Firma unvanı<input name="companyTitle" defaultValue={v("companyTitle")} /></label>
        <label className="f">Vergi no<input name="taxNumber" defaultValue={v("taxNumber")} /></label>
        <label className="f">Vergi dairesi<input name="taxOffice" defaultValue={v("taxOffice")} /></label>
      </> : null}
      <label className="f">İl<select name="city" defaultValue={v("city")} required><option value="">Seçin</option>{iller.map((x) => <option key={x}>{x}</option>)}</select></label>
      <label className="f">İlçe<input name="district" defaultValue={v("district")} required /></label>
      <label className="f">Mahalle<input name="neighborhood" defaultValue={v("neighborhood")} /></label>
      <label className="f">Cadde<input name="avenue" defaultValue={v("avenue")} /></label>
      <label className="f">Sokak<input name="street" defaultValue={v("street")} /></label>
      <label className="f">Bina no<input name="buildingNo" defaultValue={v("buildingNo")} /></label>
      <label className="f">Daire no<input name="apartmentNo" defaultValue={v("apartmentNo")} /></label>
      <label className="f wide">Adres tarifi<textarea name="addressNote" rows={2} defaultValue={v("addressNote")} /></label>
      <label className="f">Cihaz (isteğe bağlı)<input name="deviceName" defaultValue={v("deviceName")} placeholder="ör. su arıtma cihazı" /></label>
      <label className="f wide">Not<textarea name="notes" rows={2} defaultValue={v("notes")} /></label>
      {dup || init?.allowDuplicate ? <label className="f wide"><span><input type="checkbox" name="allowDuplicate" defaultChecked={!!init?.allowDuplicate} /> Aynı telefonla kaydet</span></label> : null}
      <p className="small muted wide">Müşteri numarası gönderildiğinde verilir. Bu müşteriye internetsiz satış, tahsilat, iş emri ve not girebilirsiniz; müşteri önce gönderilir.</p>
      <Err />
      <div className="wide"><button className="primary">Müşteriyi kaydet</button></div>
    </form>
  );
}

// ───────────────────────── İş emri ─────────────────────────

function WorkOrderForm({ snap, customers, init, save }: { snap: Snapshot; customers: Cust[]; init?: Fields; save: SaveFn }) {
  const [customerId, setCustomerId] = useState(init?.customerId ?? "");
  const [serviceId, setServiceId] = useState(init?.serviceId ?? "");
  const c = customers.find((x) => x.id === customerId);
  const svc = snap.services.find((s) => s.id === serviceId);
  const { setErr, Err } = useErr();
  const v = (k: string) => init?.[k] ?? "";
  return (
    <form className="form-grid" onSubmit={async (e) => {
      e.preventDefault(); setErr(null);
      const form = e.currentTarget;
      const f = new FormData(form);
      const g = (k: string) => String(f.get(k) ?? "").trim();
      if (!customerId) return setErr("Müşteri seçin");
      if (!serviceId) return setErr("Hizmet seçin");
      if (!g("scheduledAt")) return setErr("Planlanan tarihi seçin");
      if (svc?.needsTarget && !g("targetAddressId")) return setErr("Nakil / devir için yeni montaj adresini seçin");
      const fields: Fields = { customerId, serviceId, warrantyField: "1" };
      for (const k of ["addressId", "targetAddressId", "customerDeviceId", "scheduledAt", "technicianId", "priority", "requestType", "description", "appointmentAt"]) if (g(k)) fields[k] = g(k);
      if (f.get("addServiceItem") === "on") fields.addServiceItem = "on";
      if (f.get("underWarranty") === "on") fields.underWarranty = "on";
      await save("workOrder", `${c?.name ?? ""} · ${svc?.name ?? ""}`, fields);
      form.reset(); setCustomerId(""); setServiceId("");
    }}>
      <CustPick customers={customers} value={customerId} onChange={setCustomerId} />
      {c ? (c.pending || !c.addresses.length
        ? <><input type="hidden" name="addressId" value="@primary" /><p className="small muted wide">Adres: müşterinin ana adresi.</p></>
        : <label className="f wide">Adres<select name="addressId" defaultValue={v("addressId") || c.addresses[0]?.id}>{c.addresses.map((a) => <option key={a.id} value={a.id}>{a.line}</option>)}</select></label>) : null}
      {c && c.devices.length ? <label className="f">Cihaz<select name="customerDeviceId" defaultValue={v("customerDeviceId")}><option value="">—</option>{c.devices.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}</select></label> : null}
      <label className="f">Hizmet<select value={serviceId} onChange={(e) => setServiceId(e.target.value)} required><option value="">Seçin</option>{snap.services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
      {svc?.needsTarget ? (c && !c.pending && c.addresses.length > 1
        ? <label className="f wide">Yeni montaj adresi<select name="targetAddressId" defaultValue={v("targetAddressId")}><option value="">Seçin</option>{c.addresses.map((a) => <option key={a.id} value={a.id}>{a.line}</option>)}</select></label>
        : <p className="small warn wide">Nakil işinin yeni adresi internetsiz eklenemez; müşteride kayıtlı ikinci adres yoksa bu işi internet gelince açın.</p>) : null}
      <label className="f">Planlanan tarih<input name="scheduledAt" type="date" defaultValue={v("scheduledAt") || today()} required /></label>
      <label className="f">Randevu (isteğe bağlı)<input name="appointmentAt" type="datetime-local" defaultValue={v("appointmentAt")} /></label>
      {snap.allow.assign ? <label className="f">Teknisyen<select name="technicianId" defaultValue={v("technicianId")}><option value="">Merkeze (atanmamış)</option>{snap.technicians.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label> : null}
      <label className="f">Öncelik<select name="priority" defaultValue={v("priority") || "NORMAL"}><option value="DUSUK">Düşük</option><option value="NORMAL">Normal</option><option value="YUKSEK">Yüksek</option><option value="ACIL">Acil</option></select></label>
      <label className="f wide">Açıklama<textarea name="description" rows={2} defaultValue={v("description")} /></label>
      {svc && svc.price > 0 ? <label className="f wide"><span><input type="checkbox" name="addServiceItem" defaultChecked={init ? init.addServiceItem === "on" : true} /> Hizmet fiyatını ({tl(svc.price)}) ilk kalem yap</span></label> : null}
      <label className="f wide"><span><input type="checkbox" name="underWarranty" defaultChecked={init?.underWarranty === "on"} /> Garanti kapsamında</span></label>
      <p className="small muted wide">İş emri numarası gönderildiğinde verilir; teknisyene bildirim de o an gider.</p>
      <Err />
      <div className="wide"><button className="primary">İş emrini kaydet</button></div>
    </form>
  );
}

// ───────────────────────── Not, görev ─────────────────────────

function NoteForm({ customers, init, save }: { customers: Cust[]; init?: Fields; save: SaveFn }) {
  const [customerId, setCustomerId] = useState(init?.customerId ?? "");
  const { setErr, Err } = useErr();
  return (
    <form className="form-grid" onSubmit={async (e) => {
      e.preventDefault(); setErr(null);
      const form = e.currentTarget;
      const text = String(new FormData(form).get("text") ?? "").trim();
      if (!customerId) return setErr("Müşteri seçin");
      if (!text) return setErr("Not boş olamaz");
      await save("customerNote", `${custName(customers, customerId)} · ${text.slice(0, 40)}`, { customerId, text });
      form.reset(); setCustomerId("");
    }}>
      <CustPick customers={customers} value={customerId} onChange={setCustomerId} />
      <label className="f wide">Not<textarea name="text" rows={3} defaultValue={init?.text} required /></label>
      <Err />
      <div className="wide"><button className="primary">Notu kaydet</button></div>
    </form>
  );
}

function TaskForm({ customers, init, save }: { customers: Cust[]; init?: Fields; save: SaveFn }) {
  const [customerId, setCustomerId] = useState(init?.customerId ?? "");
  const { setErr, Err } = useErr();
  const tomorrow = new Date(Date.now() + 86400000).toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" }) + "T10:00";
  return (
    <form className="form-grid" onSubmit={async (e) => {
      e.preventDefault(); setErr(null);
      const form = e.currentTarget;
      const f = new FormData(form);
      const title = String(f.get("title") ?? "").trim(), dueAt = String(f.get("dueAt") ?? "");
      if (!title) return setErr("Ne yapılacağını yazın");
      if (!dueAt) return setErr("Ne zaman yapılacağını seçin");
      await save("task", title.slice(0, 60), { title, dueAt, customerId, note: String(f.get("note") ?? "") });
      form.reset(); setCustomerId("");
    }}>
      <label className="f wide">Ne yapılacak<input name="title" defaultValue={init?.title} required /></label>
      <label className="f">Ne zaman<input name="dueAt" type="datetime-local" defaultValue={init?.dueAt ?? tomorrow} required /></label>
      <CustPick customers={customers} value={customerId} onChange={setCustomerId} optional="isteğe bağlı" />
      <label className="f wide">Not<textarea name="note" rows={2} defaultValue={init?.note} /></label>
      <p className="small muted wide">Görev size atanır.</p>
      <Err />
      <div className="wide"><button className="primary">Görevi kaydet</button></div>
    </form>
  );
}

// ───────────────────────── Stok hareketi ─────────────────────────

function StockForm({ snap, init, save }: { snap: Snapshot; init?: Fields; save: SaveFn }) {
  const [op, setOp] = useState(init?.op ?? "OUT");
  const [productId, setProductId] = useState(init?.productId ?? "");
  const [wh, setWh] = useState(init?.warehouseId ?? snap.warehouses[0]?.id ?? "");
  const [q, setQ] = useState("");
  const { setErr, Err } = useErr();
  const p = snap.products.find((x) => x.id === productId);
  const lvl = (w: string) => snap.levels.filter((l) => l.p === productId && l.w === w).reduce((a, l) => a + l.q, 0);
  const hits = useMemo(() => {
    const t = q.trim(); if (!t) return [];
    const f = fold(t);
    return snap.products.filter((x) => x.barcode === t || x.code === t || fold(x.name).includes(f)).slice(0, 25);
  }, [q, snap.products]);
  return (
    <form className="form-grid" onSubmit={async (e) => {
      e.preventDefault(); setErr(null);
      const form = e.currentTarget;
      const f = new FormData(form);
      const g = (k: string) => String(f.get(k) ?? "").trim();
      const qty = num(g("quantity"));
      if (!p) return setErr("Ürün seçin");
      if (!wh) return setErr("Depo seçin");
      if (!(qty > 0)) return setErr("Miktar sıfırdan büyük olmalı");
      if (op === "TRANSFER" && (!g("toWarehouseId") || g("toWarehouseId") === wh)) return setErr("Farklı bir hedef depo seçin");
      const fields: Fields = { op, productId: p.id, warehouseId: wh, quantity: String(qty), owner: "FIRMA" };
      for (const k of ["toWarehouseId", "unitCost", "note", "serials"]) if (g(k)) fields[k] = g(k);
      const whName = (id: string) => snap.warehouses.find((w) => w.id === id)?.name ?? "";
      await save("stock", `${{ IN: "Giriş", OUT: "Çıkış", TRANSFER: "Transfer" }[op]} · ${p.name} × ${qty} · ${whName(wh)}${op === "TRANSFER" ? ` → ${whName(g("toWarehouseId"))}` : ""}`, fields);
      form.reset(); setProductId("");
    }}>
      <label className="f">İşlem<select value={op} onChange={(e) => setOp(e.target.value)}><option value="IN">Stok girişi</option><option value="OUT">Stok çıkışı</option><option value="TRANSFER">Depolar arası transfer</option></select></label>
      {p ? <div className="wide">Ürün: <b>{p.name}</b> {p.code ? <span className="small muted">{p.code}</span> : null} <button type="button" className="sm" onClick={() => setProductId("")}>Değiştir</button></div> : <>
        <label className="f wide">Ürün<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ad, stok kodu ya da barkod" /></label>
        {hits.length ? <div className="cd-list wide">{hits.map((x) => <button type="button" key={x.id} onClick={() => { setProductId(x.id); setQ(""); }}><b>{x.name}</b> <span className="small muted">{x.code ?? ""}</span></button>)}</div> : null}
      </>}
      <label className="f">{op === "TRANSFER" ? "Çıkan depo" : "Depo"}<select value={wh} onChange={(e) => setWh(e.target.value)}>{snap.warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
      {op === "TRANSFER" ? <label className="f">Giren depo<select name="toWarehouseId" defaultValue={init?.toWarehouseId ?? ""}><option value="">Seçin</option>{snap.warehouses.filter((w) => w.id !== wh).map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label> : null}
      <label className="f">Miktar{p?.unit ? ` (${p.unit})` : ""}<input name="quantity" inputMode="decimal" defaultValue={init?.quantity} required /></label>
      {op === "IN" ? <label className="f">Birim maliyet (isteğe bağlı)<input name="unitCost" inputMode="decimal" defaultValue={init?.unitCost} /></label> : null}
      {p?.track ? <label className="f wide">Seri / lot numaraları<input name="serials" defaultValue={init?.serials} placeholder="Virgülle ayırın" /></label> : null}
      <label className="f wide">Açıklama<input name="note" defaultValue={init?.note} /></label>
      {p && wh ? <p className="small muted wide">Son bilinen miktar bu depoda: {lvl(wh).toLocaleString("tr-TR")}. Stok, gönderildiği an yeniden kontrol edilir.</p> : null}
      <Err />
      <div className="wide"><button className="primary">Hareketi kaydet</button></div>
    </form>
  );
}
