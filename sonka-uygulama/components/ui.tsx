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

export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}

/** sort: başlığa tıklayınca sayfadaki satırlar sıralanır (components/client.tsx TableSorter; boş başlıklı sütun sıralanmaz). */
export function Table({ head, children, foot, sort }: { head: ReactNode[]; children: ReactNode; foot?: ReactNode; sort?: boolean }) {
  // Alt satır <tr> olarak verilirse tablonun içinde <tfoot> olur; <div> içinde <tr> geçersiz HTML'dir ve tarayıcı onu
  // bozup sayfanın React'le eşleşmesini (hydration) kırıyordu. Düz metin alt bilgi tablonun altında kalır.
  // <></> içinde birden çok <tr> verilmesi de satır sayılır (ör. ara toplam / KDV / genel toplam).
  const isRow = (n: ReactNode) => isValidElement(n) && n.type === "tr";
  const rowFoot = isRow(foot) || (isValidElement<{ children?: ReactNode }>(foot) && foot.type === Fragment && Children.toArray(foot.props.children).every(isRow));
  // Hücrelere sütun adı (data-label): telefonda satır kart olarak gösterilince (table.stack, satırda düzenleme kutusu olan
  // tablolar) her değerin yanında sütun adı yazar. Birleşik hücreli (colSpan) satırlara dokunulmaz.
  const labels = head.map((h) => (typeof h === "string" ? h : ""));
  const labelRow = (row: ReactNode) => {
    if (!isValidElement<{ children?: ReactNode }>(row) || row.type !== "tr") return row;
    const cells = Children.toArray(row.props.children);
    if (cells.some((c) => isValidElement<{ colSpan?: number }>(c) && c.props.colSpan)) return row;
    return cloneElement(row, undefined, cells.map((c, i) => (isValidElement<Record<string, unknown>>(c) && c.type === "td" && labels[i] && c.props["data-label"] == null ? cloneElement(c, { "data-label": labels[i] }) : c)));
  };
  return (
    <div className="tbl-wrap">
      <table data-sort={sort ? "" : undefined}>
        <thead><tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
        <tbody>{Children.map(children, labelRow)}</tbody>
        {rowFoot ? <tfoot>{foot}</tfoot> : null}
      </table>
      {foot != null && !rowFoot ? <div className="tbl-foot">{foot}</div> : null}
    </div>
  );
}

export function F({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return <label className={`f ${wide ? "wide" : ""}`}>{label}{children}</label>;
}

export const WO_STATUS: Record<string, string> = {
  CENTER: "Merkez", ASSIGNED: "Atanan", DONE: "Yapıldı", COMPLETED: "Tamamlanan", CANCELLED: "İptal", POSTPONED: "Ertelenen",
};
export const INVOICE_FLAG: Record<string, string> = { NONE: "Yok", PENDING: "Kesilecek", SENT: "Cihazda", ISSUED: "Kesildi" };
export const PAY_METHOD: Record<string, string> = { CASH: "Nakit", CARD: "Kredi kartı", TRANSFER: "Havale / EFT", OPEN: "Açık hesap", OTHER: "Diğer" };
export const PHOTO_TYPE: Record<string, string> = { BEFORE: "İşlem öncesi", AFTER: "İşlem sonrası", INSTALL: "Kurulum", MOUNT: "Montaj", FILTER: "Filtre değişimi", OTHER: "Diğer" };

export function WoBadge({ status }: { status: string }) {
  return <Badge kind={status}>{WO_STATUS[status] ?? status}</Badge>;
}

/** Stub uyarısı: kopyada henüz gerçek entegrasyonu olmayan özellikler */
export function Stub({ children }: { children: ReactNode }) {
  return <div className="warnbox"><b>Kopyada taslak:</b> {children}</div>;
}

/** Modül alt sekmeleri (ör. Ürünler: Kategoriler, Markalar...) */
export function SubTabs({ items, active }: { items: [string, string][]; active: string }) {
  return <div className="tabs">{items.map(([href, label]) => <Link key={href} href={href} className={href === active ? "on" : ""}>{label}</Link>)}</div>;
}
export const CATALOG_TABS: [string, string][] = [["/urunler", "Ürün listesi"], ["/urunler/kategoriler", "Kategoriler"], ["/urunler/markalar", "Markalar"], ["/urunler/birimler", "Birimler"], ["/urunler/hizmetler", "Hizmetler"], ["/urunler/doviz-kuru", "Dolar kuru"]];
export const STOCK_TABS: [string, string][] = [["/stok", "Stok durumu"], ["/stok/depolar", "Depolar"], ["/stok/toplu", "Toplu giriş / Excel"], ["/stok/hareketler", "Hareketler"], ["/stok/sayim", "Sayım"], ["/stok/rezervasyon", "Ayrılan stok"], ["/stok/seri", "Seri / lot"], ["/stok/raporlar", "Raporlar"], ["/stok/maliyet", "Maliyet"], ["/stok/uretim", "Üretim"], ["/stok/partner", "Partner stoğu"], ["/stok/eksi", FEATURES.partner ? "Eksi stok / ödünç" : "Eksi stok"]].filter(([h]) => !routeOff(h)) as [string, string][];
/** Stok sekmeleri: yalnız stock.manage olmayanlarda yönetim sayfaları gizlenir. */
export const stockTabs = (manage: boolean): [string, string][] => STOCK_TABS.filter(([h]) => manage || !["/stok/depolar", "/stok/toplu", "/stok/eksi", "/stok/maliyet", "/stok/uretim", "/stok/sayim"].includes(h));
