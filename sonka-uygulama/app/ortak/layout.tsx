import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { requirePartner } from "@/lib/partnerPortal";
import { getSetting } from "@/lib/settings";
import { Flash, SkinBody } from "@/components/client";
import { logout, stopImpersonating } from "../actions/auth";
import { OrtakNav } from "./nav";
import { KeepForm } from "@/components/keep-form";

export const dynamic = "force-dynamic";

/** Partner rolündeki kullanıcının ekranı: yalnız kendi firmasının işleri, müşterileri, tahsilatı, carisi ve stoğu */
export default async function OrtakLayout({ children }: { children: React.ReactNode }) {
  const { me, partner } = await requirePartner();
  const brand = await getSetting<string>("companyName", "Sonka");
  return (
    <div className="main">
      <script dangerouslySetInnerHTML={{ __html: `document.body.className='skin-${me.uiSkin}'` }} />
      <SkinBody skin={me.uiSkin} />
      {me.impersonatorId ? (
        <div className="imp">
          <span><b>{me.name}</b> olarak görüntülüyorsunuz ({me.impersonatorName}).</span>
          <KeepForm action={stopImpersonating}><button className="sm">Geri dön</button></KeepForm>
        </div>
      ) : null}
      <header className="app-header noprint">
        <b>{brand}</b>
        <span style={{ flex: 1 }}>· {partner.name}</span>
        <span className="app-user"><span><b>{me.name}</b><small className="app-role">Partner</small></span></span>
        <KeepForm action={logout}><button className="hb" title="Çıkış" aria-label="Çıkış"><LogOut size={17} /></button></KeepForm>
      </header>
      <OrtakNav />
      <main className="content">
        <Suspense><Flash /></Suspense>
        {children}
      </main>
    </div>
  );
}
