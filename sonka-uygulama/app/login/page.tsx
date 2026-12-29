import { login } from "../actions/auth";
import { Suspense } from "react";
import { Flash, PasswordInput } from "@/components/client";
import { KeepForm } from "@/components/keep-form";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const sp = await searchParams;
  return (
    <div className="login-wrap">
      <div className="card login">
        <span className="app-logo" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.7s-6 6.4-6 11a6 6 0 0 0 12 0c0-4.6-6-11-6-11z" /><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5" /></svg></span>
        <h1>Sonka</h1>
        <p className="muted">Hesabınızla giriş yapın.</p>
        <Suspense><Flash /></Suspense>
        <KeepForm action={login} className="grid">
          <input type="hidden" name="next" value={sp.next ?? "/"} />
          <label className="f">E-posta<input name="email" type="email" required autoFocus autoComplete="username" /></label>
          <label className="f">Şifre<PasswordInput name="password" required autoComplete="current-password" /></label>
          <button className="primary" type="submit">Giriş yap</button>
        </KeepForm>
      </div>
    </div>
  );
}
