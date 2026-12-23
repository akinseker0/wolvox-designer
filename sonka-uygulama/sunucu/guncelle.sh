#!/usr/bin/env bash
# Sonka'yı GitHub'daki son sürüme günceller (sunucu/kur.sh ile kurulmuş sunucuda, root olarak):
#   bash /opt/sonka/kaynak/sonka-uygulama/sunucu/guncelle.sh
# Önce veritabanının bir kopyasını alır, sonra kodu indirir, derler, veritabanı adımlarını uygular ve Sonka'yı yeniden başlatır.
# Derleme birkaç dakika sürer ve bu sırada Sonka kapalıdır; mesai dışında çalıştırın.
set -euo pipefail
DAL="${SONKA_DAL:-main}"; DB_AD="${SONKA_DB:-sonka}"
KUL=sonka; EV=/opt/sonka; VERI=/var/lib/sonka
KAYNAK="$EV/kaynak"; APP="$KAYNAK/sonka-uygulama"
[ "$(id -u)" -eq 0 ] || { echo "root olarak çalıştırın"; exit 1; }
[ -d "$KAYNAK/.git" ] || { echo "Kurulum bulunamadı ($KAYNAK). Önce sunucu/kur.sh"; exit 1; }
# Kurulumu yapan oturumda vekil sunucu ayarı varsa (kurumsal ağ) paket indirmeleri için aynen geçir
olarak() { local e=(HOME="$EV"); for v in HTTPS_PROXY https_proxy HTTP_PROXY http_proxy NO_PROXY no_proxy NODE_EXTRA_CA_CERTS; do [ -n "${!v:-}" ] && e+=("$v=${!v}"); done; sudo -u "$KUL" -H env "${e[@]}" "$@"; }

STAMP="$(date +%Y%m%d-%H%M)"
KOPYA="$VERI/db-yedek/guncelleme-$STAMP.sql.gz"
echo "==> Veritabanı kopyası: $KOPYA"
install -d -m 700 "$VERI/db-yedek"
mysqldump --single-transaction --routines --triggers --default-character-set=utf8mb4 --databases "$DB_AD" | gzip > "$KOPYA"
[ -s "$KOPYA" ] || { echo "Veritabanı kopyası alınamadı; güncelleme yapılmadı"; exit 1; }
ONCEKI="$(olarak git -C "$KAYNAK" rev-parse --short HEAD)"

echo "==> Kod ($DAL)"
olarak git -C "$KAYNAK" fetch -q --depth 1 origin "$DAL"
olarak git -C "$KAYNAK" reset -q --hard FETCH_HEAD
YENI="$(olarak git -C "$KAYNAK" rev-parse --short HEAD)"
echo "$ONCEKI → $YENI"

echo "==> Derleme"
systemctl stop sonka
olarak bash -c "cd '$APP' && npm ci --no-audit --no-fund --loglevel=error && NODE_OPTIONS=--max-old-space-size=2048 npm run build"

echo "==> Veritabanı adımları"
olarak bash -c "cd '$APP' && node cpanel/kurulum.cjs"

systemctl start sonka
for i in $(seq 1 30); do curl -fsS -o /dev/null http://127.0.0.1:3000/login && break; sleep 2; done
if curl -fsS -o /dev/null http://127.0.0.1:3000/login; then echo "Güncelleme bitti: $YENI"
else echo "Uyarı: Sonka yanıt vermiyor. Günlük: /var/log/sonka/sonka.log. Geri dönmek için: SONKA_DAL=$ONCEKI bash $0 (veritabanı kopyası: $KOPYA; geri yüklemek için: gunzip -c $KOPYA | mysql)"; exit 1; fi
