import { readFileSync } from "node:fs";
import path from "node:path";
import type { OutInvoice } from "./types";
import { GIB_DOC_NO, docNoOf } from "./ubl";

// [2026-12-29] GİB kod listesi (kurallar/gib/schematron/UBL-TR_Codelist.xml, sürümü manifest.json'da). Fatura kesilmeden önce
// tevkifat ve istisna kodları buna göre denetlenir; EDM'nin Schematron reddini beklemeden Türkçe söylenir.
// Dosya bulunamazsa denetim yapılmaz (fatura yine kesilir, entegratör kendi denetler).
let cache: Map<string, Set<string>> | null | undefined;
function lists() {
  if (cache !== undefined) return cache;
  try {
    const x = readFileSync(path.join(process.cwd(), "kurallar", "gib", "schematron", "UBL-TR_Codelist.xml"), "utf8");
    cache = new Map([...x.matchAll(/name="([A-Za-z]+)"\s+value="'([^"]*)'"/g)].map((m) => [m[1], new Set(m[2].split(",").map((s) => s.trim()).filter(Boolean))]));
  } catch { cache = null; }
  return cache;
}

/** Faturadaki kodların GİB listesine uymayanları (boşsa uygun ya da liste okunamadı). */
export function gibCodeProblems(o: OutInvoice): string[] {
  const L = lists();
  if (!L) return [];
  const has = (k: string, v: string) => !L.get(k) || L.get(k)!.has(v);
  const p: string[] = [];
  // GİB: tevkifatlı satır varsa fatura tipi Tevkifat (ya da İade) olmalı
  if (o.lines.some((l) => l.withholdingCode && (l.withholding ?? 0) > 0) && o.typeCode !== "TEVKIFAT" && o.typeCode !== "IADE") p.push("tevkifatlı satır var: fatura tipini Tevkifat yapın");
  // İade edilen faturanın numarası GİB biçiminde olmalı (16 karakter, örn. ABC2026000000001)
  if (o.typeCode === "IADE" && !o.ref) p.push("iade faturasında iade edilen faturanın numarası ve tarihi gerekir; faturayı düzenleyip yazın");
  if (o.typeCode === "IADE" && o.ref && !GIB_DOC_NO.test(docNoOf(o.ref.id))) p.push(`iade edilen fatura no "${o.ref.id}" GİB numarası değil (16 karakter, örn. ABC2026000000001); faturayı düzenleyip "İade edilen fatura no" alanına asıl faturanın numarasını yazın`);
  o.lines.forEach((l, i) => {
    const n = `${i + 1}. satır`;
    if (l.withholdingCode) {
      const pct = Math.round((l.withholdingRate ?? 0) * 100);
      if (!has("WithholdingTaxType", l.withholdingCode)) p.push(`${n}: tevkifat kodu ${l.withholdingCode} GİB listesinde yok`);
      else if (!has("WithholdingTaxTypeWithPercent", `${l.withholdingCode}${pct}`)) {
        const c = l.withholdingCode;
        const ok = [...(L.get("WithholdingTaxTypeWithPercent") ?? [])].filter((x) => x.startsWith(c) && [2, 3].includes(x.length - c.length)).map((x) => `%${x.slice(c.length)}`);
        p.push(`${n}: tevkifat kodu ${l.withholdingCode} için %${pct} oranı GİB listesinde yok${ok.length ? ` (geçerli: ${ok.join(", ")})` : ""}`);
      }
    }
    if (l.exemptionCode) {
      // GİB Schematron (UBL-TR_Common_Schematron.xml, TaxExemptionReasonCodeCheck): kod hangi fatura tipinde kullanılabilir
      const c = l.exemptionCode, tip = o.typeCode, ihrac = o.profile === "IHRACAT";
      const inList = (k: string) => !!L.get(k)?.has(c);
      if (!has("TaxExemptionReasonCodeType", c)) p.push(`${n}: istisna kodu ${c} GİB listesinde yok (Ayarlar > Fatura tanımları)`);
      else if (c === "702") p.push(`${n}: 702 kodu için GTİP ve alıcının DİİB satır kodu gerekir, Sonka bunu göndermiyor; 701 kullanın ya da faturayı entegratör portalından kesin`);
      else if (inList("ihracExemptionReasonCodeType") && tip !== "IHRACKAYITLI" && tip !== "IADE") p.push(`${n}: istisna kodu ${c} yalnız İhraç kayıtlı (ya da İade) faturada kullanılır; fatura tipini değiştirin`);
      else if (inList("ozelMatrahTaxExemptionReasonCodeType") && tip !== "IADE") p.push(`${n}: istisna kodu ${c} özel matrah kodudur, Sonka'da özel matrah faturası yok; KDV %0 satırda 351 kullanın`);
      else if (c !== "555" && inList("istisnaTaxExemptionReasonCodeType") && !["ISTISNA", "IADE", "IHRACKAYITLI"].includes(tip) && !ihrac) p.push(`${n}: istisna kodu ${c} yalnız İstisna, İhraç kayıtlı ya da İade faturada kullanılır; fatura tipini İstisna yapın ya da KDV %0 satırda 351 kullanın`);
    }
  });
  return p;
}
