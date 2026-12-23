import Link from "next/link";
import type { BankAccount, PosDevice, PosRate } from "@prisma/client";
import { db } from "@/lib/db";
import { Card, F } from "@/components/ui";
import { Submit } from "@/components/client";
import { CURRENCY_LABEL } from "@/components/settings";
import { deleteBank, saveBank, savePos } from "@/app/actions/settings";
import { deletePosRate, savePosRate } from "@/app/actions/bank";
import { BANK_KIND } from "@/lib/bank-labels";
import { isoDate, n } from "@/lib/format";
import { Table } from "@/components/ui";

export async function BankForm({ b }: { b?: BankAccount | null }) {
  const [parents, users] = await Promise.all([
    db.bankAccount.findMany({ where: { parentId: null, kind: { not: "KREDI_KARTI" }, ...(b ? { NOT: { id: b.id } } : {}) }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    db.user.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  return (
    <>
      <form action={saveBank}>
        {b ? <input type="hidden" name="id" value={b.id} /> : null}
        <Card>
          <div className="form-grid">
            <F label="Hesap adı *"><input name="name" defaultValue={b?.name ?? ""} required placeholder="Ör. Ziraat vadesiz TL" /></F>
            <F label="Banka"><input name="bankName" defaultValue={b?.bankName ?? ""} placeholder="Ör. Ziraat Bankası" /></F>
            <F label="Hesap türü"><select name="kind" defaultValue={b?.kind ?? "VADESIZ"}>{Object.entries(BANK_KIND).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></F>
            <F label="Ana hesap (alt hesapsa)"><select name="parentId" defaultValue={b?.parentId ?? ""}><option value="">Yok, ana hesap</option>{parents.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></F>
            <F label="Limit (KMH, kredi, kredi kartı)"><input name="creditLimit" type="number" step="0.01" min="0" defaultValue={b?.creditLimit != null ? n(b.creditLimit) : ""} /></F>
            <F label="Kart: hesap kesim günü"><input name="statementDay" type="number" min="1" max="28" defaultValue={b?.statementDay ?? ""} placeholder="Yalnız kredi kartı, 1-28" /></F>
            <F label="Kart: son ödeme günü"><input name="dueDay" type="number" min="1" max="28" defaultValue={b?.dueDay ?? ""} placeholder="Yalnız kredi kartı, 1-28" /></F>
            <F label="Kart: son 4 hane"><input name="last4" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} defaultValue={b?.last4 ?? ""} placeholder="Kart numarası saklanmaz" /></F>
            <F label="Kart: kullanan personel"><select name="cardHolderUserId" defaultValue={b?.cardHolderUserId ?? ""}><option value="">—</option>{users.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></F>
            <F label="Faiz oranı (yıllık %)"><input name="interestRate" type="number" step="0.0001" min="0" defaultValue={b?.interestRate != null ? n(b.interestRate) : ""} /></F>
            <F label="Açılış tarihi"><input name="openedAt" type="date" defaultValue={b?.openedAt ? isoDate(b.openedAt) : ""} /></F>
            <F label="Kapanış tarihi"><input name="closedAt" type="date" defaultValue={b?.closedAt ? isoDate(b.closedAt) : ""} /></F>
            <F label="Şube"><input name="branch" defaultValue={b?.branch ?? ""} placeholder="Şube adı / kodu" /></F>
            <F label="Hesap sahibi"><input name="accountHolder" defaultValue={b?.accountHolder ?? ""} placeholder="Unvan" /></F>
            <F label="Para birimi">
              <select name="currency" defaultValue={b?.currency ?? "TRY"}>{Object.entries(CURRENCY_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
            </F>
            <F label="Hesap no"><input name="accountNo" defaultValue={b?.accountNo ?? ""} /></F>
            <F label="IBAN"><input name="iban" defaultValue={b?.iban ?? ""} placeholder="TR00 0000 0000 0000 0000 0000 00" /></F>
            <label className="f"><span><input type="checkbox" name="showOnDocs" defaultChecked={b ? b.showOnDocs : true} /> Belgelerde göster (teklif, alacak mesajı, fatura)</span></label>
            <label className="f"><span><input type="checkbox" name="isDefault" defaultChecked={b?.isDefault ?? false} /> Varsayılan hesap</span></label>
            <F label="Not" wide><textarea name="notes" defaultValue={b?.notes ?? ""} /></F>
          </div>
          <div className="actions" style={{ marginTop: 10 }}><Link className="btn" href="/ayarlar/odeme">Vazgeç</Link><Submit className="primary">Bankayı kaydet</Submit></div>
        </Card>
      </form>
      {b ? <form action={deleteBank}><input type="hidden" name="id" value={b.id} /><Submit className="danger" confirm={`${b.name} silinsin mi?`}>Banka hesabını sil</Submit></form> : null}
    </>
  );
}

export async function PosForm({ p }: { p?: (PosDevice & { rates?: PosRate[] }) | null }) {
  const banks = await db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" } }, orderBy: { name: "asc" }, select: { id: true, name: true } });
  return (
    <form action={savePos}>
      {p ? <input type="hidden" name="id" value={p.id} /> : null}
      <Card>
        <div className="form-grid">
          <F label="POS adı *"><input name="name" defaultValue={p?.name ?? ""} placeholder="Ör. Ofis POS" required /></F>
          <F label="Banka *"><select name="bankAccountId" defaultValue={p?.bankAccountId ?? ""} required><option value="">Seçin</option>{banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></F>
          <F label="Terminal no"><input name="terminalNo" defaultValue={p?.terminalNo ?? ""} /></F>
          <F label="Peşin çekim komisyonu (%)"><input name="commissionRate" type="number" step="0.01" min="0" max="99" defaultValue={p?.commissionRate != null ? n(p.commissionRate) : ""} /></F>
          <F label="Valör (gün)"><input name="valorDays" type="number" min="0" defaultValue={p?.valorDays ?? 0} /></F>
          <F label="Not" wide><textarea name="notes" defaultValue={p?.notes ?? ""} /></F>
        </div>
        <div className="actions" style={{ marginTop: 10 }}><Link className="btn" href="/ayarlar/odeme">Vazgeç</Link><Submit className="primary">POS cihazını kaydet</Submit></div>
      </Card>
    </form>
  );
}

/** Taksitli çekimde komisyon ve valör (Wolvox BANKA_POS_DETAY_VADE) */
export function PosRates({ p }: { p: PosDevice & { rates: PosRate[] } }) {
  return (
    <Card title="Taksit oranları">
      <p className="small muted">Kart tahsilatında seçilen taksit sayısına göre komisyon ve paranın serbest kalacağı gün. Tanımlı olmayan taksitte peşin oran kullanılır.</p>
      {p.rates.length ? (
        <Table head={["Taksit", "Komisyon", "Valör", ""]}>
          {[...p.rates].sort((a, b) => a.installments - b.installments).map((r) => (
            <tr key={r.id}>
              <td>{r.installments === 1 ? "Peşin" : `${r.installments} taksit`}</td><td>%{n(r.commissionRate).toLocaleString("tr-TR")}</td><td>{r.valorDays} gün</td>
              <td><div className="actions"><form action={deletePosRate}><input type="hidden" name="id" value={r.id} /><Submit className="sm danger">Sil</Submit></form></div></td>
            </tr>
          ))}
        </Table>
      ) : null}
      <form action={savePosRate} className="form-grid" style={{ marginTop: 10 }}>
        <input type="hidden" name="posDeviceId" value={p.id} />
        <F label="Taksit sayısı"><input name="installments" type="number" min="2" max="36" required /></F>
        <F label="Komisyon (%)"><input name="commissionRate" type="number" step="0.01" min="0" max="99" required /></F>
        <F label="Valör (gün)"><input name="valorDays" type="number" min="0" defaultValue={0} /></F>
        <div className="wide"><Submit className="primary">Oranı kaydet</Submit></div>
      </form>
    </Card>
  );
}
