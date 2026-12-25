"use server";
// Paylaşılan ekstre ve belge bağlantılarını süreleri dolmadan iptal etme (müşteriye yanlış kişiye gitti, belge değişti vb.).
import { db } from "@/lib/db";
import { requirePerm, requireUser, seesMoney } from "@/lib/auth";
import { fail, done } from "@/lib/action";
import { str } from "@/lib/format";
import { audit } from "@/lib/audit";
import { canSee } from "@/lib/wo";
import { revokeShares, statementScope, docScope } from "@/lib/share-revoke";
import type { DocKind } from "@/lib/docSend";

export async function revokeStatementLinks(fd: FormData) {
  const me = await requirePerm("cari.view");
  const c = await db.customer.findUnique({ where: { id: str(fd, "customerId") }, select: { id: true, name: true } });
  if (!c) return fail("Cari bulunamadı");
  await revokeShares(statementScope(c.id));
  await audit(me, "UPDATE", "AccountMovement", { label: `Cari ekstre bağlantıları iptal edildi · ${c.name}`, customerId: c.id });
  return done("Daha önce paylaşılan ekstre bağlantıları kapatıldı; aşağıdaki bağlantı yenidir", `/musteriler/${c.id}/cari`);
}

const PAGE: Record<DocKind, string> = { teklif: "teklifler", siparis: "siparisler", servis: "is-emirleri", fatura: "fatura" };

export async function revokeDocLinks(fd: FormData) {
  const kind = str(fd, "kind") as DocKind, id = str(fd, "id");
  if (!PAGE[kind]) return fail("Geçersiz belge");
  let label = "", customerId: string | null = null;
  const me = kind === "teklif" ? await requirePerm("quotes.manage") : kind === "siparis" ? await requirePerm("orders.manage") : kind === "fatura" ? await requirePerm("invoice.view", "invoice.draft", "invoice.issue") : await requireUser();
  if (kind === "teklif") { const q = await db.quote.findUnique({ where: { id }, select: { id: true, customerId: true } }); if (!q) return fail("Teklif bulunamadı"); label = "Teklif"; customerId = q.customerId; }
  else if (kind === "siparis") { const o = await db.salesOrder.findUnique({ where: { id }, select: { docNo: true, customerId: true } }); if (!o) return fail("Sipariş bulunamadı"); label = `Sipariş ${o.docNo}`; customerId = o.customerId; }
  else if (kind === "fatura") { const i = await db.invoice.findUnique({ where: { id }, select: { invoiceNo: true, customerId: true } }); if (!i) return fail("Fatura bulunamadı"); label = `Fatura ${i.invoiceNo ?? ""}`; customerId = i.customerId; }
  else { const w = await db.workOrder.findUnique({ where: { id } }); if (!w || !canSee(me, w, { printForm: true }) || !seesMoney(me)) return fail("Servis bulunamadı"); label = `Servis ${w.orderNo} servis fişi`; customerId = w.customerId; }
  await revokeShares(docScope(kind, id));
  await audit(me, "UPDATE", kind === "teklif" ? "Quote" : kind === "siparis" ? "SalesOrder" : kind === "fatura" ? "Invoice" : "WorkOrder", { entityId: id, label: `${label} · paylaşılan bağlantılar iptal edildi`, customerId });
  return done("Daha önce paylaşılan belge bağlantıları kapatıldı; sayfadaki bağlantı yenidir", `/${PAGE[kind]}/${id}`);
}
