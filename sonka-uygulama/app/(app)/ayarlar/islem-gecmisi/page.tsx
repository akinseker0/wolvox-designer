import Link from "next/link";
import type { AuditAction, Prisma } from "@prisma/client";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { nbsp, parseDate } from "@/lib/format";
import { PageHead, Card, Badge, Empty } from "@/components/ui";

const ACTION: Record<AuditAction, [string, string]> = {
  CREATE: ["Ekledi", "COMPLETED"], UPDATE: ["Değiştirdi", "ASSIGNED"], DELETE: ["Sildi", "CANCELLED"], BULK_CREATE: ["Toplu ekledi", "COMPLETED"],
  LOGIN: ["Giriş", "DONE"], LOGOUT: ["Çıkış", "DONE"], LOGIN_FAILED: ["Hatalı giriş", "CANCELLED"], VIEW: ["Görüntüledi", "DONE"],
};
const TYPE: Record<string, string> = {
  Setting: "Ayar", BankAccount: "Banka hesabı", Earning: "Hakediş / prim", WorkOrder: "Servis", WorkOrderPhoto: "Servis fotoğrafı", CashMovement: "Kasa hareketi",
  CashPeriod: "Kasa dönemi", Customer: "Müşteri", CustomerAddress: "Müşteri adresi", CustomerDevice: "Müşteri cihazı", CustomerNote: "Müşteri notu", User: "Kullanıcı",
  Product: "Ürün", Service: "Hizmet", StockLevel: "Stok bakiyesi", StockMovement: "Stok hareketi", Branch: "Şube", Task: "Görev", MaintenanceReminder: "Bakım hatırlatması",
  LedgerItem: "Gelir / gider", Payment: "Tahsilat", Warehouse: "Depo", ExchangeRate: "Dolar kuru", Partner: "Partner", PartnerSettlement: "Partner ödeşmesi",
  PartnerLoan: "Partner ödünç", Role: "Rol", PosDevice: "POS cihazı", IntegrationSetting: "Entegrasyon", Backup: "Yedek", DataViewer: "Veri görüntüleyici", DataQuery: "Veri sorgusu", Invoice: "Fatura", LeadList: "Müşteri adayı listesi",
  PaymentLink: "Ödeme bağlantısı", PbxSetting: "Santral ayarı", Call: "Santral araması", Project: "Proje", ProjectCollection: "Proje tahsilatı", ProjectItem: "Proje kalemi", Quote: "Teklif", RentalContract: "Kira sözleşmesi",
  RentalPayment: "Kira ödemesi", Sale: "Satış", SmsLog: "SMS", SmsTemplate: "SMS şablonu", Unit: "Birim", WorkOrderItem: "Servis kalemi", Category: "Kategori", Brand: "Marka",
};
const PAGE = 100;

function device(ua: string | null) {
  if (!ua) return "—";
  const os = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "Diğer";
  const br = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Diğer";
  return `${os} · ${br}`;
}
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;
const show = (v: unknown) => {
  if (v == null || v === "") return "—";
  if (typeof v === "string" && ISO.test(v)) { const t = new Date(v); return /T21:00:00(\.0+)?Z$/.test(v) ? t.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }) : nbsp(t.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" })); }
  return typeof v === "object" ? JSON.stringify(v) : String(v);
};

type SP = { kim?: string; islem?: string; tur?: string; bas?: string; bit?: string; q?: string; musteri?: string; is?: string; kayit?: string; sayfa?: string };

export default async function IslemGecmisi({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePerm("audit.view");
  const sp = await searchParams;
  const and: Prisma.AuditLogWhereInput[] = [];
  if (sp.kim === "sistem") and.push({ isSystem: true, userId: null });
  else if (sp.kim) and.push({ userId: sp.kim });
  if (sp.islem === "LOGIN") and.push({ action: { in: ["LOGIN", "LOGOUT"] } });
  else if (sp.islem && sp.islem in ACTION) and.push({ action: sp.islem as AuditAction });
  if (sp.tur) and.push({ entityType: sp.tur });
  if (sp.kayit) and.push({ entityId: sp.kayit });
  if (sp.is) and.push({ entityId: sp.is });
  if (sp.musteri) and.push({ customerId: sp.musteri });
  const from = parseDate(sp.bas), to = parseDate(sp.bit);
  if (from) and.push({ createdAt: { gte: from } });
  if (to) and.push({ createdAt: { lt: new Date(to.getTime() + 86400000) } });
  if (sp.q?.trim()) {
    const q = sp.q.trim();
    and.push({ OR: [{ entityLabel: { contains: q, mode: "insensitive" } }, { ip: { contains: q } }, { entityId: q }, { path: { contains: q } }, { user: { name: { contains: q, mode: "insensitive" } } }] });
  }
  const where: Prisma.AuditLogWhereInput = and.length ? { AND: and } : {};
  const page = Math.max(1, Number(sp.sayfa) || 1);
  const [total, rows, users, types] = await Promise.all([
    db.auditLog.count({ where }),
    db.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE, take: PAGE, include: { user: { select: { name: true } } } }),
    db.user.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    db.auditLog.findMany({ distinct: ["entityType"], select: { entityType: true } }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const link = (p: number) => { const u = new URLSearchParams(Object.entries(sp).filter(([k, v]) => k !== "sayfa" && v) as [string, string][]); u.set("sayfa", String(p)); return `?${u}`; };
  return (
    <>
      <PageHead title="İşlem geçmişi" sub="Her ekleme, değişiklik ve silme kendiliğinden kaydedilir: kim, ne zaman, hangi kayıt, öncesi ve sonrası. Girişler, hatalı giriş denemeleri ve çıkışlar da. Kayıtlar değiştirilemez, silinemez." />
      <Card>
        <form className="inline" method="get">
          <select name="kim" defaultValue={sp.kim ?? ""}><option value="">Kim: herkes</option><option value="sistem">Sistem (otomatik)</option>{users.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
          <select name="islem" defaultValue={sp.islem ?? ""}><option value="">İşlem: tümü</option><option value="CREATE">Ekleme</option><option value="UPDATE">Değişiklik</option><option value="DELETE">Silme</option><option value="BULK_CREATE">Toplu ekleme</option><option value="LOGIN">Giriş / çıkış</option><option value="LOGIN_FAILED">Hatalı giriş</option><option value="VIEW">Görüntüleme</option></select>
          <select name="tur" defaultValue={sp.tur ?? ""}><option value="">Kayıt türü: tümü</option>{types.map((t) => <option key={t.entityType} value={t.entityType}>{TYPE[t.entityType] ?? t.entityType}</option>)}</select>
          <input type="date" name="bas" defaultValue={sp.bas ?? ""} aria-label="Başlangıç" />
          <input type="date" name="bit" defaultValue={sp.bit ?? ""} aria-label="Bitiş" />
          <input name="q" defaultValue={sp.q ?? ""} placeholder="Servis no, müşteri, IP..." />
          {sp.musteri ? <input type="hidden" name="musteri" value={sp.musteri} /> : null}
          {sp.is ? <input type="hidden" name="is" value={sp.is} /> : null}
          {sp.kayit ? <input type="hidden" name="kayit" value={sp.kayit} /> : null}
          <button className="primary">Göster</button>
          <Link className="btn" href="/ayarlar/islem-gecmisi">Temizle</Link>
        </form>
        {sp.musteri || sp.is || sp.kayit ? <p className="small muted">Tek kaydın geçmişi gösteriliyor.</p> : null}
      </Card>
      <Card>
        <p className="small muted">{total} kayıt, Sayfa {page} / {pages}</p>
        {rows.length ? (
          <div className="audit">
            {rows.map((r) => {
              const ch = (Array.isArray(r.changes) ? r.changes : []) as { field: string; label?: string; before: unknown; after: unknown }[];
              const [al, ak] = ACTION[r.action];
              return (
                <details key={r.id}>
                  <summary>
                    <span className="small muted">{r.createdAt.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}</span>{" "}
                    <b>{r.user?.name ?? (r.isSystem ? "Sistem" : "—")}</b>{r.userRole ? <span className="small muted"> ({r.userRole})</span> : null}{" "}
                    <Badge kind={ak}>{al}</Badge>{" "}
                    <span>{TYPE[r.entityType] ?? r.entityType}</span>{r.entityLabel ? <> · <b>{r.entityLabel}</b></> : null}
                    {r.count ? <span className="small"> ({r.count} kayıt)</span> : null}
                    {ch.length ? <span className="small muted"> · {ch.slice(0, 3).map((c) => `${c.label ?? c.field}: ${show(c.before)} → ${show(c.after)}`).join(" · ").slice(0, 160)}</span> : null}
                  </summary>
                  <div className="small" style={{ padding: "6px 0 10px 16px" }}>
                    <div>IP: {r.ip ?? "—"} · Cihaz: <span title={r.userAgent ?? ""}>{device(r.userAgent)}</span> · Sayfa: {r.path ?? "—"}</div>
                    {r.entityId ? <div>Kayıt id: {r.entityId} · <Link href={`/ayarlar/islem-gecmisi?tur=${r.entityType}&kayit=${r.entityId}`}>Bu kaydın tüm geçmişi</Link></div> : null}
                    {ch.length ? (
                      <div className="tscroll"><table style={{ marginTop: 6 }}><thead><tr><th>Alan</th><th>Önce</th><th>Sonra</th></tr></thead>
                        <tbody>{ch.map((c, i) => <tr key={i}><td>{c.label ?? c.field}</td><td>{show(c.before)}</td><td>{show(c.after)}</td></tr>)}</tbody></table></div>
                    ) : null}
                  </div>
                </details>
              );
            })}
          </div>
        ) : <Empty>Kayıt yok.</Empty>}
        <div className="actions" style={{ marginTop: 8 }}>
          {page > 1 ? <Link className="btn" href={link(page - 1)}>← Daha yeni</Link> : null}
          {page < pages ? <Link className="btn" href={link(page + 1)}>Daha eski →</Link> : null}
        </div>
      </Card>
    </>
  );
}
