import Link from "next/link";
import { Children, Fragment, cloneElement, isValidElement, type ReactNode } from "react";
import { FEATURES, routeOff } from "@/lib/features";

export function PageHead({ title, sub, children }: { title: ReactNode; sub?: ReactNode; children?: ReactNode }) {
  return (
    <div className="page-head">
      <div className="grow">
        <h1>{title}</h1>
        {sub ? <div className="muted">{sub}</div> : null}
      </div>
      {children ? <div className="actions">{children}</div> : null}
    </div>
  );
}

export function Card({ title, children, right, id }: { title?: ReactNode; children: ReactNode; right?: ReactNode; id?: string }) {
  return (
    <section className="card" id={id}>
      {title || right ? (
        <div className="page-head" style={{ marginBottom: 8 }}>
          <div className="grow"><h2 style={{ margin: 0 }}>{title}</h2></div>
          {right}
        </div>
      ) : null}
      {children}
    </section>
  );
}

/** Renkli sayaç kutusu (canlı sitedeki stat-tile): renk + isteğe bağlı simge */
export function Stat({ label, value, href, color = "blue", icon }: { label: string; value: ReactNode; href?: string; color?: string; icon?: ReactNode }) {
  const inner = (<>{icon ? <span className="ti">{icon}</span> : null}<span className="tb"><span className="l">{label}</span><span className="v">{value}</span></span></>);
  return href ? <Link className="stat stat-tile" data-color={color} href={href}>{inner}</Link> : <div className="stat stat-tile" data-color={color}>{inner}</div>;
}

export function Badge({ children, kind }: { children: ReactNode; kind?: string }) {
  return <span className={`badge ${kind ? "b-" + kind : ""}`}>{children}</span>;
}

/** [Müşteri isteği, 2026-12-22] Boş ekranda yol gösterme: add verilirse açıklamanın altında "İlk ... ekle" düğmesi çıkar.
 *  Yalnız liste gerçekten boşken verilir (süzgeç ya da arama varken verilmez). */
export function Empty({ children, add }: { children: ReactNode; add?: { href: string; label: string } | null }) {
  return <div className="empty">{children}{add ? <div className="empty-add"><Link className="btn" href={add.href}>{add.label}</Link></div> : null}</div>;
}

/** sort: başlığa tıklayınca sayfadaki satırlar sıralanır (components/client.tsx TableSorter; boş başlıklı sütun sıralanmaz). */
export function Table({ head, children, foot, sort, stack }: { head: ReactNode[]; children: ReactNode; foot?: ReactNode; sort?: boolean; stack?: boolean }) {
  // Alt satır <tr> olarak verilirse tablonun içinde <tfoot> olur; <div> içinde <tr> geçersiz HTML'dir ve tarayıcı onu
  // bozup sayfanın React'le eşleşmesini (hydration) kırıyordu. Düz metin alt bilgi tablonun altında kalır.
  // <></> içinde birden çok <tr> verilmesi de satır sayılır (ör. ara toplam / KDV / genel toplam).
  const isRow = (n: ReactNode) => isValidElement(n) && n.type === "tr";
  const rowFoot = isRow(foot) || (isValidElement<{ children?: ReactNode }>(foot) && foot.type === Fragment && Children.toArray(foot.props.children).every(isRow));
  // Hücrelere sütun adı (data-label): telefonda satır kart olarak gösterilince (table.stack, satırda düzenleme kutusu olan
  // tablolar) her değerin yanında sütun adı yazar. Birleşik hücreli (colSpan) satırlara dokunulmaz.
  // [2026-12-29] başlık <span className="r">Tutar</span> gibi verilse de yazısı sütun adı olur (önceden telefonda tutar adsız kalıyordu)
  const textOf = (h: ReactNode): string => typeof h === "string" || typeof h === "number" ? String(h) : Array.isArray(h) ? h.map(textOf).join("") : isValidElement<{ children?: ReactNode }>(h) ? textOf(h.props.children) : "";
  const labels = head.map((h) => textOf(h).trim());
  const labelRow = (row: ReactNode) => {
    if (!isValidElement<{ children?: ReactNode }>(row) || row.type !== "tr") return row;
    // <>...</> içinde verilen hücreler de sayılır (koşullu sütunlar): sütun sırası kaymaz
    const flat = (n: ReactNode): ReactNode[] => Children.toArray(n).flatMap((c) => (isValidElement<{ children?: ReactNode }>(c) && c.type === Fragment ? flat(c.props.children) : [c]));
    const cells = flat(row.props.children);
    if (cells.some((c) => isValidElement<{ colSpan?: number }>(c) && c.props.colSpan)) return row;
    return cloneElement(row, undefined, cells.map((c, i) => (!isValidElement<Record<string, unknown>>(c) ? c : cloneElement(c, { key: `c${i}`, ...(c.type === "td" && labels[i] && c.props["data-label"] == null ? { "data-label": labels[i] } : {}) }))));
  };
  return (
    <div className="tbl-wrap">
      <table data-sort={sort ? "" : undefined} className={stack ? "stack" : undefined}>
        <thead><tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
        <tbody>{Children.map(children, labelRow)}</tbody>
        {rowFoot ? <tfoot>{foot}</tfoot> : null}
      </table>
      {foot != null && !rowFoot ? <div className="tbl-foot">{foot}</div> : null}
    </div>
  );
}

export function F({ label, children, wide, className }: { label: string; children: ReactNode; wide?: boolean; className?: string }) {
  return <label className={`f ${wide ? "wide" : ""}${className ? ` ${className}` : ""}`}>{label}{children}</label>;
}

export const WO_STATUS: Record<string, string> = {
  CENTER: "Atanmamış", ASSIGNED: "Atanan", DONE: "Bitti", COMPLETED: "Kapandı", CANCELLED: "İptal", POSTPONED: "Ertelenen",
};
export const INVOICE_FLAG: Record<string, string> = { NONE: "Yok", PENDING: "Kesilecek", SENT: "Cihazda", ISSUED: "Kesildi" };
export const PAY_METHOD: Record<string, string> = { CASH: "Nakit", CARD: "Kredi kartı", TRANSFER: "Havale / EFT", OPEN: "Açık hesap", OTHER: "Diğer" };
export const PHOTO_TYPE: Record<string, string> = { BEFORE: "İşlem öncesi", AFTER: "İşlem sonrası", INSTALL: "Kurulum", MOUNT: "Montaj", FILTER: "Filtre değişimi", OTHER: "Diğer" };

export function WoBadge({ status }: { status: string }) {
  return <Badge kind={status}>{WO_STATUS[status] ?? status}</Badge>;
}

/** Sarı not kutusu: bir özelliğin sınırını kullanıcıya bildirir (ör. entegratöre gönderilmedi). */
export function Stub({ children }: { children: ReactNode }) {
  return <div className="warnbox">{children}</div>;
}

/** Etkin sekme: önce birebir eşleşen, yoksa adresi en uzun eşleşen (ör. /finans/gelir-gider/rapor için "Gelir / gider raporu",
 *  /finans/gelir-gider/kategoriler için "Gelir / Gider"). Sorgu kısmı (?...) yalnız birebir eşleşmede sayılır. */
export function activeTab(items: [string, string][], active: string): string | null {
  if (items.some(([h]) => h === active)) return active;
  const path = active.split("?")[0];
  let best: string | null = null, len = -1;
  for (const [h] of items) {
    const hp = h.split("?")[0];
    if ((path === hp || path.startsWith(hp.endsWith("/") ? hp : hp + "/")) && hp.length > len) { best = h; len = hp.length; }
  }
  return best;
}

/** Modül alt sekmeleri (ör. Ürünler: Kategoriler, Markalar...). groups verilirse iki kademe: üstte grup, altında o grubun sekmeleri. */
export function SubTabs({ items, active, groups }: { items: [string, string][]; active: string; groups?: { label: string; hrefs: string[] }[] }) {
  const on = activeTab(items, active);
  if (!groups) return <div className="tabs">{items.map(([href, label]) => <Link key={href} href={href} className={href === on ? "on" : ""}>{label}</Link>)}</div>;
  // [MÜŞTERİ 2026-12-25] yalnız bu sayfanın grubundaki sekmeler; grup satırı yok (gruplar sol menüde)
  const g = groups.find((x) => x.hrefs.includes(active.split("?")[0]));
  const own = g ? items.filter(([h]) => g.hrefs.includes(h.split("?")[0])) : [];
  if (!own.length) return null;
  return <div className="tabs">{own.map(([href, label]) => <Link key={href} href={href} className={href === on ? "on" : ""}>{label}</Link>)}</div>;
}
export const CATALOG_TABS: [string, string][] = [["/urunler", "Ürün listesi"], ["/urunler/kategoriler", "Kategoriler"], ["/urunler/markalar", "Markalar"], ["/urunler/birimler", "Birimler"], ["/urunler/hizmetler", "Hizmetler"], ["/urunler/doviz-kuru", "Dolar kuru"]];
export const STOCK_TABS: [string, string][] = [["/stok", "Stok durumu"], ["/stok/depolar", "Depolar"], ["/stok/toplu", "Toplu giriş / Excel"], ["/stok/hareketler", "Stok hareketleri"], ["/stok/depo-hareketleri", "Depo hareketleri"], ["/stok/sayim", "Sayım"], ["/stok/rezervasyon", "Ayrılan stok"], ["/stok/seri", "Seri / lot"], ["/stok/raporlar", "Raporlar"], ["/stok/maliyet", "Maliyet"], ["/stok/uretim", "Üretim"], ["/stok/partner", "Partner stoğu"], ["/stok/eksi", FEATURES.partner ? "Eksi stok / ödünç" : "Eksi stok"]].filter(([h]) => !routeOff(h)) as [string, string][];
/** Stok sekmeleri: yalnız stock.manage olmayanlarda yönetim sayfaları gizlenir. */
export const stockTabs = (manage: boolean): [string, string][] => STOCK_TABS.filter(([h]) => !routeOff(h)).filter(([h]) => manage || !["/stok/depolar", "/stok/toplu", "/stok/eksi", "/stok/maliyet", "/stok/uretim", "/stok/sayim"].includes(h));
