import { FEATURES } from "@/lib/features";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { MapPin, Palette, PanelLeft, Search } from "lucide-react";
import { GuideLink } from "@/components/guide-link";
import { requireUser, can, seesMoney } from "@/lib/auth";
import { db } from "@/lib/db";
import { applyMenuLayout, menuFor, type MenuOverride } from "@/lib/menu";
import { n, dayEnd } from "@/lib/format";
import { getSetting, getSettings } from "@/lib/settings";
import { lateCallbackCount } from "@/lib/pbx";
import { allowedPages } from "@/lib/search";
import { NavHistory } from "@/components/nav-history";
import { PhotoShrink } from "@/components/photo-shrink";
import { KeepPlace } from "@/components/keep-place";
import { Flash, OpenTabs, MenuToggle, MobileNavBackdrop, TableSorter, SkinBody, SkinSelect } from "@/components/client";
import { CommandPalette, type PaletteItem } from "@/components/command-palette";
import { SideNav } from "@/components/sidenav";
import { LocationReporter } from "@/components/location-reporter";
import { ReminderPopup } from "@/components/reminder-popup";
import { NotifBell } from "@/components/notif-bell";
import { LiveCall } from "@/components/live-call";
import { OfflineSync, OfflineBanner, LogoutButton } from "@/components/offline-sync";
import { OfflineForms } from "@/components/offline-forms";
import { SorBaloncuk } from "@/components/sor-kutusu";
import { izinliKatalog } from "@/lib/sor";
import { logout, setUiSkin, stopImpersonating } from "../actions/auth";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const u = await requireUser();
  // Partner rolü yalnız kendi ekranını kullanır (14-partnerler.md "Partner ekranı")
  if (FEATURES.partner && u.roleCode === "PARTNER" && u.partnerId) redirect("/ortak");
  const [rate, counts, brand, layout, pbxOn, taskCount, foot] = await Promise.all([
    db.exchangeRate.findFirst({ orderBy: { date: "desc" } }),
    can(u, "workorders.viewAll")
      ? db.workOrder.groupBy({ by: ["status"], _count: true, where: { status: { in: ["CENTER", "ASSIGNED", "POSTPONED"] } } })
      : Promise.resolve([] as { status: string; _count: number }[]),
    getSetting<string>("companyName", "Sonka"),
    getSetting<MenuOverride[] | null>("menu.layout", null),
    can(u, "pbx.recordings", "pbx.clickToCall") ? db.pbxSetting.count({ where: { isActive: true, webhookSecret: { not: null } } }) : Promise.resolve(0),
    // bugünkü / geciken görevler + zamanı gelmiş hatırlatmalar
    can(u, "tasks.own", "tasks.all") ? Promise.all([db.task.count({ where: { assignedToId: u.id, status: "OPEN", dueAt: { lte: dayEnd() } } }), db.reminder.count({ where: { userId: u.id, status: "OPEN", remindAt: { lte: new Date() } } })]).then(([a, b]) => a + b) : Promise.resolve(0),
    getSettings(["footerSupportUrl", "footerDeveloperName", "footerDeveloperUrl"]),
  ]);
  const safeUrl = (x: unknown) => (typeof x === "string" && /^https?:\/\//i.test(x) ? x : "");
  const supportUrl = safeUrl(foot.footerSupportUrl), devUrl = safeUrl(foot.footerDeveloperUrl);
  const devName = typeof foot.footerDeveloperName === "string" ? foot.footerDeveloperName : "";
  const lateCallbacks = can(u, "pbx.recordings", "pbx.clickToCall") && (await db.pbxSetting.count({ where: { isActive: true } })) ? await lateCallbackCount() : 0;
  const openCount = counts.reduce((s, c) => s + c._count, 0);
  const menu = applyMenuLayout(menuFor((p) => can(u, ...p), layout), layout);
  const sorKatalog = izinliKatalog(u);
  const quick: PaletteItem[] = [
    ...(can(u, "customers.edit") ? [{ href: "/musteriler/yeni", label: "Yeni müşteri" }] : []),
    ...(can(u, "workorders.create") ? [{ href: "/is-emirleri/yeni", label: "Servis oluştur" }] : []),
    ...(can(u, "tasks.own", "tasks.all") ? [{ href: "/takvim", label: "Takvim: görev ve hatırlatma" }] : []),
    ...(can(u, "quotes.manage") ? [{ href: "/teklifler/yeni", label: "Yeni teklif" }] : []),
    ...(can(u, "sales.pos") ? [{ href: "/satis/yeni", label: "Yeni satış" }] : []),
    ...(can(u, "customers.view") ? [{ href: "/musteriler/sorgula", label: "Müşteri sorgula" }] : []),
  ];
  const modules: PaletteItem[] = allowedPages(u).filter((p) => p.label === p.group).map((p) => ({ href: p.href, label: p.label }));
  const initial = (u.name || "?").trim().charAt(0).toLocaleUpperCase("tr");

  return (
    <div className="app-shell">
      <script dangerouslySetInnerHTML={{ __html: `document.body.className='skin-${u.uiSkin}';try{if(localStorage.getItem('sonka_nav')==='hidden')document.documentElement.dataset.nav='hidden'}catch(e){}` }} />
      <SkinBody skin={u.uiSkin} />
      <CommandPalette quick={quick} modules={modules} />
      <TableSorter />
      {/* Konum izni yalnız sahaya çıkan teknisyene sorulur: saha personeli (staff.technician) olup tüm servisleri görmeyen
          (workorders.viewAll yok) kullanıcı. Yönetici, muhasebeci, patron ve süperadmin servislerin tümünü gördüğü için sorulmaz. */}
      {!u.isSuper && can(u, "staff.technician") && !can(u, "workorders.viewAll") && !u.impersonatorId ? <LocationReporter /> : null}
      {can(u, "tasks.own", "tasks.all") && !u.impersonatorId ? <ReminderPopup /> : null}
      {pbxOn ? <LiveCall /> : null}
      <MobileNavBackdrop />
      {/* [MÜŞTERİ İSTEĞİ 2026-12-22] "Bir şey sor" baloncuğu her sayfada sağ altta; herkes yalnız yetkisi olan soruları sorar */}
      {sorKatalog.length ? <SorBaloncuk katalog={sorKatalog} /> : null}
      <Suspense><SideNav items={menu} counts={{ workorders: openCount, tasks: taskCount, calendar: taskCount, pbx: lateCallbacks }} brand={brand} /></Suspense>
      <div className="main">
        {u.impersonatorId ? (
          <div className="imp">
            <span><b>{u.name}</b> olarak görüntülüyorsunuz ({u.impersonatorName}).</span>
            <form action={stopImpersonating}><button className="sm">Geri dön</button></form>
          </div>
        ) : null}
        <header className="app-header noprint">
          <MenuToggle><PanelLeft size={18} /></MenuToggle>
          <NavHistory />
          <PhotoShrink />
          {/* yer tutucu, internetsiz form dinleyicisinden önce kurulsun diye burada */}
          <Suspense><KeepPlace /></Suspense>
          <form className="app-search" action="/ara" method="get">
            <Search size={15} className="si" />
            <input id="genel-arama" name="q" placeholder="Müşteri, servis veya işlem ara..." minLength={2} />
            <kbd>Ctrl K</kbd>
          </form>
          <GuideLink />
          <OfflineSync userId={u.id} offlineEnabled={!u.impersonatorId} />
          {u.branchName ? <span className="hpill ghost"><MapPin size={13} /> {u.branchName}</span> : null}
          {seesMoney(u) ? ( // [2026-12-29 son prova] teknisyen dolar kurunu görmez (sayfası da ona kapalı)
            <Link href="/urunler/doviz-kuru" className="hpill rate" title="Dolar kuru">
              <b>$</b> {rate ? n(rate.usdTry).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "—"}
            </Link>
          ) : null}
          <form action={setUiSkin} className="hpill skin-toggle">
            <Palette size={13} />
            <SkinSelect name="skin" defaultValue={u.uiSkin} aria-label="Görünüm">
              <option value="KLASIK">Açık</option>
              <option value="MODERN">Karanlık</option>
              <option value="RENKLI">Renkli</option>
            </SkinSelect>
          </form>
          <NotifBell />
          <Link href="/ayarlar/profil" className="app-user">
            <span className="app-avatar">{initial}</span>
            <span><b>{u.name}</b><small className="app-role">{u.roleName}</small></span>
          </Link>
          <LogoutButton action={logout} />
        </header>
        <Suspense><OpenTabs /></Suspense>
        <main className="content">
          <OfflineBanner userId={u.id} enabled={!u.impersonatorId} />
          <OfflineForms userId={u.id} enabled={!u.impersonatorId} />
          <Suspense><Flash /></Suspense>
          {children}
        </main>
        <footer className="app-footer noprint">
          <span>{brand} · Sonka</span>
          <span className="sep">·</span><Link href="/ayarlar/kilavuz">Kılavuz</Link>
          {supportUrl ? <><span className="sep">·</span><a href={supportUrl} target="_blank" rel="noopener noreferrer">Destek</a></> : null}
          {devName || devUrl ? <><span className="sep">·</span>{devUrl ? <a href={devUrl} target="_blank" rel="noopener noreferrer">{devName || "Yazılımcı"}</a> : <span>{devName}</span>}</> : null}
        </footer>
      </div>
    </div>
  );
}
