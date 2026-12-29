import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, n, qty } from "@/lib/format";
import { stockRefs, WarehouseOptions } from "@/lib/stockView";
import { PageHead, Card, Empty, SubTabs } from "@/components/ui";
import { sideTabs } from "@/lib/menu-tabs";
import { Submit } from "@/components/client";
import { cancelLoan, closeLoan, resolveNegative } from "@/app/actions/stock";
import { FEATURES } from "@/lib/features";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

export default async function Eksi() {
  await requirePerm("stock.manage");
  const refs = await stockRefs();
  const [neg, loans] = await Promise.all([
    db.stockLevel.findMany({ where: { quantity: { lt: 0 } }, include: { product: { include: { unit: true } }, warehouse: true }, orderBy: { product: { name: "asc" } } }),
    FEATURES.partner ? db.partnerLoan.findMany({ where: { closedAt: null } }) : Promise.resolve([]),
  ]);
  const wos = new Map((loans.some((l) => l.workOrderId) ? await db.workOrder.findMany({ where: { id: { in: loans.map((l) => l.workOrderId).filter((x): x is string => !!x) } }, select: { id: true, orderNo: true } }) : []).map((w) => [w.id, w.orderNo]));
  const prod = loans.length ? await db.product.findMany({ where: { id: { in: loans.map((l) => l.productId) } }, select: { id: true, name: true } }) : [];
  return (
    <>
      <PageHead title={FEATURES.partner ? "Eksi stok / ödünç" : "Eksi stok"} sub="Personel sistemde kaydı olmayan ürünü kullanınca deposunda eksi görünür." />
      <SubTabs items={await sideTabs("stock", "/stok")} active="/stok/eksi" />
      <Card title="Nasıl kapatılır?">
        <p className="small">Çoğunlukla mal gelmiş ama girilmemiştir: satırdaki kutuya adedi yazıp <b>Stok girişi yap</b>; eksi kendiliğinden kapanır. İpucu: kullanılan + depoda duran adedi yazın (1 takıldı, 3 depoda → 4). {FEATURES.partner ? "Personel firma malını taktıysa veya başka depodan alındıysa" : "Ürün başka depodan alındıysa ya da nereden geldiği bilinmiyorsa"} <b>Başka bir durum mu?</b> bölümünü açın.</p>
      </Card>
      <Card title={`Eksi satırlar (${neg.length})`}>
        {neg.length === 0 ? <Empty>Eksi stok yok.</Empty> : neg.map((l) => {
          const miss = -n(l.quantity);
          return (
            <div key={l.id} className="card">
              <div className="row-between"><b>{l.product.name}</b><b style={{ color: "var(--bad)" }}>{qty(l.quantity)} {l.product.unit?.name ?? ""}</b></div>
              <div className="small muted">{l.warehouse.name}{FEATURES.partner ? <> · {refs.ownerName(l.owner, l.ownerPartnerId)}ndan</> : null} {qty(miss)} adet kayıtsız kullanılmış</div>
              <KeepForm action={resolveNegative} className="inline" style={{ marginTop: 6 }}>
                <input type="hidden" name="id" value={l.id} /><input type="hidden" name="how" value="IN" />
                <label className="f">Miktar<NumInput kind="qty" name="quantity" defaultValue={String(miss)} style={{ width: 80 }} /></label>
                <input name="note" placeholder="Not (isteğe bağlı)" />
                <Submit className="primary sm">Stok girişi yap</Submit>
              </KeepForm>
              <details><summary className="small">Başka bir durum mu?</summary>
                <KeepForm action={resolveNegative} className="inline">
                  <input type="hidden" name="id" value={l.id} />
                  <label className="f">Bu ürün nereden geldi?
                    <select name="how" required defaultValue="">
                      <option value="" disabled>Seçin</option>
                      <option value="FROM">{FEATURES.partner ? `${refs.ownerName(l.owner, l.ownerPartnerId)} başka` : "Başka"} bir depodan alındı</option>
                      {FEATURES.partner && l.owner === "PARTNER" ? <option value="LOAN">Firma malı takıldı (ödünç say)</option> : null}
                      <option value="RESET">Nereden geldiği bilinmiyor (sıfırla)</option>
                    </select>
                  </label>
                  <label className="f">{FEATURES.partner ? "Depo (başka depo / ödünç için)" : "Depo (başka depo için)"}<select name="fromWarehouseId" defaultValue=""><option value="">—</option><WarehouseOptions refs={refs} /></select></label>
                  <label className="f">Açıklama<input name="note" placeholder="ör. sayımda fark çıktı" /></label>
                  <Submit className="sm">Kaydet ve kapat</Submit>
                </KeepForm>
              </details>
            </div>
          );
        })}
      </Card>
      {FEATURES.partner ? <Card title={`Partnerlere ödünç verilen firma malları (${loans.length})`}>
        <p className="small muted">Partner kendi malını gönderince önce partner adına stok girişi yapın, sonra ödüncü kapatın: o depodaki partner malından ödünç kadarı firma stoğuna geçer.</p>
        {loans.length === 0 ? <Empty>Açık ödünç yok.</Empty> : loans.map((l) => (
          <div key={l.id} className="row-between small" style={{ marginBottom: 6 }}>
            <span><b>{prod.find((p) => p.id === l.productId)?.name ?? "Ürün"}</b> · {qty(l.quantity)} · {refs.partners.find((p) => p.id === l.partnerId)?.name ?? "Partner"}{l.warehouseId ? ` · ${refs.warehouses.find((w) => w.id === l.warehouseId)?.name ?? "Depo"} deposundan` : ""} · açılış {d(l.createdAt)}{l.workOrderId && wos.get(l.workOrderId) ? <> · <Link href={`/is-emirleri/${l.workOrderId}`}>Servis #{wos.get(l.workOrderId)}</Link></> : null}</span>
            <span className="inline">
              <KeepForm action={closeLoan} className="inline"><input type="hidden" name="id" value={l.id} /><select name="warehouseId" required defaultValue={l.warehouseId ?? ""}><option value="" disabled>Depo</option><WarehouseOptions refs={refs} /></select><Submit className="sm">Ödüncü kapat</Submit></KeepForm>
              {!l.workOrderItemId ? <KeepForm action={cancelLoan} className="inline"><input type="hidden" name="id" value={l.id} /><input type="hidden" name="ack" value="on" /><Submit className="sm danger" confirm="Ödünç geri alınsın mı? İki stok hareketi birlikte silinir.">Geri al</Submit></KeepForm> : null}
            </span>
          </div>
        ))}
      </Card> : null}
    </>
  );
}
