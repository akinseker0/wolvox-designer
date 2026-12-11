"use server";
// Müşteri portalı girişi. Gerçekte kod SMS ile gider; kopyada SMS bağlı değil, yalnız deneme numaraları
// .env'deki PORTAL_TEST_CODE ile girebilir (tanımlı değilse deneme girişi kapalı).
import { redirect } from "next/navigation";
import { timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";
import { normPhone, str } from "@/lib/format";
import { clearPortal, setPortal } from "@/lib/portal";

const back = (q: Record<string, string>) => redirect(`/hesabim?${new URLSearchParams(q).toString()}`);

export async function portalRequestCode(fd: FormData) {
  const phone = normPhone(str(fd, "phone"));
  if (!phone || phone.length !== 10) return back({ hata: "Cep telefonunuzu 05xxxxxxxxx biçiminde yazın" });
  const n = await db.customer.count({ where: { deletedAt: null, OR: [{ phone }, { phone2: phone }] } });
  if (!n) return back({ hata: "Bu numaraya kayıtlı müşteri kalmadı" });
  const test = await db.portalTestNumber.findUnique({ where: { phone } });
  if (!test || !process.env.PORTAL_TEST_CODE) return back({ hata: "Giriş kodu SMS ile gönderilemedi: bu kopyada SMS bağlı değil" });
  return back({ no: phone });
}

export async function portalVerify(fd: FormData) {
  const phone = normPhone(str(fd, "phone")) ?? "";
  const code = str(fd, "code");
  const expected = process.env.PORTAL_TEST_CODE ?? "";
  const test = phone ? await db.portalTestNumber.findUnique({ where: { phone } }) : null;
  const ok = !!test && expected.length > 0 && code.length === expected.length && timingSafeEqual(Buffer.from(code), Buffer.from(expected));
  if (!ok) return back({ no: phone, hata: "Kod hatalı" });
  await setPortal(phone);
  redirect("/hesabim");
}

export async function portalLogout() {
  await clearPortal();
  redirect("/hesabim");
}

export async function portalPay() {
  return back({ hata: "Online ödeme bu kopyada bağlı değil" });
}
