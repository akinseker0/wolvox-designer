import "server-only";
import { db } from "@/lib/db";

export async function employeeFormRefs(keepUserId?: string | null) {
  const [departments, users, branches] = await Promise.all([
    db.department.findMany({ where: { active: true }, select: { id: true, name: true }, orderBy: [{ sort: "asc" }, { name: "asc" }] }),
    db.user.findMany({ where: { OR: [{ isActive: true, employee: null }, ...(keepUserId ? [{ id: keepUserId }] : [])] }, select: { id: true, name: true, email: true }, orderBy: { name: "asc" } }),
    db.branch.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  return { departments, users, branches };
}
