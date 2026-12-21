#!/usr/bin/env bash
# Yedeği hemen aldırır (uygulamanın kendi gece yedeğiyle aynı: aynı şifre, fotoğraflar, dış kopya, saklama süresi).
# Gece yedeği normalde zamanlayıcıyla kendiliğinden alınır (Ayarlar → Yedekleme → Gece yedeği); bu betik ayrıca bir cron
# satırı isteyenler ve elle denemek için. Örnek, her gece 03:15:
#   15 3 * * * cd $HOME/sonka-uygulama && bash scripts/yedek.sh >> $HOME/sonka-yedek/yedek.log 2>&1
# .env'den okunur: APP_URL, ZAMANLAYICI_ANAHTARI (zamanlayici.sh ile aynı).
set -euo pipefail
cd "$(dirname "$0")/.."
getenv() { { grep -E "^$1=" .env 2>/dev/null || true; } | tail -1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//'; }
URL="${APP_URL:-$(getenv APP_URL)}"
KEY="${ZAMANLAYICI_ANAHTARI:-$(getenv ZAMANLAYICI_ANAHTARI)}"
[ -n "$URL" ] || { echo "$(date '+%F %T') APP_URL yok"; exit 1; }
[ ${#KEY} -ge 16 ] || { echo "$(date '+%F %T') ZAMANLAYICI_ANAHTARI yok ya da kısa"; exit 1; }
echo "$(date '+%F %T') $(curl -sS -m 1800 -X POST -H "x-zamanlayici-anahtari: $KEY" "${URL%/}/api/zamanlayici?is=yedek" || echo 'istek başarısız')"
