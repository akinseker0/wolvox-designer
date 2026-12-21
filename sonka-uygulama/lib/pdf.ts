import "server-only";
import path from "node:path";
import { readFile } from "node:fs/promises";
import PDFDocument from "pdfkit";
import { UPLOAD_DIR } from "./upload";

// Sunucuda gerçek PDF dosyası üretir (fatura, teklif). Türkçe karakterler için Geist yazı tipi gömülür.
// Geist'te ₺ işareti olmadığı için tutarlar "1.234,50 TL" biçiminde yazılır.

const FONT_DIR = path.join(process.cwd(), "lib", "fonts");
const BLUE = "#3c8dbc";
const GREY = "#777777";
const LINE = "#e3e3e3";

export type PdfCol = { h: string; w: number; align?: "left" | "right"; img?: boolean }; // img: satır görselinin çizildiği sütun
export type PdfSpec = {
  title: string;
  banner?: string | null;
  company: { name: string; logo?: string | null; lines: string[] };
  meta: [string, string][];
  toLabel?: string;
  to: { name: string; lines: string[] };
  subject?: string | null;
  cols: PdfCol[];
  rows: { cells: string[]; sub?: string | null; image?: Buffer | null }[];
  totals: [string, string, boolean?][];
  notesLabel?: string;
  notes?: string | null;
  sections?: { label: string; text: string }[]; // notlardan sonra başlıklı bölümler (ödeme, teslimat, garanti)
  banks?: string[];
  banksLabel?: string;
  footer?: string | null;
  accent?: string | null; // başlık ve çizgi rengi (#rrggbb); boşsa mavi
  landscape?: boolean; // yatay sayfa (çok sütunlu raporlar)
  // Fatura tasarımı (lib/invoiceDesign.ts); verilmezse eski görünüm
  template?: "klasik" | "cizgili" | "sade";
  scale?: number; // yazı boyutu çarpanı
  logoPos?: "sol" | "sag";
  logoBox?: [number, number];
  headerNote?: string | null; // firma bilgisinin altında
  words?: string | null; // toplamların altında "Yalnız …"
  signatures?: (string | { label: string; name?: string | null; image?: Buffer | null })[]; // en altta imza kutuları (dijital imza resmi ile)
};

export const money = (v: number, cur?: string | null) => v.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " " + (!cur || cur === "TRY" ? "TL" : cur);
export const pdfText = (s: string) => s.replace(/₺\s?([\d.,]+)/g, "$1 TL");

export async function logoBuffer(url?: string | null): Promise<Buffer | null> {
  const m = url ? /^\/api\/dosya\/([a-z0-9-]+)\/([a-z0-9.-]+\.(png|jpe?g))$/i.exec(url) : null;
  if (!m) return null; // webp/heic PDF'e gömülemez
  try { return await readFile(path.join(UPLOAD_DIR, m[1], m[2])); } catch { return null; }
}

export async function renderPdf(spec: PdfSpec): Promise<Buffer> {
  const [regular, bold, logo] = await Promise.all([
    readFile(path.join(FONT_DIR, "Geist-Regular.ttf")),
    readFile(path.join(FONT_DIR, "Geist-Bold.ttf")),
    logoBuffer(spec.company.logo),
  ]);
  const doc = new PDFDocument({ size: "A4", layout: spec.landscape ? "landscape" : "portrait", margin: 42, font: path.join(FONT_DIR, "Geist-Regular.ttf"), info: { Title: spec.title, Producer: spec.company.name } });
  doc.registerFont("R", regular);
  doc.registerFont("B", bold);
  const chunks: Buffer[] = [];
  doc.on("data", (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((res) => doc.on("end", () => res(Buffer.concat(chunks))));

  const L = doc.page.margins.left;
  const W = doc.page.width - L - doc.page.margins.right;
  const bottom = () => doc.page.height - doc.page.margins.bottom;

  if (spec.banner) {
    doc.font("B").fontSize(10).fillColor("#c0392b");
    doc.rect(L, doc.y, W, 20).dash(3, { space: 2 }).stroke("#c0392b").undash();
    doc.text(spec.banner, L, doc.y + 5, { width: W, align: "center" });
    doc.moveDown(0.8);
  }

  const ACC = spec.accent && /^#[0-9a-f]{6}$/i.test(spec.accent) ? spec.accent : BLUE;
  const S = spec.scale && spec.scale > 0.7 && spec.scale < 1.4 ? spec.scale : 1;
  const fs = (v: number) => Math.round(v * S * 10) / 10;
  const tpl = spec.template ?? "klasik";
  const [lw, lh] = spec.logoBox ?? [110, 54];
  const logoRight = spec.logoPos === "sag";
  // Üst bölüm: solda firma, sağda belge başlığı ve bilgileri
  const top = doc.y;
  let leftX = L;
  let logoBottom = top;
  const rx = L + W * 0.58, rw = W * 0.42;
  let metaTop = top;
  if (logo) {
    try {
      if (logoRight) { doc.image(logo, L + W - lw, top, { fit: [lw, lh], align: "right" }); metaTop = top + lh + 6; }
      else { doc.image(logo, L, top, { fit: [lw, lh] }); leftX = L + lw + 10; }
      logoBottom = top + lh + 2;
    } catch { /* bozuk resim: atla */ }
  }
  doc.fillColor("#222").font("B").fontSize(fs(13)).text(pdfText(spec.company.name), leftX, top, { width: W * 0.55 - (leftX - L) });
  doc.font("R").fontSize(fs(9));
  for (const l of spec.company.lines) doc.text(pdfText(l), { width: W * 0.55 - (leftX - L) });
  if (spec.headerNote) doc.moveDown(0.2).font("R").fontSize(fs(8.5)).fillColor(ACC).text(pdfText(spec.headerNote), { width: W * 0.55 - (leftX - L) }).fillColor("#222");
  const leftEnd = doc.y;

  doc.font("B").fontSize(fs(15)).fillColor(ACC).text(spec.title, rx, metaTop, { width: rw, align: "right" });
  doc.fillColor("#222").fontSize(fs(9));
  for (const [k, v] of spec.meta) {
    doc.font("R").text(`${k}: ${pdfText(v)}`, rx, doc.y, { width: rw, align: "right" });
  }
  const y0 = Math.max(leftEnd, doc.y, logoBottom) + 8;
  doc.moveTo(L, y0).lineTo(L + W, y0).lineWidth(1.5).stroke(ACC);

  // Alıcı
  doc.y = y0 + 12;
  doc.x = L;
  if (spec.toLabel) doc.font("R").fontSize(fs(8)).fillColor(GREY).text(spec.toLabel.toLocaleUpperCase("tr"), L);
  doc.font("B").fontSize(fs(11)).fillColor("#222").text(pdfText(spec.to.name), L, doc.y, { width: W });
  doc.font("R").fontSize(fs(9));
  for (const l of spec.to.lines) doc.text(pdfText(l), L, doc.y, { width: W });
  if (spec.subject) { doc.moveDown(0.6); doc.font("B").fontSize(fs(12)).text(pdfText(spec.subject), L, doc.y, { width: W }); }
  doc.moveDown(0.8);

  // Tablo
  const totalW = spec.cols.reduce((s, c) => s + c.w, 0);
  const widths = spec.cols.map((c) => (c.w / totalW) * W);
  const pad = 4;
  const header = () => {
    const y = doc.y;
    doc.font("B").fontSize(fs(8.5));
    const h = Math.max(...spec.cols.map((c, i) => doc.heightOfString(c.h, { width: widths[i] - pad * 2 }))) + pad * 2;
    if (tpl === "cizgili") doc.rect(L, y, W, h).fill(ACC);
    else if (tpl === "sade") doc.moveTo(L, y + h).lineTo(L + W, y + h).lineWidth(1).stroke("#222");
    else doc.rect(L, y, W, h).fill("#f4f8fb");
    let x = L;
    doc.fillColor(tpl === "cizgili" ? "#ffffff" : "#222");
    spec.cols.forEach((c, i) => { doc.text(c.h, x + pad, y + pad, { width: widths[i] - pad * 2, align: c.align ?? "left" }); x += widths[i]; });
    doc.y = y + h;
  };
  header();
  // açıklama alt satırı ad sütununa yazılır (sıra no sütunu yoksa ilk sütun)
  const nameCol = spec.cols.findIndex((c) => c.h !== "#" && c.h !== "Kod");
  const sc = nameCol < 0 ? 0 : nameCol;
  spec.rows.forEach((r, ri) => {
    doc.fontSize(fs(9));
    const hs = r.cells.map((t, i) => { doc.font("R"); return doc.heightOfString(pdfText(t), { width: widths[i] - pad * 2 }); });
    if (r.sub) { doc.fontSize(fs(8)); hs[sc] = (hs[sc] ?? 0) + doc.heightOfString(pdfText(r.sub), { width: widths[sc] - pad * 2 }) + 1; doc.fontSize(fs(9)); }
    const imgCol = spec.cols.findIndex((c) => c.img);
    const IMG = 40;
    const h = Math.max(...hs, r.image && imgCol >= 0 ? IMG : 0) + pad * 2;
    if (doc.y + h > bottom()) { doc.addPage(); header(); }
    const y = doc.y;
    if (tpl === "cizgili" && ri % 2 === 1) doc.rect(L, y, W, h).fill("#f5f6f8");
    let x = L;
    r.cells.forEach((t, i) => {
      doc.font("R").fontSize(fs(9)).fillColor("#222").text(pdfText(t), x + pad, y + pad, { width: widths[i] - pad * 2, align: spec.cols[i].align ?? "left" });
      if (i === sc && r.sub) doc.fontSize(fs(8)).fillColor("#666").text(pdfText(r.sub), x + pad, doc.y + 1, { width: widths[i] - pad * 2 });
      if (i === imgCol && r.image) { try { doc.image(r.image, x + pad, y + pad, { fit: [Math.min(IMG, widths[i] - pad * 2), IMG], align: "center", valign: "center" }); } catch { /* bozuk görsel atlanır */ } }
      x += widths[i];
    });
    if (tpl === "cizgili") {
      let vx = L;
      doc.lineWidth(0.5);
      for (const w of widths) { doc.moveTo(vx, y).lineTo(vx, y + h).stroke(LINE); vx += w; }
      doc.moveTo(L + W, y).lineTo(L + W, y + h).stroke(LINE);
    }
    if (tpl !== "sade" || ri === spec.rows.length - 1) doc.moveTo(L, y + h).lineTo(L + W, y + h).lineWidth(tpl === "sade" ? 1 : 0.5).stroke(tpl === "sade" ? "#222" : LINE);
    doc.y = y + h;
  });

  // Toplamlar
  const tw = 230, tx = L + W - tw;
  if (doc.y + spec.totals.length * 16 + 20 > bottom()) doc.addPage();
  doc.y += 10;
  for (const [k, v, strong] of spec.totals) {
    const y = doc.y;
    if (strong) { doc.moveTo(tx, y).lineTo(tx + tw, y).lineWidth(1.5).stroke(ACC); doc.y = y + 4; }
    const yy = doc.y;
    doc.font(strong ? "B" : "R").fontSize(fs(strong ? 11 : 9.5)).fillColor("#222");
    doc.text(k, tx, yy, { width: tw * 0.55 });
    doc.font("B").text(pdfText(v), tx + tw * 0.45, yy, { width: tw * 0.55, align: "right" });
    doc.y = Math.max(doc.y, yy + fs(14)) + 2;
  }
  if (spec.words) {
    doc.moveDown(0.4);
    doc.font("R").fontSize(fs(8.5)).fillColor("#222").text(pdfText(spec.words), L, doc.y, { width: W, align: "right" });
  }

  if (spec.notes) {
    doc.moveDown(1.2);
    if (doc.y + 40 > bottom()) doc.addPage();
    doc.moveTo(L, doc.y).lineTo(L + W, doc.y).lineWidth(0.5).stroke(LINE);
    doc.moveDown(0.5);
    if (spec.notesLabel) doc.font("R").fontSize(fs(8)).fillColor(GREY).text(spec.notesLabel.toLocaleUpperCase("tr"), L, doc.y, { width: W });
    doc.font("R").fontSize(fs(9)).fillColor("#222").text(pdfText(spec.notes), L, doc.y, { width: W });
  }
  for (const sec of spec.sections ?? []) {
    if (!sec.text.trim()) continue;
    doc.moveDown(0.8);
    if (doc.y + 30 > bottom()) doc.addPage();
    doc.font("R").fontSize(fs(8)).fillColor(GREY).text(sec.label.toLocaleUpperCase("tr"), L, doc.y, { width: W });
    doc.font("R").fontSize(fs(9)).fillColor("#222").text(pdfText(sec.text), L, doc.y, { width: W });
  }
  if (spec.banks?.length) {
    doc.moveDown(1);
    if (doc.y + 20 + spec.banks.length * 12 > bottom()) doc.addPage();
    doc.font("R").fontSize(fs(8)).fillColor(GREY).text((spec.banksLabel ?? "Banka hesapları").toLocaleUpperCase("tr"), L, doc.y, { width: W });
    for (const b of spec.banks) doc.font("R").fontSize(fs(9)).fillColor("#222").text(pdfText(b), L, doc.y, { width: W });
  }
  if (spec.signatures?.length) {
    const boxH = 60, gap = 16, n = spec.signatures.length;
    const bw = (W - gap * (n - 1)) / n;
    doc.moveDown(1.2);
    if (doc.y + boxH > bottom()) doc.addPage();
    const y = doc.y;
    spec.signatures.forEach((sg, i) => {
      const s = typeof sg === "string" ? { label: sg } : sg;
      const x = L + i * (bw + gap);
      doc.rect(x, y, bw, boxH).lineWidth(0.5).stroke("#999");
      doc.font("B").fontSize(fs(8.5)).fillColor("#222").text(pdfText(s.label), x + 6, y + 5, { width: bw - 12 });
      if (s.image) { try { doc.image(s.image, x + 6, y + 16, { fit: [bw - 12, boxH - 32], align: "center", valign: "center" }); } catch { /* bozuk resim atlanır */ } }
      doc.font("R").fontSize(fs(7.5)).fillColor(GREY).text(s.name ? pdfText(s.name) : "Ad soyad / imza", x + 6, y + boxH - 14, { width: bw - 12 });
    });
    doc.y = y + boxH;
  }
  if (spec.footer) {
    doc.moveDown(1.5);
    doc.font("R").fontSize(fs(7.5)).fillColor(GREY).text(pdfText(spec.footer), L, doc.y, { width: W, align: "center" });
  }
  doc.end();
  return done;
}

export function pdfResponse(buf: Buffer, filename: string, inline = false) {
  const tr: Record<string, string> = { ç: "c", Ç: "C", ğ: "g", Ğ: "G", ı: "i", İ: "I", ö: "o", Ö: "O", ş: "s", Ş: "S", ü: "u", Ü: "U" };
  const name = filename.replace(/[çÇğĞıİöÖşŞüÜ]/g, (ch) => tr[ch] ?? ch).replace(/[^\w.-]+/g, "-");
  return new Response(new Uint8Array(buf), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `${inline ? "inline" : "attachment"}; filename="${name}"`,
      "cache-control": "private, no-store",
    },
  });
}
