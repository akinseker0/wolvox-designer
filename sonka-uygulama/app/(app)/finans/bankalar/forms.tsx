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
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

export async function BankForm({ b, pos }: { b?: BankAccount | null; pos?: PosDevice | null }) {
  const [parents, users] = await Promise.all([
    db.bankAccount.findMany({ where: { parentId: null, kind: { not: "KREDI_KARTI" }, ...(b ? { NOT: { id: b.id } } : {}) }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    db.user.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  // [MÜŞTERİ 2026-12-24] sade form: türe göre alanlar (CSS :has ile), gerisi "Diğer seçenekler"; gizli alanlar da gönderilir, kayıtlı değer silinmez
  const other = !!(b && (b.branch || b.accountNo || b.accountHolder || b.parentId || b.openedAt || b.closedAt || !b.showOnDocs || b.notes || pos?.commissionRate != null || pos?.valorDays));
  return (
    <>
      <KeepForm action={saveBank} className="bank-form">
        {b ? <input type="hidden" name="id" value={b.id} /> : null}
        <Card>
          <div className="form-grid">
            <F label="Hesap adı *"><input name="name" defaultValue={b?.name ?? ""} required placeholder="Ör. Ziraat vadesiz TL" /></F>
            <F label="Banka"><input name="bankName" defaultValue={b?.bankName ?? ""} placeholder="Ör. Ziraat Bankası" /></F>
            <F label="Hesap türü"><select name="kind" defaultValue={b?.kind ?? "VADESIZ"}>{Object.entries(BANK_KIND).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></F>
            <div className="k-noncard"><F label="IBAN"><input name="iban" defaultValue={b?.iban ?? ""} placeholder="TR00 0000 0000 0000 0000 0000 00" /></F></div>
            <F label="Para birimi">
              <select name="currency" defaultValue={b?.currency ?? "TRY"}>{Object.entries(CURRENCY_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
            </F>
            <label className="f"><span><input type="checkbox" name="isDefault" defaultChecked={b?.isDefault ?? false} /> Varsayılan hesap</span></label>
            <div className="k-limit"><F label="Limit"><NumInput kind="money" name="creditLimit" min="0" defaultValue={b?.creditLimit != null ? n(b.creditLimit) : ""} /></F></div>
            <div className="k-faiz"><F label="Faiz oranı (yıllık %)"><NumInput kind="rate" name="interestRate" min="0" defaultValue={b?.interestRate != null ? n(b.interestRate) : ""} /></F></div>
            <div className="k-card"><F label="Hesap kesim günü"><input name="statementDay" type="number" min="1" max="28" defaultValue={b?.statementDay ?? ""} placeholder="1-28" /></F></div>
            <div className="k-card"><F label="Son ödeme günü"><input name="dueDay" type="number" min="1" max="28" defaultValue={b?.dueDay ?? ""} placeholder="1-28" /></F></div>
            <div className="k-card"><F label="Kartın son 4 hanesi"><input name="last4" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} defaultValue={b?.last4 ?? ""} placeholder="Kart numarası saklanmaz" /></F></div>
            <div className="k-card"><F label="Kartı kullanan personel"><select name="cardHolderUserId" defaultValue={b?.cardHolderUserId ?? ""}><option value="">—</option>{users.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></F></div>
          </div>
          <details className="diger" open={other} style={{ marginTop: 10 }}>
            <summary><b>Diğer seçenekler</b></summary>
            <div className="form-grid" style={{ marginTop: 8 }}>
              <F label="Şube"><input name="branch" defaultValue={b?.branch ?? ""} placeholder="Şube adı / kodu" /></F>
              <div className="k-noncard"><F label="Hesap no"><input name="accountNo" defaultValue={b?.accountNo ?? ""} /></F></div>
              <F label="Hesap sahibi"><input name="accountHolder" defaultValue={b?.accountHolder ?? ""} placeholder="Unvan" /></F>
              <div className="k-noncard"><F label="Ana hesap (alt hesapsa)"><select name="parentId" defaultValue={b?.parentId ?? ""}><option value="">Yok, ana hesap</option>{parents.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></F></div>
              <F label="Açılış tarihi"><input name="openedAt" type="date" defaultValue={b?.openedAt ? isoDate(b.openedAt) : ""} /></F>
              <F label="Kapanış tarihi"><input name="closedAt" type="date" defaultValue={b?.closedAt ? isoDate(b.closedAt) : ""} /></F>
              <label className="f k-noncard"><span><input type="checkbox" name="showOnDocs" defaultChecked={b ? b.showOnDocs : true} /> Belgelerde göster (teklif, borç hatırlatma mesajı, fatura)</span></label>
              <div className="k-noncard"><F label="Kart komisyonu (peşin %)"><NumInput kind="pct" name="posCommissionRate" min="0" max="99" defaultValue={pos?.commissionRate != null ? n(pos.commissionRate) : ""} placeholder="Boşsa 0" /></F></div>
              <div className="k-noncard"><F label="Kart parasının yatma günü (valör)"><input name="posValorDays" type="number" min="0" defaultValue={pos?.valorDays ?? 0} /></F></div>
              <F label="Not" wide><textarea name="notes" defaultValue={b?.notes ?? ""} /></F>
            </div>
            <p className="small muted k-noncard">Kartla alınan ödeme bu hesaba yazılır. Komisyon ve paranın yatma günü POS raporunda kullanılır; yatma günü hafta sonuna ya da resmî tatile denk gelirse sonraki iş gününe kayar.</p>
          </details>
          <div className="actions" style={{ marginTop: 10 }}><Link className="btn" href="/finans/bankalar">Vazgeç</Link><Submit className="primary">Bankayı kaydet</Submit></div>
        </Card>
      </KeepForm>
      {b ? <KeepForm action={deleteBank}><input type="hidden" name="id" value={b.id} /><Submit className="danger" confirm={`${b.name} silinsin mi?`}>Banka hesabını sil</Submit></KeepForm> : null}
    </>
  );
}

/** Taksitli çekimde komisyon ve valör (Wolvox BANKA_POS_DETAY_VADE) */
export function PosRates({ bankId, rates }: { bankId: string; rates: PosRate[] }) {
  return (
    <details className="card">
      <summary><b>Kartla ödeme: taksit oranları (isteğe bağlı)</b>{rates.length ? <span className="small muted"> · {rates.length} oran</span> : null}</summary>
      <p className="small muted">Kart tahsilatında seçilen taksit sayısına göre komisyon ve paranın serbest kalacağı gün. Tanımlı olmayan taksitte peşin oran kullanılır.</p>
      {rates.length ? (
        <Table head={["Taksit", "Komisyon", "Valör", ""]}>
          {[...rates].sort((a, b) => a.installments - b.installments).map((r) => (
            <tr key={r.id}>
              <td>{r.installments === 1 ? "Peşin" : `${r.installments} taksit`}</td><td>%{n(r.commissionRate).toLocaleString("tr-TR")}</td><td>{r.valorDays} gün</td>
              <td><div className="actions"><KeepForm action={deletePosRate}><input type="hidden" name="id" value={r.id} /><Submit className="sm danger">Sil</Submit></KeepForm></div></td>
            </tr>
          ))}
        </Table>
      ) : null}
      <KeepForm action={savePosRate} className="form-grid" style={{ marginTop: 10 }}>
        <input type="hidden" name="bankId" value={bankId} />
        <F label="Taksit sayısı"><input name="installments" type="number" min="2" max="36" required /></F>
        <F label="Komisyon (%)"><NumInput kind="pct" name="commissionRate" min="0" max="99" required /></F>
        <F label="Valör (gün)"><input name="valorDays" type="number" min="0" defaultValue={0} /></F>
        <div className="wide"><Submit className="primary">Oranı kaydet</Submit></div>
      </KeepForm>
    </details>
  );
}
