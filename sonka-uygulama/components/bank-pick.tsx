// [MÜŞTERİ 2026-12-24] Kartla ve havaleyle ödemede banka hesabı seçilir (Wolvox gibi; ayrı POS tanımı yok).
// Banka hesabı yoksa kısa açıklama ve (yetkisi olana) "Banka hesabı ekle" bağlantısı görünür.
import Link from "next/link";

export function NoBankNote({ canAdd }: { canAdd: boolean }) {
  return <p className="small muted wide">Kart ve havale için banka hesabı gerekir.{canAdd ? <> <Link href="/finans/bankalar/yeni">Banka hesabı ekle</Link></> : null}</p>;
}

export function BankPick({ banks, canAdd, label = "Banka hesabı (kart / havale)" }: { banks: { id: string; name: string }[]; canAdd: boolean; label?: string }) {
  if (!banks.length) return <NoBankNote canAdd={canAdd} />;
  return <label className="f">{label}<select name="bankId" defaultValue={banks[0].id}>{banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>;
}
