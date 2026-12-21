import Link from "next/link";
import { requireViewer } from "@/lib/viewerAuth";
import { audit } from "@/lib/audit";
import { ensureReadonlyRole, QueryError, readonlyUrl, viewerSchema } from "@/lib/dbViewer";
import { PageHead, Card } from "@/components/ui";
import { QueryBox } from "./query-box";

export const dynamic = "force-dynamic";

export default async function Sorgu() {
  const me = await requireViewer();
  let problem = "";
  if (!readonlyUrl()) problem = "Sorgu ekranı kapalı: sunucuda READONLY_DATABASE_URL tanımlı değil. README → Veri görüntüleyici bölümündeki adımlarla yalnız okuma yetkili bir veritabanı kullanıcısı açıp adresini .env'e yazın.";
  else {
    try { await ensureReadonlyRole(); }
    catch (e) { problem = e instanceof QueryError ? e.message : `Sorgu kullanıcısı hazırlanamadı: ${(e as Error).message.split("\n")[0].slice(0, 200)}`; }
  }
  const schema = await viewerSchema();
  await audit(me, "VIEW", "DataViewer", { label: "Veri görüntüleyici: sorgu ekranı açıldı" });
  return (
    <>
      <PageHead title="Sorgu ekranı" sub="Yalnız okuma: kayıt ekleme, değiştirme ve silme yapılamaz. Sorgu 10 saniyede biterse sonuç gelir, en çok 500 satır gösterilir. Gizli alanlar (şifre, anahtar, kod) okunamaz. Her sorgu İşlem geçmişine yazılır.">
        <Link href="/ayarlar/veri-goruntuleyici" className="btn">Tablolar</Link>
      </PageHead>
      {problem ? <div className="warnbox">{problem}</div> : null}
      <Card><QueryBox enabled={!problem} /></Card>
      <Card title="Tablolar ve sütunlar">
        <p className="small muted">Tablo ve sütun adlarını çift tırnakla yazın (ör. &quot;Customer&quot;.&quot;name&quot;). Aynı adlı iki sütuna AS ile farklı ad verin. Gizli sütunlar listede yok.</p>
        <div className="small" style={{ columns: "320px", columnGap: 24 }}>
          {Object.entries(schema).map(([t, cols]) => (
            <details key={t} style={{ breakInside: "avoid" }}>
              <summary><b>{t}</b></summary>
              <span className="muted">{cols.filter((c) => !c.hidden && !(t === "Setting" && c.n === "value")).map((c) => `${c.n} (${c.t})`).join(", ")}</span>
            </details>
          ))}
        </div>
      </Card>
    </>
  );
}
