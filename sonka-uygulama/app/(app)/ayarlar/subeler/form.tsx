import Link from "next/link";
import type { Branch } from "@prisma/client";
import { db } from "@/lib/db";
import { Card, F } from "@/components/ui";
import { Submit } from "@/components/client";
import { AddressFields } from "@/components/address";
import { saveBranch } from "@/app/actions/settings";
import { KeepForm } from "@/components/keep-form";

export async function BranchForm({ b }: { b?: Branch | null }) {
  const users = await db.user.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } });
  const a = b ? { city: b.province, district: b.district, neighborhood: b.neighborhood, avenue: b.street, street: b.alley, apartmentName: b.buildingName, buildingNo: b.buildingNo, floor: b.floor, apartmentNo: b.apartmentNo, addressNote: b.directions } : null;
  return (
    <KeepForm action={saveBranch}>
      {b ? <input type="hidden" name="id" value={b.id} /> : null}
      <Card>
        <div className="form-grid">
          <F label="Şube adı *"><input name="name" defaultValue={b?.name ?? ""} placeholder="Ör. Kadıköy şubesi" required /></F>
          <F label="Sorumlu">
            <select name="managerId" defaultValue={b?.managerId ?? ""}><option value="">Seçilmedi</option>{users.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
          </F>
          <F label="Telefon"><input name="phone" defaultValue={b?.phone ?? ""} /></F>
          <F label="İkinci telefon"><input name="phone2" defaultValue={b?.phone2 ?? ""} /></F>
          <F label="E-posta"><input type="email" name="email" defaultValue={b?.email ?? ""} /></F>
        </div>
        <h3>Adres</h3>
        <AddressFields a={a} />
        <div className="form-grid"><F label="Not" wide><textarea name="note" defaultValue={b?.note ?? ""} /></F></div>
        <div className="actions" style={{ marginTop: 10 }}><Link className="btn" href="/ayarlar/subeler">Vazgeç</Link><Submit className="primary">Şubeyi kaydet</Submit></div>
      </Card>
    </KeepForm>
  );
}
