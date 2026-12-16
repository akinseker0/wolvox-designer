import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSetting } from "@/lib/settings";
import { FEATURES } from "@/lib/features";
import { PageHead, Card } from "@/components/ui";
import { MapView, type MapPoint } from "@/components/map";

const COLORS = ["#dc2626", "#16a34a", "#9333ea", "#ea580c", "#0891b2", "#ca8a04"];

export default async function MusteriHaritasi({ searchParams }: { searchParams: Promise<{ ilce?: string; grup?: string }> }) {
  await requirePerm("customers.view");
  const sp = await searchParams;
  const [company, partners, districts] = await Promise.all([
    getSetting<string>("companyName", "Firma"),
    FEATURES.partner ? db.partner.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }) : Promise.resolve([]),
    db.customerAddress.findMany({ where: { deletedAt: null, customer: { deletedAt: null } }, distinct: ["district"], select: { district: true }, orderBy: { district: "asc" } }),
  ]);
  const addrs = await db.customerAddress.findMany({
    where: {
      deletedAt: null, lat: { not: null }, lng: { not: null }, customer: { deletedAt: null, ...(sp.grup === "SELF" ? { partnerId: null } : sp.grup ? { partnerId: sp.grup } : {}) },
      ...(sp.ilce ? { district: sp.ilce } : {}),
    },
    select: { lat: true, lng: true, label: true, isPrimary: true, customer: { select: { id: true, name: true, partnerId: true } } },
    take: 5000,
  });
  const color = (pid: string | null) => (FEATURES.partner && pid ? COLORS[(partners.findIndex((p) => p.id === pid) + 1) % COLORS.length] : "#2563eb");
  const points: MapPoint[] = addrs.map((a) => ({ lat: a.lat!, lng: a.lng!, label: `${a.customer.name}${a.isPrimary ? "" : " · " + (a.label ?? "Ek adres")}`, href: `/musteriler/${a.customer.id}`, color: color(a.customer.partnerId) }));
  return (
    <>
      <PageHead title="Müşteri haritası" sub={`Haritada ${points.length} kayıt`}><Link className="btn" href="/musteriler/sorgula">Müşteriler</Link></PageHead>
      <Card>
        <form className="inline" style={{ marginBottom: 10 }}>
          <label className="f">İlçe<select name="ilce" defaultValue={sp.ilce ?? ""}><option value="">Tümü</option>{districts.map((x) => <option key={x.district}>{x.district}</option>)}</select></label>
          {FEATURES.partner ? <label className="f">Müşteri grubu<select name="grup" defaultValue={sp.grup ?? ""}><option value="">Tümü</option><option value="SELF">{company}</option>{partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label> : null}
          <button>Süz</button>
          {FEATURES.partner ? <span className="small"><span style={{ color: "#2563eb" }}>●</span> {company} {partners.map((p) => <span key={p.id}> <span style={{ color: color(p.id) }}>●</span> {p.name}</span>)}</span> : null}
        </form>
        <MapView points={points} />
        <p className="small muted">Yalnız konumu bulunmuş adresler görünür. Konum, adres kaydedilince adresten kendiliğinden bulunur (Google Haritalar anahtarı varsa onunla, yoksa OpenStreetMap ile). Bulunamayan adreste müşteri kartındaki "Adresten bul" düğmesi ya da teknisyenin "Buradayım, konumu kaydet" düğmesi kullanılır.</p>
      </Card>
    </>
  );
}
