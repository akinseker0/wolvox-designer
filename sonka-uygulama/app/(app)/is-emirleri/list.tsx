import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm, can, seesMoney } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, isoDate, nbsp, tl } from "@/lib/format";
import { getSetting } from "@/lib/settings";
import { jl, jsonHas } from "@/lib/jsonList";
import { FEATURES } from "@/lib/features";
import { filterWhere, lateWhere, LISTS, technicians, visibleWhere, woStaff, type WoFilter } from "@/lib/wo";
import { PRIORITY_CHOICES, REQUEST_TYPE, isAcil } from "@/lib/service-core";
import { PageHead, Badge, WoBadge, INVOICE_FLAG } from "@/components/ui";
import { AutoSubmitDate, SelectAll, Submit, RememberWoList } from "@/components/client";
import { assignWorkOrder, bulkAssignWorkOrders, rescheduleWorkOrder, setWorkOrderPriority } from "@/app/actions/workorders";
import { KeepForm } from "@/components/keep-form";

const PAGE = 100;
const hm = (x: Date) => nbsp(new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(x));
const saat = (x: Date) => new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit" }).format(x);
const gun = (x: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(x);
/** [İNCELEME 36, 2026-12-29] randevu planlanan günle aynı günse tarih bir kez yazılır: yalnız saat */
const randevu = (w: { scheduledAt: Date | null; appointmentAt: Date | null; appointmentEnd: Date | null }) => {
  if (!w.appointmentAt) return "";
  const ayni = !!w.scheduledAt && gun(w.scheduledAt) === gun(w.appointmentAt);
  const son = w.appointmentEnd ? `–${gun(w.appointmentEnd) === gun(w.appointmentAt) ? saat(w.appointmentEnd) : hm(w.appointmentEnd)}` : "";
  return nbsp((ayni ? saat(w.appointmentAt) : hm(w.appointmentAt)) + son);
};

export async function WoList({ listKey, searchParams }: { listKey: string; searchParams: Promise<WoFilter & { sayfa?: string }> }) {
  const u = await requirePerm("workorders.viewAll", "workorders.own");
  const list = LISTS[listKey];
  if (!list) notFound();
  const f = await searchParams;
  const page = Math.max(1, Number(f.sayfa) || 1);
  const vis = visibleWhere(u);
  const fw = filterWhere(f);
  const where = { AND: [vis, fw, list.statuses ? { status: { in: list.statuses } } : {}, list.late ? lateWhere() : {}, list.acil ? { priority: "ACIL" as const } : {}] };
  // [MÜŞTERİ 2026-12-25] aynı günün işleri saat sırasıyla
  const order = f.sira === "oncelik" ? [{ priority: "asc" as const }, { scheduledAt: "asc" as const }, { appointmentAt: "asc" as const }]
    : f.sira === "randevu" ? [{ appointmentAt: "asc" as const }, { scheduledAt: "asc" as const }]
    : listKey === "acil" ? [{ scheduledAt: "asc" as const }, { appointmentAt: "asc" as const }, { createdAt: "asc" as const }]
    : listKey === "atanan" || listKey === "merkez" || listKey === "ertelenen" || listKey === "geciken" ? [{ priority: "asc" as const }, { scheduledAt: "asc" as const }, { appointmentAt: "asc" as const }] : [{ createdAt: "desc" as const }];
  const [rows, rawCount, counts, lateCount, acilCount, techs, services, partners, districts, company, staff] = await Promise.all([
    db.workOrder.findMany({
      where, take: PAGE, skip: (page - 1) * PAGE,
      orderBy: order,
      include: { customer: { select: { id: true, name: true, phone: true } }, service: { select: { name: true, needsTargetAddress: true } }, address: { select: { district: true } }, partner: { select: { name: true } }, technician: { select: { id: true, name: true } } },
    }),
    db.workOrder.count({ where }),
    db.workOrder.groupBy({ by: ["status"], where: { AND: [vis, fw] }, _count: true }),
    db.workOrder.count({ where: { AND: [vis, fw, lateWhere()] } }),
    db.workOrder.count({ where: { AND: [vis, fw, { status: { in: LISTS.acil.statuses! }, priority: "ACIL" }] } }),
    technicians(),
    db.service.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    FEATURES.partner ? db.partner.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }) : Promise.resolve([]),
    db.customerAddress.findMany({ where: { deletedAt: null }, distinct: ["district"], select: { district: true }, orderBy: { district: "asc" } }),
    getSetting<string>("companyName", "Firma"),
    can(u, "workorders.viewAll") ? woStaff() : Promise.resolve([] as { id: string; name: string; isActive: boolean }[]),
  ]);
  const count = rawCount;
  const cnt = (k: string) => (k === "geciken" ? lateCount : k === "acil" ? acilCount : k === "tum" ? counts.reduce((s, c) => s + c._count, 0) : counts.filter((c) => LISTS[k].statuses!.includes(c.status)).reduce((s, c) => s + c._count, 0));
  const qs = new URLSearchParams(Object.entries(f).filter(([k, v]) => v && k !== "sayfa") as [string, string][]).toString();
  const assign = can(u, "workorders.assign");
  const plan = can(u, "workorders.edit", "workorders.assign");
  const canPrio = can(u, "workorders.edit");
  const inv = can(u, "invoice.draft", "invoice.issue");
  // [Müşteri isteği, 2026-12-17] "+ Fatura" işaretleme yerine biten işte doğrudan "Fatura kes"
  const canDraftInv = can(u, "invoice.draft", "invoice.issue");
  const money = seesMoney(u); // [MÜŞTERİ 2026-12-25] teknisyen tutar ve fatura sütununu görmez
  // [MÜŞTERİ 2026-12-28] işin açık fatura taslağı varsa "Faturalandır" ikinci taslak açmaz, o taslağı açar
  const billable = canDraftInv && money ? rows.filter((w) => w.invoiceStatus !== "ISSUED" && (w.status === "DONE" || w.status === "COMPLETED")).map((w) => w.id) : [];
  const drafts = billable.length ? await db.invoice.findMany({ where: { status: "DRAFT", docType: null, OR: billable.map((id) => ({ workOrderIds: jsonHas(id) })) }, select: { id: true, workOrderIds: true } }) : [];
  const draftOf = (id: string) => drafts.find((x) => jl(x.workOrderIds).includes(id))?.id;
  const bulk = assign || inv;
  const digerSayi = [f.ilce, FEATURES.partner ? f.grup : undefined, f.oncelik, f.tur, f.sira].filter(Boolean).length;
  const pages = Math.ceil(count / PAGE);
  return (
    <>
      <RememberWoList />
      <PageHead title="Servisler" sub={list.title}>
        <Link className="btn" href={`/is-emirleri/harita${qs ? "?" + qs : ""}`}>Harita</Link>
        <Link className="btn" href={`/is-emirleri/takvim${qs ? "?" + qs : ""}`}>Takvim</Link>
        {can(u, "workorders.create") ? <Link className="btn" href="/is-emirleri/toplu">Toplu ekle (Excel)</Link> : null}
        {can(u, "workorders.export") ? <a className="btn" href={`/is-emirleri/disa-aktar?liste=${listKey}${qs ? "&" + qs : ""}`}>Excel&apos;e aktar ({count})</a> : null}
        {can(u, "workorders.create") ? <Link className="btn primary" href="/is-emirleri/yeni">Servis aç</Link> : null}
      </PageHead>
      <div className="tabs">
        {Object.entries(LISTS).filter(([k, l]) => !l.hidden || k === listKey).map(([k, l]) => (
          <Link key={k} href={`/is-emirleri/${k}${qs ? "?" + qs : ""}`} className={k === listKey ? "on" : ""}>{l.title.replace("Tüm servisler", "Tümü")} <span className="count">{cnt(k)}</span></Link>
        ))}
      </div>
      {/* [İNCELEME 36, 2026-12-29] sık kullanılan 4 süzgeç açıkta (arama, tarih aralığı, personel, servis türü); gerisi "Diğer"de, biri kullanılıyorsa açık gelir */}
      <form className="card" method="get">
        <div className="inline">
          <input name="q" defaultValue={f.q ?? ""} placeholder="Müşteri adı, tel, servis no, servis türü" style={{ minWidth: 220 }} />
          <select name="tarih" defaultValue={f.tarih ?? ""}><option value="">Tarih: hepsi</option><option value="kayit">Kayıt tarihi</option><option value="bitis">Bittiği tarih</option><option value="plan">Planlanan teslim</option><option value="randevu">Randevu</option></select>
          <input type="date" name="bas" defaultValue={f.bas ?? ""} title="Başlangıç" />
          <input type="date" name="bit" defaultValue={f.bit ?? ""} title="Bitiş" />
          {can(u, "workorders.viewAll") ? <select name="personel" defaultValue={f.personel ?? (f.atanan === "NONE" ? "NONE" : f.atanan) ?? ""} title="Serviste personel ya da satıcı olarak yer alan personel"><option value="">Personel: hepsi</option><option value="NONE">Atanmamış (merkez)</option>{staff.map((t) => <option key={t.id} value={t.id}>{t.name}{t.isActive ? "" : " (ayrıldı)"}</option>)}</select> : null}
          <select name="hizmet" defaultValue={f.hizmet ?? ""}><option value="">Servis türü</option>{services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
          <button>Filtrele</button>
          <Link className="btn" href={`/is-emirleri/${listKey}`}>Temizle</Link>
        </div>
        <details open={digerSayi > 0} style={{ marginTop: 8 }}>
          <summary className="small">Diğer süzgeçler (ilçe, öncelik, talep türü, sıra){digerSayi ? ` · ${digerSayi} seçili` : ""}</summary>
          <div className="inline" style={{ marginTop: 8 }}>
            <select name="ilce" defaultValue={f.ilce ?? ""}><option value="">İlçe</option>{districts.map((x) => <option key={x.district}>{x.district}</option>)}</select>
            {FEATURES.partner ? <select name="grup" defaultValue={f.grup ?? ""}><option value="">Müşteri grubu</option><option value="SELF">{company}</option>{partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select> : null}
            <select name="oncelik" defaultValue={f.oncelik ?? ""}><option value="">Öncelik</option>{Object.entries(PRIORITY_CHOICES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            <select name="tur" defaultValue={f.tur ?? ""}><option value="">Talep türü</option>{Object.entries(REQUEST_TYPE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            <select name="sira" defaultValue={f.sira ?? ""}><option value="">Sıra: varsayılan</option><option value="oncelik">Önce acil olanlar</option><option value="randevu">Randevu saatine göre</option></select>
          </div>
        </details>
      </form>

      {bulk ? (
        <KeepForm id="bulk" action={bulkAssignWorkOrders} className="card inline small">
          <b>Seçilenler:</b>
          {assign ? <>
            <select name="technicianId" defaultValue=""><option value="">Personel seçin</option>{techs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
            <Submit className="sm" name="mode" value="assign">Seçilenleri ata</Submit>
            <Submit className="sm" name="mode" value="center">Merkez havuzu / Merkeze geri al</Submit>
          </> : null}
          {/* Seçilen yapılmış servisler aynı müşterinin ise tek fatura taslağı açılır (/fatura/yeni?is=…) */}
          {inv ? <button className="btn sm" formAction="/fatura/yeni" formMethod="get" formNoValidate>Seçilenleri faturalandır</button> : null}
        </KeepForm>
      ) : null}

      {/* [2026-12-29 ekran incelemesi 8/13] wo-list: 1366'da Tutar, Fatura, Detay sığar; telefonda her hücrede sütun adı (data-label) */}
      <div className="card" style={{ padding: 0, overflowX: "auto" }}>
        <table data-sort="" className="wo-list stack">
          <thead>
            <tr>
              {bulk ? <th><SelectAll form="bulk" /></th> : null}
              <th>Servis no</th><th>Müşteri</th><th>Servis türü</th><th>İlçe</th>{FEATURES.partner ? <th>Firma</th> : null}<th>Plan</th><th>Personel</th><th>Durum</th>{money ? <><th className="r">Tutar</th><th>Fatura</th></> : null}<th></th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? <tr><td colSpan={FEATURES.partner ? 12 : 11} className="empty">{listKey === "tum" && !qs ? <>Henüz servis yok. Arıza, bakım ya da kurulum gibi her ziyaret bir servis olarak açılır.<div className="empty-add"><Link className="btn" href="/is-emirleri/yeni">İlk servisi aç</Link></div></> : "Bu listede servis yok."}</td></tr> : rows.map((w) => {
              const open = ["CENTER", "ASSIGNED", "POSTPONED"].includes(w.status);
              const billable = (w.status === "DONE" || w.status === "COMPLETED") && (w.invoiceStatus === "NONE" || w.invoiceStatus === "PENDING");
              return (
                <tr key={w.id}>
                  {bulk ? <td>{(assign && open) || (inv && billable) ? <input type="checkbox" name={assign && open ? "ids" : "is"} value={w.id} form="bulk" /> : null}</td> : null}
                  <td data-label="Servis no"><Link href={`/is-emirleri/${w.id}`}>#{w.orderNo}</Link></td>
                  <td data-label="Müşteri"><Link href={`/musteriler/${w.customer.id}`}>{w.customer.name}</Link></td>
                  <td data-label="Servis türü">{isAcil(w.priority) ? <><Badge kind="CANCELLED">Acil</Badge> </> : null}{w.service.name}{w.requestType !== "TALEP" ? <span className="small muted"> · {REQUEST_TYPE[w.requestType] ?? ""}</span> : null}{w.service.needsTargetAddress ? <> <Badge kind="CANCELLED">Nakil</Badge></> : null}</td>
                  <td data-label="İlçe">{w.address?.district ?? "—"}</td>
                  {FEATURES.partner ? <td data-label="Firma">{w.partner?.name ?? company}</td> : null}
                  <td data-label="Plan">{plan && open ? (
                    <KeepForm action={rescheduleWorkOrder}><input type="hidden" name="id" value={w.id} /><AutoSubmitDate name="scheduledAt" defaultValue={isoDate(w.scheduledAt)} /></KeepForm>
                  ) : d(w.scheduledAt)}{w.appointmentAt ? <b className="wo-time"> {randevu(w)}</b> : null}</td>
                  <td data-label="Personel">{assign && open ? (
                    <KeepForm action={assignWorkOrder} className="inline">
                      <input type="hidden" name="id" value={w.id} />
                      <select name="technicianId" defaultValue={w.technicianId ?? ""}><option value="">Atanmamış (merkez)</option>{techs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
                      <Submit className="sm">✓</Submit>
                    </KeepForm>
                  ) : w.technician?.name ?? "—"}</td>
                  <td data-label="Durum"><WoBadge status={w.status} /></td>
                  {money ? <>
                  <td className="r" data-label="Tutar">{tl(w.totalAmount)}</td>
                  <td data-label="Fatura">{canDraftInv && w.invoiceStatus !== "ISSUED" && (w.status === "DONE" || w.status === "COMPLETED") && Number(w.totalAmount) > 0 ? (
                    (() => { const dr = draftOf(w.id); return dr ? <Link className="btn sm" href={`/fatura/${dr}`}>Taslağı aç</Link> : <Link className="btn sm" href={`/fatura/yeni?is=${w.id}`}>Faturalandır</Link>; })()
                  ) : w.invoiceStatus === "NONE" ? <span className="muted small">—</span> : <Badge kind={w.invoiceStatus === "ISSUED" ? "COMPLETED" : "POSTPONED"}>{INVOICE_FLAG[w.invoiceStatus]}</Badge>}</td>
                  </> : null}
                  <td><div className="inline">{canPrio && open ? (
                    <KeepForm action={setWorkOrderPriority} className="inline"><input type="hidden" name="id" value={w.id} /><input type="hidden" name="priority" value={isAcil(w.priority) ? "NORMAL" : "ACIL"} /><Submit className={isAcil(w.priority) ? "sm" : "sm danger"}>{isAcil(w.priority) ? "Acil değil" : "Acil yap"}</Submit></KeepForm>
                  ) : null}<Link className="btn sm" href={`/is-emirleri/${w.id}`}>Detay</Link></div></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="small muted" style={{ padding: 8 }}>
          {count} kayıt
          {pages > 1 ? <> · Sayfa {page}/{pages} {page > 1 ? <Link href={`?${qs}${qs ? "&" : ""}sayfa=${page - 1}`}>‹ Önceki</Link> : null} {page < pages ? <Link href={`?${qs}${qs ? "&" : ""}sayfa=${page + 1}`}>Sonraki ›</Link> : null}</> : null}
        </div>
      </div>
    </>
  );
}
