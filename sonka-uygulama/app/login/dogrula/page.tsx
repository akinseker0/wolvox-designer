import { redirect } from "next/navigation";
import { Suspense } from "react";
import QRCode from "qrcode";
import { db } from "@/lib/db";
import { getPending, ensureTotpSecret, totpFor } from "@/lib/twofa";
import { companyInfo } from "@/lib/quoteData";
import { showPhone } from "@/lib/format";
import { Flash } from "@/components/client";
import { verifyLoginCode, resendLoginSms } from "../../actions/auth";
import { KeepForm } from "@/components/keep-form";

export const dynamic = "force-dynamic";

export default async function Dogrula({ searchParams }: { searchParams: Promise<{ sms?: string }> }) {
  const sp = await searchParams;
  const p = await getPending();
  if (!p) redirect(`/login?hata=${encodeURIComponent("Süre doldu; yeniden giriş yapın")}`);
  const u = await db.user.findUnique({ where: { id: p.uid } });
  if (!u) redirect("/login");
  const useSms = u.smsOtpEnabled && (!u.totpEnabled || sp.sms === "1");
  let setup: { qr: string; secret: string } | null = null;
  if (!useSms && u.totpEnabled) {
    const secret = await ensureTotpSecret(u.id);
    if (secret) {
      const co = await companyInfo();
      const uri = totpFor(secret, u.email, co.name).toString();
      setup = { qr: await QRCode.toDataURL(uri, { margin: 1, width: 200 }), secret: secret.replace(/(.{4})/g, "$1 ").trim() };
    }
  }
  const maskedPhone = u.phone ? showPhone(u.phone).replace(/\d(?=(?:\D*\d){2})/g, "•") : "";
  return (
    <div className="login-wrap">
      <div className="card login">
        <h1>Giriş doğrulama</h1>
        <Suspense><Flash /></Suspense>
        {useSms ? (
          <p className="muted">{maskedPhone} numarasına gönderilen 6 haneli kodu yazın. Kod 5 dakika geçerli.</p>
        ) : setup ? (
          <>
            <p className="muted">Hesabınızda doğrulama uygulaması açıldı. Google Authenticator, Microsoft Authenticator gibi bir uygulamayla bu kodu okutun, sonra uygulamadaki 6 haneli kodu yazın.</p>
            <div style={{ textAlign: "center", margin: "8px 0" }}><img src={setup.qr} alt="Doğrulama uygulaması QR kodu" width={200} height={200} /></div>
            <p className="small muted">Okutamıyorsanız anahtarı elle girin: <b style={{ fontFamily: "monospace" }}>{setup.secret}</b></p>
          </>
        ) : (
          <p className="muted">Doğrulama uygulamanızdaki 6 haneli kodu yazın.</p>
        )}
        <KeepForm action={verifyLoginCode} className="grid">
          <input type="hidden" name="method" value={useSms ? "sms" : "totp"} />
          <label className="f">Kod<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} required autoFocus /></label>
          <button className="primary" type="submit">Doğrula</button>
        </KeepForm>
        <div className="inline" style={{ marginTop: 10, gap: 12, flexWrap: "wrap" }}>
          {useSms ? <KeepForm action={resendLoginSms}><button className="sm" type="submit">Kodu tekrar gönder</button></KeepForm> : null}
          {!useSms && u.smsOtpEnabled ? <KeepForm action={resendLoginSms}><button className="sm" type="submit">SMS ile kod gönder</button></KeepForm> : null}
          {useSms && u.totpEnabled ? <a className="small" href="/login/dogrula">Doğrulama uygulamasını kullan</a> : null}
          <a className="small" href="/login">Başka hesapla giriş</a>
        </div>
      </div>
    </div>
  );
}
