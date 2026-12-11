import Link from "next/link";
import type { BankAccount, PosDevice } from "@prisma/client";
import { db } from "@/lib/db";
import { Card, F } from "@/components/ui";
import { Submit } from "@/components/client";
import { CURRENCY_LABEL } from "@/components/settings";
import { deleteBank, saveBank, savePos } from "@/app/actions/settings";

export function BankForm({ b }: { b?: BankAccount | null }) {
  return (
    <>
      <form action={saveBank}>
        {b ? <input type="hidden" name="id" value={b.id} /> : null}
        <Card>
          <div className="form-grid">
            <F label="Banka adı *"><input name="name" defaultValue={b?.name ?? ""} required /></F>
            <F label="Şube"><input name="branch" defaultValue={b?.branch ?? ""} placeholder="Şube adı / kodu" /></F>
            <F label="Hesap sahibi"><input name="accountHolder" defaultValue={b?.accountHolder ?? ""} placeholder="Unvan" /></F>
            <F label="Hesap türü (para birimi)">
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

export async function PosForm({ p }: { p?: PosDevice | null }) {
  const banks = await db.bankAccount.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  return (
    <form action={savePos}>
      {p ? <input type="hidden" name="id" value={p.id} /> : null}
      <Card>
        <div className="form-grid">
          <F label="POS adı *"><input name="name" defaultValue={p?.name ?? ""} placeholder="Ör. Ofis POS" required /></F>
          <F label="Banka *"><select name="bankAccountId" defaultValue={p?.bankAccountId ?? ""} required><option value="">Seçin</option>{banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></F>
          <F label="Terminal no"><input name="terminalNo" defaultValue={p?.terminalNo ?? ""} /></F>
          <F label="Not" wide><textarea name="notes" defaultValue={p?.notes ?? ""} /></F>
        </div>
        <div className="actions" style={{ marginTop: 10 }}><Link className="btn" href="/ayarlar/odeme">Vazgeç</Link><Submit className="primary">POS cihazını kaydet</Submit></div>
      </Card>
    </form>
  );
}
