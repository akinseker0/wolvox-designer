import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { notFound, redirect } from "next/navigation";
import type { PaymentMethod } from "@prisma/client";
import { can, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, isoDate, n, tl } from "@/lib/format";
import { balanceBefore, CASHBOX_TYPE, finTabs, period, periodQs, rangeWhere } from "@/lib/finance";
import { receivables } from "@/lib/ledger";
import { PageHead, Card, SubTabs, Table, Empty } from "@/components/ui";
import { Submit } from "@/components/client";
import { closeCashPeriod, handoverCash, undoCashPeriod } from "@/app/actions/finance";
import { PeriodNav } from "../../period-nav";
import { MovementTable } from "../../movements";
import { FisForm } from "@/components/fis-form";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

type SP = Record<string, string | undefined>;
const METHODS: [string, string][] = [["", "Tümü"], ["CASH", "Nakit"], ["CARD", "Kart"], ["TRANSFER", "Havale"]];

export default async function KasaDetay({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SP> }) {
  const u = await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const box = await db.cashbox.findUnique({ where: { id }, include: { technician: { select: { name: true } }, partner: { select: { name: true } } } });
  if (!box) notFound();
  const own = box.type === "TECHNICIAN" && box.technicianId === u.id && can(u, "finance.ownCash");
  if (!can(u, "finance.allCash") && !own) redirect("/yetkisiz");
  const p = period(sp);
  const qs = periodQs(sp);
  const method = ["CASH", "CARD", "TRANSFER"].includes(sp.yontem ?? "") ? (sp.yontem as PaymentMethod) : undefined;
  const range = rangeWhere(p);
  const base = { cashboxId: id };
  const [moves, start, totals, closed, reversals] = await Promise.all([
    db.cashMovement.findMany({ where: { ...base, createdAt: range, ...(method ? { method } : {}) }, include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 1000 }),
    balanceBefore({ ...base, ...(method ? { method } : {}) }, p.from),
    db.cashMovement.groupBy({ by: ["method"], _sum: { amount: true }, where: { ...base, createdAt: range } }),
    box.type === "TECHNICIAN" ? Promise.resolve([]) : db.cashPeriod.findMany({ where: { cashboxId: id }, orderBy: { from: "desc" }, take: 30 }),
    db.cashMovement.findMany({ where: { cashboxId: id, kind: "IADE", refType: { in: ["CashMovement", "AccountMovement"] } }, select: { refId: true } }),
  ]);
  const reversed = new Set(reversals.map((r) => r.refId!).filter(Boolean));
  const all = await db.cashMovement.groupBy({ by: ["method"], _sum: { amount: true }, where: base });
  const bal = (m?: string) => all.filter((r) => !m || r.method === m).reduce((s, r) => s + n(r._sum.amount), 0);
  const inSum = moves.filter((m) => n(m.amount) > 0).reduce((s, m) => s + n(m.amount), 0);
  const outSum = moves.filter((m) => n(m.amount) < 0).reduce((s, m) => s - n(m.amount), 0);
  const owner = box.technician?.name ?? box.partner?.name ?? CASHBOX_TYPE[box.type];
  const path = `/finans/kasalar/${id}`;
  const keep = (extra: Record<string, string | undefined>) => {
    const o = new URLSearchParams(qs);
    for (const [k, v] of Object.entries(extra)) v ? o.set(k, v) : o.delete(k);
    const s = o.toString();
    return s ? `${path}?${s}` : path;
  };
  let openAcc = 0;
  if (box.type === "CENTER") openAcc = (await receivables()).total;
  const expected = p.to ? n((await db.cashMovement.aggregate({ _sum: { amount: true }, where: { ...base, method: "CASH", createdAt: { lt: p.to } } }))._sum.amount) : 0;
  const bankTotal = box.type === "CENTER" ? n((await db.cashMovement.aggregate({ _sum: { amount: true }, where: { bankAccountId: { not: null } } }))._sum.amount) : 0;
  const tot = (m: string) => n(totals.find((t) => t.method === m)?._sum.amount);

  return (
    <>
      <PageHead title={box.name} sub={`${owner}${box.type === "CENTER" ? ` · ${box.isOfficial ? "Resmi" : "Gayri resmi"} kasa` : ""} · Kasada ${tl(bal())}`}>
        <a className="btn" href={`${path}/disa-aktar${qs ? `?${qs}` : ""}`}>Excel&apos;e aktar</a>
        <a className="btn" href={`${path}/disa-aktar?${[qs, "bicim=pdf"].filter(Boolean).join("&")}`} target="_blank" rel="noreferrer">PDF</a>
        {can(u, "finance.allCash") ? <Link className="btn" href={qs ? `/finans/kasalar?${qs}` : "/finans/kasalar"}>Tüm kasalar</Link> : null}
      </PageHead>
      {can(u, "finance.allCash") ? <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/kasalar" /> : null}

      {box.type === "TECHNICIAN" ? (
        <Card title="Nakit">
          <div className="grid g2">
            <div className="stat"><div className="v">{tl(bal("CASH"))}</div><div className="l">Kasadaki nakit</div></div>
            <KeepForm action={handoverCash} className="inline">
              <input type="hidden" name="cashboxId" value={id} />
              <label className="f">Merkeze teslim · Tutar<NumInput kind="money" name="amount" min="0.01" max={Math.max(0, bal("CASH"))} defaultValue={Math.max(0, bal("CASH")).toFixed(2)} required /></label>
              <label className="f">Açıklama<input name="note" placeholder="İsteğe bağlı" /></label>
              <Submit className="primary" confirm="Nakit merkez kasaya geçsin mi?">Teslim et</Submit>
            </KeepForm>
          </div>
          <p className="small muted">Personel kasasında yalnızca sahada alınan nakit durur. Teslim edilen tutar merkez nakit kasasına geçer.</p>
        </Card>
      ) : (
        <Card title="Bakiye">
          <div className="grid g3">
            <div className="stat"><div className="v">{tl(bal("CASH"))}</div><div className="l">Kasada nakit</div></div>
            {box.type === "CENTER" ? (
              <>
                <div className="stat"><div className="v">{tl(bankTotal)}</div><div className="l">Bankada (kart + havale)</div></div>
                <div className="stat"><div className="v">{tl(openAcc)}</div><div className="l">Açık hesap (müşteri borcu, kasaya dahil değil)</div></div>
              </>
            ) : (
              <>
                <div className="stat"><div className="v">{tl(bal("CARD"))}</div><div className="l">Kredi kartı</div></div>
                <div className="stat"><div className="v">{tl(bal("TRANSFER"))}</div><div className="l">Havale</div></div>
              </>
            )}
          </div>
        </Card>
      )}

      {box.type === "CENTER" && can(u, "finance.allCash") ? (
        <details className="card">
          <summary><b>Kasa fişi</b> <span className="small muted">nakit giriş / çıkış, masraf; masraf merkezi, proje, şube, personel seçimiyle</span></summary>
          <div style={{ marginTop: 10 }}><FisForm target={`box:${id}`} kind="box" back={keep({})} currency="TRY" /></div>
        </details>
      ) : null}

      <PeriodNav path={path} p={p} extra={method ? `yontem=${method}` : ""} />

      <Card title="Dönem özeti">
        <div className="grid g4">
          <div className="stat"><div className="v">{tl(start)}</div><div className="l">Dönem başı</div></div>
          <div className="stat"><div className="v pos">{tl(inSum)}</div><div className="l">Giren</div></div>
          <div className="stat"><div className="v neg">{tl(outSum)}</div><div className="l">Çıkan</div></div>
          <div className="stat"><div className="v">{tl(start + inSum - outSum)}</div><div className="l">Dönem sonu</div></div>
        </div>
        {box.type !== "TECHNICIAN" ? <p className="small muted" style={{ marginTop: 8 }}>Dönemde nakit {tl(tot("CASH"))} · kart {tl(tot("CARD"))} · havale {tl(tot("TRANSFER"))}</p> : null}
      </Card>

      {box.type !== "TECHNICIAN" && can(u, "finance.allCash") && p.kind !== "tumu" && p.from && p.to ? (
        <Card title="Kasa kapat">
          <p className="small muted">{p.label} dönemi kayda alınır. Bakiye sıfırlanmaz; nakit teslimi ayrıdır.</p>
          <KeepForm action={closeCashPeriod} className="inline">
            <input type="hidden" name="cashboxId" value={id} />
            <input type="hidden" name="from" value={isoDate(p.from)} />
            <input type="hidden" name="to" value={isoDate(new Date(p.to.getTime() - 86400000))} />
            <label className="f">Sayılan nakit (beklenen {tl(expected)}) · isteğe bağlı<NumInput kind="money" name="counted" /></label>
            <label className="f">Not<input name="note" placeholder="Örn. akşam sayımı" /></label>
            <Submit className="primary">Dönemi kapat</Submit>
          </KeepForm>
        </Card>
      ) : null}

      {box.type !== "TECHNICIAN" ? (
        <Card title="Kapatılan dönemler">
          {closed.length === 0 ? <Empty>Kapatılmış dönem yok.</Empty> : (
            <Table head={["Dönem", <span key="b" className="r">Beklenen</span>, <span key="s" className="r">Sayılan</span>, <span key="f" className="r">Fark</span>, "Not", ""]}>
              {closed.map((c) => {
                const diff = c.counted == null ? null : n(c.counted) - n(c.expected);
                return (
                  <tr key={c.id} className={c.undoneAt ? "muted" : ""}>
                    <td>{d(c.from)} – {d(new Date(c.to.getTime() - 86400000))}{c.undoneAt ? " · geri alındı" : ""}</td>
                    <td className="r">{tl(c.expected)}</td>
                    <td className="r">{c.counted == null ? "—" : tl(c.counted)}</td>
                    <td className={`r ${diff == null ? "" : diff < 0 ? "neg" : diff > 0 ? "pos" : ""}`}>{diff == null ? "—" : tl(diff)}</td>
                    <td>{c.note ?? ""}</td>
                    <td>{!c.undoneAt && can(u, "finance.allCash") ? <KeepForm action={undoCashPeriod}><input type="hidden" name="id" value={c.id} /><Submit className="sm danger" confirm="Kapatılan dönem geri alınsın mı?">Geri al</Submit></KeepForm> : null}</td>
                  </tr>
                );
              })}
            </Table>
          )}
        </Card>
      ) : null}

      <Card title="Hareketler" right={box.type !== "TECHNICIAN" ? <span className="pills">{METHODS.map(([k, l]) => <Link key={k} className={(method ?? "") === k ? "on" : ""} href={keep({ yontem: k || undefined, sira: sp.sira })}>{l}</Link>)}</span> : null}>
        <MovementTable rows={moves} sort={sp.sira ?? "tarih_desc"} base={keep({ yontem: method, sira: undefined })} reversed={reversed} back={can(u, "finance.allCash") ? keep({ yontem: method, sira: sp.sira }) : undefined} />
      </Card>
    </>
  );
}
