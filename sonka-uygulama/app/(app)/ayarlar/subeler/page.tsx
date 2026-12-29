import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { showPhone } from "@/lib/format";
import { PageHead, Card, Table, Badge } from "@/components/ui";
import { Submit } from "@/components/client";
import { addressLine } from "@/components/address";
import { deleteBranch } from "@/app/actions/settings";
import { KeepForm } from "@/components/keep-form";

export default async function Subeler() {
  await requirePerm("settings.general");
  const list = await db.branch.findMany({ orderBy: [{ isMain: "desc" }, { name: "asc" }], include: { manager: { select: { name: true } }, _count: { select: { users: true } } } });
  return (
    <>
      <PageHead title="Şubeler" sub="Kullanıcının şubesi Kullanıcılar sayfasında seçilir; üst çubukta aktif şube adı görünür.">
        <Link className="btn primary" href="/ayarlar/subeler/yeni">Şube ekle</Link>
      </PageHead>
      <Card>
        <Table head={["Şube", "İl / ilçe", "Adres", "Sorumlu", "Telefon", "E-posta", "Kullanıcı", ""]} foot={`${list.length} kayıt`}>
          {list.map((b) => (
            <tr key={b.id}>
              <td><Link href={`/ayarlar/subeler/${b.id}`}>{b.name}</Link> {b.isMain ? <Badge kind="COMPLETED">Ana şube</Badge> : null}</td>
              <td>{[b.province, b.district].filter(Boolean).join(" / ") || "—"}</td>
              <td className="small">{addressLine({ neighborhood: b.neighborhood, avenue: b.street, street: b.alley, apartmentName: b.buildingName, buildingNo: b.buildingNo, floor: b.floor, apartmentNo: b.apartmentNo })}</td>
              <td>{b.manager?.name ?? "—"}</td>
              <td>{showPhone(b.phone)}</td>
              <td>{b.email ?? "—"}</td>
              <td className="r">{b._count.users}</td>
              <td><div className="actions">
                <Link className="btn sm" href={`/ayarlar/subeler/${b.id}`}>Düzenle</Link>
                {!b.isMain ? <KeepForm action={deleteBranch}><input type="hidden" name="id" value={b.id} /><Submit className="sm danger" confirm={`${b.name} silinsin mi?`}>Sil</Submit></KeepForm> : null}
              </div></td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
