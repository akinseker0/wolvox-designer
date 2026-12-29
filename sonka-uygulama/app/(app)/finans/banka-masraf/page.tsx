import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt, money } from "@/lib/format";
import { finTabs, periodQs } from "@/lib/finance";
import { CATEGORY_LABEL, COST_CATEGORIES } from "@/lib/bank-labels";
import { PageHead, Card, SubTabs, Table, Empty } from "@/components/ui";
import { PeriodNav } from "../period-nav";
import { bankCosts } from "./query";

type SP = Record<string, string | undefined>;

/** Banka komisyon ve masraf raporu: banka ve türe göre (masraf, havale komisyonu, POS komisyonu, faiz). */
export default async function BankaMasraf({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("finance.allCash");
  const sp = await searchParams;
  const [{ p, rows, banks }, allBanks] = await Promise.all([bankCosts(sp), db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" } }, orderBy: { name: "asc" }, select: { id: true, name: true } })]);
  const qs = periodQs({ ...sp, donem: sp.donem ?? "ay" });
  const path = "/finans/banka-masraf";
  const cats = COST_CATEGORIES.filter((c) => [...banks.values()].some((b) => b.by[c]));
  return (
    <>
      <PageHead title="Banka masrafları" sub="Banka fişindeki masraf, havale / EFT komisyonu, POS komisyonu, kredi faizi ve faiz gelirleri. Eksi tutar gider, artı tutar gelirdir.">
        <a className="btn" href={`${path}/disa-aktar?${[qs, sp.banka ? `banka=${sp.banka}` : ""].filter(Boolean).join("&")}`}>Excel&apos;e aktar</a>
      </PageHead>
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/banka-masraf" />
      <PeriodNav path={path} p={p} extra={sp.banka ? `banka=${sp.banka}` : ""} />
      <div className="pills" style={{ marginBottom: 10 }}>
        <Link className={!sp.banka ? "on" : ""} href={`${path}?${qs}`}>Tüm bankalar</Link>
        {allBanks.map((b) => <Link key={b.id} className={sp.banka === b.id ? "on" : ""} href={`${path}?${[qs, `banka=${b.id}`].join("&")}`}>{b.name}</Link>)}
      </div>
      <Card title={`Banka ve türe göre · ${p.label}`}>
        {banks.size === 0 ? <Empty>Bu dönemde masraf, komisyon ya da faiz yok.</Empty> : (
          <Table head={["Banka", ...cats.map((c) => <span key={c} className="r">{CATEGORY_LABEL[c]}</span>), <span key="t" className="r">Net</span>]}>
            {[...banks.entries()].map(([id, b]) => (
              <tr key={id}>
                <td><Link href={`/finans/kasalar/banka/${id}`}>{b.name}</Link></td>
                {cats.map((c) => <td key={c} className="r">{b.by[c] ? money(b.by[c], b.currency) : "—"}</td>)}
                <td className="r"><b>{money(Object.values(b.by).reduce((s, v) => s + v, 0), b.currency)}</b></td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      <Card title="Hareketler">
        {rows.length === 0 ? <Empty>Hareket yok.</Empty> : (
          <Table head={["Tarih", "Banka", "Tür", "Açıklama", "Masraf merkezi", <span key="t" className="r">Tutar</span>]} foot={`${rows.length} satır`}>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{dt(r.createdAt)}</td><td>{r.bankAccount?.name}</td><td>{CATEGORY_LABEL[r.category ?? ""] ?? r.category}{r.kind === "IADE" ? " (geri alındı)" : ""}</td>
                <td>{r.note ?? "—"}</td><td>{r.costCenter?.name ?? "—"}</td>
                <td className={`r ${Number(r.amount) < 0 ? "neg" : "pos"}`}>{money(r.amount, r.bankAccount?.currency)}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
