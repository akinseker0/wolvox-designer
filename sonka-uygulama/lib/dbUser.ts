// [2026-12-22] pgAdmin / DBeaver ile doğrudan bağlantı için ayrı veritabanı kullanıcısı (kullanıcı isteği).
// Uygulamanın kendi kullanıcısı değildir. Sonka tablolarını okur ve yazar (SELECT, INSERT, UPDATE, DELETE),
// ama tabloların sahibi olmadığı için yapılarını (sütun, tablo silme / değiştirme) değiştiremez; Prisma adımları bozulmaz.
// Kendi view, işlev ve tablolarını "ozel" şemasında açar (USAGE + CREATE).
// [2026-12-23] Güvenlik: Sonka tablolarına trigger izni kaldırıldı. Trigger işlevi, satırı yazan kullanıcının yetkisiyle
// çalışır; Sonka bir kayıt yazınca bu, uygulamanın tam yetkili kullanıcısı demektir. Bu kullanıcının şifresini ele geçiren
// biri böylece veritabanının tamamını ele geçirebilirdi. Kullanıcılar (şifre, doğrulama anahtarı), ayarlar ve işlem
// geçmişi yalnız okunur; şifre özeti ve doğrulama anahtarı hiç okunmaz. Şifre otomatik üretilir, ayarlarda
// DATA_KEY ile şifreli durur; Veritabanı ve yedek sayfasında yalnız süper yöneticiye görünür.
// Kullanıcıyı açmak için uygulamanın veritabanı kullanıcısının rol açma izni olmalı (demo, Supabase, Neon); yoksa
// README → Doğrudan bağlantı bölümündeki komutla bir kez elle açılır, uygulama yalnız izinleri kurar.
import "server-only";
import { randomBytes } from "node:crypto";
import { db } from "./db";
import { decrypt, encrypt } from "./secret";
import { getSetting, setSetting } from "./settings";
import { dbSchema, q } from "./backup";

export const OZEL_SCHEMA = "ozel";
export const DB_USER_KEY = "db.ozel";
const READ_ONLY = ["User", "Setting", "AuditLog"];
const HIDDEN_USER_COLS = ["passwordHash", "totpSecret", "totpLastStep"];
const ROLE_RE = /^[a-z_][a-z0-9_]{0,62}$/;
export const ozelRole = () => { const r = process.env.VERITABANI_OZEL_KULLANICI || "sonka_ozel"; return ROLE_RE.test(r) ? r : "sonka_ozel"; };

type Stored = { role: string; password: string; ok: boolean; error?: string; at: string };

export type DbUserInfo = { role: string; password: string | null; ok: boolean; error: string | null; host: string; port: string; database: string };

/** Kullanıcıyı yoksa açar, şifresi bilinmiyorsa yeniler, izinleri kurar. Her açılışta çalışır (izinler yeni tablolara da verilir). */
export async function ensureOzelUser(): Promise<void> {
  // [MYSQL] Bu sürümde ayrı bağlantı kullanıcısı açılmaz: paylaşımlı hostingte veritabanı kullanıcısı yalnız panelden
  // açılabilir ve uygulamanın kullanıcısı CREATE USER / GRANT yapamaz. Veritabanına phpMyAdmin'den bakılır.
  await setSetting(DB_USER_KEY, { role: "", password: "", ok: false, error: "MySQL sürümünde ayrı kullanıcı yok; phpMyAdmin kullanın", at: new Date().toISOString() } satisfies Stored).catch(() => undefined);
}

function safeDecrypt(v: string | undefined) { try { return decrypt(v ?? ""); } catch { return ""; } }

/** Sayfada gösterilecek bağlantı bilgileri. Dış adres verilmediyse DATABASE_URL'deki adres (sunucunun içinden geçerli). */
export async function dbUserInfo(): Promise<DbUserInfo> {
  const s = await getSetting<Stored | null>(DB_USER_KEY, null);
  let host = "", port = "5432", database = "";
  try { const u = new URL(process.env.DATABASE_URL ?? ""); host = u.hostname; port = u.port || "5432"; database = decodeURIComponent(u.pathname.replace(/^\//, "")); } catch { /* yok */ }
  return {
    role: s?.role ?? ozelRole(), password: s?.password ? safeDecrypt(s.password) || null : null, ok: !!s?.ok, error: s?.ok ? null : s?.error ?? "Henüz kurulmadı",
    host: process.env.VERITABANI_DIS_ADRES || host, port: process.env.VERITABANI_DIS_PORT || port, database,
  };
}
