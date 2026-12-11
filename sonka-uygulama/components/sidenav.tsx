"use client";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutGrid, Users, ClipboardList, FileText, ShoppingCart, ListChecks, Phone, Crosshair, FolderKanban, KeyRound, CalendarClock,
  Package, Warehouse, Receipt, Wallet, Handshake, Settings, MapPin, ChevronRight, ChevronDown, type LucideIcon,
} from "lucide-react";
import type { MenuItem } from "@/lib/menu";

const ICONS: Record<string, LucideIcon> = {
  home: LayoutGrid, saha: MapPin, customers: Users, workorders: ClipboardList, quotes: FileText, sales: ShoppingCart, tasks: ListChecks, pbx: Phone,
  tracking: Crosshair, projects: FolderKanban, rentals: KeyRound, maintenance: CalendarClock, catalog: Package, stock: Warehouse, invoice: Receipt,
  finance: Wallet, partners: Handshake, settings: Settings,
};
// Renkli görünümde her menünün simge kutusu kendi renginde
const HUES = ["b", "g", "a", "r", "v", "c"];

function section(href: string) { return "/" + href.split("/")[1]; }

/** Sol menü: etkin bölüm koyu zemin + sol çizgi; alt menülü bölümler açılır */
export function SideNav({ items, counts, brand }: { items: MenuItem[]; counts: Record<string, number>; brand: string }) {
  const p = usePathname();
  const isActive = (m: MenuItem) => (m.href === "/" ? p === "/" : p.startsWith(section(m.href)) || !!m.children?.some((c) => p.startsWith(section(c.href)) && section(c.href) !== "/"));
  const [open, setOpen] = useState<string | null>(() => items.find((m) => m.children && isActive(m))?.key ?? null);
  return (
    <aside className="app-sidebar noprint">
      <a href="/" className="brand">
        <span className="app-logo"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.7s-6 6.4-6 11a6 6 0 0 0 12 0c0-4.6-6-11-6-11z" /><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5" /></svg></span>
        <span className="brand-t"><b>{brand}</b><small>Teknik Servis</small></span>
      </a>
      <nav className="nav">
        {items.map((m, i) => {
          const Ic = ICONS[m.key] ?? LayoutGrid;
          const act = isActive(m);
          const hasKids = !!m.children?.length;
          const expanded = hasKids && open === m.key;
          return (
            <div key={m.key}>
              <a
                href={m.href}
                className="nav-link"
                data-active={act ? "" : undefined}
                onClick={(e) => { if (hasKids) { e.preventDefault(); setOpen(expanded ? null : m.key); if (!act) window.location.href = m.href; } }}
              >
                <span className={`ni h-${HUES[i % HUES.length]}`}><Ic size={16} strokeWidth={1.8} /></span>
                <span className="nl">{m.label}</span>
                {counts[m.key] ? <span className="nc">{counts[m.key]}</span> : null}
                {hasKids ? (expanded ? <ChevronDown size={14} className="nv" /> : <ChevronRight size={14} className="nv" />) : null}
              </a>
              {expanded ? (
                <div className="sub">
                  {m.children!.map((c) => <a key={c.href} href={c.href} className={p === c.href.split("?")[0] ? "on" : ""}><span className="dot" />{c.label}</a>)}
                </div>
              ) : null}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
