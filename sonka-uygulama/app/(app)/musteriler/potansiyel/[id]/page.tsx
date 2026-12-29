import { FEATURES } from "@/lib/features";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt, showPhone } from "@/lib/format";
import { pbxInfo } from "@/lib/pbx";
import { LEAD_RESULTS, LEAD_STATUS } from "@/lib/lead";
import { PageHead, Card, F, Table, Empty } from "@/components/ui";
import { Submit } from "@/components/client";
import { leadNote, leadResult, reassignLead } from "@/app/actions/leads";
import { clickToCall } from "@/app/actions/pbx";
import { KeepForm } from "@/components/keep-form";

export default async function PotansiyelFirma({ params }: { params: Promise<{ id: string }> }) {
  const u = await requirePerm("leads.callOwn", "leads.manage");
  const { id } = await params;
  const l = await db.lead.findUnique({ where: { id }, include: { list: { select: { name: true } }, activities: { orderBy: { createdAt: "desc" } } } });
  if (!l) notFound();
  const manage = can(u, "leads.manage");
  if (!manage && l.assigneeId !== u.id) redirect("/yetkisiz");
  const [{ active }, users, known] = await Promise.all([
    pbxInfo(),
    db.user.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    db.customer.findFirst({ where: { deletedAt: null, OR: [{ phone: l.phone }, { phone2: l.phone }] }, select: { id: true, name: true } }),
  ]);
  const phones = [l.phone, ...(l.otherPhones ?? "").split(/[,;/]/).map((x) => x.replace(/\D/g, "").replace(/^0/, "")).filter((x) => x.length === 10 && x !== l.phone)];
  const uname = (x: string | null) => users.find((y) => y.id === x)?.name ?? "—";
  return (
    <>
      <PageHead title={l.companyName} sub={`${l.list.name} · ${LEAD_STATUS[l.status]} · ${l.attempts} deneme`}>
        <Link className="btn" href="/musteriler/potansiyel">Listeye dön</Link>
      </PageHead>
      <div className="grid g2">
        <Card title="Firma">
          <div className="form-grid">
            {phones.map((p) => (
              <F key={p} label="Telefon">
                <span className="inline">{showPhone(p)} <a className="btn sm" href={`tel:0${p}`}>Telefondan ara</a> <a className="btn sm" target="_blank" rel="noreferrer" href={`https://wa.me/90${p}`}>WhatsApp</a>
                  {FEATURES.santral && active ? <KeepForm action={clickToCall}><input type="hidden" name="number" value={p} /><Submit className="sm">Santralden ara</Submit></KeepForm> : null}</span>
              </F>
            ))}
            {l.category ? <F label="Kategori"><span>{l.category}</span></F> : null}
            {l.email ? <F label="E-posta"><span>{l.email}</span></F> : null}
            {l.website ? <F label="Web sitesi"><span>{l.website}</span></F> : null}
            <F label="Adres" wide><span>{[l.address, l.neighborhood, l.district, l.province].filter(Boolean).join(", ") || "—"}</span></F>
            {known ? <F label="Kayıtlı müşteri" wide><Link href={`/musteriler/${known.id}`}>{known.name}</Link></F> : null}
            {l.customerId && !known ? <F label="Müşteri kaydı" wide><Link href={`/musteriler/${l.customerId}`}>Müşteri kartı</Link></F> : null}
          </div>
        </Card>
        <Card title="Arama sonucu">
          <KeepForm action={leadResult} className="form-grid">
            <input type="hidden" name="id" value={l.id} /><input type="hidden" name="next" value="1" />
            <F label="Sonuç"><select name="result" required defaultValue=""><option value="" disabled>Seçin</option>{LEAD_RESULTS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></F>
            <F label="Tekrar ara (tarih / saat)"><input type="datetime-local" name="callbackAt" /></F>
            <F label="Randevu (tarih / saat)"><input type="datetime-local" name="appointmentAt" /></F>
            <F label="Görüşme notu" wide><textarea name="note" rows={2} /></F>
            <div className="wide"><Submit className="primary">Kaydet ve sıradakine geç</Submit></div>
          </KeepForm>
          <p className="small muted">Randevu oluştur: müşteri kaydı açılır (telefonu kayıtlı müşteri varsa ona bağlanır) ve randevu arayanın Görevlerim listesine düşer. Müşteri olarak kaydet: müşteri kartına gider. Sonuç sonradan değiştirilebilir.</p>
          <KeepForm action={leadNote} className="inline" style={{ marginTop: 8 }}><input type="hidden" name="id" value={l.id} /><input name="note" placeholder="Not" /><Submit className="sm">Yalnızca not ekle</Submit></KeepForm>
        </Card>
      </div>
      {manage ? (
        <Card title="Arayan">
          <KeepForm action={reassignLead} className="inline"><input type="hidden" name="id" value={l.id} /><select name="assigneeId" defaultValue={l.assigneeId ?? ""}><option value="">Kimseye verilmemiş</option>{users.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select><Submit className="sm">Değiştir</Submit></KeepForm>
        </Card>
      ) : null}
      <Card title="Geçmiş">
        {l.activities.length === 0 ? <Empty>Henüz arama yok.</Empty> : (
          <Table head={["Tarih", "Kim", "Sonuç", "Not"]}>
            {l.activities.map((a) => <tr key={a.id}><td>{dt(a.createdAt)}</td><td>{uname(a.userId)}</td><td>{a.result ? LEAD_STATUS[a.result] : "Not"}</td><td className="small">{a.note ?? ""}</td></tr>)}
          </Table>
        )}
      </Card>
    </>
  );
}
