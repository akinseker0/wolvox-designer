"use server";
import { db } from "@/lib/db";
import { requirePerm, type CurrentUser } from "@/lib/auth";
import { canSee } from "@/lib/wo";
import { attempt, done, UserError } from "@/lib/action";
import { audit } from "@/lib/audit";
import { optStr, str } from "@/lib/format";
import { removeUpload, saveUpload } from "@/lib/upload";
import { ATTACH } from "@/lib/attachments";

// Ek yalnız var olan ve kullanıcının görebildiği kayda eklenir / silinir
const MODEL: Record<string, string> = { Customer: "customer", Cheque: "cheque", CustomerDevice: "customerDevice", LedgerItem: "ledgerItem", Project: "project", Product: "product", Employee: "employee", Shipment: "waybill", PriceList: "priceList" };
async function assertEntity(me: CurrentUser, type: string, id: string) {
  if (type === "WorkOrder") {
    const wo = await db.workOrder.findUnique({ where: { id }, select: { technicianId: true, partnerId: true, status: true, doneAt: true, collectorId: true } });
    if (!wo || !canSee(me, wo)) throw new UserError("Kayıt bulunamadı");
    return;
  }
  const m = MODEL[type];
  if (m && !(await (db as unknown as Record<string, { count: (a: object) => Promise<number> }>)[m].count({ where: { id } }))) throw new UserError("Kayıt bulunamadı");
}

/** Bir kayda dosya ekler (birden çok dosya seçilebilir). */
export async function addAttachment(fd: FormData) {
  const type = str(fd, "entityType");
  const cfg = ATTACH[type];
  if (!cfg) throw new Error("Bilinmeyen kayıt türü");
  const me = await requirePerm(...cfg.edit);
  const entityId = str(fd, "entityId");
  await attempt(async () => {
    await assertEntity(me, type, entityId);
    const files = fd.getAll("file").filter((f): f is File => typeof f !== "string" && f.size > 0);
    if (!files.length) throw new UserError("Dosya seçin");
    if (files.length > 10) throw new UserError("Bir seferde en çok 10 dosya");
    const kind = optStr(fd, "kind");
    const title = optStr(fd, "name");
    const note = optStr(fd, "note");
    for (const f of files) {
      const url = await saveUpload(f, cfg.folder, "doc").catch((e: Error) => { throw new UserError(e.message); });
      await db.attachment.create({ data: { entityType: type, entityId, url, name: (files.length === 1 && title) || f.name.slice(0, 120) || "Dosya", mime: f.type, size: f.size, kind, note, userId: me.id } });
    }
    await audit(me, "CREATE", "Attachment", { entityId, label: `${cfg.label}: ${files.length} dosya eklendi`, customerId: type === "Customer" ? entityId : undefined });
  });
  return done(`${files(fd)} dosya eklendi`);
}
const files = (fd: FormData) => fd.getAll("file").filter((f) => typeof f !== "string" && f.size > 0).length;

export async function deleteAttachment(fd: FormData) {
  const a = await db.attachment.findUnique({ where: { id: str(fd, "id") } });
  if (!a) return done("Dosya zaten silinmiş");
  const cfg = ATTACH[a.entityType];
  const me = await requirePerm(...(cfg?.edit ?? ["settings.general"]));
  await attempt(() => assertEntity(me, a.entityType, a.entityId).catch((e) => { if (a.entityType === "WorkOrder") throw e; }));
  await db.attachment.delete({ where: { id: a.id } });
  await removeUpload(a.url);
  await audit(me, "DELETE", "Attachment", { entityId: a.entityId, label: `${cfg?.label ?? a.entityType}: ${a.name} silindi`, customerId: a.entityType === "Customer" ? a.entityId : undefined });
  return done("Dosya silindi");
}
