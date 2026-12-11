#!/usr/bin/env bash
# Gece yedeği (cPanel → Cron Jobs). Örnek, her gece 03:15:
#   15 3 * * * cd $HOME/sonka-uygulama && bash scripts/yedek.sh >> $HOME/sonka-yedek/yedek.log 2>&1
# .env'den okunur: DATABASE_URL, isteğe bağlı BACKUP_DIR (varsayılan ~/sonka-yedek), BACKUP_KEEP_DAYS (varsayılan 14),
# BACKUP_PASSWORD (doluysa yedekler openssl ile şifrelenir), UPLOAD_DIR (fotoğraflar; varsayılan cPanel paketinde ./dosyalar, yoksa ./uploads), PG_DUMP_PATH.
# Geri yükleme: pg_restore --clean --no-owner -d <veritabanı> sonka-....dump   (şifreliyse önce: openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in X.enc -out X)
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
getenv() { { grep -E "^$1=" .env 2>/dev/null || true; } | tail -1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//'; }
DB_URL="${DATABASE_URL:-$(getenv DATABASE_URL)}"
DIR="${BACKUP_DIR:-$(getenv BACKUP_DIR)}"; DIR="${DIR:-$HOME/sonka-yedek}"
KEEP="${BACKUP_KEEP_DAYS:-$(getenv BACKUP_KEEP_DAYS)}"; KEEP="${KEEP:-14}"
PASS="${BACKUP_PASSWORD:-$(getenv BACKUP_PASSWORD)}"
UPL="${UPLOAD_DIR:-$(getenv UPLOAD_DIR)}"; if [ -z "$UPL" ]; then if [ -d ./dosyalar ]; then UPL=./dosyalar; else UPL=./uploads; fi; fi
PGD="${PG_DUMP_PATH:-$(getenv PG_DUMP_PATH)}"; PGD="${PGD:-pg_dump}"
[ -n "$DB_URL" ] || { echo "DATABASE_URL yok"; exit 1; }
mkdir -p "$DIR"
STAMP="$(date +%Y%m%d-%H%M)"

# Bağlantı bilgisi komut satırına değil ortam değişkenlerine (paylaşımlı sunucuda başkası göremesin)
eval "$(node -e '
const u = new URL(process.argv[1]); const q = (s) => "\x27" + String(s).replace(/\x27/g, "\x27\\\x27\x27") + "\x27";
console.log(`export PGHOST=${q(u.hostname || "localhost")} PGPORT=${q(u.port || "5432")} PGUSER=${q(decodeURIComponent(u.username))} PGPASSWORD=${q(decodeURIComponent(u.password))} PGDATABASE=${q(decodeURIComponent(u.pathname.slice(1)))} PGSCHEMA=${q(u.searchParams.get("schema") || "")}`);
' "$DB_URL")"
SCHEMA_ARG=(); [ -n "$PGSCHEMA" ] && [ "$PGSCHEMA" != "public" ] && SCHEMA_ARG=(--schema="$PGSCHEMA")

out="$DIR/sonka-db-$STAMP.dump"
"$PGD" --format=custom --no-owner --no-acl "${SCHEMA_ARG[@]}" -f "$out.tmp"
mv "$out.tmp" "$out"
if [ -d "$UPL" ]; then tar -czf "$DIR/sonka-dosyalar-$STAMP.tar.gz" -C "$(dirname "$UPL")" "$(basename "$UPL")"; fi
if [ -n "$PASS" ]; then
  for f in "$DIR"/sonka-*-"$STAMP".*; do
    case "$f" in *.enc) continue;; esac
    BACKUP_PASSWORD="$PASS" openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt -pass env:BACKUP_PASSWORD -in "$f" -out "$f.enc" && rm -f "$f"
  done
fi
# Eski yedekleri sil (KEEP günden eski)
find "$DIR" -maxdepth 1 -type f -name 'sonka-*' -mtime +"$KEEP" -delete
echo "$(date '+%F %T') yedek tamam: $(ls -1 "$DIR" | grep -c "$STAMP") dosya, $(du -sh "$DIR" | cut -f1) toplam"
