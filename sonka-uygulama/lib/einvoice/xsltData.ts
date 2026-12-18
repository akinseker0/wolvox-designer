import "server-only";
import { companyInfo } from "../quoteData";
import { invoiceBankLines, invoiceLookFull } from "../bank";
import { logoBuffer } from "../pdf";
import { getSetting } from "../settings";
import type { InvoiceLookFull } from "../invoiceDesign";
import { buildXslt } from "./xslt";

/** Ayarlar > Fatura tasarımı > XSLT kod ekranında kaydedilen şablon (yoksa tasarım ayarlarından üretilen kullanılır). */
export const XSLT_CUSTOM_KEY = "invoice.xsltCustom";

export async function customXslt(): Promise<string | null> {
  const v = await getSetting<unknown>(XSLT_CUSTOM_KEY, null);
  return typeof v === "string" && v.trim() ? v : null;
}

/** Fatura XSLT'si: kod ekranında kaydedilmiş şablon varsa o; yoksa (ya da varsayilan istenirse) kayıtlı / verilen tasarımdan üretilen.
 *  Üretilen şablonda firma logosu png / jpg ise gömülür. */
export async function designXslt(given?: InvoiceLookFull, opts: { varsayilan?: boolean } = {}): Promise<string> {
  if (!opts.varsayilan) {
    const c = await customXslt();
    if (c) return c;
  }
  const look = given ?? (await invoiceLookFull());
  const co = await companyInfo();
  const buf = look.logo !== "yok" ? await logoBuffer(co.logo) : null;
  const mime = co.logo && /\.png$/i.test(co.logo) ? "image/png" : "image/jpeg";
  // 300 KB'tan büyük logo XSLT'yi ve faturayı şişirir; gömülmez
  const logo = buf && buf.length <= 300_000 ? `data:${mime};base64,${buf.toString("base64")}` : null;
  const banks = look.fields.banka ? await invoiceBankLines(look.bankIds) : [];
  return buildXslt(look, { logo, banks });
}
