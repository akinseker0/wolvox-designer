import { NextResponse } from "next/server";
import { getUser, can } from "@/lib/auth";
import { sheetResponse } from "@/lib/csv";
import { workload } from "@/lib/workload";
import { workloadRange } from "../range";

export async function GET(req: Request) {
  const u = await getUser();
  if (!u || !can(u, "workorders.viewAll") || !can(u, "workorders.export")) return NextResponse.json({ error: "Yetki yok" }, { status: 403 });
  const sp = Object.fromEntries(new URL(req.url).searchParams);
  const r = workloadRange(sp.bas, sp.bit);
  const { rows, merkez } = await workload(r.from, r.to);
  return sheetResponse("is-yuku.csv", ["Personel", "Bugün planlı", "Bugün biten", "Bu hafta planlı", "Açık servis", "Geciken", `Biten (${r.bas} / ${r.bit})`, "Günlük ortalama"],
    [...rows, merkez].map((x) => [x.name + (x.isActive ? "" : " (ayrıldı)"), x.bugun, x.bugunBiten, x.hafta, x.acik, x.geciken, x.biten, Math.round((x.biten / r.days) * 10) / 10]));
}
