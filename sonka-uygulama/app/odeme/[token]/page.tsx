// Müşterinin ödeme sayfası (oturum gerekmez; link içindeki rastgele anahtar yeterli).
// Kart bilgisi bu sayfaya hiç girilmez: "Kartla öde" müşteriyi sağlayıcının 3D Secure sayfasına götürür.
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { checkAttempt, linkByToken, linkScope, PROVIDER_LABEL, scopeTotal } from "@/lib/pay/core";
import { companyInfo } from "@/lib/quoteData";
import { tl } from "@/lib/format";
import { startPayment } from "@/app/actions/pay";
import { KeepForm } from "@/components/keep-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ödeme", robots: { index: false, follow: false }, referrer: "no-referrer" };

const WRAP: React.CSSProperties = { maxWidth: 520, margin: "0 auto", padding: "18px 12px 40px" };
const MUTED: React.CSSProperties = { color: "#6b7785", fontSize: 12.75 };
const OKBOX: React.CSSProperties = { borderColor: "#9fd5b1", background: "#eefaf2" };
type SP = Promise<Record<string, string | undefined>>;

export default async function PayPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: SP }) {
  const { token } = await params;
  const sp = await searchParams;
  const co = await companyInfo();
  const head = (
    <header style={{ marginBottom: 12 }}>
      <h2 style={{ margin: 0 }}>{co.name}</h2>
      {co.phones[0] && <div style={MUTED}>{co.phones[0]}</div>}
    </header>
  );
  const l = await linkByToken(token);
  if (!l) return <main style={WRAP}>{head}<div className="warnbox">Ödeme linki bulunamadı. Linki size gönderen firmayla görüşün.</div></main>;

  // Dönüş: ?d=<deneme>. Sonucu sağlayıcıdan doğrular; PayTR sonucu imzalı bildirimle gelir.
  let att = sp.d && /^[\w-]{10,40}$/.test(sp.d) ? await db.paymentAttempt.findFirst({ where: { id: sp.d, linkId: l.id } }) : null;
  if (att && att.status === "PENDING" && (!att.checkedAt || Date.now() - +att.checkedAt > 8000)) {
    await checkAttempt(att);
    att = await db.paymentAttempt.findUnique({ where: { id: att.id } });
  }
  const link = att?.status === "PAID" ? { ...l, ...(await db.paymentLink.findUniqueOrThrow({ where: { id: l.id } })) } : l;
  const young = att ? Date.now() - +att.createdAt < 30 * 60_000 : false;
  const waiting = att?.status === "PENDING" && young && (sp.f !== "1" || att.provider === "PAYTR");

  if (link.status === "PAID" || att?.status === "PAID") {
    return (
      <main style={WRAP}>{head}
        <div className="warnbox" style={OKBOX}>
          <b>Ödemeniz alındı.</b> {att?.status === "PAID" ? tl(att.amount) : link.paidAmount != null ? tl(link.paidAmount) : ""} — teşekkür ederiz.
          {att?.testMode && <div style={MUTED}>Bu bir deneme ödemesiydi, karttan para çekilmedi.</div>}
        </div>
      </main>
    );
  }
  if (waiting) {
    return (
      <main style={WRAP}>{head}
        <meta httpEquiv="refresh" content="5" />
        <div className="warnbox">Ödemeniz kontrol ediliyor… Bu sayfa kendiliğinden yenilenir.</div>
        <p style={MUTED}>Kartınızdan çekim yapıldıysa sayfayı kapatsanız da ödeme kaydedilir. Tekrar ödeme yapmayın.</p>
      </main>
    );
  }
  if (link.status !== "PENDING") {
    const why = link.status === "EXPIRED" ? "Bu ödeme linkinin süresi doldu." : link.note === "Ödenecek borç kalmadı" ? "Ödenecek borcunuz kalmadı." : "Bu ödeme linki artık geçerli değil.";
    return <main style={WRAP}>{head}<div className="warnbox">{why} Yeni link için firmayla görüşün.</div></main>;
  }

  const items = await linkScope(db, link);
  const total = scopeTotal(items);
  const failed = att && (att.status === "FAILED" || att.status === "CANCELLED" || sp.f === "1");
  return (
    <main style={WRAP}>
      {head}
      {sp.hata && <div className="warnbox" role="alert">{sp.hata}</div>}
      {failed && !sp.hata && <div className="warnbox" role="alert">Ödeme tamamlanmadı; karttan para çekilmedi. Tekrar deneyebilirsiniz.</div>}
      <section className="card">
        <p style={{ margin: "0 0 8px" }}>Sayın <b>{link.customer.name}</b>, ödenecek tutar:</p>
        {items.map((i) => (
          <div key={i.kind + i.id} style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "6px 0", borderTop: "1px solid #eef0f3" }}>
            <span>{i.label}<div style={MUTED}>{i.date.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })}</div></span><b style={{ whiteSpace: "nowrap" }}>{tl(i.remaining)}</b>
          </div>
        ))}
        <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0 4px", borderTop: "2px solid #dfe3e8", fontSize: 17 }}><span>Toplam</span><b>{tl(total)}</b></div>
        {total > 0.009 ? (
          <KeepForm action={startPayment} style={{ marginTop: 10 }}>
            <input type="hidden" name="token" value={link.token} />
            <button className="primary" style={{ width: "100%", padding: "11px 0", fontSize: 16 }}>Kartla öde</button>
          </KeepForm>
        ) : <p style={MUTED}>Ödenecek borcunuz yok.</p>}
        <p style={{ ...MUTED, marginTop: 10 }}>
          Kart bilgilerinizi {PROVIDER_LABEL[link.provider]} güvenli ödeme sayfasında, bankanızın 3D Secure onayıyla girersiniz; {co.name} kart bilginizi görmez.
          Link {link.expiresAt.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })} tarihine kadar geçerli.
        </p>
      </section>
    </main>
  );
}
