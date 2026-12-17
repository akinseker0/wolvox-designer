import { NextResponse } from "next/server";
import { getUser, can } from "@/lib/auth";
import { renderPdf, pdfResponse, money } from "@/lib/pdf";
import { companyBlock } from "@/lib/pdfDocs";
import { priceListRows } from "@/lib/priceListExport";

// [MÜŞTERİ REVİZE 2026-12-17] Fiyat listesini PDF olarak dışa aktar
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await getUser();
  if (!u || !can(u, "pricelists.manage", "catalog.manage")) return NextResponse.json({ error: "Yetki yok" }, { status: 403 });
  const d = await priceListRows((await params).id);
  if (!d) return NextResponse.json({ error: "Liste bulunamadı" }, { status: 404 });
  const { l } = d;
  const day = (x: Date | null) => (x ? x.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }) : "…");
  const buf = await renderPdf({
    title: l.supplierId ? "TEDARİKÇİ FİYAT LİSTESİ" : "FİYAT LİSTESİ",
    banner: l.isActive ? null : "GEÇERSİZ",
    company: await companyBlock(),
    meta: [["Liste", l.name], ["Tarih", day(new Date())], ["Geçerlilik", `${day(l.startsAt)} – ${day(l.endsAt)}`], ["Fiyatlar", `${d.cur}, KDV ${l.pricesIncludeVat ? "dahil" : "hariç"}`]],
    toLabel: l.supplierId ? "Tedarikçi" : "Kimler için",
    to: { name: d.party ?? (l.isGeneral ? "Genel liste" : "Listeye bağlı müşteriler"), lines: [] },
    cols: [{ h: "#", w: 5 }, { h: "Kod", w: 14 }, { h: "Ürün", w: 41 }, { h: "KDV", w: 7, align: "right" }, { h: "Liste fiyatı", w: 14, align: "right" }, { h: "İsk.", w: 6, align: "right" }, { h: "Net fiyat", w: 14, align: "right" }],
    rows: d.rows.map((r, i) => ({ cells: [String(i + 1), r.code, r.name, `%${r.vat}`, money(r.price, l.currency), r.disc ? `%${r.disc.toLocaleString("tr-TR")}` : "", money(r.net, l.currency)] })),
    totals: [["Ürün sayısı", String(d.rows.length)]],
    notesLabel: "Not",
    notes: l.note,
  });
  return pdfResponse(buf, `fiyat-listesi-${l.name}.pdf`, true);
}
