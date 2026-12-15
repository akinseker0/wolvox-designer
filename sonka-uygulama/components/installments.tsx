import { INSTALLMENTS } from "@/lib/bank-labels";

/** Kart çekiminde taksit seçimi (POS komisyonu ve valör taksite göre hesaplanır). */
export function InstallmentSelect({ label = "Taksit (kartta)" }: { label?: string }) {
  return <label className="f">{label}<select name="installments" defaultValue="1">{INSTALLMENTS.map((x) => <option key={x} value={x}>{x === 1 ? "Peşin" : `${x} taksit`}</option>)}</select></label>;
}
