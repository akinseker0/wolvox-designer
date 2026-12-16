// Güvenlik yardımcılarının birim testleri (veritabanı ve ağ gerekmez):
//   npx tsx --conditions=react-server scripts/guvenlik-test.ts
import assert from "node:assert/strict";
import { privateIp, safeLookup, send } from "../lib/net";
import { createServer } from "node:http";
import { safeLocalPath } from "../lib/safePath";
import { pickClientIp } from "../lib/rateLimit";
import { unzippedSize } from "../lib/sheetReadServer";
import { zipOne } from "../lib/einvoice/zip";

let ok = 0;
const t = (name: string, fn: () => void) => { fn(); ok++; console.log("✓", name); };

t("iç ağ IPv4 adresleri engelli", () => {
  for (const ip of ["127.0.0.1", "10.1.2.3", "172.16.0.1", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "198.18.0.1", "224.0.0.1", "255.255.255.255"])
    assert.equal(privateIp(ip), true, ip);
});
t("genel IPv4 adresleri serbest", () => {
  for (const ip of ["8.8.8.8", "1.1.1.1", "185.60.1.1", "172.32.0.1"]) assert.equal(privateIp(ip), false, ip);
});
t("IPv6 içinden yerel adres kaçırılamaz", () => {
  for (const ip of ["::1", "::", "::ffff:127.0.0.1", "::ffff:7f00:1", "::ffff:a9fe:a9fe", "::7f00:1", "::127.0.0.1", "64:ff9b::7f00:1", "2002:7f00:1::1", "fc00::1", "fd12::1", "fe80::1", "fec0::1", "ff02::1", "2001::1", "2001:db8::1", "0:0:0:0:0:ffff:10.0.0.1", "fe80::1%eth0"])
    assert.equal(privateIp(ip), true, ip);
});
t("genel IPv6 adresleri serbest", () => {
  for (const ip of ["2606:4700:4700::1111", "2a00:1450:4017:80b::200e", "::ffff:8.8.8.8", "64:ff9b::808:808"]) assert.equal(privateIp(ip), false, ip);
});
t("geçersiz adres engelli", () => {
  for (const ip of ["", "abc", "1.2.3", "::ffff:999.1.1.1"]) assert.equal(privateIp(ip), true, ip);
});

t("yönlendirme yalnız site içine", () => {
  assert.equal(safeLocalPath("/is-emirleri/abc?x=1"), "/is-emirleri/abc?x=1");
  for (const bad of ["//kotu.com", "/\\kotu.com", "/\t/kotu.com", "/\n/kotu.com", "https://kotu.com", "kotu.com", "", "javascript:alert(1)"])
    assert.equal(safeLocalPath(bad), "/", JSON.stringify(bad));
  assert.equal(safeLocalPath("/a/../..//kotu.com"), "/", "nokta-nokta ile // üretilemez");
});

t("istemci IP'si vekilin eklediği sondaki değerden alınır", () => {
  assert.equal(pickClientIp("1.1.1.1, 2.2.2.2", null, 1), "2.2.2.2", "sahte sol değer yok sayılır");
  assert.equal(pickClientIp("6.6.6.6, 1.1.1.1, 2.2.2.2", null, 2), "1.1.1.1");
  assert.equal(pickClientIp("2.2.2.2", null, 3), "2.2.2.2");
  assert.equal(pickClientIp(null, "3.3.3.3", 1), "3.3.3.3");
  assert.equal(pickClientIp(null, null, 1), "?");
});

t("zip bombası açılmadan fark edilir", () => {
  const big = zipOne("sheet.xml", Buffer.alloc(80 * 1024 * 1024)); // 80 MB sıfır, sıkışınca ~80 KB
  assert.ok(big.length < 1_000_000);
  assert.equal(unzippedSize(big), 80 * 1024 * 1024);
  assert.equal(unzippedSize(zipOne("a.xml", Buffer.from("merhaba"))), 7);
  assert.equal(unzippedSize(Buffer.from("zip değil")), Infinity);
});

void (async () => {
// Bağlantı anındaki DNS denetimi (DNS rebinding): yerel adrese çözülen ad bağlantıda reddedilir
const lk = (host: string) => new Promise<string>((res) => safeLookup(host, {}, (err, addr) => res(err ? `hata: ${err.message}` : String(addr))));
{
  const r = await lk("localhost");
  assert.match(r, /^hata: Yerel ağ/, r);
  ok++; console.log("✓ bağlantı anında yerel adrese çözülen ad reddedilir");
}
{
  // send gövdeyi, uzunluğu ve durumu doğru taşır (yerel test sunucusu yalnız izinli geliştirme bayrağıyla)
  const srv = createServer((req, res) => { let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => { res.writeHead(201, { "content-type": "application/json" }); res.end(JSON.stringify({ len: req.headers["content-length"], body: b })); }); });
  await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
  const port = (srv.address() as { port: number }).port;
  process.env.ALLOW_PRIVATE_INTEGRATION_HOSTS = "1";
  const r = await send(`http://127.0.0.1:${port}/x`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ş: "ğ" }) });
  delete process.env.ALLOW_PRIVATE_INTEGRATION_HOSTS;
  srv.close();
  assert.equal(r.status, 201);
  assert.deepEqual(r.json, { len: String(Buffer.byteLength(JSON.stringify({ ş: "ğ" }))), body: JSON.stringify({ ş: "ğ" }) });
  await assert.rejects(send(`http://127.0.0.1:${port}/x`), /Yerel ağ/);
  ok++; console.log("✓ dış istek gövdesi ve yerel adres engeli");
}

  console.log(`\n${ok} test geçti`);
})().catch((e) => { console.error(e); process.exit(1); });
