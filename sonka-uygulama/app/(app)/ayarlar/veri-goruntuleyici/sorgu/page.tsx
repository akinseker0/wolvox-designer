import Link from "next/link";
import { requireViewer } from "@/lib/viewerAuth";
import { audit } from "@/lib/audit";
import { ensureReadonlyRole, QueryError, viewerSchema } from "@/lib/dbViewer";
import { PageHead, Card } from "@/components/ui";
import { QueryBox } from "./query-box";

export const dynamic = "force-dynamic";

export default async function Sorgu() {
  const me = await requireViewer();
  let problem = "";
  // [MYSQL] Bu sürümde sorgu ekranı kapalı; nedenini ensureReadonlyRole söyler
  try { await ensureReadonlyRole(); }
  catch (e) { problem = e instanceof QueryError ? e.message : `Sorgu ekranı açılamadı: ${(e as Error).message.split("\n")[0].slice(0, 200)}`; }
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
        <p className="small muted">Tablo ve sütun adlarını listedeki gibi yazın, isterseniz ters tırnakla (ör. `Customer`.`name`). Aramada büyük / küçük harf ve İ/ı fark etmez. Aynı adlı iki sütuna AS ile farklı ad verin. Gizli sütunlar listede yok ve sorguda adıyla kullanılamaz.</p>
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
