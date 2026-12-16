/** Fatura satırı kaynağı başka bir belgeden geliyorsa (iş emri, mağaza satışı, proje kalemi, proje hakedişi):
 *  o satırın borcu ve stoğu kendi belgesinde işlendi; fatura cariye ve stoğa ikinci kez yazmaz, satır TL faturalanır. */
export const LINKED_PREFIXES = ["WO:", "SALE:", "PRJ:", "HK:"] as const;
export const isLinkedSource = (s: string | null | undefined) => !!s && LINKED_PREFIXES.some((p) => s.startsWith(p));
