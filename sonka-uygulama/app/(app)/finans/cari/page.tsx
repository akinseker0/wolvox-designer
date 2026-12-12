import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { tl } from "@/lib/format";
import { finTabs } from "@/lib/finance";
import { cariBalances, cariText, checkCari } from "@/lib/cari-core";
import { PageHead, Card, SubTabs, Stat, Table, Empty } from "@/components/ui";
import { Submit } from "@/components/client";
import { rebuildCari } from "@/app/actions/cari";

/** Cari hesaplar (Wolvox: Cari bakiye listesi). Bakiye hareketlerin toplamıdır; burada saklanmaz. */
export default async function CariHesaplar({ searchParams }: { searchParams: Promise<{ tur?: string; q?: string; sifir?: string; kontrol?: string }> }) {
  const u = await requirePerm("cari.view");
  const sp = await searchParams;
  const tur = sp.tur === "tedarikci" || sp.tur === "musteri" ? sp.tur : "hepsi";
  const q = (sp.q ?? "").trim();
  const [bal, check] = await Promise.all([cariBalances(db), sp.kontrol ? checkCari(db) : null]);
  const ids = [...bal.keys()];
  const customers = await db.customer.findMany({
    where: {
      deletedAt: null,
      ...(sp.sifir ? {} : { id: { in: ids } }),
      ...(tur === "tedarikci" ? { isSupplier: true } : tur === "musteri" ? { isCustomer: true } : {}),
      ...(q ? { name: { contains: q, mode: "insensitive" as const } } : {}),
    },
    select: { id: true, name: true, customerNo: true, phone: true, isCustomer: true, isSupplier: true, partner: { select: { name: true } } },
    take: 2000,
  });
  const rows = customers.map((c) => ({ c, b: bal.get(c.id) ?? { debit: 0, credit: 0, balance: 0, future: 0 } }))
    .filter((x) => sp.sifir || Math.abs(x.b.balance) >= 0.005 || Math.abs(x.b.future) >= 0.005)
    .sort((a, b) => b.b.balance - a.b.balance);
  const receivable = rows.reduce((a, x) => a + Math.max(0, x.b.balance), 0);
  const payable = rows.reduce((a, x) => a + Math.max(0, -x.b.balance), 0);
  const future = rows.reduce((a, x) => a + x.b.future, 0);
  const link = (o: Record<string, string | undefined>) => "/finans/cari?" + new URLSearchParams(Object.entries({ tur: tur === "hepsi" ? undefined : tur, q: q || undefined, sifir: sp.sifir, ...o }).filter(([, v]) => v) as [string, string][]).toString();
  return (
    <>
      <PageHead title="Cari hesaplar" sub="Müşteri ve tedarikçi bakiyeleri. (B) cari bize borçlu, (A) biz cariye borçluyuz." />
      <SubTabs items={finTabs(u)} active="/finans/cari" />
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <Stat color="red" label="Carilerden alacağımız" value={tl(receivable)} />
        <Stat color="orange" label="Carilere borcumuz" value={tl(payable)} />
        <Stat color="blue" label="İleri tarihli (vadesi gelmemiş)" value={cariText(future)} />
      </div>
      <Card title="Bakiyeler" right={
        <form className="inline" method="get">
          <select name="tur" defaultValue={tur}><option value="hepsi">Hepsi</option><option value="musteri">Müşteriler</option><option value="tedarikci">Tedarikçiler</option></select>
          <input name="q" placeholder="Ad / unvan" defaultValue={q} />
          <label className="chk"><input type="checkbox" name="sifir" value="1" defaultChecked={!!sp.sifir} /> Bakiyesi sıfır olanlar da</label>
          <button className="btn sm" type="submit">Süz</button>
        </form>
      }>
        {rows.length === 0 ? <Empty>Bakiyesi olan cari yok.</Empty> : (
          <Table head={["Cari", "Tür", "Telefon", <span key="b" className="r">Borç</span>, <span key="a" className="r">Alacak</span>, <span key="k" className="r">Bakiye</span>, <span key="i" className="r">İleri tarihli</span>, ""]}>
            {rows.map(({ c, b }) => (
              <tr key={c.id}>
                <td><Link href={`/musteriler/${c.id}`}>{c.name}</Link>{c.partner ? <div className="small muted">Partner · {c.partner.name}</div> : null}</td>
                <td>{c.isSupplier ? (c.isCustomer ? "Müşteri, tedarikçi" : "Tedarikçi") : "Müşteri"}</td>
                <td>{c.phone ?? "—"}</td>
                <td className="r">{tl(b.debit)}</td>
                <td className="r">{tl(b.credit)}</td>
                <td className={`r ${b.balance < 0 ? "neg" : ""}`}><b>{cariText(b.balance)}</b></td>
                <td className="r">{b.future ? cariText(b.future) : "—"}</td>
                <td><Link className="btn sm" href={`/musteriler/${c.id}/cari`}>Ekstre</Link></td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      {can(u, "cari.manage") ? (
        <Card title="Belgelerle tutarlılık">
          {check ? (
            check.bad ? <div className="warnbox">{check.checked} belgeden {check.bad} tanesinin cari satırları belgeyle tutmuyor. Aşağıdaki düğmeyle yeniden yazın.</div>
              : <p>{check.checked} belge kontrol edildi; hepsinin cari satırları belgeyle tutuyor.</p>
          ) : <p className="small muted">İş emri, satış, kiralama ve proje satırları belge değiştikçe yazılır. Kontrol, kayıtlı satırları belgelerden yeniden hesaplananla karşılaştırır.</p>}
          <div className="actions">
            <Link className="btn" href={link({ kontrol: "1" })}>Kontrol et</Link>
            <form action={rebuildCari}><Submit confirm="Belgeden gelen bütün cari satırları belgelerden yeniden yazılsın mı? Elle girilen hareketlere dokunulmaz.">Belgelerden yeniden yaz</Submit></form>
          </div>
        </Card>
      ) : null}
    </>
  );
}
