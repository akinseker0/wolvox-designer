import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { cashStatement } from "@/lib/cash-export";

export const runtime = "nodejs";

/** Banka hesap ekstresi Excel / PDF */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requirePerm("finance.allCash");
  const bank = await db.bankAccount.findUnique({ where: { id: (await params).id } });
  if (!bank) return new Response("Hesap bulunamadı", { status: 404 });
  return cashStatement(req, { bankAccountId: bank.id }, bank.name, bank.currency, "banka-ekstre");
}
