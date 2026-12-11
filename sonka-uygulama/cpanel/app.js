// cPanel → Setup Node.js App → "Application startup file": app.js
// Uygulama "uygulama" klasöründe (Next.js standalone). Kökte node_modules klasörü yok; CloudLinux bunu ister.
require("./uygulama/ortam.cjs")(__dirname);
require("./uygulama/server.js");
