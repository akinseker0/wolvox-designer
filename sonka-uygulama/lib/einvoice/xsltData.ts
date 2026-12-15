import "server-only";
import { companyInfo } from "../quoteData";
import { invoiceBankLines, invoiceLookFull } from "../bank";
import { logoBuffer } from "../pdf";
import type { InvoiceLookFull } from "../invoiceDesign";
import { buildXslt } from "./xslt";

/** Kayıtlı (ya da verilen) tasarımdan XSLT; firma logosu png / jpg ise şablona gömülür. */
export async function designXslt(given?: InvoiceLookFull): Promise<string> {
  const look = given ?? (await invoiceLookFull());
  const co = await companyInfo();
  const buf = look.logo !== "yok" ? await logoBuffer(co.logo) : null;
  const mime = co.logo && /\.png$/i.test(co.logo) ? "image/png" : "image/jpeg";
  // 300 KB'tan büyük logo XSLT'yi ve faturayı şişirir; gömülmez
  const logo = buf && buf.length <= 300_000 ? `data:${mime};base64,${buf.toString("base64")}` : null;
  const banks = look.fields.banka ? await invoiceBankLines(look.bankIds) : [];
  return buildXslt(look, { logo, banks });
}
