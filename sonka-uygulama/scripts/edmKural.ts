// EDM SOAP isteklerini EDM'nin servis tanımına (WSDL tipleri, kurallar/edm/istek-tipleri.json) göre denetler:
// öğe adları, sırası, en çok kaç kez yazılabileceği, zorunlu öğeler ve nitelikler. Testlerdeki sahte EDM bununla reddeder.
// Dökümde olmayan tipler denetlenemez; adları `denetlenemedi` içinde döner.
import { readFileSync } from "node:fs";
import path from "node:path";

type Def = { extends: string | null; seq: { name: string; type: string | null; min: number; max: string; inline?: Def }[]; attrs: { name: string; use: string }[]; simple: boolean };
const J = JSON.parse(readFileSync(path.join(__dirname, "..", "kurallar", "edm", "istek-tipleri.json"), "utf8")) as { tipler: Record<"efatura" | "eirsaliye", Record<string, Def>> };

type Node = { name: string; attrs: Record<string, string>; kids: Node[] };
/** Sonka'nın yazdığı XML için küçük ayrıştırıcı (öğeler ve nitelikler; metin önemsiz). */
export function parseXml(x: string): Node {
  const root: Node = { name: "#", attrs: {}, kids: [] };
  const st = [root];
  const re = /<(\/?)([A-Za-z_][\w.:-]*)((?:\s+[\w.:-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|<\?[^>]*\?>|<!--[\s\S]*?-->/g;
  for (const m of x.matchAll(re)) {
    if (!m[2]) continue;
    const name = m[2].includes(":") ? m[2].split(":")[1] : m[2];
    if (m[1]) { st.pop(); continue; }
    const attrs: Record<string, string> = {};
    for (const a of (m[3] ?? "").matchAll(/([\w.:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g)) attrs[a[1]] = a[3] ?? a[4] ?? "";
    const n: Node = { name, attrs, kids: [] };
    st[st.length - 1].kids.push(n);
    if (!m[4]) st.push(n);
  }
  return root;
}

function flat(kind: "efatura" | "eirsaliye", d: Def): Def {
  if (!d.extends) return d;
  const b = J.tipler[kind][d.extends];
  if (!b) return d;
  const fb = flat(kind, b);
  return { ...d, seq: [...fb.seq, ...d.seq], attrs: [...fb.attrs, ...d.attrs] };
}

/** Bir isteğin hataları; boşsa servis tanımına uyuyor. */
export function edmIstekHatalari(body: string, kind: "efatura" | "eirsaliye" = "efatura"): { hatalar: string[]; uyarilar: string[]; denetlenemedi: string[] } {
  // Zorunlu görünen öğeler uyarıdır: EDM .NET servisi tanımdaki minOccurs="1" öğeleri istemiyor (gerçek EDM, EARCHIVE_REPORT_SENDDATE,
  // OTHER_ENTEGRATION gibi "zorunlu" alanlar olmadan e-Arşivi kabul etti, 29.12.2026). Sıra, tanımsız öğe ve tekrar hatadır:
  // bunlarda .NET öğeyi sessizce atar, bilgi kaybolur.
  const hatalar: string[] = [], uyarilar: string[] = [], denetlenemedi: string[] = [];
  const env = parseXml(body).kids[0];
  const bodyEl = env?.kids.find((k) => k.name === "Body");
  const req = bodyEl?.kids[0];
  if (!req) return { hatalar: ["SOAP gövdesinde istek yok"], uyarilar, denetlenemedi };
  const walk = (n: Node, d: Def | undefined, yol: string) => {
    if (!d) { denetlenemedi.push(yol); return; }
    const f = flat(kind, d);
    const known = new Set(f.attrs.map((a) => a.name));
    for (const a of Object.keys(n.attrs)) if (!a.startsWith("xmlns") && !a.includes(":") && !known.has(a)) hatalar.push(`${yol}: tanımda olmayan nitelik "${a}"`);
    for (const a of f.attrs) if (a.use === "required" && !(a.name in n.attrs)) hatalar.push(`${yol}: zorunlu nitelik "${a.name}" yok`);
    if (f.simple) return;
    let pos = 0;
    const count = new Map<string, number>();
    for (const k of n.kids) {
      const i = f.seq.findIndex((s) => s.name === k.name);
      if (i < 0) { hatalar.push(`${yol}: tanımda olmayan öğe <${k.name}>`); continue; }
      if (i < pos) hatalar.push(`${yol}: <${k.name}> sırası yanlış (tanımda <${f.seq[pos].name}> öğesinden önce)`);
      pos = Math.max(pos, i);
      const c = (count.get(k.name) ?? 0) + 1; count.set(k.name, c);
      const s = f.seq[i];
      if (s.max !== "unbounded" && c > Number(s.max)) hatalar.push(`${yol}: <${k.name}> en çok ${s.max} kez yazılabilir`);
      if (s.inline) walk(k, s.inline, `${yol}/${k.name}`);
      else if (s.type && J.tipler[kind][s.type]) walk(k, J.tipler[kind][s.type], `${yol}/${k.name}`);
      else if (s.type && /^[A-Z]/.test(s.type) && !/Type$/.test(s.type) && k.kids.length) denetlenemedi.push(`${yol}/${k.name} (${s.type})`);
    }
    for (const s of f.seq) if (s.min > 0 && !count.has(s.name)) uyarilar.push(`${yol}: tanımda zorunlu görünen <${s.name}> yok`);
  };
  walk(req, J.tipler[kind][req.name], req.name);
  return { hatalar, uyarilar, denetlenemedi };
}
