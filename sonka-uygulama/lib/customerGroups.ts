// [WOLVOX] Cari grup tanımları (GRUP / GRUP_ARA / GRUP_ALT, MODUL='CARI') ve karttaki özel kodlar (CARI.OZEL_KODU1-3).
// Üç kademe: grup (level 1) › ara grup (level 2) › alt grup (level 3). Kartta en alttaki seçilir; üst kademeler kendiliğinden yazılır,
// böylece listede bir üst gruba göre süzünce altındaki bütün müşteriler gelir (Wolvox'ta GRUBU, ARA_GRUBU, ALT_GRUBU ayrı ayrı süzülür).
import type { Prisma, PrismaClient } from "@prisma/client";

type Tx = Prisma.TransactionClient | PrismaClient;
export type GroupNode = { id: string; name: string; level: number; parentId: string | null; note: string | null; sortNo: number };
export type GroupOption = { id: string; level: number; path: string; name: string };

export const GROUP_LEVEL = ["", "Grup", "Ara grup", "Alt grup"] as const;
/** Wolvox kartındaki "Özel Kodu" alanlarının karşılığı. */
export const SPECIAL_CODE_LABELS = ["Özel kod 1", "Özel kod 2", "Özel kod 3"] as const;
export const MAX_NAME = 35; // GRUP_ADI VARCHAR(35)
export const MAX_CODE = 20; // OZEL_KODU VARCHAR(20)

export async function groupNodes(db: Tx): Promise<GroupNode[]> {
  return db.customerGroup.findMany({ orderBy: [{ level: "asc" }, { sortNo: "asc" }, { name: "asc" }], select: { id: true, name: true, level: true, parentId: true, note: true, sortNo: true } });
}

/** Ağacı yol adıyla sıralı düz liste yapar: "Bayi", "Bayi › İstanbul", "Bayi › İstanbul › Anadolu". */
export function groupOptions(nodes: GroupNode[]): GroupOption[] {
  const kids = new Map<string | null, GroupNode[]>();
  for (const g of nodes) { const k = g.parentId ?? null; kids.set(k, [...(kids.get(k) ?? []), g]); }
  const out: GroupOption[] = [];
  const walk = (parent: string | null, prefix: string, depth: number) => {
    if (depth > 3) return;
    for (const g of (kids.get(parent) ?? []).sort((a, b) => a.sortNo - b.sortNo || a.name.localeCompare(b.name, "tr"))) {
      const path = prefix ? `${prefix} › ${g.name}` : g.name;
      out.push({ id: g.id, level: g.level, path, name: g.name });
      walk(g.id, path, depth + 1);
    }
  };
  walk(null, "", 1);
  return out;
}

export async function loadGroupOptions(db: Tx) { return groupOptions(await groupNodes(db)); }

/** Seçilen tanımdan kartın üç alanını üretir. Boş seçim üçünü de boşaltır. Geçersiz kimlikte null döner. */
export async function resolveGroup(db: Tx, id: string | null | undefined): Promise<{ groupId: string | null; midGroupId: string | null; subGroupId: string | null } | null> {
  if (!id) return { groupId: null, midGroupId: null, subGroupId: null };
  const chain: GroupNode[] = [];
  let cur: string | null = id;
  while (cur && chain.length < 3) {
    const g: GroupNode | null = await db.customerGroup.findUnique({ where: { id: cur }, select: { id: true, name: true, level: true, parentId: true, note: true, sortNo: true } });
    if (!g) return null;
    chain.unshift(g);
    cur = g.parentId;
  }
  if (cur) return null;
  const at = (lv: number) => chain.find((g) => g.level === lv)?.id ?? null;
  return { groupId: at(1), midGroupId: at(2), subGroupId: at(3) };
}

/** Kartta gösterilecek en alt seçim (formun varsayılanı). */
export const deepestGroupId = (c: { groupId?: string | null; midGroupId?: string | null; subGroupId?: string | null }) => c.subGroupId ?? c.midGroupId ?? c.groupId ?? "";

/** Müşterinin grup yolunu adla yazar ("Bayi › İstanbul"). */
export function groupPathOf(c: { groupId?: string | null; midGroupId?: string | null; subGroupId?: string | null }, opts: GroupOption[]): string {
  const id = deepestGroupId(c);
  return (id && opts.find((o) => o.id === id)?.path) || "";
}

/** Bir tanıma göre süzme: tanım hangi kademede olursa olsun eşleşir; üst grup seçilince altındaki bütün müşteriler gelir. */
export const groupWhere = (id: string): Prisma.CustomerWhereInput => ({ OR: [{ groupId: id }, { midGroupId: id }, { subGroupId: id }] });

/** Özel kod: boşlukları sadeleştirir, büyük harfe çevirmez (Wolvox serbest metin), 20 karakterle sınırlar. */
export const cleanCode = (v: string | null | undefined) => {
  const s = (v ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_CODE);
  return s || null;
};

/** Kayıtlı özel kod değerleri (formda öneri listesi için). */
export async function specialCodeValues(db: Tx): Promise<[string[], string[], string[]]> {
  const pick = async (k: "specialCode1" | "specialCode2" | "specialCode3") =>
    (await db.customer.findMany({ where: { deletedAt: null, [k]: { not: null } }, distinct: [k], select: { [k]: true }, orderBy: { [k]: "asc" }, take: 300 }))
      .map((r) => (r as unknown as Record<string, string | null>)[k]).filter((x): x is string => !!x);
  return Promise.all([pick("specialCode1"), pick("specialCode2"), pick("specialCode3")]);
}
