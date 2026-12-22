import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import { InvoiceList } from "../list";
import { FaturaNav } from "../nav";

/** Birleşik satış faturaları listesi: e-Fatura ve e-Arşiv birlikte (iadeler, itirazlılar, dövizliler süzülebilir). */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("invoice.view", "invoice.issue");
  const { q, durum, tip, bas, bit, kind: k } = await searchParams;
  const kind = k === "EFATURA" || k === "EARSIV" ? k : undefined;
  return (
    <>
      <PageHead title="Satış faturaları" sub="Kesilen tüm satış faturaları: e-Fatura ve e-Arşiv birlikte; türe göre süzülebilir.">
        <Link className="btn" href="/fatura/kdv-raporu">KDV raporu</Link><Link className="btn primary" href="/fatura/yeni">Satış faturası kes</Link>
      </PageHead>
      <FaturaNav active="/fatura/satislar" />
      <InvoiceList path="/fatura/satislar" kindSelect kind={kind} q={q} durum={durum} tip={tip} bas={bas} bit={bit} />
    </>
  );
}
