import "server-only";
import { companyInfo } from "@/lib/quoteData";

/** Portal bağlantısı: APP_URL tanımlıysa {APP_URL}/hesabim, değilse boş. */
export function portalLink(): string {
  const u = (process.env.APP_URL ?? "").trim().replace(/\/$/, "");
  return u ? `${u}/hesabim` : "";
}

/** Temel değişkenler: {musteri} {firma} {firmatel} {hesabim}; diğerleri olduğu gibi kalır. */
export async function basicVars() {
  const co = await companyInfo();
  return (text: string, customerName?: string | null, extra: Record<string, string> = {}) =>
    Object.entries({ musteri: customerName ?? "", firma: co.name, firmatel: co.phones[0] ?? "", hesabim: portalLink(), ...extra })
      .reduce((t, [k, v]) => t.split(`{${k}}`).join(v), text);
}
