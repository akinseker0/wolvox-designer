import { Suspense } from "react";
import Link from "next/link";
import { requireUser, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { MENU } from "@/lib/menu";
import { n } from "@/lib/format";
import { Flash, NavLink, OpenTabs, SearchHotkey, AutoSubmitSelect } from "@/components/client";
import { logout, setUiSkin, stopImpersonating } from "../actions/auth";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const u = await requireUser();
  const [rate, counts] = await Promise.all([
    db.exchangeRate.findFirst({ orderBy: { date: "desc" } }),
    can(u, "workorders.viewAll")
      ? db.workOrder.groupBy({ by: ["status"], _count: true, where: { status: { in: ["CENTER", "ASSIGNED", "DONE"] } } })
      : Promise.resolve([] as { status: string; _count: number }[]),
  ]);
  const openCount = counts.reduce((s, c) => s + (c.status === "DONE" ? 0 : c._count), 0);
  const menu = MENU.filter((m) => m.perms.length === 0 || can(u, ...m.perms));

  return (
    <div className={`shell`}>
      <script dangerouslySetInnerHTML={{ __html: `document.body.className='skin-${u.uiSkin}'` }} />
      <SearchHotkey />
      <nav className="side noprint">
        <div className="brand">Teknik Servis</div>
        {menu.map((m) => (
          <NavLink key={m.key} href={m.href}>
            <span className="ic">{m.icon}</span>
            {m.label}
            {m.key === "workorders" && openCount > 0 ? <span className="pill-count">{openCount}</span> : null}
          </NavLink>
        ))}
        <div className="small muted" style={{ padding: "18px 10px" }}>Sonka teknik servis kopyası</div>
      </nav>
      <div className="main">
        {u.impersonatorId ? (
          <div className="imp">
            <span><b>{u.name}</b> olarak görüntülüyorsunuz ({u.impersonatorName}).</span>
            <form action={stopImpersonating}><button className="sm">Geri dön</button></form>
          </div>
        ) : null}
        <header className="topbar noprint">
          <form className="search" action="/ara" method="get">
            <input id="genel-arama" name="q" placeholder="Müşteri, telefon, iş no ara (Ctrl K)" minLength={2} />
          </form>
          <Link href="/ayarlar/kilavuz" title="Kılavuz">? Kılavuz</Link>
          <span className="sp" />
          {u.branchName ? <span className="muted">{u.branchName}</span> : null}
          <Link href="/urunler/doviz-kuru" className="muted" title="Dolar kuru">
            $ {rate ? n(rate.usdTry).toLocaleString("tr-TR", { minimumFractionDigits: 4 }) : "—"}
          </Link>
          <form action={setUiSkin}>
            <AutoSubmitSelect name="skin" defaultValue={u.uiSkin} aria-label="Görünüm">
              <option value="KLASIK">Klasik</option>
              <option value="MODERN">Modern</option>
              <option value="RENKLI">Renkli</option>
            </AutoSubmitSelect>
          </form>
          <Link href="/ayarlar/profil">{u.name} · <span className="muted">{u.roleName}</span></Link>
          <form action={logout}><button className="sm">Çıkış</button></form>
        </header>
        <Suspense><OpenTabs /></Suspense>
        <main className="content">
          <Suspense><Flash /></Suspense>
          {children}
        </main>
      </div>
    </div>
  );
}
