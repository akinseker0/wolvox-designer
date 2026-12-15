// Duman testi: çalışan sunucuda verilen kullanıcı adına tüm ana sayfaları açar, 200 ve hata metni kontrol eder.
// Kullanım: node scripts/smoke.mjs [baseUrl] [email]   (AUTH_SECRET ve DATABASE_URL .env'den okunur)
import { existsSync, readFileSync } from "node:fs";
import { SignJWT } from "jose";
import { PrismaClient } from "@prisma/client";

for (const line of existsSync(".env") ? readFileSync(".env", "utf8").split("\n") : []) {
  const m = /^([A-Z_]+)="?(.*?)"?$/.exec(line.trim());
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}
const base = process.argv[2] || "http://localhost:3000";
const email = process.argv[3] || process.env.SEED_ADMIN_EMAIL || "admin@ornek.local";
const db = new PrismaClient();
const u = await db.user.findUniqueOrThrow({ where: { email } });
const token = await new SignJWT({ uid: u.id }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("1h").sign(new TextEncoder().encode(process.env.AUTH_SECRET));

const ids = {
  customer: (await db.customer.findFirst())?.id,
  wo: (await db.workOrder.findFirst({ orderBy: { orderNo: "asc" } }))?.id,
  product: (await db.product.findFirst())?.id,
  user: u.id,
  role: (await db.role.findFirst({ where: { code: "SALES" } }))?.id,
  centerbox: (await db.cashbox.findFirst({ where: { type: "CENTER" } }))?.id,
  techbox: (await db.cashbox.findFirst({ where: { type: "TECHNICIAN" } }))?.id,
  bank: (await db.bankAccount.findFirst({ where: { kind: { not: "KREDI_KARTI" } } }))?.id,
  card: (await db.bankAccount.findFirst({ where: { kind: "KREDI_KARTI" } }))?.id,
  partner: (await db.partner.findFirst())?.id,
  branch: (await db.branch.findFirst())?.id,
  pos: (await db.posDevice.findFirst())?.id,
  sale: (await db.sale.findFirst())?.id,
  quote: (await db.quote.findFirst())?.id,
  call: (await db.call.findFirst())?.id,
  lead: ((await db.lead.findFirst({ where: { assigneeId: u.id } })) ?? (await db.lead.findFirst()))?.id,
  rental: (await db.rentalContract.findFirst())?.id,
  project: (await db.project.findFirst())?.id,
  po: (await db.purchaseOrder.findFirst())?.id,
  bill: (await db.projectProgressBill.findFirst())?.id,
  ledger: (await db.ledgerItem.findFirst())?.id,
  employee: (await db.employee.findFirst())?.id,
  invoice: (await db.invoice.findFirst())?.id,
  cheque: (await db.cheque.findFirst({ where: { status: "PORTFOY" } }))?.id,
  chequeClosed: (await db.cheque.findFirst({ where: { closedAt: { not: null } } }))?.id,
  chequeOwn: (await db.cheque.findFirst({ where: { docType: "KENDI_CEKI" } }))?.id,
  chequeBordro: (await db.chequeBordro.findFirst())?.id,
  chequeCustomer: (await db.cheque.findFirst())?.customerId,
};
await db.$disconnect();

const routes = readFileSync(new URL("./routes.txt", import.meta.url), "utf8").split("\n").map((s) => s.trim()).filter((s) => s && !s.startsWith("#"))
  .map((r) => r.replace(/:(\w+)/g, (_, k) => ids[k] ?? "yok"));
let bad = 0;
for (const r of routes) {
  // geliştirme sunucusu bellek eşiğinde kendini yeniden başlatabilir; bağlantı koparsa birkaç kez yeniden dene
  let res;
  for (let i = 0; ; i++) {
    try { res = await fetch(base + r, { headers: { cookie: `sonka_session=${token}` }, redirect: "manual" }); break; }
    catch (e) { if (i >= 4) throw e; await new Promise((ok) => setTimeout(ok, 5000)); }
  }
  const body = res.status === 200 ? await res.text() : "";
  const err = /Application error: a server-side exception|Internal Server Error/.test(body);
  const denied = res.status === 307 && (res.headers.get("location") ?? "").startsWith("/yetkisiz");
  // /finans rol menüsü: yetkiye göre kendi kasasına / hakedişlerine yönlenir (beklenen)
  const routed = (r === "/finans" || r === "/fatura") && res.status === 307 && new RegExp(`^${r}/`).test(res.headers.get("location") ?? "");
  const ok = (res.status === 200 && !err) || denied || routed;
  if (!ok) bad++;
  console.log(`${denied ? "YTK" : routed ? "YÖN" : ok ? "OK " : "HATA"} ${res.status} ${r}${res.status >= 300 && res.status < 400 ? " → " + res.headers.get("location") : ""}`);
}
console.log(bad ? `${bad} sayfada sorun var` : "Tüm sayfalar açıldı (YTK = bu kullanıcının yetkisi yok, beklenen)");
process.exit(bad ? 1 : 0);
