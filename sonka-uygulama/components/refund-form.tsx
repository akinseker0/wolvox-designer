import { Submit } from "@/components/client";
import { refundPayment } from "@/app/actions/refunds";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

type P = { id: string; amount: unknown; method: string; reversedAt: Date | null; refundOfId?: string | null; collectedByPartner?: boolean };

/** Tahsilat satırının yanında "İade" açılır formu (kısmi ya da tam). Kalan iade edilebilir tutar sunucuda yeniden denetlenir. */
export function RefundForm({ p, left, back, online }: { p: P; left: number; back: string; online?: boolean }) {
  if (p.reversedAt || p.refundOfId || p.method === "OPEN" || p.collectedByPartner || !(left > 0.009)) return null;
  return (
    <details className="inline">
      <summary className="small">İade</summary>
      <KeepForm action={refundPayment} className="inline" style={{ marginTop: 4, flexWrap: "wrap" }}>
        <input type="hidden" name="id" value={p.id} /><input type="hidden" name="back" value={back} />
        <NumInput kind="money" name="amount" min="0.01" max={left} defaultValue={left.toFixed(2)} style={{ width: 110 }} aria-label="İade tutarı" />
        <input name="reason" required placeholder="İade sebebi" style={{ width: 180 }} />
        {online ? <label className="small"><input type="checkbox" name="providerRefunded" /> Sağlayıcıda iade edildi</label> : null}
        <Submit className="sm danger" confirm="İade yazılsın mı? Tutar kasadan / bankadan çıkar, müşterinin kalan borcu artar.">İade et</Submit>
      </KeepForm>
    </details>
  );
}

/** Her tahsilat için kalan iade edilebilir tutar (iade satırları düşülür). */
export function refundLeft(pays: { id: string; amount: unknown; reversedAt: Date | null; refundOfId?: string | null }[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const p of pays) if (!p.refundOfId && !p.reversedAt) m.set(p.id, Number(p.amount));
  for (const p of pays) if (p.refundOfId && !p.reversedAt && m.has(p.refundOfId)) m.set(p.refundOfId, Math.round((m.get(p.refundOfId)! + Number(p.amount)) * 100) / 100);
  return m;
}
