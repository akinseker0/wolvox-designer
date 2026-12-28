import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Empty } from "@/components/ui";
import { PriceListForm } from "./list-form";
import { FEATURES } from "@/lib/features";

export default async function FiyatListeleri({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  await requirePerm("pricelists.manage", "catalog.manage");
  const buy = sp.tur === "tedarikci";
  if (buy) return <SupplierLists supplierId={sp.supplierId} />;
  const lists = await db.priceList.findMany({ where: { supplierId: null }, orderBy: [{ isActive: "desc" }, { name: "asc" }], include: { _count: { select: { lines: true } } } });
  const [custs, partners, bound] = await Promise.all([
    db.customer.findMany({ where: { id: { in: lists.map((l) => l.customerId).filter((x): x is string => !!x) } }, select: { id: true, name: true } }),
    FEATURES.partner ? db.partner.findMany({ select: { id: true, name: true } }) : Promise.resolve([]),
    db.customer.groupBy({ by: ["priceListId"], where: { priceListId: { not: null }, deletedAt: null }, _count: true }),
  ]);
  const cName = new Map(custs.map((c) => [c.id, c.name]));
  const pName = new Map(partners.map((p) => [p.id, p.name]));
  const bCount = new Map(bound.map((b) => [b.priceListId, b._count]));
  return (
    <>
      <PageHead title="Fiyat listeleri" sub="Müşteriye, müşteri grubuna ya da herkese özel fiyat ve iskonto. Teklif, sipariş ve faturada ürün seçince fiyat buradan gelir." />
      <ListTabs buy={false} />
      <Card>
        <p className="small muted">Öncelik: müşteriye özel liste → müşteri kartına bağlı liste → müşterinin grubunun listesi → genel liste → ürün kartındaki fiyat. Müşteri kartındaki iskonto bunun üstüne eklenir.</p>
        {!lists.length ? <Empty>Henüz fiyat listesi yok.</Empty> : (
          <Table head={["Liste", "Kimler için", "Para birimi", "Geçerlilik", "Ürün", "Durum"]}>
            {lists.map((l) => (
              <tr key={l.id}>
                <td><Link href={`/urunler/fiyat-listeleri/${l.id}`}>{l.name}</Link></td>
                <td>{l.customerId ? `Müşteri: ${cName.get(l.customerId) ?? "—"}` : FEATURES.partner && l.partnerId ? `Grup: ${pName.get(l.partnerId) ?? "—"}` : l.isGeneral ? "Herkes" : `Bağlı müşteriler (${bCount.get(l.id) ?? 0})`}</td>
                <td>{l.currency === "TRY" ? "TL" : l.currency} · KDV {l.pricesIncludeVat ? "dahil" : "hariç"}</td>
                <td>{l.startsAt ? l.startsAt.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }) : "…"} – {l.endsAt ? l.endsAt.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }) : "…"}</td>
                <td className="r">{l._count.lines}</td>
                <td>{listeDurumu(l, "Kullanımda", "Kapalı")}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      <Card title="Yeni liste"><PriceListForm customerId={sp.customerId} /></Card>
    </>
  );
}

function ListTabs({ buy }: { buy: boolean }) {
  return (
    <div className="tabs">
      <Link href="/urunler/fiyat-listeleri" className={buy ? "" : "on"}>Satış fiyat listeleri</Link>
      <Link href="/urunler/fiyat-listeleri?tur=tedarikci" className={buy ? "on" : ""}>Tedarikçi fiyat listeleri</Link>
    </div>
  );
}

/** [MÜŞTERİ REVİZE 2026-12-17] Tedarikçilerin alış fiyat listeleri: ürün fiyatları ve/veya tedarikçinin gönderdiği PDF. */
async function SupplierLists({ supplierId }: { supplierId?: string }) {
  const lists = await db.priceList.findMany({ where: { supplierId: supplierId ? supplierId : { not: null } }, orderBy: [{ isActive: "desc" }, { name: "asc" }], include: { _count: { select: { lines: true } } } });
  const [sups, files] = await Promise.all([
    db.customer.findMany({ where: { id: { in: lists.map((l) => l.supplierId!) } }, select: { id: true, name: true } }),
    db.attachment.groupBy({ by: ["entityId"], where: { entityType: "PriceList", entityId: { in: lists.map((l) => l.id) } }, _count: true }),
  ]);
  const sName = new Map(sups.map((c) => [c.id, c.name]));
  const fCount = new Map(files.map((f) => [f.entityId, f._count]));
  return (
    <>
      <PageHead title="Fiyat listeleri" sub="Tedarikçilerin alış fiyat listeleri. Ürün fiyatları tek tek ya da toplu girilir; tedarikçinin gönderdiği PDF liste de eklenebilir. Liste Excel ya da PDF olarak dışa aktarılır." />
      <ListTabs buy />
      <Card>
        <p className="small muted">Tedarikçi listeleri satış fiyatlarını değiştirmez; alışta karşılaştırma ve arşiv içindir.</p>
        {!lists.length ? <Empty>Henüz tedarikçi fiyat listesi yok.</Empty> : (
          <Table head={["Liste", "Tedarikçi", "Para birimi", "Geçerlilik", "Ürün", "Dosya", "Durum"]}>
            {lists.map((l) => (
              <tr key={l.id}>
                <td><Link href={`/urunler/fiyat-listeleri/${l.id}`}>{l.name}</Link></td>
                <td>{sName.get(l.supplierId!) ?? "—"}</td>
                <td>{l.currency === "TRY" ? "TL" : l.currency} · KDV {l.pricesIncludeVat ? "dahil" : "hariç"}</td>
                <td>{l.startsAt ? l.startsAt.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }) : "…"} – {l.endsAt ? l.endsAt.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }) : "…"}</td>
                <td className="r">{l._count.lines}</td>
                <td className="r">{fCount.get(l.id) ?? 0}</td>
                <td>{listeDurumu(l, "Geçerli", "Eski")}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      <Card title="Yeni tedarikçi listesi"><PriceListForm supplier customerId={supplierId} /></Card>
    </>
  );
}

/** [MÜŞTERİ 2026-12-18] Durum tarihe de bakar: fiyatlarda yalnız açık ve tarihi içinde olan liste kullanılır (lib/pricing). */
function listeDurumu(l: { isActive: boolean; startsAt: Date | null; endsAt: Date | null }, acik: string, kapali: string) {
  const now = new Date();
  if (!l.isActive) return <span className="badge">{kapali}</span>;
  if (l.endsAt && l.endsAt < now) return <span className="badge b-bad">Süresi doldu</span>;
  if (l.startsAt && l.startsAt > now) return <span className="badge b-warn">Henüz başlamadı</span>;
  return <span className="badge b-ok">{acik}</span>;
}
