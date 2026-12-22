import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import { turkcell } from "@/lib/invoice";
import { InvoiceList } from "../list";
import { FaturaNav } from "../nav";

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("invoice.view", "invoice.issue");
  const { q, durum, tip, bas, bit } = await searchParams;
  const tc = await turkcell();
  return (
    <>
      <PageHead title="Giden e-Arşivler" sub={<>Mükellef olmayan alıcılara (şahıs ve şirket) kesilen faturalar. Kesim: <b>{tc.label}</b></>}>
        <Link className="btn" href="/fatura/gelen">e-Fatura ile gelenler</Link><Link className="btn primary" href="/fatura/yeni">Satış faturası kes</Link>
      </PageHead>
      <FaturaNav active="/fatura/e-arsiv" />
      <InvoiceList path="/fatura/e-arsiv" kind="EARSIV" q={q} durum={durum} tip={tip} bas={bas} bit={bit} />
    </>
  );
}
