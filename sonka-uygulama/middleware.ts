import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, readSession } from "./lib/session";

// Oturumsuz açılabilen yollar: giriş, müşteri portalı, sağlayıcı geri bildirimleri, PWA dosyaları.
const PUBLIC = [/^\/login/, /^\/mutabakat\//, /^\/ekstre\//, /^\/belge\//, /^\/hesabim/, /^\/odeme\//, /^\/api\/odeme\//, /^\/api\/odeal\//, /^\/api\/santral\/olay/, /^\/api\/zamanlayici$/, /^\/sw\.js$/, /^\/offline\.html$/, /^\/manifest\.webmanifest$/, /^\/icon-/];

const https = (req: NextRequest) => (req.headers.get("x-forwarded-proto") ?? req.nextUrl.protocol.replace(":", "")).split(",")[0].trim() === "https";
const hsts = (req: NextRequest, res: NextResponse) => {
  if (https(req)) res.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  return res;
};

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (PUBLIC.some((r) => r.test(pathname))) return hsts(req, NextResponse.next());
  const s = await readSession(req.cookies.get(SESSION_COOKIE)?.value);
  if (!s) {
    if (pathname.startsWith("/api/")) return NextResponse.json({ error: "Oturum yok" }, { status: 401 });
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = pathname === "/" ? "" : `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }
  return hsts(req, NextResponse.next());
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
