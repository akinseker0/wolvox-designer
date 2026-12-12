#!/usr/bin/env bash
# Zamanlanmış görevler (santral arama kayıtları, dolar kuru 10:00/16:00, otomatik SMS'ler).
# cPanel → Cron Jobs, 5 dakikada bir:
#   */5 * * * * cd $HOME/sonka-uygulama && bash scripts/zamanlayici.sh >> $HOME/sonka-zamanlayici.log 2>&1
# .env'den okunur: APP_URL (sitenin adresi, https://...), ZAMANLAYICI_ANAHTARI (en az 16 karakter, rastgele).
set -euo pipefail
cd "$(dirname "$0")/.."
getenv() { { grep -E "^$1=" .env 2>/dev/null || true; } | tail -1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//'; }
URL="${APP_URL:-$(getenv APP_URL)}"
KEY="${ZAMANLAYICI_ANAHTARI:-$(getenv ZAMANLAYICI_ANAHTARI)}"
[ -n "$URL" ] || { echo "$(date '+%F %T') APP_URL yok"; exit 1; }
[ ${#KEY} -ge 16 ] || { echo "$(date '+%F %T') ZAMANLAYICI_ANAHTARI yok ya da kısa"; exit 1; }
curl -fsS -m 120 -X POST -H "x-zamanlayici-anahtari: $KEY" "${URL%/}/api/zamanlayici" || echo "$(date '+%F %T') istek başarısız"
echo
