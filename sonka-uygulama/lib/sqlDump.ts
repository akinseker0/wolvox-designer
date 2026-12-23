// [2026-12-22] "SQL olarak indir" (kullanıcı isteği): standart PostgreSQL dökümü, pgAdmin ya da psql ile açılır. ŞİFRESİZDİR.
// pg_dump gerektirmez (gömülü ya da hazır hizmetteki veritabanında bulunmayabilir); yapı PostgreSQL'in kendi katalog
// işlevleriyle (format_type, pg_get_expr, pg_get_constraintdef, pg_indexes) yazılır, veri INSERT satırları olarak gelir.
// Sıra pg_dump gibi: türler, diziler, tablolar, veri, dizi değerleri, kısıtlar (önce birincil / tekil, sonra yabancı anahtar), dizinler.
// Boş bir veritabanına `psql -f dosya.sql` ile yüklenir. Tek bir anlık görüntüden okunur.
import "server-only";
import { PassThrough, Readable, type Writable } from "node:stream";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { dbSchema, q } from "./backup";

type Tx = Prisma.TransactionClient;
const CHUNK = 1000;
const NO_DATA = new Set(["_sonka_kurulum"]);

async function write(out: Writable, s: string) {
  if (!out.write(s)) await new Promise<void>((ok) => out.once("drain", () => ok()));
}

export async function writeSqlDump(out: Writable, by: string) {
  const sch = dbSchema();
  const lit = (s: string) => `'${s.replace(/'/g, "''")}'`;
  await db.$transaction(async (tx: Tx) => {
    await tx.$executeRawUnsafe("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY");
    const raw = <T,>(sql: string, ...a: unknown[]) => tx.$queryRawUnsafe<T[]>(sql, ...a);
    await write(out, `-- Sonka veritabanı dökümü (PostgreSQL)\n-- Alındığı zaman: ${new Date().toISOString()} · alan: ${by.replace(/[\r\n]/g, " ")}\n-- Bu dosya ŞİFRESİZDİR: müşteri, fatura ve kasa bilgilerinin hepsi açık metindir.\n-- Boş bir veritabanına yükleyin: psql -d <veritabani> -f bu-dosya.sql\n\nSET client_encoding = 'UTF8';\nSET standard_conforming_strings = on;\nCREATE SCHEMA IF NOT EXISTS ${q(sch)};\nSET search_path = ${q(sch)};\n\n`);

    // Türler (enum)
    const enums = await raw<{ name: string; labels: string[] }>(
      `SELECT t.typname AS name, array_agg(e.enumlabel ORDER BY e.enumsortorder)::text[] AS labels
         FROM pg_type t JOIN pg_enum e ON e.enumtypid = t.oid JOIN pg_namespace n ON n.oid = t.typnamespace
        WHERE n.nspname = $1 GROUP BY t.typname ORDER BY t.typname`, sch);
    for (const e of enums) await write(out, `CREATE TYPE ${q(e.name)} AS ENUM (${e.labels.map(lit).join(", ")});\n`);
    if (enums.length) await write(out, "\n");

    // Diziler
    const seqs = await raw<{ name: string; last: bigint | null }>(`SELECT sequencename AS name, last_value AS last FROM pg_sequences WHERE schemaname = $1 ORDER BY sequencename`, sch);
    for (const s of seqs) await write(out, `CREATE SEQUENCE ${q(s.name)};\n`);
    if (seqs.length) await write(out, "\n");

    // Tablolar
    const tables = (await raw<{ name: string }>(`SELECT c.relname AS name FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = $1 AND c.relkind = 'r' ORDER BY c.relname`, sch)).map((t) => t.name);
    const cols = await raw<{ tbl: string; col: string; typ: string; notnull: boolean; def: string | null; gen: string }>(
      `SELECT c.relname AS tbl, a.attname AS col, format_type(a.atttypid, a.atttypmod) AS typ, a.attnotnull AS notnull,
              pg_get_expr(d.adbin, d.adrelid) AS def, a.attgenerated::text AS gen
         FROM pg_attribute a JOIN pg_class c ON c.oid = a.attrelid JOIN pg_namespace n ON n.oid = c.relnamespace
         LEFT JOIN pg_attrdef d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
        WHERE n.nspname = $1 AND c.relkind = 'r' AND a.attnum > 0 AND NOT a.attisdropped ORDER BY c.relname, a.attnum`, sch);
    const byTable = new Map<string, typeof cols>();
    for (const c of cols) (byTable.get(c.tbl) ?? byTable.set(c.tbl, []).get(c.tbl)!).push(c);
    for (const t of tables) {
      const lines = (byTable.get(t) ?? []).map((c) => `  ${q(c.col)} ${c.typ}${c.gen === "s" && c.def ? ` GENERATED ALWAYS AS (${c.def}) STORED` : c.def ? ` DEFAULT ${c.def}` : ""}${c.notnull ? " NOT NULL" : ""}`);
      await write(out, `CREATE TABLE ${q(t)} (\n${lines.join(",\n")}\n);\n\n`);
    }

    // Veri
    for (const t of tables) {
      if (NO_DATA.has(t)) continue;
      const list = (byTable.get(t) ?? []).filter((c) => c.gen !== "s");
      if (!list.length) continue;
      const names = list.map((c) => q(c.col)).join(", ");
      const expr = list.map((c) => `quote_nullable(${q(c.col)}::text)`).join(` || ', ' || `);
      let n = 0, any = false;
      for (;;) {
        const r = await raw<{ v: string }>(`SELECT ${expr} AS v FROM ${q(sch)}.${q(t)} ORDER BY ctid LIMIT ${CHUNK} OFFSET ${n * CHUNK}`);
        if (!r.length) break;
        if (!any) { await write(out, `-- ${t}\n`); any = true; }
        await write(out, r.map((x) => `INSERT INTO ${q(t)} (${names}) VALUES (${x.v});\n`).join(""));
        n++;
        if (r.length < CHUNK) break;
      }
      if (any) await write(out, "\n");
    }

    // Dizi değerleri
    for (const s of seqs) if (s.last != null) await write(out, `SELECT setval(${lit(q(s.name))}, ${String(s.last)}, true);\n`);
    if (seqs.length) await write(out, "\n");

    // Kısıtlar: önce birincil / tekil / denetim, sonra yabancı anahtarlar
    const cons = await raw<{ tbl: string; name: string; type: string; def: string }>(
      `SELECT c.relname AS tbl, k.conname AS name, k.contype::text AS type, pg_get_constraintdef(k.oid) AS def
         FROM pg_constraint k JOIN pg_class c ON c.oid = k.conrelid JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = $1 AND c.relkind = 'r' AND k.contype IN ('p','u','c','f')
        ORDER BY CASE k.contype WHEN 'p' THEN 0 WHEN 'u' THEN 1 WHEN 'c' THEN 2 ELSE 3 END, c.relname, k.conname`, sch);
    for (const k of cons) await write(out, `ALTER TABLE ONLY ${q(k.tbl)} ADD CONSTRAINT ${q(k.name)} ${k.def};\n`);
    if (cons.length) await write(out, "\n");

    // Kısıta bağlı olmayan dizinler
    const idx = await raw<{ def: string }>(
      `SELECT i.indexdef AS def FROM pg_indexes i
        WHERE i.schemaname = $1 AND NOT EXISTS (
          SELECT 1 FROM pg_constraint k JOIN pg_namespace n ON n.oid = k.connamespace WHERE n.nspname = i.schemaname AND k.conname = i.indexname)
        ORDER BY i.tablename, i.indexname`, sch);
    for (const i of idx) await write(out, `${i.def};\n`);
    await write(out, `\n-- Döküm sonu\n`);
  }, { timeout: 60 * 60_000, maxWait: 30_000 });
}

/** İndirme akışı: hata olursa akış hatayla biter (yarım dosya sağlam görünmez). */
export function sqlDumpStream(by: string): ReadableStream<Uint8Array> {
  const pt = new PassThrough();
  writeSqlDump(pt, by).then(() => pt.end(), (e) => pt.destroy(e as Error));
  return Readable.toWeb(pt) as unknown as ReadableStream<Uint8Array>;
}
