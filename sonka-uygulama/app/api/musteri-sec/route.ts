// Müşteri seçme kutusunun anlık sonuçları (yeni iş emri, satış, teklif, proje... formlarında yazdıkça çıkar).
// Müşteri seçme adımı olan bir sayfayı açabilen herkes kullanabilir; yalnız ad, no, telefon ve ilçe döner.
import { getUser, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { normPhone, showPhone } from "@/lib/format";

export const dynamic = "force-dynamic";

const PERMS = [
  "customers.view", "workorders.create", "sales.pos", "rentals.manage", "tasks.own", "tasks.all", "ceksenet.manage",
  "stock.viewAll", "stock.manage", "purchase.manage", "projects.manage", "quotes.manage", "waybills.manage", "sms.send",
  "maintenance.manage", "orders.manage", "invoice.draft", "invoice.issue",
];

export async function GET(req: Request) {
  const u = await getUser();
  if (!u) return Response.json({ error: "Oturum yok" }, { status: 401 });
  if (!PERMS.some((p) => can(u, p))) return Response.json({ error: "Yetki yok" }, { status: 403 });
  const term = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 80);
  if (term.length < 2) return Response.json({ customers: [] });
  const digits = term.replace(/\D/g, "").replace(/^0/, "");
  const found = await db.customer.findMany({
    where: {
      deletedAt: null,
      OR: [
        { name: { contains: term, mode: "insensitive" } },
        ...(normPhone(term) && digits.length >= 3 ? [{ phone: { contains: digits } }] : []),
        ...(/^\d+$/.test(term) ? [{ customerNo: Number(term) }] : []),
      ],
    },
    take: 8, orderBy: { name: "asc" }, include: { addresses: { where: { isPrimary: true }, take: 1 } },
  });
  return Response.json({
    customers: found.map((c) => ({ id: c.id, label: c.name, sub: [c.customerNo ? `No ${c.customerNo}` : "", showPhone(c.phone), c.addresses[0]?.district ?? ""].filter(Boolean).join(" · ") })),
  });
}
