// Belge tasarımı (XSLT) eşzamanlı kayıt testi: aynı tasarımı açan iki kişi aynı anda kaydedince biri ezilmemeli.
// Her belge türünde (fatura, e-Arşiv, e-İrsaliye, servis fişi): tasarım oluşturur, iki kaydı aynı anda yollar, sonucu
// veritabanından denetler ve oluşturduğu tasarımları siler. Çalışan uygulama ve veritabanı gerekir.
// Kullanım: DATABASE_URL=... AUTH_SECRET=... node scripts/tasarim-cakisma-test.mjs http://127.0.0.1:3000 [yonetici-eposta]
import assert from "node:assert/strict";
import { SignJWT } from "jose";
import { PrismaClient } from "@prisma/client";

const [base, emailArg] = process.argv.slice(2);
const db = new PrismaClient();
const email = emailArg || process.env.SEED_ADMIN_EMAIL || "admin@ornek.local";
const u = await db.user.findUniqueOrThrow({ where: { email } });
const token = await new SignJWT({ uid: u.id }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("1h").sign(new TextEncoder().encode(process.env.AUTH_SECRET));
const cookie = `sonka_session=${token}`;
const PFX = { fatura: "invoice", earsiv: "earsiv", irsaliye: "despatch", servis: "service" };
const unesc = (s) => s.replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#x27;/g, "'");

/** Sayfadaki, needles'ın hepsini içeren formun gizli alanları. */
async function form(page, needles) {
  const html = await (await fetch(base + page, { headers: { cookie } })).text();
  const f = html.split(/<form\b/).slice(1).map((x) => x.split("</form>")[0]).find((x) => x.includes("$ACTION_ID") && needles.every((n) => x.includes(n)));
  if (!f) throw new Error(`Form bulunamadı: ${page} ${needles.join(" & ")}`);
  const fields = [];
  for (const m of f.matchAll(/<input[^>]*type="hidden"[^>]*>/g)) {
    const name = /name="([^"]*)"/.exec(m[0])?.[1];
    if (name) fields.push([name, unesc(/value="([^"]*)"/.exec(m[0])?.[1] ?? "")]);
  }
  return fields;
}
async function post(page, fields, extra) {
  const fd = new FormData();
  for (const [k, v] of fields) if (!(k in extra)) fd.append(k, v);
  for (const [k, v] of Object.entries(extra)) fd.append(k, v);
  const r = await fetch(base + page, { method: "POST", body: fd, headers: { cookie, referer: base + page }, redirect: "manual" });
  return decodeURIComponent((r.headers.get("x-action-redirect") || r.headers.get("location") || String(r.status)).replace(/\+/g, " "));
}
const list = async (doc) => (await db.setting.findUnique({ where: { key: `${PFX[doc]}.xsltDesigns` } }))?.value ?? [];
const text = async (doc, id) => (await db.setting.findUnique({ where: { key: `${PFX[doc]}.xsltDesign.${id}` } }))?.value;
const xslt = (doc, mark) => {
  const need = { fatura: "cbc:ID cbc:UUID cbc:IssueDate AccountingSupplierParty AccountingCustomerParty InvoiceLine TaxTotal PayableAmount cbc:Note", earsiv: "cbc:ID cbc:UUID cbc:IssueDate AccountingSupplierParty AccountingCustomerParty InvoiceLine TaxTotal PayableAmount cbc:Note",
    irsaliye: "cbc:ID cbc:UUID cbc:IssueDate DespatchSupplierParty DeliveryCustomerParty DespatchLine DeliveredQuantity ActualDespatchDate Shipment", servis: "ServisFisi FisNo Musteri Satir Toplamlar" }[doc];
  return `<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform"><!-- ${need} --><xsl:template match="/"><p id="karekod">${mark}</p></xsl:template></xsl:stylesheet>`;
};

let passed = 0;
const made = [];
try {
  for (const doc of ["fatura", "earsiv", "irsaliye", "servis"]) {
    const q = doc === "fatura" ? "" : `belge=${doc}&`;
    const page = `/ayarlar/fatura-tasarimi?${q}mod=xslt&tasarim=varsayilan`;
    const before = await list(doc);
    // 1) yeni tasarım
    const f0 = await form(page, [`name="belge" value="${doc}"`, 'name="surum"']);
    const r0 = await post(page, f0, { xslt: xslt(doc, "ilk"), mod: "farkli", ad: `Çakışma testi ${doc}` });
    assert.match(r0, /ok=/, `${doc}: kayıt ${r0}`);
    const created = (await list(doc)).find((d) => !before.some((b) => b.id === d.id));
    assert.ok(created, `${doc}: tasarım listeye eklenmedi`);
    made.push([doc, created.id]);
    // 2) iki kişi aynı sürümü açar, aynı anda kaydeder
    const p1 = `/ayarlar/fatura-tasarimi?${q}tasarim=${created.id}`;
    const f1 = await form(p1, [`name="belge" value="${doc}"`, `value="${created.id}"`, 'name="surum"']);
    const [a, b] = await Promise.all([post(p1, f1, { xslt: xslt(doc, "A"), mod: "kaydet", ad: "" }), post(p1, f1, { xslt: xslt(doc, "B"), mod: "kaydet", ad: "" })]);
    const after = await list(doc);
    const mine = after.filter((d) => !before.some((x) => x.id === d.id));
    assert.equal(mine.length, 2, `${doc}: iki tasarım beklendi (biri ayrı saklanmalı): ${a} | ${b}`);
    const copy = mine.find((d) => d.id !== created.id);
    made.push([doc, copy.id]);
    assert.match(copy.name, /\(sizin değişikliğiniz\)/);
    const t1 = await text(doc, created.id), t2 = await text(doc, copy.id);
    assert.deepEqual(new Set([t1.includes(">A<") ? "A" : t1.includes(">B<") ? "B" : "?", t2.includes(">A<") ? "A" : t2.includes(">B<") ? "B" : "?"]), new Set(["A", "B"]), `${doc}: iki kayıttan biri kayboldu`);
    assert.ok([a, b].some((x) => /aynı anda|siz açtıktan sonra/i.test(x)), `${doc}: çakışma mesajı yok: ${a} | ${b}`);
    // 3) eski sürümle (açtıktan sonra başkası kaydetti) tek kayıt da ezmemeli
    const r3 = await post(p1, f1, { xslt: xslt(doc, "C"), mod: "kaydet", ad: "" });
    const after3 = (await list(doc)).filter((d) => !before.some((x) => x.id === d.id));
    assert.equal(after3.length, 3, `${doc}: eski sürümle kayıt ayrı saklanmalı: ${r3}`);
    made.push([doc, after3.find((d) => !made.some(([, id]) => id === d.id)).id]);
    // 4) diğer belge türlerinin listeleri değişmedi
    for (const other of ["fatura", "earsiv", "irsaliye", "servis"].filter((x) => x !== doc)) assert.ok(!(await list(other)).some((d) => made.some(([md, id]) => md === doc && id === d.id)), `${doc} tasarımı ${other} listesine karıştı`);
    // 5) güvenlik denetimi sunucuda da: dış dosya okuyan şablon kaydedilmez
    const bad = `<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform"><xsl:template match="/"><xsl:copy-of select="document('file:///etc/passwd')"/></xsl:template></xsl:stylesheet>`;
    const r5 = await post(page, f0, { xslt: bad, mod: "farkli", ad: "kötü" });
    assert.match(r5, /hata=.*document\(\)/, `${doc}: kötü şablon reddedilmedi: ${r5}`);
    passed++;
    console.log("✓", doc, "eşzamanlı kayıt ezilmedi, güvenlik denetimi çalışıyor");
  }
} finally {
  // temizlik: oluşturulan tasarımlar silinir
  for (const [doc, id] of made) {
    const key = `${PFX[doc]}.xsltDesigns`;
    const l = await list(doc);
    await db.setting.update({ where: { key }, data: { value: l.filter((d) => d.id !== id) } });
    await db.setting.deleteMany({ where: { key: `${PFX[doc]}.xsltDesign.${id}` } });
    const a = await db.setting.findUnique({ where: { key: `${PFX[doc]}.xsltActive` } });
    if (a?.value === id) await db.setting.update({ where: { key: a.key }, data: { value: null } });
  }
  await db.$disconnect();
}
console.log(`${passed} belge türü geçti`);
