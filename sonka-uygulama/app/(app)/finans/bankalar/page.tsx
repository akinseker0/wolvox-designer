import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { can, requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { money, n, tl } from "@/lib/format";
import { allRates } from "@/lib/fx";
import { BANK_KIND } from "@/lib/bank-labels";
import { allBalances, finTabs, period, periodQs, rangeWhere } from "@/lib/finance";
import { PageHead, Card, SubTabs, Table, Badge } from "@/components/ui";
import { PeriodNav } from "../period-nav";

type SP = Record<string, string | undefined>;

/** [MÜŞTERİ 2026-12-24] Muhasebe > Bankalar: banka hesaplarının listesi, ekleme ve düzenleme (Ayarlar'dan taşındı).
 *  Bakiye ve hareketler finance.allCash ile; ekleme / düzenleme settings.bankPos ile. Yalnız tanım yetkisi olan bakiye görmez. */
export default async function Bankalar({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("finance.allCash", "settings.bankPos");
  const seeBal = can(u, "finance.allCash"), canEdit = can(u, "settings.bankPos");
  const sp = await searchParams;
  const p = period(sp);
  const qs = periodQs(sp);
  const banks = await db.bankAccount.findMany({ orderBy: [{ isDefault: "desc" }, { name: "asc" }], include: { posDevices: { orderBy: { id: "asc" }, select: { commissionRate: true, valorDays: true } } } });
  // alt hesaplar ana hesabın hemen altında
  const list = banks.filter((b) => !b.parentId).flatMap((b) => [b, ...banks.filter((x) => x.parentId === b.id)]).concat(banks.filter((x) => x.parentId && !banks.some((y) => y.id === x.parentId)));
  const bal = seeBal ? await allBalances() : null;
  const inOut = seeBal && p.kind !== "tumu" ? await db.cashMovement.findMany({ where: { createdAt: rangeWhere(p), bankAccountId: { not: null } }, select: { bankAccountId: true, amount: true } }) : [];
  const io = (id: string) => { const r = inOut.filter((m) => m.bankAccountId === id); return { in: r.filter((m) => n(m.amount) > 0).reduce((s, m) => s + n(m.amount), 0), out: r.filter((m) => n(m.amount) < 0).reduce((s, m) => s - n(m.amount), 0) }; };
  const rates = seeBal ? await allRates() : {};
  const open = banks.filter((b) => b.kind !== "KREDI_KARTI" && (!b.closedAt || (bal?.bankBal(b.id) ?? 0) !== 0));
  const byCur = new Map<string, number>();
  if (bal) for (const b of open) byCur.set(b.currency, (byCur.get(b.currency) ?? 0) + bal.bankBal(b.id));
  const missingRate = [...byCur.keys()].filter((c) => c !== "TRY" && !rates[c]);
  const total = [...byCur.entries()].reduce((s, [c, v]) => s + v * (c === "TRY" ? 1 : rates[c] ?? 0), 0);
  const link = (href: string) => (qs ? `${href}?${qs}` : href);
  const card = (b: (typeof banks)[number]) => {
    if (b.kind === "KREDI_KARTI") return "—";
    const x = b.posDevices.find((y) => y.commissionRate != null) ?? b.posDevices[0];
    if (!x || (x.commissionRate == null && !x.valorDays)) return "—";
    return `%${x.commissionRate != null ? n(x.commissionRate).toLocaleString("tr-TR") : "0"}${x.valorDays ? ` · ${x.valorDays} gün` : ""}`;
  };
  const detail = (b: (typeof banks)[number]) => (b.kind === "KREDI_KARTI" ? `/finans/kredi-kartlari/${b.id}` : `/finans/kasalar/banka/${b.id}`);
  return (
    <>
      <PageHead title="Bankalar" sub={`Banka hesapları burada tanımlanır. Kartla ödemede ve havalede bu hesaplar seçilir.${seeBal ? " Bakiye sistemden geçen hareketlerle izlenir, gerçek banka bakiyesi değildir." : ""}`}>
        {canEdit ? <Link className="btn primary" href="/finans/bankalar/yeni">Banka hesabı ekle</Link> : null}
      </PageHead>
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/bankalar" />
      {seeBal ? <PeriodNav path="/finans/bankalar" p={p} /> : null}
      {seeBal && byCur.size ? (
        <div className="grid g4" style={{ marginBottom: 10 }}>
          {/* [İNCELEME B, 2026-12-29] aynı toplam iki kez yazılmaz: tek para biriminde yalnız bir kutu */}
          {byCur.size > 1 || !byCur.has("TRY") ? [...byCur.entries()].map(([c, v]) => <div key={c} className="stat"><div className="v">{money(v, c)}</div><div className="l">{c}{c !== "TRY" ? (rates[c] ? ` · ${tl(v * rates[c])}` : " · kur yok") : ""}</div></div>) : null}
          {byCur.size > 1 || byCur.has("TRY") ? <div className="stat"><div className="v">{tl(total)}</div><div className="l">Toplam banka varlığı (TL){missingRate.length ? ` (${missingRate.join(", ")} kuru yok)` : ""}</div></div> : null}
        </div>
      ) : null}
      <Card>
        {list.length === 0 ? (
          <p className="muted">Banka hesabı yok.{canEdit ? <> <Link href="/finans/bankalar/yeni">Banka hesabı ekle</Link></> : null}</p>
        ) : (
          <Table head={["Banka hesabı", "Tür", "IBAN / hesap no", "Kart komisyonu", ...(seeBal ? ["Bakiye"] : []), ""]} foot={`${list.length} hesap`}>
            {list.map((b) => {
              const f = seeBal && p.kind !== "tumu" ? io(b.id) : null;
              return (
                <tr key={b.id}>
                  <td>{b.parentId ? "↳ " : ""}{seeBal ? <Link href={link(detail(b))}>{b.name}</Link> : b.name} {b.isDefault ? <Badge kind="COMPLETED">Varsayılan</Badge> : null}{b.closedAt ? <Badge kind="">Kapalı</Badge> : null}{b.bankName ? <div className="small muted">{b.bankName}</div> : null}</td>
                  <td>{BANK_KIND[b.kind] ?? b.kind}{b.currency !== "TRY" ? ` · ${b.currency}` : ""}</td>
                  <td>{b.iban ?? b.accountNo ?? "—"}</td>
                  <td>{card(b)}</td>
                  {seeBal ? <td className="r">{b.kind === "KREDI_KARTI" ? "—" : money(bal!.bankBal(b.id), b.currency)}{f ? <div className="small muted">giren {money(f.in, b.currency)} · çıkan {money(f.out, b.currency)}</div> : null}</td> : null}
                  <td><div className="actions">{seeBal ? <Link className="btn sm" href={link(detail(b))}>Hareketler</Link> : null}{canEdit ? <Link className="btn sm" href={`/finans/bankalar/${b.id}`}>Düzenle</Link> : null}</div></td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
    </>
  );
}
