// Ctrl K penceresinin anlık sonuçları (oturum gerekir; middleware oturumsuzu 401 ile döndürür).
import { getUser } from "@/lib/auth";
import { searchAll } from "@/lib/search";
import { showPhone, d } from "@/lib/format";
import { WO_STATUS } from "@/components/ui";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const u = await getUser();
  if (!u) return Response.json({ error: "Oturum yok" }, { status: 401 });
  const q = new URL(req.url).searchParams.get("q") ?? "";
  const r = await searchAll(u, q.slice(0, 80), 6);
  return Response.json({
    customers: r.customers.map((c) => ({ href: `/musteriler/${c.id}`, label: c.name, sub: [c.customerNo ? `No ${c.customerNo}` : "", showPhone(c.phone), c.addresses[0]?.district ?? ""].filter(Boolean).join(" · ") })),
    workOrders: r.workOrders.map((w) => ({ href: `/is-emirleri/${w.id}`, label: `#${w.orderNo} ${w.customer.name}`, sub: `${w.service.name} · ${d(w.createdAt)} · ${WO_STATUS[w.status] ?? w.status}` })),
    pages: r.pages.slice(0, 8).map((p) => ({ href: p.href, label: p.label, sub: "" })),
  });
}
