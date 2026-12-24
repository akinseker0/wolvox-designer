import Link from "next/link";
import type { BankAccount, PosDevice, PosRate } from "@prisma/client";
import { db } from "@/lib/db";
import { Card, F } from "@/components/ui";
import { Submit } from "@/components/client";
import { CURRENCY_LABEL } from "@/components/settings";
import { deleteBank, saveBank } from "@/app/actions/settings";
import { deletePosRate, savePosRate } from "@/app/actions/bank";
import { BANK_KIND } from "@/lib/bank-labels";
import { isoDate, n } from "@/lib/format";
import { Table } from "@/components/ui";

export async function BankForm({ b, pos }: { b?: BankAccount | null; pos?: PosDevice | null }) {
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
          {/* [MÜŞTERİ 2026-12-24] kartla ödeme bilgisi bankanın kartında (ayrı POS tanımı yok); boşsa komisyon 0, valör 0 */}
          <details className="wide" open={pos?.commissionRate != null || !!pos?.valorDays} style={{ marginTop: 10 }}>
            <summary><b>Kartla ödeme (isteğe bağlı)</b></summary>
            <p className="small muted">Kartla alınan ödeme bu hesaba yazılır. Komisyon ve paranın hesaba geçeceği gün POS raporunda kullanılır; boş bırakılırsa komisyon 0, valör 0 gün. Kredi kartı hesabında kullanılmaz.</p>
            <div className="form-grid">
              <F label="Peşin çekim komisyonu (%)"><input name="posCommissionRate" type="number" step="0.01" min="0" max="99" defaultValue={pos?.commissionRate != null ? n(pos.commissionRate) : ""} /></F>
              <F label="Paranın yatma günü (valör)"><input name="posValorDays" type="number" min="0" defaultValue={pos?.valorDays ?? 0} /></F>
            </div>
          </details>
          <div className="actions" style={{ marginTop: 10 }}><Link className="btn" href="/ayarlar/odeme">Vazgeç</Link><Submit className="primary">Bankayı kaydet</Submit></div>
        </Card>
      </form>
      {b ? <form action={deleteBank}><input type="hidden" name="id" value={b.id} /><Submit className="danger" confirm={`${b.name} silinsin mi?`}>Banka hesabını sil</Submit></form> : null}
    </>
  );
}

/** Taksitli çekimde komisyon ve valör (Wolvox BANKA_POS_DETAY_VADE) */
export function PosRates({ bankId, rates }: { bankId: string; rates: PosRate[] }) {
  return (
    <Card title="Kartla ödeme: taksit oranları (isteğe bağlı)">
      <p className="small muted">Kart tahsilatında seçilen taksit sayısına göre komisyon ve paranın serbest kalacağı gün. Tanımlı olmayan taksitte peşin oran kullanılır.</p>
      {rates.length ? (
        <Table head={["Taksit", "Komisyon", "Valör", ""]}>
          {[...rates].sort((a, b) => a.installments - b.installments).map((r) => (
            <tr key={r.id}>
              <td>{r.installments === 1 ? "Peşin" : `${r.installments} taksit`}</td><td>%{n(r.commissionRate).toLocaleString("tr-TR")}</td><td>{r.valorDays} gün</td>
              <td><div className="actions"><form action={deletePosRate}><input type="hidden" name="id" value={r.id} /><Submit className="sm danger">Sil</Submit></form></div></td>
            </tr>
          ))}
        </Table>
      ) : null}
      <form action={savePosRate} className="form-grid" style={{ marginTop: 10 }}>
        <input type="hidden" name="bankId" value={bankId} />
        <F label="Taksit sayısı"><input name="installments" type="number" min="2" max="36" required /></F>
        <F label="Komisyon (%)"><input name="commissionRate" type="number" step="0.01" min="0" max="99" required /></F>
        <F label="Valör (gün)"><input name="valorDays" type="number" min="0" defaultValue={0} /></F>
        <div className="wide"><Submit className="primary">Oranı kaydet</Submit></div>
      </form>
    </Card>
  );
}
