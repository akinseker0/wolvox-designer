// [MÜŞTERİ 10a.3, 10b.22] Garantisi biten cihazlar ve değişimi yaklaşan filtreler.
import Link from "next/link";
import { FEATURES } from "@/lib/features";
import { requirePerm, can } from "@/lib/auth";
import { d, showPhone } from "@/lib/format";
import { PageHead, Card, Table, Empty, Badge } from "@/components/ui";
import { readDevRep, warrantyRows, filterRows } from "@/lib/deviceReport";

export default async function CihazRaporu({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const u = await requirePerm("customers.view");
  const f = readDevRep(await searchParams);
  const qs = (o: Partial<Record<string, string>>) => new URLSearchParams({ tur: f.tur, gun: String(f.gun), ...(f.gecmis ? { gecmis: "1" } : {}), ...o } as Record<string, string>).toString();
  const today = new Date(new Date().setHours(0, 0, 0, 0));
  const left = (x: Date | null) => (x ? Math.floor((+x - +today) / 86400000) : 0);
  const badge = (n: number) => <Badge kind={n < 0 ? "CANCELLED" : n <= 7 ? "POSTPONED" : undefined}>{n < 0 ? `${-n} gün geçti` : n === 0 ? "bugün" : `${n} gün`}</Badge>;
  const [w, c] = f.tur === "garanti" ? [await warrantyRows(f), []] : [[], await filterRows(f)];
  return (
    <>
      <PageHead title="Cihaz takibi" sub={FEATURES.cihazGaranti ? "Garantisi bitecek cihazlar ve değişim zamanı gelen filtreler" : "Değişim zamanı gelen filtreler"}>
        <Link className="btn" href="/musteriler">Müşteriler</Link>
        {can(u, "customers.export") ? <a className="btn" href={`/musteriler/cihazlar/disa-aktar?${qs({})}`}>Excel</a> : null}
      </PageHead>
      <div className="tabs">
        {FEATURES.cihazGaranti ? <Link className={f.tur === "garanti" ? "on" : ""} href={`?${qs({ tur: "garanti" })}`}>Garanti bitişi</Link> : null}
        <Link className={f.tur === "filtre" ? "on" : ""} href={`?${qs({ tur: "filtre" })}`}>Filtre değişimi</Link>
      </div>
      <form className="inline" method="get" style={{ margin: "8px 0" }}>
        <input type="hidden" name="tur" value={f.tur} />
        <label className="f">Önümüzdeki dönem<select name="gun" defaultValue={String(f.gun)}>{[7, 15, 30, 60, 90, 180, 365, 730].map((g) => <option key={g} value={g}>{g === 365 ? "1 yıl" : g === 730 ? "2 yıl" : `${g} gün`}</option>)}</select></label>
        <label className="chk"><input type="checkbox" name="gecmis" value="1" defaultChecked={f.gecmis} /> Geçmişleri de göster</label>
        <button className="btn">Listele</button>
      </form>
      <Card>
        {f.tur === "garanti" ? (w.length === 0 ? <Empty>Bu aralıkta garantisi biten cihaz yok.</Empty> : (
          <Table head={["Garanti bitişi", "Müşteri", "Telefon", "Cihaz", "Seri no", ""]}>
            {w.map((x) => <tr key={x.id}><td>{d(x.warrantyEnd)} {badge(left(x.warrantyEnd))}</td><td><Link href={`/musteriler/${x.customer.id}`}>{x.customer.name}</Link></td><td>{showPhone(x.customer.phone)}</td><td><Link href={`/musteriler/cihaz/${x.id}`}>{x.label}</Link>{[x.brand, x.model].filter(Boolean).length ? <span className="small muted"> · {[x.brand, x.model].filter(Boolean).join(" ")}</span> : null}</td><td>{x.serialNo ?? "—"}</td><td><Link className="btn sm" href={`/musteriler/cihaz/${x.id}`}>Kart</Link></td></tr>)}
          </Table>
        )) : (c.length === 0 ? <Empty>Bu aralıkta değişimi gelen filtre yok. Liste, müşterilerin cihaz kartlarındaki filtrelerden gelir; stok kartında "Kaç ayda bir değişir" dolu parçalar cihaz satılınca, eklenince ya da kurulunca reçeteden kendiliğinden eklenir.</Empty> : (
          <Table head={["Değişim tarihi", "Müşteri", "Telefon", "Cihaz", "Parça", ""]}>
            {c.map((x) => <tr key={x.id}><td>{d(x.nextDueAt)} {badge(left(x.nextDueAt))}</td><td><Link href={`/musteriler/${x.device.customer.id}`}>{x.device.customer.name}</Link></td><td>{showPhone(x.device.customer.phone)}</td><td><Link href={`/musteriler/cihaz/${x.device.id}`}>{x.device.label}</Link></td><td>{x.name}{x.periodMonths ? <span className="small muted"> · {x.periodMonths} ayda bir</span> : null}</td>
              <td>{can(u, "workorders.create") ? <Link className="btn sm" href={`/is-emirleri/yeni?customerId=${x.device.customer.id}&cihaz=${x.device.id}&tur=BAKIM`}>Servis aç</Link> : null}</td></tr>)}
          </Table>
        ))}
      </Card>
    </>
  );
}
