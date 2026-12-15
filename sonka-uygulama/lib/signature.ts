import "server-only";
import { UserError } from "./action";
import { saveUpload } from "./upload";

/** [MÜŞTERİ 10b.17] İmza alanından gelen data:image/png;base64 değerini doğrulayıp dosyaya yazar, adresini döner. */
export async function signatureFile(dataUrl: string) {
  const m = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!m) throw new UserError("İmza alanı boş; müşteri parmağıyla ya da fareyle imzalasın");
  const buf = Buffer.from(m[1], "base64");
  if (buf.length < 200) throw new UserError("İmza alanı boş; müşteri parmağıyla ya da fareyle imzalasın");
  if (buf.length > 1024 * 1024) throw new UserError("İmza resmi çok büyük");
  if (buf.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") throw new UserError("İmza resmi okunamadı");
  return saveUpload(new File([buf], "imza.png", { type: "image/png" }), "imza").catch((e: Error) => { throw new UserError(e.message); });
}
