import { readFile } from "node:fs/promises";
import path from "node:path";
import { requirePerm } from "@/lib/auth";

export const runtime = "nodejs";

let cache: Buffer | null = null;

/** xslt-polyfill (npm, sürüm package.json'da sabit; BSD-3-Clause, Mason Freed): libxslt'in WebAssembly derlemesi.
 *  Yalnız önizleme motoru çerçevesi yükler. */
export async function GET() {
  await requirePerm("settings.general");
  cache ??= await readFile(path.join(process.cwd(), "node_modules", "xslt-polyfill", "xslt-polyfill.min.js"));
  return new Response(new Uint8Array(cache), { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "private, max-age=86400" } });
}
