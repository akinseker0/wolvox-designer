import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { isoDate, n } from "@/lib/format";
import { validMonth } from "@/lib/finance";
import { sheetResponse } from "@/lib/csv";
import { fullName, MOVE_TYPES } from "@/lib/hr";

/** [MÜŞTERİ 13c.1] Personel ödeme geçmişi Excel (dönem, personel ve tür süzgeciyle) */
export async function GET(req: Request) {
  await requirePerm("hr.salary");
  const sp = new URL(req.url).searchParams;
  const month = validMonth(sp.get("ay"));
  const tur = sp.get("tur") && MOVE_TYPES[sp.get("tur")!] ? sp.get("tur")! : null;
  const p = sp.get("p");
  const moves = await db.employeeMovement.findMany({ where: { period: month, ...(tur ? { type: tur } : {}), ...(p ? { employeeId: p } : {}) }, include: { employee: { select: { firstName: true, lastName: true, code: true } } }, orderBy: [{ date: "asc" }] });
  return sheetResponse(`personel-hareketleri-${month}`, ["Tarih", "Dönem", "Personel", "Sicil", "Tür", "Tutar", "Saat", "Açıklama"],
    moves.map((m) => [isoDate(m.date), m.period, fullName(m.employee), m.employee.code, MOVE_TYPES[m.type]?.label ?? m.type, n(m.amount), m.hours ? n(m.hours) : null, m.note]), { noTotal: true }); // hak, ödeme, avans ve SGK tek sütunda: toplanmaz
}
