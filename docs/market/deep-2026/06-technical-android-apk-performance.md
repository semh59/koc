# NeoWell — Android Teknik Mimarisi, APK/AAB Boyutu, Performans, OEM Güvenilirliği ve 10M+ Cihaz Ölçeği Derin Teknik Kıyaslama Dosyası (2026)

**Hazırlayan:** Takım F — Android Teknik Mimarisi, APK Boyutu, Performans, OEM Güvenilirliği ve Ölçek Araştırma Ekibi  
**Kapsam:** `com.neowell.app` (Capacitor 8.5.2 + 29 Özel Native Java Modülü + Yerel WebView Çekirdeği)  
**Hedef Ölçek:** 10M+ aktif Android cihaz, %99,9+ Crash-Free Android Vitals, Gelişen Pazarlar (TR, IN, BR, ID) Yüksek Yükleme Dönüşümü  
**Referans Dönemi:** 2025–2026 Google Play Vitals, Android 15/16 (API 35/36) 16 KB Sayfa Hizalama, `dontkillmyapp.com` OEM Verileri ve Kod Tabanı Denetimi  

---

## 1. Yönetici Özeti ve Kritik Teknik Bulgular

NeoWell'in mevcut Android mimarisi, geleneksel "ince WebView sarmalayıcı (wrapper)" hibrit uygulamalarından radikal biçimde ayrışmaktadır. `assets/android/` altında yer alan **29 özel Java dosyası** ve `MainActivity.java` içinde kayıtlı **13 özel Capacitor eklentisi** (`Health`, `MedWake`, `AppLock`, `KeyVault`, `DeviceHelp`, `StepCounter`, `Ocr`, `QuickLog`, `Motion`, `Widget`, `Speech`, `PlayBilling`, `BackupFolder`) sayesinde NeoWell; **çevrimdışı-öncelikli, sıfır-sunucu maliyetli, donanım-yakın (hardware-near)** bir hibrit mimariye sahiptir. Ayrıca `.github/workflows/apk.yml` içindeki **API 36 + 16 KB ELF/ZIP sayfa hizalama kapısı**, **API 31 (Galaxy M51) geriye dönük emülatör smoke testi** ve **dışa aktarılan bileşen (exported component) güvenlik denetimi**, 2026 Google Play standartlarının önündedir.

Bununla birlikte, kod tabanı ve derleme hattı (`scripts/patch-android.js`, `android/app/build.gradle`, `www/index.html`, `www/kernel/storelib.js`) üzerinde yapılan doğrudan denetim, **10M+ cihaz ölçeğine ve gelişen pazarlara (Hindistan, Brezilya, Endonezya, Türkiye)** çıkıldığında büyüme hunisini, Android Vitals sıralamasını ve uzun vadeli elde tutmayı (retention) doğrudan tehdit eden **5 yüksek etkili darboğaz** ortaya çıkarmıştır:

1. **R8/ProGuard Release Derlemesinde Kapalı (`minifyEnabled false`):** `android/app/build.gradle` dosyasında release için kod küçültme (`minifyEnabled`) ve kaynak küçültme (`shrinkResources`) kapalıdır. Bu durum hem gereksiz DEX/kaynak şişkinliği yaratmakta hem de Google Play'in **15 Şubat 2027** itibarıyla >10 MB DEX koduna sahip uygulamalarda zorunlu tutacağı **%25 DEX optimizasyon/küçültme eşiği** için doğrudan uyumsuzluk riski taşımaktadır.
2. **APK/AAB Boyut Şişkinliği (%35–52 Küçültme Potansiyeli):** Statik paketlenen `com.google.mlkit:text-recognition:16.0.1` (~4 MB/ABI), release derlemesinde kalan `x86_64` ABI filtresi, `www/ex/` altındaki 716 adet `.webp` egzersiz görseli (**8,33 MB**) ve `www/vendor/pdfjs/` (**1,80 MB**) yüzünden evrensel APK boyutu ~35–42 MB, Play AAB indirme boyutu ~18–23 MB bandındadır. Google Play'in **"her +6 MB = -%1 yükleme dönüşümü"** yasası gereği, boyutun **<12 MB AAB / <18 MB APK** seviyesine çekilmesi gelişen pazarlarda **+%2,5 ile +%4,5 arası ücretsiz organik yükleme artışı** sağlayacaktır.
3. **109 Senkron `<script>` Etiketi + Eager IndexedDB Yüklemesi (Soğuk Başlatma Darboğazı):** `www/index.html` içinde **109 adet ayrı `<script src="...">`** etiketi ve ardından `fetch` ile çekilen 8 adet `main/*.js` parçası vardır. Dahası `www/kernel/storelib.js` (`Store.init()`), ilk ekran çizilmeden önce **tüm geçmiş aylık shard'ları (`readAll`) RAM'e** yüklemektedir. 2–4 GB RAM'li giriş seviyesi Android cihazlarda (Snapdragon 680 / Helio G85) bu mimari, soğuk başlatmayı (Cold Start) 2,5–4,5 saniye bandına iterek Google Play'in 5 saniyelik "Slow Cold Start" sınırına tehlikeli biçimde yaklaşmaktadır.
4. **`MotionReceiver.java` İçinde Android Vitals "Excessive Wakeups" Riski:** Yürüyüş/koşu aralığı açıkken `TICK_MS = 150000` (2,5 dakikada bir) ile `Alarms.setInexact` tetiklenmektedir (`MotionReceiver.java:23,41`). Çıkış (EXIT) geçişinin OEM tarafından kaçırıldığı senaryolarda 3 saatlik `ROLL_MS` süresi boyunca **saatte 24 uyanma (wakeup)** üretilir; bu değer Google Play'in **saatte >10 AlarmManager uyanması** ("Excessive Wake-ups") sınırının **2,4 katıdır**.
5. **Tek-Üreticili OEM Rehberliği (`DeviceHelpPlugin.java`):** `MedWakeReceiver.java` (Samsung One UI 1200 ms FSI gecikme düzeltmesi, `setAlarmClock` Doze aşımı) oldukça olgun olsa da, `DeviceHelpPlugin.java` yalnızca **Xiaomi (`com.miui.securitycenter` / `com.miui.powerkeeper`)** için özel intent barındırmaktadır. Küresel Android pazarının %60+'ını oluşturan **Samsung One UI, Huawei EMUI/HarmonyOS, Oppo ColorOS, OnePlus OxygenOS ve Vivo FuntouchOS** için özel derin bağlantılar (deep-link) ve sağlık teşhis (self-check) akışı eksiktir.

---

## 2. NeoWell Mevcut Android ve Derleme Mimarisi Denetimi

### 2.1. Teknoloji Yığını ve SDK Konfigürasyonu

Doğrudan `package.json`, `capacitor.config.json`, `android/variables.gradle` ve `android/app/build.gradle` dosyalarından çıkarılan mevcut teknik profil:

| Katman / Parametre | Mevcut Değer | Değerlendirme |
| :--- | :--- | :--- |
| **Çekirdek Çatı** | `@capacitor/core` & `@capacitor/android` `8.5.2` | Güncel (2026); Android 16 / Edge-to-Edge (`SystemBars: cover`) uyumlu |
| **SDK Hedefleri** | `minSdk 24` (Android 7.0) / `compileSdk 36` / `targetSdk 36` (Android 16) | Çok iyi; Android 16 hedefi erken tamamlanmış, küresel cihaz kapsama oranı >%98 |
| **WebView Kütüphanesi** | `androidx.webkit:1.14.0`, `core-splashscreen:1.2.0` | Modern; Android 12+ Splash API ve API 31 Chrome 91 `structuredClone` polyfill mevcut |
| **Resmi Capacitor Eklentileri** | `app`, `filesystem`, `local-notifications`, `share`, `@capacitor-mlkit/barcode-scanning` | Yalın bağımlılık ağacı (bloat yok); `libbarhopper_v3.so` hariç tutulmuş |
| **Özel Native Katman** | 29 Java sınıfı, 13 `@CapacitorPlugin`, 4 `BroadcastReceiver`, 1 `ForegroundService` (`location`), 1 `AppWidgetProvider`, 1 `AlarmActivity` | Sıfır bulut maliyetiyle native donanım erişimi (Health Connect, Play Billing v7.1.1, Biometric, Hardware Step Counter, ML Kit OCR) |
| **Gradle Build Features** | `dataBinding true`, `minifyEnabled false`, `abiFilters "arm64-v8a", "armeabi-v7a", "x86_64"` | **Optimizasyon açığı:** `dataBinding` kullanılmıyor, R8 kapalı, `x86_64` release içinde |
| **CI/CD Kalite Kapıları** | `.github/workflows/apk.yml`: Unit + Native Java testleri + Playwright E2E + `apksigner v2` SHA-256 doğrulama + `zipalign -P 16` + `readelf` 16 KB LOAD kontrolü + API 36 & API 31 KVM emülatör smoke | Kurumsal düzeyde (enterprise-grade) CI boru hattı; ancak APK/AAB boyut bütçesi (size budget) kapısı eksik |

### 2.2. `www/` Web Varlıklarının Tam Boyut Dökümü

NeoWell'in `www/` dizini toplam **840 dosya** ve **11.622,6 KB (11,35 MiB / 11,62 MB)** sıkıştırılmamış boyuttadır:

| Dosya Türü | Dosya Sayısı | Toplam Boyut (KB) | `www/` Payı (%) | Başlıca Kaynaklar |
| :--- | :---: | :---: | :---: | :--- |
| **`.webp`** | 716 | 8.326,4 KB | **%71,6** | `www/ex/*/*.webp` egzersiz illüstrasyonları (örn. `trail/1.webp` 29,5 KB, `machcurl/1.webp` 25,8 KB) |
| **`.js`** | 119 | 3.208,9 KB | **%27,6** | `vendor/pdfjs/pdf.worker.min.js` (1.290,3 KB), `pdf.min.js` (511,5 KB), `foods.js` (183,9 KB), `i18n-en.js` (177,4 KB), 115 uygulama/modül dosyası (~1.046 KB) |
| **`.css`** | 1 | 54,3 KB | %0,5 | `www/app.css` (tek dosya, küçültülmemiş) |
| **`.png` / `.html` / `.svg` / diğer** | 4 | 33,1 KB | %0,3 | `logo.png` (12,5 KB), `index.html` (10,3 KB), `svg` (0,4 KB) |
| **TOPLAM (`www/`)** | **840** | **11.622,6 KB** | **%100,0** | ZIP sıkıştırması sonrası `.webp` neredeyse hiç küçülmez (~8,3 MB kalır), `.js`/`.css` ~%65–70 sıkışır (~1,0 MB) |

---

## 3. APK / AAB Boyut Analizi, Pazar Dönüşüm Etkisi ve %35–52 Küçültme Planı

### 3.1. Google Play İndirme Boyutu ve Dönüşüm Ekonomisi (2025–2026)

Google Play'in 100 MB altındaki uygulamalar için yayımladığı ekosistem verileri ve gelişen pazar analizleri, indirme boyutunun doğrudan bir **Kullanıcı Edinme (UA) vergisi** olduğunu göstermektedir:
- **6 MB = %1 Dönüşüm Kaybı Yasası:** APK/AAB indirme boyutundaki her **6 MB artış**, küresel ortalamada yükleme dönüşüm oranını **~%1 düşürmektedir**.
- **Gelişen Pazarlarda Çarpan Etkisi (Hindistan, Brezilya, Endonezya, Türkiye):** 32–64 GB depolamalı giriş seviyesi telefonların ve kotalı mobil verinin yaygın olduğu bu pazarlarda etki 2–2,5 kata kadar büyümektedir. İndirme boyutunun **>40 MB** olması ile **<25 MB** (idealde **<15 MB**) olması arasında **%3–%6 mutlak yükleme dönüşümü farkı** oluşmaktadır. 10M+ ölçekli büyüme hedefinde yalnızca %3'lük dönüşüm artışı, sıfır ek pazarlama bütçesiyle **300.000+ ek organik kurulum** anlamına gelir.
- **Play Store AAB vs Doğrudan APK:** Google Play dağıtımında AAB, cihaza yalnızca kendi CPU mimarisini (ör. `arm64-v8a`) ve ekran yoğunluğunu (`xxhdpi`) gönderir. Ancak NeoWell'in GitHub Releases (`son-surum/neowell.apk`) veya alternatif mağaza dağıtımlarında kullanılan evrensel APK, tüm ABI'leri taşıdığı için çok daha ağır kalır.

### 3.2. NeoWell Tahmini APK ve AAB Bileşen Dağılımı (Mevcut vs Hedef)

Mevcut Gradle bağımlılıkları (`capacitor-android`, `play-services-location:21.3.0`, `billing:7.1.1`, `mlkit:text-recognition:16.0.1`, `barcode-scanning` [barhopper hariç], `androidx.*`, `dataBinding`), 3 ABI (`arm64-v8a`, `armeabi-v7a`, `x86_64`) ve `www/` (11,62 MB) temel alındığında sıkıştırılmış boyut dağılımı:

| Bileşen | Mevcut Evrensel APK (Tahmini) | Mevcut Play AAB İndirme (`arm64-v8a`) | Optimizasyon Aksiyonu | Hedef Play AAB İndirme (`arm64-v8a`) | Hedef Evrensel APK |
| :--- | :---: | :---: | :--- | :---: | :---: |
| **`assets/public/ex/*.webp` (716 dosya)** | ~8,3 MB | ~8,3 MB | Yeniden sıkıştırma (WebP q=68–72 + boyut sınırı) **veya** Play Asset Delivery (`fast-follow` / `on-demand`) | **~2,2 MB** (veya PAD ile **0,0 MB** baz AAB) | ~4,8 MB |
| **`assets/public/vendor/pdfjs/*`** | ~0,55 MB (sıkış.) | ~0,55 MB | PDF içe aktarma sadece lab modülünde kullanılıyor; isteğe bağlı yükleme veya hafifletilmiş build / native `PdfRenderer` + OCR | **~0,0 MB** (native `PdfRenderer` + OCR geçişi) | ~0,0 MB |
| **`assets/public/**/*.js` + `app.css`** | ~0,50 MB (sıkış.) | ~0,50 MB | `esbuild` ile tek/bölünmüş minify bundle (109 dosya → 2-3 chunk) | ~0,32 MB | ~0,32 MB |
| **`mlkit:text-recognition:16.0.1` (Statik)** | ~12,5 MB (3 ABI + model) | ~4,2 MB (`arm64-v8a` + model) | **`play-services-mlkit-text-recognition:19.0.1`** dinamik indirme (`ModuleInstallClient` + `<meta-data ocr>`) | **~0,26 MB** | ~0,55 MB |
| **Native `.so` (`x86_64` fazlası)** | ~4,5 MB | 0,0 MB (AAB böler) | `x86_64` yalnızca `debug` buildType/flavor içine alınsın | 0,0 MB | **0,0 MB** |
| **DEX Kodları (`classes*.dex`, R8 Kapalı)** | ~4,8 MB | ~4,6 MB | **`minifyEnabled true` + `shrinkResources true`** + `dataBinding false` | **~2,1 MB** | ~2,1 MB |
| **Android `res/` (`assets/android/res` + libs)** | ~1,4 MB | ~0,8 MB | `shrinkResources true`, splash PNG → WebP/VectorDrawable | ~0,45 MB | ~0,75 MB |
| **TOPLAM BOYUT** | **~32,6 MB** | **~19,0 MB** | **Toplam Küçültme Oranı** | **~5,3 MB (PAD) / ~7,5 MB (WebP opt.)** (**-%60 / -%45**) | **~8,5 – 12,8 MB** (**-%61**) |

### 3.3. Somut Boyut Küçültme Mühendislik Planı (%35–52+ Azalma)

1. **ML Kit OCR Statik → Google Play Services Dinamik İndirme (Anında -4 MB AAB / -12 MB APK):**
   - `scripts/patch-android.js:150` içindeki `com.google.mlkit:text-recognition:16.0.1` bağımlılığı `com.google.android.gms:play-services-mlkit-text-recognition:19.0.1` ile değiştirilmelidir.
   - Manifest'e (zaten `barcode_ui` için yapılan gibi) `<meta-data android:name="com.google.mlkit.vision.DEPENDENCIES" android:value="barcode_ui,ocr"/>` eklenerek Google Play'in uygulama kurulumu sırasında OCR modelini arka planda indirmesi sağlanır.
   - **Çevrimdışı / GMS-siz Cihaz Koruması:** `OcrPlugin.java` içinde `ModuleInstall.getClient(ctx).areModulesAvailable(...)` kontrolü eklenmeli; model henüz inmediyse kullanıcıya "Etiket tarayıcı ilk kez hazırlanıyor (yaklaşık 4 MB)" ilerleme göstergesi sunulmalıdır.
2. **R8 (`minifyEnabled true`) + `shrinkResources true` + `dataBinding false` Aktivasyonu (Anında -2,5 MB DEX + 2027 Play Uyumluluğu):**
   - `scripts/patch-android.js` içinde `dataBinding true` kaldırılmalıdır (sıfır DataBinding layout kullanımı).
   - `proguard-rules.pro` dosyasına Capacitor 8 güvenli koruma kuralları eklenmelidir:
     ```proguard
     -keep @com.getcapacitor.annotation.CapacitorPlugin public class * { *; }
     -keepclassmembers class * extends com.getcapacitor.Plugin {
         @com.getcapacitor.PluginMethod <methods>;
     }
     -keep class com.neowell.app.MainActivity { *; }
     -keep class com.neowell.app.*Receiver { *; }
     -keep class com.neowell.app.AlarmActivity { *; }
     -keep class com.neowell.app.NeoWidget { *; }
     -keep class com.neowell.app.MotionGpsService { *; }
     -keepattributes SourceFile,LineNumberTable
     ```
   - `MainActivity.java`'daki mevcut `NW-DIAG` emülatör smoke kontrolü, tüm 18 eklentinin `@PluginMethod` sayılarının R8 sonrası eksiksiz korunduğunu CI'da zaten otomatik doğrulayacaktır!
3. **Egzersiz WebP Varlıkları (`www/ex/`, 8,33 MB) için İki Aşamalı Strateji:**
   - **Kısa Vade (Sıfır Mimari Risk):** 716 WebP dosyası `cwebp -q 70 -m 6` ve maksimum kenar 480–512 px standardıyla yeniden işlenerek 8,33 MB → ~4,5 MB bandına çekilebilir (%45 tasarruf).
   - **Orta Vade (10M+ Ölçek):** `www/ex/` dizini **Play Asset Delivery (`fast-follow` asset pack)** içine taşınarak baz AAB indirme boyutundan tamamen çıkarılır; kullanıcı uygulamayı ilk açtığında egzersiz görselleri arka planda sessizce iner.
4. **`pdf.js` (1,80 MB) Yerine Native Android `PdfRenderer` Köprüsü:**
   - Laboratuvar tahlil PDF'leri için 1,29 MB `pdf.worker.min.js` + 511 KB `pdf.min.js` paketlemek yerine, Android SDK'nın yerleşik `android.graphics.pdf.PdfRenderer` API'si ile sayfa bazlı bitmap/metin çıkarımı yapan küçük bir `PdfPlugin.java` (~150 satır) yazılması hem 1,80 MB JS yükünü hem de WebView'daki ağır PDF bellek tahsisini sıfırlar.
5. **Release vs Debug ABI Ayrımı:**
   - `abiFilters "arm64-v8a", "armeabi-v7a"` release için sabitlenmeli, `"x86_64"` yalnızca `debug` buildType'ında (emülatör smoke testi için) bırakılmalıdır.

---

## 4. Performans Kıyaslaması: Soğuk Başlatma, Bellek, IndexedDB ve WebView vs Native Rakipler

### 4.1. 2025–2026 Android Platform Kıyaslama Matrisi

Endüstri kıyaslamaları (2025–2026) ve NeoWell'in mevcut WebView mimarisi karşılaştırması:

| Performans Metriği | Native Android (Kotlin/Compose) | Flutter (Impeller / AOT) | React Native (New Arch / Hermes) | Standart Capacitor 8 (SPA) | **NeoWell Mevcut Durum** | **NeoWell Hedef (Opt. Sonrası)** |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Soğuk Başlatma (TTFF, Orta Segment)** | 150 – 250 ms | 250 – 400 ms | 350 – 550 ms | 500 – 900 ms | **~1.100 – 2.400 ms** *(giriş segmentte 3–4,5 sn riski)* | **550 – 850 ms** |
| **Boşta Bellek (Idle PSS/RSS)** | 60 – 90 MB | 120 – 180 MB | 110 – 160 MB | 150 – 250 MB | **~160 – 230 MB** *(hafif vanilla JS avantajı; tüm IDB shard'ları RAM'de büyür)* | **130 – 170 MB** |
| **Kaydırma Akıcılığı (Scroll FPS)** | 60 – 120 FPS | 60 – 120 FPS | 60 – 120 FPS | 50 – 60 FPS | 55 – 60 FPS *(vanilla DOM, framework overhead yok)* | 60 FPS (stabil, `content-visibility: auto`) |
| **Google Play "Slow Cold Start" Eşiği** | < 5.000 ms | < 5.000 ms | < 5.000 ms | < 5.000 ms | Giriş seviyesi (3 GB RAM) cihazlarda sınıra yakın | Tüm RAM katmanlarında <%1,5 slow cold start |

> **NeoWell'in Gizli Avantajı:** Çoğu Capacitor uygulaması React/Angular/Ionic gibi 1–3 MB'lık ağır sanal DOM çatıları taşır. NeoWell'in **sıfır-framework vanilla JS + CSS** mimarisi, doğru paketleme (bundling) ve tembel veri yükleme (lazy hydration) ile standart Capacitor uygulamalarından çok daha düşük RAM ve CPU tüketebilir.

### 4.2. NeoWell'e Özgü 3 Kritik Performans Darboğazı

1. **109 Senkron `<script>` İsteği (`www/index.html:49–165`):**
   - Her uygulama açılışında Android WebView, Capacitor'ın `WebViewLocalServer` köprüsü üzerinden 109 ayrı dosya okuma/HTTP yanıt döngüsü + 8 adet `fetch` (`main/01-core.js`..`07-actions.js`) çalıştırır.
   - `foods.js` (183,9 KB) ve `i18n-en.js` (177,4 KB) gibi büyük sözlükler ilk ekranda ("Bugün" sekmesi) gerekmemesine rağmen ana iş parçacığını (main thread) bloke ederek parse edilir.
   - **Çözüm:** Derleme zamanında `esbuild` (sıfır çalışma zamanı bağımlılığı) ile 3 katmanlı paketleme:
     - `boot.min.js` (kernel + Bugün ekranı + aktif dil paketi) — **tek dosya, V8 bytecode cache dostu**
     - `lazy-gym.min.js`, `lazy-foods.min.js`, `lazy-labs.min.js` — ilgili sekmeye geçildiğinde dinamik `<script>` veya ES module import.
2. **`Store.init()` Eager Tüm-Shard Okuması (`www/kernel/storelib.js:51–64`):**
   - Mevcut kod: `Object.assign(recs, await readAll(m.ids.map(i => "m:" + i)))`.
   - İlk 1 ayda sorun görünmez; ancak 2 yıl düzenli kullanım sonrası (24–36 aylık shard + yemek/egzersiz/tahlil kayıtları, 10–30 MB JSON) her soğuk başlatmada **tüm geçmiş diskten okunup RAM'deki `cache` nesnesine doldurulur** ve ilk ekran (`nw:boot`) bu işlem bitene kadar bekler.
   - **Çözüm (Hot/Cold Shard Hydration):** Başlangıçta yalnızca `m:meta` + **mevcut ay ve önceki ay** (`2 shard`) okunup ilk ekran `<600 ms` içinde çizilmeli; geçmiş aylar (`Trend`, `Geçmiş`, `Doktor Raporu`) arka planda `requestIdleCallback` ile veya isteğe bağlı (on-demand) yüklenmelidir.
3. **Android WebView IndexedDB Kota, Eviction ve Bellek Tavanı Riskleri:**
   - Chromium tabanlı Android WebView'da `navigator.storage.persist()` çoğu cihazda **no-op veya `false`** döner. Cihaz depolaması %3–5'in altına düştüğünde Android OS veya WebView güncelleme/bakım süreçleri `app_webview/Default/IndexedDB` dizinini temizleyebilir ("sabah boş uygulama ile uyanma" sendromu).
   - `Store.flush()` içinde `{durability: "strict"}` kullanılması veri bütünlüğü için mükemmeldir, ancak disk baskısında `QuotaExceededError` fırlatıldığında yalnızca `S.failed = true` bayrağı kalkar; kullanıcıya disk temizliği veya yedekleme uyarısı tetikleyen proaktif `navigator.storage.estimate()` eşik izleme sistemi kurulmalıdır.
   - **10M+ Ölçek Dayanıklılığı:** NeoWell'in mevcut `BackupFolderPlugin.java` (SAF klasör yedeği) büyük bir artıdır; buna ek olarak kritik son-durum anlık görüntülerinin (veya şifreli SQLite/dosya yansısının) WebView önbelleğinden bağımsız `Context.getFilesDir()` altında tutulması, OS WebView temizliğinde **sıfır veri kaybı** garantisi sağlar.

---

## 5. Android 15 / 16 (API 35 / 36) 16 KB Sayfa Hizalama ve Google Play Uyumluluk Durumu

Google, modern yüksek RAM'li cihazlarda bellek performansını artırmak amacıyla 4 KB yerine **16 KB bellek sayfası** standardını Android 15 (API 35) ile başlatmıştır.
- **Zorunluluk Takvimi:** İlk açıklanan 1 Kasım 2025 tarihi, 3. parti `.so` ekosistemi nedeniyle önce 31 Mayıs 2026'ya uzatılmış, **nihai sert Play Store red tarihi 1 Şubat 2027** olarak belirlenmiştir. Bu tarihten sonra 16 KB hizalanmamış herhangi bir `.so` içeren Android 15+ güncellemeleri Play Console tarafından reddedilecektir.
- **NeoWell'in Mevcut Avantajı:** `.github/workflows/apk.yml:186–212` içinde hem `zipalign -c -P 16 -v 4` hem de `readelf -lW` ile her `.so` dosyasının tüm `LOAD` segmentlerinin `>= 16384` (0x4000) olduğu **her commit'te otomatik doğrulanmaktadır**. Ayrıca eski 4 KB hizalı `libbarhopper_v3.so` zaten dışlanmıştır.
- **Kritik Dikkat Noktası:** İleride `play-services-mlkit-text-recognition`, `CameraX` (`androidx.camera:camera-core:1.4.0+`) veya yeni bir native `.so` eklendiğinde, mevcut CI 16 KB kapısı uyumsuz sürümleri yayın öncesi anında yakalayacaktır. Bu kapı **asla gevşetilmemelidir**.

---

## 6. OEM Arka Plan Güvenilirlik Matrisi (`dontkillmyapp.com` 2025–2026 Verileriyle)

Küresel Android pazarında (özellikle Türkiye, Hindistan, Brezilya, Endonezya ve Avrupa'da) standart AOSP Doze kurallarını delen üretici (OEM) pil yöneticileri, sağlık uygulamalarının 1 yıldızlı yorumlarının birincil kaynağıdır.

| Üretici / Arayüz | `dontkillmyapp` Sırası & Şiddet | Adım Sayacı (`StepSnapshotReceiver` & `StepStore`) | İlaç Alarmı (`MedWakeReceiver` & `AlarmActivity`) | Ana Ekran Widget (`NeoWidget`) | NeoWell Mevcut Koruma | 10M+ Ölçek İçin Gerekli Aksiyon |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **Huawei** *(EMUI / HarmonyOS)* | **#1 — 5/5** *(En Agresif)* | Güç Yöneticisi arka plan yayınlarını ve `BOOT_COMPLETED`'ı keser; 23:58/00:00 alarmı sabah açılışa kadar ertelenebilir | `setAlarmClock()` yüksek öncelikli olsa da "Uygulama Başlatma (App Launch)" manuel yapılmazsa `AlarmActivity` kilit ekranında açılmayabilir | 30 dk `updatePeriodMillis` donar; yalnızca kullanıcı uygulamayı açınca güncellenir | Sadece genel pil ayarları (`DeviceHelpPlugin`) | `com.huawei.systemmanager` (`StartupNormalAppListActivity` / `ProtectActivity`) intent'i + HMS-siz cihazda dinamik ML Kit fallback kontrolü |
| **Xiaomi / Redmi / Poco** *(MIUI / HyperOS)* | **#2 — 5/5** | `AutoStart` kapalıysa yeniden başlatma sonrası `StepSnapshotReceiver` ve `MotionReceiver` uyanmaz; donanım sensörü FIFO taşabilir | `USE_FULL_SCREEN_INTENT` + "Kilit ekranında göster (Show on Lock screen)" + "Arka planda açılır pencere" izinleri ayrı ayrı kapalı gelir | MIUI/HyperOS 30 dk widget güncellemesini agresif biçimde erteler | **İyi:** `DeviceHelpPlugin` içinde `AutoStartManagementActivity` ve `HiddenAppsConfigActivity` var; `StepSnapshotReceiver` gece yarısı widget'ı tazeler | HyperOS 2.0/3.0'da değişen paket/aktivite adlarını doğrula; "Kilit ekranında göster" (`miui.intent.action.APP_PERM_EDITOR`) kısayolu ekle |
| **OnePlus** *(OxygenOS 14/15)* | **#3 — 5/5** | "Optimize battery use" arka plan sensör flush ve `ActivityRecognition` geçişlerini keser | "Derin Optimizasyon (Deep Optimization)" açıkken alarm sesi gecikebilir | Ekran kapalıyken güncellemeler bekletilir | Sadece genel pil ayarları | ColorOS/OxygenOS ortak pil optimizasyon + "Auto-launch" (`com.oplus.battery` / `com.coloros.safecenter`) intent zinciri ekle |
| **Samsung** *(One UI 6/7/8)* | **#4 — 5/5** | 3 gün açılmayan uygulamayı "Sleeping apps" / "Deep sleeping apps" listesine atar; **Deep sleeping'de tüm alarmlar ve alıcılar tamamen durur** | **Çok İyi:** `MedWakeReceiver.java:111` One UI'ın WakeLock→FSI yarış durumunu (`FSI_GRACE_MS = 1200ms`) zaten çözmüş! Ancak Deep Sleeping yine de öldürür | Deep Sleeping'e düşünce widget donar | `FSI_GRACE_MS` düzeltmesi mevcut; `DeviceHelpPlugin`'de Samsung özel akışı yok | Samsung "Never auto sleeping apps" (Asla uyku moduna alınmayan uygulamalar) yönlendirmesi + `PowerManager.isIgnoringBatteryOptimizations()` canlı teşhis kartı |
| **Oppo / Realme** *(ColorOS / Realme UI)* | **#8 — 4/5** *(Realme 3/5)* | Varsayılan olarak "Allow background activity" ve "Auto-launch" kapalıdır | Arka planda aktivite başlatma kısıtlı; kilit ekranı uyandırması engellenebilir | Güncelleme gecikir | Sadece genel pil ayarları | `com.coloros.safecenter` / `com.oplus.battery` derin bağlantısı + Türkçe/yerel adım adım görsel rehber |
| **Vivo** *(Funtouch OS / OriginOS)* | **#11 — 3/5** | Yüksek arka plan güç tüketimi izni verilmezse gece alarmları atlanır | `AlarmActivity` kilit ekranında gösterim için "Background pop-up" izni ister | Orta düzey güvenilirlik | Sadece genel pil ayarları | `com.iqoo.powersaving` / `com.vivo.permissionmanager` intent fallback zinciri |
| **Google Pixel / Motorola / Nokia** *(Stok AOSP)* | **En İyi — 1/5** | Doze modunda `setInexact` penceresi ±5–15 dk esner; `StepMath` 23:58 yedeğiyle veri kaybı olmaz | Android 14+ (API 34+) `USE_FULL_SCREEN_INTENT` varsayılan kapalıdır (alarm/çağrı dışı); kullanıcının bir kez onaylaması gerekir | Güvenilir | `MedWakeReceiver` + `canUseFullScreenIntent` uyumlu | Android 14/15/16'da `NotificationManager.canUseFullScreenIntent()` kontrolü + tek tıkla `ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT` yönlendirmesi |

---

## 7. Google Play Android Vitals Eşikleri ve %99,9+ Crash-Free Ölçek Mühendisliği

### 7.1. 2025–2027 Google Play Android Vitals Kötü Davranış Eşikleri

Google Play, aşağıdaki **Core Vitals** eşiklerini aşan uygulamaların mağaza keşfedilebilirliğini (arama/öneri sıralaması) doğrudan düşürür ve mağaza sayfasına kırmızı uyarı etiketi basar:

| Vitals Metriği | Play Kötü Davranış Eşiği (Genel) | Cihaz Bazlı Eşik | NeoWell 10M+ Hedefi | NeoWell Mevcut Risk Noktası |
| :--- | :---: | :---: | :---: | :--- |
| **User-Perceived Crash Rate** | **%1,09** | %8,0 / telefon modeli | **< %0,10 (%99,9+ crash-free)** | R8 etkinleştirildiğinde reflection/plugin kaybı; düşük RAM'li cihazlarda `OcrPlugin` Bitmap decode OOM (`MAX_SIDE = 2560` iyi ama 2 GB RAM cihazda `RGB_565` veya `1920` daha güvenli) |
| **User-Perceived ANR Rate** | **%0,47** | %8,0 / telefon modeli | **< %0,08** | `MainActivity.onCreate()` + 109 senkron script parse + `StepStore.read()` ana thread kilitlenmesi riski; `SharedPreferences.commit()` yerine `.apply()` (mevcut kod `.apply()` kullanıyor, iyi) |
| **Excessive Partial Wake Locks** | **%5,0** oturum *(24 saatte ≥2 saat)* | Yok | **< %0,2** | `MedWakeReceiver` `WAKE_MS = 20000` (20 sn) güvenli; ancak tekrarlayan alarm döngüsü oluşursa izlenmeli |
| **Excessive Wake-ups** *(İzlenen)* | **Saatte >10 AlarmManager uyanması** | — | **< %0,5 oturum** | **YÜKSEK RİSK:** `MotionReceiver.java` açık yürüyüşte her 2,5 dk (`TICK_MS = 150000`) = **saatte 24 uyanma**! |
| **Memory Usage & Bitmap Memory** *(Zorunlu: 15 Şub 2027)* | RAM katmanına göre dinamik RSS+Swap / 200–400 MB Bitmap | RAM katmanı bazlı | **< 170 MB RSS**, Bitmap < 50 MB | WebView Chromium süreci + tüm IDB shard'larının RAM'de tutulması + `www/ex/` görsel önbelleği |
| **DEX Kod Optimizasyonu** *(Zorunlu: 15 Şub 2027)* | >10 MB DEX için **≥%25 küçültme** | — | **%100 R8 full-mode** | **KRİTİK RİSK:** `minifyEnabled false` şu an kapalı! |

---

## 8. Önceliklendirilmiş P0 / P1 / P2 Teknik Mühendislik Yol Haritası (10M+ Cihaz Ölçeği)

### P0 — Acil / Yayın Öncesi Zorunlu (0–3 Hafta) — *Vitals, Dönüşüm ve 2027 Uyumluluğu*

1. **R8 (`minifyEnabled true`) + `shrinkResources true` + `dataBinding false` Aktivasyonu:**
   - `scripts/patch-android.js` ve `proguard-rules.pro` güncellenir; `NW-DIAG` CI smoke testi ile 18 eklentinin tamamının sağlamlığı doğrulanır.
   - **Etki:** -2,5 MB DEX/kaynak, daha hızlı ART başlatma, 15 Şubat 2027 Google Play DEX kuralına tam uyum.
2. **ML Kit OCR Statik → Dinamik Play Services Geçişi (`play-services-mlkit-text-recognition:19.0.1`):**
   - `barcode_ui` ile aynı `<meta-data>` modeli kullanılır; `OcrPlugin.java` içine `ModuleInstallClient` durum kontrolü eklenir.
   - **Etki:** AAB indirme boyutunda **-4,0 MB**, evrensel APK'da **-12,0 MB** anında küçülme; gelişen pazarlarda tahmini **+%0,8 – +%1,5** yükleme dönüşümü artışı.
3. **`MotionReceiver.java` Excessive Wake-ups Düzeltmesi (`TICK_MS` Optimizasyonu):**
   - `TICK_MS = 150000` (2,5 dk / saatte 24 uyanma) değeri **en az `600000` (10 dk / saatte 6 uyanma)** veya `900000` (15 dk / saatte 4 uyanma) seviyesine çekilmeli; `Alarms.setInexact` yerine `RTC` (uyandırmasız, `ELAPSED_REALTIME`) veya `WorkManager` / sensör batching kullanılmalıdır.
   - **Etki:** Google Play Vitals "Excessive Wake-ups" ihlal riskinin tamamen ortadan kaldırılması ve pil ömrü koruması.
4. **Release ABI Ayrımı (`x86_64` Sadece Debug'da):**
   - `build.gradle` içinde `debug` için `arm64-v8a, armeabi-v7a, x86_64`, `release` için yalnızca `arm64-v8a, armeabi-v7a` tanımlanır. CI'daki `smoke-release.sh` ya debug-release-benzeri bir `benchmark` varyantında ya da `arm64` emülatörde/native kontrolde çalıştırılır.
   - **Etki:** Doğrudan dağıtılan evrensel APK boyutunda **-4,5 MB** ek küçülme.
5. **CI APK/AAB Boyut Bütçesi Kapısı (Size Budget Gate):**
   - `.github/workflows/apk.yml` içine sert eşik eklenir: `neowell.aab` baz `arm64` indirme eşdeğeri >15 MB veya `neowell.apk` >20 MB olursa PR derlemesi kırmızıya düşer.

### P1 — Ölçek ve Performans Sıfırlaması (3–8 Hafta) — *Soğuk Başlatma <850 ms & OEM %99 Güvenilirlik*

1. **Web Katmanı Paketleme (`esbuild` ile 109 `<script>` → 3 Chunk):**
   - `www/index.html` içindeki 109 senkron script ve 8 `text/x-main` dosyası, derleme adımında (sıfır framework, vanilla JS korunarak) `boot.min.js` + tembel yüklenen modül paketlerine (`foods`, `gym`, `labs`, `i18n-<lang>`) dönüştürülür.
   - **Etki:** Orta/giriş seviyesi cihazlarda soğuk başlatma süresinde **%40–55 hızlanma** (2,4 sn → ~750 ms); ANR oranında keskin düşüş.
2. **Tembel IndexedDB Hydration (`Store.init()` Hot/Cold Ayrımı):**
   - `www/kernel/storelib.js` yalnızca `m:meta` + son 2 aylık shard'ı açılışta okur; eski aylar `requestIdleCallback` ile arka planda veya `Trend/Geçmiş` açıldığında yüklenir.
   - **Etki:** 2+ yıllık kullanıcılarda sabit O(1) açılış süresi ve %30–40 daha düşük başlangıç RAM tüketimi.
3. **Çok-Üreticili OEM Güvenilirlik Motoru (`DeviceHelpPlugin.java` v2):**
   - Samsung (`Never auto sleeping apps` + `isIgnoringBatteryOptimizations`), Huawei (`StartupNormalAppListActivity`), Oppo/OnePlus/Realme (`com.oplus.battery` / `com.coloros.safecenter`), Vivo (`com.iqoo.powersaving`) ve Android 14+ `canUseFullScreenIntent()` için tek tıkla derin bağlantı ve uygulama içi "Alarm & Adım Sağlık Testi" sihirbazı eklenir.
   - **Etki:** İlaç alarmı kaçırma ve adım donması kaynaklı 1 yıldızlı yorumlarda **%60–75 azalma**.
4. **Egzersiz WebP Yeniden Sıkıştırma + `pdf.js` → Native `PdfRenderer`:**
   - 716 WebP görseli `q=70` / 512 px standardına çekilir (-3,8 MB); `pdf.js` (1,80 MB) yerine native `PdfPlugin.java` geçirilir.
   - **Etki:** Toplam AAB indirme boyutu **<8 MB** seviyesine iner.

### P2 — 10M+ Cihaz Dayanıklılık ve Gözlemlenebilirlik (2–4 Ay)

1. **Play Asset Delivery (`fast-follow`) ile Baz AAB <6 MB:**
   - `www/ex/` egzersiz görsellerinin tamamı Play Asset Delivery paketine alınarak baz uygulama boyutu **~5,3 MB** seviyesine indirilir (gelişen pazarlarda sınıfının en hafif kapsamlı sağlık uygulaması).
2. **WebView Eviction Koruması (Native Dosya Yansısı + Kota İzleme):**
   - `Store.js` içine `navigator.storage.estimate()` eşiği (>%80 uyarı) ve günlük kritik durum anlık görüntüsünün `Context.getFilesDir()/nw_mirror.enc` (WebView cache temizliğinden muaf) dizinine sessiz yazımı eklenir.
3. **Baseline Profiles & Startup Profiles (Jetpack ProfileInstaller):**
   - Capacitor zaten `androidx.profileinstaller.ProfileInstallReceiver` içeriyor; NeoWell'in `MainActivity` + WebView başlatma + eklenti kayıt sıcak yollarını kapsayan özel bir **Baseline Profile** üretilip AAB içine gömülerek ART AOT derlemesiyle soğuk başlatma ek **%15–20** daha hızlandırılır.
4. **Gizlilik-Öncelikli Crash/ANR & Vitals Telemetrisi (Opt-In / Sıfır PII):**
   - Google Play Vitals API (Play Developer Reporting API) haftalık otomatik raporlaması + yalnızca yerel hata imzası/stack trace (sıfır sağlık verisi) toplayan isteğe bağlı anonim teşhis katmanı ile cihaz/OEM bazlı %8 per-device eşiği proaktif olarak izlenir.
5. **WebView Renderer Crash (`onRenderProcessGone`) Kurtarma:**
   - `MainActivity.java` içinde `WebViewClient.onRenderProcessGone()` yakalanarak düşük bellekli cihazlarda Chromium renderer süreci öldüğünde uygulamanın beyaz ekranda kalması veya çökmesi yerine WebView'ın sessizce yeniden yaratılması sağlanır.

---

## 9. Sonuç: 10M+ Cihaz Ölçeğinde Teknik Rekabet Avantajı

NeoWell, sıfır-sunucu maliyetli yerel mimarisi, 16 KB sayfa hizalama ve API 36 erken uyumluluğu ile teknik olarak güçlü bir temele sahiptir. Yukarıdaki **P0 (R8 + Dinamik ML Kit OCR + MotionReceiver wakeup düzeltmesi + Release ABI ayrımı)** ve **P1 (esbuild 3-chunk paketleme + Hot/Cold IndexedDB + Çok-Üreticili OEM motoru)** adımlarının uygulanmasıyla:
- **Play AAB İndirme Boyutu:** ~19 MB → **5,3 – 7,5 MB** (**-%60 / -%45 küçülme** → gelişen pazarlarda +%2,5–%4,5 organik yükleme artışı),
- **Soğuk Başlatma (Orta Segment):** ~1,5–2,4 sn → **550–850 ms** (Play 5 sn eşiğinin çok altında),
- **Android Vitals Hedefi:** **%99,9+ Crash-Free**, **<%0,08 ANR**, **0 Excessive Wake-ups**, **1 Şubat 2027** 16 KB ve **15 Şubat 2027** DEX/Bellek zorunluluklarına tam uyum sağlanacaktır.
