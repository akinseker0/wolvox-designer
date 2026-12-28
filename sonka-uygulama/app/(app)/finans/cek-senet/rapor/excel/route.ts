import { NextResponse } from "next/server";
import { getUser, can } from "@/lib/auth";
import { sheetResponse } from "@/lib/csv";
import { d } from "@/lib/format";
import { chequeReport } from "@/lib/chequeReport";

const r2 = (x: number) => Math.round(x * 100) / 100;

/** Çek / senet raporu Excel'i: üç bölüm alt alta (Bölüm sütunu) */
export async function GET(req: Request) {
  const u = await getUser();
  if (!u || !can(u, "ceksenet.view", "ceksenet.manage")) return NextResponse.json({ error: "Yetki yok" }, { status: 403 });
  const r = await chequeReport(Object.fromEntries(new URL(req.url).searchParams));
  const rows = [
    ...r.status.map((x) => ["Durum", x.label, x.inCnt, r2(x.inSum), x.outCnt, r2(x.outSum), null, null]),
    ...r.vade.map((x) => ["Vade (açık evrak)", x.label, x.inCnt, r2(x.inSum), x.outCnt, r2(x.outSum), null, null]),
    ...r.cari.map((x) => ["Cari (açık evrak)", x.name, x.inCnt, r2(x.inSum), x.outCnt, r2(x.outSum), r2(x.overdue), x.next ? d(x.next) : null]),
  ];
  return sheetResponse("cek-senet-raporu.csv", ["Bölüm", "Ad", "Alınacak adet", "Alınacak tutar", "Ödenecek adet", "Ödenecek tutar", "Vadesi geçmiş", "En yakın vade"], rows, { noTotal: true }); // üç bölüm alt alta: toplanmaz
}
