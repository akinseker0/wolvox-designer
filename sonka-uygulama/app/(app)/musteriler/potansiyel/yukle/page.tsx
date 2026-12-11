import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { staffWhere } from "@/lib/wo";
import { PageHead, Card, F, Stub } from "@/components/ui";
import { Submit } from "@/components/client";
import { uploadLeads } from "@/app/actions/leads";

export default async function PotansiyelYukle() {
  await requirePerm("leads.manage");
  const users = await db.user.findMany({ where: { ...staffWhere("staff.sales"), isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true } });
  return (
    <>
      <PageHead title="Excel yükle" sub="Arama listesini yükleyin ve arayacak kişilere eşit dağıtın.">
        <Link className="btn" href="/musteriler/potansiyel">Potansiyel müşteriler</Link>
      </PageHead>
      <Stub>Sonka .xlsx kabul ediyor; kopya şimdilik CSV okuyor. Excel'de “CSV (noktalı virgülle ayrılmış)” olarak kaydedip yükleyin.</Stub>
      <Card>
        <form action={uploadLeads} className="form-grid">
          <F label="Dosya (.csv)" wide><input type="file" name="file" accept=".csv,text/csv" required /></F>
          <p className="wide small muted">Gerekli sütunlar: Firma adı (ya da Ad Soyad) ve Telefon. İsteğe bağlı: Kategori, Diğer telefonlar, E-posta, Web sitesi, Adres, Mahalle, İlçe, İl, Enlem, Boylam.</p>
          <F label="Liste adı (boşsa dosya adı)"><input name="name" /></F>
          <div className="wide">
            <b className="small">Kimler arayacak?</b> <span className="small muted">Rolünde “Satış temsilcisi” işaretli personel; birden çok seçilirse eşit bölünür.</span>
            <div className="inline">{users.map((x) => <label key={x.id} className="inline"><input type="checkbox" name="assignees" value={x.id} /> {x.name}</label>)}</div>
          </div>
          <p className="wide small muted">Atlananlar: geçersiz telefon, dosyada tekrar eden numara, başka listede hâlâ bekleyen numara.</p>
          <div className="wide"><Submit className="primary">Yükle ve dağıt</Submit></div>
        </form>
      </Card>
    </>
  );
}
