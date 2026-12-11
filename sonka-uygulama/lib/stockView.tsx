import "server-only";
import { db } from "./db";
import { getSetting } from "./settings";

export const WH_TYPE: Record<string, string> = { MERKEZ: "Merkez", SUBE: "Şube", ARAC: "Teknisyen", PARTNER: "Partner" };
export const MOVE_KIND: Record<string, string> = { IN: "Giriş", OUT: "Çıkış", TRANSFER: "Transfer", ADJUST: "Sayım düzeltme", LOAN: "Ödünç" };

export async function stockRefs() {
  const [company, warehouses, partners] = await Promise.all([
    getSetting<string>("companyName", "Firma"),
    db.warehouse.findMany({ where: { isActive: true }, orderBy: [{ type: "asc" }, { name: "asc" }], include: { vanOwner: { select: { name: true } }, partner: { select: { name: true } } } }),
    db.partner.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const ownerName = (owner: string, partnerId: string | null) => (owner === "FIRMA" ? `${company} malı` : `${partners.find((p) => p.id === partnerId)?.name ?? "Partner"} malı`);
  return { company, warehouses, partners, ownerName };
}

export type StockRefs = Awaited<ReturnType<typeof stockRefs>>;

export function WarehouseOptions({ refs }: { refs: StockRefs }) {
  return <>{refs.warehouses.map((w) => <option key={w.id} value={w.id}>{w.name} ({WH_TYPE[w.type]})</option>)}</>;
}

export function OwnerOptions({ refs }: { refs: StockRefs }) {
  return (
    <>
      <option value="FIRMA">Kendi stoğumuz</option>
      {refs.partners.map((p) => <option key={p.id} value={`partner:${p.id}`}>{p.name} malı</option>)}
    </>
  );
}
