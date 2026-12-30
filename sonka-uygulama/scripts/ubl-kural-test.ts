// GİB UBL-TR kuralları testi. Beklenen değerler elle yazılmaz, GİB'in kural dosyalarından okunur (kurallar/gib, sürüm manifest.json).
//  1) Sonka'nın yazdığı kodlar GİB kod listesinde mi (senaryo, fatura tipi, irsaliye, tevkifat ve istisna kodları)?
//  2) Her belge türünden örnek XML (scripts/ubl-ornekler.ts) GİB'in XML Şeması ve Schematron'undan geçiyor mu (kurallar/denetle.py)?
//  3) Denetim gerçekten çalışıyor mu: bilerek bozulan belge reddedilmeli.
// Çalıştırma: npx tsx scripts/ubl-kural-test.ts   (gerekenler: python3, pip install lxml saxonche)
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, readdirSync, writeFileSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { PROFILE_ID } from "../lib/einvoice/ubl";
import { TYPE_CODE, buildOut } from "../lib/einvoice/build";
import { gibCodeProblems } from "../lib/einvoice/gibCodes";
import { UNIT_CODES, guessUnitCode, unitCodeOf, unitCodeFixed } from "../lib/einvoice/unitCodes";

const KOK = path.join(__dirname, "..");
const codelist = readFileSync(path.join(KOK, "kurallar/gib/schematron/UBL-TR_Codelist.xml"), "utf8");
const liste = (ad: string) => {
  const m = new RegExp(`name="${ad}"\\s+value\\s*="'([^"]*)'"`).exec(codelist);
  assert.ok(m, `GİB kod listesinde ${ad} yok`);
  return new Set(m[1].split(",").map((x) => x.trim()).filter(Boolean));
};
let passed = 0;
const t = async (name: string, fn: () => unknown) => { await fn(); passed++; console.log("✓", name); };

async function main() {
  const man = JSON.parse(readFileSync(path.join(KOK, "kurallar/gib/manifest.json"), "utf8"));
  console.log(`GİB kuralları: ${man.name} ${man.version} (alındı ${man.retrieved})`);

  await t("kod listesi: senaryo (ProfileID) ve fatura tipi", () => {
    const p = liste("ProfileIDType");
    for (const v of Object.values(PROFILE_ID)) assert.ok(p.has(v), `ProfileID ${v}`);
    assert.ok(p.has("IHRACAT"));
    assert.ok(liste("ProfileIDTypeEarchive").has("EARSIVFATURA"));
    assert.ok(liste("ProfileIDTypeDespatchAdvice").has("TEMELIRSALIYE"));
    assert.ok(liste("DespatchAdviceTypeCodeList").has("SEVK"));
    const tip = liste("InvoiceTypeCodeList");
    for (const v of Object.values(TYPE_CODE)) assert.ok(tip.has(v), `InvoiceTypeCode ${v}`);
    assert.ok(liste("LicensePlateIDSchemeIDType").has("PLAKA"));
    // Birimler ekranındaki e-Fatura karşılıklarının hepsi GİB'in birim kodu listesinde
    for (const [k] of UNIT_CODES) assert.ok(liste("UnitCodeList").has(k), `birim kodu ${k}`);
    // karşılık addan gelir: listedeki her ad kendi koduna döner; kısaltma, ek ve harf farkı tanınır
    for (const [k, ad] of UNIT_CODES) assert.equal(guessUnitCode(ad), k, ad);
    for (const [ad, k] of [["KOLİ (12li)", "CT"], ["kg.", "KGM"], ["Mt", "MTR"], ["m²", "MTK"], ["m3", "MTQ"], ["şişe", "BO"], ["LT", "LTR"], ["Paket (10 adet)", "PA"], ["Takım", "SET"]] as const) assert.equal(guessUnitCode(ad), k, ad);
    assert.equal(guessUnitCode("Hortum"), null);
    // belgeye giden kod ekrandakiyle aynı: kayıtlı kod, yoksa addan, o da yoksa Adet
    assert.equal(unitCodeOf({ name: "Koli", code: null }), "CT"); assert.equal(unitCodeOf({ name: "Hortum", code: null }), "C62");
    assert.equal(unitCodeOf({ name: "Koli", code: "BX" }), "BX"); // dolu kayıtlı koda dokunulmaz
    assert.ok(unitCodeFixed({ name: "Koli (24)", code: "CT" })); assert.ok(!unitCodeFixed({ name: "Hortum", code: "MTR" })); assert.ok(!unitCodeFixed({ name: "Koli", code: "BX" }));
    assert.ok(liste("TransportEquipmentIDSchemeIDType").has("DORSEPLAKA")); // 21.12.2026'dan beri dorse ayrı listede
  });
  await t("kod listesi: Sonka'nın başlangıç tevkifat ve istisna kodları (oranıyla)", () => {
    const src = readFileSync(path.join(KOK, "lib/taxCodes.ts"), "utf8");
    const wh = liste("WithholdingTaxType"), whp = liste("WithholdingTaxTypeWithPercent");
    const ex = liste("TaxExemptionReasonCodeType");
    for (const m of src.matchAll(/kind: "TEVKIFAT", code: "(\d+)"[^}]*rate: ([\d.]+)/g)) {
      assert.ok(wh.has(m[1]), `tevkifat ${m[1]}`);
      assert.ok(whp.has(`${m[1]}${Math.round(Number(m[2]) * 100)}`), `tevkifat ${m[1]} oranı %${Math.round(Number(m[2]) * 100)} GİB listesinde yok`);
    }
    for (const m of src.matchAll(/kind: "ISTISNA", code: "(\d+)"/g)) assert.ok(ex.has(m[1]), `istisna ${m[1]}`);
  });

  await t("kesimden önce kod denetimi: yanlış tevkifat oranı ve istisna kodu Türkçe söylenir", () => {
    process.chdir(KOK);
    const sup = { vknTckn: "1234567801", name: "S", taxOffice: "K", district: "K", city: "İ" };
    const b = { uuid: "u", id: null, issueDate: new Date(), kind: "EFATURA" as const, scenario: "TEMEL" as const, type: "TEVKIFAT", supplier: sup, customer: { ...sup, vknTckn: "9876543210" } };
    const ok = buildOut({ ...b, lines: [{ name: "X", quantity: 1, unitPrice: 100, vatRate: 20, discountPct: 0, withholdingCode: "616", withholdingRate: 0.5 }] });
    assert.deepEqual(gibCodeProblems(ok), []);
    const bad = buildOut({ ...b, lines: [{ name: "X", quantity: 1, unitPrice: 100, vatRate: 20, discountPct: 0, withholdingCode: "616", withholdingRate: 0.9 }] });
    assert.match(gibCodeProblems(bad).join(), /1\. satır: tevkifat kodu 616 için %90 oranı GİB listesinde yok \(geçerli: %50\)/);
    // GİB TaxExemptionReasonCodeCheck: istisna kodu fatura tipine uymalı
    const L0 = (c: string) => [{ name: "X", quantity: 1, unitPrice: 100, vatRate: 0, discountPct: 0, exemptionCode: c }];
    assert.match(gibCodeProblems(buildOut({ ...b, type: "SATIS", lines: L0("301") })).join(), /istisna kodu 301 yalnız İstisna/);
    assert.match(gibCodeProblems(buildOut({ ...b, type: "SATIS", lines: L0("701") })).join(), /istisna kodu 701 yalnız İhraç kayıtlı/);
    assert.match(gibCodeProblems(buildOut({ ...b, type: "IHRAC_KAYITLI", lines: L0("702") })).join(), /702 kodu için GTİP/);
    assert.deepEqual(gibCodeProblems(buildOut({ ...b, type: "SATIS", lines: L0("351") })), []);
    assert.deepEqual(gibCodeProblems(buildOut({ ...b, type: "ISTISNA", lines: L0("350") })), []);
    // tevkifatlı satır Satış faturasında olamaz; iade faturasının numarası GİB biçiminde olmalı
    assert.match(gibCodeProblems(buildOut({ ...b, type: "SATIS", lines: [{ name: "X", quantity: 1, unitPrice: 100, vatRate: 20, discountPct: 0, withholdingCode: "616", withholdingRate: 0.5 }] })).join(), /fatura tipini Tevkifat/);
    const iade = (id: string) => gibCodeProblems(buildOut({ ...b, type: "IADE", ref: { id, date: new Date() }, lines: L0("351") }));
    assert.deepEqual(iade("eft 2026-000000009"), []); // boşluk, tire, küçük harf gönderirken düzelir
    assert.match(iade("A-000123").join(), /GİB numarası değil/);
  });

  const py = spawnSync("python3", ["-I", "-c", "import lxml, saxonche"], { encoding: "utf8" });
  assert.equal(py.status, 0, "Denetim için python3 ve paketleri gerekir: pip install lxml saxonche");
  const dir = mkdtempSync(path.join(tmpdir(), "ubl-ornek-"));
  try {
    const g = spawnSync("npx", ["tsx", path.join(KOK, "scripts/ubl-ornekler.ts"), dir], { encoding: "utf8" });
    assert.equal(g.status, 0, g.stderr);
    const files = readdirSync(dir);
    for (const tur of ["efatura", "earchive"]) {
      await t(`XSD + Schematron: ${tur} (${files.filter((f) => f.startsWith(tur + "__")).length} örnek)`, () => {
        const r = spawnSync("python3", ["-I", path.join(KOK, "kurallar/denetle.py"), tur, ...files.filter((f) => f.startsWith(tur + "__")).map((f) => path.join(dir, f))], { encoding: "utf8" });
        assert.equal(r.status, 0, r.stdout + r.stderr);
      });
    }
    await t("denetim çalışıyor: bozuk belge reddedilir (EDM'nin 29.12.2026'da verdiği hata)", () => {
      const ok = readFileSync(path.join(dir, "efatura__temel-satis.xml"), "utf8");
      const bad = path.join(dir, "bozuk.xml");
      writeFileSync(bad, ok.replace("<cbc:ProfileID>TEMELFATURA</cbc:ProfileID>", "<cbc:ProfileID>TEMEL</cbc:ProfileID>"));
      const r = spawnSync("python3", ["-I", path.join(KOK, "kurallar/denetle.py"), "efatura", bad], { encoding: "utf8" });
      assert.equal(r.status, 1); assert.match(r.stdout, /Geçersiz cbc:ProfileID elemanı değeri : 'TEMEL'/);
      // EDM'nin 30.12.2026 reddi: boşluklu plaka GİB kuralına uymaz (Sonka artık boşluksuz yazar)
      const irs = readFileSync(path.join(dir, "efatura__irsaliye-kotu-yazilmis.xml"), "utf8");
      assert.match(irs, />34DNM001</);
      writeFileSync(bad, irs.replace(">34DNM001<", ">34 DNM 001<"));
      const r2 = spawnSync("python3", ["-I", path.join(KOK, "kurallar/denetle.py"), "efatura", bad], { encoding: "utf8" });
      assert.equal(r2.status, 1); assert.match(r2.stdout, /Geçersiz plaka değeri : '34 DNM 001'/);
    });
  } finally { rmSync(dir, { recursive: true, force: true }); }
  console.log(`\n${passed} test geçti`);
}
main().catch((e) => { console.error(e); process.exit(1); });
