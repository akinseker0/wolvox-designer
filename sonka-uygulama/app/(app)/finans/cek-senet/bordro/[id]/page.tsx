import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, dt, tl } from "@/lib/format";
import { DOC_TYPE, MOVE_KIND, STATUS, type ChequeStatus, type MoveKind } from "@/lib/cheque";
import { PageHead, Card, Table, Badge } from "@/components/ui";
import { Submit } from "@/components/client";
import { deleteChequeBordro } from "@/app/actions/cheque";
import { BORDRO_KIND, CekSenetNav, statusBadge } from "../../nav";
import { KeepForm } from "@/components/keep-form";

/** [WOLVOX] Çek / senet bordrosu: giriş bordrosunun evrakları ya da toplu durum değişikliğinin hareketleri. */
export default async function Bordro({ params }: { params: Promise<{ id: string }> }) {
  const u = await requirePerm("ceksenet.view", "ceksenet.manage");
  const { id } = await params;
  const b = await db.chequeBordro.findUnique({
    where: { id },
    include: {
      customer: { select: { id: true, name: true } },
      cheques: { orderBy: { dueDate: "asc" }, include: { _count: { select: { movements: true } } } },
      movements: { orderBy: { createdAt: "asc" }, include: { cheque: { select: { id: true, serialNo: true, portfolioNo: true, docType: true, dueDate: true, amount: true, status: true, customer: { select: { name: true } } } }, customer: { select: { name: true } }, bankAccount: { select: { name: true } }, cashbox: { select: { name: true } } } },
    },
  });
  if (!b) notFound();
  const entry = b.kind !== "DURUM";
  const total = entry ? b.cheques.reduce((a, c) => a + Number(c.amount), 0) : b.movements.reduce((a, m) => a + Number(m.cheque.amount), 0);
  const deletable = entry && b.cheques.every((c) => c._count.movements <= 1);
  const user = b.userId ? await db.user.findUnique({ where: { id: b.userId }, select: { name: true } }) : null;
  return (
    <>
      <PageHead title={`Bordro ${b.bordroNo}`} sub={<>{BORDRO_KIND[b.kind] ?? b.kind} · {d(b.date)}{b.customer ? <> · <Link href={`/musteriler/${b.customer.id}/cari`}>{b.customer.name}</Link></> : null} · {entry ? b.cheques.length : b.movements.length} evrak · {tl(total)}</>}>
        <a className="btn" target="_blank" href={`/finans/cek-senet/bordro/${b.id}/pdf`}>Yazdır / PDF</a>
      </PageHead>
      <CekSenetNav u={u} active="/finans/cek-senet/bordrolar" />
      <Card title="Bordro">
        <div className="kv">
          <span>Açıklama</span><span>{b.note ?? "—"}</span>
          <span>Kaydeden</span><span>{user?.name ?? "—"} · {dt(b.createdAt)}</span>
        </div>
      </Card>
      {entry ? (
        <Card title="Evraklar">
          <Table head={["Vade", "Tür", "Evrak no", "Borçlu / banka", "Durum", <span key="t" className="r">Tutar</span>]} foot={<>Toplam <b>{tl(total)}</b></>}>
            {b.cheques.map((c) => (
              <tr key={c.id}>
                <td>{d(c.dueDate)}</td>
                <td>{DOC_TYPE[c.docType as keyof typeof DOC_TYPE] ?? c.docType}</td>
                <td><Link href={`/finans/cek-senet/${c.id}`}>{c.serialNo}</Link><div className="small muted">{c.portfolioNo}</div></td>
                <td className="small">{[c.debtorName, c.drawerBank, c.drawerBranch].filter(Boolean).join(" · ") || "—"}</td>
                <td><Badge kind={statusBadge(c.status)}>{STATUS[c.status as ChequeStatus] ?? c.status}</Badge></td>
                <td className="r">{tl(c.amount)}</td>
              </tr>
            ))}
          </Table>
        </Card>
      ) : (
        <Card title="Hareketler">
          <Table head={["Evrak", "Cari", "İşlem", "Kasa / banka / satıcı", <span key="t" className="r">Tutar</span>]} foot={<>Evrak toplamı <b>{tl(total)}</b></>}>
            {b.movements.map((m) => (
              <tr key={m.id}>
                <td><Link href={`/finans/cek-senet/${m.cheque.id}`}>{m.cheque.serialNo}</Link><div className="small muted">{DOC_TYPE[m.cheque.docType as keyof typeof DOC_TYPE]} · vade {d(m.cheque.dueDate)}</div></td>
                <td>{m.cheque.customer.name}</td>
                <td>{MOVE_KIND[m.kind as MoveKind] ?? m.kind}</td>
                <td className="small">{[m.customer?.name, m.cashbox?.name, m.bankAccount?.name].filter(Boolean).join(" · ") || "—"}</td>
                <td className="r">{tl(m.amount ?? m.cheque.amount)}</td>
              </tr>
            ))}
          </Table>
        </Card>
      )}
      {can(u, "ceksenet.manage") && deletable ? (
        <Card title="Bordroyu sil">
          <KeepForm action={deleteChequeBordro}><input type="hidden" name="id" value={b.id} /><Submit className="danger" confirm="Bordro ve evrakları silinsin mi? Carideki giriş satırları da silinir.">Bordroyu evraklarıyla sil</Submit></KeepForm>
          <p className="small muted">Evraklardan biri işlem görmüşse bordro silinmez; önce o evrakın son işlemlerini geri alın.</p>
        </Card>
      ) : null}
    </>
  );
}
