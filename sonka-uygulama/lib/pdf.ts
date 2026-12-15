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

export type PdfCol = { h: string; w: number; align?: "left" | "right" };
export type PdfSpec = {
  title: string;
  banner?: string | null;
  company: { name: string; logo?: string | null; lines: string[] };
  meta: [string, string][];
  toLabel?: string;
  to: { name: string; lines: string[] };
  subject?: string | null;
  cols: PdfCol[];
  rows: { cells: string[]; sub?: string | null }[];
  totals: [string, string, boolean?][];
  notesLabel?: string;
  notes?: string | null;
  banks?: string[];
  banksLabel?: string;
  footer?: string | null;
  accent?: string | null; // başlık ve çizgi rengi (#rrggbb); boşsa mavi
};

export const money = (v: number) => v.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " TL";
export const pdfText = (s: string) => s.replace(/₺\s?([\d.,]+)/g, "$1 TL");

async function logoBuffer(url?: string | null): Promise<Buffer | null> {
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
  const doc = new PDFDocument({ size: "A4", margin: 42, font: path.join(FONT_DIR, "Geist-Regular.ttf"), info: { Title: spec.title, Producer: spec.company.name } });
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
  // Üst bölüm: solda firma, sağda belge başlığı ve bilgileri
  const top = doc.y;
  let leftX = L;
  if (logo) {
    try { doc.image(logo, L, top, { fit: [110, 54] }); leftX = L + 120; } catch { /* bozuk resim: atla */ }
  }
  doc.fillColor("#222").font("B").fontSize(13).text(pdfText(spec.company.name), leftX, top, { width: W * 0.55 - (leftX - L) });
  doc.font("R").fontSize(9);
  for (const l of spec.company.lines) doc.text(pdfText(l), { width: W * 0.55 - (leftX - L) });
  const leftEnd = doc.y;

  const rx = L + W * 0.58, rw = W * 0.42;
  doc.font("B").fontSize(15).fillColor(ACC).text(spec.title, rx, top, { width: rw, align: "right" });
  doc.fillColor("#222").fontSize(9);
  for (const [k, v] of spec.meta) {
    doc.font("R").text(`${k}: ${pdfText(v)}`, rx, doc.y, { width: rw, align: "right" });
  }
  const y0 = Math.max(leftEnd, doc.y, top + (logo ? 56 : 0)) + 8;
  doc.moveTo(L, y0).lineTo(L + W, y0).lineWidth(1.5).stroke(ACC);

  // Alıcı
  doc.y = y0 + 12;
  doc.x = L;
  if (spec.toLabel) doc.font("R").fontSize(8).fillColor(GREY).text(spec.toLabel.toLocaleUpperCase("tr"), L);
  doc.font("B").fontSize(11).fillColor("#222").text(pdfText(spec.to.name), L, doc.y, { width: W });
  doc.font("R").fontSize(9);
  for (const l of spec.to.lines) doc.text(pdfText(l), L, doc.y, { width: W });
  if (spec.subject) { doc.moveDown(0.6); doc.font("B").fontSize(12).text(pdfText(spec.subject), L, doc.y, { width: W }); }
  doc.moveDown(0.8);

  // Tablo
  const totalW = spec.cols.reduce((s, c) => s + c.w, 0);
  const widths = spec.cols.map((c) => (c.w / totalW) * W);
  const pad = 4;
  const header = () => {
    const y = doc.y;
    doc.font("B").fontSize(8.5);
    const h = Math.max(...spec.cols.map((c, i) => doc.heightOfString(c.h, { width: widths[i] - pad * 2 }))) + pad * 2;
    doc.rect(L, y, W, h).fill("#f4f8fb");
    let x = L;
    doc.fillColor("#222");
    spec.cols.forEach((c, i) => { doc.text(c.h, x + pad, y + pad, { width: widths[i] - pad * 2, align: c.align ?? "left" }); x += widths[i]; });
    doc.y = y + h;
  };
  header();
  for (const r of spec.rows) {
    doc.fontSize(9);
    const hs = r.cells.map((t, i) => { doc.font("R"); return doc.heightOfString(pdfText(t), { width: widths[i] - pad * 2 }); });
    if (r.sub) { doc.fontSize(8); hs[1] = (hs[1] ?? 0) + doc.heightOfString(pdfText(r.sub), { width: widths[1] - pad * 2 }) + 1; doc.fontSize(9); }
    const h = Math.max(...hs) + pad * 2;
    if (doc.y + h > bottom()) { doc.addPage(); header(); }
    const y = doc.y;
    let x = L;
    r.cells.forEach((t, i) => {
      doc.font("R").fontSize(9).fillColor("#222").text(pdfText(t), x + pad, y + pad, { width: widths[i] - pad * 2, align: spec.cols[i].align ?? "left" });
      if (i === 1 && r.sub) doc.fontSize(8).fillColor("#666").text(pdfText(r.sub), x + pad, doc.y + 1, { width: widths[i] - pad * 2 });
      x += widths[i];
    });
    doc.moveTo(L, y + h).lineTo(L + W, y + h).lineWidth(0.5).stroke(LINE);
    doc.y = y + h;
  }

  // Toplamlar
  const tw = 230, tx = L + W - tw;
  if (doc.y + spec.totals.length * 16 + 20 > bottom()) doc.addPage();
  doc.y += 10;
  for (const [k, v, strong] of spec.totals) {
    const y = doc.y;
    if (strong) { doc.moveTo(tx, y).lineTo(tx + tw, y).lineWidth(1.5).stroke(ACC); doc.y = y + 4; }
    const yy = doc.y;
    doc.font(strong ? "B" : "R").fontSize(strong ? 11 : 9.5).fillColor("#222");
    doc.text(k, tx, yy, { width: tw * 0.55 });
    doc.font("B").text(pdfText(v), tx + tw * 0.45, yy, { width: tw * 0.55, align: "right" });
    doc.y = Math.max(doc.y, yy + 14) + 2;
  }

  if (spec.notes) {
    doc.moveDown(1.2);
    if (doc.y + 40 > bottom()) doc.addPage();
    doc.moveTo(L, doc.y).lineTo(L + W, doc.y).lineWidth(0.5).stroke(LINE);
    doc.moveDown(0.5);
    if (spec.notesLabel) doc.font("R").fontSize(8).fillColor(GREY).text(spec.notesLabel.toLocaleUpperCase("tr"), L, doc.y, { width: W });
    doc.font("R").fontSize(9).fillColor("#222").text(pdfText(spec.notes), L, doc.y, { width: W });
  }
  if (spec.banks?.length) {
    doc.moveDown(1);
    if (doc.y + 20 + spec.banks.length * 12 > bottom()) doc.addPage();
    doc.font("R").fontSize(8).fillColor(GREY).text((spec.banksLabel ?? "Banka hesapları").toLocaleUpperCase("tr"), L, doc.y, { width: W });
    for (const b of spec.banks) doc.font("R").fontSize(9).fillColor("#222").text(pdfText(b), L, doc.y, { width: W });
  }
  if (spec.footer) {
    doc.moveDown(1.5);
    doc.font("R").fontSize(7.5).fillColor(GREY).text(pdfText(spec.footer), L, doc.y, { width: W, align: "center" });
  }
  doc.end();
  return done;
}

export function pdfResponse(buf: Buffer, filename: string, inline = false) {
  const name = filename.replace(/[^\w.-]+/g, "-");
  return new Response(new Uint8Array(buf), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `${inline ? "inline" : "attachment"}; filename="${name}"`,
      "cache-control": "private, no-store",
    },
  });
}
