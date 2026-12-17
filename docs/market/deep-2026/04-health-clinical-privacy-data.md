# NeoWell 2026 Derin Pazar, Klinik Güvenlik, Gizlilik ve Veri Mimarisi Araştırma Dosyası (Team D)

> **Kapsam:** İlaçlar ve Tam Ekran Alarm (`meds`), Hayati Değerler (`vitals`), Tahlil/Laboratuvar (`labs`), Adet Döngüsü (`cycle`), Kamera Nabız & Health Connect (`pulse`), Vücut Ölçüleri (`measures`), İlerleme Fotoğrafları (`data/photo*`), İçgörüler & Hekim Raporu (`insights`), Geçmiş & Arama (`history`), Gizlilik, Güvenlik, Şifreli Yedek, CSV/JSON ve FHIR R4 (`data`, `billing`, `AndroidManifest.xml`).  
> **Tarih:** 2026 | **Metodoloji:** NeoWell kaynak kodu tam denetimi + 2025–2026 gerçek pazar fiyatlandırmaları, uygulama mağazası 1★/5★ yorum temaları, FTC/Meta/GDPR dava kayıtları ve Google Play Health Apps politika gereksinimleri.

---

## 1. Yönetici Özeti ve 2025–2026 Pazar Kırılımı

2025–2026 dönemi, dijital sağlık uygulamalarında iki büyük kırılmaya sahne oldu:
1. **Agresif Paywall İsyanı (Medisafe Şoku — 1 Ocak 2026):** Pazarın en bilinen ilaç hatırlatıcısı **Medisafe**, 1 Ocak 2026 itibarıyla ABD dışındaki kullanıcılarda ücretsiz planı fiilen kaldırdı; ABD ve genel ücretsiz katmanda ise **maksimum 2 ilaç sınırı** getirdi (Premium: \$4,99/ay veya \$39,99/yıl). Kronik hastalar Reddit (`r/androidapps`, MoneySavingExpert) ve Play Store'da 1★ yağmuruyla **MyTherapy**, **MedTimer** ve **Apple Health**'e göç etmeye başladı.
2. **Gizlilik Çöküşü (Frasco v. Flo Health & Meta Jüri Kararı — Ağustos 2025 / 2026):** Ağustos 2025'te Kaliforniya federal jürisi, **Meta**'yı Flo Health SDK entegrasyonu üzerinden üreme sağlığı verilerini hedefli reklam için izinsiz topladığı gerekçesiyle California Invasion of Privacy Act (CIPA) kapsamında **kusurlu buldu**. Flo Health ve Google toplam **\$56 milyonluk** uzlaşma havuzuna girdi (2026 sonu onay süreci). Bu karar, "sıfır sunucu / cihaz içi (local-first)" sağlık uygulamaları için tarihi bir güven penceresi açtı.

**NeoWell'in Stratejik Konumu:** NeoWell; sıfır hesap, sıfır reklam, sıfır izleyici SDK, sıfır temel özellik paywall'ı (`BillingLib` gönüllü destek/Plus modeli), OWASP 2023+ uyumlu **PBKDF2-SHA256 (600.000 iterasyon) + AES-256-GCM** şifreli yedekleme, **30 günlük giden ağ defteri (`NetLog`)**, **HL7 FHIR R4** dışa aktarma ve sıkı **sıfır-tıbbi-yorum (non-SaMD)** klinik duruşuyla teknik ve etik açıdan pazarın en temiz mimarilerinden birine sahiptir. Buna karşın **ilaç etkileşimi veritabanı eksikliği, Health Connect'in yalnızca salt-okunur 3 metrikle sınırlı kalması (FHIR Medical Records API yok), Bluetooth tansiyon/glukometre cihaz senkronizasyonu olmaması ve İngilizce/global ölçekte FHIR kapsamının darlığı** büyümeyi sınırlayan temel boşluklardır.

### Konsolide Modül Skor Tablosu (NeoWell vs. Pazar Lideri)

| Modül / Özellik | NeoWell Skoru | Pazar Lideri | Lider Skoru | Fark & Stratejik Durum |
| :--- | :---: | :--- | :---: | :--- |
| **1. İlaçlar & Tam Ekran Alarm** | **8,5 / 10** | MyTherapy / Apple Health | 8,8 / 10 | OEM alarm tanılaması, Ramazan kaydırma & çift doz koruma rakipsiz; etkileşim kontrolü ve barkod/reçete girişi eksik. |
| **2. Hayati Değerler (Tansiyon & Şeker)** | **7,8 / 10** | mySugr / Blood Pressure Companion | 8,7 / 10 | Kriz kutusu, seans ortalaması ve ilaç-zaman korelasyonu çok güçlü; Bluetooth cihaz/CGM senkronu ve eHbA1c yok. |
| **3. Tahlil / Laboratuvar (PDF & OCR)** | **8,2 / 10** | Guava Health / Apple Health | 9,0 / 10 | Yerel `pdf.js` + ML Kit OCR + PII temizleme harika; 44 biyobelirteç sözlüğü dar, e-Nabız/FHIR import yok. |
| **4. Adet Döngüsü & Semptomlar** | **8,0 / 10** | Drip / Clue | 8,6 / 10 | Sıfır bulut, bildirim/widget/arşiv izolasyonu elit düzeyde; BBT/servikal mukus ve kapsamlı semptom takibi sınırlı. |
| **5. Kamera Nabız (PPG) & Health Connect** | **7,2 / 10** | Apple Health / Guava Health | 9,0 / 10 | Otokorelasyon + parabolik PPG algoritması bilimsel; Health Connect salt-okunur (3 metrik), HRV/SpO2/yazma yok. |
| **6. Vücut Ölçüleri** | **7,5 / 10** | Bearable / Apple Health | 8,2 / 10 | WHtR + 6 bölge + erişilebilir grafik temiz; 3D/şablon rehber ve tartı/Bluetooth entegrasyonu yok. |
| **7. İlerleme Fotoğrafları** | **7,6 / 10** | Private/Local Fitness Vaults | 8,3 / 10 | IndexedDB izolasyonu + `FLAG_SECURE` mükemmel; şifreli opsiyonel dışa aktarma/taşıma aracı olmaması veri kaybı riski. |
| **8. İçgörüler, Hekime Hazırlan & Deney** | **8,6 / 10** | Bearable / Guava Health | 9,1 / 10 | Welch t + Cohen d istatistiği ve 14 gecelik A/B deney eşsiz; özel semptom/tetikleyici korelasyonu genişletilmeli. |
| **9. Geçmiş, Normal Aralık & Arama** | **8,3 / 10** | Guava Health / Bearable | 8,8 / 10 | 56 günlük Medyan ± 4×MAD kişisel bandı ve Türkçe arama çok iyi; etiketleme (tag) ve çapraz filtreleme geliştirilebilir. |
| **10. Gizlilik, Güvenlik, Yedek & FHIR R4** | **9,2 / 10** | Apple Health / Drip | 9,4 / 10 | 600K PBKDF2 + AES-256-GCM + `NetLog` + `FLAG_SECURE` Android'de lider; FHIR kapsamı ve bulut-senkron kolaylığı artmalı. |

---

## 2. Modül Bazlı Derin Analiz, Rakip Kıyaslamaları ve Aksiyon Planları

### 2.1. İlaçlar ve Tam Ekran Alarm (`www/modules/meds/`)

#### NeoWell Gerçek Kod Uygulaması (`medlib.js`, `alarmlib.js`, `medui.js`, `index.js`)
- **Limitler ve Veri Modeli:** Maksimum `MAXM = 20` ilaç, ilaç başına `MAXT = 6` günlük saat, `MAXLOG = 50.000` (uyarı `WARNLOG = 40.000`) kayıt, `MAXH = 24` zamanlama geçmişi sürümü (`h`), `NAME_MAX = 60` karakter, stok tavanı `STOCK_MAX = 99.999`.
- **Zamanlama ve Uyum (Adherence) Matematiği:** Günlük, haftanın belirli günleri (`w`), her N günde bir (`iv: 2..60`, çapa gün `ia`), gerektiğinde (`prn` + minimum aralık `gap: 1..48` saat), aç/tok/yemekle (`empty`/`full`/`with`), saat başına farklı doz/adet (`q`), başlangıç/bitiş kür tarihleri (`s`, `e`). Zamanlama değiştirildiğinde eski sürüm `h` dizisine yazılır (`revise`) ve bugünün bekleyen dozu kaybolmasın diye `keepToday` köprüsü kurulur; böylece geçmiş günlerin uyum paydası bozulmaz. Bugünün henüz işaretlenmemiş geçmiş dozu "gecikti (`late`)" sayılır, "kaçırıldı (`missed`)" yalnızca kapanmış günler için hesaplanır.
- **Klinik Güvenlik ve Koruma:** Kod başlığında açıkça *"doz tavsiyesi vermez, etkileşim kontrolü yapmaz, tıbbi yorum yapmaz"* ilkesi işlenmiştir. **Çift Doz Koruması (`recentTaken` / `prnRecent`):** Aynı ilacın başka bir slotu için 1–6 saat (planlı aralığın yarısı) veya PRN için `gap` saat içinde "Aldım" kaydı varsa kullanıcıyı yalnız kendi kayıtlarını göstererek uyarır.
- **Stok ve Yakınına Haber Verme:** `stockDays` günlük tüketim hızına göre kalan günü hesaplar; varsayılan `STOCK_DAYS = 7` (1–90 özelleştirilebilir) altına inince 09:00 bildirimi (`nid + 900`) üretir. Geciken dozda kullanıcının yerel kaydettiği numaraya (`medNear`) native SMS niyeti (`p.sms`) açar.
- **Ramazan Modu Entegrasyonu (`ramMeds`):** İlaç saatlerini kullanıcının onayıyla sahur/iftara kaydırır, imsak kayması `RAM_DRIFT` eşiğini geçince yeniden hesaplama önerir, Ramazan bitince tek dokunuşla eski saatlere döndürür.
- **Android Alarm Mühendisliği & Gizlilik:** Android'in uygulama başına **500 bekleyen alarm** sınırını aşmamak için `BUDGET = 440` (`WAKE_ALARMS = 40`, `SPARE = 20`) öncelikli bütçe yöneticisi (`fit`) uygular; 10. ve 20. dakikalarda tekrar hatırlatma (`NAGS = [10, 20]`) gönderir. Kilit ekranında tam ekran alarm (`AlarmActivity`, `showWhenLocked`, `turnScreenOn`) açar; `medShowName = false` veya `lockOn = true` ise kilit ekranında ve bildirimde **hiçbir ilaç adı görünmez** (`"İlaç saatin geldi."`). `wakeIssues` ile Xiaomi (`xl`, `xp` MIUI kilit ekranı/arka plan penceresi izinleri), Samsung One UI tam ekran bildirimi ve pil kısıtlaması (`bo`) otomatik tanılanır.
- **Dışa Aktarma & Paywall:** CSV (`ilac`, `ilac_listesi`) ve Hekim PDF'ine dahildir; tamamen ücretsizdir (0 paywall).

#### Rakip Kıyaslaması (2025–2026)

| Özellik | NeoWell | Medisafe | MyTherapy | Apple Health (Medications) |
| :--- | :--- | :--- | :--- | :--- |
| **Fiyat / Ücretsiz Limit** | **%100 Ücretsiz** (20 ilaç) | **Max 2 ilaç** (ABD dışı 2026'da ücretsiz kalktı); \$4,99/ay, \$39,99/yıl | **Ücretsiz sınırsız ilaç** (reklamlı/opsiyonel \$9,99–\$49,99) | **Ücretsiz sınırsız** (yalnız iOS) |
| **Tam Ekran / OEM Alarm** | Tam ekran + MIUI/Samsung tanılama + 500 alarm bütçesi | Sesli uyarılar var; pil/sync donma şikayetleri yüksek | Güvenilir standart bildirim; OEM tanılayıcı yok | Kritik Uyarılar (iOS Critical Alerts) |
| **İlaç Etkileşimi** | Yok (bilinçli non-SaMD) | Var (Premium/veritabanı) | Sınırlı | Var (ABD/seçili bölgeler + EHR) |
| **Gizlilik / Hesap** | Sıfır hesap, yerel, kilit ekranı gizli | Bulut hesabı zorunlu, analitik | Bulut hesabı (Alman/GDPR) | Cihaz içi + E2EE iCloud |
| **1★ / 5★ Yorum Temaları** | *(Hedef)* Sıfır paywall & Ramazan avantajı | **1★:** 2026 paywall ihaneti, 2 ilaç sınırı, donma. **5★:** Medfriend bakıcı uyarısı | **1★:** Arayüz kalabalık, otomatik SMS bakıcı uyarısı yok. **5★:** Sınırsız ücretsiz takip | **1★:** Yalnız iOS, basit stok takibi yok. **5★:** Temiz, reklamsız, güvenilir |

- **Skor:** NeoWell **8,5 / 10** vs. Pazar Lideri (MyTherapy / Apple Health) **8,8 / 10**
- **Aksiyon Planı:**
  - **P0 (Politika / Mühendislik):** Android 14+ üzerinde `USE_FULL_SCREEN_INTENT` izni Play Store'da yalnızca **alarm saatleri ve arama uygulamalarına** otomatik verilir; sağlık/ilaç uygulamalarında Play inceleme ekibine *kritik ilaç zamanı hatırlatması* için net video + gerekçe sunulmalı ve izin reddedilirse yüksek öncelikli heads-up bildirime zarif düşüş (graceful fallback) doğrulanmalıdır.
  - **P1 (Ürün):** `MAXM = 20` sınırı çoklu kronik hastalığı ve takviyeleri olan (polifarmasi) kullanıcılar için `50`'ye çıkarılmalı; Türkiye TİTCK/karekod (DataMatrix) veya kutu fotoğrafıyla hızlı ilaç adı doldurma (yorumsuz) eklenmelidir.
  - **P2 (Klinik / UX):** İlaç şekli/rengi görsel ikonu (Apple Health / Medisafe 5★ standardı) ve isteğe bağlı bakıcıya haftalık uyum özeti paylaşım kısayolu eklenmelidir.

---

### 2.2. Hayati Değerler — Tansiyon ve Kan Şekeri (`www/modules/vitals/`)

#### NeoWell Gerçek Kod Uygulaması (`vitalslib.js`, `vitalsui.js`, `index.js`)
- **Limitler ve Doğrulama:** `MAX_ROWS = 50.000`, not `NOTE_MAX = 80`. Sert fizyolojik sınırlar: Sistolik `50–300`, Diyastolik `30–200` (ve `sys > dia` zorunlu), Nabız `25–250`, Şeker `20–800 mg/dL` (içeride `mg/dL`, UI'da `mmol/L` desteği).
- **Klinik Güvenlik Katmanları:**
  - **Sıfır Etiketleme / Sıfır Renklendirme:** Değerlere "Normal / Hipertansiyon Evre 2" etiketi veya kırmızı/yeşil tanı rengi vurmaz.
  - **Acil Kriz Kutusu (`CRISIS`):** Yalnız bugünün ölçümlerinde Sistolik ≥ `180` veya Diyastolik ≥ `120` mmHg; ya da Şeker `< 54` (düşük) veya `> 400 mg/dL` (yüksek) girildiğinde acil tıbbi yardım yönlendirmesi tetiklenir.
  - **Kişisel Hekim Sınırları (`ASK`):** Varsayılan `140/90` (alt `90/60`) ve şeker `250` (alt `70`) eşikleri kullanıcı tarafından kendi hekiminin verdiği limitlerle (tokluk dahil `gPost`) değiştirilebilir; eşik aşılınca yalnızca nötr *"hekimine danış"* satırı çıkar.
  - **Yazım Hatası Koruması (`needsConfirm`):** Önceki aynı tür/bağlam ölçümden sistolikte `> 60 mmHg` veya şekerde `> 150 mg/dL` sıçrama varsa *"Emin misin?"* onayı ister.
- **Klinik Hesaplamalar ve PDF:** Aynı oturumdaki çoklu tansiyon ölçümlerini `sid` ile seans ortalamasına (`sessions`) bağlar, ham ölçümleri saklar. **7 günlük ev ortalaması (`homeAvg`)** sabah/akşam ayrı hesaplanır ve en az **3 farklı gün** yoksa yetersiz uyarısı verir (ESH/AHA ev tansiyon protokolüne uygun). Tansiyon ölçümünde işaretli tansiyon ilacından (`m.bp`) kaç saat/dk sonra ölçüldüğünü (`MedLib.sinceDose`) hesaplayıp **hekim PDF raporuna** işler. PDF grafiği renk körleri ve siyah-beyaz çıktı için farklı şekiller (`circle`, `square`, `triangle`, `diamond`) ve kesikli çizgi kullanır.
- **Dışa Aktarma & İçe Aktarma:** CSV dışa aktarma, CSV içe aktarma (`CsvReadLib`), **FHIR R4** (`85354-9`, `41653-7`), PDF raporu.

#### Rakip Kıyaslaması (2025–2026)

| Özellik | NeoWell | mySugr (Roche) | Glucose Buddy | Blood Pressure Companion |
| :--- | :--- | :--- | :--- | :--- |
| **Fiyat / Paywall** | **%100 Ücretsiz** | Temel ücretsiz; PRO \$2,99/ay (Accu-Chek cihazla ücretsiz) | Ücretsiz reklamlı; Premium \$9,99–\$14,99/ay | Ücretsiz reklamlı; PDF/geçmiş IAP |
| **Cihaz / CGM Senkronu** | Yok (yalnız manuel + CSV import) | Accu-Chek BLE + CGM/Apple Health | Dexcom / cihaz sync | BLE tansiyon aletleri / Apple Health |
| **Klinik Güvenlik & Rapor** | Kriz kutusu, seans ort., ilaç-doz ilişkisi, renk-kör PDF | Bolus hesaplayıcı (CE/FDA), eHbA1c (DMI), PDF/Excel | Otomatik A1C tahmini, grafikler | Hızlı kayıt, AHA kategori renklendirme, PDF |
| **1★ / 5★ Yorum Temaları** | *(Hedef)* Reklamsız, ilaç-tansiyon bağlantısı | **1★:** Güncelleme hataları, bölgesel kısıtlar. **5★:** Canavar oyunlaştırma, cihaz sync | **1★:** Eski ücretsiz özelliklerin abonelik arkasına alınması. **5★:** Köklü, sade kayıt | **1★:** Reklam yoğunluğu, ücretli PDF. **5★:** Basit arayüz (4,1–4,3★) |

- **Skor:** NeoWell **7,8 / 10** vs. Pazar Lideri (mySugr / BP Companion) **8,7 / 10**
- **Aksiyon Planı:**
  - **P0 (Klinik Güvenlik):** Kriz kutusunda (`level === "low" | "high"`) Türkiye (`112`) ve uluslararası (`tel:` yerel acil) tek dokunuşla arama kısayolu + "Acil belirti (göğüs ağrısı, nefes darlığı, bilinç bulanıklığı) varsa beklemeden acil servisi ara" metninin her iki dilde de (TR/EN) görünürlüğü garanti edilmelidir.
  - **P1 (Mühendislik):** Health Connect üzerinden `BloodPressureRecord` ve `BloodGlucoseRecord` okuma (ve opsiyonel Bluetooth GATT standart profilleri: `0x1810` Blood Pressure, `0x1808` Glucose) desteği eklenerek manuel giriş sürtünmesi azaltılmalıdır.
  - **P2 (Raporlama):** Glukoz PDF raporunda TIR (Time in Range — kullanıcının kendi hekim aralığına göre % dağılımı, tanı/yorumsuz) ve sabah/akşam 7 günlük tansiyon tablosu eklenmelidir.

---

### 2.3. Laboratuvar ve Tahlil Sonuçları (`www/modules/labs/`)

#### NeoWell Gerçek Kod Uygulaması (`lablib.js`, `labui.js`, `index.js`)
- **Sözlük ve Ayrıştırma Motoru:** `DICT` içinde **44 temel biyobelirteç** (Şeker, Hormon, Yağ profili, Tiroit, Vitamin/Mineral, Demir, Tam kan sayımı, Böbrek, Karaciğer, Elektrolit, İltihap, Protein, Prostat) Türkçe ve İngilizce takma adlarıyla (`ALIASES`) tanımlıdır. Bilinmeyen testler de birim veya referans aralığı varsa otomatik okunur (`guess: true` ile kullanıcı doğrulamasına sunulur).
- **Kişisel Veri (PII) Koruması:** `SKIP` regex'i ile T.C. Kimlik, hasta adı/soyadı, telefon, adres, barkod, protokol, doktor, hastane, SGK, MRN, DOB satırları **asla okunmaz ve depolanmaz**.
- **PDF & Cihaz İçi OCR Pipeline:**
  - Metin katmanlı PDF'ler yerel `pdf.js` ile (`isEvalSupported: false`, maksimum `PDF_PAGES_MAX = 30` sayfa) okunur; şifreli PDF'lerde parola istenir (`PasswordException`).
  - Taranmış/görüntü PDF'lerde Google ML Kit cihaz içi OCR ile en fazla `OCR_PAGES = 6` sayfa okunur; medyan satır yüksekliğine göre normalize edilerek (`ocrToLines`) tablo satırlarına dönüştürülür.
  - Limit: `LABS_MAX = 5.000` sonuç.
- **Klinik Güvenlik & Grafik:** Asla kendi referans aralığını dayatmaz; yalnız laboratuvarın raporda yazdığı `lo`/`hi` aralığına göre `▲` / `▼` gösterir (`flag`). Birim değiştiğinde (`mg/dL` vs `mmol/L`) serileri ayırır (`r.k + "|" + r.u`), yanlış grafik birleştirmesini önler.
- **PDF Raporu (`buildPdf`):** Tamamen çevrimdışı, Türkçe karakter sorunu yaşamamak için Canvas'ta çizilip JPEG gömülü PDF 1.4 üretir; her testin son değerini, referans bandını ve zaman serisi grafiğini tek sayfada birden fazla blok halinde sunar.

#### Rakip Kıyaslaması (2025–2026)

| Özellik | NeoWell | Guava Health | Apple Health (Health Records) | MyTherapy |
| :--- | :--- | :--- | :--- | :--- |
| **Fiyat / Paywall** | **%100 Ücretsiz** | Temel ücretsiz; **Lab oto-import & AI \$8/ay (\$78/yıl)** | Ücretsiz (yalnız iOS + ABD/UK/CA hastane portalları) | Ücretsiz (yalnız sınırlı manuel değerler) |
| **Veri Girişi** | Yerel PDF (`pdf.js`) + ML Kit OCR + Manuel | EHR portal sync + PDF/foto AI import | Doğrudan FHIR R4 hastane entegrasyonu | Manuel |
| **Gizlilik** | Sıfır sunucu, PII regex ile atılır | Bulut sunucu (HIPAA uyumlu) | E2EE iCloud | Alman bulut sunucu |
| **1★ / 5★ Yorum Temaları** | *(Hedef)* e-Nabız PDF'i buluta atmadan okuma | **1★:** Karmaşık arayüz, oto-import düzenleme kısıtlı. **5★:** 4,8★, tüm tıbbi dosyaları tek yerde toplama | **1★:** ABD/UK dışı ülkelerde hastane desteği yok. **5★:** Sıfır manuel giriş | **1★:** PDF tahlil okuma yok. **5★:** İlaçla bütünleşik |

- **Skor:** NeoWell **8,2 / 10** vs. Pazar Lideri (Guava Health / Apple Health) **9,0 / 10**
- **Aksiyon Planı:**
  - **P0 (Kullanılabilirlik):** Türkiye'de en yaygın tahlil kaynağı olan **e-Nabız PDF formatları** (çok sütunlu tablo ve parantez içi birim varyasyonları) için otomatik regresyon test seti oluşturulmalı ve parser doğruluğu %95+ seviyesine çıkarılmalıdır.
  - **P1 (Sözlük & Standart):** 44 biyobelirteçlik `DICT` en az **120+ yaygın teste** (eGFR, HOMA-IR, Free/Total Testosteron, Estradiol, FSH, LH, Prolaktin, Anti-TPO, MPV, RDW, Nötrofil, Lenfosit, HbA1c IFCC, İdrar tahlili vb.) genişletilmeli ve her birine **LOINC kodu** eklenerek FHIR R4 export'una dahil edilmelidir.
  - **P2 (Ekosistem):** Android Health Connect `READ_MEDICAL_DATA_LABORATORY_RESULTS` (FHIR R4) okuma entegrasyonu planlanmalıdır.

---

### 2.4. Adet Döngüsü ve Günlük Semptomlar (`www/modules/cycle/`)

#### NeoWell Gerçek Kod Uygulaması (`cyclelib.js`, `cycleui.js`, `index.js`)
- **Gizlilik İzolasyonu (Sektör Referansı):**
  - Veriler yalnızca yerel depoda kalır; **bildirim metnine, ana ekran widget'ına, CSV dışa aktarmasına ve düz JSON arşivine (`ArchiveLib.SKIP = ["cycle", "cycleSym"]`) ASLA girmez**. Yalnızca kullanıcının parolayla şifrelediği yedekte (`BackupLib`) saklanır.
  - Hekim raporuna (`DoctorLib`) yalnızca kullanıcının açık opt-in seçimiyle ve **tahmin/doğurganlık penceresi olmadan** son 6 başlangıç tarihi + ortalama döngü uzunluğu olarak eklenir.
- **Limitler ve Algoritma:** `MAX_ROWS = 80` dönem (son `5 yıl`), maksimum dönem süresi `MAXLEN = 14` gün, günlük semptom `MAX_DAYS = 800`, geçerli döngü aralığı `CYCLE_DAYS = [15, 60]` gün (atlanan kayıtlar ortalamayı bozmaz).
- **Klinik Güvenlik:**
  - Tahmin için en az 2 döngü aralığı gerekir (`LAST_CYCLES = 6`).
  - **Düzensiz Döngü Kilidi:** Standart sapma `sd >= 5` veya min-max farkı `>= 10` gün ise `irregular: true` döner ve **doğurganlık penceresi/yumurtlama tarihi HİÇ GÖSTERİLMEZ** (`fertile` → `{irregular: true}`).
  - Takvim yönteminin yalnızca bilgilendirme amaçlı olduğu, **doğum kontrolü veya gebelik planlama aracı olmadığı** açıkça belirtilir.
  - Günlük semptomlarda (`DAILY`) gebelikle ilişkili bulantı, yorgunluk, göğüs hassasiyeti, sık idrara çıkma, koku hassasiyeti yalnız not edilir, asla yorumlanmaz.
  - **Adet Öncesi Betimsel Kıyaslama (`beforeStart`):** Son 3 döngü başlangıcından önceki 5 gün ile diğer günlerin ortalama ruh hali (1–5) ve uyku dakikasını (en az 4+6 veri varsa) faz/tanı etiketi koymadan yan yana gösterir.

#### Rakip Kıyaslaması (2025–2026)

| Özellik | NeoWell | Flo | Clue | Drip |
| :--- | :--- | :--- | :--- | :--- |
| **Fiyat / Paywall** | **%100 Ücretsiz** | \$11,49–\$14,99/ay; \$39,99–\$59,99/yıl (FSA/HSA) | Clue Plus ~\$9,99/ay; ~\$39,99/yıl | **%100 Ücretsiz** (açık kaynak) |
| **Gizlilik & Hukuki Sicil** | Sıfır sunucu, sıfır SDK, bildirim/widget/arşiv izole | **FTC (2021) + Meta Ağustos 2025 CIPA jüri mahkumiyeti + \$56M uzlaşma**; sonradan Anonymous Mode | AB/GDPR merkezli, bulut hesabı, temiz sicil | Sıfır sunucu, yerel-öncelikli, şifreli yedek |
| **Klinik / Bilimsel Derinlik** | Takvim yöntemi, düzensiz döngü kilidi, uyku/ruh hali kıyaslama | AI sohbet, gebelik/perimenopoz modları, topluluk | Bilimsel semptom kütüphanesi, perimenopoz | **Semptotermal (NFP):** BBT + servikal mukus + rahim ağzı |
| **1★ / 5★ Yorum Temaları** | *(Hedef)* "Flo/Meta skandalına sıfır-bulut yanıt" | **1★:** Agresif paywall, gizlilik/Meta güvensizliği. **5★:** Zengin arayüz | **1★:** Eskiden ücretsiz analizlerin Clue Plus'a gitmesi. **5★:** Bilimsel, pembe-klişe dışı | **1★:** UI sade/eski, cihaz arası geçiş manuel. **5★:** Tam gizlilik, BBT doğruluğu |

- **Skor:** NeoWell **8,0 / 10** vs. Pazar Lideri (Drip / Clue) **8,6 / 10**
- **Aksiyon Planı:**
  - **P0 (Pazarlama & Play Store):** Google Play Health Apps beyanında "Reproductive / Menstrual health" kategorisi beyan edilmeli; mağaza metninde *"Veriler cihazdan çıkmaz, reklam/analitik SDK yok, doğum kontrol aracı değildir"* ifadesi Flo-Meta sonrası güven arayan kitleye net biçimde sunulmalıdır.
  - **P1 (Özellik):** Bazal vücut ısısı (BBT) ve lekelenme/akıntı (spotting) alanları ile **hamilelik modu / döngü duraklatma** (gebelik veya menopozda yanlış "gecikti" uyarısı vermemek için) eklenmelidir.
  - **P2 (UX):** Döngü takvimi görsel görünümü ve isteğe bağlı yerel şifreli CSV/PDF dışa aktarma (yalnız şifreli kanaldan) eklenmelidir.

---

### 2.5. Kamera Nabız (PPG) ve Health Connect (`www/modules/pulse/`)

#### NeoWell Gerçek Kod Uygulaması (`pulselib.js`, `pulseui.js`, `hcui.js`)
- **Kamera PPG Sinyal İşleme (`PulseLib`):**
  - 30 saniyelik (`PL_SEC = 30`, ilk `3 sn` atlanır, minimum `15 sn`) kayıt; `16x16` piksel kanvas ortalamasından kırmızı/yeşil kanal okunur.
  - **Parmak Algılama:** `r >= 90 && r/(g+1) >= 1.5`; parmak kalkarsa kayıt sıfırlanır.
  - **Çoklu Kamera Flaş Bulucu (`pickTorchCamera`):** Geniş/ultra-geniş kameralarda flaş olmama sorununu çözmek için `MAX_CAMERAS = 6` arka kamerayı tarayıp flaşlı ana lensi bulur.
  - **Bilimsel Sinyal Pipeline:** Düzensiz kamera karelerini `30 Hz` ızgaraya yeniden örnekler (`resample`), O(n) önek toplamıyla yavaş ışık kaymasını ve yüksek frekans gürültüsünü temizler (`band`), `40–200 bpm` aralığında **otokorelasyon (`autocorr`)** + oktav hatası koruması (en kısa periyot en güçlü tepenin %85'ine ulaşıyorsa onu seçer) + **parabolik kesirli tepe enterpolasyonu** uygular. Tepe aralıkları (IBI) düzenliliği (`cv <= 0.15`, `kept >= 10`) ile otokorelasyon sonucu %12 içinde uyuşmazsa **sayı uydurmaz** (`ok: false`, teknik tanılama `dg` gösterilir).
  - **Klinik Uyarı:** Her ekranda *"Sağlık cihazı değildir; sonuç sapabilir. Tıbbi karar için kullanma, şikâyetin varsa hekime başvur."* uyarısı yer alır; yorum/renk yoktur. Limit: `MAX_ROWS = 20.000`.
- **Health Connect (`hcui.js`):** Android 14+ gerektirir. Yalnızca **salt-okunur** (`READ_STEPS`, `READ_SLEEP`, `READ_HEART_RATE`); son 8 günü (`HC_DAYS = 8`) çeker. Adımda telefon ve saatin büyüğünü alır (çift saymaz); manuel uyku kaydını ezmez; NeoWell Health Connect'e veri yazmaz.

#### Rakip Kıyaslaması (2025–2026)

| Özellik | NeoWell | Apple Health | Guava Health | Bağımsız Kamera Nabız Uygulamaları (Heart Rate Plus vb.) |
| :--- | :--- | :--- | :--- | :--- |
| **Fiyat / Paywall** | **%100 Ücretsiz** | Ücretsiz (Apple Watch gerekli) | Ücretsiz (wearable sync) | Haftalık \$4,99–\$9,99 agresif abonelik tuzakları |
| **PPG Doğruluk & Dürüstlük** | Otokorelasyon + IBI uyumu; net değilse sayı vermez | Donanım optik sensör + FDA AFib bildirimi | Wearable (Garmin/Fitbit/Oura/HC) | Çoğu gürültülü veride bile sayı uydurur, reklamlı |
| **Health Connect / Ekosistem** | Salt-okunur: Adım, Uyku, Nabız (Samsung Health metni sabit) | Tam çift yönlü HealthKit + klinik kayıtlar | Çoklu wearable + HC + EHR | Çoğu yalnız tek yönlü/sınırlı |
| **1★ / 5★ Yorum Temaları** | *(Hedef)* Reklamsız, dürüst PPG | **5★:** Donanım doğruluğu, HRV/AFib | **5★:** Tüm saatleri birleştirme | **1★:** "Flaş parmağımı yaktı", "yanlış ölçüm", "abonelik tuzağı" |

- **Skor:** NeoWell **7,2 / 10** vs. Pazar Lideri (Apple Health / Guava Health) **9,0 / 10**
- **Aksiyon Planı:**
  - **P0 (UX & Uyum):** `hcui.js` içindeki *"Samsung Health üzerinden okunur"* sabit metni, Garmin / Fitbit / Xiaomi / Pixel Watch kullanıcılarını dışlamamak için *"Health Connect'e bağlı saatin/uygulaman üzerinden"* şeklinde genelleştirilmelidir. Ayrıca PPG ekranında uzun flaş ısınmasına karşı *"Flaş ısınırsa parmağını kaldır"* güvenlik notu eklenmelidir.
  - **P1 (Health Connect Genişletme):** `READ_BLOOD_PRESSURE`, `READ_BLOOD_GLUCOSE`, `READ_WEIGHT`, `READ_OXYGEN_SATURATION` ve `READ_HEART_RATE_VARIABILITY` izinleri kademeli olarak eklenmeli; isteğe bağlı **Health Connect'e yazma** (ör. ağırlık, tansiyon) seçeneği sunulmalıdır.
  - **P2 (PPG Geliştirme):** Ölçüm sırasında canlı PPG dalga formu (sparkline) gösterimi, kullanıcının parmak basıncını doğru ayarlamasını sağlayarak başarısız ölçüm oranını ciddi ölçüde düşürür.

---

### 2.6. Vücut Ölçüleri (`www/modules/measures/`)

#### NeoWell Gerçek Kod Uygulaması (`measureui.js`)
- **Kapsam:** 6 metrik: `waist` (Bel çevresi), `hip` (Kalça çevresi), `chest` (Göğüs çevresi), `arm` (Kol çevresi), `thigh` (Uyluk çevresi) (`20–250 cm`) ve `fat` (Yağ oranı `%`).
- **Klinik Güvenlik & Erişilebilirlik:** Bel çevresi ve boy girilmişse **Bel/Boy Oranı (`Algo.whtr`)** hesaplanır; hemen altında *"Genel bilgi: bel çevresinin boyun yarısından küçük olması sık anılan bir referanstır; tek başına bir şey söylemez, tanı ya da yorum değildir."* uyarısı yer alır. SVG grafik `role="img"` + `aria-label` ve altındaki erişilebilir veri tablosu (`ptsTable`) ile tam ekran okuyucu uyumludur.

#### Rakip Kıyaslaması (2025–2026)
- **Apple Health / MyFitnessPal / Strong / Bearable:** Apple Health bel çevresi ve yağ oranını akıllı tartılardan (Withings, Renpho) otomatik çeker; fitness uygulamaları (Strong, Hevy) boyun/omuz/baldır dahil 12+ bölge ve sol/sağ ayrımı sunar. NeoWell'in avantajı reklamsız/ücretsiz olması ve WHtR'ı tanı koymadan sunmasıdır.
- **Skor:** NeoWell **7,5 / 10** vs. Pazar Lideri **8,2 / 10**
- **Aksiyon Planı:**
  - **P1:** Bel/kalça oranı (WHR) ve boyun/omuz/baldır ölçümleri eklenmeli; `in` (inç) birim desteği İngilizce kullanıcılar için tamamlanmalıdır.
  - **P2:** Ölçüm noktalarını gösteren minimalist anatomik rehber SVG (doğru bel/kalça ölçüm yeri) ve Health Connect `BodyFatRecord` / `WeightRecord` okuma eklenmelidir.

---

### 2.7. İlerleme Fotoğrafları (`www/modules/data/photolib.js`, `photoui.js`)

#### NeoWell Gerçek Kod Uygulaması
- **Depolama & Sınırlar:** `localStorage` kotasını tüketmemek için **IndexedDB (`nw_photos`)** içinde `m` (metadata + `160px` thumbnail) ve `f` (en uzun kenarı `900px`, JPEG kalitesi `0.75` blob) depolarında tutulur. Limit `MAX = 24` fotoğraf, isteğe bağlı kilo etiketi (`20–400 kg`).
- **Güvenlik & Gizlilik:** Fotoğraflar **asla sunucuya, yedeğe veya paylaşım ekranına gitmez**. İlgili sekme açıkken ve en az 1 fotoğraf varken Android ekran görüntüsü ve son uygulamalar önizlemesi **`DeviceHelp.secure({on: true})` (`FLAG_SECURE`)** ile otomatik engellenir. Önce/Sonra karşılaştırma ekranı gün ve kilo farkını (`PhotoLib.gap`) gösterir.

#### Rakip Kıyaslaması (2025–2026)
- **MyFitnessPal / Happy Scale / MacroFactor:** Çoğu fotoğrafı buluta yükler veya ücretsiz planda kısıtlar; gizlilik odaklı kasa uygulamaları ise şifreli yerel ZIP/yedek aktarımı sunar. NeoWell'in `FLAG_SECURE` koruması çok üstündür, ancak *telefon değişiminde fotoğrafların yedeğe girmediği için kaybolması* 1★ riski taşır.
- **Skor:** NeoWell **7,6 / 10** vs. Pazar Lideri **8,3 / 10**
- **Aksiyon Planı:**
  - **P1:** Ayarlar > Veri ve Yedek altında **isteğe bağlı ayrı "Şifreli Fotoğraf Paketi (.enc.json / .nwphoto)" dışa/içe aktarma** eklenmeli (ana yedeği şişirmeden yeni telefona güvenli taşıma).
  - **P2:** Kamera çekiminde önceki fotoğrafı %20 opaklıkla hayalet katman (ghost overlay) olarak gösterme ve `MAX = 24` sınırını `60`'a çıkarma.

---

### 2.8. İçgörüler, Hekime Hazırlan, İstatistiksel Bağlantılar ve Kişisel Deney (`www/modules/insights/`)

#### NeoWell Gerçek Kod Uygulaması (`doctorlib.js`, `weeklylib.js`, `linkslib.js`, `triallib.js`)
- **Hekime Hazırlan PDF (`DoctorLib`):** Son 30 veya 90 günün özetini (kilo, kalori, su, spor, adım, tansiyon, şeker, ilaç uyumu), ölçüm kapsam gün sayılarını (`coverage`), kullanıcının **hekime sormak istediği en fazla 5 soruyu (`MAXQ = 5`, `QLEN = 140`)**, aktif/duraklatılmış tüm ilaç tablosunu (`listPages`), isteğe bağlı döngü özetini ve renk-kör dostu grafikleri maksimum `12 sayfa` PDF olarak derler.
- **İstatistiksel Bağlantılar (`LinksLib`):** Son 60 günde (`WIN = 60`, `MIN_PAIRS = 14`) iki grup ortalamasını **Welch t-testi** ve **Cohen's d etki büyüklüğü** ile sınar: güçlü ipucu için `|d| >= 0,8 && |t| >= 2,8 && g >= 6`, zayıf ipucu için `|d| >= 0,5 && |t| >= 2` arar. Uyku-ruh hali, adım-ruh hali, önceki gün adımı-uyku, haftalık kalori-kilo trendi ve 4 haftalık kilo-1TM kuvvet değişimini (`strength`) nedensellik iddiası olmadan (*"tesadüf olabilir"*) sunar.
- **Kendi Deneyin (`TrialLib`):** 14 gecelik (`NIGHTS = 14`, 7A/7B dengeli, `AAA`/`BBB` bloklamalı) randomize kişisel deney (22:00 sonrası ekran kapatma vs. uyku süresi); en az `10` geçerli gece ve grup başına `4` gece olmadan sonuç üretmez.

#### Rakip Kıyaslaması (2025–2026)

| Özellik | NeoWell | Bearable | Guava Health | Apple Health |
| :--- | :--- | :--- | :--- | :--- |
| **Fiyat / Paywall** | **%100 Ücretsiz** | Temel ücretsiz; **Korelasyonlar Premium \$6,99/ay (\$34,99/yıl)** | 3 sabit korelasyon ücretsiz; **Oto-korelasyon & AI \$8/ay (\$78/yıl)** | Ücretsiz (iOS) |
| **İstatistiksel Dürüstlük** | **Welch t + Cohen d** + A/B deney (sıfır sahte korelasyon) | Basit ortalama farkı + çoklu faktör kırılımı | Otomatik çok değişkenli korelasyon + AI özet | Trend sapma bildirimleri |
| **Hekim Ziyareti Hazırlığı** | 30/90 gün PDF + 5 hasta sorusu + ilaç/tansiyon tablosu | PDF/CSV semptom raporu | Doktor paylaşım linki + ziyaret hazırlık özeti | EHR paylaşım kanalı (ABD) |
| **1★ / 5★ Yorum Temaları** | *(Hedef)* İstatistiksel disiplin & hekim soruları | **1★:** Veri giriş yorgunluğu. **5★:** Kişisel tetikleyici keşfi | **1★:** Yoğun ekran. **5★:** Kronik hastalık (POTS/EDS) doktor ziyaretlerinde hayat kurtarıcı | **5★:** Pasif veriyle zahmetsiz trend |

- **Skor:** NeoWell **8,6 / 10** vs. Pazar Lideri (Bearable / Guava Health) **9,1 / 10**
- **Aksiyon Planı:**
  - **P1:** `LinksLib` içine **kafein/su → uyku**, **ilaç uyumu → tansiyon**, **karbonhidrat/öğün → kan şekeri** korelasyonları aynı Welch t + Cohen d disipliniyle eklenmelidir.
  - **P2:** `TrialLib` tek sabit sorudan (22:00 ekran) çıkarılıp 4–5 şablonlu deney kütüphanesine (ör. "15:00 sonrası kafein yok → uyku", "akşam 20 dk yürüyüş → sabah şekeri") dönüştürülmelidir.

---

### 2.9. Geçmiş, Takvim, Kişisel Normal Aralık ve Arama (`www/modules/history/`)

#### NeoWell Gerçek Kod Uygulaması (`historylib.js`, `historyui.js`)
- **Günlük/Aylık İndeks:** Tek geçişte (`index`) 18 farklı modül sayacını toplar (`food`, `water`, `exercise`, `weight` ana işaretler; `steps`, `bp`, `glucose`, `pulse`, `hr`, `meds`, `labs`, `measures`, `sleep`, `mood` vb. diğer işaretler). Kalori ortalamasında eksik günlerin ortalamayı bozmaması için `KCAL_FULL_DAY = 800` kuralını uygular.
- **Kişisel Normal Aralık (`normal`):** Son `56` günde en az `14` kayıtlı gün varsa **Medyan ± 4 × MAD** (Medyan Mutlak Sapma; minimum %5 bant) ile kullanıcının kendi normal kalori, su ve adım bandını çıkarır ve ay içindeki sıra dışı günleri listeler.
- **Tam Metin Arama (`search`):** Türkçe karakter katlamalı (`foldTr`), minimum 2 karakter, tür ve tarih aralığı filtreli, UI'da `300` (`SEARCH_MAX`), dışa aktarmada sınırsız (`max = 0`) arama.

#### Rakip Kıyaslaması (2025–2026)
- **Guava Health / Bearable:** Kronik hastalar için zaman çizelgesi (timeline) üzerinde semptom + ilaç + tahlil olaylarını tek akışta aramaya izin verir. NeoWell'in Medyan ± 4×MAD yaklaşımı aykırı değerlere (outlier) dayanıklı olması açısından istatistiksel olarak çok üstündür; ancak serbest etiket (`#migren`, `#seyahat`) filtrelemesi yoktur.
- **Skor:** NeoWell **8,3 / 10** vs. Pazar Lideri **8,8 / 10**
- **Aksiyon Planı:**
  - **P1:** Arama sonuçlarının doğrudan PDF veya filtrelenmiş CSV olarak paylaşılabilmesi (ör. "son 6 aydaki tüm baş ağrısı notları").
  - **P2:** Günlük notlara hafif hashtag/etiket desteği ve zaman çizelgesinde "Tahlil + İlaç değişimi + Vital" birleşik görünüm filtresi.

---

### 2.10. Gizlilik, Güvenlik, Uygulama Kilidi, Şifreli Yedekleme, CSV/JSON ve FHIR R4 (`www/modules/data/`, `billing/`, `AndroidManifest.xml`)

#### NeoWell Gerçek Kod Uygulaması
- **Kriptografi (`BackupLib`):**
  - Anahtar türetme: **PBKDF2-SHA256, `600.000` iterasyon** (OWASP 2023+ önerisi; geri yüklemede DoS koruması için `ITER_RANGE = [1e5, 1e6]` sınırı).
  - Şifreleme: **AES-256-GCM** (kimlik doğrulamalı şifreleme), her şifrelemede taze `16 bayt` salt ve `12 bayt` IV.
  - Parola politikası: En az `10` karakter (`MINPW = 10`), yalnız rakam/tekrarlı karakter ve Türkçe yaygın parolalar (`istanbul`, `galatasaray`, `bismillah`, `neowell`, `sifre` vb.) reddedilir.
  - Parola cihazda isteğe bağlı olarak **Android Keystore (`KV()`)** ile şifrelenip saklanır (`nw_bkpw_enc`).
  - **Otomatik Haftalık Yedek (`backupui.js`):** Kullanıcı klasör seçer (`BackupFolder` SAF), uygulama açıldığında 7 günü geçmişse `neowell-oto-YYYY-MM-DD.json` yazar, son `4` otomatik yedeği tutar (`KEEP = 4`), manuel yedeklere dokunmaz.
  - **Şifreli Rapor Paylaşımı (`sealedui.js`):** Kullanıcı `sealOut` açarsa PDF, CSV, JSON ve FHIR dosyaları dahi paylaşılmadan önce AES-256-GCM `.enc.json` zarfına konur ve alıcı/kullanıcı `Şifreli dosyayı aç` ile çözebilir.
- **Uygulama Kilidi ve Ekran Güvenliği (`lockui.js`, `AndroidManifest.xml`):**
  - Native `AppLock` (biyometrik / PIN / desen); uygulama hiçbir parola veya biyometrik veri saklamaz. Kilit açıkken kilit ekranındaki ilaç alarmında isimler gizlenir.
  - Bağımsız `FLAG_SECURE` (`hideRecents`) ayarı ile son uygulamalar önizlemesi ve ekran görüntüsü engellenir.
  - `AndroidManifest.xml`: `android:allowBackup="false"`, `fullBackupContent="@xml/nw_backup_rules"`, `dataExtractionRules="@xml/nw_data_rules"` — sağlık verilerinin Google Auto Backup veya cihazdan cihaza şifresiz aktarımla sızması bilinçli olarak engellenmiştir.
- **Şeffaflık ve Giden Ağ Defteri (`privacyui.js`, `NetLog`):**
  - Son 30 günde uygulamanın internete gönderdiği **her isteği** (Open Food Facts barkod no, Ramazan ilçe kodu) tarih, sunucu ve bayt olarak kullanıcıya gösterir.
  - Kategori bazlı geri alınamaz silme (`Data.privacy`), yemek diktesi rızasını geri alma (`foodvoice-revoke`), `ArchiveLib` ile hassas alanların (`pregnant`, `nursing`, `edFlag`, `medNear`, `healthNote`, `cycle`) düz dışa aktarmadan hariç tutulması.
- **CSV & FHIR R4 (`CsvLib`, `CsvReadLib`, `FhirLib`):**
  - **CSV Dışa Aktarma:** UTF-8 BOM, Türkçe Excel (`;` ve ondalık `,`) veya uluslararası (`,` ve `.`) modu, tür başına bölme (`split`), **CSV Formül Enjeksiyon Koruması** (`= + - @ \t \r` ile başlayan metinlere `'` öneki).
  - **CSV İçe Aktarma (`CsvReadLib`):** `5.000` satıra kadar kilo, tansiyon, şeker içe aktarımı; `dmy`/`mdy`/Excel seri/epoch otomatik tarih algılama, `lb`/`mmol` birim dönüşümü, kopya önleme (`plan`).
  - **FHIR R4 (`FhirLib`):** Public HAPI R4 doğrulayıcısından hatasız geçmiş `Bundle` (`collection`): Tansiyon (`LOINC 85354-9`, `8480-6`, `8462-4`, `StructureDefinition/bp`), Kilo (`29463-7`, `StructureDefinition/bodyweight`), Kapiller Kan Şekeri (`41653-7`), UCUM birimleri ve UTC zaman dilimi ofseti.
- **Monetizasyon (`BillingLib`):** Sıfır girişli Google Play Billing (`neowell_plus_lifetime`, `yearly`, `monthly`); *"Tüm temel sağlık, beslenme, antrenman ve şifreli yedek özellikleri sonsuza dek ücretsiz kalır."*

#### Rakip Kıyaslaması (2025–2026)

| Özellik | NeoWell | Apple Health | Guava Health | Drip |
| :--- | :--- | :--- | :--- | :--- |
| **Yedek Kriptografisi** | **PBKDF2 600K + AES-256-GCM** + Keystore | iCloud E2EE (Apple okuyamaz) | Sunucu şifreleme (HIPAA bulut) | Yerel şifreli yedek |
| **Giden Ağ Şeffaflığı** | **30 günlük canlı `NetLog` denetimi** | Sistem düzeyinde gizlilik raporu | Standart gizlilik politikası | Sıfır ağ |
| **FHIR R4 Kapsamı** | Export: BP, Kilo, Şeker (3 kaynak) | Import + Export: Tüm klinik kayıtlar (R4/DSTU2) | EHR Portal Import (ABD) + Export | Yok |
| **Android Ekran Koruması** | `FLAG_SECURE` + Biyometrik + `allowBackup=false` | iOS FaceID/Passcode | PIN/Biyometrik | Şifre kilidi |

- **Skor:** NeoWell **9,2 / 10** vs. Pazar Lideri (Apple Health / Drip) **9,4 / 10**
- **Aksiyon Planı:**
  - **P0 (FHIR & Politikalar):** Google Play **Health Apps Declaration** ve **Data Safety** formları `AndroidManifest.xml` izinleriyle (`READ_STEPS`, `READ_SLEEP`, `READ_HEART_RATE`, `CAMERA`, `RECORD_AUDIO`, `ACCESS_FINE_LOCATION`, `USE_FULL_SCREEN_INTENT`, `SCHEDULE_EXACT_ALARM`) bire bir hizalanmalı; halka açık, coğrafi kilitsiz, PDF olmayan canlı Gizlilik Politikası URL'si hem Play Console'da hem uygulama içinde doğrulanmalıdır.
  - **P1 (FHIR R4 Genişletme):** `FhirLib`'e **Laboratuvar Sonuçları** (`Observation`, category `laboratory`, LOINC), **İlaç Listesi** (`MedicationStatement`), **Nabız** (`8867-4`) eklenmeli ve **FHIR R4 İçe Aktarma (Import)** özelliği (hastane/e-Nabız/Apple Health FHIR paketlerini okuyabilme) geliştirilmelidir.
  - **P2 (Yedekleme UX):** Otomatik yedekleme şu an yalnızca uygulama açılınca çalışıyor (`backupui.js`); WorkManager ile arka planda sessiz haftalık yedekleme (Android Keystore + SAF) veya kullanıcıya 14 gün yedeksiz kalınca nazik hatırlatma bildirimi eklenebilir.

---

## 3. Google Play Health Apps 2025–2026 Politika & Uyumluluk Denetimi

Google Play'in 2025–2026 Sağlık Uygulamaları politikası ve Android 15/16 Health Connect denetimleri doğrultusunda NeoWell'in mevcut uyumluluk durumu:

1. **Zorunlu Sağlık Uygulamaları Beyanı (Health Apps Declaration):** NeoWell; *Activity & Fitness, Nutrition & Weight, Sleep Management, Medication & Pain Management, Reproductive & Sexual Health, Health Utilities / Vitals* kategorilerini eksiksiz beyan etmelidir. Yüksek hassasiyetli sağlık uygulaması statüsü nedeniyle **Doğrulanmış Kuruluş Hesabı (Organization Account + D-U-N-S)** gerekliliği takip edilmelidir.
2. **Tıbbi Cihaz Olmayan Uygulama Feragatnamesi (Non-Medical Device Disclaimer):** NeoWell'in `MED_NOTE` sabiti (*"NeoWell tıbbi cihaz değildir, tanı koymaz ve tedavi önermez; hekim yerine geçmez."*) uygulama içinde ve PDF raporlarında mükemmel biçimde yer almaktadır. **Kritik Kontrol:** Aynı feragatname **Google Play mağaza açıklamasının görünür kısmında** (TR ve EN) yer almalı; ASO anahtar kelimelerinde *"tansiyonu düşürür, aritmiyi tespit eder, hastalığı teşhis eder"* gibi tıbbi iddia taşıyan ifadelerden kesinlikle kaçınılmalıdır.
3. **Health Connect ve Hassas İzin Gerekçeleri:** `AndroidManifest.xml` içinde `HealthPermissionUsage` activity-alias'ı doğru tanımlanmıştır. Ancak `ACCESS_FINE_LOCATION` + `FOREGROUND_SERVICE_LOCATION` (yürüyüş kalibrasyonu), `RECORD_AUDIO` (yemek diktesi), `USE_FULL_SCREEN_INTENT` (ilaç alarmı) ve `SCHEDULE_EXACT_ALARM` izinlerinin her biri Play incelemesinde ayrı ayrı **video kanıtı** gerektirir.
4. **GDPR & KVKK Özel Nitelikli Sağlık Verisi Uyumu:** NeoWell'in sunucusuz mimarisi veri sorumlusu riskini minimuma indirir; yemek diktesi rızasının (`foodVoiceConsent`) geri alınabilir olması ve `NetLog` şeffaflığı GDPR Madde 9 / Madde 13 açısından örnek teşkil eder.

---

## 4. Önceliklendirilmiş Mühendislik, Klinik ve Politika Yol Haritası

### P0 — Yayın ve Güvenlik İçin Zorunlu (0–30 Gün)
1. **Google Play Health Apps & İzin Paketi:** Health Apps beyanı, Data Safety matrisi, `USE_FULL_SCREEN_INTENT` + `FOREGROUND_SERVICE_LOCATION` inceleme videoları ve mağaza açıklamasında zorunlu non-medical-device feragatnamesinin (TR/EN) tamamlanması.
2. **Kriz Kutusu Acil Çağrı & PPG Isı Güvenliği:** `vitalsui.js` kriz kutusunda tek dokunuşla yerel acil çağrı (`tel:112` / bölgesel) + semptom uyarısı; `pulseui.js`'te flaş ısınma uyarısı; `hcui.js`'te "Samsung Health" sabit metninin genel "Health Connect" olarak güncellenmesi.
3. **e-Nabız PDF Regresyon Test Paketi:** `LabLib` parser'ının gerçek e-Nabız ve özel hastane PDF formatlarında %95+ doğrulukla çalıştığını doğrulayan otomatik test seti.

### P1 — Rekabet Avantajı ve Dönüşüm (30–90 Gün)
1. **FHIR R4 Genişletme + İçe Aktarma:** `FhirLib`'e Labs (LOINC), Medications (`MedicationStatement`) ve Heart Rate (`8867-4`) eklenmesi; dışarıdan FHIR R4 Bundle içe aktarma.
2. **Health Connect Genişletme:** Tansiyon, Kan Şekeri, Kilo, Yağ Oranı ve SpO2/HRV okuma + isteğe bağlı yazma desteği.
3. **Tahlil Sözlüğü (120+ Biyobelirteç) & Polifarmasi (`MAXM = 50`):** `LabLib.DICT` genişletme + LOINC eşleştirme; ilaç limitini 20'den 50'ye çıkarma.
4. **Döngü Modu Genişletme & Şifreli Fotoğraf Taşıma:** BBT/spotting ve gebelik/duraklatma modu; ilerleme fotoğrafları için isteğe bağlı ayrı şifreli dışa/içe aktarma paketi.
5. **İçgörü Korelasyonları:** `LinksLib`'e ilaç uyumu–tansiyon ve kafein–uyku (Welch t + Cohen d) analizlerinin eklenmesi.

### P2 — Pazar Liderliği ve Ölçekleme (90–180 Gün)
1. **Android Health Connect Medical Records API (FHIR):** Jetpack `androidx.health.connect` üzerinden cihaz içi FHIR tıbbi kayıt senkronizasyonu.
2. **Bluetooth (BLE) Cihaz Entegrasyonu:** Standart GATT profilleri (`0x1810` tansiyon, `0x1808` glukometre, `0x181D` akıllı tartı) ile sıfır-bulut doğrudan cihaz eşleştirme.
3. **Çoklu Kişisel Deney Kütüphanesi (`TrialLib`) & Canlı PPG Dalga Formu:** 5 hazır A/B deney şablonu, PPG canlı grafik geri bildirimi ve ilaç görsel şekil/renk ikonları.
