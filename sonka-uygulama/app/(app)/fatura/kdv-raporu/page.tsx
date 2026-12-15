import { requirePerm } from "@/lib/auth";
import { PageHead, Card, Table, Empty, Stat } from "@/components/ui";
import { tl, isoDate } from "@/lib/format";
import { vatReport } from "@/lib/vatReport";
import { codeName } from "@/lib/taxCodes";
import { FaturaNav } from "../nav";

const monthStart = () => { const d = new Date(); return isoDate(new Date(d.getFullYear(), d.getMonth(), 1, 12)); };

/** KDV raporu: dönem × oran, satış ve alış, tevkifat ve istisna dahil (beyanname öncesi kontrol). */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("invoice.view", "invoice.issue", "finance.reports");
  const sp = await searchParams;
  const bas = sp.bas && /^\d{4}-\d{2}-\d{2}$/.test(sp.bas) ? sp.bas : monthStart(), bit = sp.bit && /^\d{4}-\d{2}-\d{2}$/.test(sp.bit) ? sp.bit : isoDate(new Date());
  const r = await vatReport(bas, bit);
  const names = new Map(await Promise.all(r.exempt.map(async (e) => [e.code, (await codeName("ISTISNA", e.code))?.name ?? ""] as const)));
  return (
    <>
      <PageHead title="KDV raporu" sub="Kesilen satış faturaları ve işlenen alış / masraf faturaları, KDV oranına göre (TL). İadeler eksi yazılır. Beyanname yerine geçmez; muhasebecinizle karşılaştırın.">
        <a className="btn" href={`/fatura/kdv-raporu/disa-aktar?bas=${bas}&bit=${bit}`}>Excel</a>
      </PageHead>
      <FaturaNav active="/fatura/kdv-raporu" />
      <Card>
        <form className="inline" action="/fatura/kdv-raporu">
          <label className="small">Başlangıç <input type="date" name="bas" defaultValue={bas} /></label>
          <label className="small">Bitiş <input type="date" name="bit" defaultValue={bit} /></label>
          <button>Göster</button>
        </form>
      </Card>
      <div className="grid g4">
        <Stat color="blue" label="Hesaplanan KDV (satış)" value={tl(r.sales.vat)} />
        <Stat color="orange" label="Alıcının tevkif ettiği" value={tl(r.sales.withholding)} />
        <Stat color="green" label="İndirilecek KDV (alış)" value={tl(r.purch.vat)} />
        <Stat color={r.payable >= 0 ? "red" : "purple"} label={r.payable >= 0 ? "Ödenecek KDV (tahmini)" : "Devreden KDV (tahmini)"} value={tl(Math.abs(r.payable))} />
      </div>
      <Card title="Oranlara göre">
        {!r.rows.length ? <Empty>Bu dönemde fatura yok.</Empty> : (
          <Table head={["Taraf", "KDV %", "Satır", "Matrah", "KDV", "Tevkifat"]} foot={<>
            <tr><th colSpan={3}>Satış toplamı</th><th className="r">{tl(r.sales.base)}</th><th className="r">{tl(r.sales.vat)}</th><th className="r">{tl(r.sales.withholding)}</th></tr>
            <tr><th colSpan={3}>Alış toplamı</th><th className="r">{tl(r.purch.base)}</th><th className="r">{tl(r.purch.vat)}</th><th className="r">{tl(r.purch.withholding)}</th></tr>
          </>}>
            {r.rows.map((x) => <tr key={`${x.side}${x.rate}`}><td>{x.side === "SATIS" ? "Satış" : "Alış / masraf"}</td><td className="r">{x.rate}</td><td className="r">{x.count}</td><td className="r">{tl(x.base)}</td><td className="r">{tl(x.vat)}</td><td className="r">{x.withholding ? tl(x.withholding) : ""}</td></tr>)}
          </Table>
        )}
        {r.purch.withholding ? <p className="small muted">Alışta tevkif edilen {tl(r.purch.withholding)} KDV&apos;yi firma 2 no&apos;lu KDV beyannamesiyle öder.</p> : null}
      </Card>
      {r.exempt.length ? (
        <Card title="İstisnalı satırlar">
          <Table head={["Taraf", "Kod", "Açıklama", "Matrah"]}>
            {r.exempt.map((e) => <tr key={`${e.side}${e.code}`}><td>{e.side === "SATIS" ? "Satış" : "Alış"}</td><td>{e.code}</td><td>{names.get(e.code)}</td><td className="r">{tl(e.base)}</td></tr>)}
          </Table>
        </Card>
      ) : null}
    </>
  );
}
