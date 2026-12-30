// İlk kurulum verisi: roller ve yetkiler, merkez şube/kasa/depo, birimler, birkaç genel hizmet, süperadmin.
// Müşteri kaydı içermez. SEED_DEMO=1 verilirse örnek (uydurma) teknisyen, satışçı ve müşteri eklenir.
import { PrismaClient } from "@prisma/client";
import { INTEGRATIONS } from "../lib/integrations";
import { encrypt, isEncrypted } from "../lib/secret";
import bcrypt from "bcryptjs";
import { SALES_DEFAULT, TECH_DEFAULT } from "../lib/perms";
import { ensurePresetRoles } from "../lib/presetRoles";

const db = new PrismaClient();

async function role(code: string, name: string, description: string, perms: string[], isSystem: boolean) {
  const r = await db.role.upsert({ where: { code }, update: {}, create: { code, name, description, isSystem, isDefault: true } });
  const existing = await db.rolePermission.count({ where: { roleId: r.id } });
  if (existing === 0 && perms.length) await db.rolePermission.createMany({ data: perms.map((permission) => ({ roleId: r.id, permission })) });
  return r;
}

async function main() {
  const superRole = await role("SUPERADMIN", "Süperadmin", "Tüm modüller, iş atama, kasa, stok ve kullanıcı yönetimi.", [], true);
  await role("SALES", "Satış", "Müşteri, satış, ürünler ve kendi hakediş dökümü.", SALES_DEFAULT, false);
  const techRole = await role("TECHNICIAN", "Teknisyen", "Atanan işler, iş kapatma ve stok durumu (ücret görmez).", TECH_DEFAULT, false);
  await role("PARTNER", "Partner", "Partner firma: yalnızca kendi tahsilat ekranı", [], true);
  await ensurePresetRoles(db);

  let branch = await db.branch.findFirst({ where: { isMain: true } });
  if (!branch) branch = await db.branch.create({ data: { name: "Merkez", isMain: true } });

  if (!(await db.cashbox.findFirst({ where: { type: "CENTER" } }))) await db.cashbox.create({ data: { type: "CENTER", name: "Merkez kasa" } });
  if (!(await db.warehouse.findFirst({ where: { type: "MERKEZ" } }))) await db.warehouse.create({ data: { type: "MERKEZ", name: "Merkez depo", branchId: branch.id } });

  const units: [string, string, number][] = [
    ["C62", "Adet", 0], ["HUR", "Saat", 2], ["DAY", "Gün", 0], ["MON", "Ay", 0], ["MTR", "Metre", 2], ["MTK", "m²", 2],
    ["KGM", "Kilogram", 3], ["GRM", "Gram", 0], ["LTR", "Litre", 2], ["SET", "Set", 0], ["PA", "Paket", 0], ["BX", "Kutu", 0],
    // [MÜŞTERİ 2026-12-30] sık kullanılanlar; kayıtlı veritabanına prisma/sql/0011_sik-birimler.sql ekler
    ["BG", "Torba", 0], ["RO", "Rulo", 0], ["CT", "Koli", 0], ["PF", "Palet", 0], ["PR", "Çift", 0], ["MTQ", "Metreküp", 3],
    ["TNE", "Ton", 3], ["JR", "Bidon", 0], ["BO", "Şişe", 0],
  ];
  if ((await db.unit.count()) === 0) await db.unit.createMany({ data: units.map(([code, name, decimals]) => ({ code, name, decimals })) });

  if ((await db.service.count()) === 0) {
    await db.service.createMany({
      data: [
        { name: "Montaj", defaultPrice: 0, maintenanceMonths: 6 },
        { name: "Filtre değişimi", defaultPrice: 0, maintenanceMonths: 6 },
        { name: "Arıza", defaultPrice: 0 },
        { name: "Nakil / devir", defaultPrice: 0, needsTargetAddress: true },
      ],
    });
  }
  // [MÜŞTERİ 10b.14] Servis formunda işçilik / ulaşım ara toplamı için hazır hizmetler (yoksa eklenir).
  for (const [name, kind, unitName] of [["İşçilik", "ISCILIK", "Saat"], ["Ulaşım", "ULASIM", null]] as const) {
    if (!(await db.service.findFirst({ where: { kind } }))) await db.service.create({ data: { name, kind, unitName, defaultPrice: 0 } });
  }

  const defaults: Record<string, unknown> = { companyName: "Firma adı", quoteValidDays: 15, quoteTerms: "", companyPhones: [], companyEmails: [] };
  for (const [key, value] of Object.entries(defaults)) {
    await db.setting.upsert({ where: { key }, update: {}, create: { key, value: value as never } });
  }

  const email = (process.env.SEED_ADMIN_EMAIL || "admin@ornek.local").toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD || "degistir-12345678";
  // İlk yönetici yalnız hiç süperadmin yokken açılır (sonraki kurulum/güncellemelerde varsayılan hesap geri gelmesin).
  if (!(await db.user.findUnique({ where: { email } })) && (await db.user.count({ where: { roleId: superRole.id } })) === 0) {
    if (process.env.NODE_ENV === "production" && (!process.env.SEED_ADMIN_PASSWORD || password.length < 10 || password === "degistir-12345678"))
      throw new Error("İlk yönetici için .env'de SEED_ADMIN_EMAIL ve en az 10 karakterlik SEED_ADMIN_PASSWORD girin (örnekteki şifre kabul edilmez).");
    await db.user.create({ data: { name: "Yönetici", email, passwordHash: await bcrypt.hash(password, 10), roleId: superRole.id, branchId: branch.id } });
    console.log(`Süperadmin oluşturuldu: ${email}`);
  }

  if (process.env.SEED_DEMO === "1") {
    // Demo kullanıcılarının şifresi herkesçe bilinir (demo12345): canlı kurulumda asla eklenmez.
    if (process.env.NODE_ENV === "production") throw new Error("SEED_DEMO=1 canlı ortamda (NODE_ENV=production) kullanılamaz: demo hesaplarının şifresi herkesçe bilinir.");
    const pw = await bcrypt.hash("demo12345", 10);
    const tech = await db.user.upsert({
      where: { email: "teknisyen@ornek.local" }, update: {},
      create: { name: "Demo Teknisyen", email: "teknisyen@ornek.local", passwordHash: pw, roleId: techRole.id, branchId: branch.id },
    });
    if (!(await db.cashbox.findUnique({ where: { technicianId: tech.id } }))) await db.cashbox.create({ data: { type: "TECHNICIAN", name: `${tech.name} kasası`, technicianId: tech.id } });
    const salesRole = await db.role.findUniqueOrThrow({ where: { code: "SALES" } });
    await db.user.upsert({ where: { email: "satis@ornek.local" }, update: {}, create: { name: "Demo Satış", email: "satis@ornek.local", passwordHash: pw, roleId: salesRole.id, branchId: branch.id } });
    if ((await db.customer.count()) === 0) {
      await db.customer.create({
        data: {
          customerNo: 1, name: "Örnek Müşteri", phone: "5000000000",
          addresses: { create: { isPrimary: true, city: "İstanbul", district: "Kadıköy", neighborhood: "Örnek Mah." } },
        },
      });
    }
    const unit = await db.unit.findFirst({ where: { code: "C62" } });
    if ((await db.product.count()) === 0) {
      await db.product.create({ data: { name: "Örnek filtre seti", code: "FLT-001", unitId: unit?.id, salePrice: 500, purchasePrice: 200 } });
    }
    console.log("Demo verisi eklendi (şifre: demo12345)");
  }
}

/** Eski kurulumlarda düz metin kalmış entegrasyon anahtarlarını şifreler. */
async function sealSecrets() {
  let n = 0;
  for (const s of await db.integrationSetting.findMany()) {
    const keys = INTEGRATIONS.find((i) => i.key === s.key)?.fields.filter((f) => f.secret).map((f) => f.k) ?? [];
    const c = { ...((s.config ?? {}) as Record<string, unknown>) };
    let changed = false;
    for (const k of keys) if (typeof c[k] === "string" && c[k] && !isEncrypted(c[k])) { c[k] = encrypt(c[k] as string); changed = true; }
    if (changed) { await db.integrationSetting.update({ where: { id: s.id }, data: { config: c as object } }); n++; }
  }
  const pbx = await db.pbxSetting.findFirst();
  if (pbx?.token && !isEncrypted(pbx.token)) { await db.pbxSetting.update({ where: { id: pbx.id }, data: { token: encrypt(pbx.token) } }); n++; }
  if (n) console.log(`${n} entegrasyon ayarındaki gizli değer şifrelendi`);
}

main().then(sealSecrets).then(() => db.$disconnect()).catch(async (e) => { console.error(e); await db.$disconnect(); process.exit(1); });
