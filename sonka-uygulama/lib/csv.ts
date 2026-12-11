import "server-only";
import writeXlsxFile, { type Row } from "write-excel-file/node";

type V = string | number | null | undefined;

/** Gerçek Excel (.xlsx) dosyası: kalın başlık satırı, sütun genişlikleri içerikten. */
export async function sheetResponse(filename: string, head: string[], rows: V[][]) {
  const name = filename.replace(/\.csv$/i, "").replace(/\.xlsx$/i, "") + ".xlsx";
  const data: Row[] = [
    head.map((h) => ({ value: h, fontWeight: "bold" as const, backgroundColor: "#E8EEF7" })),
    ...rows.map((r) => r.map((v) => (v == null || v === "" ? null : typeof v === "number" && Number.isFinite(v) ? v : String(v)))),
  ];
  const columns = head.map((h, i) => {
    const longest = Math.max(h.length, ...rows.slice(0, 500).map((r) => (r[i] == null ? 0 : String(r[i]).length)));
    return { width: Math.min(60, Math.max(8, longest + 2)) };
  });
  const buf = await writeXlsxFile(data, { columns, stickyRowsCount: 1, sheet: "Sayfa1" }).toBuffer();
  return new Response(new Uint8Array(buf), {
    headers: {
      "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "content-disposition": `attachment; filename="${encodeURIComponent(name)}"; filename*=UTF-8''${encodeURIComponent(name)}`,
    },
  });
}
