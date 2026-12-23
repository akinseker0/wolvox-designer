#!/usr/bin/env bash
# Sonka'yı temiz bir Ubuntu sunucusuna (22.04 ya da 24.04) tek komutla kurar: Sonka + PostgreSQL aynı makinede,
# alan adı + ücretsiz SSL (Let's Encrypt), günlük otomatik yedek, tasarımlı PDF, güvenlik duvarı. Demo verisi yok.
#
# Sunucuya root olarak bağlanıp (ssh root@SUNUCU_IP):
#   curl -fsSL https://raw.githubusercontent.com/akinseker0/wolvox-designer/main/sonka-uygulama/sunucu/kur.sh -o kur.sh
#   bash kur.sh --alan-adi sonka.firmaniz.com --eposta siz@firmaniz.com
# İsteğe bağlı: --pgadmin-ip 1.2.3.4  → PostgreSQL yalnız bu IP'ye açılır (yoksa internete kapalı, pgAdmin SSH tüneliyle bağlanır).
# pgAdmin kullanıcısını (sonka_ozel) ve sorgu ekranının yalnız okuma kullanıcısını uygulama kendisi açar; şifre
# Ayarlar → Veritabanı ve yedek → Doğrudan bağlantı kutusunda görünür.
#
# Tekrar çalıştırmak güvenlidir: var olan şifreler, veriler ve ayarlar korunur; eksik kalan adım (ör. SSL) tamamlanır.
# Kurulum sonunda giriş bilgileri /root/sonka-bilgiler.txt dosyasına yazılır (yalnız root okur).
# SSL için Let's Encrypt'in kullanım koşulları bu betikle kabul edilir (https://letsencrypt.org/repository/).
set -euo pipefail

ALAN=""; EPOSTA=""; PG_IP=""
REPO="${SONKA_REPO:-https://github.com/akinseker0/wolvox-designer.git}"
DAL="${SONKA_DAL:-main}"
DENEME="${SONKA_DENEME:-}"           # "1": systemd, SSL, güvenlik duvarı atlanır (yalnız betiği denemek için)
DB_AD="${SONKA_DB:-sonka}"; DB_KUL="${SONKA_DB_USER:-sonka}"; RO_KUL="${SONKA_RO_USER:-sonka_okuma}"; OZEL_KUL=sonka_ozel
KUL=sonka; EV=/opt/sonka; VERI=/var/lib/sonka; LOG=/var/log/sonka; PORT=3000
KAYNAK="$EV/kaynak"; APP="$KAYNAK/sonka-uygulama"; ENVF="$APP/.env"; SIR=/etc/sonka/sirlar; BILGI=/root/sonka-bilgiler.txt

adim() { echo; echo "==> $*"; }
hata() { echo "HATA: $*" >&2; exit 1; }
while [ $# -gt 0 ]; do
  case "$1" in
    --alan-adi) ALAN="${2:-}"; shift 2 ;;
    --eposta) EPOSTA="${2:-}"; shift 2 ;;
    --pgadmin-ip) PG_IP="${2:-}"; shift 2 ;;
    -h|--help) sed -n 2,13p "$0"; exit 0 ;;
    *) hata "Bilinmeyen seçenek: $1 (yardım: bash kur.sh --help)" ;;
  esac
done

[ "$(id -u)" -eq 0 ] || hata "root olarak çalıştırın (sudo bash kur.sh ...)"
. /etc/os-release
[ "${ID:-}" = ubuntu ] || hata "Bu betik Ubuntu içindir (bulunan: ${PRETTY_NAME:-?})"
case "${VERSION_ID:-}" in 22.04|24.04) ;; *) echo "Uyarı: Ubuntu ${VERSION_ID:-?} denenmedi; 22.04 ya da 24.04 önerilir." ;; esac
[ -n "$ALAN" ] || read -rp "Alan adı (ör. sonka.firmaniz.com): " ALAN
[ -n "$EPOSTA" ] || read -rp "E-posta (ilk yönetici girişi ve SSL uyarıları için): " EPOSTA
ALAN="$(echo "$ALAN" | tr 'A-Z' 'a-z' | sed -e 's#^https\?://##' -e 's#/.*$##')"
[[ "$ALAN" =~ ^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$ ]] || hata "Alan adı geçersiz: $ALAN"
EPOSTA="$(echo "$EPOSTA" | tr 'A-Z' 'a-z')"
[[ "$EPOSTA" =~ ^[^@[:space:]]+@[^@[:space:]]+\.[a-z]{2,}$ ]] || hata "E-posta geçersiz: $EPOSTA"
if [ -n "$PG_IP" ]; then [[ "$PG_IP" =~ ^([0-9]{1,3}\.){3}[0-9]{1,3}$ ]] || hata "--pgadmin-ip geçersiz: $PG_IP"; fi
rastgele() { openssl rand -base64 64 | tr -dc 'A-Za-z0-9' | head -c "$1"; }
# Kurulumu yapan oturumda vekil sunucu ayarı varsa (kurumsal ağ) paket indirmeleri için aynen geçir
olarak() { local e=(HOME="$EV"); for v in HTTPS_PROXY https_proxy HTTP_PROXY http_proxy NO_PROXY no_proxy NODE_EXTRA_CA_CERTS; do [ -n "${!v:-}" ] && e+=("$v=${!v}"); done; sudo -u "$KUL" -H env "${e[@]}" "$@"; }

adim "Sistem paketleri (birkaç dakika sürebilir)"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
[ -z "$DENEME" ] && apt-get -yq -o Dpkg::Options::=--force-confold upgrade
# PostgreSQL 16: Ubuntu 22.04'ün kendi paketi 14'tür; orada uygulamanın CREATEROLE izni sunucuda komut çalıştırmaya
# kadar gidebilir. 24.04'ün paketi zaten 16. Eskilerde PostgreSQL'in resmi deposu (postgresql-common'daki betik) eklenir.
if [ "${VERSION_ID%%.*}" -lt 24 ] 2>/dev/null; then
  apt-get install -yq postgresql-common
  /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh -y
fi
apt-get install -yq ca-certificates curl gnupg git openssl sudo ufw fail2ban nginx postgresql-16 \
  certbot python3-certbot-nginx unattended-upgrades logrotate \
  fonts-dejavu-core fonts-liberation fonts-noto-core libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 \
  libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libpango-1.0-0 libcairo2
apt-get install -yq libasound2t64 2>/dev/null || apt-get install -yq libasound2
cat > /etc/apt/apt.conf.d/20auto-upgrades <<'EOF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
EOF

adim "Node.js 22"
NODE_OK=0
if command -v node >/dev/null; then node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||(a===22&&b>=12)?0:1)' && NODE_OK=1; fi
if [ "$NODE_OK" = 0 ]; then
  install -d -m 0755 /etc/apt/keyrings
  curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | gpg --dearmor --yes -o /etc/apt/keyrings/nodesource.gpg
  echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_22.x nodistro main" > /etc/apt/sources.list.d/nodesource.list
  apt-get update -q && apt-get install -yq nodejs
fi
node -v

adim "Takas alanı (derleme için bellek yedeği)"
RAM_MB=$(awk '/MemTotal/ {print int($2/1024)}' /proc/meminfo)
if [ "$RAM_MB" -lt 6000 ] && [ -z "$(swapon --show --noheadings 2>/dev/null)" ] && [ -z "$DENEME" ]; then
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile
  grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
  echo "2 GB takas alanı açıldı"
else echo "gerek yok"; fi

adim "Kullanıcı ve klasörler"
id "$KUL" >/dev/null 2>&1 || useradd --system --home-dir "$EV" --create-home --shell /bin/bash "$KUL"
install -d -o "$KUL" -g "$KUL" -m 750 "$EV" "$VERI/dosyalar" "$VERI/yedek" "$LOG"
install -d -o "$KUL" -g "$KUL" -m 711 "$VERI"   # postgres da pg-yedek klasörüne yazabilsin
install -d -o postgres -g postgres -m 750 "$VERI/pg-yedek"
install -d -m 700 /etc/sonka

adim "Şifreler"
touch "$SIR"; chmod 600 "$SIR"
sir() { local v; v="$(grep -E "^$1=" "$SIR" | tail -1 | cut -d= -f2- || true)"; if [ -z "$v" ]; then v="$2"; echo "$1=$v" >> "$SIR"; fi; echo "$v"; }
DB_SIFRE="$(sir DB_SIFRE "$(rastgele 32)")"
RO_SIFRE="$(sir RO_SIFRE "$(rastgele 24)")"
YON_SIFRE="$(sir YONETICI_SIFRE "$(rastgele 14)")"

adim "PostgreSQL"
if [ -n "$DENEME" ] && ! pg_lsclusters -h | grep -q online; then pg_ctlcluster "$(pg_lsclusters -h | awk 'NR==1{print $1}')" main start; fi
[ -z "$DENEME" ] && systemctl enable --now postgresql >/dev/null
psqlp() { sudo -u postgres psql -v ON_ERROR_STOP=1 -qtA "$@"; }
PG_SURUM="$(psqlp -c 'SHOW server_version_num' || echo 0)"
[ "${PG_SURUM:-0}" -ge 160000 ] || hata "5432 portundaki PostgreSQL 16 ya da üstü olmalı (bulunan: $PG_SURUM). Eski sürümün kümesini durdurup (pg_lsclusters) betiği yeniden çalıştırın."
# CREATEROLE: uygulama pgAdmin kullanıcısını (sonka_ozel) ve sorgu ekranının yalnız okuma kullanıcısını kendisi açar.
# PostgreSQL 16'da bu izin yalnız uygulamanın açtığı rolleri yönetmeye yeter; süper kullanıcı değildir.
if [ "$(psqlp -c "SELECT 1 FROM pg_roles WHERE rolname='$DB_KUL'")" != 1 ]; then psqlp -c "CREATE ROLE \"$DB_KUL\" LOGIN CREATEROLE PASSWORD '$DB_SIFRE'"; else psqlp -c "ALTER ROLE \"$DB_KUL\" LOGIN CREATEROLE PASSWORD '$DB_SIFRE'"; fi
if [ "$(psqlp -c "SELECT 1 FROM pg_database WHERE datname='$DB_AD'")" != 1 ]; then
  psqlp -c "CREATE DATABASE \"$DB_AD\" OWNER \"$DB_KUL\" ENCODING 'UTF8' TEMPLATE template0 LC_COLLATE 'C.UTF-8' LC_CTYPE 'C.UTF-8'"
fi
PG_CONF_DIR="$(dirname "$(sudo -u postgres psql -qtAc 'SHOW config_file')")"
PG_HBA="$(sudo -u postgres psql -qtAc 'SHOW hba_file')"
install -d "$PG_CONF_DIR/conf.d"
if [ -n "$PG_IP" ]; then
  printf "listen_addresses = '*'\nssl = on\npassword_encryption = scram-sha-256\n" > "$PG_CONF_DIR/conf.d/sonka.conf"
  sed -i '/# sonka-pgadmin$/d' "$PG_HBA"
  echo "hostssl $DB_AD $OZEL_KUL $PG_IP/32 scram-sha-256 # sonka-pgadmin" >> "$PG_HBA"
else
  printf "listen_addresses = 'localhost'\npassword_encryption = scram-sha-256\n" > "$PG_CONF_DIR/conf.d/sonka.conf"
  sed -i '/# sonka-pgadmin$/d' "$PG_HBA"
fi
if [ -z "$DENEME" ]; then systemctl restart postgresql; else pg_ctlcluster "$(pg_lsclusters -h | awk 'NR==1{print $1}')" main reload; fi

adim "Sonka kodu ($DAL)"
if [ -d "$KAYNAK/.git" ]; then
  olarak git -C "$KAYNAK" fetch -q --depth 1 origin "$DAL"
  olarak git -C "$KAYNAK" reset -q --hard FETCH_HEAD
else
  olarak git clone -q --depth 1 --filter=blob:none --sparse -b "$DAL" "$REPO" "$KAYNAK"
  olarak git -C "$KAYNAK" sparse-checkout set sonka-uygulama
fi
olarak git -C "$KAYNAK" log --oneline -1

adim "Ayar dosyası (.env)"
KOPYA=/etc/sonka/env.kopya
anahtar() { grep -E '^DATA_KEY=' "$1" 2>/dev/null | tail -1 | cut -d= -f2- | tr -d '"' || true; }
if [ ! -f "$ENVF" ] && [ -f "$KOPYA" ] && [ -n "$(anahtar "$KOPYA")" ]; then
  # Kod klasörü silinip yeniden indirildiyse eski ayarlar (DATA_KEY) kopyadan geri gelir; yeni anahtar üretilmez,
  # yoksa eski yedekler ve kayıtlı entegrasyon şifreleri açılamaz
  install -o "$KUL" -g "$KUL" -m 600 "$KOPYA" "$ENVF"
  echo "Ayar dosyası $KOPYA kopyasından geri yüklendi"
fi
if [ ! -f "$ENVF" ]; then
  cat > "$ENVF" <<EOF
# sunucu/kur.sh yazdı ($(date '+%F %T')). DATA_KEY'i kaybetmeyin: yedekler ve kayıtlı entegrasyon şifreleri onunla açılır.
DATABASE_URL="postgresql://$DB_KUL:$DB_SIFRE@localhost:5432/$DB_AD?schema=public"
AUTH_SECRET="$(rastgele 48)"
DATA_KEY="$(rastgele 48)"
APP_URL="https://$ALAN"
ZAMANLAYICI_ANAHTARI="$(rastgele 32)"
TRUSTED_PROXY_HOPS="1"
UPLOAD_DIR="$VERI/dosyalar"
BACKUP_DIR="$VERI/yedek"
READONLY_DATABASE_URL="postgresql://$RO_KUL:$RO_SIFRE@localhost:5432/$DB_AD?schema=public"
VERITABANI_OZEL_KULLANICI="$OZEL_KUL"
SEED_ADMIN_EMAIL="$EPOSTA"
SEED_ADMIN_PASSWORD="$YON_SIFRE"
EOF
  chown "$KUL:$KUL" "$ENVF"; chmod 600 "$ENVF"
else
  sed -i "s#^APP_URL=.*#APP_URL=\"https://$ALAN\"#" "$ENVF"
  grep -q '^SEED_ADMIN_PASSWORD=' "$ENVF" || echo "SEED_ADMIN_PASSWORD=\"$YON_SIFRE\"" >> "$ENVF"
  grep -q '^SEED_ADMIN_EMAIL=' "$ENVF" || echo "SEED_ADMIN_EMAIL=\"$EPOSTA\"" >> "$ENVF"
fi
sed -i '/^VERITABANI_DIS_ADRES=/d' "$ENVF"
[ -n "$PG_IP" ] && echo "VERITABANI_DIS_ADRES=\"$ALAN\"" >> "$ENVF"
grep -q '^VERITABANI_OZEL_KULLANICI=' "$ENVF" || echo "VERITABANI_OZEL_KULLANICI=\"$OZEL_KUL\"" >> "$ENVF"
# Ana .env'in bir kopyası (yalnız root): sunucu bozulursa DATA_KEY ile yedekler açılabilsin.
# Kopyadaki anahtar farklıysa eski kopya silinmez, tarihli adla saklanır (eski yedekler onunla açılır).
if [ -f "$KOPYA" ] && [ -n "$(anahtar "$KOPYA")" ] && [ "$(anahtar "$KOPYA")" != "$(anahtar "$ENVF")" ]; then
  ESKI="$KOPYA.eski-$(date +%Y%m%d%H%M%S)"; cp -p "$KOPYA" "$ESKI"
  echo "UYARI: .env'deki DATA_KEY kopyadakinden farklı. Eski kopya $ESKI olarak saklandı; eski yedekler o anahtarla açılır."
fi
( umask 077; grep -v '^SEED_ADMIN_PASSWORD=' "$ENVF" > "$KOPYA" ); chmod 600 "$KOPYA"

adim "Paketler ve derleme (5-10 dakika)"
[ -z "$DENEME" ] && systemctl stop sonka 2>/dev/null || true
olarak bash -c "cd '$APP' && npm ci --no-audit --no-fund --loglevel=error"
olarak bash -c "cd '$APP' && NODE_OPTIONS=--max-old-space-size=2048 npm run build"

adim "Veritabanı tabloları ve ilk yönetici"
olarak bash -c "cd '$APP' && node cpanel/kurulum.cjs"
sed -i '/^SEED_ADMIN_PASSWORD=/d' "$ENVF"   # ilk yönetici açıldı; şifre yalnız $BILGI'de kalır

adim "PDF tarayıcısı"
CHROME="$(find "$EV/.cache/puppeteer" -type f -name chrome-headless-shell -perm -u+x 2>/dev/null | sort | tail -1 || true)"
if [ -z "$CHROME" ]; then olarak bash -c "cd '$APP' && node scripts/tarayici-kur.mjs" || true; CHROME="$(find "$EV/.cache/puppeteer" -type f -name chrome-headless-shell -perm -u+x 2>/dev/null | sort | tail -1 || true)"; fi
sed -i '/^PDF_CHROME_PATH=/d;/^PDF_CHROME_NO_SANDBOX=/d' "$ENVF"
if [ -n "$CHROME" ]; then
  echo "PDF_CHROME_PATH=\"$CHROME\"" >> "$ENVF"
  # Ubuntu 24.04 tarayıcının korumalı alanını (user namespace) AppArmor izni olmadan engeller: yalnız bu dosyaya izin ver
  if [ -z "$DENEME" ] && [ "$(sysctl -n kernel.apparmor_restrict_unprivileged_userns 2>/dev/null || echo 0)" = 1 ] && [ -d /etc/apparmor.d ]; then
    cat > /etc/apparmor.d/sonka-chrome <<EOF
abi <abi/4.0>,
include <tunables/global>
profile sonka-chrome $CHROME flags=(unconfined) {
  userns,
  include if exists <local/sonka-chrome>
}
EOF
    apparmor_parser -r /etc/apparmor.d/sonka-chrome || true
  fi
  if olarak timeout 60 "$CHROME" --headless --disable-gpu --dump-dom 'data:text/html,<p>ok</p>' 2>/dev/null | grep -q '<p>ok</p>'; then echo "Tarayıcı çalışıyor: $CHROME"
  elif olarak timeout 60 "$CHROME" --headless --no-sandbox --disable-gpu --dump-dom 'data:text/html,<p>ok</p>' 2>/dev/null | grep -q '<p>ok</p>'; then
    echo 'PDF_CHROME_NO_SANDBOX="1"' >> "$ENVF"; echo "Uyarı: tarayıcı korumalı alansız çalışacak (yalnız kendi belgelerimizi çizer)."
  else echo "Uyarı: tarayıcı açılamadı; PDF yerine 'Yazdır / PDF kaydet' sayfası kullanılacak."; fi
else echo "Uyarı: tarayıcı indirilemedi; PDF yerine 'Yazdır / PDF kaydet' sayfası kullanılacak."; fi

adim "Sonka hizmeti"
cat > /etc/systemd/system/sonka.service <<EOF
[Unit]
Description=Sonka teknik servis
After=network.target postgresql.service
Requires=postgresql.service

[Service]
Type=simple
User=$KUL
Group=$KUL
WorkingDirectory=$APP
Environment=NODE_ENV=production
Environment=HOME=$EV
ExecStart=$(command -v node) $APP/node_modules/next/dist/bin/next start -p $PORT -H 127.0.0.1
Restart=always
RestartSec=5
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=full
ReadWritePaths=$EV $VERI $LOG
StandardOutput=append:$LOG/sonka.log
StandardError=append:$LOG/sonka.log

[Install]
WantedBy=multi-user.target
EOF
cat > /etc/logrotate.d/sonka <<EOF
$LOG/*.log {
  weekly
  rotate 8
  compress
  missingok
  notifempty
  copytruncate
}
EOF
if [ -z "$DENEME" ]; then systemctl daemon-reload; systemctl enable sonka >/dev/null; systemctl restart sonka; fi

adim "Günlük yedek"
# 1) Uygulamanın kendi gece yedeği (03:00, 14 gün, fotoğraflar dahil) ayar gerekmeden açık; $VERI/yedek'e yazar.
# 2) Ayrıca veritabanının ham kopyası (03:30, 14 gün): uygulama açılmasa da pg_restore ile geri dönülebilsin.
cat > /etc/cron.d/sonka <<EOF
# sunucu/kur.sh yazdı
30 3 * * * postgres pg_dump -Fc $DB_AD > $VERI/pg-yedek/sonka-\$(date +\%Y\%m\%d).dump 2>>$VERI/pg-yedek/hata.log; find $VERI/pg-yedek -name 'sonka-*.dump' -mtime +14 -delete
EOF
chmod 644 /etc/cron.d/sonka

adim "Web sunucusu (nginx)"
IPV6_DINLE=""; [ -s /proc/net/if_inet6 ] && IPV6_DINLE="  listen [::]:80;"
if grep -qs 'managed by Certbot' /etc/nginx/sites-available/sonka; then
  echo "SSL'li nginx ayarı korunuyor"
else
cat > /etc/nginx/sites-available/sonka <<EOF
map \$http_upgrade \$sonka_baglanti { default upgrade; '' close; }
server {
  listen 80;
$IPV6_DINLE
  server_name $ALAN;
  server_tokens off;
  client_max_body_size 1100m;   # yedek dosyası yükleme (en çok 1 GB)
  location / {
    proxy_pass http://127.0.0.1:$PORT;
    proxy_http_version 1.1;
    proxy_set_header Host \$host;
    proxy_set_header X-Real-IP \$remote_addr;
    proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto \$scheme;
    proxy_set_header X-Forwarded-Host \$host;
    proxy_set_header Upgrade \$http_upgrade;
    proxy_set_header Connection \$sonka_baglanti;
    proxy_read_timeout 300s;
    proxy_send_timeout 300s;
  }
}
EOF
fi
ln -sf /etc/nginx/sites-available/sonka /etc/nginx/sites-enabled/sonka
rm -f /etc/nginx/sites-enabled/default
nginx -t
[ -z "$DENEME" ] && systemctl reload nginx

adim "Güvenlik duvarı"
if [ -z "$DENEME" ]; then
  ufw allow OpenSSH >/dev/null; ufw allow 'Nginx Full' >/dev/null
  while n="$(ufw status numbered | awk -F'[][]' '/5432/ {gsub(/ /,"",$2); print $2; exit}')" && [ -n "$n" ]; do ufw --force delete "$n" >/dev/null; done
  if [ -n "$PG_IP" ]; then ufw allow from "$PG_IP" to any port 5432 proto tcp >/dev/null; fi
  ufw --force enable >/dev/null; ufw status | sed -n 1,12p
  systemctl enable --now fail2ban >/dev/null 2>&1 || true
fi

adim "SSL (Let's Encrypt)"
SSL=yok
if [ -n "$DENEME" ]; then echo "deneme: atlandı"
elif certbot --nginx -d "$ALAN" --non-interactive --agree-tos -m "$EPOSTA" --redirect --keep-until-expiring; then SSL=var
else echo "SSL alınamadı: alan adının DNS'i (A kaydı) bu sunucunun IP'sini göstermiyor olabilir. DNS yayıldıktan sonra betiği tekrar çalıştırın."; fi

adim "Uygulama yanıt veriyor mu"
if [ -z "$DENEME" ]; then
  for i in $(seq 1 30); do curl -fsS -o /dev/null "http://127.0.0.1:$PORT/login" && break; sleep 2; done
  curl -fsS -o /dev/null "http://127.0.0.1:$PORT/login" && echo "Sonka çalışıyor" || echo "Uyarı: Sonka yanıt vermiyor; günlük: $LOG/sonka.log"
fi

IP4="$(curl -4 -fsS -m 5 https://api.ipify.org 2>/dev/null || hostname -I | awk '{print $1}')"
{
  echo "Sonka kurulum bilgileri ($(date '+%F %T')) — bu dosyayı güvenli bir yere kopyalayın, sonra isterseniz silin."
  echo
  echo "Adres:            https://$ALAN   (SSL: $SSL)"
  echo "İlk yönetici:     $EPOSTA"
  echo "İlk şifre:        $YON_SIFRE   (ilk girişte Profil'den değiştirin)"
  echo
  echo "pgAdmin / DBeaver:"
  echo "  Kullanıcı ve şifre: Sonka → Ayarlar → Veritabanı ve yedek → Doğrudan bağlantı (kullanıcı $OZEL_KUL, veritabanı $DB_AD)"
  if [ -n "$PG_IP" ]; then
    echo "  Host:           $ALAN, port 5432, SSL mode: require — yalnız $PG_IP adresinden"
  else
    echo "  Host:           localhost, port 5432"
    echo "  SSH Tunnel sekmesi: Use SSH tunneling = açık, Tunnel host = $IP4, port 22, kullanıcı = root, şifreniz"
  fi
  echo
  echo "Veri ve yedekler:"
  echo "  Fotoğraf/belgeler:   $VERI/dosyalar"
  echo "  Uygulama yedekleri:  $VERI/yedek   (her gece 03:00, 14 gün)"
  echo "  Veritabanı kopyası:  $VERI/pg-yedek (her gece 03:30, 14 gün)"
  echo "  Ayarlar:             $ENVF  (kopyası /etc/sonka/env.kopya)"
  echo "  DATA_KEY:            $(grep '^DATA_KEY=' "$ENVF" | cut -d= -f2- | tr -d '"')"
  echo "  DATA_KEY olmadan yedekler açılmaz: bu satırı sunucu dışında da saklayın."
  echo
  echo "Güncelleme:  bash $APP/sunucu/guncelle.sh"
  echo "Günlük:      $LOG/sonka.log     Durum: systemctl status sonka"
} > "$BILGI"
chmod 600 "$BILGI"

echo
echo "================================================================"
echo " Kurulum bitti. Giriş bilgileri: $BILGI  (cat $BILGI)"
[ "$SSL" = var ] && echo " Adres: https://$ALAN" || echo " SSL henüz yok; DNS hazır olunca: bash kur.sh --alan-adi $ALAN --eposta $EPOSTA"
echo "================================================================"
