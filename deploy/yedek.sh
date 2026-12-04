#!/usr/bin/env bash
# Günlük yedek: ortam dosyası, yüklenen görseller, anlık veri. (İçerik zaten git'te.)
# Oracle Object Storage'a göndermek için rclone'da "oci" adlı bir uzak tanımlayın (KURULUM.md, Yedekleme).
set -euo pipefail
APP=/srv/piyasainfo
DIR=$APP/shared/backups
STAMP=$(date +%Y%m%d)
FILE="$DIR/piyasainfo-$STAMP.tar.gz"

tar -czf "$FILE" -C $APP/shared .env uploads .data 2>/dev/null || tar -czf "$FILE" -C $APP/shared .env uploads
chmod 600 "$FILE"
find "$DIR" -name 'piyasainfo-*.tar.gz' -mtime +14 -delete

if command -v rclone >/dev/null && rclone listremotes 2>/dev/null | grep -q '^oci:'; then
  rclone copy "$FILE" "oci:${YEDEK_BUCKET:-piyasainfo-yedek}/" --quiet
  rclone delete "oci:${YEDEK_BUCKET:-piyasainfo-yedek}/" --min-age 60d --quiet || true
  echo "Yedek gönderildi: $FILE"
else
  echo "Yedek yerelde: $FILE (rclone 'oci' uzak sunucusu tanımlı değil)"
fi
