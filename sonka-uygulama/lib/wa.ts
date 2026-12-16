/** wa.me için telefon: 10 haneli yurt içi numaraya 90 eklenir. */
export const waPhone = (p: string | null | undefined) => { const x = (p ?? "").replace(/\D/g, "").replace(/^0+/, ""); return x.length === 10 ? `90${x}` : x; };
