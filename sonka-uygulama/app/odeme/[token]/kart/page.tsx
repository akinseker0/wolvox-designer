// PayTR iFrame: kart formu PayTR'nin kendi sayfasında (paytr.com) açılır; bu sayfa yalnız çerçeveyi gösterir.
import type { Metadata } from "next";
import Script from "next/script";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { linkByToken } from "@/lib/pay/core";
import { tl } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kartla öde", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function PaytrFrame({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { token } = await params;
  const sp = await searchParams;
  const l = await linkByToken(token);
  const t = sp.t ?? "";
  const att = l && sp.d && /^[\w-]{10,40}$/.test(sp.d) ? await db.paymentAttempt.findFirst({ where: { id: sp.d, linkId: l.id, provider: "PAYTR" } }) : null;
  if (!l || !att || att.status !== "PENDING" || !/^[A-Za-z0-9]{8,200}$/.test(t)) redirect(`/odeme/${encodeURIComponent(token)}`);
  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "12px 8px 30px" }}>
      <p style={{ margin: "0 0 8px" }}>Ödenecek tutar: <b>{tl(att.amount)}</b>{att.testMode ? " (deneme ödemesi)" : ""}</p>
      <Script src="https://www.paytr.com/js/iframeResizer.min.js" strategy="afterInteractive" />
      <iframe src={`https://www.paytr.com/odeme/guvenli/${t}`} id="paytriframe" title="PayTR güvenli ödeme" style={{ width: "100%", minHeight: 620, border: 0 }} />
      <Script id="paytr-resize" strategy="lazyOnload">{`try{iFrameResize({},'#paytriframe')}catch(e){}`}</Script>
    </main>
  );
}
