import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { BookOpen, MapPin, Palette, LogOut, PanelLeft, Search } from "lucide-react";
import { requireUser, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { MENU, applyMenuLayout, type MenuOverride } from "@/lib/menu";
import { n, dayEnd } from "@/lib/format";
import { getSetting } from "@/lib/settings";
import { lateCallbackCount } from "@/lib/pbx";
import { allowedPages } from "@/lib/search";
import { Flash, OpenTabs, AutoSubmitSelect } from "@/components/client";
import { CommandPalette, type PaletteItem } from "@/components/command-palette";
import { SideNav } from "@/components/sidenav";
import { LocationReporter } from "@/components/location-reporter";
import { LiveCall } from "@/components/live-call";
import { logout, setUiSkin, stopImpersonating } from "../actions/auth";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const u = await requireUser();
  // Partner rolü yalnız kendi ekranını kullanır (14-partnerler.md "Partner ekranı")
  if (u.roleCode === "PARTNER" && u.partnerId) redirect("/ortak");
  const [rate, counts, brand, layout, pbxOn, taskCount] = await Promise.all([
    db.exchangeRate.findFirst({ orderBy: { date: "desc" } }),
    can(u, "workorders.viewAll")
      ? db.workOrder.groupBy({ by: ["status"], _count: true, where: { status: { in: ["CENTER", "ASSIGNED", "POSTPONED"] } } })
      : Promise.resolve([] as { status: string; _count: number }[]),
    getSetting<string>("companyName", "Teknik Servis"),
    getSetting<MenuOverride[] | null>("menu.layout", null),
    can(u, "pbx.recordings", "pbx.clickToCall") ? db.pbxSetting.count({ where: { isActive: true, webhookSecret: { not: null } } }) : Promise.resolve(0),
    can(u, "tasks.own", "tasks.all") ? db.task.count({ where: { assignedToId: u.id, status: "OPEN", dueAt: { lte: dayEnd() } } }) : Promise.resolve(0),
  ]);
  const lateCallbacks = can(u, "pbx.recordings", "pbx.clickToCall") && (await db.pbxSetting.count({ where: { isActive: true } })) ? await lateCallbackCount() : 0;
  const openCount = counts.reduce((s, c) => s + c._count, 0);
  const menu = applyMenuLayout(MENU.filter((m) => m.perms.length === 0 || can(u, ...m.perms)), layout);
  const quick: PaletteItem[] = [
    ...(can(u, "customers.edit") ? [{ href: "/musteriler/yeni", label: "Yeni müşteri" }] : []),
    ...(can(u, "workorders.create") ? [{ href: "/is-emirleri/yeni", label: "İş emri oluştur" }] : []),
    ...(can(u, "tasks.own", "tasks.all") ? [{ href: "/gorevler", label: "Görevlerim" }] : []),
    ...(can(u, "quotes.manage") ? [{ href: "/teklifler/yeni", label: "Yeni teklif" }] : []),
    ...(can(u, "sales.pos") ? [{ href: "/satis/yeni", label: "Yeni satış" }] : []),
    ...(can(u, "customers.view") ? [{ href: "/musteriler/sorgula", label: "Müşteri sorgula" }] : []),
  ];
  const modules: PaletteItem[] = allowedPages(u).filter((p) => p.label === p.group).map((p) => ({ href: p.href, label: p.label }));
  const initial = (u.name || "?").trim().charAt(0).toLocaleUpperCase("tr");

  return (
    <div className="app-shell">
      <script dangerouslySetInnerHTML={{ __html: `document.body.className='skin-${u.uiSkin}'` }} />
      <CommandPalette quick={quick} modules={modules} />
      {can(u, "staff.technician") && !u.impersonatorId ? <LocationReporter /> : null}
      {pbxOn ? <LiveCall /> : null}
      <Suspense><SideNav items={menu} counts={{ workorders: openCount, tasks: taskCount, pbx: lateCallbacks }} brand={brand} /></Suspense>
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
