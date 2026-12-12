// Yönlendirme hedefi olarak yalnız bu sitenin içindeki bir yolu kabul eder (açık yönlendirme koruması).
// "//kotu.com", "/\kotu.com" ve tarayıcıların sildiği sekme/satır sonu karakterleriyle yazılmış "/\t/kotu.com" reddedilir.
export function safeLocalPath(p: string | null | undefined, fallback = "/"): string {
  if (!p || typeof p !== "string" || p.length > 2000) return fallback;
  if (!p.startsWith("/") || /[\u0000-\u001f\u007f\\]/.test(p)) return fallback;
  try {
    const u = new URL(p, "http://yerel.invalid");
    if (u.origin !== "http://yerel.invalid") return fallback;
    const out = u.pathname + u.search + u.hash;
    return out.startsWith("//") ? fallback : out;
  } catch {
    return fallback;
  }
}
