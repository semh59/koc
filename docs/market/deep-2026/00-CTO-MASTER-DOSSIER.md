# NeoWell — CTO Master Global Domination Dossier (2026)

> **Hazırlayan:** CTO Ofisi — 6 Uzman Araştırma Takımının (Takım A–F) Konsolide Raporu  
> **Kapsam:** NeoWell'in **tüm ekranları, tüm modülleri, 29 Android Java eklentisi, veritabanları, monetizasyon, ASO ve derleme mimarisi** — 40+ küresel kategori liderine karşı kod satırı düzeyinde kıyaslama  
> **Toplam Araştırma Hacmi:** 6 uzmanlık dosyası, **2.119 satır (~274 KB)** derin analiz  
> **Hedef:** Hesapsız, reklamsız, cihaz-içi gizlilik odaklı, 4,8★+ puanlı ve **10M+ küresel Android indirmesine** ulaşan dünyanın #1 sağlık & fitness APK/AAB uygulaması

---

## 1. Yönetim Kurulu Özeti: NeoWell Gerçekte Nerede?

Altı bağımsız araştırma ekibinin kaynak kod ve 2025–2026 pazar verileri üzerindeki denetimi tek bir net gerçeği ortaya koymuştur:

- **Çekirdek Mühendislik ve Klinik Güvenlik (8,5–9,2 / 10):** NeoWell; 600.000 iterasyonlu PBKDF2-SHA256 + AES-256-GCM şifreli yedekleme, 30 günlük giden ağ defteri (`NetLog`), sıfır-PII ve sıfır-tıbbi-yorum (non-SaMD) klinik korumaları, Doppler GPS ile tek koordinat saklamadan adım uzunluğu öğrenen `MotionGpsService.java`, DP plaka/ısınma hesaplayıcı, adaptif TDEE (Hacker's Diet EWMA + OLS), USDA kökenli kalori belirsizlik aralığı (`[lo, hi]`) ve 500-alarm bütçeli OEM ilaç alarm motoruyla **teknik dürüstlük ve gizlilik açısından Android ekosisteminin zirvesindedir.**
- **Küresel Ölçek, Büyüme, Veri Derinliği ve Mağaza Hazırlığı (4,6–6,8 / 10):** Buna karşılık **Google Play yayınını doğrudan bloke edecek 2 teknik açık (Billing v7.1.1 ve `MotionReceiver` wakeup sınırı)**, **ABD FDA etiket OCR hatası**, **canlı antrenman içi İngilizce egzersiz arama bug'ı (`gym.js:429`)**, **Türkçe sabitlenmiş widget/QuickLib/Ramazan koordinatları**, **özel alışkanlık (Custom Habits) eksikliği**, **sıfır viral paylaşım döngüsü** ve **%77'si boşa harcanan Play Store başlığı** giderilmeden küresel 10M+ ölçeğine çıkmak mümkün değildir.

### 1.1. 6 Alan Konsolide Skor Kartı (NeoWell vs. Küresel Kategori Liderleri)

| Takım | Uzmanlık Alanı | NeoWell Ort. | Kategori Liderleri Ort. | Fark | En Güçlü Yanı | En Kritik Açığı (P0) | Derin Dosya |
| :---: | :--- | :---: | :---: | :---: | :--- | :--- | :--- |
| **A** | Core UX, Onboarding, Bugün, Alışkanlık, Su, Kilo, Oruç, Ramazan, Uyku, Mood, Widget, i18n | **6,8 / 10** | **9,1 / 10** | -2,3 | Kilo/EWMA (8,8), Ramazan (8,6), Bugün (8,4) | Custom Habits yok (2,5), `NeoWidget.java` TR sabit, `ramadanlib.js` TR kilitli | [01-core-ux-onboarding-retention.md](01-core-ux-onboarding-retention.md) *(443 satır)* |
| **B** | Beslenme, Gıda DB, Arama, Hızlı Metin, Ses, Barkod, OCR, Tarifler, Haftalık Menü | **5,8 / 10** | **9,0 / 10** | -3,2 | Etiket OCR (7,4), `[lo,hi]` yağ aralığı, ücretsiz barkod | ABD FDA porsiyon OCR hatası, `QuickLib` %100 TR, `foods.js` 1,04 porsiyon, Menü öğün-tipi körlüğü | [02-nutrition-food-ocr-menu.md](02-nutrition-food-ocr-menu.md) *(356 satır)* |
| **C** | Salon (Gym), 368 Egzersiz, Kas Haritası, Programlar, Rehberli Mod, Kardiyo, Adım, Motion, HC | **6,8 / 10** | **9,2 / 10** | -2,4 | Gym Logger/DP/Progresyon (8,2), Adım (8,1), Motion (7,8) | `gym.js:429` EN arama bug'ı, Health Connect yazma yok (4,6), Wear OS & viral PNG kart yok | [03-gym-exercises-guided-motion.md](03-gym-exercises-guided-motion.md) *(452 satır)* |
| **D** | İlaçlar, Hayati Değerler, Tahlil, Döngü, Nabız, Ölçü, Foto, İçgörü, Geçmiş, Gizlilik & FHIR | **8,1 / 10** | **8,8 / 10** | -0,7 | Gizlilik/Şifreleme/FHIR (9,2), İçgörüler (8,6), İlaçlar (8,5) | `USE_FULL_SCREEN_INTENT` Play inceleme videosu, Kriz 112/acil çağrı kısayolu, `MAXM=20`, HC BP/Glukoz | [04-health-clinical-privacy-data.md](04-health-clinical-privacy-data.md) *(318 satır)* |
| **E** | Monetizasyon, Google Play Billing, 12 Ülke PPP Fiyatlandırma, Viral Büyüme & ASO | **4,2 / 10** | **9,0 / 10** | -4,8 | Sıfır-login Play Billing mimarisi, sıfır-PII `ShareCard` | **Billing Library 7.1.1 (P0 Play reddi)**, `PENDING` yok, saf bağış modeli (15x gelir kaybı), 7/30 başlık | [05-monetization-pricing-growth-aso.md](05-monetization-pricing-growth-aso.md) *(310 satır)* |
| **F** | Android Mimarisi, APK/AAB Boyutu, Soğuk Başlatma, Android Vitals, OEM & 10M+ Ölçek | **7,1 / 10** | **9,2 / 10** | -2,1 | 29 native Java eklentisi, API 36 + 16 KB kapısı | **`MotionReceiver` 24 wakeup/saat (Vitals riski)**, R8 kapalı, statik ML Kit (AAB 19 MB → 5–7 MB), 109 script | [06-technical-android-apk-performance.md](06-technical-android-apk-performance.md) *(240 satır)* |
| **—** | **GENEL KÜRESEL HAZIRLIK ORTALAMASI** | **6,5 / 10** | **9,05 / 10** | **-2,55** | **Mühendislik + Gizlilik + Sıfır Paywall** | **Play Blocker'ları + Global Veri/i18n + Viral/Plus Motoru** | **Toplam: 2.119 satır** |

---

## 2. 2025–2026 Pazarında NeoWell'in Ele Geçirebileceği 3 Tarihi Fırsat

Araştırma takımları, rakiplerin 2025–2026 yıllarında yaptığı stratejik hataların NeoWell'in konumlandırmasına ("Hesapsız · Reklamsız · Veriler Telefonda · Çekirdek Ücretsiz") doğrudan milyonlarca organik kullanıcı taşıyabileceğini kanıtladı:

1. **Medisafe 2026 Paywall İsyanı (Takım D):** Medisafe, 1 Ocak 2026 itibarıyla ABD dışındaki ücretsiz planı fiilen kapattı ve ücretsiz katmanı **maksimum 2 ilaçla** sınırladı (\$39,99/yıl). NeoWell'in sınırsız/ücretsiz, tam ekran alarmlı, OEM tanılamalı ve Ramazan uyumlu ilaç modülü (8,5/10) bu göçün doğal hedefidir.
2. **Flo Health & Meta \$56 Milyon Gizlilik Kararı (Takım D):** Kaliforniya federal jürisinin Ağustos 2025'te Meta'yı üreme sağlığı verisi toplamakla kusurlu bulması ve \$56M uzlaşma süreci, "sıfır sunucu, sıfır hesap, cihaz içi" döngü ve sağlık takibini ana akım talebe dönüştürdü.
3. **Mealime 21 Ekim 2026 Kapanışı (Takım B):** Albertsons'ın Mealime'ı kalıcı olarak kapatıp kullanıcı verilerini dışa aktarım hakkı vermeden silmesi, ABD dışındaki yüz binlerce yemek planlama kullanıcısını sahipsiz bıraktı. NeoWell'in yerel + PDF/TXT dışa aktarımlı haftalık menü ve alışveriş listesi modülü öğün-tipi ve filtrelerle güçlendirildiğinde bu kitleyi doğrudan yakalayabilir.

---

## 3. Top 12 P0 Yayın Engeli & Pazar-Kıran Aksiyon (Öncelik Sırasıyla)

| # | Alan | Kritik Bulgu (Koddan Doğrulanan) | Etki | Somut Mühendislik Aksiyonu |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **Play Billing (E)** | `scripts/patch-android.js:154` → `billing:7.1.1`; `BillingPlugin.java` `PENDING` ve `acknowledge` retry işlemiyor. | **Play Console AAB reddi (Ağustos/Kasım 2026)** + Hindistan UPI / Brezilya PIX / Meksika OXXO gelir kaybı + 3 gün sonra otomatik iade. | `billing:8.0.0+` geçişi, `enableAutoServiceReconnection()`, `PurchaseState.PENDING` desteği, exponential backoff `acknowledge` retry ve `appStateChange` (resume) senkronizasyonu. |
| **2** | **Android Vitals (F)** | `MotionReceiver.java` `TICK_MS = 150000` (2,5 dk) — kaçırılan EXIT'te **24 wakeup/saat**. | Google Play **>10 wakeup/saat** (Excessive Wake-ups) cezası ve mağaza sıralama düşüşü. | `TICK_MS`'i 10–15 dk aralığına çek veya `AlarmManager` yerine `WorkManager` / `ActivityRecognition` geçişine dayalı düşük uyanmalı doğrulama uygula. |
| **3** | **AAB/APK Boyutu (F)** | `minifyEnabled false`, `dataBinding true`, statik `mlkit:text-recognition:16.0.1`, release'de `x86_64`. | AAB ~19 MB / APK ~32,6 MB → gelişen pazarlarda **-%2,5 ile -%4,5** organik kurulum kaybı + 2027 R8 zorunluluğu. | `minifyEnabled true` + `shrinkResources true` + `dataBinding false` + `play-services-mlkit-text-recognition:19.0.1` + debug-only `x86_64` → **AAB ~5,3–7,5 MB**. |
| **4** | **ABD Etiket OCR (B)** | `labellib.js` / `ocrui.js` tüm etiketleri `100 g` varsayıyor (`u:[["100 g",100]]`). | ABD FDA per-serving etiketlerinde **2x–4x kalori hatası** (ABD pazarında 1★ garantili). | `Serving size` / `Per serving` ayrıştırıcısı ekle; `per100g` vs `perServing` otomatik algıla ve kullanıcıya 1 dokunuşla geçiş sun. |
| **5** | **Canlı Antrenman EN Bug (C)** | `gym.js:429` (`gPickHtml`) hâlâ `tr(e.n).includes(q)` kullanıyor, `EX_GLOBAL.matches` çağırmıyor. | Global kullanıcı canlı antrenman sırasında İngilizce egzersiz arayamıyor ("Bench Press" sonuçsuz). | `gym.js` içinde egzersiz arama ve başlık gösterimini `EX_GLOBAL` üzerinden geçir; E2E testi ekle. |
| **6** | **Widget & Ramazan Global (A)** | `NeoWidget.java` & `nw_widget.xml` Türkçe sabit; `ramadanlib.js` Türkiye koordinatlarına (`inTurkey`, `UTC+3`) kilitli; `habitui`/`ramadanui`/`quickui` ham TR metinler içeriyor. | Global Android kullanıcıları İngilizce/Arapça/İspanyolca ana ekranda Türkçe widget görüyor; Türkiye dışındaki 1,8 milyar Müslüman Ramazan modunu kullanamıyor. | `NeoWidget.java` için `values-{en,es,de,fr,pt,ar}` string kaynakları; `ramadanlib.js`'e global enlem/boylam + yerel saat dilimi desteği; kalan tüm UI modüllerinde `T()` sarımı. |
| **7** | **Beslenme NLP & Menü (B)** | `quicklib.js` %100 Türkçe sözlüklü; Sesli arama `QuickLib`'e bağlı değil; `MYFOODS_MAX = 200`; `menulib.js` kahvaltı/ana öğün ayrımı yapmıyor. | Global kullanıcı sesli/hızlı metinle öğün giremiyor; aktif barkod kullanıcısı 200 üründe tıkanıyor; haftalık menü kahvaltıya kuru fasulye koyuyor. | Çok dilli `QuickLib` (EN/ES/DE/FR/PT/AR) + Ses → `QuickLib.parse` bağlantısı + `MYFOODS_MAX = 2000` + `recipelib.js` öğün/diyet etiketleri + `menulib.js` öğün-tipi filtresi. |
| **8** | **Etik NeoWell Plus & PPP (E)** | `BillingLib.isPlus` şu an 0 özellik açıyor (saf bağış: ~%0,35 dönüşüm, RPI `$0,028`). | Gelir potansiyelinin %93'ü kaybediliyor; 12 ülkede otomatik kur çevirimi dönüşümü öldürüyor. | Çekirdek %100 ücretsiz kalacak şekilde **Etik Plus** (sınırsız özel tema/ikon, gelişmiş Hekim PDF & CSV/FHIR dışa aktarım, sınırsız özel alışkanlık/şablon, derin istatistik/N-of-1) + **12 ülke PPP fiyat matrisi** + 7 gün ücretsiz deneme + `priceAmountMicros` tasarruf rozeti (hedef RPI `$0,42`, **15x artış**). |
| **9** | **Play Store ASO & Politika (E, D)** | `docs/store-listing.md` başlığı 7/30 karakter (`NeoWell`), EN açıklama *"700+ Turkish dishes"* diyor; `USE_FULL_SCREEN_INTENT` ve Health Apps beyanı için inceleme videosu gerekli. | Organik arama keşfi %70+ kayıp; EN mağaza dönüşümü çöküyor; Play incelemede ret riski. | 7 dilde 30 karakterli yüksek hacimli başlıklar, global İngilizce mağaza metni, `ReviewPlugin.java` (Play In-App Review API) ve Play Console Sağlık/FSI inceleme paketi. |
| **10** | **Özel Alışkanlıklar & Retention (A)** | Custom Habits tamamen yok (2,5/10); Onboarding modül seçimini D1'e erteliyor; D0 "Aha!" anı zayıf. | D7 (%9) → D30 (%3–4) tutundurma kaybı. | `habitlib.js` içine özel alışkanlık motoru (otomatik sağlık tamamlama + suçluluk yaratmayan seri koruması) + 4 mikro-adımlı onboarding + D0 modül seçimi. |
| **11** | **Viral Paylaşım & Ekosistem (C, E)** | `sharecard.js` sadece düz 1080×1080 kutu; antrenman/kas haritası şeffaf PNG Story kartı yok; Health Connect yalnızca salt-okunur 3 metrik (4,6/10). | Organik viral katsayı (K-factor) ≈ 0; sporcular Hevy/Strava'dan kopamıyor. | 9:16 dikey IG/TikTok/WhatsApp Stories + şeffaf PNG antrenman/PR/kas haritası paylaşım kartı + `HealthPlugin.java` `WRITE_EXERCISE` / `READ_WEIGHT` / `READ_BP` / `READ_GLUCOSE` + Strong/Hevy CSV dışa aktarım. |
| **12** | **Soğuk Başlatma & OEM Güvenilirlik (F, D)** | 109 ayrı `<script>` etiketi + `Store.init()` tüm geçmiş shard'ları açılışta RAM'e alıyor; `DeviceHelpPlugin` yalnızca Xiaomi destekliyor; Kriz kutusunda tek tık acil arama yok. | Giriş seviyesi cihazlarda 2,5–4,5 sn soğuk başlatma; Samsung/Huawei/Oppo/Vivo'da alarm kaçırma riski. | `esbuild` bundle (2–3 chunk) + sıcak/soğuk IndexedDB shard (son 90 gün anında, eski veriler lazy) + 5 OEM deep-link + Kriz kutusu `tel:112`/yerel acil çağrı kısayolu. |

---

## 4. 90 Günlük CTO İcra Yol Haritası (3 Sprint)

### Sprint 1 — Play Store Yayın Blocker'ları, Kritik Hatalar & AAB Küçültme (Hafta 1–3)
*Hedef: Play Console'dan tek seferde onay alan, <8 MB AAB boyutlu, Android Vitals yeşil, sıfır kritik hatalı global çekirdek.*
1. **Billing Library 8.0.0+ & `PENDING` / `acknowledge` Retry** (`scripts/patch-android.js`, `assets/android/BillingPlugin.java`, `www/modules/billing/billingui.js`).
2. **`MotionReceiver.java` Wakeup Düzeltmesi** (saatte <4 uyanma) + **R8 (`minifyEnabled true`) + Dinamik ML Kit OCR (`play-services-mlkit-text-recognition`) + Debug-only `x86_64`**.
3. **Kritik Fonksiyonel Düzeltmeler:**
   - `labellib.js` / `ocrui.js` ABD FDA per-serving ayrıştırıcısı.
   - `gym.js:429` canlı antrenman `EX_GLOBAL` İngilizce arama düzeltmesi.
   - `NeoWidget.java` & `nw_widget.xml` 7 dil i18n + `ramadanlib.js` global koordinat/saat dilimi desteği.
   - `vitalsui.js` kriz kutusu tek tık acil çağrı kısayolu + `medlib.js` `MAXM: 20 → 50`.
4. **Mağaza & Politika Hazırlığı:** `docs/store-listing.md` 30-karakterli 7 dil ASO başlıkları + global EN metin + `ReviewPlugin.java` (In-App Review API).

### Sprint 2 — Global Ürün Eşitliği: Beslenme, Alışkanlıklar, Gym & Klinik Ekosistem (Hafta 4–7)
*Hedef: Her kategoride skor ortalamasını 6,5 → 8,5+ seviyesine çıkarmak.*
1. **Beslenme Sıçraması:** `food-global.js` kapsamını 269 → 861 (%100) + çoklu porsiyon (ortalama 1,04 → 3,0+) + çok dilli `QuickLib` + Ses → `QuickLib.parse` + `MYFOODS_MAX = 2000` + USDA Branded Food DB hibrit barkod fallback + `menulib.js` kahvaltı/öğle/akşam & diyet etiketleri (Mealime mültecileri için).
2. **Retention Motoru:** Özel Alışkanlıklar (`Custom Habits`), 4 mikro-adımlı onboarding + D0 modül seçimi, içecek hidrasyon katsayıları, kilo ara hedefleri (milestones), aralıklı oruç metabolik fazları, uyku/ruh hali trend grafikleri.
3. **Gym & Health Connect:** `HealthPlugin.java` çift yönlü yazma (`WRITE_EXERCISE`, `READ_WEIGHT`, `READ_BLOOD_PRESSURE`, `READ_BLOOD_GLUCOSE`), ikincil kas katsayıları (`0.5`), Strong/Hevy CSV dışa aktarım, 15+ hazır program & 30 günlük ev akışları.
4. **Performans & OEM:** `esbuild` 2–3 chunk paketleme, `Store.init()` 90 günlük sıcak shard + lazy geçmiş, `DeviceHelpPlugin.java` Samsung/Huawei/Oppo/OnePlus/Vivo derin bağlantıları.

### Sprint 3 — Viral Büyüme, Etik Plus Monetizasyon & 10M+ Ölçek (Hafta 8–12)
*Hedef: Organik viral döngü (K-factor >0,25), %2,2–3,5 Etik Plus dönüşümü, 4,8★+ mağaza puanı.*
1. **Etik NeoWell Plus Lansmanı:** 12 ülke PPP fiyat matrisi (Tier 1/2/3), 7 günlük ücretsiz deneme, `priceAmountMicros` tasarruf rozeti, aylık/yıllık/ömür boyu hibrit ödeme ekranı.
2. **ShareCard v2 (Viral Motor):** 9:16 dikey Instagram/TikTok/WhatsApp Stories + şeffaf PNG antrenman/PR/kas haritası kartları + 7/14/30/100 gün seri başarı tetikleyicileri + Play Store QR/kısa link.
3. **Küresel Büyüme & Medya:** Bölgesel mutfak paketleri (ABD, AB, Hindistan, LatAm, MENA, Doğu Asya), Medisafe/Mealime/Flo geçiş rehberleri, Wear OS hafif bilek eşlikçisi (faz 2).

---

## 5. Tüm Uzmanlık Dossiers Dizini (`docs/market/deep-2026/`)

| Dosya | Takım | Kapsam | Satır |
| :--- | :---: | :--- | :---: |
| [01-core-ux-onboarding-retention.md](01-core-ux-onboarding-retention.md) | **Takım A** | Onboarding, Bugün, Özel Alışkanlıklar, Su, Kilo/EWMA, Oruç, Ramazan, Uyku, Mood, Widget, a11y, i18n | 443 |
| [02-nutrition-food-ocr-menu.md](02-nutrition-food-ocr-menu.md) | **Takım B** | 861 Besin DB, Arama, Hızlı Metin, Ses, OFF Barkod, ML Kit Etiket OCR, Tarifler, Haftalık Menü, 7 Bölge Mutfağı, Mealime Fırsatı | 356 |
| [03-gym-exercises-guided-motion.md](03-gym-exercises-guided-motion.md) | **Takım C** | Gym Logger, 368 Egzersiz, Kas Haritası, Programlar, Rehberli Mod, Kardiyo, Adım Sayar, Auto-Motion/GPS, Health Connect | 452 |
| [04-health-clinical-privacy-data.md](04-health-clinical-privacy-data.md) | **Takım D** | İlaçlar & Alarm, Tansiyon/Şeker, Tahlil/PDF, Adet Döngüsü, Kamera Nabız, Ölçüler, Fotoğraflar, İçgörüler/N-of-1, Geçmiş, Gizlilik/FHIR | 318 |
| [05-monetization-pricing-growth-aso.md](05-monetization-pricing-growth-aso.md) | **Takım E** | Google Play Billing v8, Etik Plus Sınırı, 12 Ülke PPP Matrisi, ShareCard v2, In-App Review, 7 Dil ASO, 0→10M+ Büyüme | 310 |
| [06-technical-android-apk-performance.md](06-technical-android-apk-performance.md) | **Takım F** | APK/AAB Boyut Küçültme (19→5–7 MB), R8, Dinamik ML Kit, Cold Start (109 script → esbuild), Android Vitals Wakeup, 16 KB/API 36, OEM Matrisi | 240 |
