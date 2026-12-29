import { readFileSync } from "node:fs";
import path from "node:path";
import type { OutInvoice } from "./types";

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
      const list = o.typeCode === "IHRACKAYITLI" ? "ihracExemptionReasonCodeType" : o.typeCode === "ISTISNA" ? "istisnaTaxExemptionReasonCodeType" : "TaxExemptionReasonCodeType";
      if (!has(list, l.exemptionCode)) p.push(`${n}: istisna kodu ${l.exemptionCode} bu fatura tipinde GİB listesinde yok`);
    }
  });
  return p;
}
