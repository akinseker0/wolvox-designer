// Cari mutabakat yanıt sayfası (oturum gerekmez; bağlantıdaki rastgele anahtar yeterli).
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { reconciliationExpired, RECONCILIATION_DAYS } from "@/lib/cari-statement";
import { companyInfo } from "@/lib/quoteData";
import { d, dt, tl } from "@/lib/format";
import { answerReconciliation } from "@/app/actions/mutabakat";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Cari mutabakat", robots: { index: false, follow: false }, referrer: "no-referrer" };

const WRAP: React.CSSProperties = { maxWidth: 560, margin: "0 auto", padding: "18px 12px 40px" };
const MUTED: React.CSSProperties = { color: "#6b7785", fontSize: 12.75 };

export default async function Mutabakat({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ hata?: string }> }) {
  const { token } = await params;
  const sp = await searchParams;
  const co = await companyInfo();
  const r = /^[\w-]{16,64}$/.test(token) ? await db.cariReconciliation.findUnique({ where: { token }, include: { customer: { select: { name: true, taxNumber: true } } } }) : null;
  const head = (
    <header style={{ marginBottom: 12 }}>
      <h2 style={{ margin: 0 }}>{co.name}</h2>
      {co.phones[0] && <div style={MUTED}>{co.phones[0]}</div>}
    </header>
  );
  if (!r) return <main style={WRAP}>{head}<div className="warnbox">Mutabakat bulunamadı. Bağlantıyı size gönderen firmayla görüşün.</div></main>;
  if (reconciliationExpired(r) && r.status !== "ONAYLANDI" && r.status !== "ITIRAZ") return <main style={WRAP}>{head}<div className="warnbox">Bu mutabakat bağlantısının süresi doldu ({RECONCILIATION_DAYS} gün). Güncel mutabakat için firmayla görüşün.</div></main>;
  const b = Number(r.balance);
  const side = Math.abs(b) < 0.005 ? "Bakiye sıfırdır." : b > 0 ? `${tl(b)} firmamıza BORÇLU görünüyorsunuz.` : `${tl(-b)} firmamızdan ALACAKLI görünüyorsunuz.`;
  const answered = r.status === "ONAYLANDI" || r.status === "ITIRAZ";
  return (
    <main style={WRAP}>
      {head}
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Cari hesap mutabakatı</h3>
        <p>Sayın <b>{r.customer.name}</b>,</p>
        <p>Kayıtlarımıza göre <b>{d(r.asOf)}</b> tarihi itibarıyla cari hesabınızda <b>{side}</b></p>
        <p style={MUTED}>Kayıtlarınızla karşılaştırıp aşağıdan yanıt vermenizi rica ederiz. Mutabık değilseniz farkı ve kendi kayıtlarınızdaki bakiyeyi yazın.</p>
        {answered ? (
          <div className="okbox" style={{ borderColor: "#9fd5b1", background: "#eefaf2", padding: 10, borderRadius: 8 }}>
            Yanıtınız alındı: <b>{r.status === "ONAYLANDI" ? "Mutabıkız" : "Mutabık değiliz"}</b>{r.answerName ? ` · ${r.answerName}` : ""}{r.answeredAt ? ` · ${dt(r.answeredAt)}` : ""}.
            {r.answerNote ? <div style={MUTED}>{r.answerNote}</div> : null}
          </div>
        ) : (
          <form action={answerReconciliation} style={{ display: "grid", gap: 10 }}>
            <input type="hidden" name="token" value={token} />
            {sp.hata === "ad" ? <div className="warnbox">Adınızı ve soyadınızı yazın.</div> : null}
            {sp.hata === "not" ? <div className="warnbox">Mutabık değilseniz farkı açıklama kısmına yazın.</div> : null}
            <label className="f">Yanıtlayan ad soyad<input name="answerName" required maxLength={120} /></label>
            <label className="f">Açıklama (mutabık değilseniz zorunlu)<textarea name="answerNote" rows={3} maxLength={2000} /></label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className="btn primary" name="answer" value="ONAYLANDI" type="submit">Mutabıkız</button>
              <button className="btn" name="answer" value="ITIRAZ" type="submit">Mutabık değiliz</button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
