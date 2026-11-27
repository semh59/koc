# Faz 6 — dış servisler, veri aktarımı, güvenlik ve gizlilik

## Dış endpoint envanteri

| Servis | Dosya | Veri/amaç | Ağ katmanı |
|---|---|---|---|
| Open Food Facts | `www/modules/nutrition/offlib.js` | Barkod numarası | `NetLog.fetch("off", ...)`; kullanıcı barkod okutursa |
| Ezan vakitleri | `www/modules/habits/ramadanui.js` | Sabit ilçe numarası (yaklaşık bölge), konum noktası değil | `NetLog.fetch("ram", ...)`; kullanıcı Ramazan modunda Doğrula derse |
| Konuşma tanıma | Android SpeechRecognizer | Ham ses (Google bulutuna gidebilir) | Kullanıcı mikrofon düğmesine basarsa; `RECORD_AUDIO` izni |

## Network wrapper

`www/kernel/netlog.js:15` doğrudan `window.fetch` çağrısını sarıyor:

- 10 saniye timeout
- `ok` durumu loglanıyor
- `kind`, `host`, `t` tutuluyor
- Son 100 kayıt ve 30 günlük retention
- Log `nw_netlog` anahtarında tutuluyor

## Ağ veri sınırı

Uygulamanın kendi gönderdiği istekler üç noktada toplanır: barkod araması (yalnız barkod numarası), Ramazan modu ilçe sorgusu (yalnız sabit ilçe kodu) ve sesli yemek araması (ham ses Google'ın konuşma tanıma hizmetine gidebilir). Sağlık kayıtları, profil ve notlar cihazdan çıkmaz. Google hizmetlerinin kendi telemetrisi NeoWell'in denetimi dışındadır.

## Yedek ve export

- İnsan tarafından okunabilir arşiv, döngü kaydı ve bazı özel sağlık alanlarını dışarıda bırakır (`www/modules/data/archivelib.js`).
- Ana yedek PBKDF2-SHA256 + AES-GCM kullanıyor (`www/modules/data/backuplib.js:2-22`).
- Her encryption için yeni salt ve IV üretiliyor.
- Paylaşım dosyaları native cihazda `CACHE` içine yazılıyor ve sonraki yazma/boot öncesi temizleniyor (`www/kernel/share.js:12-23`, `50-52`).
- Kullanıcı isteğiyle şifreli export ayrıca yapılabiliyor (`share.js:29-50`).

## Web güvenliği

CSP `www/index.html:11`:

```text
default-src 'self'
script-src 'self' 'unsafe-inline'
style-src 'self' 'unsafe-inline'
img-src 'self' data: blob:
connect-src 'self' https:
object-src 'none'
base-uri 'none'
form-action 'none'
```

Kodda çok sayıda `innerHTML`/template string kullanımı var. Güvenli kullanım için `esc()` ve sabit UI parçaları sıkça kullanılıyor; ancak `innerHTML` yüzeyi geniş olduğu için bu fazda otomatik sink-source taint analizi yapılmadı. Özellikle fotoğraf URL'leri, sunucu adları ve kullanıcı girdiğinin HTML'e girdiği noktalar ayrıca doğrulanmalı.

## Android yedekleme

`android/app/src/main/AndroidManifest.xml` mevcut generated dosyada `android:allowBackup="true"` gösteriyor. Buna karşılık `scripts/patch-android.js:41-44` release patch'i bunu `false` yapıyor ve backup/data extraction kuralları ekliyor. Bu iki durum arasında şu risk vardır:

- Patch scripti çalışmadan local/generated Android build alınırsa sistem yedeklemesi açık kalabilir.
- CI patch sırasına bağlı release güvenliği vardır.

Bu, release build'de patch sonrası manifest çıktısı ile doğrulanmalıdır.

## Güvenlik/gizlilik bulguları

### Yüksek doğrulama gerektiren

1. Generated manifest ile patch scripti farklı: mevcut manifest backup'ı açık gösteriyor, patch hedefi kapatıyor.
2. Ağ isteklerinin gövdesi runtime fixture ile doğrulanmalı; sağlık verisi hiçbir isteğe girmemeli.

### Orta

1. `connect-src 'self' https:` tüm HTTPS hedeflerine izin veriyor; ağ noktaları kodda sabit, CSP geniş.
3. `nw_netlog` host/zaman/kind metadata'sını localStorage'da tutuyor; privacy temizliğinde network log temizliği bu taramada doğrulanmadı.
4. Çok geniş `innerHTML` yüzeyi manuel güvenlik denetimi gerektiriyor.

### Tasarım korumaları

- Backup AES-GCM authenticated encryption kullanıyor.
- Android kaynakları için backup exclusion kuralları tanımlı.
- İlaç ve motion privacy temizliği native wipe çağrısını bekliyor.
- Lock screen notification ayrıntısı JS/native kanal seçimiyle azaltılmaya çalışılıyor.
