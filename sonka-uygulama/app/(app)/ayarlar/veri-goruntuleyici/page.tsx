import Link from "next/link";
import { requireViewer } from "@/lib/viewerAuth";
import { audit } from "@/lib/audit";
import { listTables, readonlyUrl } from "@/lib/dbViewer";
import { PageHead, Card, Table } from "@/components/ui";
import { tableLabel } from "@/lib/tableLabels";
import { getSetting } from "@/lib/settings";
import { saveDbPanel } from "@/app/actions/dbPanel";
import { Submit } from "@/components/client";

export const dynamic = "force-dynamic";

export default async function VeriGoruntuleyici({ searchParams }: { searchParams: Promise<{ ara?: string }> }) {
  const me = await requireViewer();
  const sp = await searchParams;
  const term = (sp.ara ?? "").trim().toLocaleLowerCase("tr-TR");
  const [all, panel] = await Promise.all([listTables(), getSetting<{ url: string; label?: string } | null>("db.panel", null)]);
  const list = term ? all.filter((t) => t.name.toLocaleLowerCase("tr-TR").includes(term) || tableLabel(t.name).toLocaleLowerCase("tr-TR").includes(term)) : all;
  await audit(me, "VIEW", "DataViewer", { label: "Veri görüntüleyici açıldı (tablo listesi)" });
  return (
    <>
      <PageHead title="Veri görüntüleyici" sub="Veritabanındaki tablolar ve kayıtlar, yalnız okuma. Hiçbir kayıt buradan değiştirilemez. Şifre, anahtar ve kod gibi gizli alanlar gösterilmez. Her açılış İşlem geçmişine yazılır.">
        <Link href="/ayarlar/veri-goruntuleyici/sorgu" className="btn">Sorgu ekranı{readonlyUrl() ? "" : " (kapalı)"}</Link>
      </PageHead>
      <Card>
        <form className="inline" method="get">
          <input name="ara" defaultValue={sp.ara ?? ""} placeholder="Tablo ara (ör. müşteri, Invoice)" />
          <button type="submit">Ara</button>
        </form>
        <Table head={["Tablo", "Açıklama", <span key="r" className="r">Kayıt (yaklaşık)</span>, <span key="c" className="r">Sütun</span>]}>
          {list.map((t) => (
            <tr key={t.name}>
              <td><Link href={`/ayarlar/veri-goruntuleyici/${encodeURIComponent(t.name)}`}>{t.name}</Link></td>
              <td className="small muted">{tableLabel(t.name)}</td>
              <td className="r">{t.rows.toLocaleString("tr-TR")}</td>
              <td className="r small">{t.cols.length}{t.cols.some((c) => c.hidden) ? ` (${t.cols.filter((c) => c.hidden).length} gizli)` : ""}</td>
            </tr>
          ))}
        </Table>
      </Card>
      <Card title="phpMyAdmin bağlantısı" id="panel">
        <p className="small muted">Hosting panelindeki phpMyAdmin'in adresini yazın (gcPanel / cPanel'de phpMyAdmin'i açınca tarayıcının adres çubuğundaki adres); Veritabanı ve yedek sayfasında yalnız süper yöneticiye bir düğme olarak görünür. Boş bırakılırsa düğme görünmez. phpMyAdmin'e giriş hosting panelinin kendi şifresiyle yapılır.</p>
        <form action={saveDbPanel} className="form-grid">
          <label className="f wide">Panel adresi<input name="url" type="url" placeholder="https://..." defaultValue={panel?.url ?? ""} /></label>
          <label className="f">Görünen ad (isteğe bağlı)<input name="label" placeholder="phpMyAdmin" defaultValue={panel?.label ?? ""} maxLength={60} /></label>
          <div className="wide"><Submit className="primary">Kaydet</Submit></div>
        </form>
      </Card>
    </>
  );
}
