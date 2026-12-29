import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, dayStart, isoDate, n, parseDate, tl } from "@/lib/format";
import { ACTIONS, DOC_TYPE, MOVE_KIND, OPEN_STATUSES, STATUS, isOwn, remaining, type ChequeStatus, type MoveKind } from "@/lib/cheque";
import { PageHead, Card, Stat, Table, Empty, Badge } from "@/components/ui";
import { SelectAll, SelectionSummary, Submit } from "@/components/client";
import { bulkMoveCheques } from "@/app/actions/cheque";
import { CekSenetNav, statusBadge } from "./nav";
import { KeepForm } from "@/components/keep-form";

type SP = { tur?: string; durum?: string; q?: string; vade1?: string; vade2?: string; banka?: string; teminat?: string; gun?: string };

/** Toplu yapılabilen işlemler (kısmi ödeme evrakın kartından girilir). */
const BULK: MoveKind[] = ["TAKAS", "KREDI", "TAHSIL_BANKA", "BANKADAN_IADE", "TAHSIL_KASA", "CIRO", "CIRO_IADE", "MUSTERIYE_IADE", "ODENDI_BANKA", "ODENDI_KASA", "SATICIDAN_IADE"];

/** [WOLVOX] Çek / senet listesi (TK_CekSenetF): müşteri çek / senetleri portföyde, bankada; kendi çek / senetlerimiz ödenecek. */
export default async function CekSenet({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("ceksenet.view", "ceksenet.manage");
  const sp = await searchParams;
  const tur = ["musteri", "kendi", "MUSTERI_CEKI", "MUSTERI_SENEDI", "KENDI_CEKI", "KENDI_SENEDI"].includes(sp.tur ?? "") ? sp.tur! : "hepsi";
  const durum = sp.durum && (sp.durum === "kapali" || sp.durum === "hepsi" || sp.durum in STATUS) ? sp.durum : "acik";
  const q = (sp.q ?? "").trim();
  const gun = sp.gun === "7" || sp.gun === "30" ? Number(sp.gun) : 0;
  const today0 = dayStart();
  // "Önümüzdeki 7 / 30 gün": bugünden itibaren vadesi gelecek açık evrak (vade aralığı yazıldıysa o geçerli)
  const v1 = parseDate(sp.vade1 ?? "") ?? (gun ? today0 : null), v2 = parseDate(sp.vade2 ?? "") ?? (gun ? new Date(today0.getTime() + gun * 86400000) : null);
  const where: Prisma.ChequeWhereInput = {
    ...(tur === "musteri" ? { docType: { in: ["MUSTERI_CEKI", "MUSTERI_SENEDI"] } } : tur === "kendi" ? { docType: { in: ["KENDI_CEKI", "KENDI_SENEDI"] } } : tur !== "hepsi" ? { docType: tur } : {}),
    ...(durum === "acik" ? { status: { in: OPEN_STATUSES } } : durum === "kapali" ? { status: { notIn: OPEN_STATUSES } } : durum !== "hepsi" ? { status: durum } : {}),
    ...(v1 || v2 ? { dueDate: { ...(v1 ? { gte: v1 } : {}), ...(v2 ? { lte: new Date(v2.getTime() + 86400000 - 1) } : {}) } } : {}),
    ...(sp.banka ? { bankAccountId: sp.banka } : {}),
    ...(sp.teminat === "1" ? { isCollateral: true } : sp.teminat === "0" ? { isCollateral: false } : {}),
    ...(q ? { OR: [
      { serialNo: { contains: q } }, { portfolioNo: { contains: q } }, { debtorName: { contains: q } },
      { drawerBank: { contains: q } }, { customer: { name: { contains: q } } }, { endorsee: { name: { contains: q } } },
    ] } : {}),
  };
  const today = dayStart();
  const [rows, open, boxes, banks, suppliers] = await Promise.all([
    db.cheque.findMany({ where, orderBy: [{ dueDate: "asc" }, { portfolioNo: "asc" }], take: 1000, include: { customer: { select: { id: true, name: true } }, endorsee: { select: { id: true, name: true } }, bankAccount: { select: { name: true } } } }),
    db.cheque.findMany({ where: { status: { in: OPEN_STATUSES } }, select: { docType: true, status: true, amount: true, paidAmount: true, dueDate: true } }),
    db.cashbox.findMany({ where: { type: "CENTER" }, select: { id: true, name: true } }),
    db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" } }, orderBy: [{ isDefault: "desc" }, { name: "asc" }], select: { id: true, name: true } }),
    can(u, "ceksenet.manage") ? db.customer.findMany({ where: { deletedAt: null, isSupplier: true }, orderBy: { name: "asc" }, take: 500, select: { id: true, name: true } }) : [],
  ]);
  const sum = (f: (c: (typeof open)[number]) => boolean) => open.filter(f).reduce((a, c) => a + remaining(c), 0);
  const cnt = (f: (c: (typeof open)[number]) => boolean) => open.filter(f).length;
  const portfoy = (c: (typeof open)[number]) => c.status === "PORTFOY";
  const bankada = (c: (typeof open)[number]) => c.status === "TAKAS" || c.status === "KREDI";
  const soon = (days: number) => (c: (typeof open)[number]) => c.dueDate >= today && c.dueDate < new Date(today.getTime() + (days + 1) * 86400000);
  // [DENETİM 2026-12-28] alınacak ile ödenecek toplanmaz (ana sayfadaki gibi ayrı yazılır)
  const soonText = (days: number) => { const f = soon(days), i = (c: (typeof open)[number]) => f(c) && !isOwn(c.docType), o = (c: (typeof open)[number]) => f(c) && isOwn(c.docType); return [cnt(i) ? `alınacak ${tl(sum(i))}` : null, cnt(o) ? `ödenecek ${tl(sum(o))}` : null].filter(Boolean).join(" · ") || tl(0); };
  const odenecek = (c: (typeof open)[number]) => c.status === "ODENMEDI";
  const gecmis = (c: (typeof open)[number]) => c.dueDate < today;
  const total = rows.reduce((a, c) => a + remaining(c), 0);
  const qs = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]).toString();
  const manage = can(u, "ceksenet.manage");
  return (
    <>
      <PageHead title="Çek / senet" sub="Müşteriden alınan çek ve senetler portföye girer; ciro, takas, tahsil ve iade buradan yapılır. Kendi çek ve senetlerimiz ödenene kadar listede kalır.">
        {manage ? <><Link className="btn primary" href="/finans/cek-senet/yeni">Çek / senet al</Link><Link className="btn" href="/finans/cek-senet/yeni?yon=ver">Çek / senet ver</Link></> : null}
        <Link className="btn" href={`/finans/cek-senet/disa-aktar${qs ? `?${qs}` : ""}`}>Excel&apos;e aktar</Link>
        <a className="btn" target="_blank" href={`/finans/cek-senet/disa-aktar?${qs ? `${qs}&` : ""}bicim=pdf`}>PDF</a>
      </PageHead>
      <CekSenetNav u={u} active="/finans/cek-senet" />
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Stat color="blue" label={`Portföyde (${cnt(portfoy)} evrak)`} value={tl(sum(portfoy))} href="/finans/cek-senet?durum=PORTFOY" />
        <Stat color="green" label={`Bankada: takas / teminat (${cnt(bankada)})`} value={tl(sum(bankada))} href="/finans/cek-senet?tur=musteri" />
        <Stat color="orange" label={`Ödenecek kendi evrakımız (${cnt(odenecek)})`} value={tl(sum(odenecek))} href="/finans/cek-senet?durum=ODENMEDI" />
        <Stat color="red" label={`Vadesi geçmiş açık evrak (${cnt(gecmis)})`} value={tl(sum(gecmis))} href={`/finans/cek-senet?vade2=${isoDate(new Date(today.getTime() - 1))}`} />
      </div>
      <div className="actions" style={{ marginBottom: 10 }}>
        <span className="small muted">Vadesi yaklaşan:</span>
        <Link className={`btn sm wrap${gun === 7 ? " primary" : ""}`} href="/finans/cek-senet?gun=7">Önümüzdeki 7 gün · {cnt(soon(7))} evrak · {soonText(7)}</Link>
        <Link className={`btn sm wrap${gun === 30 ? " primary" : ""}`} href="/finans/cek-senet?gun=30">30 gün · {cnt(soon(30))} evrak · {soonText(30)}</Link>
        <Link className="btn sm" href="/finans/cek-senet?durum=KREDI">Bankada teminatta</Link>
        <Link className={`btn sm${sp.teminat === "1" ? " primary" : ""}`} href="/finans/cek-senet?teminat=1&durum=hepsi">Teminat evrakı</Link>
        <Link className="btn sm" href="/finans/cek-senet/takvim">Vade takvimi</Link>
      </div>
      <Card title={`Evraklar (${rows.length})`} right={
        <form className="inline" method="get">
          <select name="tur" defaultValue={tur}>
            <option value="hepsi">Bütün türler</option><option value="musteri">Müşteri evrakı</option><option value="kendi">Kendi evrakımız</option>
            {Object.entries(DOC_TYPE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select name="durum" defaultValue={durum}>
            <option value="acik">Açık (portföy, banka, ödenmedi)</option><option value="kapali">Kapanmış</option><option value="hepsi">Hepsi</option>
            {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <label className="small">Vade<input type="date" name="vade1" defaultValue={sp.vade1 ?? ""} /></label>
          <input type="date" name="vade2" defaultValue={sp.vade2 ?? ""} />
          <select name="teminat" defaultValue={sp.teminat ?? ""}><option value="">Teminat dahil</option><option value="1">Yalnız teminat evrakı</option><option value="0">Teminat hariç</option></select>
          <select name="banka" defaultValue={sp.banka ?? ""}><option value="">Bütün bankalar</option>{banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
          <input name="q" placeholder="Evrak no, cari, borçlu, banka" defaultValue={q} />
          <button className="btn sm" type="submit">Filtrele</button>
        </form>
      }>
        {rows.length === 0 ? <Empty>Bu süzgece uyan evrak yok.</Empty> : (
          <Table head={[manage ? <SelectAll key="s" form="toplu" /> : "", "Vade", "Tür", "Evrak no", "Cari", "Borçlu / banka", "Durum", <span key="t" className="r">Tutar</span>, <span key="k" className="r">Kalan</span>]}
            foot={<>Listedeki evrakların kalan toplamı: <b>{tl(total)}</b></>}>
            {rows.map((c) => {
              const late = OPEN_STATUSES.includes(c.status as ChequeStatus) && c.dueDate < today;
              return (
                <tr key={c.id}>
                  <td>{manage && ACTIONS[c.status as ChequeStatus]?.length ? <input type="checkbox" name="ids" value={c.id} form="toplu" data-amount={remaining(c)} /> : null}</td>
                  <td className={late ? "neg" : ""}>{d(c.dueDate)}</td>
                  <td>{DOC_TYPE[c.docType as keyof typeof DOC_TYPE] ?? c.docType}</td>
                  <td><Link href={`/finans/cek-senet/${c.id}`}>{c.serialNo}</Link><div className="small muted">{c.portfolioNo}</div></td>
                  <td><Link href={`/musteriler/${c.customer.id}/cari`}>{c.customer.name}</Link>{c.endorsee ? <div className="small muted">Ciro: {c.endorsee.name}</div> : null}</td>
                  <td className="small">{isOwn(c.docType) ? (c.bankAccount?.name ?? "—") : [c.debtorName, c.drawerBank].filter(Boolean).join(" · ") || "—"}{!isOwn(c.docType) && c.bankAccount ? <div className="muted">Verilen banka: {c.bankAccount.name}</div> : null}</td>
                  <td><Badge kind={statusBadge(c.status)}>{STATUS[c.status as ChequeStatus] ?? c.status}</Badge>{c.protested ? <> <Badge kind="bad">Protestolu</Badge></> : null}{c.isCollateral ? <> <Badge kind="info">Teminat</Badge></> : null}{c.isOpening ? <> <Badge kind="info">Açılış</Badge></> : null}</td>
                  <td className="r">{tl(c.amount)}</td>
                  <td className="r">{n(c.paidAmount) ? tl(remaining(c)) : "—"}</td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
      {manage && rows.length ? (
        <Card title="Seçilenlere toplu işlem" right={<SelectionSummary form="toplu" />}>
          <KeepForm id="toplu" action={bulkMoveCheques} className="form-grid">
            <label className="f">İşlem<select name="kind" required defaultValue=""><option value="" disabled>Seçin</option>{BULK.map((k) => <option key={k} value={k}>{MOVE_KIND[k]}</option>)}</select></label>
            <label className="f">Tarih<input type="date" name="date" defaultValue={isoDate(new Date())} required /></label>
            <label className="f">Kasa / banka<select name="source" defaultValue=""><option value="">Gerekmiyorsa boş</option>{boxes.map((b) => <option key={b.id} value={`box:${b.id}`}>{b.name} (kasa)</option>)}{banks.map((b) => <option key={b.id} value={`bank:${b.id}`}>{b.name}</option>)}</select>
              <span className="small muted">Takas, kredi ve bankadan ödemede banka; kasaya tahsil ve kasadan ödemede kasa.</span></label>
            <label className="f">Ciro edilecek satıcı<select name="customerId" defaultValue=""><option value="">Ciroda seçin</option>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
            <label className="f wide">Açıklama<input name="note" maxLength={200} /></label>
            <div className="f wide"><Submit confirm="Seçilen evraklara bu işlem yapılsın mı? Bir durum bordrosu açılır.">Seçilenlere uygula</Submit></div>
          </KeepForm>
          <p className="small muted">Her evrakın durumuna uymayan işlem yapılmaz; biri uymazsa hiçbiri değişmez. Kısmi ödeme ve protesto evrakın kartından girilir.</p>
        </Card>
      ) : null}
    </>
  );
}
