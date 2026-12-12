import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { Card, Table, Empty, SubTabs } from "@/components/ui";
import { tl } from "@/lib/format";
import { INVOICE_STATUS, INVOICE_BADGE, INVOICE_TYPE } from "@/lib/invoice";
import { fmtDate } from "@/lib/rental";

/** Giden e-Fatura / e-Arşiv listesi: arama + durum (Tümü, Gönderilen, Hatalı, İptal). */
export async function InvoiceList({ path, kind, q, durum }: { path: string; kind: "EFATURA" | "EARSIV"; q?: string; durum?: string }) {
  const term = (q ?? "").trim();
  const where: Prisma.InvoiceWhereInput = {
    direction: "GIDEN", kind,
    // "Hatalı": eski hatalı kayıtlar ve entegratöre gönderilemeyen (einvStatus HATA) kesilmiş faturalar
    ...(durum === "ERROR" ? { OR: [{ status: "ERROR" as const }, { status: "SENT" as const, einvStatus: "HATA" }] } : { status: durum && ["SENT", "CANCELLED"].includes(durum) ? (durum as never) : { not: "DRAFT" } }),
    ...(term ? { AND: [{ OR: [{ buyerName: { contains: term, mode: "insensitive" } }, { invoiceNo: { contains: term, mode: "insensitive" } }, { docNo: { contains: term, mode: "insensitive" } }, { buyerTaxNo: { contains: term.replace(/\D/g, "") || term } }] }] } : {}),
  };
  const rows = await db.invoice.findMany({ where, orderBy: [{ issuedAt: "desc" }, { createdAt: "desc" }], take: 500 });
  const tabs: [string, string][] = [[path, "Tümü"], [`${path}?durum=SENT`, "Kesilen"], [`${path}?durum=ERROR`, "Hatalı"], [`${path}?durum=CANCELLED`, "İptal"]];
  return (
    <Card>
      <div className="row-between">
        <SubTabs items={tabs} active={durum ? `${path}?durum=${durum}` : path} />
        <form className="inline" action={path}>{durum ? <input type="hidden" name="durum" value={durum} /> : null}<input name="q" defaultValue={q} placeholder="Alıcı, fatura no, vergi / TC no" /><button>Ara</button></form>
      </div>
      {!rows.length ? <Empty>Henüz fatura yok.</Empty> : (
        <Table head={["Tarih", "Fatura no", "Belge no", "Alıcı", "Tür", "Tutar", "Durum"]}>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{fmtDate(r.issuedAt ?? r.createdAt)}</td>
              <td><Link href={`/fatura/${r.id}`}>{r.invoiceNo ?? "—"}</Link>{r.environment === "TEST" ? <span className="badge b-POSTPONED" style={{ marginLeft: 6 }}>TEST</span> : null}</td>
              <td>{r.docNo ?? "—"}</td>
              <td>{r.buyerName}</td>
              <td>{INVOICE_TYPE[r.type]}</td>
              <td className="r">{tl((r.totals as { total?: number })?.total ?? 0)}</td>
              <td><span className={`badge ${INVOICE_BADGE[r.status]}`}>{INVOICE_STATUS[r.status]}</span>{r.status === "SENT" && r.einvStatus === "HATA" ? <span className="badge b-POSTPONED" style={{ marginLeft: 6 }}>Gönderilemedi</span> : r.status === "SENT" && r.einvStatus === "BEKLIYOR" ? <span className="badge b-CENTER" style={{ marginLeft: 6 }}>Gönderilmedi</span> : null}</td>
            </tr>
          ))}
        </Table>
      )}
    </Card>
  );
}
