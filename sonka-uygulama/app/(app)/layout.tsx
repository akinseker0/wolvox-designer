import { Suspense } from "react";
import Link from "next/link";
import { BookOpen, MapPin, Palette, LogOut, PanelLeft, Search } from "lucide-react";
import { requireUser, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { MENU, applyMenuLayout, type MenuOverride } from "@/lib/menu";
import { n } from "@/lib/format";
import { getSetting } from "@/lib/settings";
import { Flash, OpenTabs, SearchHotkey, AutoSubmitSelect } from "@/components/client";
import { SideNav } from "@/components/sidenav";
import { LocationReporter } from "@/components/location-reporter";
import { LiveCall } from "@/components/live-call";
import { logout, setUiSkin, stopImpersonating } from "../actions/auth";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const u = await requireUser();
  const [rate, counts, brand, layout, pbxOn] = await Promise.all([
    db.exchangeRate.findFirst({ orderBy: { date: "desc" } }),
    can(u, "workorders.viewAll")
      ? db.workOrder.groupBy({ by: ["status"], _count: true, where: { status: { in: ["CENTER", "ASSIGNED", "POSTPONED"] } } })
      : Promise.resolve([] as { status: string; _count: number }[]),
    getSetting<string>("companyName", "Teknik Servis"),
    getSetting<MenuOverride[] | null>("menu.layout", null),
    can(u, "pbx.recordings", "pbx.clickToCall") ? db.pbxSetting.count({ where: { isActive: true, webhookSecret: { not: null } } }) : Promise.resolve(0),
  ]);
  const openCount = counts.reduce((s, c) => s + c._count, 0);
  const menu = applyMenuLayout(MENU.filter((m) => m.perms.length === 0 || can(u, ...m.perms)), layout);
  const initial = (u.name || "?").trim().charAt(0).toLocaleUpperCase("tr");

  return (
    <div className="app-shell">
      <script dangerouslySetInnerHTML={{ __html: `document.body.className='skin-${u.uiSkin}'` }} />
      <SearchHotkey />
      {can(u, "staff.technician") && !u.impersonatorId ? <LocationReporter /> : null}
      {pbxOn ? <LiveCall /> : null}
      <Suspense><SideNav items={menu} counts={{ workorders: openCount }} brand={brand} /></Suspense>
      <div className="main">
        {u.impersonatorId ? (
          <div className="imp">
            <span><b>{u.name}</b> olarak görüntülüyorsunuz ({u.impersonatorName}).</span>
            <form action={stopImpersonating}><button className="sm">Geri dön</button></form>
          </div>
        ) : null}
        <header className="app-header noprint">
          <span className="hb" aria-hidden><PanelLeft size={18} /></span>
          <form className="app-search" action="/ara" method="get">
            <Search size={15} className="si" />
            <input id="genel-arama" name="q" placeholder="Müşteri, iş emri veya işlem ara..." minLength={2} />
            <kbd>Ctrl K</kbd>
          </form>
          <Link href="/ayarlar/kilavuz" className="hb" title="Kılavuz"><BookOpen size={18} /></Link>
          {u.branchName ? <span className="hpill ghost"><MapPin size={13} /> {u.branchName}</span> : null}
          <Link href="/urunler/doviz-kuru" className="hpill rate" title="Dolar kuru">
            <b>$</b> {rate ? n(rate.usdTry).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "—"}
          </Link>
          <form action={setUiSkin} className="hpill skin-toggle">
            <Palette size={13} />
            <AutoSubmitSelect name="skin" defaultValue={u.uiSkin} aria-label="Görünüm">
              <option value="KLASIK">Klasik</option>
              <option value="MODERN">Modern</option>
              <option value="RENKLI">Renkli</option>
            </AutoSubmitSelect>
          </form>
          <Link href="/ayarlar/profil" className="app-user">
            <span className="app-avatar">{initial}</span>
            <span><b>{u.name}</b><small className="app-role">{u.roleName}</small></span>
          </Link>
          <form action={logout}><button className="hb" title="Çıkış" aria-label="Çıkış"><LogOut size={17} /></button></form>
        </header>
        <Suspense><OpenTabs /></Suspense>
        <main className="content">
          <Suspense><Flash /></Suspense>
          {children}
        </main>
        <footer className="app-footer noprint">Teknik servis yönetimi · Sonka kopyası</footer>
      </div>
    </div>
  );
}
