import { NextResponse } from "next/server";
import { getUser, can } from "@/lib/auth";
import { sheetResponse } from "@/lib/csv";
import { d, showPhone } from "@/lib/format";
import { readDevRep, warrantyRows, filterRows } from "@/lib/deviceReport";

export async function GET(req: Request) {
  const u = await getUser();
  if (!can(u, "customers.export")) return NextResponse.json({ error: "Yetki yok" }, { status: 403 });
  const f = readDevRep(Object.fromEntries(new URL(req.url).searchParams));
  if (f.tur === "garanti") {
    const rows = await warrantyRows(f);
    return sheetResponse("garanti-bitisi.csv", ["Garanti bitişi", "Müşteri", "Telefon", "Cihaz", "Marka", "Model", "Seri no", "Kurulum"],
      rows.map((x) => [d(x.warrantyEnd), x.customer.name, showPhone(x.customer.phone), x.label, x.brand, x.model, x.serialNo, d(x.installedAt)]));
  }
  const rows = await filterRows(f);
  return sheetResponse("filtre-degisimi.csv", ["Değişim tarihi", "Müşteri", "Telefon", "Cihaz", "Seri no", "Parça", "Periyot (ay)", "Son değişim"],
    rows.map((x) => [d(x.nextDueAt), x.device.customer.name, showPhone(x.device.customer.phone), x.device.label, x.device.serialNo, x.name, x.periodMonths, d(x.lastChangedAt)]));
}
