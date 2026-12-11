import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table } from "@/components/ui";
import { Submit } from "@/components/client";
import { BankTable } from "@/components/settings";
import { deletePos } from "@/app/actions/settings";

export default async function BankaPos() {
  await requirePerm("settings.bankPos");
  const [banks, pos] = await Promise.all([
    db.bankAccount.findMany({ orderBy: [{ isDefault: "desc" }, { name: "asc" }], include: { _count: { select: { posDevices: true } } } }),
    db.posDevice.findMany({ orderBy: { name: "asc" }, include: { bankAccount: { select: { name: true } } } }),
  ]);
  return (
    <>
      <PageHead title="Banka ve POS" sub="Kart çekiminde POS ve banka, havale / EFT'de alıcı banka buradan seçilir. Her banka hesabı aynı zamanda bir kasa gibi bakiye tutar." />
      <Card title="Bankalar" right={<Link className="btn primary" href="/ayarlar/odeme/banka/yeni">Yeni banka</Link>}>
        <BankTable banks={banks} canEdit />
      </Card>
      <Card title="POS cihazları" right={banks.length ? <Link className="btn primary" href="/ayarlar/odeme/pos/yeni">Yeni POS</Link> : <span className="small muted">Önce banka hesabı ekleyin</span>}>
        {pos.length ? (
          <Table head={["POS", "Banka", "Terminal no", ""]} foot={`${pos.length} kayıt`}>
            {pos.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td><td>{p.bankAccount.name}</td><td>{p.terminalNo ?? "—"}</td>
                <td className="actions">
                  <Link className="btn sm" href={`/ayarlar/odeme/pos/${p.id}`}>Düzenle</Link>
                  <form action={deletePos}><input type="hidden" name="id" value={p.id} /><Submit className="sm danger" confirm={`${p.name} silinsin mi?`}>Sil</Submit></form>
                </td>
              </tr>
            ))}
          </Table>
        ) : <p className="muted">POS cihazı yok.</p>}
      </Card>
    </>
  );
}
