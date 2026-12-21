// [2026-12-21] Sunucuda XSLT tasarımıyla çizilen belgenin (servis formu) güvenlik kuralı. Saf modül: next.config.ts de okur.
// sandbox: belge kendi kökeni olmayan korumalı alanda açılır (çerez, oturum, uygulamaya erişim yok); ağ yok, yalnız satır içi
// stil / betik ve data: görsel. allow-modals: belge kendini yazdırabilsin. Yalnız aynı siteden çerçevelenir.
export const RENDERED_CSP = "sandbox allow-scripts allow-modals; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; form-action 'none'; base-uri 'none'; frame-ancestors 'self'";
