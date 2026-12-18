import "server-only";
import { headers } from "next/headers";

/** İstek telefondan mı geliyor (tarayıcının bildirdiği cihaz bilgisine göre)?
 *  Sec-CH-UA-Mobile (Chrome, Edge, Opera, Samsung) ya da User-Agent'taki telefon işaretleri. Tablet telefon sayılmaz.
 *  Telefondaki tarayıcı "masaüstü sitesi" moduna alınırsa kendini bilgisayar gibi tanıtır; bu durum yakalanamaz. */
export function isPhoneUA(h: Headers): boolean {
  if (h.get("sec-ch-ua-mobile") === "?1") return true;
  const ua = h.get("user-agent") ?? "";
  if (/iPad|Tablet/i.test(ua)) return false;
  return /iPhone|iPod|Windows Phone|BlackBerry|Opera Mini|IEMobile|Mobi/i.test(ua);
}

export async function isPhoneRequest(): Promise<boolean> {
  return isPhoneUA(await headers());
}
