import { db } from "@/lib/db";
import { n } from "@/lib/format";
import { requirePartner } from "@/lib/partnerPortal";
import { PageHead, Card, Table, Empty } from "@/components/ui";

/** Partner stoğu: sizin malınız hangi depoda ne kadar (kendi deponuz, firma deposu ya da teknisyen aracı) */
export default async function OrtakStok() {
  const { partner } = await requirePartner();
  const levels = await db.stockLevel.findMany({
    where: { OR: [{ owner: "PARTNER", ownerPartnerId: partner.id }, { warehouse: { partnerId: partner.id } }], NOT: { quantity: 0 } },
    include: { product: { select: { name: true, code: true, unit: { select: { name: true } } } }, warehouse: { select: { name: true, partnerId: true } } },
    orderBy: [{ product: { name: "asc" } }],
  });
  const mine = levels.filter((l) => l.owner === "PARTNER" && l.ownerPartnerId === partner.id);
  const inMyWh = levels.filter((l) => !(l.owner === "PARTNER" && l.ownerPartnerId === partner.id));
  return (
    <>
      <PageHead title="Stok" sub="Firmada ve teknisyen araçlarında duran sizin malınız. Eksi miktar, firmanın sizin malınızdan fazla kullandığını gösterir." />
      <Card title="Sizin malınız">
        {mine.length ? (
          <Table head={["Ürün", "Kod", "Depo", "Miktar"]}>
            {mine.map((l) => <tr key={l.id}><td>{l.product.name}</td><td>{l.product.code ?? ""}</td><td>{l.warehouse.name}</td><td className="r" style={n(l.quantity) < 0 ? { color: "var(--red, #dc2626)" } : undefined}>{n(l.quantity)} {l.product.unit?.name ?? ""}</td></tr>)}
          </Table>
        ) : <Empty>Kayıtlı malınız yok.</Empty>}
      </Card>
      {inMyWh.length ? (
        <Card title="Deponuzdaki firma malı">
          <Table head={["Ürün", "Kod", "Miktar"]}>
            {inMyWh.map((l) => <tr key={l.id}><td>{l.product.name}</td><td>{l.product.code ?? ""}</td><td className="r">{n(l.quantity)} {l.product.unit?.name ?? ""}</td></tr>)}
          </Table>
        </Card>
      ) : null}
    </>
  );
}
