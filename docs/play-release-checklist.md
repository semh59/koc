# NeoWell — Google Play Yayın Kontrol Listesi (2026)

> **Amaç:** Geliştiricinin Google Play Console yayını öncesinde insan müdahalesi, yasal beyan, CI sırrı, video kanıtı ve gerçek cihaz testi gerektiren tüm adımları tek bakışta, eksiksiz ve dürüst biçimde uygulaması için hazırlanmıştır.  
> **Kaynaklar:** `.github/workflows/apk.yml`, `scripts/patch-android.js`, `assets/android/BillingPlugin.java`, `docs/distribution.md`, `docs/privacy-policy.md`, `docs/play-permission-declarations.md`, `docs/play-data-safety.md`, `docs/play-pricing-ppp.md`, `docs/store-listing.md`, `docs/phone-test-short.md`.

---

## 0. Teknik Hazırlık Özeti (Kod & CI Tarafında Hazır Olanlar)

| Kalem | Durum | Doğrulama Yeri |
|---|---|---|
| Paket adı & Hedef SDK | `com.neowell.app` · `minSdk 24` · `compileSdk/targetSdk 36` | `scripts/patch-android.js`, `apk.yml` |
| 16 KB sayfa hizalaması & R8 | `zipalign -c -P 16`, `readelf` LOAD `>= 16384`, `minifyEnabled true`, `shrinkResources true` | `.github/workflows/apk.yml` |
| Yasaklı Play izinleri temizliği | `USE_EXACT_ALARM`, `FLASHLIGHT`, `ACCESS_BACKGROUND_LOCATION` derlemede **yok** (görülürse CI durur) | `scripts/patch-android.js`, `apk.yml` |
| Otomatik bulut yedeği engeli | `android:allowBackup="false"`, `nw_backup_rules.xml`, `nw_data_rules.xml`, `usesCleartextTraffic="false"` | `scripts/patch-android.js`, `apk.yml` |
| Google Play Billing v8 | `com.android.billingclient:billing:8.3.0` (`neowell_plus_yearly`, `neowell_plus_monthly`, `neowell_plus_lifetime`) | `BillingPlugin.java`, `play-pricing-ppp.md` |
| Mağaza görselleri & 7 dil ASO | `store/*.png` (512×512 simge, 1024×500 özellik grafiği, 6× 1080×1920 ekran görüntüsü — opak RGB) + 7 dil metin (`tr/en/es/de/fr/pt/ar`) | `store/`, `docs/store-listing.md` |
| İçerik envanteri tutarlılığı | **949** besin, **879** egzersiz, **23** hazır tarif, **19** 3D hareket, **7** hazır program, **7** dil | `www/`, `docs/store-listing.md` |

---

## 1. Play App Signing & Upload Key Güvenliği

- [ ] **Anahtar yedeği (Kritik):** Repo dışında tutulan `D:\PROJECT\koc-release-key\neowell-upload.jks` (RSA 4096, PKCS12, 10.000 gün, alias: `neowell-upload`) ve yanındaki `ANAHTAR-BILGISI.txt` dosyasını **en az iki ayrı fiziksel/şifreli ortama** (ör. şifreli USB + parola kasası) yedekle.
- [ ] **Play App Signing aktivasyonu:** Play Console'da yeni uygulamayı (`com.neowell.app`) oluştururken **Play App Signing**'i kabul et.
- [ ] **İlk AAB yüklemesi:** Yalnızca GitHub Actions CI çıktısı olan `neowell.aab` dosyasını yükle (`versionCode = GITHUB_RUN_NUMBER`, `versionName = "1.0.<run_number>"`; yerel derlemede `versionCode 1` kaldığı için yerel çıktı yüklenmez). İlk yükleme `neowell-upload` sertifikasını **Upload Key** olarak kaydeder.
- [ ] **Parmak izi doğrulaması:** Play Console → *Setup → App signing* ekranında **Upload key certificate SHA-256** değerinin `apk.yml` içindeki `RELEASE_SHA256` ile birebir eşleştiğini doğrula:
  `89:A6:ED:7D:72:F2:75:25:FC:74:A3:52:3F:99:86:8E:89:0B:5A:3F:0C:70:DE:2A:84:5E:A5:42:62:F1:43:EE`
- [ ] **İmza geçiş notu:** GitHub Releases üzerinden doğrudan `neowell.apk` kurmuş test cihazları Google Play sürümüne geçerken imza Google'ın dağıtım anahtarına dönüşeceği için **bir defaya mahsus** parolalı yedek al → eski uygulamayı kaldır → Play'den kur → yedeği geri yükle akışını uygula.

---

## 2. GitHub Actions CI Sırları (`PLAY_LICENSE_KEY` & `RELEASE_KEYSTORE_*`)

CI derlemesi (`.github/workflows/apk.yml`) debug anahtarına **asla** geri düşmez; aşağıdaki 5 gizli değişken (`Settings → Secrets and variables → Actions`) eksiksiz tanımlanmalıdır:

| GitHub Secret Adı | Zorunluluk | İçerik / Kaynak |
|---|---|---|
| `RELEASE_KEYSTORE_B64` | Zorunlu (yoksa CI durur) | `neowell-upload.jks` dosyasının tek satır Base64 çıktısı (`base64 -w0 neowell-upload.jks`) |
| `RELEASE_KEYSTORE_PASSWORD` | Zorunlu | Keystore parolası (`ANAHTAR-BILGISI.txt`) |
| `RELEASE_KEY_ALIAS` | Zorunlu | `neowell-upload` |
| `RELEASE_KEY_PASSWORD` | Zorunlu | Key parolası (`ANAHTAR-BILGISI.txt`) |
| `PLAY_LICENSE_KEY` | Yayın öncesi zorunlu | Play Console → *Monetize → Monetization setup → Licensing* altındaki **Base64-encoded RSA public key** |

- [ ] **`PLAY_LICENSE_KEY` davranışı (dürüst teknik not):** `scripts/patch-android.js` bu sırrı derleme anında `BuildConfig.PLAY_LICENSE_KEY` alanına yazar (diskte iz bırakmaz) ve `BillingPlugin.java` satın alma makbuzunu `SHA1withRSA` ile doğrular. Değer boş bırakılırsa uygulama çökmez ancak `NW-BILLING` loguna uyarı yazarak RSA imza kontrolünü atlar; **üretim derlemesinden önce mutlaka eklenmelidir**.
- [ ] **SKU kurulumu:** Play Console'da `neowell_plus_yearly` (`subs`, 7 gün deneme `P7D`), `neowell_plus_monthly` (`subs`) ve `neowell_plus_lifetime` (`inapp`) ürünlerini oluşturup `docs/play-pricing-ppp.md` içindeki 12 ülke PPP fiyatlarını ve bekleyen ödeme yöntemlerini (UPI, PIX/Boleto, OXXO) etkinleştir.
- [ ] **CI doğrulama koşusu:** Sırları girdikten sonra `main` dalında (veya `workflow_dispatch` ile) `APK derle` iş akışını çalıştır; `build`, `e2e`, `smoke` (API 36), `smoke-android12` (API 31) ve `release` adımlarının yeşil geçtiğini ve `sha256sum -c build-artifact-sha256.txt` kontrolünün doğrulandığını gör.

---

## 3. Gizlilik Politikası: 13 Yer Tutucu & HTTPS Barındırma

`docs/privacy-policy.md` içinde hiçbir veri uydurulmamıştır. Dosyada **10 gerçek doldurulacak alan** (**8** Türkçe `[DOLDURULACAK...]`, **2** İngilizce `[TO BE FILLED...]`) ve **2 taslak uyarı etiketi** (**1** Türkçe `[DOLDURULACAK: ...]` uyarı açıklaması, **1** İngilizce `[TO BE FILLED]` uyarı açıklaması) olmak üzere **12** köşeli yer tutucu; `docs/play-data-safety.md` genel sorular tablosundaki gizlilik politikası URL yer tutucusuyla birlikte yayın öncesi kapatılacak toplam **13 yer tutucu nokta** bulunur:

### A. `docs/privacy-policy.md` içinde doldurulacak alanlar (TR + EN eşzamanlı)
1. [ ] **Yayın tarihi** (TR üst bilgi: `[DOLDURULACAK: yayın tarihi]`)
2. [ ] **Uygulama sürümü** (TR üst bilgi: `[DOLDURULACAK]`, ör. `1.0.<run_number>`)
3. [ ] **Veri sorumlusu ad / unvan** (TR §1: `[DOLDURULACAK: AD]`)
4. [ ] **Tebligat adresi** (TR §1: `[DOLDURULACAK: ADRES]`)
5. [ ] **İletişim e-postası** (TR §1: `[DOLDURULACAK: İLETİŞİM E-POSTASI]` — Play mağaza sayfasındaki destek e-postasıyla uyumlu)
6. [ ] **KEP / VERBİS bilgisi** (TR §1: `[DOLDURULACAK]` — muafiyet veya kayıt durumu hukukçu onayıyla)
7. [ ] **KVKK md. 11 başvuru yolu ve yanıt süresi** (TR §7: `[DOLDURULACAK: BAŞVURU YOLU, ör. e-posta, yanıt süresi]` — KVKK uyarınca en geç 30 gün)
8. [ ] **Güncel metin yayın URL'si** (TR §11: `[DOLDURULACAK: yayın URL'si]`)
9. [ ] **İngilizce Controller satırı** (EN: `[TO BE FILLED: NAME / ADDRESS / CONTACT E-MAIL]`)
10. [ ] **İngilizce KVKK başvuru satırı** (EN: `[TO BE FILLED: CONTACT]`)
11. [ ] **Taslak uyarı bloklarının temizlenmesi:** Hem TR başındaki `> Bu metin hukuki danışmanlık değildir... [DOLDURULACAK: ...]` (9. `[DOLDURULACAK` eşleşmesi) hem EN başındaki `> Not legal advice. Fields marked [TO BE FILLED]...` (3. `[TO BE FILLED` eşleşmesi) yayın sayfasına koyulurken kaldırılır. *(Not: Depodaki `scripts/growth-wave3.test.js` testi taslak dosyada 9 `[DOLDURULACAK` ve 3 `[TO BE FILLED` bekler; depodaki dosyayı dolduracağın gün o testteki yer tutucu sayısını da "0 yer tutucu kaldı" sözleşmesine güncelle.)*
12. [ ] **`docs/play-data-safety.md` URL yer tutucusu:** Genel sorular tablosundaki `[DOLDURULACAK: yayın URL'si, privacy-policy.md yayınlanınca]` satırını gerçek URL ile eşle (13. toplam yer tutucu noktası).

### B. Hukukçu onayı ve HTTPS barındırma kuralları
- [ ] `docs/legal-questions.md` içindeki 5 soruyu (veri sorumlusu sıfatı, sesli arama Google bulut aktarımı, 18+ yaş beyanı, ML Kit/Open Food Facts IP-telemetri, 112 uç değer uyarısı ve PDF başlığı) hukukçu ile netleştir.
- [ ] Politikayı **herkese açık, oturum/coğrafi engel içermeyen, mobil uyumlu düz HTML/HTTPS** bir web adresinde yayınla (**PDF bağlantısı Google Play tarafından reddedilir**).
- [ ] Aynı HTTPS URL'sini hem **Play Console → App content → Privacy policy** alanına hem de **Data safety** formuna gir.

---

## 4. Kişisel Geliştirici Hesabı: 12 Testçi × 14 Gün Kapalı Test

13 Kasım 2023 sonrası açılan kişisel Google Play geliştirici hesaplarında Üretim (Production) erişimi başvurusu açılmadan önce zorunludur:

- [ ] **Kapalı test kanalı (Closed testing):** Play Console'da bir kapalı test kanalı oluştur, ilk imzalı `neowell.aab` paketini yükle ve Google incelemesinden geçir.
- [ ] **En az 12 gerçek testçi (önerilen: 15–18 kişi):** Günlük fire/ayrılma riskine karşı en az 15–18 farklı Google hesabını e-posta listesine ekle ve katılım bağlantısını (*opt-in URL*) onaylat.
- [ ] **Kesintisiz 14 gün koşulu:** En az **12 testçinin aynı anda ve kesintisiz 14 tam gün boyunca** teste kayıtlı (*opted-in*) kalmasını sağla (uygulamayı cihazlarından silmemeliler; test süresince en az birkaç kez gerçek kullanım ve farklı ekran etkileşimi yapmaları üretim başvurusundaki incelemeyi güçlendirir).
- [ ] **Üretime erişim formu:** 14 gün dolduğunda Play Console *Dashboard* üzerindeki **Apply for production** formunda kapalı testte toplanan geri bildirimleri, yapılan iyileştirmeleri ve hedef kitleyi somut olarak açıkla.

---

## 5. Play Console Uygulama İçeriği, Sağlık & İzin Beyanları

### 5.1 Sağlık Uygulamaları (Health Apps) & Health Connect Beyanı
- [ ] **Health Apps kategorisi** (*App content → Health apps*):
  - İşaretlenecekler: **Activity and fitness**, **Nutrition and weight management** (ölçüm günlüğü ve ilaç hatırlatıcı sorulursa: yalnızca kullanıcı kaydı ve zamanlayıcı; yorum/teşhis yok).
  - İşaretlenmeyecekler: *Medical device*, *Clinical decision support*, *Disease management*.
  - Açıklama: *"NeoWell tıbbi cihaz değildir, tanı koymaz ve tedavi önermez; hekim yerine geçmez (`MED_NOTE`)."*
- [ ] **Health Connect beyanı** (*App content → Health apps / Health Connect*):
  - İzinler (yalnız okuma, yazma izni **yoktur**): `android.permission.health.READ_STEPS`, `READ_SLEEP`, `READ_HEART_RATE`.
  - Kullanım amacı: Kullanıcının kendi isteğiyle (*Adım raporu → Saat verilerini al*) akıllı saatinden gelen adım, uyku süresi ve günlük nabız verisini yalnızca telefon ekranında göstermek; veriler hiçbir sunucuya gönderilmez (`HealthPermissionUsage` activity-alias manifestte tanımlıdır).
- [ ] **Hedef kitle ve IARC:** Hedef kitle **yalnız 18+** (*Designed for Families* programına **katılma**). Kurulumda 18 yaş altı engellenir (`privacy-policy.md` §8). IARC içerik derecelendirme ve Reklam Kimliği (*Advertising ID: Hayır*) formlarını tamamla.
- [ ] **Mikrofon (`RECORD_AUDIO`) notu:** Yalnız kullanıcı yemek ekranında mikrofon düğmesine bastığında sesli yemek araması için çalışır; arka planda veya otomatik kayıt yoktur.

### 5.2 `FOREGROUND_SERVICE_LOCATION` Video Çekim Senaryosu (`MotionGpsService`)
Play Console (*App content → Foreground service permissions*, yardım kodu `13392821`) konum türü ön plan servisi için tetikleme ve kapanış adımlarını kesintisiz gösteren bir **video bağlantısı** (örn. liste dışı / *Unlisted* YouTube URL'si, oturum şifresiz) zorunlu tutar:

- [ ] **Beyan metni özeti:** *"Kullanıcı uygulama açıkken kendi isteğiyle 'Yürüyüş başlat'a dokunduğunda, yürüyüş sırasında Doppler hızı ve adım ritminden kişisel adım uzunluğunu öğrenmek için kısa süreli (iyi sinyalde ~1 dk, en çok 10 dk) ön plan konum servisi (`MotionGpsService`) çalışır. Arka plan konum izni (`ACCESS_BACKGROUND_LOCATION`) yoktur. Konum noktası ve rota saklanmaz, cihaz dışına çıkmaz."*
- [ ] **Adım adım video çekim senaryosu (30–45 sn, tek kesintisiz ekran kaydı veya ikinci telefon çekimi):**
  1. Temiz kurulumda NeoWell'i aç, **Adım sayar** ve **Hareket algılama** açıkken **Adım raporu** ekranına gir.
  2. **Yürüyüş başlat** düğmesine dokun → uygulama içi **"Yürüyüşte konum"** açık rıza sayfasının (`motionDisclose`: *İzin ver* / *Konumsuz devam*) göründüğünü kayda al.
  3. **İzin ver**'e dokun → Android sistem izin penceresinde **"Uygulamayı kullanırken"** (*While using the app*) seçeneğini onayla ("Her zaman" seçeneğinin olmadığını göster).
  4. Bildirim çekmecesini aşağı çek → **"Yürüyüşte adım uzunluğu ölçülüyor (kısa süreli)"** kalıcı ön plan bildirimini net biçimde göster.
  5. Uygulamaya dönüp yürüyüşte **Bitir** düğmesine dokun → bildirim çekmecesini tekrar indirip kalıcı bildirimin anında kapandığını göster.
- [ ] **Ret durumunda B planı:** Google incelemesi beslenme/fitness günlüğünde `FOREGROUND_SERVICE_LOCATION` kullanımını reddederse GPS kalibrasyon penceresi kaldırılır (`patch-android.js` içinden konum izinleri ve `MotionGpsService` çıkarılır; mesafe boy + adım ritmi ve 20 adımlı manuel kalibrasyonla hesaplanmaya devam eder).

### 5.3 `USE_FULL_SCREEN_INTENT` Beyanı ve Ret Durumunda B Planı
- [ ] **Play Console beyanı** (*App content → Full-screen intent*):
  - Çekirdek işlev seçimi: **Alarm / Zamanlayıcı** (kullanıcının kendi kurduğu ilaç dozu saatinde kilitli ekranda ilaç alarm ekranını açmak — `AlarmActivity` + `MedWakeReceiver`).
  - Gerekçe ve kısa demo videosu (<60 sn, liste dışı YouTube): İlaç saati kur → telefonu kilitle ve ekranı kapat → saat geldiğinde kilit ekranı üstünde ilaç alarmının (`Aldım` / `10 dk sonra hatırlat`) açıldığını göster. Promosyon, hatırlatma dışı bildirim veya reklam için kesinlikle kullanılmaz.
  - Android 14+ davranışı: Alarm/arama dışı uygulamalarda izin varsayılan kapalı gelebilir; Bugün ekranındaki izin uyarısı kullanıcıyı sistem ayarına (`ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT`) yönlendirir.
- [ ] **Ret durumunda B planı (Fallback):**
  1. `scripts/patch-android.js` izin listesinden `USE_FULL_SCREEN_INTENT` kaldırılır.
  2. `assets/android/MedWakeReceiver.java` içindeki tam ekran bildirim (`setFullScreenIntent`) çağrısı devre dışı bırakılır.
  3. İlaç alarmı **yüksek öncelikli, alarm sesli kalıcı bildirim + `WAKE_LOCK`** ile çalmaya devam eder (veri ve alarm zamanlaması kaybolmaz; yalnızca Xiaomi/MIUI gibi agresif OEM'lerde kilitli ekranın kendiliğinden tam ekran uyanması zayıflar).

---

## 6. Play Data Safety (Veri Güvenliği) Tablosu Özeti

Kaynak ve ayrıntılı hukukçu notları: `docs/play-data-safety.md`. Play tanımına göre **yalnızca cihazda kalan ve dışarı çıkmayan** sağlık kayıtları "Toplanıyor" sayılmaz; cihaz dışına çıkan teknik/kullanıcı tetiklemeli akışlar eksiksiz beyan edilir:

| Veri / Akış | Toplanıyor mu? | Paylaşılıyor mu? | İsteğe Bağlı mı? | Şifreleme & Silme / Açıklama |
|---|---|---|---|---|
| **Genel Form Soruları** | **Evet** | **Evet** (yalnız sesli arama) | — | İletimde HTTPS şifreli · Hesap oluşturma **yok** · Uygulama içi kategori bazlı silme + *Tüm verileri sil* mevcut (sunucu olmadığı için web silme formu gerekmez) |
| **Sağlık, Fitness, Döngü, Nabız, Notlar, Profil** | **Hayır** (yalnız cihazda) | **Hayır** | — | Kilo, yemek, su, spor, adım, ilaç, tansiyon, şeker, tahlil, PPG/Health Connect nabız, uyku, oruç ve döngü hiçbir sunucuya **gitmez** |
| **Ses / Konuşma (`RECORD_AUDIO`)** | **Evet** (geçici işleme) | **Evet** (Google SpeechRecognizer) | **Evet** | Yalnız kullanıcı "Sesli yemek ara" mikrofon düğmesine bastığında; NeoWell sesi saklamaz |
| **Konum (`ACCESS_FINE/COARSE_LOCATION`)** | **Hayır** | **Hayır** | **Evet** | Yalnız elle başlatılan yürüyüşte adım uzunluğu için (rota saklanmaz) ve Ramazan modunda (~1 km yuvarlanmış yerel hesap); koordinat dışarı gönderilmez |
| **Kamera / Fotoğraflar (`CAMERA`)** | **Hayır** | **Hayır** | **Evet** | Etiket/tahlil OCR (ML Kit), PPG parmak nabzı ve `PosePlugin` form kontrolü kareleri **yalnız cihaz RAM'inde** işlenir; ilerleme fotoğrafları yalnız uygulama içi özel depoda kalır (yedeğe girmez) |
| **Cihaz veya diğer kimlikler (ML Kit / Play Services)** | **Evet** (güvenli beyan) | **Hayır** | **Hayır** | Google Play hizmetleri (barkod/OCR) kendi tanılama telemetrisini toplayabilir (`privacy-policy.md` §5, hukukçu kararıyla teyit et) |
| **Finansal bilgi (Satın alma geçmişi)** | **Evet** (Play Billing) | **Hayır** | **Evet** | İsteğe bağlı NeoWell Plus yetki doğrulaması tamamen Google Play Billing `8.3.0` üzerinden yürür; kart/kimlik verisi uygulamaya gelmez |
| **Diğer HTTPS İstekleri (Kişisel veri içermeyen)** | — | — | **Evet** | (1) Open Food Facts: yalnız barkod numarası · (2) `ezanvakti.emushaf.net`: yalnız en yakın il merkezinin sabit ilçe kodu · (3) `storage.googleapis.com`: yalnız ilk form kontrolünde `pose_landmarker_lite.task` (~5,5 MB, sabit SHA-256 `59929e1d…574a`) model indirmesi |

---

## 7. Gerçek Cihaz QA Matrisi (Yayın Öncesi Son Fiziksel Test)

Emülatör ve jsdom/Playwright testleri OEM kilit ekranı, kamera flaşı, sensör ve eski WebView davranışlarının yerini tutmaz (`docs/phone-test-short.md`):

| Cihaz Sınıfı / Hedef | Kritik Test Senaryoları | Geçiş Kriteri |
|---|---|---|
| **1. Android 12 / API 31** *(örn. Samsung Galaxy M51 — eski Chrome 91 WebView sınırı)* | Soğuk açılış, `structuredClone` polyfill, Bugün/Salon/Trend çizimi, 19 adet 3D hareket + kas haritası, şifreli yedek alma & geri yükleme, PDF/CSV/FHIR dışa aktarma | Sıfır beyaz ekran, sıfır JS hatası, PDF'te Türkçe karakterlerin tam çıkması |
| **2. Android 14–16 / API 34–36 (Samsung + Galaxy Watch)** | Kenardan kenara (`edge-to-edge`) güvenli alanlar, öngörülü geri tuşu, `SCHEDULE_EXACT_ALARM` izin yönlendirmesi, **Health Connect** (adım, uyku, nabız salt okuma), arka kamera + flaş ile 30 sn **PPG nabız**, besin etiketi OCR ve barkod tarama | Durum/gezinme çubuğu çakışması yok; adım sayısı telefon+saat toplamı değil büyük olanı; parmak çekilince PPG sayı uydurmuyor |
| **3. Xiaomi / Redmi (MIUI / HyperOS — Agresif Pil & Kilit Ekranı)** | Ayarlar → İzinler (Otomatik başlat + Pil kısıtlaması yok + Kilit ekranında göster), ekran kilitliyken **gerçek ilaç alarmı**, `10 dk sonra hatırlat`, son uygulamalardan kaydırıp kapatma ve **telefonu yeniden başlatma** (`BOOT_COMPLETED`), gece `23:58 / 00:00` adım devri | Kilitli ekran uyanıp alarm ekranı açılıyor; yeniden başlatma sonrası alarmlar kurulu kalıyor; bildirim/widget `+250 ml` çift kayıt yazmıyor |
| **4. Dar Ekran (320–360 px) · Büyük Yazı · Yatay Mod · RTL Arapça** | Ayarlar → *Büyük yazı ve düğmeler* + sistem `%200` font, koyu/açık tema kontrastı, yatay (`landscape`) canlı antrenman + rehberli mod, dil **العربية (RTL)** iken Bugün ilaç/adım `<bdi dir="ltr">` hizası, 18 yaş altı kurulum kapısı ve `hideRecents` ekran görüntüsü engeli | Yatay taşma veya kesilen düğme yok; Arapçada Türkçe sızıntı veya ters saat/oran yok; son uygulamalarda ekran gizli |
| **5. Google Play Billing & İnceleme Akışı (Kapalı Test AAB)** | Play lisans test hesabıyla `neowell_plus_yearly` (7 gün deneme), `neowell_plus_lifetime`, bekleyen ödeme (`PENDING`) ve uygulamayı silip kurunca hesapsız otomatik satın alma geri yükleme (`billingSync`) | `PLAY_LICENSE_KEY` ile RSA doğrulaması başarılı; çekirdek ücretsiz özelliklerin hiçbiri kilitlenmiyor |
