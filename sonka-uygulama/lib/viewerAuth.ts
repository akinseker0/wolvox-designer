import "server-only";
import { redirect } from "next/navigation";
import { requireSuper, type CurrentUser } from "./auth";

/** Veri görüntüleyici ve sorgu ekranı: yalnız süper yönetici, başka bir kullanıcının yerine girilmişken kapalı. */
export async function requireViewer(): Promise<CurrentUser> {
  const u = await requireSuper();
  if (u.impersonatorId) redirect("/yetkisiz");
  return u;
}
