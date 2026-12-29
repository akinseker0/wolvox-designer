import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, isoDate } from "@/lib/format";
import { stockRefs, WarehouseOptions } from "@/lib/stockView";
import { PageHead, Card, Table, Empty, SubTabs } from "@/components/ui";
import { sideTabs } from "@/lib/menu-tabs";
import { Submit } from "@/components/client";
import { createCount } from "@/app/actions/stock";
import { KeepForm } from "@/components/keep-form";

/** Sayım fişleri (Wolvox STOK_SAYIM): depo seçilir, ürünler listelenir, sayılan yazılır, uygulanınca fark harekete geçer. */
export default async function Sayim() {
  const u = await requirePerm("stock.manage");
  const [refs, rows, cats] = await Promise.all([
    stockRefs(),
    db.stockCount.findMany({ orderBy: { createdAt: "desc" }, take: 200, include: { warehouse: { select: { name: true } }, _count: { select: { lines: true } }, lines: { select: { countedQty: true, systemQty: true, unitCost: true } } } }),
    db.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  return (
    <>
      <PageHead title="Stok sayımı" sub="Sayım fişi açın, sayılan miktarları yazın (Excel'den de doldurabilirsiniz), sonra uygulayın. Fark sayım düzeltmesi hareketi olur, fark raporu fişte kalır." />
      <SubTabs items={await sideTabs("stock", "/stok")} active="/stok/sayim" />
      <Card title="Yeni sayım fişi">
        <KeepForm action={createCount} className="inline">
          <label className="f">Depo<select name="warehouseId" required><WarehouseOptions refs={refs} /></select></label>
          <label className="f">Sayım tarihi<input type="date" name="date" defaultValue={isoDate(new Date())} /></label>
          <label className="f">Grup (isteğe bağlı)<select name="categoryId" defaultValue=""><option value="">Depodaki tüm ürünler</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label className="f">Sayan<input name="countedBy" maxLength={80} /></label>
          <label className="f">Not<input name="note" maxLength={200} /></label>
          <Submit className="primary">Sayım fişi aç</Submit>
        </KeepForm>
      </Card>
      <Card>
        {rows.length === 0 ? <Empty>Henüz sayım fişi yok. Depodaki gerçek miktarı saymak için yukarıdaki formdan bir sayım fişi açın.</Empty> : (
          <Table head={["Fiş no", "Tarih", "Depo", "Sayan", "Satır", "Sayılan", "Farklı", "Durum"]}>
            {rows.map((c) => {
              const counted = c.lines.filter((l) => l.countedQty != null);
              const diff = counted.filter((l) => Number(l.countedQty) !== Number(l.systemQty)).length;
              return (
                <tr key={c.id}>
                  <td><Link href={`/stok/sayim/${c.id}`}>{c.no ?? "—"}</Link></td><td>{d(c.date)}</td><td>{c.warehouse.name}</td><td>{c.countedBy ?? "—"}</td>
                  <td className="r">{c._count.lines}</td><td className="r">{counted.length}</td><td className="r">{diff}</td>
                  <td>{c.status === "APPLIED" ? `Uygulandı ${c.appliedAt ? d(c.appliedAt) : ""}` : "Taslak"}</td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
    </>
  );
}
