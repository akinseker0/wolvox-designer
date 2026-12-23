// [MYSQL] PostgreSQL sürümündeki liste alanları (String[] / Int[]) MySQL'de JSON dizi olarak durur
// (Invoice.workOrderIds, PbxCall.ringingUserIds, SMS kuralı groups / offsets). Okurken dizi olmayan değer boş dizi sayılır.
export function jl<T = string>(v: unknown): T[] {
  return Array.isArray(v) ? (v as T[]) : [];
}
/** "Listede şu değer var" koşulu (PostgreSQL'deki { has: x } karşılığı). */
export const jsonHas = (x: string | number) => ({ array_contains: [x] });
