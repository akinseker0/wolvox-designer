"use client";
import { useSearchParams, usePathname } from "next/navigation";
import { useFormStatus } from "react-dom";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useRenderSearchParams } from "@/lib/ssr-url";
import { lastPressY } from "@/components/keep-place";
import { useKeepForm } from "./keep-form";
import { parseNum, type NumKind } from "@/lib/numparse";

/** ?hata= / ?ok= parametrelerini gösterir (sunucu işlemleri buraya yönlendirir). */
// [MÜŞTERİ 2026-12-25] Mesaj kullanıcının bulunduğu yerde görünür (ekranın üstünde sabit; basılan düğme üstteyse altta).
// Başarı mesajı birkaç saniyede kendiliğinden kapanır; hata ve stok uyarısı kapatılana kadar kalır.
export function Flash() {
  const sp = useRenderSearchParams();
  const err = sp.get("hata");
  const ok = sp.get("ok");
  const warn = err ? null : sp.get("uyari");
  // Sunucunun her mesajlı dönüşte yazdığı damga (lib/action.ts FLASH_STAMP): aynı mesaj yeniden gelince de gösterilir,
  // kapatılan mesaj ise yeni bir işlem olmadan geri gelmez. İlk çizimde okunmaz (sunucudaki çizimle aynı kalsın).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const stamp = mounted ? (document.cookie.match(/(?:^|;\s*)sonka_mesaj=([^;]*)/)?.[1] ?? "") : "";
  const key = `${err ?? ""}|${ok ?? ""}|${warn ?? ""}|${stamp}`;
  const [shut, setShut] = useState<string | null>(null);
  const [low, setLow] = useState(false);
  useEffect(() => {
    setShut(null);
    const y = lastPressY();
    setLow(y != null && y < 170);
    if (ok && !err && !warn) { const t = setTimeout(() => setShut(key), 5000); return () => clearTimeout(t); }
  }, [key, ok, err, warn]);
  if ((!err && !ok && !warn) || shut === key) return null;
  return (
    <div className={`flash-float${low ? " low" : ""}`} role={err ? "alert" : "status"}>
      {err || ok ? <div className={`flash ${err ? "err" : "ok"}`}>{err ?? ok}<button type="button" className="flash-x" aria-label="Kapat" onClick={() => setShut(key)}>×</button></div> : null}
      {warn ? <div className="flash warn">{warn}<button type="button" className="flash-x" aria-label="Kapat" onClick={() => setShut(key)}>×</button></div> : null}
    </div>
  );
}

/** Gönder düğmesi: bekleme durumu + isteğe bağlı onay sorusu. */
export function Submit({ children, confirm, className, name, value, formAction }: { children: ReactNode; confirm?: string; className?: string; name?: string; value?: string; formAction?: (fd: FormData) => void | Promise<void> }) {
  const fs = useFormStatus();
  const keep = useKeepForm(); // KeepForm içinde bekleme durumu oradan gelir
  const pending = fs.pending || !!keep?.pending;
  return (
    <button
      type="submit"
      name={name}
      value={value}
      formAction={formAction}
      className={className}
      disabled={pending}
      onClick={(e) => {
        if (confirm && !window.confirm(confirm)) { e.preventDefault(); return; }
        if (keep && formAction) keep.next.current = { fn: formAction, name, value };
      }}
    >
      {pending ? "…" : children}
    </button>
  );
}

/** Seçim değişince formu gönderir (liste içi teknisyen ata, plan tarihi vb.). */
/** Görünümü <body> sınıfına yazar; eski skin-* sınıfını kaldırır. KLASIK = Açık, MODERN = Karanlık, RENKLI = Renkli. */
function applySkin(skin: string) {
  const b = document.body;
  for (const c of Array.from(b.classList)) if (c.startsWith("skin-")) b.classList.remove(c);
  b.classList.add(`skin-${skin}`);
}

/** Seçili görünümü her açılışta ve değişince uygular. Satır içi <script> yalnız sayfa tam yüklenince çalışır;
 *  girişten sonra ya da görünüm değişince sayfa yenilenmeden geçildiği için sınıfı burada da yazıyoruz. */
export function SkinBody({ skin }: { skin: string }) {
  useLayoutEffect(() => { applySkin(skin); }, [skin]);
  return null;
}

/** Görünüm seçici: seçilen görünüm hemen uygulanır, sonra kullanıcıya kaydedilir. */
export function SkinSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} onChange={(e) => { applySkin(e.currentTarget.value); e.currentTarget.form?.requestSubmit(); }} />;
}

export function AutoSubmitSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} onChange={(e) => e.currentTarget.form?.requestSubmit()} />;
}
export function AutoSubmitDate(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input type="date" {...props} onChange={(e) => e.currentTarget.form?.requestSubmit()} />;
}

/** Sol menüde etkin satırı işaretlemek için */
export function NavLink({ href, children, match }: { href: string; children: ReactNode; match?: string }) {
  const p = usePathname();
  const base = match ?? href;
  const active = base === "/" ? p === "/" : p.startsWith(base.split("/").slice(0, 2).join("/"));
  return <a href={href} className={active ? "active" : ""}>{children}</a>;
}

/** Açık sayfalar sekme çubuğu: gezilen sayfalar tarayıcıda saklanır (en fazla 15). */
export function OpenTabs() {
  const p = usePathname();
  const [tabs, setTabs] = useState<{ href: string; title: string }[]>([]);
  useEffect(() => {
    const t = setTimeout(() => {
      const title = document.querySelector("h1")?.textContent?.trim() || p;
      let list: { href: string; title: string }[] = [];
      try { list = JSON.parse(localStorage.getItem("acikSayfalar") || "[]"); } catch {}
      list = list.filter((x) => x.href !== p);
      list.push({ href: p, title });
      if (list.length > 15) list = list.slice(-15);
      localStorage.setItem("acikSayfalar", JSON.stringify(list));
      setTabs(list);
    }, 50);
    return () => clearTimeout(t);
  }, [p]);
  if (tabs.length < 1) return null;
  const close = (href: string) => {
    const list = tabs.filter((x) => x.href !== href);
    localStorage.setItem("acikSayfalar", JSON.stringify(list));
    setTabs(list);
  };
  return (
    <div role="tablist" aria-label="Açık sayfalar" className="open-tabs noprint">
      {tabs.map((t) => (
        <span key={t.href} className={`ot ${t.href === p ? "on" : ""}`}>
          <a href={t.href} aria-current={t.href === p ? "page" : undefined}>{t.title.slice(0, 28)}</a>
          <button type="button" aria-label="Kapat" onClick={() => close(t.href)}>×</button>
        </span>
      ))}
    </div>
  );
}

/** Ctrl K ile genel aramaya odaklanma */
export function SearchHotkey() {
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        (document.getElementById("genel-arama") as HTMLInputElement | null)?.focus();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);
  return null;
}

/** Tarih kutusuna hızlı değer (Bugün / Yarın / Öbür gün) */
export function QuickDate({ name, defaultValue, required }: { name: string; defaultValue?: string; required?: boolean }) {
  const [v, setV] = useState(defaultValue ?? "");
  const set = (days: number) => {
    const d = new Date(Date.now() + days * 86400000);
    setV(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(d));
  };
  return (
    <span className="inline">
      <input type="date" name={name} value={v} required={required} onChange={(e) => setV(e.target.value)} />
      <button type="button" className="sm" onClick={() => set(0)}>Bugün</button>
      <button type="button" className="sm" onClick={() => set(1)}>Yarın</button>
      <button type="button" className="sm" onClick={() => set(2)}>Öbür gün</button>
    </span>
  );
}

/** Telefon konumunu gizli alanlara yazar (İşi bitir / Buradayım, konumu kaydet) */
export function GpsFields({ auto = false, label = "Konumumu al" }: { auto?: boolean; label?: string }) {
  const [st, setSt] = useState<{ lat?: number; lng?: number; acc?: number; msg?: string }>({});
  const get = () => {
    if (!navigator.geolocation) return setSt({ msg: "Bu cihaz konum vermiyor" });
    setSt({ msg: "Konum alınıyor…" });
    navigator.geolocation.getCurrentPosition(
      (p) => setSt({ lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6), acc: Math.round(p.coords.accuracy), msg: `Konum alındı (±${Math.round(p.coords.accuracy)} m)` }),
      () => setSt({ msg: "Konum izni kapalı" }),
      { enableHighAccuracy: true, timeout: 15000 },
    );
  };
  useEffect(() => { if (auto) get(); }, [auto]);
  return (
    <span className="inline">
      <input type="hidden" name="gpsLat" value={st.lat ?? ""} />
      <input type="hidden" name="gpsLng" value={st.lng ?? ""} />
      <input type="hidden" name="gpsAccuracy" value={st.acc ?? ""} />
      <button type="button" className="sm" onClick={get}>{label}</button>
      {st.msg ? <span className="small muted">{st.msg}</span> : null}
    </span>
  );
}

/** Listede "Listedekilerin hepsini seç" */
export function SelectAll({ form, name = "ids" }: { form: string; name?: string }) {
  return (
    <input
      type="checkbox"
      title="Listedekilerin hepsini seç"
      onChange={(e) => document.querySelectorAll<HTMLInputElement>(`input[type=checkbox][name="${name}"][form="${form}"]`).forEach((c) => { c.checked = e.target.checked; })}
    />
  );
}

/** Metni panoya kopyalar (ödeme linki vb.). */
export function CopyButton({ text, label = "Kopyala" }: { text: string; label?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button type="button" className="sm" onClick={async () => { try { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1500); } catch { window.prompt("Kopyalayın:", text); } }}>
      {ok ? "Kopyalandı" : label}
    </button>
  );
}

const MOBILE_NAV = "(max-width: 900px)";
function closeMobileNav() { delete document.documentElement.dataset.mnav; }

/** Sol menü düğmesi. Masaüstünde menüyü gizler/gösterir (seçim tarayıcıda kalır);
 *  telefonda (900 pikselin altı) menüyü soldan açılan çekmece olarak açar/kapatır. */
export function MenuToggle({ children }: { children: ReactNode }) {
  const path = usePathname();
  useEffect(() => { closeMobileNav(); }, [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeMobileNav(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  function toggle() {
    const el = document.documentElement;
    if (window.matchMedia(MOBILE_NAV).matches) {
      if (el.dataset.mnav === "open") closeMobileNav(); else el.dataset.mnav = "open";
      return;
    }
    const hidden = el.dataset.nav === "hidden";
    if (hidden) delete el.dataset.nav; else el.dataset.nav = "hidden";
    try { localStorage.setItem("sonka_nav", hidden ? "" : "hidden"); } catch {}
  }
  return <button type="button" className="hb nav-toggle" title="Menü" aria-label="Menüyü aç veya kapat" onClick={toggle}>{children}</button>;
}

/** Telefonda menü çekmecesi açıkken arkadaki karartma; dokununca menü kapanır. */
export function MobileNavBackdrop() {
  return <div className="nav-back" aria-hidden="true" onClick={closeMobileNav} />;
}

type DupRow = { id: string; name: string; no: number | null; phone: string };
/** Müşteri formunda yazarken mükerrer uyarısı: aynı telefon (kırmızı) ve aynı ad (sarı). Kaydetmeyi engellemez; sunucu aynı telefonu yine denetler. */
export function DuplicateWarning({ exceptId }: { exceptId?: string }) {
  const [rows, setRows] = useState<{ phone: DupRow[]; name: DupRow[] }>({ phone: [], name: [] });
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    const form = el?.closest("form");
    if (!form) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    let ctrl: AbortController | undefined;
    const run = () => {
      clearTimeout(t);
      t = setTimeout(async () => {
        const get = (n: string) => ((form.elements.namedItem(n) as HTMLInputElement | null)?.value ?? "").trim();
        const qs = new URLSearchParams({ name: get("name"), phone: get("phone"), phone2: get("phone2"), ...(exceptId ? { except: exceptId } : {}) });
        ctrl?.abort(); ctrl = new AbortController();
        try {
          const r = await fetch(`/api/musteri-benzer?${qs}`, { signal: ctrl.signal });
          if (r.ok) setRows(await r.json());
        } catch {}
      }, 400);
    };
    form.addEventListener("input", run);
    run();
    return () => { form.removeEventListener("input", run); clearTimeout(t); ctrl?.abort(); };
  }, [el, exceptId]);
  const item = (c: DupRow) => <a key={c.id} href={`/musteriler/${c.id}`} target="_blank" rel="noreferrer">{c.name}{c.no ? ` (No ${c.no})` : ""}{c.phone ? ` · ${c.phone}` : ""}</a>;
  return (
    <div ref={setEl} className="dup-warn" aria-live="polite">
      {rows.phone.length ? <><p className="dup-red">Bu telefon başka müşteride kayıtlı: {rows.phone.map((c, i) => <span key={c.id}>{i ? ", " : ""}{item(c)}</span>)}. Yine de kaydetmek için &quot;Aynı telefonla kaydet&quot; kutusunu işaretleyin.</p>
        <label className="chk"><input type="checkbox" name="allowDuplicate" /> Aynı telefonla kaydet</label></> : null}
      {rows.name.length ? <p className="dup-yellow">Aynı adda müşteri var: {rows.name.map((c, i) => <span key={c.id}>{i ? ", " : ""}{item(c)}</span>)}. Aynı kişiyse yeni kayıt açmak yerine onu kullanın.</p> : null}
    </div>
  );
}

/** Sıralanabilir tablolar: <table data-sort> başlığına tıklayınca satırları metin, tutar ya da tarihe göre sıralar (yalnız ekrandaki satırlar). */
export function TableSorter() {
  useEffect(() => {
    const key = (td: Element | undefined) => {
      const t = (td?.textContent ?? "").trim();
      const dm = /^(\d{2})\.(\d{2})\.(\d{4})(?:\s+(\d{2}):(\d{2}))?/.exec(t);
      if (dm) return { n: Date.UTC(+dm[3], +dm[2] - 1, +dm[1], +(dm[4] ?? 0), +(dm[5] ?? 0)), t };
      const num = t.replace(/[₺$€£#\s]/g, "").replace(/^No/, "");
      if (/^-?[\d.]+(,\d+)?$/.test(num) && /\d/.test(num)) return { n: Number(num.replace(/\./g, "").replace(",", ".")), t };
      return { n: NaN, t };
    };
    function onClick(e: MouseEvent) {
      const th = (e.target as HTMLElement).closest("table[data-sort] > thead th") as HTMLTableCellElement | null;
      if (!th || !th.textContent?.trim() || (e.target as HTMLElement).closest("a,button,input,select")) return;
      const table = th.closest("table")!;
      const body = table.tBodies[0];
      if (!body) return;
      const col = th.cellIndex;
      const dir = th.getAttribute("aria-sort") === "ascending" ? -1 : 1;
      table.querySelectorAll("thead th").forEach((x) => x.removeAttribute("aria-sort"));
      th.setAttribute("aria-sort", dir === 1 ? "ascending" : "descending");
      const rows = Array.from(body.rows);
      rows.sort((a, b) => {
        const x = key(a.cells[col]), y = key(b.cells[col]);
        if (!isNaN(x.n) && !isNaN(y.n)) return (x.n - y.n) * dir;
        if (!x.t || x.t === "—") return 1;
        if (!y.t || y.t === "—") return -1;
        return x.t.localeCompare(y.t, "tr", { numeric: true }) * dir;
      });
      rows.forEach((r) => body.appendChild(r));
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}

/** Yazdıkça arayan kutu: yazmayı bırakınca (0,5 sn) formu gönderir; en az 2 harf ya da boş. */
export function LiveSearchInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const [t, setT] = useState<ReturnType<typeof setTimeout> | null>(null);
  const [el, setEl] = useState<HTMLInputElement | null>(null);
  useEffect(() => () => { if (t) clearTimeout(t); }, [t]);
  // Sayfa yenilenince imleç yazının sonunda kalsın
  useEffect(() => { if (el && props.autoFocus) { const n = el.value.length; el.setSelectionRange(n, n); } }, [el, props.autoFocus]);
  return (
    <input
      ref={setEl}
      {...props}
      type="search"
      autoComplete="off"
      onChange={(e) => {
        const el = e.currentTarget;
        if (t) clearTimeout(t);
        const v = el.value.trim();
        if (v.length === 1) return;
        setT(setTimeout(() => el.form?.requestSubmit(), 500));
      }}
    />
  );
}

/** Tarih-saat kutusu + hızlı düğmeler: 1 saat sonra, Yarın 10:00, 2 gün sonra, 1 hafta sonra (Türkiye saati). */
export function QuickDateTime({ name, defaultValue }: { name: string; defaultValue?: string }) {
  const [v, setV] = useState(defaultValue ?? "");
  const fmt = (d: Date) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d).map((x) => [x.type, x.value]));
    return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
  };
  const at = (days: number, hour?: number) => {
    const s = fmt(new Date(Date.now() + days * 86400000));
    return hour == null ? s : `${s.slice(0, 11)}${String(hour).padStart(2, "0")}:00`;
  };
  return (
    <span className="inline">
      <input type="datetime-local" name={name} value={v} required onChange={(e) => setV(e.target.value)} />
      <button type="button" className="sm" onClick={() => setV(fmt(new Date(Date.now() + 3600000)))}>1 saat sonra</button>
      <button type="button" className="sm" onClick={() => setV(at(1, 10))}>Yarın 10:00</button>
      <button type="button" className="sm" onClick={() => setV(at(2))}>2 gün sonra</button>
      <button type="button" className="sm" onClick={() => setV(at(7))}>1 hafta sonra</button>
    </span>
  );
}

/** Şifre kutusu + "Şifreyi göster" düğmesi (18 "Profil" satır 127). */
export function PasswordInput(props: Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">) {
  const [show, setShow] = useState(false);
  return (
    <span className="pw-wrap">
      <input {...props} type={show ? "text" : "password"} />
      <button type="button" className="pw-eye" onClick={() => setShow((x) => !x)} aria-label={show ? "Şifreyi gizle" : "Şifreyi göster"} title={show ? "Şifreyi gizle" : "Şifreyi göster"}>{show ? "Gizle" : "Göster"}</button>
    </span>
  );
}

/** Servis listesinin adresini (süzgeçleriyle) hatırlar; detaydaki "Servisler" düğmesi oraya döner. */
export function RememberWoList() {
  useEffect(() => { try { sessionStorage.setItem("sonka_wo_list", location.pathname + location.search); } catch {} }, []);
  return null;
}
export function BackToWoList({ children }: { children: ReactNode }) {
  const [href, setHref] = useState("/is-emirleri/tum");
  useEffect(() => { try { const v = sessionStorage.getItem("sonka_wo_list"); if (v && v.startsWith("/is-emirleri")) setHref(v); } catch {} }, []);
  return <a className="btn" href={href}>{children}</a>;
}

const foldTr = (s: string) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c");

/** Hemen yanındaki <select>'in seçeneklerini yazdıkça süzer; ilk eşleşeni seçer (uzun ürün listelerinde arama). */
export function SelectSearch({ placeholder = "Ara…", width = 160 }: { placeholder?: string; width?: number }) {
  return (
    <input
      type="search" placeholder={placeholder} style={{ width }} aria-label={placeholder}
      onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }}
      onInput={(e) => {
        const inp = e.currentTarget;
        const sel = inp.nextElementSibling;
        if (!(sel instanceof HTMLSelectElement)) return;
        const q = foldTr(inp.value.trim());
        let first: HTMLOptionElement | null = null;
        for (const o of Array.from(sel.options)) {
          if (!o.value) continue;
          const hit = !q || foldTr(o.text).includes(q);
          o.hidden = !hit;
          if (hit && !o.disabled && !first) first = o;
        }
        for (const g of Array.from(sel.querySelectorAll("optgroup"))) (g as HTMLOptGroupElement).hidden = !Array.from(g.children).some((o) => !(o as HTMLOptionElement).hidden);
        if (q && first) sel.value = first.value;
      }}
    />
  );
}

/** Formdaki tablonun son satırını boş olarak çoğaltır (ör. hakediş formunda "Satır ekle"). */
export function AddRowButton({ children, resetSelect }: { children: ReactNode; resetSelect?: string }) {
  return (
    <button type="button" className="btn sm" onClick={(e) => {
      const tb = e.currentTarget.closest("form")?.querySelector("tbody");
      const last = tb?.lastElementChild;
      if (!tb || !last) return;
      const row = last.cloneNode(true) as HTMLElement;
      row.querySelectorAll("input").forEach((i) => { i.value = ""; });
      row.querySelectorAll("select").forEach((s) => { s.value = resetSelect ?? s.options[0]?.value ?? ""; });
      // [2026-12-29] kopyalanan tutar kutusu (NumInput) React'e bağlı değil: yazılanı gizli kutuya aynı kuralla yaz
      row.querySelectorAll<HTMLInputElement>("input[data-kind]").forEach((v) => {
        const h = v.nextElementSibling as HTMLInputElement | null;
        if (!h || h.type !== "hidden") return;
        v.removeAttribute("aria-invalid");
        v.addEventListener("input", () => {
          const r = parseNum(v.value, v.dataset.kind as NumKind);
          h.value = r.ok && r.value != null ? String(r.value) : "";
          v.setCustomValidity(r.ok ? "" : r.error);
        });
      });
      tb.appendChild(row);
      row.querySelector<HTMLElement>("select, input")?.focus();
    }}>{children}</button>
  );
}

/** form="<id>" kutularından işaretlenenlerin sayısını ve data-amount toplamını gösterir. */
export function SelectionSummary({ form }: { form: string }) {
  const [s, setS] = useState({ c: 0, t: 0 });
  useEffect(() => {
    const calc = () => {
      const boxes = Array.from(document.querySelectorAll<HTMLInputElement>(`input[type=checkbox][form="${form}"]:checked`));
      setS({ c: boxes.length, t: boxes.reduce((a, b) => a + (Number(b.dataset.amount) || 0), 0) });
    };
    document.addEventListener("change", calc);
    calc();
    return () => document.removeEventListener("change", calc);
  }, [form]);
  return <span className="small"><b>Seçilen: {s.c}</b>{s.c ? ` · ${s.t.toLocaleString("tr-TR", { style: "currency", currency: "TRY" })}` : ""}</span>;
}

/** Yeni sekmede dış bağlantı açar ve arka planda bir sunucu işlemi çağırır (ör. ödeme linki WhatsApp ile paylaşıldı işareti). */
export function TrackedLink({ href, action, fields, className, children }: { href: string; action: (fd: FormData) => Promise<void>; fields: Record<string, string>; className?: string; children: ReactNode }) {
  return (
    <a className={className} href={href} target="_blank" rel="noreferrer" onClick={() => { const fd = new FormData(); for (const [k, v] of Object.entries(fields)) fd.set(k, v); void action(fd).catch(() => {}); }}>{children}</a>
  );
}

/** e-Fatura ayarlarında yalnız seçili entegratörün bölümünü gösterir. Gizlenen alanlar formda kalır, kayıtlı değerleri değişmez. */
export function ShowByProvider() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const form = ref.current?.closest("form");
    const sel = form?.querySelector<HTMLSelectElement>('select[name="provider"]');
    if (!form || !sel) return;
    const apply = () => form.querySelectorAll<HTMLElement>("[data-prov]").forEach((el) => { el.hidden = el.dataset.prov !== sel.value; });
    apply();
    sel.addEventListener("change", apply);
    return () => sel.removeEventListener("change", apply);
  }, []);
  return <span ref={ref} hidden />;
}

/** Müşteri süzgecinde il ve ilçe: il seçilince yalnız o ilin ilçeleri listelenir; il değişince ilçe boşalır. */
export function IlIlceSecim({ places, il, ilce }: { places: { city: string; district: string }[]; il: string; ilce: string }) {
  const [city, setCity] = useState(il);
  const [district, setDistrict] = useState(ilce);
  const cities = [...new Set(places.map((p) => p.city).filter((x) => x && x !== "—"))];
  const districts = [...new Set(places.filter((p) => !city || p.city === city).map((p) => p.district).filter((x) => x && x !== "—"))].sort((a, b) => a.localeCompare(b, "tr"));
  return (
    <>
      <select name="il" aria-label="İl" value={city} onChange={(e) => { setCity(e.target.value); setDistrict(""); }}><option value="">İl</option>{cities.map((x) => <option key={x}>{x}</option>)}</select>
      <select name="ilce" aria-label="İlçe" value={district} onChange={(e) => setDistrict(e.target.value)}><option value="">İlçe</option>{districts.map((x) => <option key={x}>{x}</option>)}</select>
    </>
  );
}
