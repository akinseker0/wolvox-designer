"use client";
import { useRenderPathname } from "@/lib/ssr-url";
import { useEffect, useState } from "react";
import {
  LayoutGrid, Users, ClipboardList, FileText, ShoppingCart, ListChecks, Phone, Crosshair, FolderKanban, KeyRound, CalendarClock,
  Package, Warehouse, Receipt, Wallet, Handshake, Settings, MapPin, Star, Truck, MessageSquare, ChevronRight, ChevronDown, type LucideIcon,
} from "lucide-react";
import type { MenuItem } from "@/lib/menu";

const ICONS: Record<string, LucideIcon> = {
  home: LayoutGrid, saha: MapPin, customers: Users, workorders: ClipboardList, quotes: FileText, sales: ShoppingCart, tasks: ListChecks, pbx: Phone,
  tracking: Crosshair, projects: FolderKanban, rentals: KeyRound, maintenance: CalendarClock, catalog: Package, stock: Warehouse, invoice: Receipt, waybills: Truck,
  finance: Wallet, earnings: Star, calendar: CalendarClock, partners: Handshake, sms: MessageSquare, settings: Settings,
};
/** Menü düzeninde seçilen simge (lib/menu.ts MENU_ICONS) */
const BY_NAME: Record<string, LucideIcon> = {
  LayoutGrid, MapPin, Users, ClipboardList, FileText, ShoppingCart, ListChecks, Phone, Crosshair, FolderKanban, KeyRound, CalendarClock, Package, Warehouse, Receipt, Wallet, Handshake, Settings, Star,
};
// Renkli görünümde her menünün simge kutusu kendi renginde
const HUES = ["b", "g", "a", "r", "v", "c"];

function section(href: string) { return "/" + href.split("/")[1]; }

/** Sol menü: etkin bölüm koyu zemin + sol çizgi; alt menülü bölümler açılır */
export function SideNav({ items, counts, brand }: { items: (MenuItem & { favorite?: boolean })[]; counts: Record<string, number>; brand: string }) {
  const p = useRenderPathname();
  // En uzun eşleşen yol kazanır (ör. /ayarlar/partnerler "Partner Firmalar", /ayarlar/genel "Ayarlar")
  const score = (m: MenuItem) => {
    if (m.href === "/") return p === "/" ? 1 : 0;
    const hrefs = [m.href, ...(m.children ?? []).map((c) => c.href)].map((h) => h.split("?")[0]);
    const exact = Math.max(0, ...hrefs.filter((h) => p === h || p.startsWith(h + "/")).map((h) => h.length));
    return exact ? exact + 100 : hrefs.some((h) => section(h) !== "/" && p.startsWith(section(h))) ? 1 : 0;
  };
  const best = Math.max(0, ...items.map(score));
  const isActive = (m: MenuItem) => best > 0 && score(m) === best;
  const activeKey = items.find((m) => m.children && isActive(m))?.key ?? null;
  const [open, setOpen] = useState<string | null>(activeKey);
  // Etkin bölüm değişince (ör. internetsiz ekranda ilk çizimden sonra gerçek adres) onun alt menüsü açılır
  useEffect(() => { if (activeKey) setOpen(activeKey); }, [activeKey]);
  return (
    <aside className="app-sidebar noprint">
      <a href="/" className="brand">
        <span className="app-logo"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.7s-6 6.4-6 11a6 6 0 0 0 12 0c0-4.6-6-11-6-11z" /><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5" /></svg></span>
        <span className="brand-t"><b>{brand}</b><small>Teknik Servis</small></span>
      </a>
      <nav className="nav">
        {items.map((m, i) => {
          const Ic = (m.iconName && BY_NAME[m.iconName]) || ICONS[m.key] || LayoutGrid;
          const act = isActive(m);
          const hasKids = !!m.children?.length;
          const expanded = hasKids && open === m.key;
          const favHead = m.favorite && i === 0 ? <div className="nav-head">Favoriler</div> : null;
          const favEnd = !m.favorite && i > 0 && items[i - 1].favorite ? <div className="nav-head">Menü</div> : null;
          return (
            <div key={m.key}>
              {favHead}{favEnd}
              <a
                href={m.href}
                className="nav-link"
                data-active={act ? "" : undefined}
                onClick={(e) => { if (hasKids) { e.preventDefault(); setOpen(expanded ? null : m.key); if (!act) window.location.href = m.href; } }}
              >
                <span className={`ni h-${HUES[i % HUES.length]}`}><Ic size={16} strokeWidth={1.8} /></span>
                <span className="nl">{m.label}</span>
                {counts[m.key] ? <span className={m.key === "pbx" ? "nc nc-red" : "nc"} title={m.key === "pbx" ? "30 dakikayı geçen geri aranacak çağrı" : undefined}>{counts[m.key]}</span> : null}
                {hasKids ? (expanded ? <ChevronDown size={14} className="nv" /> : <ChevronRight size={14} className="nv" />) : null}
              </a>
              {expanded ? (
                <div className="sub">
                  {m.children!.map((c, j, all) => (
                    <div key={c.href} style={{ display: "contents" }}>
                      {c.group && all.some((x) => x.group !== c.group) && (j === 0 || all[j - 1].group !== c.group) ? <span className="sub-head">{c.group}</span> : null}
                      <a href={c.href} className={p === c.href.split("?")[0] ? "on" : ""}><span className="dot" />{c.label}{counts[c.href] ? <span className="nc">{counts[c.href]}</span> : null}</a>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
