import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { mainPosOf } from "@/lib/ledger";
import { n } from "@/lib/format";
import { PageHead, Card } from "@/components/ui";
import { BankForm, PosRates } from "../forms";

export default async function BankaDuzenle({ params }: { params: Promise<{ id: string }> }) {
  await requirePerm("settings.bankPos");
  const b = await db.bankAccount.findUnique({ where: { id: (await params).id } });
  if (!b) notFound();
  const card = b.kind === "KREDI_KARTI";
  const pos = card ? null : await mainPosOf(db, b.id);
  // eski kurulumda bu bankaya bağlı birden çok POS tanımı olabilir: oranları silinmez, geçmiş ödemeler kendi oranıyla kalır
  const others = card ? [] : await db.posDevice.findMany({ where: { bankAccountId: b.id, ...(pos ? { NOT: { id: pos.id } } : {}) }, orderBy: { id: "asc" }, include: { _count: { select: { rates: true } } } });
  return (
    <>
      <PageHead title={b.name} sub="Banka hesabını düzenle"><Link className="btn" href={b.kind === "KREDI_KARTI" ? `/finans/kredi-kartlari/${b.id}` : `/finans/kasalar/banka/${b.id}`}>Hareketler</Link></PageHead>
      <BankForm b={b} pos={pos} />
      {card ? null : <PosRates bankId={b.id} rates={pos?.rates ?? []} />}
      {others.length ? (
        <Card title="Önceki POS tanımları">
          <p className="small muted">Bu hesaba önceden {others.length + 1} POS tanımlanmış. Yeni kart ödemeleri yukarıdaki oranlarla{pos ? ` (${pos.name})` : ""} hesaplanır; eski ödemeler kendi oranıyla kalır.</p>
          <ul className="small">{others.map((o) => <li key={o.id}>{o.name}{o.terminalNo ? ` · terminal ${o.terminalNo}` : ""} · komisyon {o.commissionRate != null ? `%${n(o.commissionRate).toLocaleString("tr-TR")}` : "—"} · valör {o.valorDays} gün{o._count.rates ? ` · ${o._count.rates} taksit oranı` : ""}</li>)}</ul>
        </Card>
      ) : null}
    </>
  );
}
