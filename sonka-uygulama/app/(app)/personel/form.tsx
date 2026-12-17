import { isoDate, n } from "@/lib/format";
import { Submit } from "@/components/client";
import { saveEmployee } from "@/app/actions/hr";
import { BLOOD_TYPES, EDUCATION_LEVELS, EMPLOYMENT_TYPES } from "@/lib/hrLabels";

type E = {
  id: string; code: string | null; firstName: string; lastName: string; userId: string | null; departmentId: string | null; title: string | null; branchId: string | null;
  phone: string | null; mobile: string | null; email: string | null; address: string | null; emergencyName: string | null; emergencyPhone: string | null;
  startDate: Date | null; endDate: Date | null; tcNo: string | null; birthDate: Date | null; birthPlace: string | null; sgkNo: string | null; bloodType: string | null;
  educationLevel: string | null; driverLicense: string | null; employmentType: string | null; bankName: string | null; iban: string | null; annualLeaveDays: unknown; leaveCarryOver: unknown; note: string | null; active: boolean;
};

/** [MÜŞTERİ 13a.1-6] Personel kartı formu (yeni ve düzenle) */
export function EmployeeForm({ e, departments, users, branches, money = false }: { e?: E; money?: boolean; departments: { id: string; name: string }[]; users: { id: string; name: string; email: string }[]; branches: { id: string; name: string }[] }) {
  return (
    <form action={saveEmployee} className="form-grid">
      {e ? <input type="hidden" name="id" value={e.id} /> : null}
      <label className="f">Ad<input name="firstName" required maxLength={60} defaultValue={e?.firstName} /></label>
      <label className="f">Soyad<input name="lastName" required maxLength={60} defaultValue={e?.lastName} /></label>
      <label className="f">Sicil no<input name="code" maxLength={30} defaultValue={e?.code ?? ""} /></label>
      <label className="f">Departman<select name="departmentId" defaultValue={e?.departmentId ?? ""}><option value="">—</option>{departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
      <label className="f">Görev / unvan<input name="title" maxLength={80} defaultValue={e?.title ?? ""} placeholder="Örn. Servis teknisyeni" /></label>
      {branches.length > 1 ? <label className="f">Şube<select name="branchId" defaultValue={e?.branchId ?? ""}><option value="">—</option>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label> : null}
      <label className="f">Giriş hesabı<select name="userId" defaultValue={e?.userId ?? ""}><option value="">Girişi yok</option>{users.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}</select></label>
      <label className="f">Cep telefonu<input name="mobile" type="tel" defaultValue={e?.mobile ?? ""} /></label>
      <label className="f">Ev / sabit telefon<input name="phone" type="tel" defaultValue={e?.phone ?? ""} /></label>
      <label className="f">E-posta<input name="email" type="email" defaultValue={e?.email ?? ""} /></label>
      <label className="f wide">Adres<input name="address" maxLength={300} defaultValue={e?.address ?? ""} /></label>
      <label className="f">Acil durumda aranacak kişi<input name="emergencyName" maxLength={80} defaultValue={e?.emergencyName ?? ""} /></label>
      <label className="f">Acil durum telefonu<input name="emergencyPhone" type="tel" defaultValue={e?.emergencyPhone ?? ""} /></label>
      <label className="f">İşe giriş tarihi<input name="startDate" type="date" defaultValue={isoDate(e?.startDate)} /></label>
      <label className="f">İşten çıkış tarihi<input name="endDate" type="date" defaultValue={isoDate(e?.endDate)} /></label>
      <label className="f">Çalışma şekli<select name="employmentType" defaultValue={e?.employmentType ?? ""}><option value="">—</option>{Object.entries(EMPLOYMENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label className="f">Öğrenim durumu<select name="educationLevel" defaultValue={e?.educationLevel ?? ""}><option value="">—</option>{Object.entries(EDUCATION_LEVELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label className="f">Ehliyet sınıfı<input name="driverLicense" maxLength={20} defaultValue={e?.driverLicense ?? ""} placeholder="Örn. B" /></label>
      <p className="small muted wide" style={{ marginBottom: 0 }}><b>Kimlik ve özlük bilgileri</b> · yalnız personel yönetimi yetkisi olanlar görür.</p>
      <label className="f">T.C. kimlik no<input name="tcNo" inputMode="numeric" maxLength={11} pattern="\d{11}" defaultValue={e?.tcNo ?? ""} /></label>
      <label className="f">Doğum tarihi<input name="birthDate" type="date" defaultValue={isoDate(e?.birthDate)} /></label>
      <label className="f">Doğum yeri<input name="birthPlace" maxLength={60} defaultValue={e?.birthPlace ?? ""} /></label>
      <label className="f">SGK sicil no<input name="sgkNo" maxLength={30} defaultValue={e?.sgkNo ?? ""} /></label>
      <label className="f">Kan grubu<select name="bloodType" defaultValue={e?.bloodType ?? ""}><option value="">—</option>{BLOOD_TYPES.map((b) => <option key={b} value={b}>{b}</option>)}</select></label>
      {money ? <>
        <label className="f">Banka<input name="bankName" maxLength={80} defaultValue={e?.bankName ?? ""} /></label>
        <label className="f">IBAN<input name="iban" maxLength={34} defaultValue={e?.iban ?? ""} placeholder="TR.." /></label>
      </> : <p className="small muted wide">Banka ve IBAN yalnız maaş yetkisi olan kullanıcı tarafından değiştirilir.</p>}
      <label className="f">Yıllık izin hakkı (gün)<input name="annualLeaveDays" type="number" step="0.5" min="0" max="60" defaultValue={e ? n(e.annualLeaveDays as never) : 14} /></label>
      <label className="f">Devreden izin (gün)<input name="leaveCarryOver" type="number" step="0.5" defaultValue={e ? n(e.leaveCarryOver as never) : 0} /></label>
      <label className="f wide">Not<input name="note" maxLength={500} defaultValue={e?.note ?? ""} /></label>
      {e ? <label className="chk wide"><input type="checkbox" name="active" defaultChecked={e.active} /> Çalışıyor (çıkış tarihi girilince pasife geçer)</label> : null}
      <div className="wide"><Submit className="primary">Kaydet</Submit></div>
    </form>
  );
}
