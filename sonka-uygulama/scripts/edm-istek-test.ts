// EDM'ye giden her SOAP isteğini EDM'nin servis tanımına göre denetler (scripts/edmKural.ts). Gerçek EDM'ye istek gitmez.
// Çalıştırma: npx tsx scripts/edm-istek-test.ts
import assert from "node:assert/strict";
import { EdmProvider } from "../lib/einvoice/edm";
import { buildOut } from "../lib/einvoice/build";
import type { Http } from "../lib/einvoice/types";
import { edmIstekHatalari } from "./edmKural";

const env = (i: string) => `<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/"><s:Body>${i}</s:Body></s:Envelope>`;
const istekler: { op: string; body: string; kind: "efatura" | "eirsaliye" }[] = [];
const yanit = (op: string) => {
  if (op === "Login") return `<LoginResponse xmlns="http://tempuri.org/"><SESSION_ID xmlns="">s1</SESSION_ID></LoginResponse>`;
  if (op === "CheckCounter") return `<CheckCounterResponse xmlns="http://tempuri.org/"><COUNTER_LEFT xmlns="">9</COUNTER_LEFT></CheckCounterResponse>`;
  if (op === "CheckUser") return `<CheckUserResponse xmlns="http://tempuri.org/"><USER xmlns=""><IDENTIFIER>9876543210</IDENTIFIER><ALIAS>urn:mail:defaultpk@a.test</ALIAS><UNIT>PK</UNIT><DOCUMENTTYPE>INVOICE</DOCUMENTTYPE></USER><USER xmlns=""><IDENTIFIER>9876543210</IDENTIFIER><ALIAS>urn:mail:defaultpk@a.test</ALIAS><UNIT>PK</UNIT><DOCUMENTTYPE>DESPATCHADVICE</DOCUMENTTYPE></USER></CheckUserResponse>`;
  if (/Status$/.test(op)) return `<${op}Response xmlns="http://tempuri.org/"><${op === "GetDespatchStatus" ? "DESPATCH" : "INVOICE"}_STATUS xmlns="" UUID="u" ID="X"><STATUS>SEND - SUCCEED</STATUS></${op === "GetDespatchStatus" ? "DESPATCH" : "INVOICE"}_STATUS></${op}Response>`;
  if (op === "GetInvoice" || op === "GetDespatch") return `<${op}Response xmlns="http://tempuri.org/"><${op === "GetInvoice" ? "INVOICE" : "DESPATCH"} xmlns="" UUID="u" ID="X"><HEADER/><CONTENT>${Buffer.from("%PDF-1").toString("base64")}</CONTENT></${op === "GetInvoice" ? "INVOICE" : "DESPATCH"}></${op}Response>`;
  if (op === "SendInvoice" || op === "SendDespatch") return `<${op}Response xmlns="http://tempuri.org/"><${op === "SendInvoice" ? "INVOICE" : "DESPATCH"} xmlns="" UUID="u" ID="X"><HEADER><STATUS>PACKAGE - PROCESSING</STATUS></HEADER></${op === "SendInvoice" ? "INVOICE" : "DESPATCH"}></${op}Response>`;
  return `<${op}Response xmlns="http://tempuri.org/"/>`;
};
const http = (kind: "efatura" | "eirsaliye"): Http => async (_u, init) => {
  const op = String(init.headers?.SOAPAction ?? "").replace(/"/g, "").replace(/Request$/, "");
  istekler.push({ op, body: init.body ?? "", kind });
  const x = env(yanit(op));
  return { status: 200, text: x, bytes: Buffer.from(x) };
};
const cfg = { url: "https://edm.test/x.svc", username: "k", password: "p", senderAlias: "urn:mail:defaultgb@o.test", companyVkn: "1234567801" };

async function main() {
  const party = { vknTckn: "1234567801", name: "Satıcı", taxOffice: "Kadıköy", district: "Kadıköy", city: "İstanbul", country: "Türkiye" };
  const inv = buildOut({ uuid: "11111111-2222-4333-8444-555555555555", id: "EFT2026000000001", issueDate: new Date(), kind: "EFATURA", scenario: "TEMEL", type: "SATIS", supplier: party, customer: { ...party, vknTckn: "9876543210" }, receiverAlias: "urn:mail:defaultpk@a.test", lines: [{ name: "X", quantity: 1, unitPrice: 10, vatRate: 20, discountPct: 0 }] });
  const e = new EdmProvider(cfg, http("efatura"));
  await e.testConnection();
  await e.lookupTaxpayer("9876543210");
  await e.send(inv);
  await e.send({ ...inv, kind: "EARSIV", profile: "EARSIVFATURA", receiverAlias: null });
  await e.status("u");
  await e.download("u", "EFATURA", "pdf", "OUT");
  await e.answer("u", false, "Hatalı tutar", "X");
  await e.listIncoming(new Date(), new Date()).catch(() => []);
  const d = new EdmProvider(cfg, http("eirsaliye"));
  await d.lookupDespatchUser("9876543210");
  await d.sendDespatch({ uuid: "u", id: "IRS2026000000001", issueDate: new Date(), shipDate: new Date(), typeCode: "SEVK", notes: [], supplier: party, customer: { ...party, vknTckn: "9876543210" }, receiverAlias: "urn:mail:defaultpk@a.test", plate: "34ABC1", driver: { name: "Ali Veli", tckn: "10000000146" }, lines: [{ name: "X", quantity: 1, unitCode: "C62" }] } as never);
  await d.despatchStatus("u");
  await d.downloadDespatch("u", "pdf");

  let kotu = 0;
  const atlanan = new Set<string>(), uyari = new Set<string>();
  for (const r of istekler) {
    const { hatalar, uyarilar, denetlenemedi } = edmIstekHatalari(r.body, r.kind);
    denetlenemedi.forEach((x) => atlanan.add(`${r.kind}: ${x}`));
    uyarilar.forEach((x) => uyari.add(x.replace(/^.*<([^>]+)>.*$/, "$1")));
    console.log(hatalar.length ? "✗" : "✓", r.kind, r.op, hatalar.join(" | "));
    kotu += hatalar.length;
  }
  if (uyari.size) console.log("Tanımda zorunlu görünüp gönderilmeyen (EDM istemiyor, bkz. edmKural.ts):", [...uyari].join(", "));
  if (atlanan.size) console.log("Servis tanımı dökümünde olmadığı için denetlenemedi:", [...atlanan].join("; "));
  assert.equal(kotu, 0, "EDM isteklerinde servis tanımına uymayan öğe var");
  // denetleyici gerçekten yakalıyor mu: sırası bozuk ve tanımsız öğeli istek
  const bozuk = env(`<CheckUserRequest xmlns="http://tempuri.org/"><USER xmlns=""><ALIAS>a</ALIAS><IDENTIFIER>1</IDENTIFIER><FOO/></USER><REQUEST_HEADER xmlns=""/></CheckUserRequest>`);
  const h = edmIstekHatalari(bozuk, "eirsaliye").hatalar.join(" ");
  assert.match(h, /sırası yanlış/); assert.match(h, /tanımda olmayan öğe <FOO>/);
  console.log(`\n${istekler.length} istek denetlendi`);
}
main().catch((e) => { console.error(e); process.exit(1); });
