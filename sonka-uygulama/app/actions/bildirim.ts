"use server";
// [MÜŞTERİ REVİZE 2026-12-18] Bildirim zili açılınca o an listede olanlar okundu sayılır (anahtarlar sunucuda yeniden hesaplanır).
import { getUser } from "@/lib/auth";
import { bildirimler, okunduSay } from "@/lib/bildirim";

export async function bildirimleriOkunduSay(): Promise<boolean> {
  const me = await getUser();
  if (!me || me.impersonatorId) return false;
  const items = await bildirimler(me);
  await okunduSay(me.id, items.map((i) => i.key));
  return true;
}
