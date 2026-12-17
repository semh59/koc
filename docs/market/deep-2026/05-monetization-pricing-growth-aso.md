# NeoWell — Küresel Gelir Modeli, Google Play Billing, Bölgesel PPP Fiyatlandırma, Viral Büyüme ve Play Store ASO Derin Araştırma Dosyası (2026)

**Hazırlayan:** Team E — Küresel Monetizasyon, Google Play Billing, Bölgesel PPP Fiyatlandırma, Viral Büyüme ve Play Store ASO Araştırma Ekibi  
**Kapsam:** `www/modules/billing/` (`billinglib.js`, `billingui.js`), `assets/android/BillingPlugin.java`, `scripts/patch-android.js`, `www/modules/insights/sharecard.js`, `docs/store-listing.md`, `docs/distribution.md`  
**Veri Tabanı:** 2025–2026 Google Play Politika & Android Vitals Standartları, RevenueCat *State of Subscription Apps* (2025/2026), Adapty, Sensor Tower ve Dünya Bankası PPP Endeksleri.

---

## Yönetici Özeti (Executive Summary)

NeoWell'in **"Hesapsız, reklamsız, veriler telefonda, çekirdek özellikler çevrimdışı"** konumlandırması, 2026 Sağlık ve Fitness (Health & Fitness) pazarında abonelik yorgunluğu (subscription fatigue) ve veri gizliliği kaygısı yaşayan milyonlarca Android kullanıcısı için nadir ve savunulabilir bir rekabet avantajıdır. Ancak mevcut kod tabanı ve mağaza varlıkları incelendiğinde, **büyüme ve gelir potansiyelinin %85'inden fazlasını masada bırakan** beş kritik yapısal darboğaz tespit edilmiştir:

1. **Acil Google Play Yayın Engeli (P0 Blocker):** `scripts/patch-android.js` (satır 154) hâlâ `com.android.billingclient:billing:7.1.1` kullanmaktadır. Google Play, **31 Ağustos 2026** (uzatma ile **1 Kasım 2026**) itibarıyla yeni uygulama ve güncellemelerde **Play Billing Library 8.0.0+** zorunluluğu getirmiştir. Güncelleme yapılmadan Play Console'a gönderilen AAB paketleri reddedilecektir. Ayrıca `BillingPlugin.java` içinde `PENDING` ödeme durumu (Hindistan UPI, Brezilya PIX/Boleto, Endonezya nakit/e-cüzdan için kritik) işlenmemektedir.
2. **Saf "Bağış/Destek" Konumlandırması Geliri 10x–20x Baskılıyor:** `billingui.js` şu an NeoWell Plus'ı somut bir değer önerisi sunmayan gönüllü bir "destek" ekranı olarak sunmaktadır. 2025–2026 bağımsız uygulama verilerine göre saf tip jar dönüşümü **%0,1–0,5**, kozmetik supporter **%0,5–1,5**, buna karşılık **Etik Özellikli Freemium (Ethical Plus)** dönüşümü **%1,5–3,5** (Sağlık & Fitness kategori medyanı **%2,9**, üst çeyrek **%6,2**) bandındadır. Temel özellikleri asla kilitlemeden, "uzman analitik, tema/ikon, gelişmiş PDF hekim raporu, sınırsız özel şablon ve derin trendler" etrafında kurulacak **Etik NeoWell Plus** modeli, 1 yıldızlı paywall tepkisi yaratmadan indirme başına geliri (RPI) **8x–15x** artırabilir.
3. **Döviz Çevirimi Yerine PPP (Satın Alma Gücü Paritesi) Zorunluluğu:** Google Play'in otomatik kur çevirimi kullanıldığında Türkiye, Brezilya, Meksika, Hindistan ve Endonezya gibi dev Android pazarlarında fiyatlar yerel alım gücünün 2x–5x üzerine çıkar ve dönüşüm çöker. 12 anahtar pazarda uygulanacak kademeli PPP matrisi (US `$1,00` bazına göre Tier 1: `0,90x–1,00x`, Tier 2: `0,35x–0,80x`, Tier 3: `0,20x–0,30x`) toplam küresel geliri **%40–75** artırır.
4. **Mağaza Başlığı ve İngilizce Metinde Ağır ASO Kaybı:** `docs/store-listing.md` içinde uygulama adı tüm dillerde yalnızca `NeoWell` (7 karakter) bırakılarak Google Play'in en yüksek sıralama ağırlığına sahip **30 karakterlik başlık alanının %77'si boşa harcanmıştır**. Daha kritiği, İngilizce mağaza metni (satır 69) hâlâ *"700+ Turkish dishes and foods"* ibaresini taşımaktadır; bu ifade ABD, Birleşik Krallık, Avustralya ve Hindistan'daki kullanıcıların mağaza sayfasından anında çıkmasına yol açar.
5. **Viral Döngü (`ShareCard`) ve In-App Review Eksikliği:** `sharecard.js` gizlilik odaklı (sıfır-PII) harika bir temel sunsa da yalnızca kare (`1080×1080`) düz metin kartı üretmekte; 9:16 dikey Instagram/TikTok/WhatsApp Stories formatı, görsel grafik/PR rozeti, otomatik başarı tetikleyicisi ve indirme yönlendirmesi (QR / kısa URL) içermemektedir. Ek olarak kod tabanında **Google Play In-App Review API** hiç entegre edilmemiştir.

---

## 1. Mevcut NeoWell Kod Tabanı ve Mağaza Altyapısı Denetimi

### 1.1 `BillingPlugin.java` ve `scripts/patch-android.js` Teknik Denetimi

`assets/android/BillingPlugin.java` (302 satır) ve `scripts/patch-android.js` (170 satır) dosyaları sıfır-girişli (zero-login) mimariye uygun şekilde temiz tasarlanmıştır; ancak 2026 küresel Google Play üretimi için aşağıdaki 7 teknik açık kapatılmalıdır:

| Bileşen / Dosya | Mevcut Durum | Risk / Etki | Önerilen Teknik Çözüm |
|---|---|---|---|
| **Billing Library Sürümü** (`patch-android.js:154`) | `com.android.billingclient:billing:7.1.1` | **P0 Blocker:** 31 Ağustos / 1 Kasım 2026 sonrası Play Console AAB yüklemesini reddeder. | `billing:8.0.0+` sürümüne yükselt; `queryProductDetailsAsync` çağrısını PBL 8'in `QueryProductDetailsResult` yapısına uyarla; `enableAutoServiceReconnection()` ekle. |
| **Bekleyen Ödemeler (`PENDING`)** (`BillingPlugin.java:258–272`) | `enableOneTimeProducts()` açık ama `onPurchasesUpdated` yalnız `PURCHASED` durumunu kontrol ediyor; `PENDING` gelince `ok: false` dönüyor. | **Yüksek Gelir Kaybı (Tier 2/3):** Hindistan (UPI), Brezilya (PIX/Boleto), Meksika (OXXO), Endonezya (Alfamart) ve operatör ödemelerinde kullanıcıya hatalı başarısızlık mesajı gösterir. | `PurchaseState.PENDING` için ayrı `{ok: false, pending: true}` yanıtı döndür; UI'da *"Ödemen onay bekliyor, Google Play onayladığında Plus otomatik açılacak"* mesajı göster. |
| **Abonelik Teklif Seçimi** (`BillingPlugin.java:181, 236`) | `getSubscriptionOfferDetails().get(0)` sabit 0. indeksi alıyor. | **Orta-Yüksek:** Play Console'da 7 günlük ücretsiz deneme (Free Trial) veya bölgesel kampanya eklendiğinde yanlış teklif (veya temel plan) seçilebilir. | `offerTags` veya `pricingPhases` uzunluğuna göre deneme teklifini önceliklendir; fiyat fazlarını (deneme süresi + normal fiyat) JS katmanına ayrı alanlar olarak döndür (`trialDays`, `basePrice`, `introPrice`). |
| **Satın Alma Onayı (`acknowledge`)** (`BillingPlugin.java:135–140`) | `client.acknowledgePurchase(ack, res -> {})` sonucu yok sayılıyor, retry yok. | **Kritik Gelir Kaybı:** Google Play, **3 gün** içinde onaylanmayan (unacknowledged) tüm satın almaları otomatik iptal eder ve iade yapar. | `BillingResponseCode.OK` dışındaki yanıtlarda üstel geri çekilme (exponential backoff) ile yeniden dene ve bir sonraki `queryActive()` çağrısında kesinlikle tekrar onaylat. |
| **Uygulama Ön Plana Dönüş Senkronizasyonu** (`billingui.js:82`) | `billingSync()` yalnızca `nw:boot` olayında çalışıyor. | **Orta:** Kullanıcı `openSubscriptions()` ile Play Store'a gidip aboneliği yenilediğinde veya `PENDING` ödeme arka planda onaylandığında uygulama yeniden başlatılmadan Plus açılmaz. | Capacitor `App.addListener("appStateChange")` / `visibilitychange` (resume) olayında throttle'lı (örn. 60 sn) `billingSync()` tetikle. |
| **R8 / Kod Küçültme** (`docs/distribution.md:27`, `patch-android.js:137`) | Release derlemesinde `minifyEnabled` ve `shrinkResources` kapalı. | **ASO Dönüşüm Kaybı:** Gereksiz büyük AAB/APK boyutu; gelişmekte olan pazarlarda her +6 MB ≈ -%1 yükleme dönüşümü kaybı. | Release buildType'ta `minifyEnabled true` + `shrinkResources true` + ProGuard kuralları (Capacitor, ML Kit, BillingClient keep rules) aktif et. |
| **In-App Review API** (`patch-android.js`) | `com.google.android.play:review` bağımlılığı ve native eklenti yok. | **ASO Sıralama Kaybı:** 4,6+ yıldız ve yüksek değerlendirme hızı (review velocity) olmadan organik sıralama tırmanamaz. | Minimal `ReviewPlugin.java` (Play Core `ReviewManagerFactory`) ekle ve başarı anlarında tetikle (Bölüm 5.3). |

### 1.2 `billinglib.js` ve `billingui.js` UX ve Dönüşüm Denetimi

- **Değer Önerisi Eksikliği:** `billingui.js` (satır 33–36) yalnızca üç satırlık çıplak buton (`Ömür boyu`, `Yıllık destek`, `Aylık destek`) göstermektedir. Kullanıcıya **neden** Plus alması gerektiği, hangi ek özelliklerin açıldığı ve yıllık/ömür boyu planların fiyat avantajı gösterilmemektedir.
- **Fiyat Çıpalama (Price Anchoring) Yok:** Yıllık planın aylık eşdeğer maliyeti (örn. *"Ayda yalnızca ₺29,16"*) ve aylık plana kıyasla tasarruf yüzdesi (`%50+ tasarruf`) hesaplanmamaktadır. `BillingPlugin.java` içinden `priceAmountMicros` ve `priceCurrencyCode` alanlarının JS'e aktarılması, bu hesaplamayı tüm 150+ para biriminde hatasız ve otomatik yapar.
- **Keşfedilebilirlik Sorunu:** NeoWell Plus ekranına yalnızca Ayarlar menüsünden ulaşılması, aktif kullanıcıların %90'ından fazlasının Plus'ın varlığından hiç haberdar olmamasına neden olur.

### 1.3 `sharecard.js` Viral Döngü Denetimi

`www/modules/insights/sharecard.js` (83 satır) sıfır-PII kuralına (kilo, ilaç, tahlil, tansiyon/şeker değerlerini asla karta basmama) kusursuz uymaktadır. Ancak organik büyüme motoru olarak 4 temel eksiği vardır:
1. **Format Kısıtı:** Yalnızca `1080×1080` kare üretmektedir; 2026'da fitness paylaşımlarının **%75+'ı** Instagram Stories, TikTok ve WhatsApp Status üzerinden **9:16 dikey (`1080×1920`)** formatta yapılmaktadır.
2. **Görsel Statü Düşüklüğü:** Dört düz dikdörtgen kutuda sayı göstermek, Strava/Hevy/Duolingo'nun "kimlik ve disiplin sinyali" veren yüksek kontrastlı grafik kartlarıyla rekabet edemez.
3. **Paylaşım Tetikleyicisi Yok:** Kart yalnızca `[data-sc="share"]` düğmesine elle basıldığında oluşur; 7/14/30/100 günlük seri kırıldığında veya yeni salon PR'ı kaydedildiğinde nazik bir paylaşım fırsatı sunulmaz.
4. **Dönüşüm Köprüsü (CTA) Eksik:** Kartın alt metni (`"NeoWell · Hesapsız, reklamsız, veriler telefonda"`) güzel bir slogan olsa da Play Store'a veya kısa bir indirme sayfasına yönlendiren görsel bir rozet / kısa URL / opsiyonel QR kod içermez.

### 1.4 `docs/store-listing.md` ASO ve Politika Denetimi

- **Başlık Kaybı:** 7 dilin tamamında başlık yalnızca `NeoWell` (7/30 karakter). Kalan 23 karakterde birincil yüksek hacimli anahtar kelimeler (kalori, spor, sağlık, takip) yer almalıdır.
- **İngilizce Metin Lokalizasyon Hatası:** `docs/store-listing.md:69` satırındaki *"700+ Turkish dishes and foods"* ifadesi küresel İngilizce pazarlar (US, UK, CA, AU, IN) için dönüşüm katilidir. İngilizce (ve diğer küresel dillerdeki) besin veritabanı küresel temel gıdalar + barkod (Open Food Facts milyonlarca küresel ürün) + etiket OCR vurgusuyla yeniden konumlandırılmalıdır.
- **Metadata Politika Hassasiyeti:** Google Play Metadata Politikası, başlıkta *"Free"*, *"No Ads"*, *"Best"*, *"#1"* gibi promosyonel ifadeleri kesin yasaklar; kısa açıklamada da *"no ads"* yerine *"Offline calorie, gym & health log — no account needed"* gibi işlevsel gizlilik ifadeleri hem politika güvenliği hem de arama niyeti açısından daha yüksek puan alır.

---

## 2. Küresel Gelir Modeli Karşılaştırması (2025–2026 Google Play Verileri)

### 2.1 Ücretli APK vs. Freemium + IAP vs. Hard Paywall (Sağlık & Fitness)

RevenueCat (*State of Subscription Apps 2025 & 2026*), Adapty ve Sensor Tower verileri Google Play Sağlık & Fitness kategorisinde gelir modellerinin keskin ayrımını ortaya koymaktadır:

| Gelir Modeli | Play Store Pazar Payı (Gelir) | İndirme Hacmi Etkisi | İndirme → Ödeme Dönüşümü (Gün 35) | NeoWell Marka & Gizlilik Uyumu |
|---|---|---|---|---|
| **Ücretli APK (Paid Upfront)** | <%3–5 | İndirme hacmini **%95–98** düşürür (keşif ve viral döngüyü öldürür) | %100 (sadece satın alanlar indirir, ama toplam hacim çok küçük) | Düşük — Kullanıcı denemeden ve gizliliği görmeden ödeme yapmaz. |
| **Saf Bağış (Voluntary Tip Jar)** | <%1 | Maksimum indirme | **%0,1 – %0,5** | Yüksek marka sevgisi, **sürdürülemez ekonomi** (RPI ≈ `$0,006`). |
| **Kozmetik Supporter Unlock** | ~%1–2 | Maksimum indirme | **%0,5 – %1,5** | İyi marka algısı, ancak lansman haftası sonrası gelir düşer. |
| **Etik Freemium + Hibrit (Abonelik + Ömür Boyu)** | **%90+ ekosistemin çekirdeği** | Maksimum indirme + yüksek 4,7★ puan | **%1,5 – %3,5** (H&F medyanı **%2,9**, üst çeyrek **%6,2**) | **OPTİMAL SEÇİM** — Sıfır paywall tepkisi + sürdürülebilir büyüme. |
| **Sert Paywall (Hard Paywall)** | Yüksek kısa vadeli ROI | Organik büyümeyi ve puanı ciddi biçimde zedeler | %8 – %12 (deneme kapılı) | **Reddedildi** — NeoWell'in "baskısız, etik, ücretsiz temel" vaadine aykırı. |

**Kategori Özelinde Kritik 2025–2026 Benchmarkları (RevenueCat / Adapty):**
- **Sağlık & Fitness dönüşüm lideridir:** Tüm kategoriler arasında en yüksek indirme-ödeme dönüşümüne sahiptir (medyan **%2,9**, üst çeyrek **%6,2**; 12 aylık kurulum başına medyan LTV **`$1,21+`**).
- **Yıllık Plan Hakimiyeti:** Kategoride satılan aboneliklerin **%65–68'i yıllık planlardır** (kullanıcının diyet/spor hedefi uzun vadeli niyet taşır).
- **Ücretsiz Deneme (Free Trial) Kaldıracı:** İndirmelerin yaklaşık **%6,9'u** ücretsiz deneme başlatır; deneme başlatanların medyan **%37,7'si** (üst çeyrek **%51,4+**) ücretli aboneliğe döner. Denemelerin **%82'si kurulumun ilk gününde (Day 0)** başlar.
- **Hibrit Model (Abonelik + Lifetime) Yükselişi:** Küresel uygulamaların **%25–29'u** aboneliklerin yanına **tek seferlik Ömür Boyu (Lifetime)** seçeneği koyarak abonelik karşıtı (subscription-averse) kitleyi kazanmaktadır. NeoWell'in gizlilik odaklı, "abonelik baskısı yok" kitlesinde **Lifetime IAP'nin payının küresel ortalamanın üzerinde (%30–40 bandında)** olması beklenir.
- **Google Play vs. iOS Yakınsaması:** Ödeme yapan kullanıcı başına 1. yıl gerçekleşen LTV (RLTV) iOS'ta `$23,38`, Google Play'de **`$21,62`**'dir (yalnızca %8 fark); Batı Avrupa'da Google Play medyan LTV'si (**`$27,08`**) iOS'u geçmektedir.

### 2.2 Gelir Matematiği: Tip Jar vs. Kozmetik Supporter vs. Etik Freemium Plus

100.000 küresel indirme üzerinden (karma Tier 1/2/3 ortalama yıllık/lifetime efektif fiyat `$16` varsayımıyla) 12 aylık brüt gelir farkı:

| Model | Dönüşüm Oranı | Ödeme Yapan Kullanıcı | Ortalama İşlem Tutarı | 100K İndirme Brüt Gelir | İndirme Başına Gelir (RPI) |
|---|---|---|---|---|---|
| **Mevcut (Saf Gönüllü Destek / Tip Jar)** | %0,35 | 350 | $8,00 | **$2.800** | $0,028 |
| **Kozmetik Supporter (Tema + İkon)** | %1,00 | 1.000 | $12,00 | **$12.000** | $0,120 |
| **Önerilen: Etik NeoWell Plus (Hibrit)** | **%2,40** | **2.400** | **$17,50** | **$42.000** | **$0,420 (15x artış)** |

### 2.3 Sıfır-Girişli (Zero-Login) Google Play Billing v8 Mimarisi ve %15 Komisyon Avantajı

- **Google Hesabı = Tek Doğruluk Kaynağı:** NeoWell'de kullanıcı hesabı ve sunucu bulunmadığı için `BillingClient.queryPurchasesAsync()` (hem `INAPP` hem `SUBS`) cihazdaki aktif Google Play hesabını kriptografik güven çapası olarak kullanır. Yeni telefona geçildiğinde veya uygulama yeniden yüklendiğinde giriş yapmadan tek dokunuşla (ve açılışta otomatik) geri yüklenir.
- **%15 Hizmet Bedeli Avantajı:** Google Play, geliştiricilerin yıllık **ilk `$1.000.000`** geliri için indirimli **%15 hizmet bedeli** uygular (Play Console'da 15% programına kayıt zorunludur; aboneliklerde ise 1. günden itibaren %15 [ABD/UK/AEA'da %10 hizmet + %5 faturalama] uygulanır). Yani NeoWell ilk `$1M` gelirinde her `$100`'ın **`$85`'ini** (yerel KDV/satış vergisi hariç) net olarak elinde tutar.
- **Google Play Aile Kitaplığı (Family Library):** Ömür boyu `INAPP` ürünlerinde kullanıcılar Google Play kuralları çerçevesinde yerel cihaz doğrulamasıyla sorunsuz çalışır; UI'da *"Satın alma, ödeme yaptığın Google Play hesabına bağlıdır"* notu yer almalıdır.

### 2.4 Google Play'in Gizli Tehlikesi: %31 Ödeme Hatası (Involuntary Churn) Yönetimi

RevenueCat 2025–2026 verilerine göre Google Play'deki ödeme hatası / istemsiz abonelik kaybı oranı **%31**'dir (Apple App Store'da ~%14). Bu kaybı sıfır-sunucu mimaride en aza indirmek için Play Console tarafında şu 4 ayar **yayın öncesi zorunlu** açılmalıdır:
1. **Yetkisiz Kesinti Önleme (Grace Period):** Abonelikler için **7 günlük Yetkisiz Kullanım Süresi (Grace Period)** açılmalı; kart limiti/son kullanma sorunu yaşayan kullanıcı Plus erişimini anında kaybetmeden Google Play'in otomatik ödeme bildirimleriyle kurtarılmalıdır.
2. **Account Hold (Hesap Askıya Alma):** 30 günlük Account Hold aktif edilmeli; ödeme düzeldiğinde abonelik kaldığı yerden kesintisiz devam eder.
3. **Abonelik Duraklatma (Pause):** Kullanıcı iptal etmek yerine 1–3 ay duraklatabilir; özellikle mevsimsel diyet/spor kullanıcılarında churn'ü %15–20 azaltır.
4. **In-App Messaging (Billing Library `showInAppMessages`):** Google Play'in yerel ödeme kurtarma bandını (`BillingClient.showInAppMessages`) uygulama açılışında çağırarak kartı reddedilen kullanıcıya tek dokunuşla kart güncelleme akışı sunulmalıdır (sıfır backend gerektirir).

---

## 3. "Sonsuza Dek Ücretsiz vs. Etik NeoWell Plus" Özellik Sınır Matrisi

### 3.1 "Sıfır Paywall Tepkisi" (Zero Paywall Backlash) Altın Kuralları

Sağlık uygulamalarında 1 yıldızlı yorumların %70'i şu üç hatadan doğar: *(1) Günlük yemek/su/egzersiz kaydına sınır koymak, (2) Barkod tarayıcıyı paralı yapmak (MyFitnessPal krizi!), (3) Kendi verisini dışa aktarmayı veya yedeklemeyi kilitlemek.*  
NeoWell'in **Etik Sınır İlkesi** şudur: **"Kayıt tutmak, sağlık takibi yapmak, barkod okutmak ve kendi verine sahip olmak (şifreli yedek + temel CSV) SONSUZA DEK ÜCRETSİZDİR. Plus, yalnızca derin analitik, sınırsız kişiselleştirme, klinik kalitede raporlama ve estetik özelleştirme sunar."**

### 3.2 Modül Bazlı Özellik Sınır Matrisi

| Modül | Sonsuza Dek Ücretsiz (Free Forever) | Etik NeoWell Plus (Tek Seferlik / Yıllık / Aylık) | Neden Sıfır Tepki? |
|---|---|---|---|
| **Beslenme & Kalori** | Sınırsız yemek kaydı, tüm besin veritabanı, **barkod tarayıcı**, **etiket OCR**, sesli arama, 5 adede kadar özel tarif / öğün şablonu, Ramazan modu, günlük kalori & makro hedefi. | **Sınırsız özel tarif ve öğün şablonu**, haftalık/aylık **mikro besin ve makro dağılım korelasyon grafikleri**, öğün bazlı kalori ısı haritası, özel makro döngüsü (antrenman günü / dinlenme günü farklı hedefler). | MyFitnessPal'ın aksine barkod ve günlük kayıt tamamen ücretsiz; power-user makro planlaması Plus'ta. |
| **Su, Kilo, Uyku & Alışkanlık** | Tek dokunuş su kaydı, ana ekran widget'ı, sınırsız tartı/vücut ölçüsü, oruç sayacı, uyku & ruh hali kaydı, 3 adede kadar özel alışkanlık, 30 günlük trend grafiği. | **Sınırsız özel alışkanlık**, **tüm zamanlar (90 gün / 1 yıl / tümü) derin trend ve hareketli ortalama (EWMA) grafikleri**, çapraz korelasyon içgörüleri (örn. uyku süresi vs. ertesi gün kalori/antrenman performansı). | Günlük takip kesintisiz; uzun vadeli veri bilimi Plus'ta. |
| **Spor & Salon (Gym)** | 324 egzersiz kütüphanesi, sınırsız antrenman kaydı, set/tekrar/ağırlık, PR tespiti, 5 hazır program, 3 adede kadar özel program, sesli rehberli mod, adım sayar & GPS yürüyüş. | **Sınırsız özel antrenman programı & süperset/dropset şablonları**, **kas grubu haftalık hacim (volume) & 1RM ilerleme grafikleri**, egzersiz bazlı geçmiş karşılaştırma tabloları, otomatik deload/progresif yüklenme analitiği. | Hevy/Strong kullanıcıları 3 şablon sınırını adil bulur; ciddi sporcular sınırsız program ve hacim grafiği için memnuniyetle Plus alır. |
| **Sağlık Kayıtları (İlaç, Tansiyon, Şeker, Tahlil)** | Sınırsız ilaç alarmı & stok takibi, sınırsız tansiyon/şeker/tahlil kaydı, fotoğraf OCR, temel ortalama görünümü. | **Hekime Götürülebilir Klinik Düzeyde Çok Sayfalı PDF Özet Raporu** (tansiyon sabah/akşam dağılımı, şeker açlık/tokluk ortalamaları, tahlil çoklu tarih karşılaştırma tablosu — tanı/yorum içermeden temiz hekim çıktısı). | Hasta güvenliği ve temel sağlık kaydı asla kilitlenmez; hekim randevusu öncesi profesyonel PDF raporu yüksek algılanan değer yaratır. |
| **Veri Sahipliği & Yedekleme** | **Parola şifreli tam yerel yedekleme ve geri yükleme**, temel CSV dışa aktarma, kategori bazlı silme, sıfır hesap. | **Zamanlanmış otomatik yerel yedek hatırlatma + çoklu cihaz geçiş asistanı**, filtrelenmiş/tarih aralıklı gelişmiş CSV & JSON dışa aktarma paketleri. | Kullanıcı verisi asla rehin alınmaz; güven tam kalır. |
| **Görünüm & Paylaşım (`ShareCard`)** | Açık/Koyu tema, standart `ShareCard` (haftalık özet, 1080×1080 ve 9:16). | **6+ özel renk paleti & AMOLED saf siyah tema**, **özel uygulama ikonları (Android activity-alias)**, **Plus `ShareCard` temaları** (kas hacmi, PR kartı, 30/100 gün seri rozet kartı, şeffaf PNG sticker dışa aktarma). | Yüksek kozmetik statü değeri, sıfır işlevsel engel. |

### 3.3 Bağlamsal (Doğal) Plus Keşif Noktaları (Agresif Pop-Up Yok)

- **Asla yapılmayacaklar:** Açılışta tam ekran paywall, geri sayım sayacı (sahte aciliyet), "Hayır, sağlıksız kalmak istiyorum" tarzı karanlık kalıplar (dark patterns), kullanım ortasında rastgele pop-up.
- **Doğal keşif anları (Contextual Soft Prompts):**
  1. Kullanıcı 4. özel antrenman programını veya 4. özel alışkanlığını oluşturmaya çalıştığında yumuşak bir alt sayfa (bottom sheet): *"Ücretsiz planda 3 özel şablon dahil. Sınırsız şablon ve kas hacmi grafikleri için NeoWell Plus'ı keşfet."*
  2. Grafik ekranında `90G` / `1Y` / `Tümü` sekmesine dokunulduğunda bulanıklaştırılmış önizleme + tek satırlık Plus daveti.
  3. Hekim raporu PDF dışa aktarma ekranında *"Temel Liste (Ücretsiz)"* yanında *"Klinik Özet PDF (Plus)"* seçeneği.
  4. Ayarlar üstünde zarif, tek satırlık Plus kartı (aktifse *"NeoWell Plus Destekçisi ★"* rozeti).

---

## 4. Önerilen SKU Mimarisi ve 12 Anahtar Küresel Pazar PPP Fiyatlandırma Tablosu

### 4.1 Önerilen Google Play SKU Seti

| SKU ID | Play Ürün Tipi | Rol & Psikolojik Çıpa | Teklif / Yapı |
|---|---|---|---|
| `neowell_plus_yearly` | `SUBS` (Abonelik) | **Ana Gelir Motoru ("En Popüler" rozetli)** | **7 gün ücretsiz deneme** + yıllık otomatik yenileme (aylık plana göre **%50–58 tasarruf**). |
| `neowell_plus_lifetime` | `INAPP` (Non-Consumable) | **Abonelik Karşıtları & Yüksek Nakit Akışı** | Tek seferlik ödeme; yıllık fiyatın **2,2x–2,5x** katı (kullanıcı için "2 yılda kendini amorti eder" net matematiği). |
| `neowell_plus_monthly` | `SUBS` (Abonelik) | **Fiyat Çıpası (Decoy) & Düşük Giriş Bariyeri** | Denemesiz veya 3 gün denemeli aylık plan; yıllık planı çekici kılmak için çıpa görevi görür. |
| `neowell_tip_coffee` *(Opsiyonel P2)* | `INAPP` (Consumable) | **Mevcut Plus Kullanıcılarından Ek Destek** | Yalnızca zaten Lifetime/Plus sahibi olanların Ayarlar → Hakkında ekranında gördüğü gönüllü destek (yıllık fiyatın ~%20'si). |

### 4.2 12 Anahtar Küresel Pazar İçin PPP Fiyatlandırma Tablosu (2026)

Baz fiyat ABD (`US`) için sektör medyanının (`$39,99/yıl`) bilinçli olarak altında, **"Etik & Erişilebilir Bağımsız Uygulama"** tatlı noktasında (`$24,99/yıl`, `$4,99/ay`, `$59,99 ömür boyu`) konumlandırılmıştır. Bu fiyatlama, MyFitnessPal (`$79,99/yıl`) ve Lose It!/MacroFactor (`$71,99/yıl`) karşısında **%65+ fiyat avantajı** yaratarak dönüşüm oranını kategori medyanının üzerine taşır. Tüm yerel fiyatlar psikolojik yuvarlama (charm pricing) ve yerel KDV dahil Play Console kurallarına göre ayarlanmıştır:

| # | Ülke / Pazar | Bölge Kodu | Tier | PPP Çarpanı (US=1,00) | Aylık (`monthly`) | Yıllık (`yearly`) | Yıllık Aylık Eşdeğeri | Ömür Boyu (`lifetime`) | Yerel Ödeme & Pazar Notu |
|---|---|---|---|---|---|---|---|---|---|
| 1 | **ABD** | `US` | Tier 1 | `1,00x` | **$4,99** | **$24,99** | $2,08/ay | **$59,99** | Baz pazar. 7 gün denemeli yıllık plan satışların ~%65'ini alır. |
| 2 | **Birleşik Krallık** | `GB` | Tier 1 | `0,98x` | **£4,49** | **£21,99** | £1,83/ay | **£54,99** | %20 KDV dahil. Gizlilik ve NHS uyumlu hekim PDF raporu güçlü satış noktası. |
| 3 | **Almanya (DACH)** | `DE` | Tier 1 | `0,96x` | **€4,99** | **€24,99** | €2,08/ay | **€59,99** | GDPR/Datenschutz hassasiyeti en yüksek pazar; **Lifetime oranı %40+** beklenir. |
| 4 | **Fransa** | `FR` | Tier 1 | `0,94x` | **€4,99** | **€22,99** | €1,92/ay | **€54,99** | Open Food Facts'in anavatanı; barkod tarama + sıfır hesap çok yüksek dönüşüm sağlar. |
| 5 | **Avustralya** | `AU` | Tier 1 | `0,95x` | **A$6,99** | **A$34,99** | A$2,92/ay | **A$84,99** | Yüksek fitness harcama eğilimi; yıllık plan baskın. |
| 6 | **İspanya** | `ES` | Tier 2 | `0,78x` | **€3,99** | **€18,99** | €1,58/ay | **€44,99** | Güney Avrupa PPP dengesi; Android pazar payı %75+. |
| 7 | **Suudi Arabistan** | `SA` | Tier 2 | `0,78x` | **SAR 14,99** | **SAR 74,99** | SAR 6,25/ay | **SAR 179,99** | Yüksek ARPU + **Ramazan modu** + Arapça RTL desteği ile doğal rekabet üstünlüğü. |
| 8 | **Meksika** | `MX` | Tier 2 | `0,52x` | **MX$49** | **MX$249** | MX$20,75/ay | **MX$599** | LatAm çapa pazarı. OXXO nakit/pending ödeme desteği kritik. |
| 9 | **Brezilya** | `BR` | Tier 2 | `0,48x` | **R$14,90** | **R$69,90** | R$5,82/ay | **R$169,90** | Dev Android pazarı (%80+ pay). PIX desteği ve lokal charm pricing (`.90`) şart. |
| 10 | **Türkiye** | `TR` | Tier 2 | `0,38x` | **₺79,99** | **₺349,99** | ₺29,16/ay | **₺899,99** | Ana vatan pazarı. 818+ yerel Türk yemeği + Ramazan modu; enflasyon için 6 ayda bir PPP gözden geçirmesi. |
| 11 | **Hindistan** | `IN` | Tier 3 | `0,24x` | **₹99** | **₹499** | ₹41,58/ay | **₹1.299** | Ultra hacimli Android pazarı (%95+ pay). UPI AutoPay + `PENDING` desteği zorunlu. |
| 12 | **Endonezya** | `ID` | Tier 3 | `0,24x` | **Rp 19.000** | **Rp 99.000** | Rp 8.250/ay | **Rp 249.000** | Güneydoğu Asya lideri + dünyanın en büyük Müslüman nüfusu (Ramazan modu altın madeni!). GoPay/OVO/DANA uyumlu. |

**Ek Referans Pazarları (Otomatik Kur Çevirimi Yerine Manuel PPP):**
- **Polonya (`PL`, Tier 2 — `0,65x`):** `14,99 zł / ay`, `69,99 zł / yıl`, `169,99 zł ömür boyu`.
- **Portekiz (`PT`, Tier 2 — `0,72x`):** `€3,49 / ay`, `€16,99 / yıl`, `€39,99 ömür boyu`.
- **Filipinler (`PH`, Tier 3 — `0,26x`):** `₱69 / ay`, `₱349 / yıl`, `₱899 ömür boyu`.
- **Mısır (`EG`, Tier 3 — `0,20x`):** `EGP 49,99 / ay`, `EGP 249,99 / yıl`, `EGP 649,99 ömür boyu` (Arapça RTL + Ramazan).

> **Operasyonel Kural:** Play Console'da fiyatlar yalnızca US bazlı otomatik çeviriye bırakılmamalı; yılda iki kez (Ocak ve Temmuz) Dünya Bankası PPP endeksi ve Play Console dönüşüm raporlarına göre `PricePush` veya Play Developer Publishing API betiğiyle toplu güncellenmelidir.

### 4.3 Ölçeklenebilir Gelir Projeksiyonu (Google %15 Komisyon Sonrası Net Gelir)

Muhafazakâr senaryoda (Etik Freemium karma dönüşüm **%2,2**, küresel coğrafi dağılım ağırlıklı ortalama efektif 1. yıl ödeyici geliri **`$16,50`**, ilk `$1M` için %15 Google komisyonu; `$1M` üzeri aboneliklerde %15 sabit, tek seferliklerde %30):

| Büyüme Aşaması | Kümülatif İndirme | Ödeme Yapan Kullanıcı (%2,2) | Tahmini Brüt Gelir (12 Ay) | Net Geliştirici Geliri (Play Komisyonu Sonrası) |
|---|---|---|---|---|
| **Aşama 1 (Çekirdek)** | 100.000 | 2.200 | $36.300 | **~$30.855** |
| **Aşama 2 (Küresel Açılım)** | 1.000.000 | 22.000 | $363.000 | **~$308.550** |
| **Aşama 3 (Küresel Ölçek)** | 10.000.000 | 220.000 | $3.630.000 | **~$2.900.000+** *(abonelik yenilemeleri hariç ilk yıl)* |

---

## 5. Google Play 2025–2026 Sıralama Algoritması ve Teknik ASO Mühendisliği

Google Play'in 2025–2026 keşif ve sıralama motoru dört ana sütuna dayanır: **(1) Teknik Kalite (Android Vitals), (2) İndirme Hızı ve Dönüşüm Oranı (CVR), (3) Değerlendirme Puanı ve Hızı (Ratings Velocity), (4) Semantik Alaka Düzeyi ve 1./7./30. Gün Tutunma (Retention).**

### 5.1 Android Vitals "Kötü Davranış" (Bad Behavior) Eşikleri

Google Play, **28 günlük hareketli ortalama** üzerinden her gün uygulamayı denetler. Aşağıdaki eşikler aşılırsa organik sıralama otomatik düşürülür ve mağaza sayfasına kullanıcıyı caydıran kırmızı uyarı etiketi eklenir:

| Android Vitals Metriği | Google Kötü Davranış Eşiği | NeoWell İç Hedef (SLA) | NeoWell Özel Risk Alanı & Koruma |
|---|---|---|---|
| **Kullanıcı Algılı Çökme (Overall Crash Rate)** | **%1,09** (DAU bazlı) | **<%0,25** | WebView/Capacitor OOM ve ML Kit kamera/OCR bellek sızıntıları. `smoke-release.sh` testine düşük RAM (2 GB) senaryosu eklenmeli. |
| **Cihaz Bazlı Çökme (Per-Device Crash)** | **%8,00** (tek modelde) | **<%1,50** | Xiaomi/Samsung/Tecno OEM'lerde `AlarmActivity` tam ekran intent ve Health Connect izin istisnaları sıkı `try/catch` ile sarılmalı. |
| **Kullanıcı Algılı ANR Oranı** | **%0,47** (DAU bazlı) | **<%0,15** | `BillingPlugin.java` ve `StepSnapshotReceiver` / `MotionReceiver` içinde ana iş parçacığında (UI thread) ağır disk I/O veya senkron sorgu asla yapılmamalı. |
| **Aşırı Kısmi Uyanıklık Kilidi (Wake Lock)** | Google Vitals arka plan pili eşiği | **Sıfır gereksiz wake lock** | `MotionGpsService` yürüyüş bitince mutlaka `stopSelf()` çağırmalı; ilaç alarmı ekran uyandırması kısa zaman aşımıyla serbest bırakılmalı. |
| **16 KB Bellek Sayfası & API 36** | 2026 Zorunlu | **Tam Uyumlu (Mevcut!)** | NeoWell CI hattında (`docs/distribution.md:32`) hâlihazırda doğrulanıyor — büyük avantaj! |

> **Kritik Fark:** Firebase Crashlytics hata oranını *oturum başına*, Android Vitals ise *günlük aktif kullanıcı (DAU) başına* ölçer. Sıfır-analitik mimarideki NeoWell için tek resmi izleme ekranı **Google Play Console → Android Vitals** panelidir; her sürüm önce %5 → %20 → %50 → %100 kademeli dağıtımla (Staged Rollout) çıkılmalıdır.

### 5.2 APK / AAB Boyutu ve Dönüşüm İlişkisi

- **6 MB = -%1 Dönüşüm Kuralı:** Google Play verilerine göre 100 MB altındaki uygulamalarda her +6 MB indirme boyutu artışında mağaza dönüşüm oranı ortalama **%1 düşer**. Hindistan, Endonezya, Brezilya ve Türkiye'deki 32–64 GB depolamalı cihazlarda bu etki **1,5x–2x** katlanır.
- **NeoWell Optimizasyon Hedefi (<20 MB AAB Teslimatı):**
  1. **R8 & Resource Shrinking (`minifyEnabled true`, `shrinkResources true`)** derhal açılmalıdır.
  2. ML Kit `text-recognition` şu an uygulama içine gömülü (`16.0.1`). AAB kullanıldığı için Google Play cihaza yalnızca kendi ABI'sini (`arm64-v8a`) gönderir; buna ek olarak Play Feature Delivery (isteğe bağlı dinamik modül) değerlendirilerek ilk indirme boyutu **12–16 MB** bandına çekilebilir. Bu, NeoWell'i rakiplerinden (MyFitnessPal ~95 MB, Yazio ~85 MB, Samsung Health ~120 MB) **5x daha hafif** yapar ve Tier 2/3 pazarlarda organik CVR'yi %8–15 yukarı çeker.

### 5.3 Google Play In-App Review API Entegrasyon Tasarımı

Değerlendirme ortalamasının **4,6★+** ve aylık yorum hacminin yüksek olması Play Store algoritmasının en güçlü güven sinyallerinden biridir.
- **Politika Kırmızı Çizgileri (Kesin Yasak):** Akışı başlatmadan önce *"Uygulamamızı beğendin mi?"* veya *"5 yıldız verir misin?"* gibi ön eleme sorusu sormak (review gating) Google Play politikasına kesin aykırıdır ve hesap askıya alma sebebidir. Native diyalog olduğu gibi, değiştirilmeden gösterilir.
- **Fire-and-Forget & Cooldown:** API diyalogun gösterilip gösterilmediğini döndürmez. İstemci tarafında son tetiklemeden itibaren en az **60 gün** bekleme süresi ve sürüm başına en fazla 1 istek kuralı uygulanmalıdır.
- **NeoWell İçin 3 İdeal "Başarı Anı" (Success Moment) Tetikleyicisi:**
  1. Kullanıcı **7 günlük aktif kayıt serisini** ilk kez tamamladığında (ana ekrana dönüşte).
  2. Kullanıcı **3. antrenmanını** başarıyla bitirip özet ekranını kapattığında.
  3. Kullanıcı ilk kez **şifreli yedeğini** veya **haftalık özetini** hatasız tamamladığında (ve son 7 günde hiçbir hata/çökme yaşanmamışsa).
- Ayarlar menüsündeki *"Play Store'da değerlendir"* düğmesi ise In-App Review API'yi değil, doğrudan `market://details?id=com.neowell.app` derin bağlantısını açmalıdır.

### 5.4 Store Listing Experiments, 30 Karakterlik Başlıklar ve Custom Store Listings (CSL)

#### A. 30 Karakterlik Başlık Yeniden Tasarımı (Mevcut: 7/30 → Hedef: 28–30/30)
Google Play başlık politikasına %100 uyumlu ("Free/No Ads/Best" spam kelimeleri olmadan), marka + en yüksek hacimli arama terimlerini birleştiren öneriler:

| Dil / Pazar | Önerilen Başlık (≤30 Karakter) | Karakter | Önerilen Kısa Açıklama (≤80 Karakter, Politika Güvenli) |
|---|---|---|---|
| **Türkçe (`tr-TR`)** | `NeoWell: Kalori, Spor & Sağlık` | 30 | `Hesapsız, çevrimdışı diyet, su, salon antrenmanı ve ilaç günlüğü. Verin sende.` |
| **İngilizce (`en-US/GB`)** | `NeoWell: Calorie, Gym & Health` | 30 | `Private offline food, water, workout & medication tracker. No account needed.` |
| **Almanca (`de-DE`)** | `NeoWell: Kalorien & Training` | 28 | `Ohne Konto & offline: Ernährung, Wasser, Krafttraining, Medikamente & PDF.` |
| **İspanyolca (`es-ES/419`)**| `NeoWell: Calorías, Gym y Salud`| 30 | `Diario privado y offline de comida, agua, pesas y salud. Sin crear cuenta.` |
| **Fransızca (`fr-FR`)** | `NeoWell : Calories & Sport` | 26 | `Suivi privé hors ligne : repas, eau, musculation, médicaments. Sans compte.` |
| **Portekizce (`pt-BR`)** | `NeoWell: Calorias, Treino` | 25 | `Diário privado offline de dieta, água, academia e saúde. Sem criar conta.` |
| **Arapça (`ar`)** | `NeoWell: سعرات، رياضة وصحة` | 26 | `يوميات التغذية والماء والتمارين والأدوية بدون حساب وبخصوصية تامة على هاتفك.` |

#### B. İngilizce & Küresel Açıklama Düzeltmesi
İngilizce (`en-US`, `en-GB`, `en-AU`, `en-IN`) mağaza metnindeki *"700+ Turkish dishes"* ifadesi kaldırılıp yerine **"Barcode scanner (Open Food Facts global database), on-device nutrition label OCR, custom recipes, and 700+ built-in foods"** yazılmalıdır. Türk mutfağı yalnızca `tr-TR` ve `de-DE` (diaspora) listelemelerinde öne çıkarılmalıdır.

#### C. 50 Custom Store Listings (CSL) ile Pazar Segmentasyonu
Google Play'in sunduğu 50 adede kadar **Özel Mağaza Girişi (CSL)** özelliği kullanılarak tek tip global sayfa yerine pazar niyetine özel açılış sayfaları kurulmalıdır:
1. **DACH (`DE/AT/CH`) CSL:** 1. ekran görüntüsü doğrudan *"Kein Konto. Keine Cloud. 100% auf deinem Gerät."* (Gizlilik/Datenschutz liderliği).
2. **MENA + Endonezya + Malezya (`SA/AE/EG/ID/MY`) CSL:** Ramazan döneminde (Şaban–Ramazan ayları) 1. ekran görüntüsü ve öne çıkan grafik **Ramazan İmsak/İftar + Su/Öğün Planlama** odaklı CSL'ye çevrilir (sezonsal CVR artışı %25–40!).
3. **ABD / UK (`US/GB`) CSL:** *"No Subscription Traps. Free Barcode Scanner & Gym Log."* — MyFitnessPal'dan kaçan kullanıcıların doğrudan arama niyetini yakalar.
4. **Hindistan (`IN`) & Brezilya (`BR`) CSL:** *"Ultra-Light (<15 MB) & Works 100% Offline"* vurgusu + yerel para birimi/besin ekran görüntüleri.

#### D. Store Listing Experiments (A/B Test Disiplini)
- Her test **en az 7–14 gün** çalıştırılmalı (hafta içi + hafta sonu döngüsü).
- Tek seferde **yalnızca 1 değişken** test edilmeli (1. Sıra: Uygulama ikonu → 2. Sıra: İlk 3 ekran görüntüsünün başlık ve düzeni → 3. Sıra: Kısa açıklama).
- Kazanan varyant yalnızca yükleme oranına değil, **1. gün tutunma (Day-1 Retention)** metriğine göre seçilmelidir.

---

## 6. Viral Büyüme Motoru (`ShareCard` v2) ve 0 → 100K → 1M → 10M+ İndirme Ölçekleme Yol Haritası

### 6.1 `ShareCard` v2: Sıfır-PII Viral Döngü Mühendisliği

Sağlık ve Fitness uygulamalarında klasik *"Arkadaşını davet et, 1 hafta kazan"* pop-up'larının K-faktörü `0,02–0,10` bandında kalır. Strava, Hevy ve Duolingo'yu milyonlara taşıyan mekanizma **içerik odaklı statü paylaşımıdır**:
$$\text{Eylem (Antrenman / Seri)} \rightarrow \text{Sıfır-PII Statü Kartı} \rightarrow \text{Instagram / TikTok / WhatsApp} \rightarrow \text{Merak & Organik İndirme}$$

`www/modules/insights/sharecard.js` için somut v2 yükseltme planı:
1. **Çift Format Seçici:** Tek dokunuşla **9:16 Dikey Hikaye (`1080×1920`)** (varsayılan) ve **1:1 Kare (`1080×1080`)** + şeffaf arka planlı PNG sticker (kullanıcı kendi spor salonu veya yürüyüş fotoğrafının üstüne Instagram Story'de yapıştırabilsin — Strava'nın en viral özelliği!).
2. **4 Dinamik Kart Şablonu (Hepsi %100 Sıfır-PII — kilo, ilaç, tansiyon, tahlil yok):**
   - *Antrenman & PR Kartı:* Toplam kaldırılan hacim (`kg`), kırılan yeni rekor (`Yeni PR!`), çalışılan kas grubu mini silüeti.
   - *Seri & Disiplin Kartı:* 7 / 14 / 30 / 100 günlük seri alevi/halkası + 7 günlük aktiflik çubukları.
   - *Haftalık Özet Kartı:* Mevcut 4 metriğin modern, yüksek kontrastlı tipografi ve mini grafiklerle yenilenmiş hali.
   - *Ramazan / Oruç Tamamlama Kartı:* İsteğe bağlı açılan oruç/Ramazan günlerinde su ve disiplin özeti (MENA, TR ve ID'de devasa organik paylaşım potansiyeli).
3. **Doğal Paylaşım Tetikleyicisi:** Antrenman bitirme ekranında (yeni PR kırıldığında) ve 7/30/100 gün seri miladında tek satırlık *"Başarını paylaş (kişisel veri içermez)"* düğmesi.
4. **Dönüşüm Köprüsü:** Kartın alt köşesinde zarif, spam durmayan küçük bir marka damgası: `NeoWell · play.google.com/store/apps/details?id=com.neowell.app` (veya kısa alan adı `neowell.app` + opsiyonel mini QR kod).

### 6.2 Aşama 1: 0 → 100.000 İndirme (Ay 1–6 — Ürün-Pazar Uyumu & Organik Çekirdek)

- **Odak Pazarlar:** Türkiye (`TR`), Almanya/Avusturya/İsviçre (`DE/AT/CH`) ve İngilizce (`US/GB`).
- **Teknik Temel (Hafta 1–4):** PBL 8 yükseltmesi + `PENDING` desteği + R8/minify + `ReviewPlugin` + Etik Plus özellik sınırı + 30 karakterlik ASO başlıkları + İngilizce metin düzeltmesi.
- **İlk 10.000 Kaliteli Kullanıcı ve 4,7★ Çekirdek:**
  - Reddit (`r/privacy`, `r/degoogle`, `r/fitness`, `r/loseit`, `r/AndroidApps`, `r/fossdroid` tarzı topluluklarda *"MyFitnessPal barkodu paralı yaptı, ben hesapsız ve çevrimdışı alternatif yaptım"* anlatısı — kurallara uygun, şeffaf geliştirici hikâyesi).
  - Türkiye'de Ekşi Sözlük, Technopat, Reddit `r/Turkey`/`r/FitnessTR`, YouTube/Instagram diyetisyen ve doğal vücut geliştirme mikro-içerik üreticileri (5K–50K takipçili 20 üreticiye ücretsiz Plus promosyon kodu — Play Console Promo Codes ile sıfır maliyet!).
- **ASO Döngüsü:** İlk 1.000 yorum sonrası Play Console'daki gerçek arama terimlerine (Search Terms) göre kısa/uzun açıklama optimizasyonu; 2 haftada bir ikon ve ilk 3 ekran görüntüsü A/B testi.
- **Hedef KPI'lar:** Mağaza CVR **≥%28**, 4,6★+ puan, Crash <%0,3, Plus dönüşümü ≥%1,8, Aylık Gelir `$2.500–$4.000`.

### 6.3 Aşama 2: 100.000 → 1.000.000 İndirme (Ay 7–18 — PPP Küresel Açılım & Viral Motor)

- **Odak Pazarlar:** İspanyolca (`ES`, `MX`, `CO`, `AR`), Portekizce (`BR`, `PT`), Fransızca (`FR`), Arapça (`SA`, `AE`, `EG`) ve İngilizce (`US`, `UK`, `AU`, `CA`).
- **CSL & Sezonsal Büyüme Dalgaları:**
  - **Ocak ("Yeni Yıl" Dalgası):** Sağlık & Fitness kategorisinde yıllık indirmelerin %25–30'u Ocak–Şubat döneminde gerçekleşir. Aralık ortasında tüm Tier 1/2 CSL'leri ve yıllık plan deneme teklifleri yayında olmalıdır.
  - **Ramazan Dalgası:** Türkiye, Suudi Arabistan, Mısır, BAE, Endonezya ve Malezya'da Ramazan'dan 3 hafta önce Ramazan CSL'leri ve yerel mikro-influencer dalgası başlatılır.
- **Viral Motor (`ShareCard` v2) Aktivasyonu:** Şeffaf PNG sticker + PR/Seri kartları ile aylık aktif kullanıcıların en az %8–12'sinin ayda 1+ kart paylaşması hedeflenir (`K-faktör ≥ 0,15–0,25` organik çarpan).
- **Ücretli Büyüme (Kendi Kendini Finanse Eden Google App Campaigns — ACi/ACe):** Organik RPI `$0,40+` bandına oturduğunda, Google Ads App Campaigns üzerinden Tier 2/3'te CPI `$0,08–$0,20`, Tier 1'de yalnızca yüksek niyetli arama kelimelerinde (*"offline calorie tracker"*, *"no account gym log"*) kârlı ölçekleme başlatılır.
- **Hedef KPI'lar:** 10+ dilde yerel ilk 20 anahtar kelime sıralaması, 15.000+ değerlendirme (4,7★), Aylık Net Gelir `$25.000–$35.000`.

### 6.4 Aşama 3: 1.000.000 → 10.000.000+ İndirme (Ay 19–36 — Android Küresel Hakimiyeti)

- **Odak Pazarlar:** Hindistan (`IN` — Hintçe + İngilizce), Endonezya (`ID` — Endonezce), Filipinler (`PH`), Polonya (`PL`), İtalya (`IT`), Japonya (`JA`) ve Güney Kore (`KO`).
- **Yerelleştirilmiş Besin Paketleri (İsteğe Bağlı Play Asset Delivery):** Uygulama boyutunu şişirmeden Hint, Endonezya, Brezilya, Meksika ve Arap mutfakları için hafif yerel besin paketlerinin kullanıcı seçimiyle indirilmesi (veya gömülü sıkıştırılmış JSON indeksleri).
- **Ekosistem & Medya Otoritesi:**
  - Google Play **Editörün Seçimi (Editor's Choice)** ve **Best of Google Play (Personal Growth / Everyday Essentials)** adaylığı — sıfır veri toplama + 16 KB/API 36 + erişilebilirlik + Android Vitals mükemmelliği Google editör ekibinin 1 numaralı kriteridir.
  - Teknoloji ve gizlilik medyası (Android Authority, 9to5Google, XDA, Heise.de, Chip.de, ShiftDelete, Webtekno) için *"Hesapsız, bulutsuz, reklamsız 1M+ indirmeli sağlık uygulaması"* PR dosyaları.
  - Strava / Health Connect çift yönlü ekosistem görünürlüğü (NeoWell antrenmanlarının Health Connect üzerinden diğer ekosistemlere temiz akışı).
- **Hedef KPI'lar:** 50+ ülkede Sağlık & Fitness Top 20, `<15 MB` AAB teslimatı, `K-faktör ≥ 0,25`, Yıllık Net Gelir **`$2,5M–$3,5M+`**.

---

## 7. Önceliklendirilmiş Teknik ve Operasyonel Aksiyon Planı

| Öncelik | Aksiyon | İlgili Dosya / Platform | Tahmini Efor | Beklenen Etki |
|---|---|---|---|---|
| **P0 (Acil Blocker)** | Play Billing Library `7.1.1` → `8.0.0+` yükseltmesi; `PENDING` ödeme işleme, `acknowledge` retry, `offerToken` deneme seçimi, `priceAmountMicros` döndürme ve `resume` senkronizasyonu. | `scripts/patch-android.js`, `assets/android/BillingPlugin.java`, `www/modules/billing/billingui.js` | 2–3 gün | Play Store reddi önlenir; Tier 2/3 ödeme kaybı ve 3 günlük otomatik iade riski sıfırlanır. |
| **P0 (Acil ASO)** | 7 dilde 30 karakterlik başlık güncellemesi + İngilizce metindeki *"Turkish dishes"* hatasının düzeltilmesi + 12 pazar PPP fiyatlarının Play Console'a girilmesi + 7 gün ücretsiz deneme + Grace Period/Account Hold aktivasyonu. | `docs/store-listing.md`, Google Play Console | 1 gün | Organik arama gösterimi +%40–80; küresel dönüşüm +%35–60; istemsiz churn -%15. |
| **P1 (Gelir 10x)** | Etik NeoWell Plus özellik sınırlarının (sınırsız şablon, 90G/1Y/Tümü grafikler, klinik PDF raporu, AMOLED/özel temalar) ve yenilenmiş değer odaklı `billingui.js` ekranının yayına alınması. | `www/modules/billing/`, ilgili modüller | 1–2 hafta | İndirme→Ödeme dönüşümü `%0,3` → `%2,2+` (RPI 10x–15x artış). |
| **P1 (ASO & Vitals)** | Release AAB'de R8 (`minifyEnabled true`, `shrinkResources true`) açılması + `ReviewPlugin.java` (In-App Review API) başarı anı tetikleyicileri. | `scripts/patch-android.js`, `assets/android/ReviewPlugin.java` | 2–3 gün | AAB boyutu düşüşü (CVR +%3–8); 4,7★ değerlendirme hızı 3x artış. |
| **P2 (Viral & Ölçek)** | `ShareCard` v2 (9:16 dikey, şeffaf PNG sticker, PR/Seri/Ramazan kartları, kısa URL/QR) + 4 bölge için Custom Store Listings (DACH, US/UK, MENA/ID Ramazan, IN/BR) + Hintçe/Endonezce lokalizasyon. | `www/modules/insights/sharecard.js`, Google Play Console | 1–2 hafta | Organik K-faktör artışı ve 100K → 1M+ ölçekleme motoru. |
