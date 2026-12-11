/** Excel'in Türkçe karakterleri doğru açması için BOM + noktalı virgül ayraçlı CSV. */
export function csvResponse(filename: string, head: string[], rows: (string | number | null | undefined)[][]) {
  const esc = (v: string | number | null | undefined) => {
    const s = v == null ? "" : String(v);
    return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const body = "﻿" + [head, ...rows].map((r) => r.map(esc).join(";")).join("\r\n");
  return new Response(body, {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${filename}"` },
  });
}
