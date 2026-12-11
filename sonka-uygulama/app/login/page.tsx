import { login } from "../actions/auth";
import { Suspense } from "react";
import { Flash, PasswordInput } from "@/components/client";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const sp = await searchParams;
  return (
    <div className="login-wrap">
      <div className="card login">
        <h1>Teknik Servis</h1>
        <p className="muted">Hesabınızla giriş yapın.</p>
        <Suspense><Flash /></Suspense>
        <form action={login} className="grid">
          <input type="hidden" name="next" value={sp.next ?? "/"} />
          <label className="f">E-posta<input name="email" type="email" required autoFocus autoComplete="username" /></label>
          <label className="f">Şifre<PasswordInput name="password" required autoComplete="current-password" /></label>
          <button className="primary" type="submit">Giriş yap</button>
        </form>
      </div>
    </div>
  );
}
