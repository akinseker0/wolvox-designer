import "server-only";
import { requireUser, can } from "./auth";
import { getSetting } from "./settings";
import { applyMenuLayout, menuFor, tabsFor, type MenuOverride } from "./menu";

/** [İNCELEME 29, 2026-12-29] Üst sekmeler sol menüyü tekrarlamasın: bir menünün yalnız sol menüde görünmeyen alt sayfaları
 *  (ör. Depolar, Toplu giriş, Seri / lot, Kategoriler) sekme olur. Kullanıcının gördüğü menüye bakılır (yetki ve Menü düzeni),
 *  böylece menüden gizlenen bir sayfa da sekmede kalır, hiçbir sayfa erişilmez olmaz.
 *  prefix: yalnız bu adresle başlayan sekmeler (ör. Stok sayfalarında "/stok", ürün kartı sayfalarında "/urunler"). */
export async function sideTabs(key: string, prefix?: string, skip: string[] = []): Promise<[string, string][]> {
  const u = await requireUser();
  const allowed = (p: string[]) => can(u, ...p);
  const layout = await getSetting<MenuOverride[] | null>("menu.layout", null);
  const menu = applyMenuLayout(menuFor(allowed, layout), layout);
  const inMenu = new Set(menu.flatMap((m) => [m.href, ...(m.children ?? []).map((c) => c.href)]));
  return tabsFor(key, allowed).filter(([h]) => !inMenu.has(h) && !skip.includes(h) && (!prefix || h === prefix || h.startsWith(prefix + "/")));
}
