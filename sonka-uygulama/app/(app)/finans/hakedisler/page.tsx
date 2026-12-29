import Link from "next/link";
import { can, requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, n, tl } from "@/lib/format";
import { monthBounds, monthLabel, payoutSources, validMonth } from "@/lib/finance";
import { EARNING_TYPE, earningList } from "@/lib/earningQuery";
import { hrTabs } from "@/lib/hr";
import { PageHead, Card, SubTabs, Stat, Table, Empty, Badge } from "@/components/ui";
import { Submit } from "@/components/client";
import { deleteEarning, fixEarning, payEarnings, undoEarningPayment } from "@/app/actions/finance";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

type SP = { month?: string; status?: string; personel?: string };

export default async function Hakedisler({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("earnings.all", "earnings.own");
  const sp = await searchParams;
  const month = validMonth(sp.month);
  const b = monthBounds(month);
  const all = can(u, "earnings.all");
  const status = sp.status === "PENDING" || sp.status === "PAID" ? sp.status : undefined;
  const userId = all ? sp.personel || undefined : u.id;
  const rows = await earningList(month, status, userId);
  const canPay = all && can(u, "earnings.pay");
  const [sources, people, ownBoxes, paidMonth] = await Promise.all([
    canPay ? payoutSources() : Promise.resolve([]),
    all ? db.user.findMany({ where: { earnings: { some: {} } }, select: { id: true, name: true }, orderBy: { name: "asc" } }) : Promise.resolve([]),
    canPay ? db.cashbox.findMany({ where: { type: "TECHNICIAN" }, select: { technicianId: true, id: true } }) : Promise.resolve([]),
    db.earning.aggregate({ _sum: { amount: true }, where: { status: "PAID", type: { not: "FIRMA_PAYI" }, paidAt: { gte: b.from, lt: b.to }, ...(userId ? { userId } : {}) } }),
  ]);
  const ownBal = new Map<string, number>();
  if (canPay && ownBoxes.length) {
    const g = await db.cashMovement.groupBy({ by: ["cashboxId"], _sum: { amount: true }, where: { method: "CASH", cashboxId: { in: ownBoxes.map((x) => x.id) } } });
    for (const x of ownBoxes) ownBal.set(x.technicianId!, n(g.find((y) => y.cashboxId === x.id)?._sum.amount));
  }
  const pending = rows.filter((e) => e.status === "PENDING");
  const qs = (o: Partial<SP>) => { const p = new URLSearchParams(); const m = { month, status, personel: sp.personel, ...o }; for (const [k, v] of Object.entries(m)) if (v) p.set(k, v); return `/finans/hakedisler?${p}`; };
  const groups = new Map<string, { name: string; list: typeof rows }>();
  for (const e of rows) { const k = e.userId!; const g = groups.get(k) ?? { name: e.user?.name ?? "—", list: [] }; g.list.push(e); groups.set(k, g); }
  const SourceSelect = ({ uid }: { uid: string }) => (
    <select name="source" required defaultValue={sources[0]?.id ?? ""}>
      {sources.map((s) => <option key={s.id} value={s.id}>{s.label} ({tl(s.balance)})</option>)}
      {ownBal.has(uid) ? <option value="MAHSUP">Kendi kasasından mahsup ({tl(ownBal.get(uid))})</option> : null}
    </select>
  );
  const what = (e: (typeof rows)[number]) => [e.workOrder?.service?.name, ...e.lines.map((l) => l.label)].filter(Boolean).join(", ") || e.note || "—";

  return (
    <>
      <PageHead title={all ? "Personel hakedişleri" : "Hakedişlerim"} sub="Servis kapatılınca veya satışta oluşan hak. Öderken paranın çıkacağı kasa veya banka seçilir; tutar oradan düşülür.">
        {all && can(u, "earnings.pay") ? <Link className="btn" href="/finans/hakedisler/yukle">Excel&apos;den yükle</Link> : null}
        {all && can(u, "finance.export") ? <a className="btn" href={`/finans/hakedisler/disa-aktar?month=${month}${status ? `&status=${status}` : ""}${userId ? `&personel=${userId}` : ""}`}>Excel&apos;e aktar</a> : null}
      </PageHead>
      {can(u, "hr.view", "hr.manage", "hr.salary") ? <SubTabs items={await hrTabs()} active="/finans/hakedisler" /> : null}
      <div className="inline" style={{ marginBottom: 12, flexWrap: "wrap" }}>
        <Link className="btn sm" href={qs({ month: b.prev })}>‹</Link><b>{monthLabel(month)}</b><Link className="btn sm" href={qs({ month: b.next })}>›</Link>
        <span className="pills">
          {([["", "Tümü"], ["PENDING", "Bekleyen"], ["PAID", "Ödenen"]] as const).map(([k, l]) => <Link key={k} className={(status ?? "") === k ? "on" : ""} href={qs({ status: k || undefined })}>{l}</Link>)}
        </span>
        {all ? (
          <form className="inline" action="/finans/hakedisler">
            <input type="hidden" name="month" value={month} />{status ? <input type="hidden" name="status" value={status} /> : null}
            <select name="personel" defaultValue={sp.personel ?? ""}><option value="">Tüm personel</option>{people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
            <button className="sm">Filtrele</button>
          </form>
        ) : null}
      </div>
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <Stat color="orange" label="Ödenecek" value={tl(pending.reduce((s, e) => s + n(e.amount), 0))} />
        <Stat color="green" label="Bu ay ödenen" value={tl(paidMonth._sum.amount)} />
        <Stat color="blue" label="Kayıt" value={rows.length} />
      </div>
      {canPay && sources.length === 0 ? <div className="warnbox">Ödeme yapılacak kasa veya banka yok.</div> : null}

      {rows.length === 0 ? <Card><Empty>Bu ay için hakediş kaydı yok.</Empty></Card> : !all ? (
        <Card>
          <Table head={["Tarih", "Müşteri", "Hizmet", <span key="t" className="r">Tutar</span>, "Durum"]}>
            {rows.map((e) => (
              <tr key={e.id}><td>{d(e.createdAt)}</td><td>{e.workOrder?.customer.name ?? e.sale?.customer ?? (e.invoice ? `${e.invoice.buyerName ?? ""} · Fatura ${e.invoice.invoiceNo ?? "taslağı"}` : "—")}</td><td>{what(e)}</td><td className="r">{tl(e.amount)}</td><td>{e.status === "PAID" ? <Badge kind="ok">Ödendi · {d(e.paidAt)}</Badge> : <Badge kind="warn">Bekliyor</Badge>}</td></tr>
            ))}
          </Table>
        </Card>
      ) : [...groups.entries()].map(([uid, g]) => {
        const dueList = g.list.filter((e) => e.status === "PENDING");
        const due = Math.round(dueList.reduce((s, e) => s + n(e.amount), 0) * 100) / 100;
        return (
          <Card key={uid} title={g.name} right={<span>Ödenecek <b>{tl(due)}</b></span>}>
            {canPay && due > 0 && sources.length ? (
              <KeepForm action={payEarnings} className="inline" style={{ marginBottom: 10 }}>
                <input type="hidden" name="userId" value={uid} /><input type="hidden" name="ids" value={dueList.map((e) => e.id).join(",")} /><input type="hidden" name="expected" value={due} />
                <label className="f">Ödemenin yapılacağı yer<SourceSelect uid={uid} /></label>
                <Submit className="wrap" confirm={`${g.name} için ${tl(due)} ödensin mi?`}>{g.name} için {tl(due)} öde</Submit>
              </KeepForm>
            ) : null}
            <details open={g.list.length <= 10}>
              <summary>{g.list.length} kayıt</summary>
              <Table head={["Tarih", "Tür", "Müşteri / servis", <span key="t" className="r">Tutar</span>, "Durum", ""]}>
                {g.list.map((e) => (
                  <tr key={e.id}>
                    <td>{d(e.createdAt)}</td>
                    <td>{EARNING_TYPE[e.type]}</td>
                    <td>{e.workOrder ? <>{e.workOrder.customer.name} · <Link href={`/is-emirleri/${e.workOrder.id}`}>{e.workOrder.orderNo}</Link></> : e.sale ? <>{e.sale.customer} · <Link href={`/satis/${e.sale.id}`}>Satış #{e.sale.saleNo}</Link></> : e.invoice ? <>{e.invoice.buyerName} · <Link href={`/fatura/${e.invoice.id}`}>Fatura {e.invoice.invoiceNo ?? "taslağı"}</Link></> : "—"}<div className="small muted">{what(e)}</div></td>
                    <td className="r">{tl(e.amount)}</td>
                    <td>{e.status === "PAID" ? <Badge kind="ok">Ödendi · {d(e.paidAt)}</Badge> : <Badge kind="warn">Bekliyor</Badge>}</td>
                    <td>
                      {canPay && e.status === "PENDING" ? (
                        <div className="inline">
                          {sources.length ? <KeepForm action={payEarnings} className="inline"><input type="hidden" name="id" value={e.id} /><SourceSelect uid={uid} /><Submit className="sm">Öde</Submit></KeepForm> : null}
                          <details><summary className="small">Düzelt</summary>
                            <KeepForm action={fixEarning} className="form-grid" style={{ minWidth: 320, marginTop: 6 }}>
                              <input type="hidden" name="id" value={e.id} />
                              <label className="f">Tutar<NumInput kind="money" name="amount" min="0.01" defaultValue={n(e.amount)} required /></label>
                              <label className="f">Personel<select name="userId" defaultValue={uid}>{people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
                              <label className="f wide">Düzeltme sebebi<input name="reason" required /></label>
                              <div className="wide"><Submit className="sm primary">Kaydet</Submit></div>
                            </KeepForm>
                            <KeepForm action={deleteEarning} className="inline" style={{ marginTop: 6 }}>
                              <input type="hidden" name="id" value={e.id} />
                              <input name="reason" placeholder="Silme sebebi" required /><Submit className="sm danger" confirm="Hakediş kalıcı olarak silinsin mi?">Kalıcı olarak sil</Submit>
                            </KeepForm>
                          </details>
                        </div>
                      ) : canPay && e.status === "PAID" ? (
                        <KeepForm action={undoEarningPayment} className="inline"><input type="hidden" name="id" value={e.id} /><input name="reason" placeholder="Sebep" required style={{ width: 120 }} /><Submit className="sm" confirm="Ödeme geri alınsın, tutar kasaya dönsün mü?">Geri al</Submit></KeepForm>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </Table>
            </details>
          </Card>
        );
      })}
    </>
  );
}
