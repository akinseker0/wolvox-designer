// [2026-12-22] "SQL olarak indir" (kullanıcı isteği): standart döküm, ŞİFRESİZDİR.
// [MYSQL] Bu dalda MySQL / MariaDB dökümü: phpMyAdmin → İçe aktar ya da `mysql veritabani < dosya.sql` ile boş bir veritabanına
// yüklenir. mysqldump gerektirmez (paylaşımlı hostingte çalıştırılamayabilir): yapı SHOW CREATE TABLE ile, veri INSERT satırları
// olarak yazılır. Yükleme sırasında yabancı anahtar denetimi kapalıdır (tablolar ad sırasıyla gelir). Tek bir anlık görüntüden okunur.
import "server-only";
import { PassThrough, Readable, type Writable } from "node:stream";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { canon, q } from "./backup";

type Tx = Prisma.TransactionClient;
const CHUNK = 1000;
const NO_DATA = new Set(["_sonka_kurulum"]);

async function write(out: Writable, s: string) {
  if (!out.write(s)) await new Promise<void>((ok) => out.once("drain", () => ok()));
}

export async function writeSqlDump(out: Writable, by: string) {
  await db.$transaction(async (tx: Tx) => {
    const raw = <T,>(sql: string, ...a: unknown[]) => tx.$queryRawUnsafe<T[]>(sql, ...a);
    await write(out, `-- Sonka veritabanı dökümü (MySQL / MariaDB)\n-- Alındığı zaman: ${new Date().toISOString()} · alan: ${by.replace(/[\r\n]/g, " ")}\n-- Bu dosya ŞİFRESİZDİR: müşteri, fatura ve kasa bilgilerinin hepsi açık metindir.\n-- Boş bir veritabanına yükleyin: phpMyAdmin → İçe aktar, ya da: mysql -u <kullanici> -p <veritabani> < bu-dosya.sql\n\nSET NAMES utf8mb4;\nSET FOREIGN_KEY_CHECKS = 0;\nSET SQL_MODE = 'NO_AUTO_VALUE_ON_ZERO';\n\n`);
    const tables = (await raw<{ name: string }>(`SELECT TABLE_NAME AS name FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_TYPE = 'BASE TABLE' ORDER BY TABLE_NAME`)).map((t) => canon(t.name)).sort();
    for (const t of tables) {
      const r = await raw<Record<string, string>>(`SHOW CREATE TABLE ${q(t)}`);
      // Prisma bu komutun sütun adlarını f0, f1 diye verir; ikinci sütun CREATE TABLE metnidir
      const ddl = r[0] ? (r[0]["Create Table"] ?? Object.values(r[0])[1]) : undefined;
      // Windows'taki sunucu tablo adlarını küçük harfle verir: dökümde asıl adlar (Customer) yazılır, Linux'ta da yüklensin
      const fixed = ddl?.replace(/^CREATE TABLE `([^`]+)`/, (_m, n: string) => `CREATE TABLE ${q(canon(n))}`).replace(/REFERENCES `([^`]+)`/g, (_m, n: string) => `REFERENCES ${q(canon(n))}`);
      if (fixed) await write(out, `${fixed};\n\n`);
    }
    const cols = await raw<{ tbl: string; col: string; extra: string }>(
      `SELECT TABLE_NAME AS tbl, COLUMN_NAME AS col, EXTRA AS extra FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() ORDER BY TABLE_NAME, ORDINAL_POSITION`)
      .then((r) => r.map((x) => ({ ...x, tbl: canon(x.tbl) })));
    const pks = await raw<{ tbl: string; col: string }>(
      `SELECT TABLE_NAME AS tbl, COLUMN_NAME AS col FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND CONSTRAINT_NAME = 'PRIMARY' ORDER BY TABLE_NAME, ORDINAL_POSITION`)
      .then((r) => r.map((x) => ({ ...x, tbl: canon(x.tbl) })));
    for (const t of tables) {
      if (NO_DATA.has(t)) continue;
      const list = cols.filter((c) => c.tbl === t && !/(VIRTUAL|STORED) GENERATED/i.test(c.extra ?? ""));
      if (!list.length) continue;
      const names = list.map((c) => q(c.col)).join(", ");
      const expr = `CONCAT_WS(', ', ${list.map((c) => `QUOTE(${q(c.col)})`).join(", ")})`;
      const order = (pks.filter((p) => p.tbl === t).map((p) => q(p.col)).join(", ")) || names;
      let n = 0, any = false;
      for (;;) {
        const r = await raw<{ v: string }>(`SELECT ${expr} AS v FROM ${q(t)} ORDER BY ${order} LIMIT ${CHUNK} OFFSET ${n * CHUNK}`);
        if (!r.length) break;
        if (!any) { await write(out, `-- ${t}\n`); any = true; }
        await write(out, r.map((x) => `INSERT INTO ${q(t)} (${names}) VALUES (${x.v});\n`).join(""));
        n++;
        if (r.length < CHUNK) break;
      }
      if (any) await write(out, "\n");
    }
    await write(out, `SET FOREIGN_KEY_CHECKS = 1;\n-- Döküm sonu\n`);
  }, { timeout: 60 * 60_000, maxWait: 30_000, isolationLevel: "RepeatableRead" });
}

/** İndirme akışı: hata olursa akış hatayla biter (yarım dosya sağlam görünmez). */
export function sqlDumpStream(by: string): ReadableStream<Uint8Array> {
  const pt = new PassThrough();
  writeSqlDump(pt, by).then(() => pt.end(), (e) => pt.destroy(e as Error));
  return Readable.toWeb(pt) as unknown as ReadableStream<Uint8Array>;
}
