"use client";
// [MÜŞTERİ 2026-12-24] Wolvox'taki "Cari bul" / stok bul gibi seçim pencereleri. Arama kutularının yanındaki büyüteçle açılır;
// yazarak arama aynen kalır. Üstte arama ve birkaç süzgeç, altında arama yazmadan da açılan sayfalı, sütuna basınca
// sıralanan liste. Satıra tıklayınca ya da Enter'la seçilir, Esc kapatır. Telefonda tam ekran açılır.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Search, X } from "lucide-react";

type Col<R> = { key: string; label: string; cell: (r: R) => ReactNode; className?: string; sort?: boolean };
type Resp<R> = { rows: R[]; total: number; page: number; pages: number; error?: string };

function useFinder<R>(url: string, open: boolean, params: Record<string, string>) {
  const [data, setData] = useState<Resp<R> | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const seq = useRef(0);
  const key = JSON.stringify(params);
  useEffect(() => {
    if (!open) return;
    const n = ++seq.current;
    setBusy(true);
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`${url}?${new URLSearchParams(JSON.parse(key) as Record<string, string>).toString()}`, { cache: "no-store" });
        const j = (await r.json().catch(() => ({ error: "Yanıt okunamadı" }))) as Resp<R>;
        if (n !== seq.current) return;
        if (!r.ok || j.error) { setErr(j.error ?? "Liste alınamadı"); return; }
        setErr(null); setData(j);
      } catch { if (n === seq.current) setErr("Bağlantı yok; yazarak aramayı kullanın"); }
      finally { if (n === seq.current) setBusy(false); }
    }, 200);
    return () => clearTimeout(t);
  }, [url, open, key]);
  return { data, err, busy };
}

function FinderDialog<R extends { id: string }>({ title, open, onClose, url, cols, extra, filters, onPick, note, defaultSort = "ad" }: {
  title: string; open: boolean; onClose: () => void; url: string; cols: (meta: Record<string, unknown>) => Col<R>[]; extra?: Record<string, string>;
  filters?: (meta: Record<string, unknown>, set: (k: string, v: string) => void, f: Record<string, string>) => ReactNode; onPick: (r: R) => void; note?: ReactNode; defaultSort?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [f, setF] = useState<Record<string, string>>({});
  const [sort, setSort] = useState<[string, "asc" | "desc"]>([defaultSort, "asc"]);
  const [page, setPage] = useState(1);
  const [hi, setHi] = useState(0);
  const [meta, setMeta] = useState<Record<string, unknown>>({});
  const params: Record<string, string> = { q, ...f, ...(extra ?? {}), sira: sort[0], yon: sort[1], sayfa: String(page), ...(Object.keys(meta).length ? {} : { ilk: "1" }) };
  const { data, err, busy } = useFinder<R>(url, open, params);
  useEffect(() => { if (data) { const { rows: _r, total: _t, page: _p, pages: _ps, ...m } = data as Resp<R> & Record<string, unknown>; void _r; void _t; void _p; void _ps; setMeta((old) => ({ ...m, ...Object.fromEntries(Object.entries(old).filter(([k]) => m[k] === undefined)) })); } }, [data]);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) { d.showModal(); setTimeout(() => input.current?.focus(), 0); }
    if (!open && d.open) d.close();
  }, [open]);
  useEffect(() => { setPage(1); setHi(0); }, [q, f, sort]);
  useEffect(() => { setHi(0); }, [data]);
  const set = useCallback((k: string, v: string) => setF((o) => { const x = { ...o }; if (v) x[k] = v; else delete x[k]; return x; }), []);
  const rows = data?.rows ?? [];
  const columns = cols(meta);
  const pick = (r: R | undefined) => { if (r) onPick(r); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setHi((h) => Math.min(rows.length - 1, h + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(0, h - 1)); }
    else if (e.key === "Enter") { e.preventDefault(); pick(rows[hi]); }
    else if (e.key === "PageDown" && data && page < data.pages) { e.preventDefault(); setPage(page + 1); }
    else if (e.key === "PageUp" && page > 1) { e.preventDefault(); setPage(page - 1); }
  };
  useEffect(() => { ref.current?.querySelector(`tbody tr:nth-child(${hi + 1})`)?.scrollIntoView({ block: "nearest" }); }, [hi]);
  return (
    <dialog ref={ref} className="finder" onClose={onClose} onCancel={onClose} onKeyDown={onKey} aria-label={title}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="finder-box">
        <div className="finder-head">
          <b>{title}</b>
          <button type="button" className="btn sm" onClick={onClose} aria-label="Kapat"><X size={16} /></button>
        </div>
        <div className="finder-filters">
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ara" aria-label="Ara" autoComplete="off" />
          {filters ? filters(meta, set, f) : null}
        </div>
        {note}
        {err ? <div className="flash err">{err}</div> : null}
        <div className="finder-list">
          <table>
            <thead><tr>{columns.map((c) => (
              <th key={c.key} className={c.className} aria-sort={sort[0] === c.key ? (sort[1] === "asc" ? "ascending" : "descending") : undefined}>
                {c.sort === false ? c.label : <button type="button" className="finder-sort" onClick={() => setSort(([k, d]) => [c.key, k === c.key && d === "asc" ? "desc" : "asc"])}>{c.label}{sort[0] === c.key ? (sort[1] === "asc" ? " ▲" : " ▼") : ""}</button>}
              </th>
            ))}</tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.id} className={i === hi ? "on" : undefined} onMouseEnter={() => setHi(i)} onClick={() => pick(r)}>
                  {columns.map((c) => <td key={c.key} className={c.className}>{c.cell(r)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          {data && !rows.length ? <p className="muted small" style={{ padding: 12 }}>Eşleşen kayıt yok.</p> : null}
        </div>
        <div className="finder-foot">
          <span className="small muted">{data ? `${data.total} kayıt` : busy ? "Yükleniyor…" : ""}{busy && data ? " · yükleniyor…" : ""}</span>
          {data && data.pages > 1 ? (
            <span className="inline">
              <button type="button" className="btn sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Önceki</button>
              <span className="small">{page} / {data.pages}</span>
              <button type="button" className="btn sm" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Sonraki</button>
            </span>
          ) : null}
        </div>
      </div>
    </dialog>
  );
}

const onlineSub = (f: () => void) => { window.addEventListener("online", f); window.addEventListener("offline", f); return () => { window.removeEventListener("online", f); window.removeEventListener("offline", f); }; };
export function FinderButton({ label, onClick }: { label: string; onClick: () => void }) {
  // internet yokken liste gelmez: büyüteç gizlenir, seçim kutusu yine çalışır
  const online = useSyncExternalStore(onlineSub, () => navigator.onLine, () => true);
  if (!online) return null;
  return <button type="button" className="btn finder-btn" onClick={onClick} title={label} aria-label={label}><Search size={16} /></button>;
}

type CariRow = { id: string; no: number | null; name: string; phone: string; city: string; district: string; tax?: string; bal?: string; kind: string };

function CariDialog({ onClose, onPick, extra, title = "Cari bul" }: { onClose: () => void; onPick: (r: CariRow) => void; extra?: Record<string, string>; title?: string }) {
  return <FinderDialog<CariRow> title={title} open onClose={onClose} url="/api/cari-bul" extra={extra}
        onPick={onPick}
        filters={(meta, set, f) => {
          const places = (meta.places as { city: string; district: string }[] | undefined) ?? [];
          const cities = [...new Set(places.map((p) => p.city).filter((x) => x && x !== "—"))];
          const districts = [...new Set(places.filter((p) => !f.il || p.city === f.il).map((p) => p.district).filter((x) => x && x !== "—"))].sort((a, b) => a.localeCompare(b, "tr"));
          return (
            <>
              <select aria-label="İl" value={f.il ?? ""} onChange={(e) => { set("il", e.target.value); set("ilce", ""); }}><option value="">İl</option>{cities.map((x) => <option key={x}>{x}</option>)}</select>
              <select aria-label="İlçe" value={f.ilce ?? ""} onChange={(e) => set("ilce", e.target.value)}><option value="">İlçe</option>{districts.map((x) => <option key={x}>{x}</option>)}</select>
              {extra?.tur ? null : <select aria-label="Cari türü" value={f.tur ?? ""} onChange={(e) => set("tur", e.target.value)}><option value="">Müşteri ve tedarikçi</option><option value="musteri">Müşteriler</option><option value="tedarikci">Tedarikçiler</option></select>}
            </>
          );
        }}
        cols={(meta) => [
          { key: "no", label: "No", cell: (r) => r.no ?? "—", className: "r" },
          { key: "ad", label: "Ad / unvan", cell: (r) => <><b>{r.name}</b>{r.kind !== "Müşteri" ? <div className="small muted">{r.kind}</div> : null}</>, className: "finder-name" },
          { key: "tel", label: "Telefon", cell: (r) => r.phone || "—" },
          { key: "il", label: "İl", cell: (r) => r.city || "—" },
          { key: "ilce", label: "İlçe", cell: (r) => r.district || "—" },
          ...(meta.showTax ? [{ key: "vkn", label: "Vergi no", cell: (r: CariRow) => r.tax || "—" }] : []),
          ...(meta.showBal ? [{ key: "bakiye", label: "Bakiye", cell: (r: CariRow) => r.bal ?? "", className: "r" }] : []),
        ]} />;
}

/** Cari bul: seçilince müşteri seçme kutusuyla aynı adrese gider (?customerId=...). */
export function CariBul({ path, keep, filter }: { path: string; keep: [string, string][]; filter?: "kendi" }) {
  const [open, setOpen] = useState(false);
  const href = (id: string) => { const sp = new URLSearchParams(keep); sp.set("customerId", id); return `${path}?${sp.toString()}`; };
  return (
    <>
      <FinderButton label="Cari bul" onClick={() => setOpen(true)} />
      {open ? <CariDialog onClose={() => setOpen(false)} extra={filter ? { f: filter } : undefined} onPick={(r) => { setOpen(false); window.location.href = href(r.id); }} /> : null}
    </>
  );
}

/** [MÜŞTERİ 2026-12-25] Formdaki cari seçim kutusunu (select) Cari bul ile doldurur; sayfa değişmez. tedarikci: yalnız tedarikçiler. */
export function CariBulSelect({ name, tedarikci = false }: { name: string; tedarikci?: boolean }) {
  const host = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState("");
  return (
    <span ref={host} className="finder-host">
      <FinderButton label={tedarikci ? "Tedarikçi bul" : "Cari bul"} onClick={() => { setErr(""); setOpen(true); }} />
      {open ? <CariDialog title={tedarikci ? "Tedarikçi bul" : "Cari bul"} onClose={() => setOpen(false)} extra={tedarikci ? { tur: "tedarikci" } : undefined} onPick={(r) => {
        const sel = host.current?.closest("form")?.querySelector<HTMLSelectElement>(`select[name="${name}"]`);
        if (!sel) { setErr(`${r.name} burada seçilemez`); return; }
        if (![...sel.options].some((o) => o.value === r.id)) sel.add(new Option(r.name, r.id)); // uzun listede kesilmiş olabilir
        sel.value = r.id; sel.dispatchEvent(new Event("change", { bubbles: true }));
        setOpen(false);
      }} /> : null}
      {err ? <span className="small neg" role="status">{err}</span> : null}
    </span>
  );
}

type UrunRow = { id: string; code: string; barcode: string; name: string; group: string; qty: number; unit: string; price: number | null; vatIncl: boolean; buy?: number };
const money = (v: number | null | undefined) => (v == null ? "—" : v.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const qtyText = (v: number) => v.toLocaleString("tr-TR", { maximumFractionDigits: 3 });

/** Ürün bul: her seçimde onPick çağrılır, pencere açık kalır (art arda ekleme). onPick false dönerse ürün bu belgeye eklenemez. */
export function UrunBul({ onPick, alis = false, single = false }: { onPick: (id: string) => boolean | void; alis?: boolean; single?: boolean }) {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <>
      <FinderButton label="Ürün bul" onClick={() => { setMsg(null); setOpen(true); }} />
      {open ? <FinderDialog<UrunRow> title="Ürün bul" open={open} onClose={() => setOpen(false)} url="/api/urun-bul" extra={alis ? { alis: "1" } : undefined}
        onPick={(r) => {
          const res = onPick(r.id);
          if (res === false) return setMsg({ ok: false, text: `${r.name} burada seçilemez` });
          if (single) { setOpen(false); return; }
          setMsg({ ok: true, text: `${r.name} eklendi` });
        }}
        note={msg ? <div className={`flash ${msg.ok ? "ok" : "err"}`} role="status">{msg.text}{msg.ok ? " · Başka ürün de seçebilir ya da pencereyi kapatabilirsiniz." : ""}</div> : null}
        filters={(meta, set, f) => {
          const groups = (meta.groups as { id: string; name: string }[] | undefined) ?? [];
          return (
            <>
              <select aria-label="Grup" value={f.grup ?? ""} onChange={(e) => set("grup", e.target.value)}><option value="">Bütün gruplar</option>{groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
              <label className="chk small"><input type="checkbox" checked={f.stokta === "1"} onChange={(e) => set("stokta", e.target.checked ? "1" : "")} /> Yalnız stokta olan</label>
            </>
          );
        }}
        cols={(meta) => [
          { key: "kod", label: "Kod", cell: (r) => r.code || "—" },
          { key: "barkod", label: "Barkod", cell: (r) => r.barcode || "—" },
          { key: "ad", label: "Ürün adı", cell: (r) => <b>{r.name}</b>, className: "finder-name" },
          { key: "grup", label: "Marka / grup", cell: (r) => r.group || "—" },
          { key: "stok", label: "Stok", cell: (r) => <span className={r.qty <= 0 ? "muted" : undefined}>{qtyText(r.qty)} {r.unit}</span>, className: "r" },
          ...(meta.showPrice === false ? [] : [{ key: "fiyat", label: "Satış fiyatı", cell: (r: UrunRow) => money(r.price), className: "r" }]),
          ...(meta.showBuy ? [{ key: "alis", label: "Alış fiyatı", cell: (r: UrunRow) => money(r.buy), className: "r" }] : []),
        ]} /> : null}
    </>
  );
}

/** Sunucu formlarında (ör. servis kalemi) ürün seçim kutusunu Ürün bul ile doldurur: aynı formdaki select'e değeri yazar. */
export function UrunBulSelect({ name, prefix = "" }: { name: string; prefix?: string }) {
  const host = useRef<HTMLSpanElement>(null);
  return (
    <span ref={host} className="finder-host">
      <UrunBul single onPick={(id) => {
        const sel = host.current?.closest("form")?.querySelector<HTMLSelectElement>(`select[name="${name}"]`);
        const v = prefix + id;
        if (!sel || ![...sel.options].some((o) => o.value === v)) return false;
        sel.value = v; sel.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      }} />
    </span>
  );
}

type SeriRow = { id: string; code: string; kind: string; qty: number; warehouse: string; expiry: string };
const addCode = (cur: string, code: string, lot: boolean) => {
  if (lot) return code;
  const have = cur.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean);
  return have.includes(code) ? have.join(", ") : [...have, code].join(", ");
};

/**
 * [MÜŞTERİ 2026-12-25] Seri / lot bul: çıkış belgesinde stokta duran numaralardan seçilir. Seride her seçim numarayı ekler
 * (pencere açık kalır), lotta tek numara yazılır ve pencere kapanır. getProduct / getWarehouse açılışta sorulur.
 */
export function SeriBul({ getProduct, getWarehouse, value, onChange }: { getProduct: () => string | null | undefined; getWarehouse?: () => string | null | undefined; value: () => string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState<{ urun: string; depo: string } | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <>
      <FinderButton label="Seri / lot bul" onClick={() => {
        const urun = getProduct();
        if (!urun) { setMsg("Önce ürünü seçin"); return; }
        setMsg(null); setOpen({ urun, depo: getWarehouse?.() ?? "" });
      }} />
      {msg && !open ? <span className="small neg" role="status">{msg}</span> : null}
      {open ? <FinderDialog<SeriRow> title="Seri / lot bul" open onClose={() => setOpen(null)} url="/api/seri-bul" extra={{ urun: open.urun, ...(open.depo ? { depo: open.depo } : {}) }}
        onPick={(r) => {
          const lot = r.kind === "LOT";
          onChange(addCode(value(), r.code, lot));
          if (lot) { setOpen(null); return; }
          setMsg(`${r.code} eklendi`);
        }}
        note={msg && open ? <div className="flash ok" role="status">{msg} · Başka numara da seçebilir ya da pencereyi kapatabilirsiniz.</div> : null}
        cols={(meta) => [
          { key: "ad", label: meta.track === "LOT" ? "Lot no" : "Seri no", cell: (r) => <b>{r.code}</b>, className: "finder-name" },
          { key: "depo", label: "Depo", cell: (r) => r.warehouse },
          ...(meta.track === "LOT" ? [{ key: "miktar", label: "Miktar", cell: (r: SeriRow) => qtyText(r.qty), className: "r" }, { key: "skt", label: "Son kullanma", cell: (r: SeriRow) => r.expiry || "—" }] : []),
        ]} /> : null}
    </>
  );
}

/** Sunucu formlarında seri / lot kutusunun yanına: ürünü ve depoyu aynı formdaki alanlardan okur, kutuya yazar. */
export function SeriBulField({ name = "serials", product = "productId", productId, warehouse = "warehouseId", warehouseId }: { name?: string; product?: string; productId?: string; warehouse?: string; warehouseId?: string }) {
  const host = useRef<HTMLSpanElement>(null);
  // Kutu formun içinde değilse (tabloda form= ile bağlı kutu) yanındaki kutunun bağlı olduğu form kullanılır
  const form = () => host.current?.closest("form") ?? host.current?.parentElement?.querySelector<HTMLInputElement>("input[form]")?.form ?? null;
  const field = (n: string) => { const m = form()?.elements.namedItem(n); const x = m instanceof RadioNodeList ? m[0] : m; return x instanceof HTMLInputElement || x instanceof HTMLSelectElement || x instanceof HTMLTextAreaElement ? x : null; };
  return (
    <span ref={host} className="finder-host">
      <SeriBul getProduct={() => { if (productId) return productId; const v = field(product)?.value ?? ""; return v.startsWith("PRODUCT:") ? v.slice(8) : v.includes(":") ? null : v; }} getWarehouse={() => warehouseId ?? field(warehouse)?.value}
        value={() => field(name)?.value ?? ""} onChange={(v) => { const f = field(name); if (f) { f.value = v; f.dispatchEvent(new Event("input", { bubbles: true })); } }} />
    </span>
  );
}
