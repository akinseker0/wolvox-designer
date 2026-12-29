import { EARNING_TYPE } from "@/lib/earningQuery";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, isoDate, n, showPhone, tl } from "@/lib/format";
import { monthKey, payoutSources } from "@/lib/finance";
import { ACCRUAL_TYPES, balances, fullName, hrTabs, LEAVE_TYPES, leaveStatus, MOVE_TYPES, salaryAt, trYear } from "@/lib/hr";
import { PageHead, Card, SubTabs, Stat, Table, Empty } from "@/components/ui";
import { Submit } from "@/components/client";
import { Attachments } from "@/components/attachments";
import { addAsset, addLeave, addMovement, addSalary, deleteAsset, deleteEmployee, deleteLeave, deleteMovement, deleteSalary, returnAsset, setEmployeePhoto } from "@/app/actions/hr";
import { EmployeeForm } from "../form";
import { employeeFormRefs } from "../refs";
import { EDUCATION_LEVELS, EMPLOYMENT_TYPES } from "@/lib/hrLabels";
import { UserPermsCard } from "@/app/(app)/ayarlar/kullanicilar/perms-card";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

/** Kıdem: işe girişten bugüne (ya da çıkışa) yıl ve ay */
function tenure(from: Date, to: Date | null): string {
  const end = to ?? new Date();
  let m = (end.getFullYear() - from.getFullYear()) * 12 + end.getMonth() - from.getMonth();
  if (end.getDate() < from.getDate()) m--;
  if (m < 0) return "—";
  const y = Math.floor(m / 12), r = m % 12;
  return [y ? `${y} yıl` : "", r ? `${r} ay` : "", !y && !r ? "1 aydan az" : ""].filter(Boolean).join(" ");
}

/** [MÜŞTERİ 13] Personel kartı: bilgiler, maaş, personel carisi (avans, prim, masraf, mesai, ödeme), hakedişler, izin, zimmet, özlük belgeleri */
export default async function PersonelKart({ params }: { params: Promise<{ id: string }> }) {
  const u = await requirePerm("hr.view", "hr.manage", "hr.salary");
  const { id } = await params;
  const money = can(u, "hr.salary"), manage = can(u, "hr.manage");
  const e = await db.employee.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true } },
      salaries: { orderBy: { validFrom: "desc" } }, leaves: { orderBy: { startDate: "desc" } }, assets: { orderBy: { givenAt: "desc" } },
      movements: { orderBy: [{ date: "desc" }, { createdAt: "desc" }], take: 300 },
    },
  });
  if (!e) notFound();
  const [refs, sources, earnings, allMoves] = await Promise.all([
    manage ? employeeFormRefs(e.userId) : null,
    money ? payoutSources() : [],
    money && e.userId ? db.earning.findMany({ where: { userId: e.userId }, orderBy: { createdAt: "desc" }, take: 20, select: { id: true, type: true, amount: true, status: true, paidAt: true, createdAt: true, note: true } }) : [],
    money ? db.employeeMovement.findMany({ where: { employeeId: id }, select: { type: true, amount: true } }) : [],
  ]);
  const bal = balances(allMoves);
  const cur = salaryAt(e.salaries);
  const year = trYear();
  const lv = leaveStatus(e, e.leaves, year);
  const today = isoDate(new Date());
  const month = monthKey();
  const srcSelect = <select name="source" defaultValue=""><option value="">Kasa / banka seçin</option>{sources.map((s) => <option key={s.id} value={s.id}>{s.label} ({tl(s.balance)})</option>)}</select>;

  return (
    <>
      <PageHead title={fullName(e)} sub={[e.code ? `Sicil ${e.code}` : null, e.title, e.active ? "Çalışıyor" : `Ayrıldı${e.endDate ? ` · ${d(e.endDate)}` : ""}`].filter(Boolean).join(" · ")}>
        <Link className="btn" href="/personel">Personel listesi</Link>
      </PageHead>
      <SubTabs items={await hrTabs()} active="/personel" />
      <div className="grid g3" style={{ marginBottom: 14 }}>
        {money ? <Stat color="red" label="Ödenecek (hak − ödeme)" value={tl(bal.owed)} /> : null}
        {money ? <Stat color="orange" label="Açık avans" value={tl(bal.advance)} /> : null}
        {money ? <Stat color="blue" label={cur ? `Güncel maaş (${cur.salaryType === "BRUT" ? "brüt" : "net"})` : "Maaş tanımlı değil"} value={cur ? tl(cur.amount) : "—"} /> : null}
        <Stat color="green" label={`${year} yıllık izin: hak ${lv.right} · kullanılan ${lv.used}`} value={`${lv.left} gün kaldı`} />
      </div>

      <Card title="Bilgiler">
        <div className="inline" style={{ alignItems: "flex-start", gap: 14, marginBottom: 10, flexWrap: "wrap" }}>
          {e.photoUrl ? <img src={e.photoUrl} alt={fullName(e)} style={{ width: 96, height: 96, objectFit: "cover", borderRadius: 8, border: "1px solid var(--border)" }} />
            : <div className="muted small" style={{ width: 96, height: 96, borderRadius: 8, border: "1px dashed var(--border)", display: "grid", placeItems: "center", textAlign: "center" }}>Fotoğraf yok</div>}
          {manage ? (
            <div className="small" style={{ flex: "1 1 220px", minWidth: 0 }}>
              <KeepForm action={setEmployeePhoto} className="inline"><input type="hidden" name="id" value={e.id} /><input type="file" name="file" accept="image/jpeg,image/png,image/webp,image/heic" required /><Submit className="sm">{e.photoUrl ? "Fotoğrafı değiştir" : "Fotoğraf ekle"}</Submit></KeepForm>
              {e.photoUrl ? <KeepForm action={setEmployeePhoto} style={{ marginTop: 6 }}><input type="hidden" name="id" value={e.id} /><input type="hidden" name="remove" value="1" /><Submit className="sm danger" confirm="Fotoğraf kaldırılsın mı?">Fotoğrafı kaldır</Submit></KeepForm> : null}
              <p className="muted" style={{ marginTop: 6 }}>JPG, PNG ya da WEBP; en çok 8 MB.</p>
            </div>
          ) : null}
        </div>
        <div className="grid g3 small">
          <div>Cep: <b>{e.mobile ? showPhone(e.mobile) : "—"}</b></div>
          <div>Ev / sabit: <b>{e.phone ? showPhone(e.phone) : "—"}</b></div>
          <div>E-posta: <b>{e.email ?? "—"}</b></div>
          <div>Adres: {e.address ?? "—"}</div>
          <div>Acil durum: <b>{e.emergencyName ?? "—"}</b>{e.emergencyPhone ? ` · ${showPhone(e.emergencyPhone)}` : ""}</div>
          <div>Giriş hesabı: {e.user ? (can(u, "users.manage") ? <Link href={`/ayarlar/kullanicilar/${e.user.id}`}><b>{e.user.name}</b></Link> : <b>{e.user.name}</b>) : "yok"}</div>
          <div>İşe giriş: <b>{e.startDate ? d(e.startDate) : "—"}</b></div>
          <div>İşten çıkış: <b>{e.endDate ? d(e.endDate) : "—"}</b></div>
          <div>Çalışma şekli: <b>{e.employmentType ? EMPLOYMENT_TYPES[e.employmentType] ?? e.employmentType : "—"}</b></div>
          <div>Öğrenim: <b>{e.educationLevel ? EDUCATION_LEVELS[e.educationLevel] ?? e.educationLevel : "—"}</b></div>
          <div>Ehliyet: <b>{e.driverLicense ?? "—"}</b></div>
          {e.startDate ? <div>Kıdem: <b>{tenure(e.startDate, e.endDate)}</b></div> : null}
          {manage ? <>
            <div>T.C. kimlik no: <b>{e.tcNo ?? "—"}</b></div>
            <div>Doğum: <b>{e.birthDate ? d(e.birthDate) : "—"}</b>{e.birthPlace ? ` · ${e.birthPlace}` : ""}</div>
            <div>SGK sicil no: <b>{e.sgkNo ?? "—"}</b></div>
            <div>Kan grubu: <b>{e.bloodType ?? "—"}</b></div>
          </> : null}
          {money || manage ? <div>Banka: <b>{[e.bankName, e.iban].filter(Boolean).join(" · ") || "—"}</b></div> : null}
          {e.note ? <div>Not: {e.note}</div> : null}
        </div>
        {manage && refs ? (
          <details style={{ marginTop: 10 }}><summary>Düzenle</summary>
            <div style={{ marginTop: 10 }}><EmployeeForm e={e} {...refs} money={money} /></div>
            <KeepForm action={deleteEmployee} style={{ marginTop: 8 }}><input type="hidden" name="id" value={e.id} /><Submit className="sm danger" confirm={`${fullName(e)} silinsin mi? Kaydı olan personel silinmez, pasife alınır.`}>Personeli sil</Submit></KeepForm>
          </details>
        ) : null}
      </Card>

      {money ? (
        <Card title="Maaş">
          {e.salaries.length === 0 ? <Empty>Maaş tanımlı değil.</Empty> : (
            <Table head={["Geçerlilik", <span key="a" className="r">Aylık ücret</span>, "Tür", <span key="c" className="r">İşveren maliyeti</span>, "Not", ""]}>
              {e.salaries.map((s) => <tr key={s.id} className={s.id === cur?.id ? "" : "muted"}><td>{d(s.validFrom)}{s.id === cur?.id ? " · geçerli" : ""}</td><td className="r">{tl(s.amount)}</td><td>{s.salaryType === "BRUT" ? "Brüt" : "Net"}</td><td className="r">{s.employerCost ? tl(s.employerCost) : "—"}</td><td className="small">{s.note}</td><td><KeepForm action={deleteSalary}><input type="hidden" name="id" value={s.id} /><Submit className="sm danger" confirm="Maaş kaydı silinsin mi?">Sil</Submit></KeepForm></td></tr>)}
            </Table>
          )}
          <details style={{ marginTop: 10 }}><summary>Maaş gir / değiştir</summary>
            <KeepForm action={addSalary} className="form-grid" style={{ marginTop: 10 }}>
              <input type="hidden" name="employeeId" value={e.id} />
              <label className="f">Aylık ücret (₺)<NumInput kind="money" name="amount" min="0.01" required /></label>
              <label className="f">Tür<select name="salaryType" defaultValue="NET"><option value="NET">Net</option><option value="BRUT">Brüt</option></select></label>
              <label className="f">SGK işveren payı ve diğer işveren maliyeti (aylık ₺)<NumInput kind="money" name="employerCost" min="0" /></label>
              <label className="f">Geçerlilik başlangıcı<input name="validFrom" type="date" required defaultValue={today} /></label>
              <label className="f wide">Not<input name="note" /></label>
              <div className="wide"><Submit className="primary">Kaydet</Submit></div>
              <p className="small muted wide">Bordro ve SGK hesabı yapılmaz; tutarlar elle girilir. Aylık tahakkuk Maaş ve ödemeler sayfasından toplu yapılır.</p>
            </KeepForm>
          </details>
        </Card>
      ) : null}

      {money ? (
        <Card title="Personel hareketleri" right={<span className="small">Ödenecek {tl(bal.owed)} · avans {tl(bal.advance)}</span>}>
          {e.movements.length === 0 ? <Empty>Hareket yok.</Empty> : (
            <Table head={["Tarih", "Dönem", "Tür", <span key="h" className="r">Hak</span>, <span key="o" className="r">Ödeme / avans</span>, "Açıklama", ""]}>
              {e.movements.map((m) => {
                const t = MOVE_TYPES[m.type];
                const plus = t?.owed === 1 || m.type === "SGK";
                return (
                  <tr key={m.id}>
                    <td>{d(m.date)}</td><td className="small">{m.period}</td><td>{t?.label ?? m.type}</td>
                    <td className="r">{plus ? tl(m.amount) : ""}</td><td className="r">{plus ? "" : tl(m.amount)}</td>
                    <td className="small">{[m.hours ? `${n(m.hours)} saat × ${tl(m.hourlyRate)}` : null, m.source ? (sources.find((s) => s.id === m.source)?.label ?? "kasa / banka") : null, m.note].filter(Boolean).join(" · ")}</td>
                    <td><KeepForm action={deleteMovement}><input type="hidden" name="id" value={m.id} /><Submit className="sm danger" confirm={t?.cash ? "Hareket silinsin mi? Kasa / banka hareketi geri alınır." : "Hareket silinsin mi?"}>Sil</Submit></KeepForm></td>
                  </tr>
                );
              })}
            </Table>
          )}
          <div className="grid g3" style={{ marginTop: 10 }}>
            <details><summary>Hak ekle (maaş, prim, ek ödeme, masraf, SGK)</summary>
              <KeepForm action={addMovement} className="form-grid" style={{ marginTop: 10 }}>
                <input type="hidden" name="employeeId" value={e.id} />
                <label className="f">Tür<select name="type" defaultValue="PRIM">{ACCRUAL_TYPES.filter((t) => t !== "FAZLA_MESAI").map((t) => <option key={t} value={t}>{MOVE_TYPES[t].label}</option>)}</select></label>
                <label className="f">Tutar (₺)<NumInput kind="money" name="amount" min="0.01" required /></label>
                <label className="f">Tarih<input name="date" type="date" defaultValue={today} /></label>
                <label className="f">Dönem (ay)<input name="period" type="month" defaultValue={month} /></label>
                <label className="f wide">Açıklama<input name="note" maxLength={200} /></label>
                <p className="small muted wide">Servis ve satış primleri Hakedişler&apos;den kendiliğinden gelir; burada tekrar girmeyin. Fişi masraf faturası olarak işlenen harcamayı da burada masraf diye yazmayın. Buraya yazılan maaş ve SGK gelir / gider raporuna girer; gelir-gider listesine ayrıca yazmayın.</p>
                <div className="wide"><Submit className="primary">Ekle</Submit></div>
              </KeepForm>
            </details>
            <details><summary>Fazla mesai</summary>
              <KeepForm action={addMovement} className="form-grid" style={{ marginTop: 10 }}>
                <input type="hidden" name="employeeId" value={e.id} /><input type="hidden" name="type" value="FAZLA_MESAI" />
                <label className="f">Saat<NumInput kind="qty" name="hours" min="0.5" required /></label>
                <label className="f">Saat ücreti (₺)<NumInput kind="money" name="hourlyRate" min="0.01" required /></label>
                <label className="f">Tarih<input name="date" type="date" defaultValue={today} /></label>
                <label className="f">Dönem (ay)<input name="period" type="month" defaultValue={month} /></label>
                <div className="wide"><Submit className="primary">Ekle</Submit></div>
              </KeepForm>
            </details>
            <details><summary>Ödeme, avans, avans mahsubu</summary>
              <KeepForm action={addMovement} className="form-grid" style={{ marginTop: 10 }}>
                <input type="hidden" name="employeeId" value={e.id} />
                <label className="f">İşlem<select name="type" defaultValue="ODEME"><option value="ODEME">Ödeme (maaş, prim, masraf)</option><option value="AVANS">Avans ver</option><option value="AVANS_MAHSUP">Avansı ödenecekten düş</option></select></label>
                <label className="f">Tutar (₺)<NumInput kind="money" name="amount" min="0.01" required defaultValue={bal.owed > 0 ? bal.owed : undefined} /></label>
                <label className="f">Nereden ödendi?{srcSelect}</label>
                <label className="f">Tarih<input name="date" type="date" defaultValue={today} /></label>
                <label className="f">Dönem (ay)<input name="period" type="month" defaultValue={month} /></label>
                <label className="f wide">Açıklama<input name="note" maxLength={200} /></label>
                <div className="wide"><Submit className="primary" confirm="Kayıt yapılsın mı? Ödeme ve avans seçilen kasa / bankadan düşer.">Kaydet</Submit></div>
                <p className="small muted wide">Avans mahsubunda kasa seçimi dikkate alınmaz.</p>
              </KeepForm>
            </details>
          </div>
        </Card>
      ) : null}

      {money && e.userId ? (
        <Card title="Servis ve satış hakedişleri" right={<Link className="small" href={`/finans/hakedisler?personel=${e.userId}`}>Tümü</Link>}>
          {earnings.length === 0 ? <Empty>Hakediş yok.</Empty> : (
            <Table head={["Tarih", "Tür", <span key="a" className="r">Tutar</span>, "Durum", "Not"]}>
              {earnings.map((x) => <tr key={x.id}><td>{d(x.createdAt)}</td><td className="small">{EARNING_TYPE[x.type] ?? x.type}</td><td className="r">{tl(x.amount)}</td><td>{x.status === "PAID" ? `Ödendi${x.paidAt ? ` · ${d(x.paidAt)}` : ""}` : "Bekliyor"}</td><td className="small">{x.note}</td></tr>)}
            </Table>
          )}
          <p className="small muted">Hakedişler Hakedişler sayfasından ödenir; personel maliyet raporunda ayrı sütunda görünür.</p>
        </Card>
      ) : null}

      <Card title="İzinler" right={<span className="small">{year}: hak {lv.right} · kullanılan {lv.used} · kalan {lv.left} gün</span>}>
        {e.leaves.length === 0 ? <Empty>İzin kaydı yok.</Empty> : (
          <Table head={["Tür", "Başlangıç", "Bitiş", <span key="g" className="r">Gün</span>, "Not", ""]}>
            {e.leaves.map((l) => <tr key={l.id}><td>{LEAVE_TYPES[l.type] ?? l.type}</td><td>{d(l.startDate)}</td><td>{d(l.endDate)}</td><td className="r">{n(l.days)}</td><td className="small">{l.note}</td><td>{manage ? <KeepForm action={deleteLeave}><input type="hidden" name="id" value={l.id} /><Submit className="sm danger" confirm="İzin kaydı silinsin mi?">Sil</Submit></KeepForm> : null}</td></tr>)}
          </Table>
        )}
        {manage ? (
          <details style={{ marginTop: 10 }}><summary>İzin gir</summary>
            <KeepForm action={addLeave} className="form-grid" style={{ marginTop: 10 }}>
              <input type="hidden" name="employeeId" value={e.id} />
              <label className="f">Tür<select name="type" defaultValue="YILLIK">{Object.entries(LEAVE_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
              <label className="f">Başlangıç<input name="startDate" type="date" required /></label>
              <label className="f">Bitiş<input name="endDate" type="date" required /></label>
              <label className="f">Gün (boşsa hafta içi günler sayılır)<NumInput kind="qty" name="days" min="0.5" /></label>
              <label className="f wide">Not<input name="note" maxLength={200} /></label>
              <div className="wide"><Submit className="primary">Kaydet</Submit></div>
            </KeepForm>
          </details>
        ) : null}
      </Card>

      <Card title="Zimmet">
        {e.assets.length === 0 ? <Empty>Zimmetli demirbaş yok.</Empty> : (
          <Table head={["Demirbaş", "Seri no", "Veriliş", "İade", "Not", ""]}>
            {e.assets.map((a) => (
              <tr key={a.id} className={a.returnedAt ? "muted" : ""}>
                <td>{a.name}</td><td>{a.serialNo ?? "—"}</td><td>{d(a.givenAt)}</td><td>{a.returnedAt ? d(a.returnedAt) : "Üzerinde"}</td><td className="small">{a.note}</td>
                <td><div className="actions">{manage && !a.returnedAt ? <KeepForm action={returnAsset} className="inline"><input type="hidden" name="id" value={a.id} /><input name="returnedAt" type="date" defaultValue={today} aria-label="İade tarihi" /><Submit className="sm">İade al</Submit></KeepForm> : null}{manage ? <KeepForm action={deleteAsset}><input type="hidden" name="id" value={a.id} /><Submit className="sm danger" confirm="Zimmet kaydı silinsin mi?">Sil</Submit></KeepForm> : null}</div></td>
              </tr>
            ))}
          </Table>
        )}
        {manage ? (
          <details style={{ marginTop: 10 }}><summary>Zimmet ver</summary>
            <KeepForm action={addAsset} className="form-grid" style={{ marginTop: 10 }}>
              <input type="hidden" name="employeeId" value={e.id} />
              <label className="f">Demirbaş<input name="name" required maxLength={100} placeholder="Örn. dizüstü bilgisayar, TDS ölçer" /></label>
              <label className="f">Seri no<input name="serialNo" maxLength={60} /></label>
              <label className="f">Veriliş tarihi<input name="givenAt" type="date" defaultValue={today} /></label>
              <label className="f wide">Not<input name="note" maxLength={200} /></label>
              <div className="wide"><Submit className="primary">Kaydet</Submit></div>
            </KeepForm>
          </details>
        ) : null}
      </Card>

      <Attachments type="Employee" id={e.id} user={u} title="Özlük belgeleri" />

      {/* [MÜŞTERİ 2026-12-18] kişinin yetkileri personel kartında; yalnız yönetici (Süperadmin) görür */}
      {u.isSuper ? (e.userId ? <UserPermsCard userId={e.userId} me={u} /> : <Card title="Yetkiler" id="yetkiler"><p className="small muted">Bu personelin giriş hesabı yok; yetki, kart bir giriş hesabına bağlanınca verilir.</p></Card>) : null}
    </>
  );
}
