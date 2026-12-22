import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, n, qty, tl, parseDate } from "@/lib/format";
import { PageHead, Card, Table, Empty, Stat, Badge } from "@/components/ui";
import { UretimNav } from "./nav";

type SP = { q?: string; bas?: string; bit?: string; durum?: string };

/** [WOLVOX] Basit üretim listesi (TF_BasitUretimF): üretim tarihi, mamul, üretim / fire / net miktar, toplam ve birim maliyet. */
export default async function Uretimler({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePerm("stock.manage");
  const sp = await searchParams;
  const term = sp.q?.trim();
  const from = parseDate(sp.bas), to = parseDate(sp.bit);
  const where: Prisma.ProductionWhereInput = {
    ...(sp.durum === "iptal" ? { cancelledAt: { not: null } } : sp.durum === "hepsi" ? {} : { cancelledAt: null }),
    ...(from || to ? { date: { ...(from ? { gte: from } : {}), ...(to ? { lt: new Date(+to + 86400_000) } : {}) } } : {}),
    ...(term ? { OR: [{ docNo: { contains: term, mode: "insensitive" } }, { product: { name: { contains: term, mode: "insensitive" } } }, { recipe: { code: { contains: term, mode: "insensitive" } } }] } : {}),
  };
  const rows = await db.production.findMany({ where, orderBy: [{ date: "desc" }, { createdAt: "desc" }], take: 500, include: { product: { select: { name: true, code: true } }, recipe: { select: { id: true, code: true } }, warehouse: { select: { name: true } } } });
  const live = rows.filter((r) => !r.cancelledAt);
  const recipes = await db.recipe.count({ where: { active: true } });
  return (
    <>
      <PageHead title="Üretim" sub="Reçeteyle üretim: malzemeler depodan çıkar, üretilen mamul maliyetiyle depoya girer.">
        <Link className="btn primary" href="/stok/uretim/yeni">Üretim yap</Link>
      </PageHead>
      <UretimNav active="/stok/uretim" />
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <Stat color="blue" label="Listede üretim fişi" value={String(live.length)} />
        <Stat color="green" label="Listede üretim maliyeti" value={tl(live.reduce((s, r) => s + n(r.totalCost), 0))} />
        <Stat color="purple" label="Kullanımdaki reçete" value={String(recipes)} href="/stok/uretim/receteler" />
      </div>
      <Card>
        <form className="inline" action="/stok/uretim" style={{ marginBottom: 8 }}>
          <select name="durum" defaultValue={sp.durum ?? ""}><option value="">Geçerli fişler</option><option value="iptal">İptal edilenler</option><option value="hepsi">Hepsi</option></select>
          <label className="small">Başlangıç <input type="date" name="bas" defaultValue={sp.bas ?? ""} /></label>
          <label className="small">Bitiş <input type="date" name="bit" defaultValue={sp.bit ?? ""} /></label>
          <input name="q" defaultValue={term} placeholder="Fiş no, mamul, üretim kodu" />
          <button>Listele</button>
          {sp.q || sp.bas || sp.bit || sp.durum ? <Link href="/stok/uretim">Temizle</Link> : null}
        </form>
        {!rows.length ? <Empty add={!sp.q && !sp.bas && !sp.bit && !sp.durum ? { href: "/stok/uretim/yeni", label: "İlk üretimi yap" } : null}>Henüz üretim fişi yok. Önce bir reçete açın, sonra Üretim yap ile üretin.</Empty> : (
          <Table head={["Tarih", "Fiş no", "Mamul", "Reçete", "Depo", "Üretim", "Fire", "Net", "Toplam maliyet", "Birim maliyet", ""]}>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{d(r.date)}</td>
                <td><Link href={`/stok/uretim/${r.id}`}>{r.docNo}</Link></td>
                <td>{r.product.name}{r.product.code ? <span className="small muted"> · {r.product.code}</span> : null}</td>
                <td><Link href={`/stok/uretim/recete/${r.recipe.id}`}>{r.recipe.code}</Link></td>
                <td>{r.warehouse.name}</td>
                <td className="r">{qty(r.quantity)}</td>
                <td className="r">{n(r.scrapQty) ? qty(r.scrapQty) : "—"}</td>
                <td className="r">{qty(r.netQty)}</td>
                <td className="r">{tl(r.totalCost)}</td>
                <td className="r">{tl(r.unitCost)}</td>
                <td>{r.cancelledAt ? <Badge kind="bad">İptal</Badge> : null}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
