// iyzico ödeme sayfasından dönüş. Gelen veriye güvenilmez: sonuç iyzico'ya sorularak doğrulanır.
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { appBaseUrl, checkAttempt } from "@/lib/pay/core";
import { allow, clientIp } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

async function handle(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get("d") ?? "";
  const baseUrl = await appBaseUrl();
  if (!(await allow(`iyzico:ret:${await clientIp()}`, 60, 600_000))) return new Response("Çok fazla istek", { status: 429 });
  const at = /^[a-z0-9]{20,40}$/.test(id) ? await db.paymentAttempt.findUnique({ where: { id }, include: { link: { select: { token: true } } } }) : null;
  if (!at || at.provider !== "IYZICO") return NextResponse.redirect(`${baseUrl}/`, 303);
  if (req.method === "POST") {
    const fd = await req.formData().catch(() => null);
    const token = fd?.get("token");
    // Dönen token bu denemenin token'ı değilse yok sayılır
    if (token && at.providerRef && String(token) !== at.providerRef) return NextResponse.redirect(`${baseUrl}/odeme/${at.link.token}?d=${at.id}`, 303);
  }
  await checkAttempt(at);
  return NextResponse.redirect(`${baseUrl}/odeme/${at.link.token}?d=${at.id}`, 303);
}
export const POST = handle;
export const GET = handle;
