// Küçük XML yardımcıları: UBL üretimi ve SOAP yanıtlarını okumak için. Tam bir XML ayrıştırıcı değildir;
// sağlayıcı yanıtlarındaki düz, önekli/öneksiz öğeleri yerel adıyla bulur.

// [2026-12-30] Excel / Wolvox'tan yapıştırılan kontrol karakterleri XML'i bozar (GİB belgeyi okuyamaz): atılır.
// eslint-disable-next-line no-control-regex
const BAD_XML = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g;
export const esc = (v: unknown) => String(v ?? "").replace(BAD_XML, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export function unesc(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
}

export type Block = { attrs: Record<string, string>; inner: string };

function attrsOf(s: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of s.matchAll(/([\w.:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g)) {
    const k = m[1].includes(":") && !m[1].startsWith("xmlns") ? m[1].split(":").pop()! : m[1];
    out[k] = unesc(m[3] ?? m[4] ?? "");
  }
  return out;
}

/** Yerel adı `name` olan tüm öğeler (önek ne olursa olsun). Aynı adlı öğe kendi içinde iç içe geçmemeli. */
export function blocks(xml: string, name: string): Block[] {
  const n = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`<((?:[\\w.-]+:)?${n})(?=[\\s/>])([^>]*?)(/>|>([\\s\\S]*?)</\\1\\s*>)`, "g");
  const out: Block[] = [];
  for (const m of xml.matchAll(re)) out.push({ attrs: attrsOf(m[2] ?? ""), inner: m[3] === "/>" ? "" : m[4] ?? "" });
  return out;
}

/** İlk `name` öğesinin metni (boşluk kırpılmış); yoksa null. */
export function text(xml: string, name: string): string | null {
  const b = blocks(xml, name)[0];
  return b ? unesc(b.inner).trim() : null;
}

/** Yolu izler: path("A/B/C") → A içindeki B içindeki ilk C'nin metni. */
export function textAt(xml: string, path: string): string | null {
  let cur = xml;
  const parts = path.split("/");
  for (let i = 0; i < parts.length - 1; i++) {
    const b = blocks(cur, parts[i])[0];
    if (!b) return null;
    cur = b.inner;
  }
  return text(cur, parts[parts.length - 1]);
}
