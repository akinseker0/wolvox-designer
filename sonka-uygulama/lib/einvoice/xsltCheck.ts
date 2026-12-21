// Fatura tasarımı XSLT kod ekranı: kullanıcının yazdığı XSLT'nin denetimi. Saf işlev: hem tarayıcıda (düzenleyici) hem sunucuda (kaydet) çalışır.
// XSLT güvenilmeyen girdi sayılır: dış belge / varlık yükleyen, dosya yazan ya da kod çalıştıran yapılar reddedilir.
// Önizleme tarayıcıda, ayrı bir çerçevede ve korumalı (sandbox) alanda çizilir. Bu denetim, kaydedilen şablon faturaya gömülüp
// entegratörün ya da alıcının görüntüleyicisinde açıldığında dosya / adres okuyan ya da sunucuda kod çalıştıran yapıları dışarıda tutar.
// Sınır: şablonun ürettiği HTML'deki <script> engellenmez (hazır şablonun karekodu da betikle çizilir); alıcının görüntüleyicisi
// bunu kendi korumasıyla açar.
//
// [DENETİM 2026-12-18] Önceki sürüm düz metinde düzenli ifade arıyordu; karakter başvurusu (document&#40;), Türkçe harfli önek
// (xmlns:ş) ya da varsayılan ad alanıyla yazılan uzantı öğeleri (<script xmlns="urn:schemas-microsoft-com:xslt">) atlatabiliyordu.
// Şimdi XML etiket etiket okunur, önekler gerçek ad alanına çözülür, öznitelik değerlerindeki başvurular açılır.

export const XSLT_MAX = 1_500_000; // bayt; logo gömülü şablon ~400 KB

export type XsltCheck = { errors: string[]; warnings: string[] };

const XSL = "http://www.w3.org/1999/XSL/Transform";
const XPATH_FN = "http://www.w3.org/2005/xpath-functions";
const XS = "http://www.w3.org/2001/XMLSchema";

/** Kod çalıştıran ya da dosya okuyan / yazan uzantıların ad alanları (MSXML/.NET, EXSLT, Xalan, Saxon, PHP, libxslt, XT, Java). */
const EXT_NS = /schemas-microsoft-com:xslt|exslt\.org|xml\.apache\.org|xalan|saxon|php\.net|xmlsoft\.org|jclark\.com|java|opentechnology\.org|xmlns\.oracle\.com\/xdk/i;

/** Yasak XSL öğeleri: dış dosya ekleme, dosya yazma, çalışma anında XPath üretme. */
const BAD_XSL_EL: Record<string, string> = {
  import: "Başka dosya ekleyen xsl:import kullanılamaz; şablon tek dosya olmalı",
  include: "Başka dosya ekleyen xsl:include kullanılamaz; şablon tek dosya olmalı",
  "result-document": "xsl:result-document kullanılamaz (dosya yazma)",
  evaluate: "xsl:evaluate kullanılamaz (çalışma anında ifade üretir)",
  "use-package": "xsl:use-package kullanılamaz (dış paket)",
  "source-document": "xsl:source-document kullanılamaz (dış belge okuma)",
};

/** Yasak işlevler (önekli ya da öneksiz, fn: dahil): dış belge / dosya / ortam okuma. */
const BAD_FN = ["document", "doc", "doc-available", "collection", "uri-collection", "unparsed-text", "unparsed-text-lines", "unparsed-text-available", "unparsed-entity-uri", "unparsed-entity-public-id", "json-doc", "system-property", "environment-variable", "available-environment-variables", "transform", "load-xquery-module", "function-lookup"];
const BAD_FN_RE = new RegExp(`(?<![\\w.:$@/-])(${BAD_FN.map((f) => f.replace(/-/g, "\\-")).join("|")})\\s*\\(`);
/** Önekli işlev çağrısı (pfx:ad( ). Eksen adları (child::) iki nokta üst üste kullandığı için eşleşmez. */
const PFX_CALL_RE = /(?<![\w.:-])([^\s(),/[\]@$|=<>!*+'"{}:]+):([\w.-]+)\s*\(/g;

/** [2026-12-21] Dış adresten içerik yükleme (resim, stil, betik, yazı tipi): belge açılınca alıcının görüntüleyicisi o adrese gider.
 *  Resimler gömülü (data:) olmalı; kod ekranındaki "Logo ekle" / "Firma logosunu ekle" bunu yazar. Tıklanan bağlantı (<a href>) serbest. */
const EXT_URL = /^\s*(?:https?:|ftp:|file:|\/\/|\\\\)/i;
const LOAD_ATTR = new Set(["src", "srcset", "poster", "data", "background", "lowsrc", "dynsrc", "codebase", "archive", "manifest", "formaction", "action"]);
const LOAD_HREF_EL = new Set(["link", "script", "use", "image", "feimage", "base"]);
const CSS_EXT = /(?:url\(\s*['"]?\s*(?:https?:|ftp:|file:|\/\/)|@import\s+(?:url\(\s*)?['"]?\s*(?:https?:|ftp:|file:|\/\/))/i;
const EXT_MSG = "Dış adresten resim / stil / betik yüklenemez; resmi \"Logo ekle\" ile gömün (data: adresi)";

const BAD_ATTR: Record<string, string> = {
  "extension-element-prefixes": "extension-element-prefixes kullanılamaz (uzantı öğelerini açar)",
  "expand-text": "expand-text kullanılamaz (metin içinde ifade çalıştırır)",
};

/** Faturada görünmesi gereken alanlar: şablonda bu UBL alanlarına başvuru yoksa uyarı. */
const REQUIRED: [RegExp, string][] = [
  [/cbc:ID\b/, "fatura numarası (cbc:ID)"],
  [/cbc:UUID\b/, "ETTN (cbc:UUID)"],
  [/cbc:IssueDate\b/, "fatura tarihi (cbc:IssueDate)"],
  [/AccountingSupplierParty/, "satıcı bilgisi (cac:AccountingSupplierParty)"],
  [/AccountingCustomerParty/, "alıcı bilgisi (cac:AccountingCustomerParty)"],
  [/InvoiceLine/, "fatura satırları (cac:InvoiceLine)"],
  [/TaxTotal/, "KDV toplamı (cac:TaxTotal)"],
  [/PayableAmount/, "ödenecek tutar (cbc:PayableAmount)"],
  [/cbc:Note\b/, "notlar (cbc:Note): internet satışı ve e-Arşiv ibareleri buradan yazılır"],
];

/** XML karakter ve ön tanımlı varlık başvurularını açar (&#40; → "(", &lt; → "<"). */
export function decodeXml(v: string): string {
  return v.replace(/&(?:#(\d+)|#x([0-9a-fA-F]+)|(lt|gt|amp|quot|apos));/g, (_, d, h, n) => {
    if (d) return safeChar(Number(d));
    if (h) return safeChar(parseInt(h, 16));
    return ({ lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" } as Record<string, string>)[n];
  });
}
function safeChar(cp: number) {
  try { return String.fromCodePoint(cp); } catch { return "\uFFFD"; }
}

/** XPath metnini sadeleştirir: dize sabitlerini ve (: yorumlarını :) boşlukla değiştirir; içlerindeki yazı çalışmaz. */
function stripXPath(x: string): string {
  let s = x;
  for (let i = 0; i < 5 && /\(:/.test(s); i++) s = s.replace(/\(:(?:(?!\(:)[\s\S])*?:\)/g, " ");
  return s.replace(/'[^']*'|"[^"]*"/g, "''");
}
/** Öznitelik değer şablonundaki {ifade} parçaları ({{ ve }} kaçışları hariç). */
function avtParts(v: string): string[] {
  const out: string[] = [];
  const s = v.replace(/\{\{|\}\}/g, "  ");
  const re = /\{([^}]*)\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) out.push(m[1]);
  return out;
}

const TAG_RE = /<([^\s/>!?]+)((?:\s+[^\s=/>]+\s*=\s*(?:"[^"<]*"|'[^'<]*'))*)\s*(\/?)>/y;
const END_RE = /<\/([^\s>]+)\s*>/y;
const ATTR_RE = /([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;

/** UTF-8 bayt sayısı (sınır bayt üzerinden; .length UTF-16 birimi sayar). */
export function xsltBytes(s: string) {
  return new TextEncoder().encode(s).length;
}

/** e-İrsaliyede görünmesi gereken alanlar (DespatchAdvice). */
const REQUIRED_DESPATCH: [RegExp, string][] = [
  [/cbc:ID\b/, "irsaliye numarası (cbc:ID)"],
  [/cbc:UUID\b/, "ETTN (cbc:UUID)"],
  [/cbc:IssueDate\b/, "düzenleme tarihi (cbc:IssueDate)"],
  [/DespatchSupplierParty/, "gönderici bilgisi (cac:DespatchSupplierParty)"],
  [/DeliveryCustomerParty/, "alıcı bilgisi (cac:DeliveryCustomerParty)"],
  [/DespatchLine/, "irsaliye satırları (cac:DespatchLine)"],
  [/DeliveredQuantity/, "sevk edilen miktar (cbc:DeliveredQuantity)"],
  [/ActualDespatchDate/, "fiili sevk tarihi (cbc:ActualDespatchDate)"],
  [/Shipment/, "taşıma bilgisi (cac:Shipment: araç, sürücü ya da taşıyıcı)"],
];

/** [2026-12-21] Servis fişinde görünmesi gereken alanlar (Sonka ServisFisi XML'i, lib/serviceDoc.ts). */
const REQUIRED_SERVICE: [RegExp, string][] = [
  [/ServisFisi/, "servis fişi kökü (ServisFisi)"],
  [/FisNo/, "fiş numarası (FisNo)"],
  [/Musteri\b/, "müşteri bilgisi (Musteri)"],
  [/Satir\b/, "yapılan işlemler ve malzemeler (Satirlar/Satir)"],
  [/Toplamlar/, "toplamlar (Toplamlar)"],
];

/** doc: "fatura" ve "earsiv" (Invoice), "irsaliye" (DespatchAdvice), "servis" (Sonka servis fişi). Güvenlik denetimi hepsinde aynı;
 *  yalnız uyarılar belgeye göre. */
export function checkXslt(text: string, doc: "fatura" | "earsiv" | "irsaliye" | "servis" = "fatura"): XsltCheck {
  const errors: string[] = [];
  const warnings: string[] = [];
  const t = text.trim();
  if (!t) return { errors: ["XSLT boş"], warnings };
  const size = xsltBytes(t);
  if (size > XSLT_MAX) return { errors: [`XSLT çok büyük (${Math.round(size / 1000)} KB; en çok ${XSLT_MAX / 1000} KB)`], warnings };
  const dt = /<!DOCTYPE/i.exec(t);
  if (dt) errors.push(`DOCTYPE tanımı kullanılamaz (dış varlık yükleme riski) (satır ${lineOf(t, dt.index)})`);
  const en = /<!ENTITY/i.exec(t);
  if (en) errors.push(`ENTITY tanımı kullanılamaz (dış varlık yükleme riski) (satır ${lineOf(t, en.index)})`);
  if (errors.length) return { errors, warnings };

  const add = (msg: string, at: number) => {
    const e = `${msg} (satır ${lineOf(t, at)})`;
    if (!errors.includes(e) && errors.length < 10) errors.push(e);
  };
  const stack: { name: string; ns: Map<string, string> }[] = [];
  let rootUri: string | null = null;
  let xslRoot = false;
  let i = 0;
  while (i < t.length) {
    const lt = t.indexOf("<", i);
    if (lt < 0) break;
    if (t.startsWith("<!--", lt)) { const e = t.indexOf("-->", lt + 4); if (e < 0) { add("Kapanmayan yorum", lt); break; } i = e + 3; continue; }
    if (t.startsWith("<![CDATA[", lt)) { const e = t.indexOf("]]>", lt + 9); if (e < 0) { add("Kapanmayan CDATA", lt); break; } i = e + 3; continue; }
    if (t.startsWith("<?", lt)) { const e = t.indexOf("?>", lt + 2); if (e < 0) { add("Kapanmayan işlem yönergesi", lt); break; } i = e + 2; continue; }
    if (t.startsWith("<!", lt)) { add("Tanınmayan bildirim (<!...)", lt); break; }
    if (t.startsWith("</", lt)) {
      END_RE.lastIndex = lt;
      const m = END_RE.exec(t);
      if (!m) { add("XML okunamadı: bozuk kapanış etiketi", lt); break; }
      const top = stack.pop();
      if (!top || top.name !== m[1]) { add(`XML okunamadı: </${m[1]}> beklenmiyordu`, lt); break; }
      i = lt + m[0].length;
      continue;
    }
    TAG_RE.lastIndex = lt;
    const m = TAG_RE.exec(t);
    if (!m) { add("XML okunamadı: bozuk etiket", lt); break; }
    const [whole, qname, attrText, selfClose] = m;
    const ns = new Map(stack.length ? stack[stack.length - 1].ns : [["xml", "http://www.w3.org/XML/1998/namespace"]]);
    const attrs: { name: string; value: string }[] = [];
    ATTR_RE.lastIndex = 0;
    let a: RegExpExecArray | null;
    while ((a = ATTR_RE.exec(attrText))) {
      const value = decodeXml(a[2] ?? a[3] ?? "");
      // Ad alanı bildirmek tek başına zararsız (GİB şablonları birçok ad alanı bildirir); kullanımı aşağıda denetlenir
      if (a[1] === "xmlns" || a[1].startsWith("xmlns:")) ns.set(a[1] === "xmlns" ? "" : a[1].slice(6), value);
      else attrs.push({ name: a[1], value });
    }
    const colon = qname.indexOf(":");
    const pfx = colon > 0 ? qname.slice(0, colon) : "";
    const local = colon > 0 ? qname.slice(colon + 1) : qname;
    const uri = ns.get(pfx);
    if (pfx && uri === undefined) add(`Tanımsız önek: ${pfx}`, lt);
    const isXsl = uri === XSL;
    if (rootUri === null) { rootUri = uri ?? ""; xslRoot = isXsl && (local === "stylesheet" || local === "transform"); }
    else if (stack.length === 1 && xslRoot && !isXsl) add(`Şablonun en üst düzeyinde XSL dışı öğe kullanılamaz (<${qname}>)`, lt);
    if (isXsl && BAD_XSL_EL[local]) add(BAD_XSL_EL[local], lt);
    if (uri && EXT_NS.test(uri)) add(`Uzantı öğesi kullanılamaz (<${qname}>, ${uri}): kod çalıştıran ya da dosya okuyan uzantılara izin verilmez`, lt);
    const lname = local.toLowerCase();
    if (isXsl && local === "attribute" && attrs.some((x) => x.name === "name" && /http-equiv/i.test(x.value))) add("http-equiv özniteliği üretilemez (sayfayı başka adrese yönlendirebilir)", lt);
    if (isXsl && local === "element" && attrs.some((x) => x.name === "name" && /^\s*(meta|base|iframe|frame|object|embed)\s*$/i.test(x.value))) add("xsl:element ile meta, base, iframe, object, embed üretilemez", lt);
    if (!isXsl && lname === "meta" && attrs.some((x) => x.name.toLowerCase() === "http-equiv" && /refresh/i.test(x.value))) add('<meta http-equiv="refresh"> kullanılamaz (sayfayı başka adrese yönlendirir)', lt);
    if (!isXsl && lname === "base") add("<base> kullanılamaz (bağlantıları başka adrese yönlendirir)", lt);
    for (const at of attrs) {
      const ac = at.name.indexOf(":");
      const an = ac > 0 ? at.name.slice(ac + 1) : at.name;
      const anUri = ac > 0 ? ns.get(at.name.slice(0, ac)) : undefined;
      if (BAD_ATTR[an] && (isXsl ? ac < 0 || anUri === XSL : anUri === XSL)) add(BAD_ATTR[an], lt);
      if (!isXsl) {
        const lan = an.toLowerCase();
        if ((LOAD_ATTR.has(lan) || (lan === "href" && LOAD_HREF_EL.has(lname))) && EXT_URL.test(at.value)) add(EXT_MSG, lt);
        if (lan === "style" && CSS_EXT.test(at.value)) add(EXT_MSG, lt);
      }
      // XSL öğelerinde öznitelik bütünüyle ifade sayılır; diğer öğelerde yalnız {…} parçaları
      const exprs = isXsl ? [at.value] : avtParts(at.value);
      for (const raw of exprs) {
        const x = stripXPath(raw);
        const bad = BAD_FN_RE.exec(x);
        if (bad) { add(`${bad[1]}() işlevi kullanılamaz (dış belge / dosya / ortam okuma)`, lt); continue; }
        PFX_CALL_RE.lastIndex = 0;
        let c: RegExpExecArray | null;
        while ((c = PFX_CALL_RE.exec(x))) {
          const fnUri = ns.get(c[1]);
          if (fnUri === XPATH_FN || fnUri === XS) { if (BAD_FN.includes(c[2])) add(`${c[1]}:${c[2]}() işlevi kullanılamaz`, lt); continue; }
          add(`Uzantı işlevi kullanılamaz: ${c[1]}:${c[2]}()`, lt);
        }
      }
    }
    i = lt + whole.length;
    if (!selfClose) stack.push({ name: qname, ns });
    else if (!stack.length) break;
  }
  if (!errors.length && stack.length) add(`XML okunamadı: <${stack[stack.length - 1].name}> kapanmamış`, t.length);
  // Stil metni (<style>) ve xsl:attribute ile üretilen yükleme öznitelikleri
  const css = CSS_EXT.exec(t);
  if (css) add(EXT_MSG, css.index);
  const genAttr = /<xsl:attribute\s+name\s*=\s*["'](?:src|srcset|poster|data|background|href)["'][^>]*>\s*(?:<xsl:text>\s*)?(?:https?:|ftp:|file:|\/\/)/i.exec(t);
  if (genAttr) add(EXT_MSG, genAttr.index);
  if (rootUri !== XSL || !xslRoot) {
    if (!t.includes(XSL)) errors.unshift(`XSLT ad alanı (${XSL}) yok; dosya bir XSLT şablonu değil`);
    else errors.unshift("Kök öğe xsl:stylesheet ya da xsl:transform olmalı");
  }

  for (const [re, what] of doc === "irsaliye" ? REQUIRED_DESPATCH : doc === "servis" ? REQUIRED_SERVICE : REQUIRED) if (!re.test(t)) warnings.push(`Şablonda ${what} görünmüyor`);
  if ((doc === "fatura" || doc === "earsiv") && !/id=["']karekod["']/.test(t)) warnings.push("Karekod alanı (id=\"karekod\") yok: GİB e-Arşiv faturada karekod ister");
  return { errors, warnings };
}

export function lineOf(text: string, index: number): number {
  let n = 1;
  for (let i = 0; i < index && i < text.length; i++) if (text.charCodeAt(i) === 10) n++;
  return n;
}
