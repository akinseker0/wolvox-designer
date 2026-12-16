import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, n, qty, tl } from "@/lib/format";
import { PageHead, Card, Table, Empty, Stat } from "@/components/ui";
import { Submit } from "@/components/client";
import { applyCount, deleteCount, saveCountLines } from "@/app/actions/stock";

/** Sayım fişi: sayılan miktar girişi, fark ve fark tutarı (ortalama maliyetle), uygulama */
export default async function SayimFisi({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ f?: string }> }) {
  await requirePerm("stock.manage");
  const { id } = await params;
  const sp = await searchParams;
  const c = await db.stockCount.findUnique({ where: { id }, include: { warehouse: true, lines: true } });
  if (!c) notFound();
  const prods = await db.product.findMany({ where: { id: { in: c.lines.map((l) => l.productId) } }, select: { id: true, name: true, code: true, trackMode: true, unit: { select: { name: true } }, locations: { where: { warehouseId: c.warehouseId } } } });
  const pm = new Map(prods.map((p) => [p.id, p]));
  const draft = c.status === "DRAFT";
  // taslakta sistem miktarı canlı okunur (uygulanınca o anki miktar yazılır)
  const live = draft ? await db.stockLevel.groupBy({ by: ["productId"], where: { warehouseId: c.warehouseId, owner: "FIRMA", productId: { in: c.lines.map((l) => l.productId) } }, _sum: { quantity: true } }) : [];
  const lm = new Map(live.map((x) => [x.productId, n(x._sum.quantity)]));
  const rows = c.lines.map((l) => {
    const p = pm.get(l.productId);
    const sys = draft ? lm.get(l.productId) ?? 0 : n(l.systemQty);
    const cnt = l.countedQty == null ? null : n(l.countedQty);
    const diff = cnt == null ? null : Math.round((cnt - sys) * 1000) / 1000;
    const cost = l.unitCost == null ? null : n(l.unitCost);
    const loc = p?.locations[0];
    return { l, p, sys, cnt, diff, value: diff != null && cost != null ? Math.round(diff * cost * 100) / 100 : null, place: loc ? [loc.aisle, loc.rack, loc.bin].filter(Boolean).join("-") : "" };
  }).sort((a, b) => (a.place || "~").localeCompare(b.place || "~") || (a.p?.name ?? "").localeCompare(b.p?.name ?? "", "tr"));
  const shown = sp.f === "fark" ? rows.filter((r) => r.diff) : sp.f === "sayilmadi" ? rows.filter((r) => r.cnt == null) : rows;
  const plus = rows.reduce((s, r) => s + (r.value && r.value > 0 ? r.value : 0), 0), minus = rows.reduce((s, r) => s + (r.value && r.value < 0 ? r.value : 0), 0);
  const tab = (f: string, label: string) => <Link className={`btn sm${(sp.f ?? "") === f ? " primary" : ""}`} href={`/stok/sayim/${c.id}${f ? `?f=${f}` : ""}`}>{label}</Link>;
  return (
    <>
      <PageHead title={`Sayım ${c.no ?? ""} · ${c.warehouse.name}`} sub={`${d(c.date)}${c.countedBy ? ` · Sayan: ${c.countedBy}` : ""} · ${draft ? "Taslak" : `Uygulandı ${c.appliedAt ? d(c.appliedAt) : ""}`}`}>
        <a className="btn" href={`/stok/sayim/${c.id}/disa-aktar`}>Sayım listesi (Excel)</a>
        <Link className="btn" href="/stok/sayim">Sayım fişleri</Link>
      </PageHead>
      <div className="grid g4">
        <Stat color="blue" label="Sayılan satır" value={`${rows.filter((r) => r.cnt != null).length} / ${rows.length}`} />
        <Stat color="orange" label="Farklı çıkan" value={String(rows.filter((r) => r.diff).length)} />
        <Stat color="green" label="Fazla (tutar)" value={tl(plus)} />
        <Stat color="red" label="Eksik (tutar)" value={tl(minus)} />
      </div>
      <Card right={<span className="inline">{tab("", "Tümü")}{tab("fark", "Farklılar")}{tab("sayilmadi", "Sayılmayanlar")}</span>}>
        <p className="small muted">Tutar ortalama maliyetle (KDV hariç). Boş bırakılan satır sayılmadı sayılır ve stoğa dokunulmaz.{draft ? " Sistem miktarı şu anki miktardır; uygulanınca o anki miktarla fark alınır." : ""}</p>
        {shown.length === 0 ? <Empty>Satır yok.</Empty> : (
          <form action={saveCountLines}>
            <input type="hidden" name="id" value={c.id} />
            <Table head={["Yer", "Kod", "Ürün", "Sistem", "Sayılan", "Fark", "Fark tutarı"]}>
              {shown.map((r) => (
                <tr key={r.l.id}>
                  <td className="small">{r.place || "—"}</td><td>{r.p?.code ?? "—"}</td><td>{r.p?.name ?? "?"}{r.p?.trackMode ? <div className="small muted">{r.p.trackMode === "LOT" ? "Lot" : "Seri"} izlenir: fark uygulanırken işlenmez, numarasıyla girin</div> : null}</td>
                  <td className="r">{qty(r.sys)} {r.p?.unit?.name ?? ""}</td>
                  <td className="r">{draft ? <input name={`q_${r.l.id}`} inputMode="decimal" defaultValue={r.cnt == null ? "" : String(r.cnt)} style={{ width: 90 }} /> : r.cnt == null ? "—" : qty(r.cnt)}</td>
                  <td className="r" style={r.diff ? { color: r.diff < 0 ? "var(--bad)" : "var(--ok, green)" } : undefined}>{r.diff == null ? "—" : qty(r.diff)}</td>
                  <td className="r">{r.value == null ? "—" : tl(r.value)}</td>
                </tr>
              ))}
            </Table>
            {draft ? (
              <div className="actions" style={{ marginTop: 8 }}>
                <input name="countedBy" placeholder="Sayan" defaultValue={c.countedBy ?? ""} maxLength={80} />
                <input name="note" placeholder="Not" defaultValue={c.note ?? ""} maxLength={200} />
                <Submit className="primary">Sayılanları kaydet</Submit>
              </div>
            ) : null}
          </form>
        )}
        {draft ? (
          <div className="actions" style={{ marginTop: 8 }}>
            <form action={applyCount}><input type="hidden" name="id" value={c.id} /><Submit className="primary" confirm="Sayım uygulansın mı? Sayılan satırlarda fark stoğa işlenir; geri almak için yeni sayım gerekir.">Sayımı uygula</Submit></form>
            <form action={deleteCount}><input type="hidden" name="id" value={c.id} /><Submit className="danger" confirm="Taslak sayım fişi silinsin mi?">Sil</Submit></form>
          </div>
        ) : null}
      </Card>
    </>
  );
}
