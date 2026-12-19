# Bağımsız QA Denetim Raporu #4: Faturalandırma (Billing), Gizlilik/Kilit, Yedek/İçe Aktarma, Ayarlar, İlk Kurulum ve Android Native

**Denetim Tarihi:** 2026-12-19  
**Kapsam:** `www/modules/billing/`, `www/modules/data/`, `www/main/`, `www/kernel/`, `assets/android/`, `android/app/`  
**Yöntem:** Salt-okunur kaynak kod incelemesi + mevcut test paketinin çalıştırılması + Node.js ile programatik uç durum (edge-case) doğrulamaları.

---

## Yönetici Özeti

| Önem Derecesi | Bulgu Sayısı | Öne Çıkan Riskler |
|---|---:|---|
| **P0 (Kritik)** | **3** | `android/`–`assets/android/` senkron kopukluğu (`BillingPlugin` eksik); çevrimdışı/geçici Play hatasında Plus hakkının silinmesi; abonelik (`SUBS`) `offer == null` durumunda `BillingFlowParams` çökmesi |
| **P1 (Yüksek)** | **6** | Billing `ensureClient` yarış durumu / `acknowledge` kopuk bağlantı / gecikmeli `PENDING` bildirimi; "Tüm verileri sil" akışında `KeyVault` ve dil/klasör eksikleri; yedek geri yüklemede dil/RTL ve IDB `storeBytes` hatası; zayıf parola uyarısının yutulması; `ArchiveLib` rıza kaydı sızıntısı; yaygın `T()` eksikliği |
| **P2 (Orta/Düşük)** | **5** | `Algo.goalWhy` saf modül sözleşmesi kırığı (`T` bağımlılığı); `cm/in` boy birimi eksikliği; kullanılmayan `PLUS_ONLY`/`hasFeature` ve ölü kodlar; dil değişiminde bildirim yenilenmemesi ve 1 eksik i18n anahtarı; üretim kodunda `isEmulator()` ile ilk kurulum/tıbbi uyarı atlaması |

---

## Doğrulanan Güçlü Yönler (PASS)

- **Yedek Kriptografisi (`www/modules/data/backuplib.js`):** PBKDF2-SHA256 (600.000 yineleme, `[100.000, 1.000.000]` sınır kontrolü), her şifrelemede taze 16 bayt salt ve 12 bayt IV, AES-256-GCM kimlik doğrulamalı şifreleme. `scripts/backup.test.js` tüm 16 testi geçti.
- **Yol Geçişi (Path Traversal) ve CSV Formül Koruması:** `BackupLib.sharedFile` (`../../etc/passwd` → `neowell-_.._etc_passwd`, bilinmeyen MIME → `application/octet-stream`), `CsvLib.csv` (`^[=+\-@\t\r]` hücrelerine `'` öneki), `CsvReadLib.read` (XSS/prototip başlıkları ve geçersiz/gelecek tarihler reddediliyor).
- **Android Manifest & Otomatik Yedek Politikası (`android/app/src/main/AndroidManifest.xml`, `assets/android/res/xml/nw_backup_rules.xml`, `nw_data_rules.xml`):** `android:allowBackup="false"`, bulut yedeği ve cihazdan cihaza aktarımda tüm domain'ler dışlanmış; `targetSdkVersion = 36` (cleartext trafik varsayılan olarak kapalı + CSP `connect-src 'self' https:`); dışa açık (`exported="true"`) bileşenler yalnızca `MainActivity`, `HealthPermissionUsage` (`START_VIEW_PERMISSION_USAGE` izniyle korumalı) ve `NeoWidget` (`APPWIDGET_UPDATE`); `QuickLogPlugin.handle` dışa açık `MainActivity` intent'lerini 128-bit `SecureRandom` token (`tk`) ile doğruluyor.
- **Mifflin-St Jeor & Güvenlik Freni (`www/kernel/algo.js`):** BMR hesabı, kadın 1200 / erkek ve belirsiz 1500 kcal + BMR tabanı, %25 azami açık sınırı, BMI < 18,5 sert kilo verme engeli (kilo almaya izin vererek) ve 18 yaş altı sert engeli programatik testlerle doğrulandı.
- **Birim Gidiş-Dönüş Hassasiyeti (`www/kernel/unitlib.js`):** `185.4 lb → 84.096 kg → 185,4 lb` ve `5.5 mmol/L → 99.1 mg/dL → 5,5 mmol/L` kayıpsız yuvarlanıyor; `scripts/unit-toggle.test.js` geçti.
- **Arapça RTL (`www/kernel/i18n.js`, `www/app.css`):** `T.use("ar")` çağrısı `documentElement.lang = "ar"` ve `documentElement.dir = "rtl"` atıyor; `www/app.css:397-401` temel RTL aynalama kurallarını içeriyor.

---

## P0 — Kritik Bulgular

### P0-1: `android/` Klasörü `assets/android/` ile Senkron Değil (`BillingPlugin`, `ReviewPlugin`, `PosePlugin` ve Gradle Bağımlılıkları Eksik)
- **Konum:**
  - `android/app/src/main/java/com/neowell/app/MainActivity.java:18-30`
  - `android/app/build.gradle:53-79`
  - `android/app/src/main/AndroidManifest.xml:45`
  - `assets/android/BillingPlugin.java`
  - `scripts/verify-android-sync.js:23`
- **Sorun:** `assets/android/` altında bulunan `BillingPlugin.java`, `ReviewPlugin.java` ve `PosePlugin.java` dosyaları üretilmiş `android/app/src/main/java/com/neowell/app/` dizininde yoktur. `android/app/build.gradle` içinde `com.android.billingclient:billing:8.3.0`, `com.google.android.play:review:2.0.2`, `mediapipe:tasks-vision` bağımlılıkları eksik ve `minifyEnabled false` kalmıştır. `AndroidManifest.xml:45` hâlâ `barcode_ui` değerindedir (`barcode_ui,ocr` yerine).
- **Kanıt / Yeniden Üretim:**
  ```text
  $ node scripts/verify-android-sync.js
  Error: native source inventory mismatch
  assets: ..., BillingPlugin.java, ..., PosePlugin.java, ..., ReviewPlugin.java, ...
  generated: (bu 3 dosya eksik)
  EXIT=1
  ```
- **Etki:** `scripts/patch-android.js` çalıştırılmadan `android/` dizininden yapılan her yerel derleme/APK üretiminde `PlayBilling` eklentisi hiç yüklenmez; faturalandırma tamamen devre dışı kalır ve release derlemesi R8/shrink olmadan üretilir.
- **Önerilen Düzeltme:** `node scripts/patch-android.js` çalıştırılıp `node scripts/verify-android-sync.js` ile doğrulama yapılmalı; CI ve yerel derleme komutları (`package.json`) bu senkron adımını zorunlu kılmalıdır.

---

### P0-2: Çevrimdışı veya Geçici Play Services Hatasında Önbellekteki NeoWell Plus Hakkının Silinmesi
- **Konum:**
  - `assets/android/BillingPlugin.java:89-137`
  - `www/modules/billing/billingui.js:6-17`
- **Sorun:** `BillingPlugin.queryActive` önce `out.put("available", true); out.put("active", false);` ayarlıyor, ardından `queryType(INAPP)` ve `queryType(SUBS)` çağırıyor. Ancak `queryType:124-127` içinde `res.getResponseCode() != BillingResponseCode.OK` (ör. `SERVICE_UNAVAILABLE`, `NETWORK_ERROR`, `SERVICE_DISCONNECTED`, `ERROR`) olduğunda hata bilgisini yutup `cb.done(null)` döndürüyor. Sonuç olarak `queryActive` `{ available: true, active: false, sku: "" }` çözümlüyor. `billingui.js:12-14`:
  ```js
  if(r&&r.available){
    const next=r.active?BillingLib.clean(r.sku):"";
    if(next!==S.settings.plusSku){S.settings.plusSku=next;save();render()}
  }
  ```
  Bu nedenle uygulama çevrimdışı açıldığında veya Play Store geçici hata verdiğinde kullanıcının yerel olarak önbelleklenmiş Plus hakkı (`S.settings.plusSku`) anında `""` yapılarak silinir.
- **Etki:** Ücretli (ömür boyu veya abonelik) kullanıcılar uçak modunda / internetsiz ortamda veya Play Services geçici kesintisinde Plus haklarını kaybeder.
- **Önerilen Düzeltme:** `queryType` başarısız yanıt kodunu callback ile iletmeli (`(boolean ok, String sku)`). `INAPP` veya `SUBS` sorgularından herhangi biri `OK` dönmezse `queryActive` `out.put("available", false)` döndürmeli; JS tarafı `available === false` iken yerel `plusSku` önbelleğine dokunmamalıdır.

---

### P0-3: Abonelik (`SUBS`) Satın Alımında `pickOffer(d) == null` Durumunda Çökme ve UI Kilitlenmesi
- **Konum:** `assets/android/BillingPlugin.java:284-294`
- **Sorun:**
  ```java
  if (BillingClient.ProductType.SUBS.equals(type)) {
      ProductDetails.SubscriptionOfferDetails offer = pickOffer(d);
      if (offer != null) pb.setOfferToken(offer.getOfferToken());
  }
  BillingFlowParams flow = BillingFlowParams.newBuilder()
      .setProductDetailsParamsList(Arrays.asList(pb.build())).build();
  ```
  Google Play Billing v5+/v8'de abonelik (`SUBS`) için `offerToken` zorunludur. Play Console'da temel plan/teklif geçici olarak yoksa veya bölgesel olarak dönmezse `pickOffer(d)` `null` döner; `pb.build()` `NullPointerException`/`IllegalArgumentException` fırlatır, `call.resolve` çağrılmaz ve `billingui.js` içindeki `pbBusy = true` durumu çözümsüz kalır (veya çağrı reddedilmeden uygulama çöker).
- **Önerilen Düzeltme:** `SUBS` için `offer == null` ise `pb.build()` çağrılmadan `{ ok: false, reason: "no_offer" }` ile `call.resolve(out)` döndürülmeli; ayrıca `launch` içindeki `BillingFlowParams` oluşturma bloğu `try/catch (RuntimeException)` ile korunmalıdır.

---

## P1 — Yüksek Önemli Bulgular

### P1-1: `BillingPlugin.java` — `ensureClient` Yarış Durumu, Kopuk Bağlantıda `acknowledge` Kaybı ve Gecikmeli `PENDING` Bildiriminin JS'e İletilmemesi
- **Konum:**
  - `assets/android/BillingPlugin.java:50-77` (`ensureClient`)
  - `assets/android/BillingPlugin.java:139-148` (`acknowledge`)
  - `assets/android/BillingPlugin.java:308-339` (`onPurchasesUpdated`)
- **Sorun:**
  1. **Yarış durumu:** Açılışta `billingSync(true)` ile kullanıcının paywall açması (`billingOpen() -> products()`) aynı anda `ensureClient` çağırdığında `client.isReady()` henüz `false` olduğu için `client.startConnection(...)` iki kez çağrılır; bekleyen callback'ler kuyruklanmaz.
  2. **Onay (`acknowledge`) kaybı:** `acknowledge(p, attempt)` başarısız olup 1,5 sn / 3 sn / 6 sn sonra tekrar denediğinde `!client.isReady()` ise yeniden bağlanmadan `return` eder. 3 gün içinde onaylanmayan Google Play satın almaları otomatik olarak iade edilir.
  3. **Gecikmeli `PENDING → PURCHASED`:** Nakit/yavaş ödeme onaylanıp uygulama açıkken `onPurchasesUpdated` tetiklendiğinde `pendingPurchase` `null` olduğu için satın alma onaylanır ancak JS tarafına (`notifyListeners`) bilgi gönderilmez; kullanıcı Plus'ın açıldığını en erken 60 sn sonraki `visibilitychange` veya yeniden başlatmada görür.
- **Önerilen Düzeltme:** `ensureClient` içinde `connecting` bayrağı ve bekleyen `Runnable` kuyruğu tutulmalı; `acknowledge` yeniden denemede `ensureClient` üzerinden bağlanmalı; `onPurchasesUpdated` içinde `bought` boş değilken `notifyListeners("purchaseUpdated", ...)` ile JS haberdar edilmelidir.

---

### P1-2: "Tüm verileri sil" (`reset`) Akışında Eksik Temizlik (`KeyVault`, `BackupFolder`, Dil Durumu)
- **Konum:**
  - `www/main/07-actions.js:99-105`
  - `www/main/06-events.js:130`
  - `assets/android/KeyVaultPlugin.java:65-73`
  - `www/modules/data/backupui.js:69, 100-103`
- **Sorun:**
  1. `reset` işleyicisi `nativeWipe(["Motion","MedWake","Widget","QuickLog"])` çağırır ancak **`KeyVault.resetKey()` hiç çağrılmaz**. Android Keystore'daki `neowell_keyvault` AES-GCM anahtarı cihazda kalır (üstelik `06-events.js:130` her uygulama açılışında `NW-VAULT` öz-testi yaparak bu anahtarı kullanıcı yedek parolası kaydetmese bile üretir).
  2. `BF()?.clear().catch(()=>{})` beklenmeden (`fire-and-forget`) çağrılır ve başarısız olursa kullanıcıya bildirilmez; `backupui.js` içindeki bellek değişkenleri `abName` ve `abErr` sıfırlanmaz.
  3. `S = structuredClone(DEF)` `S.settings.lang` değerini `"tr"` yapar ancak `T.use(S.settings.lang)` çağrılmadığı için arayüz ve `dir="rtl"` eski dilde kalır.
- **Önerilen Düzeltme:** `KV()?.resetKey?.()` ve `BF()?.clear?.()` `reset` zincirine dahil edilmeli, `abName = ""; abErr = ""` sıfırlanmalı ve `S = structuredClone(DEF)` sonrası `T.use(S.settings.lang)` çağrılmalıdır.

---

### P1-3: Yedek Geri Yükleme (`goRestore`) Sonrası Dil/RTL Senkron Eksikliği ve IndexedDB `storeBytes` Hatası
- **Konum:** `www/main/04-sheets.js:418-448`, `www/main/01-core.js:264, 286-308`
- **Sorun:**
  1. Farklı dilde (ör. `en` veya `ar`) alınmış bir yedek `goRestore` ile yüklendiğinde `S = b.S` atanır ama **`T.use(S.settings.lang)` çağrılmaz**. Arayüz, `document.documentElement.lang` ve Arapça `dir="rtl"` uygulama yeniden başlatılana kadar eski dilde kalır.
  2. Satır 443: `storeBytes = otherBytes + lastJ.length * 2`. IndexedDB modunda (`Store.mode === "idb"`) `save()` yalnızca parçaları (`saveShards`) yazar ve `lastJ` daima `""` kalır; bu yüzden geri yükleme sonrası `storeBytes` yalnızca `otherBytes` olarak yanlış hesaplanır.
- **Önerilen Düzeltme:** `goRestore` içinde `render()` öncesinde `T.use(S.settings.lang)` çağrılmalı; `storeBytes` güncellemesi `save()` içindeki ölçüm mekanizmasına bırakılmalıdır.

---

### P1-4: Zayıf Yedek Parolası Hata Mesajının Yutulması (`backupui.js` ve `share.js`)
- **Konum:**
  - `www/modules/data/backupui.js:24-27`
  - `www/kernel/share.js:38-41`
  - `www/modules/data/backuplib.js:45-47`
- **Sorun:** `BackupLib.pwCheck(pw)` iki farklı hata mesajı döndürür: kısa parola için `"Parola en az 10 karakter olmalı"`, sadece rakam/tekrarlı/yaygın parola için `"Bu parola çok kolay tahmin edilir. Harf ve rakam karıştır ya da birkaç kelime yaz"`. Ancak hem `backupui.js:26` hem `share.js:40`:
  ```js
  bad: bad ? T`Parola en az ${BackupLib.MINPW} karakter olmalı` : ...
  ```
  şeklinde `pwCheck`'in döndürdüğü gerçek nedeni yok sayıp her zaman "en az 10 karakter olmalı" mesajını gösterir.
- **Kanıt (Node.js):**
  ```text
  pwCheck("1234567890"): Bu parola çok kolay tahmin edilir. Harf ve rakam karıştır ya da birkaç kelime yaz
  pwCheck("password123"): Bu parola çok kolay tahmin edilir. Harf ve rakam karıştır ya da birkaç kelime yaz
  ```
  11–12 karakterlik bu parolaları giren kullanıcıya UI hatalı olarak "Parola en az 10 karakter olmalı" uyarısı gösterir.
- **Önerilen Düzeltme:** `bad ? T(bad) : ...` şeklinde `pwCheck`'in döndürdüğü mesaj doğrudan çevrilerek gösterilmeli ve ilgili i18n anahtarının tüm dillerde bulunduğu doğrulanmalıdır.

---

### P1-5: `ArchiveLib` Dışa Aktarımında Rıza Kayıtlarının (`foodVoiceConsent*`) Sızması
- **Konum:** `www/modules/data/archivelib.js:7, 10, 18`
- **Sorun:** `ArchiveLib.LEFT_OUT` açıklaması kullanıcıya `"ve rıza kayıtları"`nın JSON arşivinin dışında bırakıldığını taahhüt eder. Ancak `PRIVATE` kümesinde `foodVoiceConsent`, `foodVoiceConsentAt` ve `foodVoiceConsentVersion` alanları yoktur.
- **Kanıt (Node.js):**
  ```text
  ArchiveLib.build({settings:{foodVoiceConsent:true, foodVoiceConsentAt:"2026-04-01T10:00:00.000Z", foodVoiceConsentVersion:1, medNear:"+905551234567", healthNote:"secret", plusSku:"neowell_plus_lifetime"}, entries:[]}, "2026-04-15")
  -> Archive settings keys: [ 'foodVoiceConsent', 'foodVoiceConsentAt', 'foodVoiceConsentVersion', 'plusSku' ]
  ```
- **Önerilen Düzeltme:** `foodVoiceConsent`, `foodVoiceConsentAt`, `foodVoiceConsentVersion` (ve istenirse `plusSku`) `ArchiveLib` içindeki `PRIVATE` kümesine eklenmelidir.

---

### P1-6: `www/main/`, `csvimportui.js` ve `algo.js` İçinde Yaygın `T()` Eksikliği (6 Global Dilde Türkçe Metin Sızıntısı)
- **Konumlar:**
  - `www/main/04-sheets.js:394, 399-407, 415, 422, 436, 446`: Yedekleme/geri yükleme tüm toast ve `confirmSheet` metinleri (`"Yedek yüklensin mi?"`, `"Parola yanlış ya da yedek bozuk"`, `"Yedek yüklendi"`, vb.) `T()` olmadan yazılmış.
  - `www/main/07-actions.js:17, 19, 28, 29, 33, 36, 42, 64, 94, 99, 103`: `"Tüm veriler silinsin mi?"`, `"Tüm veriler silindi"`, `"Kalori hedefi ... kcal oldu"`, `"Boş başlansın mı?"` vb. `T()` sarmalaması yok.
  - `www/main/06-events.js:7, 36, 46, 49, 52, 53, 73, 75, 76`: `"Yazdıkların kaydedilmedi"`, `"Kayıt silindi"`, ayar aralık hataları ve `"Protein hedefini hekiminle belirle"` `T()` olmadan yazılmış.
  - `www/main/01-core.js:18, 255, 272, 305, 320-321, 332, 361`: `fint` sabit `"tr-TR"` kullanıyor (`T.locale()` yerine); `riskBox` tüm uyarı metinleri ve `"Hekimime danıştım, devam"` düğmesi `T()` olmadan yazılmış; `SAVE_FAIL`, `NATIVE_FAIL`, `storeMsg` sabit Türkçe.
  - `www/main/02-state-components.js:64, 88`: Grafik üzerindeki `"Hedef"`, `"kayıtlı gün ort."`, `"hedef"` ve `aria-label` metinleri `T()` olmadan yazılmış.
  - `www/modules/data/csvimportui.js:17, 24, 48`: `r.err` (`CsvReadLib` hata mesajı) `T()` ile sarılmamış, satır 48 `toast("Dosya okunamadı")` `T()` eksik; satır 24 kilo önizlemesi `lb` seçili olsa bile sabit `kg` ve virgül ondalık gösteriyor (`Units.fw` / `wlab()` yerine).
  - `www/kernel/algo.js:169-175`: `manualKcal` dinamik sayılar gömülü Türkçe dizge döndürüyor (`"Günlük hedef en az 1200 kcal olabilir..."`), bu nedenle çağıran katman `T()` ile sarsa bile sözlükte eşleşmez.
- **Önerilen Düzeltme:** Tüm kullanıcıya görünen metinler `T(...)` / `T\`...\`` ile sarılmalı, `fint` `T.locale()` kullanmalı, `manualKcal` yapılandırılmış kod+parametre döndürmeli ve `i18n-en.js` / `i18n-global.js` kataloglarına eklenmelidir.

---

## P2 — Orta / Düşük Önemli Bulgular

### P2-1: `Algo.goalWhy` Saf Modül Sözleşmesini Kırıyor (`T` Bağımlılığı)
- **Konum:** `www/kernel/algo.js:183-187`
- **Kanıt (Node.js):** `Algo.goalWhy(45, 170, 50)` tek başına çağrıldığında `ReferenceError: T is not defined` hatası veriyor. `algo.js` dosya başlığında saf/DOM'suz olarak tanımlanmış olup diğer tüm fonksiyonları `T` çağırmaz.
- **Önerilen Düzeltme:** `const _t = typeof T !== "undefined" ? T : (s => s);` kullanılmalı veya hata metni çağıran UI katmanında `T(...)` ile sarılmalıdır.

---

### P2-2: `cm/in` Boy Birimi Geçişi Yok ve İlk Kurulum (`onboardui.js`) Yalnızca `kg`/`cm` Kullanıyor
- **Konum:** `www/kernel/unitlib.js:1-23`, `www/kernel/unitui.js:1-26`, `www/modules/data/onboardui.js:92-95`, `www/main/03-screens.js:255`
- **Sorun:** Uygulamada yalnızca kilo (`kg ↔ lb`) ve kan şekeri (`mg/dL ↔ mmol/L`) birim geçişi mevcuttur; boy için `cm ↔ in` (veya `ft/in`) desteği yoktur. Ayrıca ilk kurulum ekranı (`onboardui.js:92, 95`) kullanıcı profil/birim tercihine bakmaksızın yalnızca `Boy (cm)` ve `Kilo (kg)` kabul eder (yalnızca BMI ≥ 45 durumunda `lbSuspect` uyarısı gösterir).
- **Önerilen Düzeltme:** Global kullanıcılar (özellikle `en-US`) için `hUnit` (`cm`/`in`) desteği ve ilk kurulumda birim seçici eklenmesi önerilir.

---

### P2-3: Bağlanmamış `BillingLib.hasFeature` ve `www/main/` Ölü Kod Kalıntıları
- **Konum:**
  - `www/modules/billing/billinglib.js:35-36`: `PLUS_ONLY` (`unlimited_habits`, `custom_trials`, `story_templates`, `advanced_pdf`) ve `hasFeature(st, feat)` `www/` altında hiçbir dosya tarafından çağrılmıyor (yalnızca `scripts/billing.test.js` içinde test ediliyor).
  - `www/main/07-actions.js:98`: `on("keymissok", ()=>{S.settings.keyMiss=false;save();render()});` ve `www/main/04-sheets.js:437, 440`: `let miss=false; S.settings.keyMiss=miss;` — `keyMiss` `DEF.settings` ve `cleanSettings` içinde tanımlı değildir (kaldırılmış API anahtarı özelliğinden kalma ölü kod).
  - `www/main/04-sheets.js:445`: `const ps=prevS.settings;` kullanılmayan değişken.
  - `www/main/06-events.js:128`: `NW-DIAG` log listesinde `PlayBilling`, `Review`, `Pose` eklentileri eksik.
- **Önerilen Düzeltme:** `keyMiss` ve kullanılmayan `ps` temizlenmeli; `NW-DIAG` listesi `MainActivity.java:44` ile eşitlenmeli; `PLUS_ONLY` bilinçli olarak herkese açık bırakıldıysa dokümante edilmeli veya ilgili özelliklere bağlanmalıdır.

---

### P2-4: Dil Değişiminde Kurulu Bildirimlerin Güncellenmemesi ve 5 Global Dilde 1 Eksik Anahtar
- **Konum:** `www/main/06-events.js:19`, `www/kernel/i18n-global.js`
- **Kanıt (Node.js):**
  - `en`: 2377 anahtar (`missing_vs_en: 0`).
  - `es`, `de`, `fr`, `pt`, `ar`: her birinde 2383 anahtar, `en`'e göre 1 eksik anahtar: **`"Ekipman"`** (İngilizce yedeğe düşüyor).
  - `06-events.js:19`: `if(d.lang!==undefined){S.settings.lang=d.lang;save();T.use(d.lang);render();return}` — `scheduleReminders().then(setNotif)` çağrılmadığı için Android'de önceden kurulmuş bildirim başlık/metinleri eski dilde kalır.
- **Önerilen Düzeltme:** `i18n-global.js` içine `"Ekipman"` çevirisi 5 dil için eklenmeli ve dil değiştirildiğinde `scheduleReminders().then(setNotif)` çağrılmalıdır.

---

### P2-5: Üretim Kodunda `isEmulator()` ile İlk Kurulumun ve Tıbbi Uyarının Atlanması, Kilit Kapatmada Yeniden Doğrulama Eksikliği ve CSP `'unsafe-inline'`
- **Konum:**
  - `www/main/03-screens.js:2, 306-310`: `isEmulator()` üretim kodunda çalışır ve eşleşen cihazlarda `obDone()` çağırarak `noticeOk = true` set eder (tıbbi uyarıyı ve ilk kurulumu atlar).
  - `www/modules/data/lockui.js:51-56`: Uygulama kilidini kapatmak (`lockToggle`) biyometrik/PIN doğrulaması istemez.
  - `www/index.html:10`: CSP politikasında `script-src 'self' 'unsafe-inline'` yer alır (satır içi polyfill/boot betikleri nedeniyle).
- **Önerilen Düzeltme:** `isEmulator()` atlaması üretim derlemesinden çıkarılıp yalnızca test kancasına taşınmalı; kilidi kapatırken `a.authenticate` istenmeli; `index.html`'deki satır içi betikler harici `.js` dosyasına alınarak `'unsafe-inline'` `script-src`'den kaldırılmalıdır.

---

## Çalıştırılan Doğrulama Komutları (Kanıt Özeti)

| Komut | Sonuç |
|---|---|
| `node scripts/billing.test.js` | `EXIT=0` (tüm testler geçti) |
| `node scripts/backup.test.js` | `EXIT=0` (16/16 geçti) |
| `node scripts/wipe.test.js` | `EXIT=0` (tüm testler geçti) |
| `node scripts/lock.test.js` | `EXIT=0` (tüm testler geçti) |
| `node scripts/unit-toggle.test.js` | `EXIT=0` (tüm testler geçti) |
| `node scripts/dead-code.test.js` | `EXIT=0` (tüm testler geçti) |
| `node scripts/verify-android-sync.js` | **`EXIT=1`** (`BillingPlugin.java`, `PosePlugin.java`, `ReviewPlugin.java` `android/` içinde eksik) |
| Programatik Node.js uç-durum testi (`probe.js`) | `pwCheck` zayıf parola doğrulaması, `Algo.goalWhy` `ReferenceError: T is not defined`, `ArchiveLib` `foodVoiceConsent*` sızıntısı, 7 dil i18n kapsamı (`es/de/fr/pt/ar` eksik `"Ekipman"`, `ar` `dir="rtl"`), `Units` gidiş-dönüş hassasiyeti doğrulandı |
