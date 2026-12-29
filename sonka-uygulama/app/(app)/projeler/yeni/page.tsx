import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card } from "@/components/ui";
import { Submit } from "@/components/client";
import { CustomerPick } from "@/components/customer-pick";
import { showPhone, isoDate } from "@/lib/format";
import { createProject } from "@/app/actions/projects";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

export default async function YeniProje({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("projects.manage");
  const sp = await searchParams;
  const c = sp.customerId ? await db.customer.findFirst({ where: { id: sp.customerId, deletedAt: null } }) : null;
  const users = c ? await db.user.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }) : [];
  return (
    <>
      <PageHead title="Yeni proje" sub="Müşteriyi seçin, proje adını yazın. Malzeme, masraf, satış ve tahsilat proje sayfasından eklenir."><Link className="btn" href="/projeler">Listeye dön</Link></PageHead>
      <Card title="Ana müşteri">
        {c ? (
          <div className="row-between">
            <span><b><Link href={`/musteriler/${c.id}`}>{c.name}</Link></b> <span className="small muted">{[c.customerNo ? `No ${c.customerNo}` : "", showPhone(c.phone)].filter(Boolean).join(" · ")}</span></span>
            <Link className="btn sm" href="/projeler/yeni">Değiştir</Link>
          </div>
        ) : <CustomerPick path="/projeler/yeni" q={sp.mq} />}
      </Card>
      {c ? (
        <Card title="Proje">
          <KeepForm action={createProject} className="form-grid">
            <input type="hidden" name="customerId" value={c.id} />
            <label className="f wide">Proje adı<input name="name" placeholder="Ör. Antalya otel tesisat işi" required /></label>
            <label className="f">Başlangıç tarihi<input type="date" name="startDate" defaultValue={isoDate(new Date())} required /></label>
            <label className="f">Sözleşme bedeli (₺, KDV dahil, isteğe bağlı)<NumInput kind="money" name="contractAmount" min="0" /></label>
            <details className="wide">
              <summary className="small">Diğer bilgiler (proje kodu, sorumlu, bitiş tarihi, detaylar)</summary>
              <div className="form-grid" style={{ marginTop: 8 }}>
                <label className="f">Proje kodu<input name="code" maxLength={30} placeholder="Boşsa sıradaki numara verilir" /></label>
                <label className="f">Sorumlu<select name="managerId" defaultValue=""><option value="">Seçilmedi</option>{users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></label>
                <label className="f">Bitiş tarihi<input type="date" name="endDate" /></label>
                <label className="f wide">Proje detayları<textarea name="description" rows={4} placeholder="Yapılacak işler, adres, yetkili kişi, notlar…" /></label>
              </div>
            </details>
            <div className="wide actions"><Link className="btn" href="/projeler">Vazgeç</Link><Submit>Projeyi oluştur</Submit></div>
          </KeepForm>
        </Card>
      ) : <p className="muted small">Önce ana müşteriyi seçin.</p>}
    </>
  );
}
