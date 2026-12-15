import { Fragment } from "react";
import Link from "next/link";
import { d, tl } from "@/lib/format";
import { cardSummaries } from "@/lib/cards";
import { Card } from "@/components/ui";

/** Operasyon Merkezi: ödenmemiş kredi kartı ekstreleri (son ödeme 10 gün içinde ya da geçmiş). Kartı olmayan firmada görünmez. */
export async function CardDueCard() {
  const cards = (await cardSummaries({ open: true })).filter((c) => c.lastLeft > 0.009 && c.lastDue.getTime() < Date.now() + 10 * 86400000);
  if (!cards.length) return null;
  return (
    <Card title="Kredi kartı son ödemeleri" right={<Link className="btn sm" href="/finans/kredi-kartlari">Kartlar</Link>}>
      <div className="kv">
        {cards.map((c) => (
          <Fragment key={c.id}><span><Link href={`/finans/kredi-kartlari/${c.id}`}>{c.name}</Link></span><span className={c.overdue ? "neg" : ""}>{tl(c.lastLeft)} · son ödeme {d(c.lastDue)}{c.overdue ? " (gecikti)" : ""}</span></Fragment>
        ))}
      </div>
    </Card>
  );
}
