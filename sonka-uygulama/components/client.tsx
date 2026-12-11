"use client";
import { useSearchParams, usePathname } from "next/navigation";
import { useFormStatus } from "react-dom";
import { useEffect, useState, type ReactNode } from "react";

/** ?hata= / ?ok= parametrelerini gösterir (sunucu işlemleri buraya yönlendirir). */
export function Flash() {
  const sp = useSearchParams();
  const err = sp.get("hata");
  const ok = sp.get("ok");
  if (!err && !ok) return null;
  return <div className={`flash ${err ? "err" : "ok"}`}>{err ?? ok}</div>;
}

/** Gönder düğmesi: bekleme durumu + isteğe bağlı onay sorusu. */
export function Submit({ children, confirm, className, name, value }: { children: ReactNode; confirm?: string; className?: string; name?: string; value?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      name={name}
      value={value}
      className={className}
      disabled={pending}
      onClick={(e) => { if (confirm && !window.confirm(confirm)) e.preventDefault(); }}
    >
      {pending ? "…" : children}
    </button>
  );
}

/** Seçim değişince formu gönderir (liste içi teknisyen ata, plan tarihi vb.). */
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
          <a href={t.href}>{t.href === p ? "• " : ""}{t.title.slice(0, 28)}</a>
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

/** Masaüstünde sol menüyü gizler/gösterir; seçim tarayıcıda kalır. Mobilde düğme görünmez. */
export function MenuToggle({ children }: { children: ReactNode }) {
  function toggle() {
    const el = document.documentElement;
    const hidden = el.dataset.nav === "hidden";
    if (hidden) delete el.dataset.nav; else el.dataset.nav = "hidden";
    try { localStorage.setItem("sonka_nav", hidden ? "" : "hidden"); } catch {}
  }
  return <button type="button" className="hb nav-toggle" title="Menüyü gizle / göster" aria-label="Menüyü gizle veya göster" onClick={toggle}>{children}</button>;
}
