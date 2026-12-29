import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { n } from "@/lib/format";
import { ensureTaxCodes } from "@/lib/taxCodes";
import { fracText } from "@/lib/invoiceCalc";
import { PageHead, Card, Table, Badge } from "@/components/ui";
import { Submit } from "@/components/client";
import { saveTaxCode, toggleTaxCode } from "@/app/actions/taxcodes";
import Link from "next/link";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

export const metadata = { title: "Fatura tanımları" };

/** KDV oranları, tevkifat kodları ve KDV istisna kodları. Fatura çıktısı: Ayarlar > Fatura tasarımı. */
export default async function FaturaTanimlari() {
  await requirePerm("settings.general");
  await ensureTaxCodes();
  const rows = await db.taxCode.findMany({ orderBy: [{ kind: "asc" }, { code: "asc" }] });
  const pick = (kind: string) => rows.filter((r) => r.kind === kind);
  const toggle = (id: string, active: boolean) => (
    <KeepForm action={toggleTaxCode} style={{ display: "inline" }}><input type="hidden" name="id" value={id} /><Submit className="sm">{active ? "Kapat" : "Aç"}</Submit></KeepForm>
  );
  return (
    <>
      <PageHead title="Fatura tanımları" sub="Faturada seçilen KDV oranları, tevkifat ve istisna kodları. Kodları GİB'in güncel kod listesiyle karşılaştırın; kapatılan tanım yeni faturada seçilemez, eski faturalar etkilenmez." />
      <div className="grid g3">
        <Card title="KDV oranları">
          <Table head={["Oran", "Durum", ""]}>
            {pick("KDV").map((r) => <tr key={r.id}><td>%{n(r.rate ?? r.code)}</td><td>{r.active ? <Badge kind="ok">Açık</Badge> : <span className="small muted">Kapalı</span>}</td><td className="r">{toggle(r.id, r.active)}</td></tr>)}
          </Table>
          <KeepForm action={saveTaxCode} className="inline" style={{ marginTop: 8 }}>
            <input type="hidden" name="kind" value="KDV" />
            <NumInput kind="rate" name="rate" min="0" max="100" placeholder="Oran %" required style={{ width: 100 }} aria-label="KDV oranı" />
            <Submit className="sm">Ekle</Submit>
          </KeepForm>
        </Card>
        <Card title="Tevkifat kodları">
          <Table head={["Kod", "Açıklama", "Oran", ""]}>
            {pick("TEVKIFAT").map((r) => <tr key={r.id} className={r.active ? "" : "muted"}><td><b>{r.code}</b></td><td className="small">{r.name}</td><td>{fracText(n(r.rate))}</td><td className="r">{toggle(r.id, r.active)}</td></tr>)}
          </Table>
          <KeepForm action={saveTaxCode} className="inline" style={{ marginTop: 8, flexWrap: "wrap" }}>
            <input type="hidden" name="kind" value="TEVKIFAT" />
            <input name="code" placeholder="Kod" required style={{ width: 70 }} aria-label="Tevkifat kodu" />
            <input name="name" placeholder="Açıklama" required style={{ width: 180 }} />
            <input name="num" type="number" min="1" max="100" placeholder="Pay" required style={{ width: 60 }} aria-label="Pay" />/
            <input name="den" type="number" min="1" max="100" defaultValue={10} style={{ width: 60 }} aria-label="Payda" />
            <Submit className="sm">Kaydet</Submit>
          </KeepForm>
        </Card>
        <Card title="KDV istisna kodları">
          <Table head={["Kod", "Açıklama", ""]}>
            {pick("ISTISNA").map((r) => <tr key={r.id} className={r.active ? "" : "muted"}><td><b>{r.code}</b></td><td className="small">{r.name}</td><td className="r">{toggle(r.id, r.active)}</td></tr>)}
          </Table>
          <KeepForm action={saveTaxCode} className="inline" style={{ marginTop: 8, flexWrap: "wrap" }}>
            <input type="hidden" name="kind" value="ISTISNA" />
            <input name="code" placeholder="Kod" required style={{ width: 70 }} aria-label="İstisna kodu" />
            <input name="name" placeholder="Açıklama" required style={{ width: 200 }} />
            <Submit className="sm">Kaydet</Submit>
          </KeepForm>
        </Card>
      </div>
      <Card title="Fatura çıktısı">
        <p className="small muted">Şablon, yazı boyutu, renk, logo, sütunlar, banka hesapları ve e-Fatura görünümü (XSLT) <Link href="/ayarlar/fatura-tasarimi">Fatura tasarımı</Link> sayfasında.</p>
      </Card>
    </>
  );
}
