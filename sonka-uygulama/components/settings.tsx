import Link from "next/link";
import { Table, Badge } from "./ui";

export const CURRENCY_LABEL: Record<string, string> = { TRY: "TL hesabı", USD: "USD (dolar) hesabı", EUR: "EUR (euro) hesabı", GBP: "GBP (sterlin) hesabı" };
import { BANK_KIND } from "@/lib/bank-labels";

/** [MÜŞTERİ 2026-12-24] Kartla ödeme bilgisi (banka hesabının kartında): komisyonu girilmiş ilk kayıt. */
function cardInfo(b: { kind?: string; posDevices?: { commissionRate: unknown; valorDays: number }[] }) {
  if (b.kind === "KREDI_KARTI") return "—";
  const p = b.posDevices?.find((x) => x.commissionRate != null) ?? b.posDevices?.[0];
  if (!p || (p.commissionRate == null && !p.valorDays)) return "—";
  return `${p.commissionRate != null ? `%${Number(p.commissionRate).toLocaleString("tr-TR")}` : "%0"}${p.valorDays ? ` · ${p.valorDays} gün` : ""}`;
}

export function BankTable({ banks, canEdit }: { banks: { id: string; name: string; currency: string; kind?: string; parentId?: string | null; closedAt?: Date | null; accountHolder: string | null; iban: string | null; accountNo: string | null; showOnDocs: boolean; isDefault: boolean; posDevices?: { commissionRate: unknown; valorDays: number }[] }[]; canEdit: boolean }) {
  return (
    <Table head={["Banka", "Para birimi", "Tür", "Hesap sahibi", "IBAN / hesap no", "Belgelerde", "Kart komisyonu", ""]} foot={`${banks.length} kayıt`}>
      {banks.map((b) => (
        <tr key={b.id}>
          <td>{b.parentId ? "↳ " : ""}{b.name} {b.isDefault ? <Badge kind="COMPLETED">Varsayılan</Badge> : null}{b.closedAt ? <Badge kind="">Kapalı</Badge> : null}</td>
          <td>{CURRENCY_LABEL[b.currency] ?? b.currency}</td>
          <td>{BANK_KIND[b.kind ?? "VADESIZ"] ?? b.kind}</td>
          <td>{b.accountHolder ?? "—"}</td>
          <td>{b.iban ?? b.accountNo ?? "—"}</td>
          <td>{b.showOnDocs ? "Evet" : "Hayır"}</td>
          <td className="r">{cardInfo(b)}</td>
          <td><div className="actions">{canEdit ? <Link className="btn sm" href={`/ayarlar/odeme/banka/${b.id}`}>Düzenle</Link> : null}</div></td>
        </tr>
      ))}
    </Table>
  );
}
