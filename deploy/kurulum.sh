#!/usr/bin/env bash
# Piyasa Info — Oracle Cloud (Ubuntu 24.04, Ampere A1) ilk kurulum.
# Kullanım (sunucuda, ubuntu kullanıcısıyla):
#   curl -fsSLO https://raw.githubusercontent.com/<kullanici>/<repo>/main/deploy/kurulum.sh
#   sudo REPO=https://github.com/<kullanici>/<repo>.git bash kurulum.sh
# Özel repo için REPO=git@github.com:<kullanici>/<repo>.git verin ve aşağıda üretilen dağıtım anahtarını GitHub'a ekleyin.
set -euo pipefail

REPO="${REPO:?REPO değişkenini verin (git adresi)}"
BRANCH="${BRANCH:-main}"
APP=/srv/piyasainfo
USER_NAME=piyasainfo
NODE_MAJOR=22

[ "$(id -u)" -eq 0 ] || { echo "sudo ile çalıştırın"; exit 1; }

echo "==> Sistem paketleri"
apt-get update -y
DEBIAN_FRONTEND=noninteractive apt-get upgrade -y
DEBIAN_FRONTEND=noninteractive apt-get install -y curl git ca-certificates gnupg debian-keyring debian-archive-keyring apt-transport-https netfilter-persistent iptables-persistent unattended-upgrades rclone

echo "==> Saat dilimi"
timedatectl set-timezone Europe/Istanbul

echo "==> Node.js $NODE_MAJOR"
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt "$NODE_MAJOR" ]; then
  curl -fsSL "https://deb.nodesource.com/setup_${NODE_MAJOR}.x" | bash -
  apt-get install -y nodejs
fi

echo "==> Caddy"
if ! command -v caddy >/dev/null; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' > /etc/apt/sources.list.d/caddy-stable.list
  apt-get update -y && apt-get install -y caddy
fi
mkdir -p /var/log/caddy && chown caddy:caddy /var/log/caddy

echo "==> Güvenlik duvarı (Oracle Ubuntu imajı 80/443'ü varsayılan olarak kapatır)"
for p in 80 443; do
  iptables -C INPUT -p tcp --dport "$p" -m state --state NEW -j ACCEPT 2>/dev/null || iptables -I INPUT 6 -p tcp --dport "$p" -m state --state NEW -j ACCEPT
done
netfilter-persistent save

echo "==> Uygulama kullanıcısı ve dizinler"
id "$USER_NAME" >/dev/null 2>&1 || useradd --system --create-home --home-dir /home/$USER_NAME --shell /bin/bash "$USER_NAME"
mkdir -p $APP/releases $APP/shared/.data $APP/shared/uploads $APP/shared/backups $APP/repo
chown -R $USER_NAME:$USER_NAME $APP

if [[ "$REPO" == git@* ]] && [ ! -f /home/$USER_NAME/.ssh/id_ed25519 ]; then
  sudo -u $USER_NAME mkdir -p /home/$USER_NAME/.ssh
  sudo -u $USER_NAME ssh-keygen -t ed25519 -N "" -f /home/$USER_NAME/.ssh/id_ed25519 -C "piyasainfo-sunucu"
  sudo -u $USER_NAME sh -c 'ssh-keyscan github.com >> ~/.ssh/known_hosts'
  echo
  echo "Bu dağıtım anahtarını GitHub > repo > Settings > Deploy keys bölümüne (yalnızca okuma) ekleyin:"
  cat /home/$USER_NAME/.ssh/id_ed25519.pub
  read -r -p "Ekledikten sonra Enter'a basın..."
fi

echo "==> Ortam dosyası"
if [ ! -f $APP/shared/.env ]; then
  cat > $APP/shared/.env <<ENV
NEXT_PUBLIC_SITE_URL=https://piyasainfo.com
MARKET_DATA_MODE=live
COLLECTOR_TOKEN=$(openssl rand -hex 32)
MARKET_SNAPSHOT_PATH=$APP/shared/.data/market.json
COINGECKO_API_KEY=
NEWSLETTER_WEBHOOK_URL=
NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-5756955231887323
CONTACT_WEBHOOK_URL=
ENV
  chown $USER_NAME:$USER_NAME $APP/shared/.env && chmod 600 $APP/shared/.env
  echo "   $APP/shared/.env oluşturuldu; gerekirse düzenleyin."
fi

echo "==> systemd birimleri ve yetkiler"
echo "$USER_NAME ALL=(root) NOPASSWD: /usr/bin/systemctl restart piyasainfo, /usr/bin/systemctl reload caddy" > /etc/sudoers.d/piyasainfo
chmod 440 /etc/sudoers.d/piyasainfo

echo "==> İlk sürüm"
if [ ! -d $APP/repo/.git ]; then
  sudo -u $USER_NAME git clone --branch "$BRANCH" "$REPO" $APP/repo
fi
cp $APP/repo/deploy/systemd/*.service $APP/repo/deploy/systemd/*.timer /etc/systemd/system/
systemctl daemon-reload
sudo -u $USER_NAME BRANCH="$BRANCH" bash $APP/repo/deploy/guncelle.sh --ilk

systemctl enable --now piyasainfo
systemctl enable --now piyasainfo-toplayici.timer
systemctl enable --now piyasainfo-yedek.timer

echo "==> Caddy yapılandırması"
cp $APP/repo/deploy/Caddyfile /etc/caddy/Caddyfile
if [ -f /etc/caddy/origin.pem ] && [ -f /etc/caddy/origin.key ]; then
  systemctl reload caddy
  echo "   Caddy yeniden yüklendi."
else
  echo "   UYARI: /etc/caddy/origin.pem ve origin.key yok. Cloudflare Origin sertifikasını ekleyip 'sudo systemctl reload caddy' çalıştırın."
fi

echo "==> Otomatik güvenlik güncellemeleri"
dpkg-reconfigure -f noninteractive unattended-upgrades

echo
echo "Kurulum bitti. Kontrol:"
echo "  systemctl status piyasainfo --no-pager"
echo "  curl -I http://127.0.0.1:3000"
echo "  journalctl -u piyasainfo-toplayici -n 5 --no-pager"
