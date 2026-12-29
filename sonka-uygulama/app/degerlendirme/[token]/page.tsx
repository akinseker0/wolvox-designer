// [MÜŞTERİ 2026-12-25] Servis değerlendirme sayfası (oturum gerekmez). Yalnız firma adı, hizmet ve servis tarihi görünür;
// telefon, adres ya da tutar yoktur. Son adımda, verilen yıldıza bakılmadan herkese "Google'da da yorum yaz" (ayarda
// bağlantı girildiyse). Google yalnız memnun müşteriden yorum istenmesine izin vermez.
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { companyInfo } from "@/lib/quoteData";
import { getSetting } from "@/lib/settings";
import { d } from "@/lib/format";
import { submitRating } from "@/app/actions/rating";
import { KeepForm } from "@/components/keep-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Servis değerlendirmesi", robots: { index: false, follow: false }, referrer: "no-referrer" };

const WRAP: React.CSSProperties = { maxWidth: 480, margin: "0 auto", padding: "18px 14px 40px" };
const MUTED: React.CSSProperties = { color: "#6b7785", fontSize: 13 };

export default async function RatingPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ hata?: string }> }) {
  const { token } = await params;
  const sp = await searchParams;
  const [co, google] = await Promise.all([companyInfo(), getSetting<string>("googleReviewUrl", "")]);
  const head = <header style={{ marginBottom: 14 }}><h2 style={{ margin: 0 }}>{co.name}</h2></header>;
  const r = /^[\w-]{20,64}$/.test(token)
    ? await db.serviceRating.findUnique({ where: { token }, select: { stars: true, workOrder: { select: { status: true, doneAt: true, completedAt: true, service: { select: { name: true } } } } } })
    : null;
  const box = (text: React.ReactNode) => <main style={WRAP} className="rating-page">{head}<div className="warnbox">{text}</div></main>;
  if (!r) return box("Değerlendirme bağlantısı bulunamadı. Bağlantıyı size gönderen firmayla görüşebilirsiniz.");
  if (r.workOrder.status === "CANCELLED") return box("Bu servis iptal edildiği için değerlendirme yapılamıyor.");
  const googleOk = /^https:\/\/[^\s<>"]+$/i.test(google);
  if (r.stars != null) {
    return (
      <main style={WRAP} className="rating-page">{head}
        <section className="card">
          <h3 style={{ marginTop: 0 }}>Teşekkür ederiz</h3>
          <p>Değerlendirmeniz alındı.</p>
          {googleOk ? (
            <>
              <p style={MUTED}>Deneyiminizi Google&apos;da da paylaşabilirsiniz.</p>
              <a className="btn primary rating-google" href={google} target="_blank" rel="noopener noreferrer">Google&apos;da da yorum yaz</a>
            </>
          ) : null}
        </section>
      </main>
    );
  }
  if (r.workOrder.status !== "DONE" && r.workOrder.status !== "COMPLETED") return box("Bu servis henüz tamamlanmadı; tamamlanınca değerlendirebilirsiniz.");
  const when = r.workOrder.doneAt ?? r.workOrder.completedAt;
  return (
    <main style={WRAP} className="rating-page">{head}
      {sp.hata ? <div className="warnbox" role="alert">Lütfen 1 ile 5 arasında yıldız seçin.</div> : null}
      <section className="card">
        <h3 style={{ marginTop: 0 }}>Servisimizi değerlendirir misiniz?</h3>
        <p style={MUTED}>{r.workOrder.service.name}{when ? ` · ${d(when)}` : ""}</p>
        <KeepForm action={submitRating}>
          <input type="hidden" name="token" value={token} />
          <fieldset className="rating-stars" aria-label="Yıldız">
            <legend style={{ fontSize: 14, marginBottom: 6 }}>Memnuniyetiniz (1 kötü, 5 çok iyi)</legend>
            {[5, 4, 3, 2, 1].map((n) => (
              <span key={n}><input type="radio" id={`y${n}`} name="stars" value={n} required /><label htmlFor={`y${n}`} title={`${n} yıldız`} aria-label={`${n} yıldız`}>★</label></span>
            ))}
          </fieldset>
          <label className="f" style={{ marginTop: 12 }}>Yorumunuz (isteğe bağlı)<textarea name="comment" rows={4} maxLength={1000} /></label>
          <button className="primary" style={{ width: "100%", padding: "11px 0", fontSize: 16, marginTop: 12 }}>Gönder</button>
        </KeepForm>
      </section>
    </main>
  );
}
