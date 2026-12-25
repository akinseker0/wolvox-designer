import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { normPhone, showPhone } from "@/lib/format";
import { LiveCustomerSearch } from "./customer-live";
import { CariBul } from "./finder";

/** "Müşteri ara (ad, telefon veya müşteri no) → Seç" adımı; seçilince ?customerId=... ile aynı sayfaya döner. */
/** bulOnly: sayfada başka bir arama kutusu varken yalnız Cari bul düğmesi (aynı sayfada iki "Ara" olmasın). */
export async function CustomerPick({ path, q, keep = {}, where = {}, qName = "mq", bulOnly = false }: { path: string; q?: string; keep?: Record<string, string | undefined>; where?: Prisma.CustomerWhereInput; qName?: string; bulOnly?: boolean }) {
  const term = q?.trim() ?? "";
  const digits = term.replace(/\D/g, "").replace(/^0/, "");
  const found = term.length >= 2 ? await db.customer.findMany({
    where: {
      deletedAt: null, ...where,
      OR: [
        { name: { contains: term } },
        ...(normPhone(term) && digits.length >= 3 ? [{ phone: { contains: digits } }] : []),
        ...(/^\d+$/.test(term) ? [{ customerNo: Number(term) }] : []),
      ],
    },
    take: 10, orderBy: { name: "asc" }, include: { addresses: { where: { isPrimary: true }, take: 1 } },
  }) : [];
  const kept = Object.entries(keep).filter(([, v]) => v);
  const href = (id: string) => {
    const sp = new URLSearchParams(kept as [string, string][]);
    sp.set("customerId", id);
    return `${path}?${sp.toString()}`;
  };
  // Cari bul penceresi de sayfanın süzgecini uygular (bugün tek özel süzgeç: yalnız kendi müşterilerimiz)
  const bul = <CariBul path={path} keep={kept as [string, string][]} filter={"partnerId" in where && where.partnerId === null ? "kendi" : undefined} />;
  return (
    <div>
      {bulOnly ? <div className="inline"><span className="small muted">Müşteriyi seçin:</span>{bul}</div> : Object.keys(where).length === 0 ? (
        // Yazdıkça eşleşenler çıkar; özel filtreli seçimlerde (ör. yalnız kendi müşterilerimiz) eski arama kalır
        <LiveCustomerSearch path={path} qName={qName} defaultValue={term} keep={kept as [string, string][]} extra={bul} />
      ) : (
        <form className="inline" action={path}>
          {kept.map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
          <input name={qName} defaultValue={term} placeholder="Ad, telefon veya müşteri no" minLength={2} required style={{ minWidth: 280 }} />
          <button>Ara</button>
          {bul}
        </form>
      )}
      {term.length >= 2 ? (found.length === 0 ? <p className="muted small">Eşleşen müşteri yok.</p> : (
        <div style={{ marginTop: 6 }}>
          {found.map((c) => (
            <div key={c.id} className="small row-between" style={{ maxWidth: 640 }}>
              <span><b>{c.name}</b> · {showPhone(c.phone)} · {c.addresses[0]?.district ?? ""}</span>
              <Link className="btn sm" href={href(c.id)}>Seç</Link>
            </div>
          ))}
        </div>
      )) : null}
    </div>
  );
}
