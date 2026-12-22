import "server-only";
import { runAt } from "./actionTime";
// İnternetsiz (çevrimdışı) işlemler: telefonda sıraya alınan işlem internet gelince buraya gelir.
// Her tür, ekrandaki formun kullandığı sunucu işleminin aynısını çalıştırır; yetki, stok ve tutar kontrolleri,
// belge numarası ve işlem geçmişi o işlemde yapılır. Burada yalnız şunlar var:
//  - aynı işlem iki kez gelirse (bağlantı koptu, telefon yeniden gönderdi) ikinci kez kaydedilmez (OfflineOp.clientId),
//  - telefonda açılan müşteriye bağlı işlemlerde "tmp:<clientId>" gerçek müşteri kimliğine çevrilir,
//  - işlemin yönlendirmesi (done / fail) sonuca çevrilir.
import { Prisma } from "@prisma/client";
import { db } from "./db";
import type { CurrentUser } from "./auth";
import { createCustomer, addCustomerNote } from "@/app/actions/customers";
import { createWorkOrder, collectReceivable, markWorkDone, uploadWorkOrderPhoto } from "@/app/actions/workorders";
import { completeSale } from "@/app/actions/sales";
import { addCariMovement } from "@/app/actions/cari";
import { stockOperation } from "@/app/actions/stock";
import { createTask, logTaskCall } from "@/app/actions/tasks";
import { finishWork } from "./finishWork";
import { UserError } from "./action";

type Action = (fd: FormData, me: CurrentUser) => Promise<unknown>;

/** İşi bitir (fotoğraflarla). İş bu kullanıcı tarafından zaten kapatılmışsa (ör. internetliyken ekrandan) başarılı sayılır, ikinci kez yazılmaz. */
async function finishOffline(fd: FormData, me: CurrentUser) {
  const id = String(fd.get("id") ?? "");
  const wo = await db.workOrder.findUnique({ where: { id }, select: { status: true, technicianId: true, orderNo: true } });
  if (wo && wo.technicianId === me.id && ["DONE", "COMPLETED"].includes(wo.status)) return { already: true, path: `/is-emirleri/${id}` };
  await finishWork(me, fd);
  return { path: `/is-emirleri/${id}` };
}

/** Çevrimdışı yapılabilen işlemler. Yeni tür eklerken istemcideki formu da ekleyin (app/(app)/cevrimdisi). */
export const OFFLINE_KINDS: Record<string, { label: string; run: Action; fixed?: Record<string, string> }> = {
  customer: { label: "Yeni müşteri", run: createCustomer },
  customerNote: { label: "Müşteri notu", run: addCustomerNote },
  workOrder: { label: "Servis aç", run: createWorkOrder },
  sale: { label: "Satış", run: completeSale },
  cariTahsilat: { label: "Tahsilat", run: addCariMovement, fixed: { kind: "CARI_TAHSILAT", currency: "TRY" } },
  woCollect: { label: "Servis tahsilatı", run: collectReceivable },
  stock: { label: "Stok hareketi", run: stockOperation },
  task: { label: "Görev", run: createTask },
  woFinish: { label: "Servis bitirme", run: finishOffline },
  taskDone: { label: "Görev tamamlama", run: logTaskCall, fixed: { do: "finish" } },
  // Normal ekrandaki formlar (components/offline-forms.tsx): aynı sunucu işlemi, aynı alanlar
  taskCall: { label: "Görev görüşmesi", run: logTaskCall },
  woDone: { label: "Servis bitirme", run: markWorkDone },
  woPhoto: { label: "Servis fotoğrafı", run: uploadWorkOrderPhoto },
};

/** Fotoğraf gibi dosya alabilen türler ve en çok dosya sayısı. */
export const OFFLINE_FILES: Record<string, { field: string; max: number }> = { woFinish: { field: "photo", max: 20 }, woDone: { field: "photo", max: 20 }, woPhoto: { field: "photo", max: 20 } };

export type OpResult =
  | { status: "done"; message?: string; path?: string; entityId?: string; already?: boolean }
  | { status: "failed"; message: string }
  | { status: "wait"; message: string } // bağlı olduğu işlem henüz gönderilmedi
  | { status: "busy"; message: string } // aynı işlem şu an işleniyor
  | { status: "auth"; message: string }; // oturum yok

const STUCK_MS = 10 * 60 * 1000;
const ENTITY = /^\/(musteriler|is-emirleri|satis|gorevler|stok)\/([A-Za-z0-9_-]{8,})(?:[/?]|$)/;

/** Next.js redirect() hatasından adres; değilse null. */
function redirectUrl(e: unknown): string | null {
  const d = e && typeof e === "object" && "digest" in e ? (e as { digest?: unknown }).digest : null;
  if (typeof d !== "string" || !d.startsWith("NEXT_REDIRECT;")) return null;
  return d.split(";")[2] ?? null;
}
const isNextControl = (e: unknown) => {
  const d = e && typeof e === "object" && "digest" in e ? (e as { digest?: unknown }).digest : null;
  return typeof d === "string" && /^NEXT_/.test(d);
};

/** İşlemin dönüş adresini sonuca çevirir: ?hata= başarısız, /yetkisiz yetki yok, /login oturum yok, gerisi başarılı. */
function toResult(url: string): OpResult {
  const u = new URL(url, "http://x");
  const hata = u.searchParams.get("hata");
  if (hata) return { status: "failed", message: hata };
  if (u.pathname === "/yetkisiz") return { status: "failed", message: "Bu işlem için yetkiniz yok" };
  if (u.pathname === "/login") return { status: "auth", message: "Oturum kapanmış; yeniden giriş yapın" };
  const m = u.pathname.match(ENTITY);
  const ok = u.searchParams.get("ok") ?? undefined;
  u.searchParams.delete("ok");
  const q = u.searchParams.toString();
  return { status: "done", message: ok, path: u.pathname + (q ? `?${q}` : ""), entityId: m?.[2] };
}

/** "tmp:<clientId>" değerlerini bu kullanıcının gönderilmiş işleminin oluşturduğu kayda çevirir. */
async function resolveRefs(me: CurrentUser, fields: Record<string, string>): Promise<OpResult | null> {
  for (const [k, v] of Object.entries(fields)) {
    if (!v.startsWith("tmp:")) continue;
    const ref = await db.offlineOp.findUnique({ where: { clientId: v.slice(4) } });
    if (!ref || ref.userId !== me.id || ref.status !== "DONE" || !ref.entityId) return { status: "wait", message: "Bağlı olduğu kayıt (ör. telefonda açılan müşteri) henüz gönderilmedi" };
    fields[k] = ref.entityId;
  }
  // Telefonda açılan müşterinin adresi o an bilinmez: "@primary" müşterinin ana adresidir
  for (const k of ["addressId"]) {
    if (fields[k] !== "@primary") continue;
    const a = fields.customerId ? await db.customerAddress.findFirst({ where: { customerId: fields.customerId, deletedAt: null }, orderBy: [{ isPrimary: "desc" }], select: { id: true } }) : null;
    fields[k] = a?.id ?? "";
  }
  return null;
}

/** İşlemi bir kez çalıştırır. Aynı clientId ile tekrar gelirse ilk sonucu döner. */
export async function runOfflineOp(me: CurrentUser, input: { clientId: string; kind: string; fields: Record<string, string>; doneAt?: string | null; files?: File[] }): Promise<OpResult> {
  const def = OFFLINE_KINDS[input.kind];
  if (!def) return { status: "failed", message: "Bu işlem internetsiz yapılamaz" };
  if (!/^[A-Za-z0-9_-]{10,64}$/.test(input.clientId)) return { status: "failed", message: "İşlem kimliği geçersiz" };
  // İşlemin telefonda yapıldığı an: kayıtlar bu tarihle yazılır. İleri tarih kabul edilmez (şimdiki an kullanılır),
  // 30 günden eski işlem gönderilmez (ekrandan girilmeli).
  let doneAt = input.doneAt && !Number.isNaN(Date.parse(input.doneAt)) ? new Date(input.doneAt) : null;
  if (doneAt && doneAt.getTime() > Date.now()) doneAt = null;
  if (doneAt && Date.now() - doneAt.getTime() > 30 * 86400000) return { status: "failed", message: "30 günden eski işlem internetsiz gönderilemez; ilgili ekrandan girin" };

  // Sahiplen: yeni kayıt RUNNING; varsa durumuna göre
  try {
    await db.offlineOp.create({ data: { clientId: input.clientId, userId: me.id, kind: input.kind, status: "RUNNING", doneAt } });
  } catch (e) {
    if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")) throw e;
    const ex = await db.offlineOp.findUnique({ where: { clientId: input.clientId } });
    if (!ex || ex.userId !== me.id || ex.kind !== input.kind) return { status: "failed", message: "Bu işlem başka bir kullanıcıya ait" };
    if (ex.status === "DONE") return { status: "done", message: ex.message ?? undefined, path: ex.path ?? undefined, entityId: ex.entityId ?? undefined, already: true };
    if (ex.status === "RUNNING") {
      if (Date.now() - +ex.updatedAt < STUCK_MS) return { status: "busy", message: "İşlem şu an kaydediliyor" };
      // Yarıda kalmış: kaydedilip kaydedilmediği bilinmez, kendiliğinden tekrar çalıştırılmaz
      return { status: "failed", message: "Bu işlem daha önce yarıda kalmış olabilir. İlgili ekrandan kaydedilip kaydedilmediğini kontrol edin; kaydedilmemişse yeniden girin." };
    }
    // FAILED: düzeltilip tekrar gönderilmiş; aynı anda iki istek gelirse yalnız biri alır
    const claimed = await db.offlineOp.updateMany({ where: { clientId: input.clientId, status: "FAILED" }, data: { status: "RUNNING", message: null } });
    if (!claimed.count) return { status: "busy", message: "İşlem şu an kaydediliyor" };
  }

  const fields: Record<string, string> = {};
  for (const [k, v] of Object.entries(input.fields ?? {})) if (typeof v === "string" && !k.startsWith("$ACTION") && !(k === "back" && /\/\/|:/.test(v))) fields[k] = v.slice(0, k === "signature" ? 1500000 : 20000); // imza resim olarak gelir
  Object.assign(fields, def.fixed ?? {});
  const wait = await resolveRefs(me, fields);
  if (wait) {
    await db.offlineOp.delete({ where: { clientId: input.clientId } }).catch(() => {});
    return wait;
  }
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  const fdef = OFFLINE_FILES[input.kind];
  if (fdef) for (const f of (input.files ?? []).slice(0, fdef.max)) fd.append(fdef.field, f);

  let res: OpResult;
  try {
    const out = (await runAt(doneAt, () => def.run(fd, me))) as { path?: string } | undefined;
    res = { status: "done", path: out?.path, entityId: out?.path?.match(ENTITY)?.[2] };
  } catch (e) {
    const url = redirectUrl(e);
    if (url) res = toResult(url);
    else if (e instanceof UserError) res = { status: "failed", message: e.message };
    else if (isNextControl(e)) res = { status: "failed", message: "Kayıt bulunamadı" };
    else {
      console.error("çevrimdışı işlem", input.kind, e);
      await db.offlineOp.update({ where: { clientId: input.clientId }, data: { status: "FAILED", message: "Sunucu hatası" } }).catch(() => {});
      throw e;
    }
  }
  if (res.status === "auth") await db.offlineOp.delete({ where: { clientId: input.clientId } }).catch(() => {});
  else if (res.status === "done") await db.offlineOp.update({ where: { clientId: input.clientId }, data: { status: "DONE", message: res.message ?? null, path: res.path ?? null, entityId: res.entityId ?? null } });
  else if (res.status === "failed") await db.offlineOp.update({ where: { clientId: input.clientId }, data: { status: "FAILED", message: res.message } });
  return res;
}
