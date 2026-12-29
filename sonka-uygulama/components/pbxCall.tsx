// "Santralden ara" düğmesi: santral açık ve kullanıcının tıkla-ara yetkisi varsa çıkar.
// Birden çok numarada seçim kutusu gösterir. Arama önce kullanıcının cebini çalar, açınca müşteri aranır.
import { clickToCall } from "@/app/actions/pbx";
import { Submit } from "@/components/client";
import { showPhone } from "@/lib/format";
import { KeepForm } from "@/components/keep-form";

export function PbxCall({ phones, customerId, workOrderId, small }: { phones: (string | null | undefined)[]; customerId?: string; workOrderId?: string; small?: boolean }) {
  const list = [...new Set(phones.filter((p): p is string => !!p))];
  if (!list.length) return null;
  return (
    <KeepForm action={clickToCall} className="inline" style={{ display: "inline-flex", gap: 6 }}>
      {customerId ? <input type="hidden" name="customerId" value={customerId} /> : null}
      {workOrderId ? <input type="hidden" name="workOrderId" value={workOrderId} /> : null}
      {list.length > 1 ? (
        <select name="number" aria-label="Aranacak numara" className={small ? "sm" : undefined}>{list.map((p) => <option key={p} value={p}>{showPhone(p)}</option>)}</select>
      ) : <input type="hidden" name="number" value={list[0]} />}
      <Submit className={small ? "sm" : undefined}>Santralden ara</Submit>
    </KeepForm>
  );
}
