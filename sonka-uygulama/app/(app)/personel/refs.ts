import "server-only";
import { db } from "@/lib/db";

export async function employeeFormRefs(keepUserId?: string | null) {
  const [users, branches] = await Promise.all([
    db.user.findMany({ where: { OR: [{ isActive: true, employee: null }, ...(keepUserId ? [{ id: keepUserId }] : [])] }, select: { id: true, name: true, email: true }, orderBy: { name: "asc" } }),
    db.branch.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  return { users, branches };
}
