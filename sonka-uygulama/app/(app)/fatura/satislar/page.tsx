import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import { InvoiceList } from "../list";
import { FaturaNav } from "../nav";

/** Birleşik satış faturaları listesi: e-Fatura ve e-Arşiv birlikte (iadeler, itirazlılar, dövizliler süzülebilir). */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("invoice.view", "invoice.issue");
  const { q, durum, tip, bas, bit } = await searchParams;
  return (
    <>
      <PageHead title="Satış faturaları" sub="Kesilen tüm faturalar: e-Fatura ve e-Arşiv birlikte.">
        <Link className="btn" href="/fatura/kdv-raporu">KDV raporu</Link><Link className="btn primary" href="/fatura/yeni">Yeni fatura</Link>
      </PageHead>
      <FaturaNav active="/fatura/satislar" />
      <InvoiceList path="/fatura/satislar" q={q} durum={durum} tip={tip} bas={bas} bit={bit} />
    </>
  );
}
