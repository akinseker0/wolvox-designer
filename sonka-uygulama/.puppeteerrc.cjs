// [2026-12-21] Puppeteer (servis fişini seçili XSLT tasarımıyla PDF'e çevirmek için, lib/pdfBrowser.ts).
// Kurulumda yalnız küçük "chrome-headless-shell" indirilir; tam Chrome indirilmez. İndirme başarısız olursa (internet yok,
// engelli ağ) puppeteer isteğe bağlı paket olduğu için kurulum durmaz; PDF yerine "Yazdır / PDF kaydet" sayfası açılır.
// PDF_CHROME_PATH verilirse o tarayıcı kullanılır (ör. sunucudaki Chromium).
module.exports = {
  chrome: { skipDownload: true },
  "chrome-headless-shell": { skipDownload: false },
  firefox: { skipDownload: true },
};
