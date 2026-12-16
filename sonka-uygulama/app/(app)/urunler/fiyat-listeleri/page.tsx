import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Empty } from "@/components/ui";
import { PriceListForm } from "./list-form";
import { FEATURES } from "@/lib/features";

export default async function FiyatListeleri({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  await requirePerm("pricelists.manage", "catalog.manage");
  const lists = await db.priceList.findMany({ orderBy: [{ isActive: "desc" }, { name: "asc" }], include: { _count: { select: { lines: true } } } });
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
      <Card>
        <p className="small muted">Öncelik: müşteriye özel liste → müşteri kartına bağlı liste → müşterinin grubunun listesi → genel liste → ürün kartındaki fiyat. Müşteri kartındaki iskonto bunun üstüne eklenir.</p>
        {!lists.length ? <Empty>Henüz fiyat listesi yok.</Empty> : (
          <Table head={["Liste", "Kimler için", "Para birimi", "Geçerlilik", "Ürün", "Durum"]}>
            {lists.map((l) => (
              <tr key={l.id}>
                <td><Link href={`/urunler/fiyat-listeleri/${l.id}`}>{l.name}</Link></td>
                <td>{l.customerId ? `Müşteri: ${cName.get(l.customerId) ?? "—"}` : FEATURES.partner && l.partnerId ? `Grup: ${pName.get(l.partnerId) ?? "—"}` : l.isGeneral ? "Herkes" : `Bağlı müşteriler (${bCount.get(l.id) ?? 0})`}</td>
                <td>{l.currency === "TRY" ? "TL" : l.currency} · KDV {l.pricesIncludeVat ? "dahil" : "hariç"}</td>
                <td>{l.startsAt ? l.startsAt.toLocaleDateString("tr-TR") : "…"} – {l.endsAt ? l.endsAt.toLocaleDateString("tr-TR") : "…"}</td>
                <td className="r">{l._count.lines}</td>
                <td>{l.isActive ? <span className="badge b-ok">Kullanımda</span> : <span className="badge">Kapalı</span>}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      <Card title="Yeni liste"><PriceListForm customerId={sp.customerId} /></Card>
    </>
  );
}
