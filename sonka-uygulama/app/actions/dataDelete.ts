"use server";
import bcrypt from "bcryptjs";
import { requirePerm } from "@/lib/auth";
import { done, fail } from "@/lib/action";
import { audit } from "@/lib/audit";
import { db } from "@/lib/db";
import { allow } from "@/lib/rateLimit";
import { checkDeletePassword, deletePasswordInfo, saveDeletePassword } from "@/lib/deletePassword";
import { groupByKey, keepOrResetNumbers } from "@/lib/bulkDelete";
import { saveServerBackup } from "@/lib/backup";
import { schedulePassword } from "@/lib/backupJob";

const PAGE = "/ayarlar/veri-silme";
const s = (fd: FormData, k: string) => String(fd.get(k) ?? "");

export async function setDeletePassword(fd: FormData) {
  const me = await requirePerm("data.bulkDelete");
  if (!(await allow(`delpw:set:${me.id}`, 5, 900_000))) return fail("Çok sık denendi; 15 dakika sonra tekrar deneyin", PAGE);
  const u = await db.user.findUnique({ where: { id: me.id }, select: { passwordHash: true } });
  if (!u || !(await bcrypt.compare(s(fd, "loginPassword"), u.passwordHash))) return fail("Giriş şifreniz yanlış", PAGE);
  const had = await deletePasswordInfo();
  if (had && !(await checkDeletePassword(s(fd, "current")))) return fail("Mevcut veri silme şifresi yanlış", PAGE);
  const p1 = s(fd, "password"), p2 = s(fd, "passwordConfirm");
  if (p1.length < 8) return fail("Veri silme şifresi en az 8 karakter olmalı", PAGE);
  if (p1 !== p2) return fail("Yeni şifreler aynı değil", PAGE);
  if (await bcrypt.compare(p1, u.passwordHash)) return fail("Veri silme şifresi giriş şifrenizle aynı olamaz", PAGE);
  await saveDeletePassword(p1, me.name);
  await audit(me, "UPDATE", "Setting", { label: had ? "Veri silme şifresi değiştirildi" : "Veri silme şifresi belirlendi" });
  return done(had ? "Veri silme şifresi değiştirildi" : "Veri silme şifresi belirlendi", PAGE);
}

export async function bulkDelete(fd: FormData) {
  const me = await requirePerm("data.bulkDelete");
  const g = groupByKey(s(fd, "group"));
  if (!g) return fail("Silinecek grup seçilmedi", PAGE);
  const back = `${PAGE}?grup=${g.key}`;
  if (!(await deletePasswordInfo())) return fail("Önce veri silme şifresi belirleyin", PAGE);
  if (fd.get("understood") !== "on") return fail("Silinen verinin geri getirilemeyeceğini onaylayın", back);
  if (!(await allow(`delpw:try:${me.id}`, 5, 900_000))) return fail("Çok fazla deneme; 15 dakika sonra tekrar deneyin", back);
  if (!(await checkDeletePassword(s(fd, "deletePassword")))) {
    await audit(me, "LOGIN_FAILED", "BulkDelete", { label: `Toplu silme: veri silme şifresi yanlış (${g.title})` });
    return fail("Veri silme şifresi yanlış", back);
  }
  const reset = fd.get("resetNumbers") === "on";
  // Silmeden önce sunucuya yedek; alınamazsa hiçbir şey silinmez
  let backup: string;
  try { backup = await saveServerBackup("silme-oncesi", await schedulePassword(), me.name); } // otomatik anahtarla: İçe aktar şifresiz açar
  catch (e) { return fail(`${(e as Error).message}. Hiçbir kayıt silinmedi.`, back); }
  let count = 0;
  try {
    count = await db.$transaction(async (tx) => {
      if (g.seq.length) await keepOrResetNumbers(tx, g.seq, reset);
      return g.run(tx);
    }, { timeout: 300_000, maxWait: 20_000 });
  } catch (e) {
    return fail(`Silme yapılamadı, hiçbir kayıt değişmedi: ${(e as Error).message.split("\n")[0].slice(0, 200)}`, back);
  }
  await audit(me, "DELETE", "BulkDelete", { label: `Toplu silme: ${g.title}${reset ? " · numaralar baştan" : ""} · önceki yedek ${backup}`, count });
  return done(`${g.title}: ${count} kayıt silindi. Silmeden önceki yedek sunucuda: ${backup} (Veritabanı ve yedek > İçe aktar ile geri dönülebilir)`, PAGE);
}
