import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSetting } from "@/lib/settings";
import { finTabs } from "@/lib/finance";
import { LEDGER_KIND, ledgerCategories } from "@/lib/incomeExpense";
import { PageHead, Card, SubTabs, Table } from "@/components/ui";
import { Submit } from "@/components/client";
import { deleteLedgerCategory, saveLedgerAutoRecurring, saveLedgerCategory } from "@/app/actions/incomeExpense";
import { KeepForm } from "@/components/keep-form";

/** [MÜŞTERİ 12a.1-3, 12b.12] Gelir ve gider kategorileri, masraf merkezleri bağlantısı, düzenli kalem ayarı. */
export default async function GelirGiderKategoriler() {
  const u = await requirePerm("finance.incomeExpense");
  const [cats, counts, invCounts, centers, auto] = await Promise.all([
    ledgerCategories(undefined, false),
    db.ledgerItem.groupBy({ by: ["categoryId"], _count: { _all: true } }),
    db.invoice.groupBy({ by: ["ledgerCategoryId"], _count: { _all: true } }),
    db.costCenter.findMany({ where: { active: true }, select: { name: true }, orderBy: { name: "asc" } }),
    getSetting<boolean>("ledger.autoRecurring", true),
  ]);
  const cnt = new Map(counts.map((c) => [c.categoryId, c._count._all]));
  const icnt = new Map(invCounts.map((c) => [c.ledgerCategoryId, c._count._all]));

  const List = ({ kind }: { kind: "EXPENSE" | "INCOME" }) => (
    <Table head={["Sıra", "Ad", "Durum", "Kayıt", "İşlemler"]}>
      {cats.filter((c) => c.kind === kind).map((c) => {
        const used = (cnt.get(c.id) ?? 0) + (icnt.get(c.id) ?? 0);
        const f = `gk-${c.id}`;
        return (
          <tr key={c.id}>
            <td><input form={f} name="sort" type="number" min="0" max="999" defaultValue={c.sort} style={{ width: 70 }} aria-label="Sıra" /></td>
            <td><input form={f} name="name" defaultValue={c.name} required maxLength={60} aria-label="Ad" style={{ width: "100%" }} /></td>
            <td><label className="chk"><input form={f} type="checkbox" name="active" defaultChecked={c.active} /> Etkin</label></td>
            <td>{used}</td>
            <td>
              <div className="actions">
                <KeepForm id={f} action={saveLedgerCategory}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="kind" value={kind} /><Submit className="sm">Kaydet</Submit></KeepForm>
                {used ? null : <KeepForm action={deleteLedgerCategory}><input type="hidden" name="id" value={c.id} /><Submit className="sm danger" confirm={`"${c.name}" silinsin mi?`}>Sil</Submit></KeepForm>}
              </div>
            </td>
          </tr>
        );
      })}
    </Table>
  );

  return (
    <>
      <PageHead title="Gelir / gider kategorileri" sub="Kalemler ve masraf faturaları bu kategorilere bağlanır; rapor ve bütçe bunlara göre çıkar. Kullanılan kategori silinmez, pasife alınır." />
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/gelir-gider" />
      <div className="inline" style={{ marginBottom: 12 }}>
        <Link className="btn sm" href="/finans/gelir-gider">Gelir / gider</Link>
        <Link className="btn sm" href="/finans/gelir-gider/butce">Bütçe</Link>
        <Link className="btn sm" href="/finans/gelir-gider/rapor">Rapor</Link>
      </div>
      {(["EXPENSE", "INCOME"] as const).map((kind) => (
        <Card key={kind} title={`${LEDGER_KIND[kind]} kategorileri`}>
          <List kind={kind} />
          <details style={{ marginTop: 10 }}><summary>{LEDGER_KIND[kind]} kategorisi ekle</summary>
            <KeepForm action={saveLedgerCategory} className="form-grid" style={{ marginTop: 10 }}>
              <input type="hidden" name="kind" value={kind} />
              <label className="f">Ad<input name="name" required maxLength={60} /></label>
              <label className="f">Sıra<input name="sort" type="number" min="0" max="999" defaultValue={100} /></label>
              <div className="wide"><Submit className="primary">Ekle</Submit></div>
            </KeepForm>
          </details>
        </Card>
      ))}
      <Card title="Masraf merkezleri">
        <p className="small">{centers.length ? centers.map((c) => c.name).join(" · ") : "Tanımlı masraf merkezi yok."}</p>
        <p className="small muted">Masraf merkezleri <Link href="/finans/kasalar/tanimlar">Muhasebe &gt; Kasa tanımları</Link> sayfasında eklenir; gelir / gider kalemi, masraf faturası ve kasa hareketi masraf merkezine bağlanır, raporda masraf merkezine göre kırılım alınır.</p>
      </Card>
      <Card title="Düzenli kalemler">
        <KeepForm action={saveLedgerAutoRecurring} className="inline">
          <label className="chk"><input type="checkbox" name="autoRecurring" defaultChecked={auto} /> &quot;Her ay tekrarlanır&quot; kalemler ay başında yeni aya kendiliğinden açılsın</label>
          <Submit className="sm primary">Kaydet</Submit>
        </KeepForm>
        <p className="small muted">Açılan kalemler &quot;ödenmedi&quot; olarak gelir; tutar, kategori, etiket ve proje dağıtımı önceki aydaki gibi kalır.</p>
      </Card>
    </>
  );
}
