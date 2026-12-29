"use client";
// [2026-12-29 ekran incelemesi 34] Çek / senet kartında "İşlem yap" tek form: önce işlem seçilir, sonra yalnız o işlemin
// istediği kutular görünür. Kurallar ve hesap değişmedi: gönderim eskisi gibi moveChequeAction'a gider (lib/cheque.ts moveCheque).
import { useState } from "react";
import { KeepForm } from "@/components/keep-form";
import { Submit } from "@/components/client";
import { NumInput } from "@/components/num-input";
import { CariBulSelect } from "@/components/finder";
import { tl } from "@/lib/format";
import { moveChequeAction } from "@/app/actions/cheque";

type Need = { box?: boolean; bank?: boolean; boxOrBank?: boolean; party?: boolean; amount?: boolean; cost?: boolean };
type Opt = { id: string; name: string };
export type IslemSecenek = { kind: string; label: string; hint?: string; need: Need; danger?: boolean };

export function CekIslemForm({ chequeId, acts, boxes, banks, suppliers, rest, defaultBankId, today }: {
  chequeId: string; acts: IslemSecenek[]; boxes: Opt[]; banks: Opt[]; suppliers: Opt[]; rest: number; defaultBankId: string; today: string;
}) {
  const [kind, setKind] = useState(""); // önceden seçili işlem yok
  const [amount, setAmount] = useState("");
  const [cost, setCost] = useState("");
  const a = acts.find((x) => x.kind === kind);
  const need = a?.need ?? {};
  // onay sorusu işlemi ve tutarı söyler: kısmi ödemede yazılan tutar, protestoda masraf, ötekilerde evrakın kalanı
  const sum = need.amount ? (amount ? tl(Number(amount)) : "tutar yazılmadı")
    : need.cost ? (Number(cost) > 0 ? `masraf ${tl(Number(cost))}` : "masrafsız")
    : tl(rest);
  return (
    <KeepForm action={moveChequeAction} className="form-grid">
      <input type="hidden" name="id" value={chequeId} />
      <label className="f">İşlem
        <select name="kind" required value={kind} onChange={(e) => setKind(e.target.value)}>
          <option value="" disabled>Seçin</option>
          {acts.map((x) => <option key={x.kind} value={x.kind}>{x.label}</option>)}
        </select>
      </label>
      <label className="f">Tarih<input type="date" name="date" defaultValue={today} required /></label>
      {a?.hint ? <div className="f wide small muted">{a.hint}</div> : null}
      {need.box ? <label className="f">Kasa<select name="cashboxId" required>{boxes.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label> : null}
      {need.bank ? <label className="f">Banka<select name="bankAccountId" required defaultValue={defaultBankId}>{!defaultBankId ? <option value="" disabled>Seçin</option> : null}{banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label> : null}
      {need.boxOrBank ? <label className="f">Kasa / banka<select name="source" required>{boxes.map((b) => <option key={b.id} value={`box:${b.id}`}>{b.name} (kasa)</option>)}{banks.map((b) => <option key={b.id} value={`bank:${b.id}`}>{b.name}</option>)}</select></label> : null}
      {need.party ? <label className="f">Satıcı<span className="finder-row"><select name="customerId" required defaultValue=""><option value="" disabled>Seçin</option>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select><CariBulSelect name="customerId" tedarikci /></span>{!suppliers.length ? <span className="small muted">Tedarikçi işaretli cari yok.</span> : null}</label> : null}
      {need.amount ? <label className="f">Tutar<NumInput kind="money" name="amount" required min="0" onValue={setAmount} placeholder={`en çok ${rest.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} /></label> : null}
      {need.cost ? <label className="f">Protesto masrafı<NumInput kind="money" name="cost" min="0" onValue={setCost} placeholder="0" /></label> : null}
      <label className="f wide">Açıklama<input name="note" maxLength={200} /></label>
      <div className="f wide">
        <Submit className={a?.danger ? "danger" : undefined} confirm={a ? `${a.label} · ${sum} kaydedilsin mi?` : undefined}>Kaydet</Submit>
      </div>
    </KeepForm>
  );
}
