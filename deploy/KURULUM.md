# Oracle Cloud kurulum rehberi

Bu rehber siteyi Oracle Cloud'un ücretsiz katmanındaki bir sunucuya, önüne Cloudflare koyarak kurar. Toplam süre yaklaşık bir saattir.

```
Ziyaretçi → Cloudflare (önbellek, DDoS koruması, SSL) → Caddy (sunucu, 443) → Next.js (127.0.0.1:3000)
                                                         ↑
                              Zamanlayıcı her dakika /api/toplayici → .data/market.json
```

## 1. Sunucuyu oluşturun

1. Oracle Cloud konsolunda **Compute → Instances → Create instance**.
2. **Image:** Canonical Ubuntu 24.04. **Shape:** Ampere `VM.Standard.A1.Flex`, **2 OCPU, 12 GB bellek**. Bu boyut Always Free sınırları içinde kalır.
3. **Boot volume:** 50 GB yeterli (ücretsiz sınır toplam 200 GB).
4. SSH anahtarınızı ekleyin ve oluşturun. Sunucunun **genel IP adresini** not edin.
5. **Networking → Virtual Cloud Network → Security List → Ingress Rules** bölümüne iki kural ekleyin: kaynak `0.0.0.0/0`, TCP, hedef port `80` ve `443`.

> Ampere sunucusu oluşturulurken "Out of capacity" hatası alırsanız başka bir Availability Domain seçin ya da birkaç saat sonra yeniden deneyin.

## 2. Cloudflare

1. piyasainfo.com alan adını Cloudflare'e ekleyin; alan adı sağlayıcınızda ad sunucularını Cloudflare'in verdikleriyle değiştirin.
2. **DNS:** `A  piyasainfo.com  → sunucu IP` ve `A  www → sunucu IP`, ikisi de **Proxied** (turuncu bulut).
3. **SSL/TLS → Overview:** **Full (strict)**.
4. **SSL/TLS → Origin Server → Create Certificate:** varsayılanlarla (15 yıl) oluşturun. Çıkan iki metni saklayın: sertifika ve özel anahtar.
5. **SSL/TLS → Edge Certificates:** "Always Use HTTPS" açık.

## 3. Kurulum betiği

Önce kod GitHub'da olmalı. Sunucuya bağlanın:

```bash
ssh ubuntu@SUNUCU_IP
```

Origin sertifikasını yerleştirin:

```bash
sudo mkdir -p /etc/caddy
sudo nano /etc/caddy/origin.pem   # Cloudflare'in verdiği sertifikayı yapıştırın
sudo nano /etc/caddy/origin.key   # özel anahtarı yapıştırın
sudo chmod 640 /etc/caddy/origin.key
```

Kurulumu çalıştırın (repo adresini kendi reponuzla değiştirin):

```bash
curl -fsSLO https://raw.githubusercontent.com/KULLANICI/REPO/main/deploy/kurulum.sh
sudo REPO=git@github.com:KULLANICI/REPO.git bash kurulum.sh
```

Repo özelse betik bir dağıtım anahtarı üretir ve ekrana yazar. Bunu GitHub'da **repo → Settings → Deploy keys → Add deploy key** bölümüne (yazma izni vermeden) ekleyip Enter'a basın.

Betik Node.js 22, Caddy, güvenlik duvarı kuralları, uygulama kullanıcısı, ortam dosyası, systemd servisleri, veri toplayıcı ve günlük yedek zamanlayıcısını kurar ve ilk sürümü derler.

Kontrol:

```bash
systemctl status piyasainfo --no-pager
journalctl -u piyasainfo-toplayici -n 5 --no-pager   # her dakika "ok":true görmelisiniz
curl -I https://piyasainfo.com
```

## 4. Otomatik yayına alma (GitHub Actions)

Her `main` güncellemesinde kontroller (tip, test, derleme) geçerse sunucu kendini günceller.

1. Kendi bilgisayarınızda yalnızca bu iş için bir anahtar oluşturun:
   ```bash
   ssh-keygen -t ed25519 -N "" -f piyasainfo-deploy -C github-actions
   ```
2. Açık anahtarı sunucuya ekleyin:
   ```bash
   sudo -u piyasainfo mkdir -p /home/piyasainfo/.ssh
   echo "ANAHTARIN_ICERIGI (piyasainfo-deploy.pub)" | sudo -u piyasainfo tee -a /home/piyasainfo/.ssh/authorized_keys
   sudo chmod 600 /home/piyasainfo/.ssh/authorized_keys
   ```
3. GitHub'da **repo → Settings → Secrets and variables → Actions**:
   - `SUNUCU_IP`: sunucunun genel IP adresi
   - `SUNUCU_SSH_ANAHTARI`: `piyasainfo-deploy` dosyasının (özel anahtar) tamamı

Elle yayına almak veya geri dönmek için:

```bash
sudo -u piyasainfo bash /srv/piyasainfo/repo/deploy/guncelle.sh          # son hali yayına al
sudo -u piyasainfo bash /srv/piyasainfo/repo/deploy/guncelle.sh --geri   # bir önceki sürüme dön
```

Her sürüm `/srv/piyasainfo/releases` altında ayrı derlenir; derleme ya da sağlık kontrolü başarısız olursa çalışan sürüme dokunulmaz. Son üç sürüm saklanır.

## 5. Yedekleme

Yazılar ve oranlar git'te olduğu için ayrıca yedeklenmez. `deploy/yedek.sh` her gece 03:30'da ortam dosyasını, yüklenen görselleri ve anlık veriyi `/srv/piyasainfo/shared/backups` altına arşivler, 14 günden eskileri siler.

Yedeklerin sunucu dışına da gitmesi için Oracle Object Storage (ücretsiz 20 GB):

1. Konsolda **Storage → Buckets → Create bucket**: adı `piyasainfo-yedek`.
2. **Profil → Customer secret keys → Generate secret key**: erişim anahtarı ve gizli anahtarı saklayın.
3. Sunucuda `sudo rclone config` ile yeni uzak sunucu: ad `oci`, tür `s3`, sağlayıcı `Other`, uç nokta `https://NAMESPACE.compat.objectstorage.REGION.oraclecloud.com` (namespace konsolda Tenancy sayfasında yazar), bölge `REGION`.
4. Deneyin: `sudo /srv/piyasainfo/current/deploy/yedek.sh` → "Yedek gönderildi".

## Dosya düzeni

```
/srv/piyasainfo/
  repo/              git deposu (yalnızca sürüm almak için)
  releases/<tarih>/  derlenmiş sürümler
  current →          yayındaki sürüm
  shared/.env        ortam değişkenleri (gizli)
  shared/.data/      veri toplayıcının anlık görüntüsü
  shared/uploads/    taşınan yazıların görselleri (/uploads)
  shared/backups/    günlük yedekler
```

## Sorun giderme

| Belirti | Bakılacak yer |
|---|---|
| Site açılmıyor (Cloudflare 521) | `systemctl status caddy`, Security List'te 80/443, `sudo iptables -L INPUT -n` |
| Cloudflare 526 | Origin sertifikası yanlış ya da SSL modu Full (strict) değil |
| 502 | `journalctl -u piyasainfo -n 50` |
| Fiyatlar boş | `journalctl -u piyasainfo-toplayici -n 20`; kaynak sitelerden biri geçici olarak yanıt vermiyor olabilir, site bu durumda doğrudan kaynağa gider |
| Yayına alma başarısız | GitHub → Actions sekmesindeki kayıt; sunucuda aynı komut elle çalıştırılabilir |

## İleride: yönetim paneli

Payload CMS eklendiğinde PostgreSQL de bu sunucuya kurulacak (`apt install postgresql`), yedek betiğine `pg_dump` satırı eklenecek. 12 GB bellek ikisi için de yeterli.
