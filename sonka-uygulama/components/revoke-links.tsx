// Paylaşılan ekstre / belge bağlantılarını süreleri dolmadan kapatan küçük form (sunucu bileşeni).
import { Submit } from "@/components/client";
import { revokeDocLinks, revokeStatementLinks } from "@/app/actions/share";
import { KeepForm } from "@/components/keep-form";

export function RevokeDocLinks({ kind, id }: { kind: "teklif" | "siparis" | "servis" | "fatura"; id: string }) {
  return (
    <KeepForm action={revokeDocLinks} style={{ marginTop: 8 }}>
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={id} />
      <Submit className="btn sm" confirm="Daha önce gönderilen bütün bağlantılar kapansın mı? Müşteri eski bağlantıyı açamaz; gerekirse yeni bağlantıyı gönderirsiniz.">Gönderilen bağlantıları iptal et</Submit>
    </KeepForm>
  );
}

export function RevokeStatementLinks({ customerId }: { customerId: string }) {
  return (
    <KeepForm action={revokeStatementLinks} style={{ marginTop: 8 }}>
      <input type="hidden" name="customerId" value={customerId} />
      <Submit className="btn sm" confirm="Daha önce gönderilen bütün ekstre bağlantıları kapansın mı? Cari eski bağlantıyı açamaz.">Gönderilen bağlantıları iptal et</Submit>
    </KeepForm>
  );
}
