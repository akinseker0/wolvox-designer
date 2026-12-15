import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { n } from "@/lib/format";
import { ensureTaxCodes } from "@/lib/taxCodes";
import { fracText } from "@/lib/invoiceCalc";
import { getSettings } from "@/lib/settings";
import { PageHead, Card, Table, Badge } from "@/components/ui";
import { Submit } from "@/components/client";
import { saveTaxCode, toggleTaxCode } from "@/app/actions/taxcodes";
import { saveInvoiceLook } from "@/app/actions/invoices";

export const metadata = { title: "Fatura tanımları" };

/** KDV oranları, tevkifat kodları, KDV istisna kodları ve fatura çıktısı görünümü. */
export default async function FaturaTanimlari() {
  await requirePerm("settings.general");
  await ensureTaxCodes();
  const [rows, banks, look] = await Promise.all([
    db.taxCode.findMany({ orderBy: [{ kind: "asc" }, { code: "asc" }] }),
    db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" }, iban: { not: null }, closedAt: null }, orderBy: { name: "asc" }, select: { id: true, name: true, currency: true, iban: true } }),
    getSettings(["invoice.pdfBanks", "invoice.pdfFooter", "invoice.pdfAccent", "invoice.pdfLogo"]),
  ]);
  const pick = (kind: string) => rows.filter((r) => r.kind === kind);
  const toggle = (id: string, active: boolean) => (
    <form action={toggleTaxCode} style={{ display: "inline" }}><input type="hidden" name="id" value={id} /><Submit className="sm">{active ? "Kapat" : "Aç"}</Submit></form>
  );
  const pdfBanks = Array.isArray(look["invoice.pdfBanks"]) ? (look["invoice.pdfBanks"] as string[]) : [];
  return (
    <>
      <PageHead title="Fatura tanımları" sub="Faturada seçilen KDV oranları, tevkifat ve istisna kodları. Kodları GİB'in güncel kod listesiyle karşılaştırın; kapatılan tanım yeni faturada seçilemez, eski faturalar etkilenmez." />
      <div className="grid g3">
        <Card title="KDV oranları">
          <Table head={["Oran", "Durum", ""]}>
            {pick("KDV").map((r) => <tr key={r.id}><td>%{n(r.rate ?? r.code)}</td><td>{r.active ? <Badge kind="ok">Açık</Badge> : <span className="small muted">Kapalı</span>}</td><td className="r">{toggle(r.id, r.active)}</td></tr>)}
          </Table>
          <form action={saveTaxCode} className="inline" style={{ marginTop: 8 }}>
            <input type="hidden" name="kind" value="KDV" />
            <input name="rate" type="number" step="0.01" min="0" max="100" placeholder="Oran %" required style={{ width: 100 }} aria-label="KDV oranı" />
            <Submit className="sm">Ekle</Submit>
          </form>
        </Card>
        <Card title="Tevkifat kodları">
          <Table head={["Kod", "Açıklama", "Oran", ""]}>
            {pick("TEVKIFAT").map((r) => <tr key={r.id} className={r.active ? "" : "muted"}><td><b>{r.code}</b></td><td className="small">{r.name}</td><td>{fracText(n(r.rate))}</td><td className="r">{toggle(r.id, r.active)}</td></tr>)}
          </Table>
          <form action={saveTaxCode} className="inline" style={{ marginTop: 8, flexWrap: "wrap" }}>
            <input type="hidden" name="kind" value="TEVKIFAT" />
            <input name="code" placeholder="Kod" required style={{ width: 70 }} aria-label="Tevkifat kodu" />
            <input name="name" placeholder="Açıklama" required style={{ width: 180 }} />
            <input name="num" type="number" min="1" max="100" placeholder="Pay" required style={{ width: 60 }} aria-label="Pay" />/
            <input name="den" type="number" min="1" max="100" defaultValue={10} style={{ width: 60 }} aria-label="Payda" />
            <Submit className="sm">Kaydet</Submit>
          </form>
        </Card>
        <Card title="KDV istisna kodları">
          <Table head={["Kod", "Açıklama", ""]}>
            {pick("ISTISNA").map((r) => <tr key={r.id} className={r.active ? "" : "muted"}><td><b>{r.code}</b></td><td className="small">{r.name}</td><td className="r">{toggle(r.id, r.active)}</td></tr>)}
          </Table>
          <form action={saveTaxCode} className="inline" style={{ marginTop: 8, flexWrap: "wrap" }}>
            <input type="hidden" name="kind" value="ISTISNA" />
            <input name="code" placeholder="Kod" required style={{ width: 70 }} aria-label="İstisna kodu" />
            <input name="name" placeholder="Açıklama" required style={{ width: 200 }} />
            <Submit className="sm">Kaydet</Submit>
          </form>
        </Card>
      </div>
      <Card title="Fatura çıktısı (PDF) görünümü">
        <p className="small muted">Sonka'nın bilgi amaçlı fatura PDF'i. Resmi e-Fatura / e-Arşiv görünümü entegratörün şablonudur; logo ve özel tasarım için entegratör portalına şablon (XSLT) yüklenir.</p>
        <form action={saveInvoiceLook} className="form-grid">
          <label className="f">Başlık rengi<input type="color" name="accent" defaultValue={String(look["invoice.pdfAccent"] ?? "#1f4e79")} /></label>
          <label className="f">Logo<select name="logo" defaultValue={String(look["invoice.pdfLogo"] ?? "sol")}><option value="sol">Solda göster</option><option value="yok">Gösterme</option></select></label>
          <label className="f wide">Alt not<input name="footer" maxLength={300} defaultValue={String(look["invoice.pdfFooter"] ?? "")} placeholder="Boşsa: bilgilendirme amaçlı olduğu yazılır" /></label>
          <fieldset className="f wide"><legend>Faturada gösterilecek banka hesapları</legend>
            {banks.length ? banks.map((b) => <label key={b.id} className="small" style={{ display: "block" }}><input type="checkbox" name="banks" value={b.id} defaultChecked={pdfBanks.length ? pdfBanks.includes(b.id) : false} /> {b.name} · {b.currency}</label>) : <span className="small muted">IBAN'lı banka hesabı yok (Ayarlar &gt; Banka ve POS).</span>}
            <span className="small muted">Hiçbiri seçilmezse varsayılan TL hesabı yazılır.</span>
          </fieldset>
          <div className="actions wide"><Submit className="primary">Kaydet</Submit></div>
        </form>
      </Card>
    </>
  );
}
