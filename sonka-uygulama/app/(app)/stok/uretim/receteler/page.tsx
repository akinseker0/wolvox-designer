import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { n, qty, tl } from "@/lib/format";
import { PageHead, Card, Table, Empty, Badge } from "@/components/ui";
import { Submit } from "@/components/client";
import { UrunBulSelect } from "@/components/finder";
import { saveRecipe } from "@/app/actions/production";
import { UretimNav } from "../nav";
import { NewRecipeButton } from "./new-button";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

/** [WOLVOX] Reçete listesi (TF_BasitUretimRctF) ve yeni reçete. Her mamulün tek reçetesi olur. */
export default async function Receteler({ searchParams }: { searchParams: Promise<{ q?: string; tum?: string }> }) {
  await requirePerm("stock.manage");
  const sp = await searchParams;
  const term = sp.q?.trim();
  const rows = await db.recipe.findMany({
    where: { ...(sp.tum ? {} : { active: true }), ...(term ? { OR: [{ code: { contains: term } }, { name: { contains: term } }, { product: { name: { contains: term } } }] } : {}) },
    orderBy: { code: "asc" },
    include: { product: { select: { name: true, code: true, unit: { select: { name: true } } } }, warehouse: { select: { name: true } }, _count: { select: { lines: true, productions: true } } },
  });
  const [products, warehouses] = await Promise.all([
    db.product.findMany({ where: { deletedAt: null, recipe: null }, orderBy: { name: "asc" }, select: { id: true, name: true, code: true }, take: 3000 }),
    db.warehouse.findMany({ where: { isActive: true, type: { in: ["MERKEZ", "SUBE"] } }, orderBy: [{ type: "asc" }, { name: "asc" }], select: { id: true, name: true } }),
  ]);
  return (
    <>
      <PageHead title="Reçeteler" sub="Bir mamulü üretmek için gereken malzeme, hizmet (işçilik) ve diğer maliyetler."><NewRecipeButton available={products.length > 0} /></PageHead>
      <UretimNav active="/stok/uretim/receteler" />
      {/* [2026-12-29 ekran incelemesi 12] liste tam genişlikte (Depo, Üretim sütunları kesilmez), yeni reçete formu altında */}
      <div>
        <Card title="Reçeteler">
          <form className="inline" action="/stok/uretim/receteler" style={{ marginBottom: 8 }}>
            <input name="q" defaultValue={term} placeholder="Üretim kodu, adı, mamul" />
            <label className="small"><input type="checkbox" name="tum" value="1" defaultChecked={!!sp.tum} /> Kullanımda olmayanlar da</label>
            <button>Filtrele</button>
          </form>
          {!rows.length ? <Empty>Henüz reçete yok. Üstteki &quot;Yeni reçete&quot; düğmesiyle ilk reçeteyi oluşturun.</Empty> : (
            <Table head={["Üretim kodu", "Mamul", "Reçete miktarı", "Satır", "Diğer maliyet", "Depo", "Üretim", ""]}>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><Link href={`/stok/uretim/recete/${r.id}`}>{r.code}</Link>{r.name !== r.product.name ? <div className="small muted">{r.name}</div> : null}</td>
                  <td>{r.product.name}</td>
                  <td className="r">{qty(r.baseQty)} {r.product.unit?.name ?? ""}</td>
                  <td className="r">{r._count.lines}</td>
                  <td className="r">{n(r.otherCosts) ? tl(r.otherCosts) : "—"}</td>
                  <td>{r.warehouse?.name ?? "—"}</td>
                  <td className="r">{r._count.productions}</td>
                  <td>{r.active ? <Link className="btn sm" href={`/stok/uretim/yeni?recete=${r.id}`}>Üret</Link> : <Badge kind="warn">Kullanımda değil</Badge>}</td>
                </tr>
              ))}
            </Table>
          )}
        </Card>
        <Card title="Yeni reçete" id="yeni-recete">
          <KeepForm action={saveRecipe} className="form-grid">
            <label className="f wide">Mamul (üretilecek ürün)
              <span className="finder-row">
                <select name="productId" required defaultValue=""><option value="" disabled>Seçin</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}{p.code ? ` · ${p.code}` : ""}</option>)}</select><UrunBulSelect name="productId" />
              </span>
            </label>
            <label className="f">Üretim kodu<input name="code" required maxLength={30} placeholder="Örn. URT-001" /></label>
            <label className="f">Üretim adı<input name="name" maxLength={100} placeholder="Boşsa mamulün adı" /></label>
            <label className="f">Reçete miktarı<NumInput kind="qty" name="baseQty" defaultValue="1" /><span className="small muted">Satırlar bu kadar mamul için yazılır</span></label>
            <label className="f">Diğer maliyetler (₺, KDV hariç)<NumInput kind="money" name="otherCosts" placeholder="0" /><span className="small muted">Reçete miktarı başına; enerji, ambalaj gibi</span></label>
            <label className="f">Depo<select name="warehouseId" defaultValue=""><option value="">Üretimde seçilir</option>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
            <label className="f wide">Açıklama<input name="note" maxLength={200} /></label>
            <div className="f wide"><Submit>Reçeteyi oluştur</Submit></div>
          </KeepForm>
          {!products.length ? <p className="small muted">Reçetesi olmayan ürün kalmadı; yeni reçete için önce Ürünler'den yeni ürün açın.</p> : <p className="small muted">Reçeteyi oluşturduktan sonra açılan sayfada malzeme ve hizmet satırlarını eklersiniz.</p>}
        </Card>
      </div>
    </>
  );
}
