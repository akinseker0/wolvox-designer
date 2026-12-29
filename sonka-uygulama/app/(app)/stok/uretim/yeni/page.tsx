import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { isoDate, parseDate, qty, tl } from "@/lib/format";
import { planProduction, ProductionError, COST_SOURCE, type Plan } from "@/lib/production";
import { previewDocNo, counterFor } from "@/lib/doc-counter";
import { PageHead, Card, Table, Empty, Badge } from "@/components/ui";
import { Submit } from "@/components/client";
import { createProduction } from "@/app/actions/production";
import { UretimNav } from "../nav";
import { readNumText } from "@/lib/numparse";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

type SP = { recete?: string; miktar?: string; fire?: string; depo?: string; tarih?: string; urun?: string; siparis?: string; proje?: string };
const dec = (s?: string) => { const t = (s ?? "").trim(); if (!t) return null; const r = readNumText(t, "qty"); return r.ok ? r.value : NaN; };

/** [WOLVOX] Üretim fişi (TK_BasitUretimF, "Maliyet Hesapla" → "Üretimi Oluştur"): önce hesap gösterilir, sonra kaydedilir. */
export default async function YeniUretim({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePerm("stock.manage");
  const sp = await searchParams;
  const [recipes, baseWhs, counter, projects, projWh] = await Promise.all([
    db.recipe.findMany({ where: { active: true, product: { deletedAt: null }, lines: { some: {} } }, orderBy: { code: "asc" }, select: { id: true, code: true, name: true, warehouseId: true, baseQty: true, productId: true, product: { select: { name: true, unit: { select: { name: true } } } } } }),
    db.warehouse.findMany({ where: { isActive: true, type: { in: ["MERKEZ", "SUBE"] } }, orderBy: [{ type: "asc" }, { name: "asc" }], select: { id: true, name: true } }),
    counterFor(db, "URETIM"),
    db.project.findMany({ where: { OR: [{ status: "DEVAM" }, ...(sp.proje ? [{ id: sp.proje }] : [])] }, select: { id: true, name: true, code: true }, orderBy: { startDate: "desc" } }),
    // [MÜŞTERİ projede üretim] proje seçiliyse projenin deposunda üretilebilir: malzemeler oradan çıkar, mamul oraya girer
    sp.proje ? db.warehouse.findFirst({ where: { projectId: sp.proje, isActive: true, type: "PROJE", project: { status: "DEVAM" } }, select: { id: true, name: true } }) : null,
  ]);
  const warehouses = projWh ? [projWh, ...baseWhs] : baseWhs;
  const depo = sp.depo ?? projWh?.id ?? "";
  // [MÜŞTERİ 8c.4] Siparişten üretim: sipariş satırının ürününün reçetesi seçili gelir
  const sol = sp.siparis ? await db.salesOrderLine.findUnique({ where: { id: sp.siparis }, include: { order: { select: { id: true, docNo: true } } } }) : null;
  const urun = sp.urun ?? sol?.productId ?? undefined;
  const recipe = recipes.find((r) => r.id === sp.recete) ?? (urun ? recipes.find((r) => r.productId === urun) : undefined) ?? null;
  const quantity = dec(sp.miktar);
  const scrap = dec(sp.fire) ?? 0;
  const tarih = sp.tarih || isoDate(new Date());
  let plan: Plan | null = null, err: string | null = null;
  if (recipe && quantity != null) {
    try {
      if (Number.isNaN(quantity) || Number.isNaN(scrap)) throw new ProductionError("Miktarı sayı olarak yazın");
      const day = parseDate(tarih);
      if (!day) throw new ProductionError("Üretim tarihi geçerli değil");
      // [DENETİM 2026-12-28] önizleme de kayıt gibi günün sonunu (bugünse şu anı) kullanır
      const date = new Date(Math.min(day.getTime() + 86400000 - 1, Date.now()));
      plan = await planProduction(db, { recipeId: recipe.id, quantity, scrapQty: scrap, warehouseId: depo || null, date });
    } catch (e) {
      if (e instanceof ProductionError) err = e.message; else throw e;
    }
  }
  const whName = (id: string) => warehouses.find((w) => w.id === id)?.name ?? "—";
  return (
    <>
      <PageHead title="Yeni üretim" sub={counter ? `Fiş numarası kayıtta verilir (sıradaki ${previewDocNo(counter)}).` : "Üretim fişi sayacı kapalı; Ayarlar > Belge numaraları."} />
      <UretimNav active="/stok/uretim/yeni" />
      <Card title="1. Reçete ve miktar">
        {sol && urun && !recipes.some((r) => r.productId === urun) ? <p className="small">Bu ürünün reçetesi yok. <Link href="/stok/uretim/receteler">Reçete açın</Link>.</p> : null}
        {!recipes.length ? <Empty>Satırı olan, kullanımda bir reçete yok. <Link href="/stok/uretim/receteler">Reçete açın</Link>.</Empty> : (
          <form action="/stok/uretim/yeni" className="form-grid">
            {sol ? <><input type="hidden" name="siparis" value={sol.id} /><p className="small wide">Sipariş <Link href={`/siparisler/${sol.order.id}`}>{sol.order.docNo}</Link> · {sol.name} için üretim</p></> : null}
            <label className="f wide">Reçete<select name="recete" required defaultValue={recipe?.id ?? ""}><option value="" disabled>Seçin</option>{recipes.map((r) => <option key={r.id} value={r.id}>{r.code} · {r.product.name} ({qty(r.baseQty)} {r.product.unit?.name ?? "birim"} için)</option>)}</select></label>
            <label className="f">Üretim miktarı<NumInput kind="qty" name="miktar" required defaultValue={sp.miktar ?? ""} /></label>
            <label className="f">Mamul firesi<NumInput kind="qty" name="fire" placeholder="0" defaultValue={sp.fire ?? ""} /><span className="small muted">Üretilip kullanılamayan mamul; stoğa girmez</span></label>
            <label className="f">Depo<select name="depo" defaultValue={depo}><option value="">Reçetedeki depo</option>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.id === projWh?.id ? "Projeye üret" : w.name}</option>)}</select>{projWh ? <span className="small muted">Projeye üretimde malzemeler reçetedeki depodan (yoksa merkez depodan) çıkar; üretilen ürün projede bekler, satılınca ya da kullanılınca maliyeti projeye yazılır.</span> : null}</label>
            <label className="f">Üretim tarihi<input type="date" name="tarih" defaultValue={tarih} /></label>
            {projects.length ? <label className="f">Proje<select name="proje" defaultValue={sp.proje ?? ""}><option value="">Projeye bağlı değil</option>{projects.map((p) => <option key={p.id} value={p.id}>{p.code ? `${p.code} · ` : ""}{p.name}</option>)}</select></label> : null}
            <div className="f wide"><button>Maliyeti hesapla</button></div>
          </form>
        )}
      </Card>
      {err ? <div className="flash err">{err}</div> : null}
      {plan ? (
        <Card title={`2. Hesap: ${plan.recipe.productName} · ${qty(plan.quantity)} üretim, ${qty(plan.netQty)} net`}>
          <Table head={["Malzeme / hizmet", "Depo", "Gerekli miktar", "Depoda", "Birim maliyet", "Maliyet", "Kaynak"]}>
            {plan.lines.map((l) => (
              <tr key={l.lineNo}>
                <td>{l.name}{l.serviceId ? <> <Badge>Hizmet</Badge></> : null}{l.fixedQty ? <span className="small muted"> · sabit</span> : null}</td>
                <td>{l.warehouseName ?? "—"}</td>
                <td className="r">{qty(l.quantity)} {l.unit ?? ""}{l.scrapQty ? <div className="small muted">fire {qty(l.scrapQty)} dahil</div> : null}</td>
                <td className="r">{l.available == null ? "—" : <>{qty(l.available)}{l.short ? <> <Badge kind="bad">Yetersiz</Badge></> : null}</>}</td>
                <td className="r">{tl(l.unitCost)}</td>
                <td className="r">{tl(l.amount)}</td>
                <td className="small">{l.costSource === "NONE" ? <Badge kind="warn">maliyet yok</Badge> : COST_SOURCE[l.costSource]}</td>
              </tr>
            ))}
          </Table>
          <div className="kv" style={{ marginTop: 10 }}>
            <span>Malzeme ve hizmet</span><b>{tl(plan.materialCost)}</b>
            <span>Diğer maliyetler</span><b>{tl(plan.otherCost)}</b>
            <span>Toplam maliyet</span><b>{tl(plan.totalCost)}</b>
            <span>Net üretilen</span><b>{qty(plan.netQty)} ({plan.projectId ? "projede bekler" : `${whName(plan.warehouseId)} deposuna girer`})</b>
            <span>Birim maliyet</span><b>{tl(plan.unitCost)}</b>
          </div>
          <KeepForm action={createProduction} className="form-grid" style={{ marginTop: 12 }}>
            <input type="hidden" name="recipeId" value={plan.recipe.id} />
            <input type="hidden" name="quantity" value={String(plan.quantity)} />
            <input type="hidden" name="scrapQty" value={String(plan.scrapQty)} />
            <input type="hidden" name="warehouseId" value={plan.warehouseId} />
            <input type="hidden" name="date" value={tarih} />
            {sol ? <input type="hidden" name="salesOrderLineId" value={sol.id} /> : null}
            {sp.proje ? <input type="hidden" name="projectId" value={sp.proje} /> : null}
            <label className="f wide">Açıklama<input name="note" maxLength={100} /></label>
            {plan.shortCount ? <label className="f wide"><span><input type="checkbox" name="allowNegative" /> Yetersiz malzemeye rağmen üret (stok eksiye düşebilir)</span></label> : null}
            <div className="f wide"><Submit confirm="Üretim kaydedilsin mi? Malzemeler depodan çıkacak, mamul depoya girecek.">Üretimi oluştur</Submit></div>
          </KeepForm>
        </Card>
      ) : null}
    </>
  );
}
