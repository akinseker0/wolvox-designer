// Adres formundaki mahalle listesi (oturum gerekir).
import { getUser } from "@/lib/auth";
import { mahalleler } from "@/lib/adres";

export const runtime = "nodejs";

export async function GET(req: Request) {
  if (!(await getUser())) return Response.json({ error: "Oturum yok" }, { status: 401 });
  const sp = new URL(req.url).searchParams;
  return Response.json({ mahalleler: mahalleler(sp.get("il") ?? "", sp.get("ilce") ?? "") }, { headers: { "Cache-Control": "private, max-age=86400" } });
}
