import Link from "next/link";
import { requireUser, can } from "@/lib/auth";
import { d, showPhone } from "@/lib/format";
import { searchAll } from "@/lib/search";
import { PageHead, Card, WoBadge, Empty } from "@/components/ui";

// Detaylı arama (00-genel-iskelet.md): müşteri + iş emri, en çok 12'şer; teknisyen yalnız kendi işlerinde arar.
export default async function AraPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const u = await requireUser();
  const q = ((await searchParams).q ?? "").trim();
  const { customers, workOrders: wos, pages } = await searchAll(u, q, 12);
  return (
    <>
      <PageHead title={`"${q}" için tüm sonuçlar`} sub="En az 2 karakter. Telefon boşluklu ya da boşluksuz eşleşir." />
      {pages.length ? <Card title="Sayfalar ve işlemler">{pages.map((p) => <div key={p.href}><Link href={p.href}>{p.label}</Link></div>)}</Card> : null}
      <div className="grid g2">
        <Card title="Müşteriler">
          {customers.length === 0 ? (
            <Empty>Kayıt bulunamadı. {can(u, "customers.edit") ? <Link href="/musteriler/yeni">Yeni müşteri ekle</Link> : null}</Empty>
          ) : customers.map((c) => (
            <div key={c.id} style={{ padding: "6px 0", borderBottom: "1px solid var(--line)" }}>
              <Link href={`/musteriler/${c.id}`}><b>{c.name}</b></Link>
              <div className="small muted">No {c.customerNo ?? "—"} · {showPhone(c.phone)} · {c.addresses[0]?.district ?? ""}</div>
            </div>
          ))}
        </Card>
        <Card title="İş emirleri">
          {wos.length === 0 ? <Empty>Kayıt bulunamadı.</Empty> : wos.map((w) => (
            <div key={w.id} style={{ padding: "6px 0", borderBottom: "1px solid var(--line)" }}>
              <Link href={`/is-emirleri/${w.id}`}><b>#{w.orderNo}</b></Link> {w.customer.name} · {w.service.name} · {d(w.createdAt)} <WoBadge status={w.status} />
            </div>
          ))}
        </Card>
      </div>
    </>
  );
}
