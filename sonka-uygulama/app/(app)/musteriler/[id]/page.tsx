import { FEATURES } from "@/lib/features";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm, can } from "@/lib/auth";
import { listsFor } from "@/lib/pricing";
import { db } from "@/lib/db";
import { sellers } from "@/lib/wo";
import { receivables } from "@/lib/ledger";
import { cariText, customerBalance } from "@/lib/cari-core";
import { cariStatement } from "@/lib/cari-statement";
import { docHref } from "@/lib/cariMovements";
import { addMonths, d, dt, isoDate, n, showPhone, tl } from "@/lib/format";
import { getSetting } from "@/lib/settings";
import { PageHead, Card, Table, WoBadge, Empty, Badge, F } from "@/components/ui";
import { Submit } from "@/components/client";
import { PinPicker } from "@/components/map";
import { AddressFields, addressLine } from "@/components/address";
import {
  addCustomerDevice, addCustomerNote, deleteCustomerNote,
  removeCustomerAddress, saveAddressPin, locateAddress, setPrimaryAddress, updateCustomerAddress,
} from "@/app/actions/customers";
import { CustomerNoteRow } from "@/components/customer-note";
import { projectTotals, PROJECT_STATUS, PROJECT_BADGE } from "@/lib/project";
import { projectExtras, projectServices, withServices } from "@/lib/projectCosts";
import { addMaintenanceCallNote, addReminder, changeReminderDate, closeReminder, convertReminder } from "@/app/actions/maintenance";
import { MAINT_RESULT } from "@/lib/maintQuery";
import { TOPIC } from "@/lib/pbx";
import { PbxCall } from "@/components/pbxCall";
import { SmsText } from "@/components/sms-text";
import { BASIC_VARS, D_MAINT_SMS } from "@/lib/pbx";
import { activeSms } from "@/lib/sms/deliver";
import { sendSingleSms } from "@/app/actions/pbx";
import { addCustomerContact, deleteCustomerContact } from "@/app/actions/customers";
import { Attachments } from "@/components/attachments";
import { CONTRACT_BADGE, CONTRACT_STATUS, DEVICE_KIND, warrantyDays } from "@/lib/service-core";
import { KeepForm } from "@/components/keep-form";

const GEO: Record<string, string> = { EXACT: "Tam konum", STREET: "Sokak düzeyinde", NEIGHBORHOOD: "Mahalle düzeyinde (yaklaşık)", DISTRICT: "İlçe düzeyinde (yaklaşık)", NONE: "Konum yok" };

export default async function MusteriKarti({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ sms?: string }> }) {
  const u = await requirePerm("customers.view");
  const { id } = await params;
  const sp = await searchParams;
  const c = await db.customer.findUnique({
    where: { id },
    include: {
      partner: true,
      addresses: { where: { deletedAt: null }, orderBy: [{ isPrimary: "desc" }] },
      devices: { orderBy: [{ active: "desc" }, { createdAt: "desc" }], include: { components: { select: { name: true, nextDueAt: true, active: true } } } },
      notes: { orderBy: { createdAt: "desc" }, include: { author: true } },
      workOrders: { orderBy: { createdAt: "desc" }, include: { service: true, items: true, payments: { where: { reversedAt: null, method: { not: "OPEN" } } } } },
      reminders: { orderBy: { dueDate: "desc" }, include: { callNotes: { orderBy: { createdAt: "desc" } } } },
      rentals: { orderBy: { startDate: "desc" } },
      sales: { orderBy: { createdAt: "desc" }, include: { seller: true, lines: { include: { product: true } }, payments: { where: { reversedAt: null, method: { not: "OPEN" } } } } },
      projects: { orderBy: { startDate: "desc" }, include: { items: true, collections: true } },
      invoices: { orderBy: { createdAt: "desc" } },
      maintContracts: { orderBy: { startDate: "desc" }, include: { _count: { select: { devices: true } } } },
      contacts: { orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }] },
      group: { select: { name: true } }, midGroup: { select: { name: true } }, subGroup: { select: { name: true } },
    },
  });
  if (!c || c.deletedAt) notFound();
  // proje toplamları proje sayfasıyla aynı: masraf faturası / defter giderleri ve bağlı servisler dahil
  const pIds = c.projects.map((p) => p.id);
  const [pExtras, pSvcs] = pIds.length ? await Promise.all([projectExtras(pIds), projectServices(pIds)]) : [[], []];
  const pTotals = (p: (typeof c.projects)[number]) => { const b = projectTotals(p), x = pExtras.filter((e) => e.projectId === p.id).reduce((a, e) => a + e.amount, 0); return withServices({ ...b, cost: b.cost + x, profit: b.profit - x }, pSvcs.filter((s) => s.projectId === p.id)); };
  const [company, rec, products, , services, cari, priceLists] = await Promise.all([
    getSetting<string>("companyName", "Firma"),
    receivables({ customerId: id }),
    db.product.findMany({ where: { deletedAt: null }, select: { name: true }, take: 500 }),
    sellers([u.id]),
    db.service.findMany({ where: { active: true }, select: { id: true, name: true, maintenanceMonths: true }, orderBy: { name: "asc" } }),
    can(u, "cari.view") ? customerBalance(db, id) : null,
    listsFor({ id: c.id, partnerId: c.partnerId, priceListId: c.priceListId, discountRate: c.discountRate }),
  ]);
  // [WOLVOX] cari kartındaki hareketler: son hareketler yürüyen bakiyeyle (tamamı Cari ekstre'de)
  const stmt = cari ? await cariStatement(id) : null;
  const lastMoves = stmt ? stmt.lines.slice(-10).reverse() : [];
  const prim = c.addresses.find((a) => a.isPrimary) ?? c.addresses[0];
  const lastWo = c.workOrders[0];
  const openReminder = c.reminders.find((r) => r.status === "OPEN");
  // Son bakım: bakım periyodu olan bir hizmetin en son yapılan işi (arıza işleri bakım sayılmaz)
  const maintWos = c.workOrders.filter((w) => (w.status === "COMPLETED" || w.status === "DONE") && w.service.maintenanceMonths);
  const lastMaint = maintWos.sort((a, b) => +(b.doneAt ?? b.createdAt) - +(a.doneAt ?? a.createdAt))[0];
  const period = lastMaint?.service.maintenanceMonths ?? c.workOrders.find((w) => w.service.maintenanceMonths)?.service.maintenanceMonths ?? null;
  const showCalls = can(u, "pbx.recordings", "pbx.clickToCall") && (await db.pbxSetting.count({ where: { isActive: true } })) > 0;
  const canDial = showCalls && can(u, "pbx.clickToCall");
  const cells = [...new Set([c.phone, c.phone2].filter((p): p is string => !!p && /^5\d{9}$/.test(p)))];
  const smsOn = can(u, "sms.send") && cells.length > 0 && !c.deletedAt && !!(await activeSms());
  const smsRem = smsOn && sp.sms ? c.reminders.find((r) => r.id === sp.sms && r.status === "OPEN") ?? null : null;
  const [maintSms, smsTemplates] = smsOn ? await Promise.all([db.maintenanceSmsSetting.findFirst(), db.smsTemplate.findMany({ orderBy: { title: "asc" }, select: { title: true, body: true } })]) : [null, []];
  const phones = [c.phone, c.phone2].filter((x): x is string => !!x);
  const calls = showCalls
    ? await db.call.findMany({
        where: { OR: [{ customerId: id }, ...(phones.length ? [{ fromNumber: { in: phones } }, { toNumber: { in: phones } }] : [])] },
        orderBy: { startedAt: "desc" }, take: 20,
      })
    : [];
  const callUsers = calls.some((x) => x.answeredByUserId) ? await db.user.findMany({ where: { id: { in: calls.map((x) => x.answeredByUserId).filter((x): x is string => !!x) } }, select: { id: true, name: true } }) : [];
  const converted = c.reminders.filter((r) => r.status === "CONVERTED").length;
  const group = c.partner?.name ?? company;

  return (
    <>
      <PageHead title={c.name} sub={FEATURES.partner ? `Müşteri No ${c.customerNo ?? "—"} · ${group}` : `Müşteri No ${c.customerNo ?? "—"}`}>
        {can(u, "audit.view") ? <Link className="btn" href={`/ayarlar/islem-gecmisi?musteri=${c.id}`}>İşlem geçmişi</Link> : null}
      </PageHead>

      {/* [2026-12-29 prova] cari görülüyorsa borç cari bakiyeden (açılış, serbest tahsilat, iade dahil); servis / satış kalanı yalnız cari yetkisi yoksa */}
      {cari ? (cari.balance > 0.009 ? <div className="warnbox">Bu müşterinin <b>{tl(cari.balance)}</b> borcu var.</div> : null)
        : rec.total > 0 ? <div className="warnbox">Bu müşterinin <b>{tl(rec.total)}</b> kalan borcu var.</div> : null}

      <Card>
        <div className="grid g3">
          <div className="kv">
            <div>Müşteri No</div><div>{c.customerNo ?? "—"}</div>
            <div>Ad Soyad</div><div>{c.name}</div>
            {c.companyTitle ? <><div>Firma unvanı</div><div>{c.companyTitle}</div></> : null}
            <div>GSM</div><div>{c.phone ? <a href={`tel:0${c.phone}`}>{showPhone(c.phone)}</a> : "—"}</div>
            <div>Telefon 2</div><div>{showPhone(c.phone2)}</div>
            <div>E-posta</div><div>{c.email ?? "—"}</div>
          </div>
          <div className="kv">
            <div>Vergi Dairesi</div><div>{c.taxOffice ?? "—"}</div>
            <div>Vergi No</div><div>{c.taxNumber ?? "—"}</div>
            <div>TC Kimlik No</div><div>{c.nationalId ?? "—"}</div>
            {FEATURES.partner ? <><div>Müşteri grubu</div><div>{group}</div></> : null}
            <div>Grup</div><div>{[c.group?.name, c.midGroup?.name, c.subGroup?.name].filter(Boolean).join(" › ") || "—"}</div>
            {c.specialCode1 || c.specialCode2 || c.specialCode3 ? <><div>Özel kodlar</div><div>{[c.specialCode1, c.specialCode2, c.specialCode3].map((x, i) => x ? `${i + 1}: ${x}` : null).filter(Boolean).join(" · ")}</div></> : null}
            <div>Kayıt tarihi</div><div>{d(c.createdAt)}</div>
            <div>İl / İlçe</div><div>{prim ? `${prim.city} / ${prim.district}` : "—"}</div>
          </div>
          <div className="kv">
            <div>Adres</div><div>{addressLine(prim)}</div>
            <div>Adres tarifi</div><div>{prim?.addressNote ?? "—"}</div>
            <div>Toplam servis</div><div>{c.workOrders.length}</div>
            <div>Son servis</div><div>{lastWo ? d(lastWo.createdAt) : "—"}</div>
            {cari ? null : <><div>Servis / satış borcu</div><div>{tl(rec.total)}</div></>}
            <div>Kayıt türü</div><div>{[c.isCustomer ? "Müşteri" : null, c.isSupplier ? "Tedarikçi" : null, c.isEmployee ? "Personel" : null].filter(Boolean).join(", ") || "—"}</div>
            <div>Vade / iskonto</div><div>{c.dueDays != null ? `${c.dueDays} gün` : "—"} · {c.discountRate != null && n(c.discountRate) ? `%${n(c.discountRate)}` : "iskonto yok"}</div>
            <div>Döviz</div><div>{c.currency === "TRY" ? "TL" : c.currency}</div>
            <div>Fiyat listesi</div><div>{priceLists.length ? priceLists.map((l, i) => <span key={l.id}>{i ? ", " : ""}{can(u, "pricelists.manage", "catalog.manage") ? <Link href={`/urunler/fiyat-listeleri/${l.id}`}>{l.name}</Link> : l.name}</span>) : "Ürün kartı fiyatı"}{can(u, "pricelists.manage", "catalog.manage") && !priceLists.some((l) => l.customerId === c.id) ? <> · <Link className="small" href={`/urunler/fiyat-listeleri?customerId=${c.id}`}>Özel fiyat listesi</Link></> : null}</div>
            {c.isSupplier && can(u, "pricelists.manage", "catalog.manage") ? <><div>Tedarikçi fiyat listesi</div><div><Link href={`/urunler/fiyat-listeleri?tur=tedarikci&supplierId=${c.id}`}>Bu tedarikçinin listeleri</Link></div></> : null}
            <div>Cihaz sayısı</div><div>{c.devices.length}</div>
            <div>Notlar</div><div>{c.notesText ?? "—"}</div>
          </div>
        </div>
        <div className="actions" style={{ marginTop: 12 }}>
          {can(u, "customers.edit") ? <Link className="btn" href={`/musteriler/${c.id}/duzenle`}>Müşteriyi Düzenle</Link> : null}
          {can(u, "workorders.create") ? <Link className="btn primary" href={`/is-emirleri/yeni?customerId=${c.id}`}>Servis aç</Link> : null}
          {can(u, "sales.pos") && !c.deletedAt ? <Link className="btn" href={`/satis/yeni?customerId=${c.id}`}>Satış yap</Link> : null}
          {cari ? <Link className="btn" href={`/musteriler/${c.id}/cari`}>Hesap ekstresi</Link> : null}
          {stmt ? <a className="btn" href="#cari">Hesap hareketleri</a> : null}
          <a className="btn" href="#is-emirleri">Servisler</a>
          <a className="btn" href="#periyodik-bakim">Periyodik Bakım</a>
          <a className="btn" href="#cihazlar">Cihazlar</a>
          <a className="btn" href="#adresler">Adresler</a>
          {c.phone ? <a className="btn" href={`https://wa.me/90${c.phone}`} target="_blank" rel="noreferrer">WhatsApp</a> : null}
          {canDial ? <PbxCall phones={[c.phone, c.phone2]} customerId={c.id} /> : null}
          {smsOn ? <a className="btn" href="#sms">SMS gönder</a> : null}
        </div>
      </Card>

      {stmt ? (
        <Card title="Hesap hareketleri" id="cari" right={<span className="inline"><a className="btn sm" href={`/musteriler/${c.id}/cari/disa-aktar`}>Excel</a><a className="btn sm" href={`/musteriler/${c.id}/cari/disa-aktar?bicim=pdf`} target="_blank" rel="noreferrer">PDF</a></span>}>
          <div className="grid g3" style={{ marginBottom: 10 }}>
            <div className="stat"><div className="l">Borç toplamı</div><div>{tl(stmt.totDebit)}</div></div>
            <div className="stat"><div className="l">Alacak toplamı</div><div>{tl(stmt.totCredit)}</div></div>
            <div className="stat"><div className="l">Bakiye</div><div><b>{cariText(stmt.balance)}</b>{stmt.future ? <span className="small muted"> · ileri tarihli {cariText(stmt.future)}</span> : null}</div></div>
          </div>
          {lastMoves.length === 0 ? <Empty>Bu carinin hareketi yok.</Empty> : (
            <Table head={["Tarih", "Tür", "Belge", "Açıklama", <span key="b" className="r">Borç</span>, <span key="a" className="r">Alacak</span>, <span key="k" className="r">Bakiye</span>]}>
              {lastMoves.map((r) => {
                const h = docHref(r);
                return (
                  <tr key={r.id} className={r.date > stmt.now ? "muted" : ""}>
                    <td>{d(r.date)}</td>
                    <td>{r.kindLabel}</td>
                    <td>{h ? <Link href={h}>{r.docNo ?? "Belge"}</Link> : r.docNo ?? "—"}</td>
                    <td>{r.note ?? ""}</td>
                    <td className="r">{r.debit ? tl(r.debit) : ""}</td>
                    <td className="r">{r.credit ? tl(r.credit) : ""}</td>
                    <td className="r">{cariText(r.run)}</td>
                  </tr>
                );
              })}
            </Table>
          )}
          <p className="small muted">Son {lastMoves.length} hareket, yeniden eskiye. (B) cari bize borçlu, (A) cari bizden alacaklı. Tarih aralığıyla süzme, yazdırma ve tahsilat Hesap ekstresi sayfasında.</p>
        </Card>
      ) : null}

      {smsOn ? (
        <Card title="SMS gönder" id="sms">
          <KeepForm action={sendSingleSms} className="form-grid">
            <input type="hidden" name="customerId" value={c.id} />
            {smsRem ? <input type="hidden" name="reminderId" value={smsRem.id} /> : null}
            <F label="Numara"><select name="phone" defaultValue={cells[0]}>{cells.map((p) => <option key={p} value={p}>{showPhone(p)}</option>)}</select></F>
            <F label="Mesaj" wide><SmsText name="message" rows={3} defaultValue={smsRem ? maintSms?.template ?? D_MAINT_SMS : ""} vars={smsRem ? [...BASIC_VARS, "{bakimtarihi}"] : BASIC_VARS} templates={smsTemplates} required /></F>
            {smsRem ? <p className="wide small muted">Periyodik bakım hatırlatması ({d(smsRem.dueDate)}) için; {"{bakimtarihi}"} bu tarihle dolar.</p> : null}
            <div className="wide"><Submit className="primary">Gönder</Submit></div>
          </KeepForm>
        </Card>
      ) : null}

      <Card title={`Yetkili kişiler (${c.contacts.length})`}>
        {c.contacts.length === 0 ? <Empty>Yetkili kişi eklenmemiş.</Empty> : (
          <Table head={["Ad soyad", "Görevi", "Telefon", "E-posta", "Not", ""]}>
            {c.contacts.map((k) => (
              <tr key={k.id}>
                <td>{k.name}{k.isPrimary ? <> <Badge kind="COMPLETED">Ana yetkili</Badge></> : null}</td>
                <td>{k.title ?? "—"}</td>
                <td>{k.phone ? <a href={`tel:0${k.phone}`}>{showPhone(k.phone)}</a> : "—"}{k.phone ? <> · <a href={`https://wa.me/90${k.phone}`} target="_blank" rel="noreferrer">WhatsApp</a></> : null}</td>
                <td>{k.email ? <a href={`mailto:${k.email}`}>{k.email}</a> : "—"}</td>
                <td>{k.note ?? ""}</td>
                <td>{can(u, "customers.edit") ? <KeepForm action={deleteCustomerContact}><input type="hidden" name="id" value={k.id} /><Submit className="sm danger" confirm="Yetkili silinsin mi?">Sil</Submit></KeepForm> : null}</td>
              </tr>
            ))}
          </Table>
        )}
        {can(u, "customers.edit") ? (
          <details style={{ marginTop: 8 }}><summary>Yetkili ekle</summary>
            <KeepForm action={addCustomerContact} className="form-grid">
              <input type="hidden" name="customerId" value={c.id} />
              <F label="Ad soyad *"><input name="name" required /></F>
              <F label="Görevi"><input name="title" placeholder="ör. Satın alma" /></F>
              <F label="Telefon"><input name="phone" placeholder="05xxxxxxxxx" /></F>
              <F label="E-posta"><input name="email" type="email" /></F>
              <F label="Not"><input name="note" /></F>
              <label className="chk"><input type="checkbox" name="isPrimary" /> Ana yetkili</label>
              <div className="wide"><Submit className="primary">Ekle</Submit></div>
            </KeepForm>
          </details>
        ) : null}
      </Card>

      <Attachments type="Customer" id={c.id} user={u} title="Belgeler, sözleşmeler ve görseller" />

      <Card title="Müşteri notları">
        <KeepForm action={addCustomerNote} className="inline" style={{ marginBottom: 8 }} data-offline="customerNote" data-offline-summary={c.name}>
          <input type="hidden" name="customerId" value={c.id} />
          <input name="text" required placeholder="ör. çok titiz, randevuya mutlaka önceden arayın" style={{ minWidth: 360 }} />
          <Submit>Not ekle</Submit>
        </KeepForm>
        {c.notes.length === 0 ? <Empty>Henüz not yok</Empty> : c.notes.map((nt) => (
          <CustomerNoteRow key={nt.id} nt={nt} canManage={u.isSuper} />
        ))}
      </Card>

      <Card title="Servisler" id="is-emirleri">
        {c.workOrders.length === 0 ? <Empty>Bu müşteriye servis açılmamış.</Empty> : (
          <Table sort head={["Servis no", "Kayıt tarihi", ...(FEATURES.partner ? ["Müşteri grubu"] : []), "Planlanan tarih", "Tutar", "Yapılan işlemler", "Durum", "Kalan borç"]} foot={`${c.workOrders.length} kayıt`}>
            {c.workOrders.map((w) => {
              const paid = w.payments.reduce((s, p) => s + n(p.amount), 0);
              const rem = ["DONE", "COMPLETED"].includes(w.status) ? n(w.totalAmount) - paid : 0;
              return (
                <tr key={w.id}>
                  <td><Link href={`/is-emirleri/${w.id}`}>#{w.orderNo}</Link></td>
                  <td>{d(w.createdAt)}</td>{FEATURES.partner ? <td>{group}</td> : null}<td>{d(w.scheduledAt)}</td><td className="r">{tl(w.totalAmount)}</td>
                  <td>{[w.service.name, ...w.items.map((i) => i.name)].slice(0, 4).map((x, i) => <Badge key={i}>{x}</Badge>)}</td>
                  <td><WoBadge status={w.status} /></td><td className="r">{rem > 0 ? tl(rem) : "—"}</td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>

      <Card title="Periyodik bakım" id="periyodik-bakim">
        <div className="grid g4">
          <div className="stat"><div className="l">Son bakım</div><div>{lastMaint ? <>{d(lastMaint.doneAt ?? lastMaint.createdAt)} <Link className="small" href={`/is-emirleri/${lastMaint.id}`}>#{lastMaint.orderNo}</Link></> : "Bakım servisi yapılmamış"}</div></div>
          <div className="stat"><div className="l">Sonraki bakım</div><div>{openReminder ? d(openReminder.dueDate) : "Planlanmamış"}</div></div>
          <div className="stat"><div className="l">Bakım periyodu</div><div>{period ? `${period} ay — hizmet ayarından gelir` : "—"}</div></div>
          <div className="stat"><div className="l">Toplam bakım</div><div>{c.reminders.length} · {converted} hatırlatma servise dönüştü</div></div>
        </div>
        {can(u, "maintenance.manage") ? c.reminders.filter((r) => r.status === "OPEN").map((r) => (
          <div key={r.id} className="card" style={{ marginTop: 10 }}>
            <div className="row-between"><b>Bakım {d(r.dueDate)}{smsOn ? <> <Link className="btn sm" href={`/musteriler/${c.id}?sms=${r.id}#sms`}>Bakım SMS'i</Link></> : null}</b><span className="small muted">{c.addresses.find((a) => a.id === r.addressId)?.district ?? ""}{r.note ? ` · ${r.note}` : ""}</span></div>
            {r.callNotes.length ? <div className="small">{r.callNotes.map((cn) => <div key={cn.id}>{dt(cn.createdAt)} · <b>{MAINT_RESULT[cn.result]}</b>{cn.note ? ` · ${cn.note}` : ""}</div>)}</div> : <div className="small muted">Henüz görüşme notu yok.</div>}
            <details><summary>Görüşme notu ekle</summary>
              <KeepForm action={addMaintenanceCallNote} className="inline">
                <input type="hidden" name="id" value={r.id} />
                <select name="result" required defaultValue=""><option value="" disabled>Sonuç</option>{Object.entries(MAINT_RESULT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                <input name="note" placeholder="Not" />
                <label className="f">Tekrar ara<input type="datetime-local" name="callbackAt" /></label>
                <Submit>Notu kaydet</Submit>
              </KeepForm>
            </details>
            <details><summary>Müşteri alacak · servise dönüştür</summary>
              <KeepForm action={convertReminder} className="inline">
                <input type="hidden" name="id" value={r.id} />
                <label className="f">Planlanan tarih<input type="date" name="scheduledAt" required defaultValue={isoDate(new Date(Date.now() + 86400000))} /></label>
                <label className="f">Saat<input type="time" name="scheduledTime" required /></label>
                <label className="f">Servis türü<select name="serviceId" required defaultValue={services.find((x) => x.maintenanceMonths)?.id}>{services.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
                <label className="f">Açıklama<input name="description" defaultValue="Periyodik bakım" /></label>
                <Submit className="primary">Servise dönüştür</Submit>
              </KeepForm>
            </details>
            <details><summary>Tarihi değiştir</summary>
              <KeepForm action={changeReminderDate} className="inline"><input type="hidden" name="id" value={r.id} /><input type="date" name="dueDate" required defaultValue={isoDate(r.dueDate)} /><Submit>Kaydet</Submit></KeepForm>
            </details>
            <details><summary>Hatırlatmayı kapat</summary>
              <KeepForm action={closeReminder} className="inline"><input type="hidden" name="id" value={r.id} /><input name="reason" required placeholder="Sebep (ör. cihazı söktürdü)" /><Submit className="danger">Kapat</Submit></KeepForm>
            </details>
          </div>
        )) : null}
        {can(u, "maintenance.manage") && !(FEATURES.partner && c.partnerId) ? (
          <details style={{ marginTop: 10 }}><summary>{openReminder ? "Yeni bakım tarihi ekle (aynı adresteki açık hatırlatmanın yerine geçer)" : "Bakım hatırlatması ekle"}</summary>
          <KeepForm action={addReminder} className="inline">
            <input type="hidden" name="customerId" value={c.id} />
            <label className="f">Bakım tarihi<input type="date" name="dueDate" required defaultValue={isoDate(addMonths(new Date(), period ?? 6))} /></label>
            <label className="f">Adres<select name="addressId">{c.addresses.map((a) => <option key={a.id} value={a.id}>{a.isPrimary ? "Ana adres" : a.label ?? "Adres"}</option>)}</select></label>
            <label className="f">Not<input name="note" placeholder="Müşteri Mart'ta istiyor" /></label>
            <Submit>Hatırlatma ekle</Submit>
          </KeepForm>
          </details>
        ) : null}
      </Card>

      <Card title={`Bakım sözleşmeleri (${c.maintContracts.length})`} id="sozlesmeler" right={can(u, "maintenance.manage") ? <Link className="btn sm" href={`/periyodik-bakim/sozlesmeler/yeni?customerId=${c.id}`}>Yeni sözleşme</Link> : null}>
        {c.maintContracts.length ? (
          <Table head={["No", "Başlık", "Başlangıç", "Bitiş", "Periyot", "Sonraki bakım", "Cihaz", "Bedel", "Durum"]}>
            {c.maintContracts.map((k) => (
              <tr key={k.id}>
                <td><Link href={`/periyodik-bakim/sozlesmeler/${k.id}`}>{k.contractNo}</Link></td>
                <td>{k.title ?? "—"}</td>
                <td>{d(k.startDate)}</td>
                <td>{k.endDate ? d(k.endDate) : "—"}</td>
                <td>{k.periodMonths} ay</td>
                <td>{k.nextDueAt ? d(k.nextDueAt) : "—"}</td>
                <td>{k._count.devices}</td>
                <td>{tl(k.amount)}</td>
                <td><Badge kind={CONTRACT_BADGE[k.status] ?? ""}>{CONTRACT_STATUS[k.status] ?? k.status}</Badge></td>
              </tr>
            ))}
          </Table>
        ) : <Empty>Bakım sözleşmesi yok.</Empty>}
      </Card>

      <Card title="Projeler" right={can(u, "projects.manage") ? <Link className="btn sm" href={`/projeler/yeni?customerId=${c.id}`}>Proje oluştur</Link> : null}>
        {c.projects.length === 0 ? <Empty>Proje yok.</Empty> : (
          can(u, "projects.manage", "projects.delete") ? (
            <Table sort head={["Proje", "Başlangıç", "Durum", "Gelir", "Gider", "Kâr", "Kalan borç"]}>
              {c.projects.map((p) => { const t = pTotals(p); return <tr key={p.id}><td><Link href={`/projeler/${p.id}`}>{p.code ?? ""} {p.name}</Link></td><td>{d(p.startDate)}</td><td><span className={`badge ${PROJECT_BADGE[p.status] ?? ""}`}>{PROJECT_STATUS[p.status] ?? p.status}</span></td><td className="r">{tl(t.income)}</td><td className="r">{tl(t.cost)}</td><td className={`r ${t.profit < 0 ? "neg" : ""}`}>{tl(t.profit)}</td><td className="r">{tl(t.rest)}</td></tr>; })}
            </Table>
          ) : (
            <Table head={["Proje", "Başlangıç", "Durum"]}>
              {c.projects.map((p) => <tr key={p.id}><td>{p.code ?? ""} {p.name}</td><td>{d(p.startDate)}</td><td>{PROJECT_STATUS[p.status] ?? p.status}</td></tr>)}
            </Table>
          )
        )}
      </Card>

      {FEATURES.kiralama ? (
      <Card title="Kiralamalar" right={can(u, "rentals.manage") ? <Link className="btn sm" href={`/kiralama/yeni?customerId=${c.id}`}>Kiralama sözleşmesi ekle</Link> : null}>
        {c.rentals.length === 0 ? <Empty>Kiralama sözleşmesi yok.</Empty> : c.rentals.map((r) => (
          <div key={r.id}><Link href={`/kiralama/${r.id}`}>Sözleşme {r.contractNo ?? ""}</Link> · {d(r.startDate)} · {r.months} ay · {tl(r.monthlyAmount)}/ay · {r.status === "ACTIVE" ? "Aktif" : r.status === "ENDED" ? "Sona erdi" : "İptal"}</div>
        ))}
      </Card>
      ) : null}

      {showCalls ? (
        <Card title="Arama kayıtları" id="aramalar" right={can(u, "pbx.recordings") ? <Link className="btn sm" href={`/santral/aramalar?q=${encodeURIComponent(c.phone ?? c.name)}`}>Tümü</Link> : null}>
          {calls.length === 0 ? <Empty>Santralde bu müşteriyle arama yok.</Empty> : (
            <Table head={["Tarih", "Yön", "Numara", "Durum", "Süre", "Kim", "Konu / not"]}>
              {calls.map((x) => (
                <tr key={x.id}>
                  <td>{can(u, "pbx.recordings") ? <Link href={`/santral/aramalar/${x.id}`}>{dt(x.startedAt)}</Link> : dt(x.startedAt)}</td>
                  <td>{x.direction === "IN" ? "Gelen" : "Giden"}</td>
                  <td>{showPhone(x.direction === "IN" ? x.fromNumber : x.toNumber)}</td>
                  <td>{x.answered ? <Badge kind="DONE">Cevaplandı</Badge> : <Badge kind="CANCELLED">Cevapsız</Badge>}</td>
                  <td>{x.talkSeconds ? `${Math.floor(x.talkSeconds / 60)} dk ${x.talkSeconds % 60} sn` : "—"}</td>
                  <td>{callUsers.find((cu) => cu.id === x.answeredByUserId)?.name ?? "—"}</td>
                  <td>{[x.topic ? TOPIC[x.topic] : null, x.note].filter(Boolean).join(" · ") || "—"}</td>
                </tr>
              ))}
            </Table>
          )}
        </Card>
      ) : null}

      <Card title="Cihazlar" id="cihazlar">
        {c.devices.length === 0 ? <Empty>Cihaz yok</Empty> : (
          <Table head={["Cihaz", "Marka / model", "Seri no", "Kurulum", ...(FEATURES.cihazGaranti ? ["Garanti"] : []), "Sonraki filtre", ""]}>
            {c.devices.map((dv) => {
              const wd = warrantyDays(dv.warrantyEnd);
              const nx = dv.components.filter((k) => k.active && k.nextDueAt).sort((a, b) => +a.nextDueAt! - +b.nextDueAt!)[0];
              return (
                <tr key={dv.id} style={{ opacity: dv.active ? 1 : 0.55 }}>
                  <td><Link href={`/musteriler/cihaz/${dv.id}`}>{dv.label}</Link>{dv.kind === "ARITMA" ? <span className="small muted"> · arıtma</span> : null}{!dv.active ? " (pasif)" : ""}</td>
                  <td>{[dv.brand, dv.model].filter(Boolean).join(" ") || "—"}</td>
                  <td>{dv.serialNo ?? "—"}</td>
                  <td>{d(dv.installedAt)}{dv.saleId ? <span className="small muted"> · satıştan</span> : null}</td>
                  {FEATURES.cihazGaranti ? <td>{wd == null ? "—" : <Badge kind={wd >= 0 ? "COMPLETED" : undefined}>{wd >= 0 ? `${wd} gün` : "bitti"}</Badge>}</td> : null}
                  <td>{nx ? `${d(nx.nextDueAt)} · ${nx.name}` : "—"}</td>
                  <td><Link className="btn sm" href={`/musteriler/cihaz/${dv.id}`}>Kart</Link></td>
                </tr>
              );
            })}
          </Table>
        )}
        {can(u, "customers.edit") ? (
          <KeepForm action={addCustomerDevice} className="form-grid" style={{ marginTop: 10 }}>
            <input type="hidden" name="customerId" value={c.id} />
            <label className="f">Cihaz *<input name="label" list="dl-cihaz" required placeholder="Ürünlerden seçin ya da yazın" /></label>
            <label className="f">Tür<select name="kind" defaultValue="ARITMA">{Object.entries(DEVICE_KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
            <label className="f">Marka<input name="brand" /></label>
            <label className="f">Model<input name="model" /></label>
            <label className="f">Seri numarası<input name="serialNo" /></label>
            <label className="f">Kurulum tarihi<input type="date" name="installedAt" /></label>
            {FEATURES.cihazGaranti ? <label className="f">Garanti süresi (ay)<input type="number" name="warrantyMonths" list="dl-garanti" min={1} max={240} placeholder="Kurulumdan itibaren" /><datalist id="dl-garanti"><option value="12">1 yıl</option><option value="24">2 yıl</option><option value="36">3 yıl</option></datalist></label> : null}
            <label className="f">Adres<select name="addressId" defaultValue={c.addresses[0]?.id ?? ""}><option value="">Belirtilmedi</option>{c.addresses.map((a) => <option key={a.id} value={a.id}>{a.isPrimary ? "Ana adres" : a.label ?? "Adres"}</option>)}</select></label>
            <div className="wide inline">
              <label className="chk"><input type="checkbox" name="autoSerial" /> Seri no otomatik üret</label>
              <label className="chk"><input type="checkbox" name="openCard" defaultChecked /> Ekleyince cihaz kartını aç (filtreleri girmek için)</label>
              <Submit>Cihaz ekle</Submit>
            </div>
            <datalist id="dl-cihaz">{products.map((p) => <option key={p.name} value={p.name} />)}</datalist>
          </KeepForm>
        ) : null}
      </Card>

      <Card title="Adresler" id="adresler">
        {c.addresses.map((a) => (
          <div key={a.id} style={{ padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
            <div className="inline">
              <b>{a.isPrimary ? "Ana adres" : a.label ?? "Adres"}</b>
              <span>{addressLine(a)}</span>
              <Badge kind={a.geoPrecision === "EXACT" ? "ok" : undefined}>{GEO[a.geoPrecision]}</Badge>
              {can(u, "customers.edit") ? <KeepForm action={locateAddress}><input type="hidden" name="id" value={a.id} /><Submit className="sm">Adresten bul</Submit></KeepForm> : null}
              {a.lat && a.lng ? <a className="small" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${a.lat},${a.lng}`}>Yol tarifi</a> : null}
              {!a.isPrimary && can(u, "customers.edit") ? <KeepForm action={setPrimaryAddress}><input type="hidden" name="id" value={a.id} /><Submit className="sm">Ana adres yap</Submit></KeepForm> : null}
              {!a.isPrimary && can(u, "customers.deleteSub") ? <KeepForm action={removeCustomerAddress}><input type="hidden" name="id" value={a.id} /><Submit className="sm danger" confirm="Adres silinsin mi? Eski servislerde görünmeye devam eder.">Sil</Submit></KeepForm> : null}
            </div>
            {can(u, "customers.edit") ? (
              <KeepForm action={saveAddressPin} className="inline small" style={{ marginTop: 6 }}>
                <input type="hidden" name="id" value={a.id} />
                <details style={{ width: "100%" }}>
                  <summary>Haritadaki konum</summary>
                  <PinPicker lat={a.lat} lng={a.lng} />
                  <Submit className="sm">Konumu kaydet</Submit>
                </details>
              </KeepForm>
            ) : null}
          </div>
        ))}
        {can(u, "customers.edit") ? (
          <details style={{ marginTop: 10 }}>
            <summary>Yeni adres ekle</summary>
            <KeepForm action={updateCustomerAddress} style={{ marginTop: 8 }}>
              <input type="hidden" name="customerId" value={c.id} />
              <F label="Adres adı"><input name="label" placeholder="İş yeri, Yazlık, Annesinin evi" /></F>
              <AddressFields required />
              <Submit>Adresi ekle</Submit>
            </KeepForm>
          </details>
        ) : null}
      </Card>

      <Card title="Satışlar">
        {c.sales.length === 0 ? <Empty>Satış yok.</Empty> : (
          <Table head={["No", "Ürünler", "Toplam", "Kalan", "Satan"]}>
            {c.sales.map((s) => {
              const paid = s.payments.reduce((a, p) => a + n(p.amount), 0);
              return <tr key={s.id}><td><Link href={`/satis/${s.id}`}>{s.saleNo}</Link></td><td>{s.lines.map((l) => l.product?.name ?? l.name ?? "").join(", ")}</td><td className="r">{tl(s.total)}</td><td className="r">{s.cancelledAt ? "İptal" : tl(n(s.total) - paid)}</td><td>{s.seller.name}</td></tr>;
            })}
          </Table>
        )}
      </Card>

      <Card title={`Faturalar (${c.invoices.length})`} right={can(u, "invoice.draft", "invoice.issue") ? <Link className="btn sm" href={`/fatura/yeni?customerId=${c.id}`}>Yeni e-Fatura</Link> : null}>
        {c.invoices.length === 0 ? <Empty>Bu müşteriye kesilmiş e-Fatura yok.</Empty> : c.invoices.map((iv) => <div key={iv.id}><Link href={`/fatura/${iv.id}`}>{iv.invoiceNo ?? "Taslak"}</Link> · {iv.kind === "EFATURA" ? "e-Fatura" : iv.kind === "EARSIV" ? "e-Arşiv" : ""} · {iv.status === "SENT" && iv.einvProvider === "HARICI" ? "Başka yerde kesildi" : ({ DRAFT: "Taslak", SENT: "Gönderildi", ERROR: "Hatalı", CANCELLED: "İptal" } as Record<string, string>)[iv.status]}{iv.environment === "TEST" ? " · TEST" : ""} · {d(iv.issuedAt ?? iv.createdAt)}</div>)}
      </Card>
    </>
  );
}

export const dynamic = "force-dynamic";
