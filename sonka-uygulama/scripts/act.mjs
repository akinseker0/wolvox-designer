// Form gönderme testi: sayfadaki bir formu (içindeki bir metinle seçilir) JS'siz gönderir, yönlendirmeyi yazdırır.
// Kullanım: node scripts/act.mjs <base> <sayfa> "<formda geçen metin>" alan=değer ... [alan=@dosya.png] [--as=email]
import { readFileSync } from "node:fs";
import { SignJWT } from "jose";
import { PrismaClient } from "@prisma/client";

for (const line of readFileSync(".env", "utf8").split("\n")) {
  const m = /^([A-Z_]+)="?(.*?)"?$/.exec(line.trim());
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}
const [base, page, needle, ...rest] = process.argv.slice(2);
const asArg = rest.find((x) => x.startsWith("--as="));
const email = asArg ? asArg.slice(5) : process.env.SEED_ADMIN_EMAIL || "admin@ornek.local";
const db = new PrismaClient();
const u = await db.user.findUniqueOrThrow({ where: { email } });
await db.$disconnect();
const token = await new SignJWT({ uid: u.id }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("1h").sign(new TextEncoder().encode(process.env.AUTH_SECRET));
const cookie = `sonka_session=${token}`;
const html = await (await fetch(base + page, { headers: { cookie } })).text();
const forms = html.split(/<form\b/).slice(1).map((f) => f.split("</form>")[0]);
const needles = needle.split("&&"); // "a&&b": formda hepsi geçmeli
const form = forms.find((f) => f.includes("$ACTION_ID") && needles.every((x) => f.includes(x)));
if (!form) { console.log("Form bulunamadı:", needle); process.exit(1); }
const fd = new FormData();
const unesc = (s) => s.replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#x27;/g, "'");
for (const m of form.matchAll(/<input[^>]*type="hidden"[^>]*>/g)) {
  const name = /name="([^"]*)"/.exec(m[0])?.[1];
  const value = /value="([^"]*)"/.exec(m[0])?.[1] ?? "";
  if (name) fd.append(name, unesc(value));
}
const seen = new Set(); // aynı alan birden çok verilirse (ör. perm=a perm=b) hepsi gönderilir
for (const kv of rest.filter((x) => !x.startsWith("--"))) {
  const i = kv.indexOf("=");
  const k = kv.slice(0, i);
  const v = kv.slice(i + 1);
  if (!seen.has(k)) { fd.delete(k); seen.add(k); }
  if (v.startsWith("@")) fd.append(k, new Blob([readFileSync(v.slice(1))], { type: v.endsWith(".png") ? "image/png" : v.endsWith(".csv") ? "text/csv" : v.endsWith(".pdf") ? "application/pdf" : "image/jpeg" }), v.split("/").pop());
  else fd.append(k, v);
}
const res = await fetch(base + page, { method: "POST", body: fd, headers: { cookie, referer: base + page }, redirect: "manual" });
const loc = res.headers.get("x-action-redirect") || res.headers.get("location") || "";
console.log(res.status, decodeURIComponent(loc));
