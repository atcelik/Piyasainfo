#!/usr/bin/env bash
# Yeni sürümü yayına alır (piyasainfo kullanıcısıyla çalışır). GitHub Actions da bunu çağırır.
# Her sürüm ayrı klasörde derlenir; derleme bitince "current" bağlantısı değiştirilir ve servis yeniden başlatılır.
# Derleme başarısız olursa çalışan sürüme dokunulmaz.
#   bash /srv/piyasainfo/repo/deploy/guncelle.sh            # main dalının son hali
#   bash /srv/piyasainfo/repo/deploy/guncelle.sh <commit>   # belirli bir commit
#   bash /srv/piyasainfo/repo/deploy/guncelle.sh --geri     # bir önceki sürüme dön
set -euo pipefail

APP=/srv/piyasainfo
BRANCH="${BRANCH:-main}"
KEEP=3
cd $APP

if [ "${1:-}" = "--geri" ]; then
  prev=$(ls -1dt releases/*/ | sed -n '2p')
  [ -n "$prev" ] || { echo "Önceki sürüm yok"; exit 1; }
  ln -sfn "$APP/${prev%/}" current.tmp && mv -Tf current.tmp current
  sudo /usr/bin/systemctl restart piyasainfo
  echo "Geri dönüldü: $prev"
  exit 0
fi

git -C repo fetch --quiet origin "$BRANCH"
REF="${1:-origin/$BRANCH}"
[ "$REF" = "--ilk" ] && REF="origin/$BRANCH"
SHA=$(git -C repo rev-parse --short "$REF")
REL="$APP/releases/$(date +%Y%m%d-%H%M%S)-$SHA"

echo "==> Sürüm $SHA → $REL"
mkdir -p "$REL"
git -C repo archive "$SHA" | tar -x -C "$REL"
echo "$SHA" > "$REL/REVISION"

ln -sfn $APP/shared/.env "$REL/.env.production.local"
ln -sfn $APP/shared/.data "$REL/.data"
mkdir -p "$REL/public" && ln -sfn $APP/shared/uploads "$REL/public/uploads"

cd "$REL"
echo "==> Bağımlılıklar"
npm ci --no-audit --no-fund
echo "==> Testler ve derleme"
npm test --silent
set -a; . $APP/shared/.env; set +a
NODE_ENV=production npm run build
npm prune --omit=dev --no-audit --no-fund

cd $APP
ln -sfn "$REL" current.tmp && mv -Tf current.tmp current
if [ "${1:-}" != "--ilk" ]; then
  sudo /usr/bin/systemctl restart piyasainfo
fi

# Sağlık kontrolü
for i in $(seq 1 20); do
  if curl -fsS -o /dev/null http://127.0.0.1:3000/; then echo "==> Yayında: $SHA"; break; fi
  sleep 1
  [ "$i" -eq 20 ] && [ "${1:-}" != "--ilk" ] && { echo "Sağlık kontrolü başarısız, geri dönülüyor"; bash "$0" --geri; exit 1; }
done

# Eski sürümleri temizle
ls -1dt releases/*/ | tail -n +$((KEEP + 1)) | xargs -r rm -rf
