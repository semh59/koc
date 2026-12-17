# NeoWell — Deep Market & Engineering Research Dossier (2025–2026)
## Modül Grubu C: Salon (Gym), Egzersiz Kütüphanesi, Kas Haritası, Programlar, Rehberli Mod, Kardiyo, Adım Sayar, Auto-Motion & Health Connect

**Hazırlayan:** Team C (Gym, Exercise Library, Muscle Map, Programs, Guided Mode, Cardio, Steps, Auto-Motion & Health Connect Deep Research Team)  
**Hedef Ürün:** NeoWell (`d:\PROJECT\NeoWell`)  
**Kapsam:** 20 kaynak dosya (`gym.js`, `exlib.js`, `ex-global.js`, `exui.js`, `excues.js`, `balance.js`, `musclemap.js`, `programs.js`, `guidelib.js`, `guideui.js`, `importlib.js`, `cardiolib.js`, `cardioui.js`, `stepsui.js`, `motionui.js`, `walkui.js`, `hcui.js`, `StepStore.java`, `MotionGpsService.java`, `HealthPlugin.java` + destekleyici çekirdek `algo.js`, `StepMath.java`, `MotionMath.java`)  
**Rakip Benchmark Seti (11 Küresel Lider):** Hevy, Strong, JEFIT, Fitbod, Boostcamp, Nike Training Club (NTC), Freeletics, Leap Fitness (Home Workout), Pacer, Strava, Samsung Health.

---

## 0. Yönetici Özeti & Yönetim Kurulu Skor Kartı

NeoWell’in hareket ve antrenman ekosistemi, tek bir **offline-first, gizlilik-odaklı ve sıfır abonelik duvarlı (zero-paywall)** mimari içinde üç ayrı milyar dolarlık kategoriyi birleştiriyor:
1. **Ağırlık & Progresif Yükleme Takibi** (Hevy / Strong / Fitbod / Boostcamp alanı)
2. **Rehberli Ev Antrenmanı & Esneme/HIIT** (Leap Fitness / NTC / Freeletics alanı)
3. **Adım Sayar, Otomatik Hareket Algılama, Kardiyo & Saat Senkronizasyonu** (Pacer / Samsung Health / Strava alanı)

Kod tabanı incelemesi, NeoWell’in **algoritmik mühendislik kalitesinde şaşırtıcı derecede olgun** olduğunu ortaya koyuyor: 0,25 kg çözünürlüklü Dinamik Programlama (DP) plaka hesaplayıcısı, RPE + 14 gün ara + 3 seans plato + sakatlık/rahatsızlık freni içeren deterministik çift progresyon (double progression) motoru, 200.000 satıra kadar Hevy/Strong CSV göç motoru, Doppler GPS hızı ile kişisel adım uzunluğunu öğrenen ama tek bir GPS koordinatı bile saklamayan `MotionGpsService.java` ve Android `BOOT_COUNT` / Doze / zaman dilimi korumalı `StepMath.java` sınıfı piyasadaki birçok ücretli uygulamadan daha sağlamdır.

Buna karşın NeoWell’in **büyüme, görsel cazibe, ekosistem bağlantısı ve derinlik** tarafında 5 kritik stratejik açığı vardır:
1. **Viral Paylaşım Motoru (0/10):** Hevy’nin şeffaf PNG Instagram Story kartları ve Strava’nın kas haritalı akış kartları organik büyümenin ana motoruyken NeoWell’de tek bir paylaşılabilir antrenman/rekor/kas haritası kartı yok.
2. **Wear OS & Çift Yönlü Health Connect Eksikliği:** `HealthPlugin.java` yalnızca Android 14+ üzerinde **salt-okunur** (`READ_STEPS`, `READ_SLEEP`, `READ_HEART_RATE`) çalışıyor; antrenmanları Health Connect’e yazmıyor (`WRITE_EXERCISE` yok) ve Wear OS bilek uygulaması bulunmuyor.
3. **Program & İçerik Ölçeği:** Sadece 7 hazır program (`programs.js`) ve 6 rehberli akış (`guidelib.js`) var; Boostcamp 14.000+ program, Leap Fitness ise onlarca 30 günlük meydan okuma sunuyor.
4. **Görsel & Medya Algısı:** 358 egzersizde `free-exercise-db` kaynaklı çift kare WebP (`0.webp`/`1.webp`, toplam 716 dosya) + 368/368 animasyonlu SVG çöp adam (`figlib.js`) var. Bu hafif ve offline dostu olsa da Hevy’nin akıcı loop GIF/video ve Leap Fitness’ın 3D/stüdyo animasyon beklentisinin gerisinde kalıyor.
5. **Canlı GPS Rota & Kardiyo Derinliği:** Gizlilik gereği rota saklanmıyor; ancak koşucu/bisikletçi segmenti için isteğe bağlı yerel rota haritası, split (km başı tempo) ve nabız bölgesi (HR Zones) olmadan Strava veya Samsung Health kullanıcılarını çekmek zor.

### Genel Modül Skor Kartı (10 Üzerinden)

| # | Modül / Ekran | NeoWell Skoru | Pazar Lideri | Lider Skoru | Fark | Temel Üstünlük / Açık |
|---|---|---:|---|---:|---:|---|
| 1 | Salon Antrenmanı & Progresyon (`gym.js`, `importlib.js`) | **8.2 / 10** | Hevy | 9.3 / 10 | -1.1 | Ücretsiz sınırsız şablon, DP plaka/ısınma, RPE/deload/ağrı freni, Hevy+Strong CSV import harika; Wear OS ve viral kart eksik |
| 2 | Egzersiz Kütüphanesi & İpuçları (`exlib.js`, `exui.js`, `excues.js`) | **7.4 / 10** | JEFIT / Hevy | 9.0 / 10 | -1.6 | 368 egzersiz, 716 WebP, 368 SVG figür, 54 şablonlu TR/EN ipucu, tüm geçmiş 1TM grafiği; video/GIF yok, ikincil kas etiketi yok |
| 3 | Kas Haritası & Hacim Dengesi (`musclemap.js`) | **6.5 / 10** | Fitbod / Strava | 9.1 / 10 | -2.6 | Erişilebilir 16 bölgelik SVG + 10-20 set kılavuzu; birincil/ikincil kas katsayısı, toparlanma % ve paylaşım kartı yok |
| 4 | Hazır Programlar & Şablonlar (`programs.js`) | **5.8 / 10** | Boostcamp | 9.4 / 10 | -3.6 | Sınırsız ücretsiz şablon ve PPL 3-6 gün ölçekleme iyi; ama sadece 7 program var, çok haftalık periyodizasyon ve paylaşım yok |
| 5 | Rehberli Mod / Sesli Koç (`guidelib.js`, `guideui.js`) | **7.6 / 10** | Leap Fitness / NTC | 9.2 / 10 | -1.6 | Drift-free motor, TR/EN native TTS, şablonu rehberliye çevirme, aralıklı yürüyüş kadansı güçlü; sadece 6 hazır akış, sesli motivasyon/müzik ducking yok |
| 6 | Bağımsız Kardiyo (`cardiolib.js`, `cardioui.js`) | **5.2 / 10** | Strava | 9.5 / 10 | -4.3 | Compendium MET interpolasyonu ve çakışma koruması temiz; ancak yalnızca manuel giriş, 5 tür, canlı kayıt/split/HR zone yok |
| 7 | Adım Sayar & Manuel Yürüyüş (`stepsui.js`, `walkui.js`, `StepStore.java`) | **8.1 / 10** | Pacer / Samsung Health | 9.0 / 10 | -0.9 | Donanım flush, reboot/Doze/zaman dilimi koruması, saatlik grafik ve 20-adım kalibrasyon mükemmel; sosyal ligler ve canlı bildirim çubuğu eksik |
| 8 | Auto-Motion & Doppler GPS (`motionui.js`, `MotionGpsService.java`) | **7.8 / 10** | Samsung Health | 8.8 / 10 | -1.0 | Sıfır koordinat saklayarak Doppler GPS ile kişisel adım uzunluğu öğrenmesi mühendislik şaheseri; sadece yürüyüş/koşu ve 2 günlük kart görünümü var |
| 9 | Health Connect & Giyilebilirler (`hcui.js`, `HealthPlugin.java`) | **4.6 / 10** | Samsung Health / Hevy | 9.4 / 10 | -4.8 | Android 14+ sıfır SDK bağımlı salt-okunur 3 metrik; yazma (`WRITE_*`), antrenman okuma, Android 13 desteği ve Wear OS yok |
| | **GENEL AĞIRLIKLI ORTALAMA** | **6.8 / 10** | **Kategori Liderleri** | **9.2 / 10** | **-2.4** | **Çekirdek mühendislik 8.5+, Ekosistem & Viralite 4.5** |

---

## 1. Küresel Pazar & 11 Rakip Kıyaslama Matrisi (2025–2026 Gerçek Veriler)

| Uygulama | Kategori | Egzersiz Sayısı | Medya Formatı | Ücretsiz Limitler | Ücretli Fiyat (ABD 2025–26) | Wear OS | Viral Paylaşım & Sosyal | Health Connect | Gerçek Kullanıcı Şikayetleri (Reddit / Store) |
|---|---|---|---|---|---|---|---|---|---|
| **NeoWell** | Hibrit (Gym + Ev + Adım + Sağlık) | **368** (+sınırsız özel) | Çift kare WebP (358) + Animasyonlu SVG (368) | **%100 Ücretsiz** (sınırsız şablon, sınırsız geçmiş, reklamsız) | Yok (Tam ücretsiz) | Yok | Yok | Salt-okunur (Adım, Uyku, Nabız — Android 14+) | — (Hedef: rakiplerin şikayetlerini fırsata çevirmek) |
| **Hevy** | Gym Tracker + Sosyal | **400+** (+özel) | Yüksek çöz. görsel + loop GIF/video | Max **4 şablon**, **3–7 özel egzersiz**, **3 ay grafik geçmişi** | ~$2.99/ay, $23.99/yıl, $74.99 ömür boyu | **Tam destek** (bağımsız set/ağırlık/timer) | **Sektör lideri:** Şeffaf PNG IG Story kartları, ağırlık benzetmeleri ("bir kamyon kaldırdın"), sosyal akış | Var (antreman sync) | 3 aylık grafik duvarı, 3–7 özel egzersiz sınırı, "Instagram'a dönen" sosyal akış şişkinliği, sabitlenebilir not eksikliği |
| **Strong** | Minimalist Gym Log | **500+** (+özel) | Statik illüstrasyon / temel görsel | Max **3 şablon**, sınırsız geçmiş logu | ~$4.99/ay, $29.99/yıl, $99.99 ömür boyu | Zayıf (Apple Watch odaklı) | Basit metin/özet paylaşımı | Sınırlı | Yıllar süren yavaş geliştirme (6.0 öncesi terk edilmişlik hissi), eskiyen UI, 3 şablon duvarı |
| **JEFIT** | Ansiklopedik Gym + Program | **1.400 – 4.000+** | 2D/3D animasyon + video + kas haritası | Reklamlı, sınırsız temel log, elite planlar kilitli | ~$12.99/ay, $69.99/yıl | Var (UI hantal) | Topluluk akışı, profil istatistikleri | Var | "Windows 95 gibi" karmaşık ve kalabalık UI, yoğun reklamlar, pahalı Elite abonelik |
| **Fitbod** | AI Ağırlık Programlayıcı | **1.000+** | Kısa HD loop video + kas toparlanma haritası | **Sadece deneme** (3 ücretsiz AI antrenmanı) | ~$12.99–15.99/ay, $79.99–95.99/yıl | **Tam destek** | Strava entegrasyonu, kas haritası paylaşımı | Var | Kalıcı ücretsiz katman yok, çok pahalı, AI bazen mantıksız egzersiz/ağırlık sıçraması yapıyor |
| **Boostcamp** | Bilimsel Program Koçu | 500+ / **14.000+ program** | Demo video + program rehberi | **Çok cömert:** 14.000+ program, tam log, RPE, PR panosu ücretsiz | ~$14.99/ay, $59.99/yıl | Sınırlı | Program paylaşımı, Reddit topluluk gücü | Var | Auto-progression, gelişmiş kas ısı haritası ve Strength Score Pro arkasında |
| **Nike Training Club (NTC)** | Stüdyo Video Dersleri | 300+ stüdyo dersi | **Full HD eğitmenli video** (follow-along) | **%100 Ücretsiz** (Premium duvarı kaldırıldı) | Yok ($0) | Sınırlı | Nike Run/Training paylaşım kartları | Var | Kaçırılan günlere göre dinamik adaptasyon yok, ağırlık progresyonu/1TM takibi yok, yüksek internet/depolama tüketimi |
| **Freeletics** | AI HIIT & Kalistenik | 350+ hareket + AI Journey | HD kısa loop video + sesli/zamanlayıcı akış | Çok kısıtlı demo (kişiselleştirme kapalı) | $34.99–$79.99 (3/6/12 ay paket) | Sınırlı | Sosyal akış, Clap (alkış), liderlik tablosu | Var | Ücretsiz sürüm neredeyse kullanılamaz, otomatik yenilenen uzun dönemli abonelik şikayetleri |
| **Leap Fitness (Home Workout)** | Kitle Pazarı Ev Antrenmanı | 300+ vücut ağırlığı / dambıl | **Akıcı 2D/3D loop animasyon + video + sesli koç** | Çok geniş ücretsiz içerik (reklam destekli) | Aylık/Yıllık/Ömür boyu Turbo (reklamsız + özel plan) | Yok | Basit tamamlama kartı, 30 günlük rozetler | Google Fit / HC | 4.8–4.9★ (100M+ indirme); şikayetler: reklam sıklığı, aşırı tekrarlı dayanıklılık odaklı olması, kalori sapmaları |
| **Pacer** | Adım Sayar & Yürüyüş Koçu | Yürüyüş/GPS + rehberli ses | Harita + adım grafikleri + sanal rotalar | 24/7 adım sayar + temel GPS ücretsiz (**reklamlı**) | ~$3.99/ay, $49.99/yıl | Var (Garmin/AW/HC) | **Yürüyüş meydan okumaları, kulüpler, sanal maceralar** | Çift yönlü HC | Reklamlar, saatlik kırılım ve sanal macera rotalarının ücretli olması |
| **Strava** | Dayanıklılık Sosyal Ağı | GPS + Strength Sync | Harita + **Otomatik Ön/Arka Kas Isı Haritası** | Sınırsız GPS kayıt; **30 gün geçmiş duvarı**, segmentler kilitli | $11.99/ay, $79.99/yıl | **Tam destek** | **Altın standart:** Kudos, Segment KOM, şeffaf harita/kas haritası kartı | Çift yönlü (antrenman) | Adım sayar yok; 30 gün antrenman günlüğü ve segment liderlik tablosunun abonelik arkasına alınması |
| **Samsung Health** | Bütünleşik Sağlık Hub'ı | 100+ spor modu + ev egzersizleri | Video programlar + sensör grafikleri | **%100 Ücretsiz**, reklamsız | Yok ($0 — donanım odaklı) | **Derin Galaxy Watch / Ring** | Together (arkadaşlarla aylık adım yarışması) | **Tam çift yönlü HC** | Samsung dışı cihazlarda/saatlerde kısıtlı deneyim, ağırlık antrenmanında progresyon/plaka/1TM zayıf |

---

## 2. Modül Bazlı Derin Analiz (Kod + Rakip + Skor + P0/P1/P2 Aksiyonlar)

---

### BÖLÜM 1: Salon Antrenmanı (Gym Logger, Progressive Overload, Plaka/Isınma & CSV Göç)
**İncelenen Dosyalar:** `www/modules/gym/gym.js` (948 satır), `www/modules/gym/exui.js` (278 satır), `www/modules/gym/importlib.js` (213 satır), `www/kernel/algo.js` (`est1RM`, `volume`, `plates`, `warmup`, `nextTarget`, `gymKcal`).

#### 1.1 NeoWell Gerçek Uygulama Detayları (Koddan Doğrulanmış)
- **Veri Modeli & Limitler:**
  - `KG_MAX = 1000`, `REPS_MAX = 200`, `SEC_MAX = 7200`, `WORKOUT_MIN_MAX = 600` (10 saat üst sınırı).
  - 5 set/egzersiz kayıt türü (`EXKIND`): `w` (Ağırlık × tekrar), `b` (Vücut ağırlığı tekrar + opsiyonel ek ağırlık), `t` (Süreli tutuş), `i` (Aralıklı/tur — 20 sn otomatik dinlenme döngüsü), `c` (Süre/dakika, 1–120 dk).
  - 4 set tipi: Normal, Isınma (`w: true` — tüm hacim/1TM/öneri/haftalık set hesaplarından dışlanır), Drop set (`t: "d"` — hacme girer, 1TM ve öneri hesabından dışlanır), Başarısızlığa kadar (`t: "f"` — hacme ve rekora girer).
  - **Süperset (`ss`):** Ardışık aynı `ss` ID'li egzersizler gruplanır (`gSsNorm`, `gGrp`). Dinlenme sayacı yalnızca süperset grubunun son egzersizinde tetiklenir (`gSsLast`).
  - **RPE Desteği:** Ayarlardan açılabilir (`S.settings.rpeOn`), 6.0–10.0 arası 0,5 adımlarla girilir.
- **Matematiksel Formüller & Akıllı Progresyon (`algo.js` + `gym.js`):**
  - **Tahmini 1TM (Epley):** `reps === 1 ? kg : kg * (1 + reps / 30)` (`reps > 20` için 0 döner — yüksek tekrarda sahte 1TM şişmesini engeller).
  - **Çift Progresyon Motoru (`Algo.nextTarget`):**
    1. Tüm çalışma setleri üst tekrar sınırına (`hi`, varsayılan 12; `exRangeSheet` ile `5-8`, `8-12`, `12-15` seçilebilir) ulaştığında ağırlığı `+inc` artırır (halterde `2 * min(S.plates)`, dambılda `S.dbStep` [1/2/2.5 kg], elde bulunan plakalara yuvarlar).
    2. **RPE Güvenlik Kilidi:** Eğer `rpeOn` açık ve en ağır sette `rpe >= 9.5` ise üst tekrara ulaşılsa bile ağırlığı artırmaz, aynı kiloda tutar.
    3. **14 Gün Ara Koruması (`LONG_BREAK_DAYS = 14`):** 14+ gün ara verildiyse `%10` hafifletilmiş başlangıç önerir.
    4. **Çift Başarısızlık Düşüşü:** Üst üste 2 seans alt tekrar sınırının (`lo`) altında kalınırsa `%10` ağırlık düşüşü önerir.
    5. **3 Seans Plato / Deload Notu:** Son 3 seansta tahmini 1TM `<= +0.05 kg` artmadıysa `%10` deload haftası notu çıkarır.
    6. **Rahatsızlık/Ağrı Freni (`flag`):** Kullanıcı bir egzersizi "rahatsız etti" diye işaretlerse 14 gün (`GFLAG_DAYS = 14`) ağırlık artırma önerisi kilitlenir ve aynı bölge+ekipmandan 8 alternatif egzersiz (`exAlternatives`) sunulur.
  - **Dinamik Programlama Plaka & Isınma Hesaplayıcı (`Algo.plates`, `Algo.warmup`):**
    - 0,25 kg birimlik DP tablosu ile özel plaka envanterlerinde bile (`[25, 20, 15, 10, 5, 2.5, 2, 1.25, 1, 0.5]`) en az plaka kombinasyonunu bulur; greedy algoritmaların `[15, 10]` ile 20 kg yapamama hatasını çözer.
    - Otomatik ısınma setleri: Boş bar × 10, `%40 × 5`, `%60 × 3`, `%80 × 1` (eldeki plakalara yuvarlanarak tek tıkla antrenmana eklenir).
  - **Akıllı Dinlenme Sayacı & Arka Plan Bildirimi:**
    - ACSM kılavuzuna göre bileşik hareketlerde (`GREST_BIG`: 12 temel kalıp) **150 sn**, izolasyonlarda **75 sn**, sürelilerde **30 sn**, kardiyoda **0 sn**, özel egzersizde **90 sn**. Egzersiz bazlı özelleştirme `[0, 30, 45, 60, 75, 90, 120, 150, 180, 240]` sn.
    - Ekran kapalıyken/arka planda yerel bildirim (`LocalNotifications`, ID `9001` set zamanlayıcı, `9002` dinlenme) + `DeviceHelp.keepAwake` ile ekran açık tutma + `w.rest` kaydı sayesinde uygulama kapansa bile sayaç korunur.
  - **Gym Kalori Tahmini (`Algo.gymKcal`):** Yoğunluk `sets / min` oranına göre MET 3.5 (`<0.3`), 5.0 (`<0.4`), 6.0 (`>=0.4`), unutulan açık antrenmanların kaloriyi şişirmemesi için etkin süre `min(dur, sets * 4)` ile sınırlandırılır.
  - **Hevy & Strong CSV Göç Motoru (`importlib.js`):**
    - `MAX_ROWS = 200.000`, `MAX_NEW = 100` yeni özel egzersiz, otomatik ayırıcı (`,`, `;`, `\t`), TR/EN ondalık ayrımı (`1.234,5` vs `1,234.5`), lbs→kg dönüşümü (`0.45359237`), ~110 yaygın İngilizce egzersizi NeoWell ID'lerine eşleyen `MAP` sözlüğü, süperset/RPE/drop set/failure/warmup aktarımı ve depolama bütçesi sığdırma (`fit`/`cut`).

#### 1.2 Head-to-Head Rakip Kıyaslaması (Gym Logger)

| Özellik | NeoWell | Hevy | Strong | JEFIT | Fitbod |
|---|---|---|---|---|---|
| **Ücretsiz Şablon Limiti** | **Sınırsız** | 4 şablon | 3 şablon | Sınırsız (reklamlı) | 0 (3 antrenman deneme) |
| **Ücretsiz Grafik/Geçmiş** | **Sınırsız** | 3 ay | Sınırsız | Kısıtlı | Yok |
| **Çift Progresyon + RPE/Deload** | **Yerleşik & Ücretsiz** | Yok (sadece önceki set) | Yok (sadece önceki set) | Yok | AI tabanlı ($80–96/yıl) |
| **Plaka & Isınma Hesaplayıcı** | **DP Plaka + 40/60/80% Isınma (Ücretsiz)** | Pro'da var | Pro'da var | Temel | Yok |
| **Hevy/Strong CSV Import** | **Çift yönlü destek (Hevy+Strong)** | Strong import var | Yok | Kısıtlı | Yok |
| **Wear OS Bilekten Set Girme** | **Yok** | **Mükemmel** | Zayıf | Orta | Var |
| **Viral Antrenman Paylaşım Kartı** | **Yok** | **Şeffaf PNG + IG Story** | Basit metin | Temel | Strava/Görsel |
| **Süperset / Drop Set / Failure** | **Var** | Var | Var | Var | Var |

**Puan:** NeoWell **8.2 / 10** vs. Pazar Lideri Hevy **9.3 / 10**

#### 1.3 P0 / P1 / P2 Mühendislik Aksiyonları (Hevy & Strong'u Geçmek İçin)
- **P0 — Viral Antrenman & Rekor Paylaşım Kartı (`sharecard.js` + HTML5 Canvas):** Antrenman özet ekranına (`gSheetSummary`) tek dokunuşla **"Paylaş (Şeffaf PNG / Koyu / Açık Kart)"** butonu ekle. Kartta toplam hacim + eğlenceli ağırlık eşdeğeri (*"12.400 kg — 1 şehir otobüsü"*), set sayısı, kırılan 1TM rekorları, mini kas haritası ve NeoWell filigranı yer alsın. Capacitor `Share` ile doğrudan Instagram Stories / WhatsApp / X paylaşımı.
- **P0 — Önceki Seti Tek Dokunuşla Kopyalama & Hızlı Set Tamamlama:** `gLive` içinde aktif satırda `gStepPanel` harika, ancak Hevy/Strong kullanıcılarının alışık olduğu **"Önceki sütununa dokun → kg×tekrar doldur"** ve **tüm setler için kilidi/ağırlığı aşağı kopyala** kısayolu eklenmeli.
- **P1 — Sabitlenebilir Egzersiz Notu (Pinned Exercise Note):** Reddit `r/Hevy` ve `r/strongapp`'in en çok istenen ama eksik bırakılan özelliği! Şu an `x.note` sadece o seansa ait; `S.exCfg[id].pinNote` ekleyerek "koltuk ayarı 4, kablo yüksekliği 7" gibi notların her antrenmanda egzersiz başlığının altında otomatik görünmesini sağla.
- **P1 — `ImportLib.MAP` Genişletme & CSV Export:** `MAP` sözlüğünü 110 egzersizden 300+ egzersize çıkar (özellikle kablo/makine varyasyonları); ayrıca Hevy/Strong uyumlu **CSV Dışa Aktarım** ekle (kullanıcı kilitlenme korkusunu sıfırlar).
- **P2 — Wear OS Eşlikçi Uygulaması (Companion App):** Data Layer API üzerinden aktif antrenmanı, sıradaki seti, `+`/`−` ağırlık/tekrar kontrolünü, `✓` onayını ve dinlenme sayacı titreşimini Galaxy Watch / Pixel Watch bileğine taşı.

---

### BÖLÜM 2: Egzersiz Kütüphanesi, Form İpuçları & Çok Dilli Arama
**İncelenen Dosyalar:** `www/modules/gym/exlib.js`, `www/modules/gym/balance.js`, `www/modules/gym/ex-global.js`, `www/modules/gym/exui.js`, `www/modules/gym/excues.js`, `www/modules/gym/figlib.js`.

#### 2.1 NeoWell Gerçek Uygulama Detayları (Koddan Doğrulanmış)
- **Toplam Kütüphane Büyüklüğü:** **368 egzersiz** (`exlib.js`: 360 + `balance.js`: 6 denge + 2 yürüyüş temposu = 368). *(Not: `ex-global.js` 2. satırdaki yorum hâlâ "324-exercise library" diyor; güncellenmeli.)*
- **Kategori Dağılımı (`EXCAT`):** Güç (`g`): **293**, Esneme (`e`): **41**, Pliyometrik (`p`): **15**, Kardiyo (`k`): **13**, Denge (`d`): **6**.
- **Ekipman Dağılımı:** Salon: **153**, Ev tipi: **114**, Ağırlıksız: **101**.
- **Seviye Dağılımı:** Başlangıç: **277**, Orta: **79**, İleri: **12**.
- **Bölge Dağılımı (16 Bölge):** Göğüs (40), Karın (39), Omuz (38), Tüm vücut (36), Ön bacak (35), Sırt (35), Triseps (30), Biseps (25), Arka bacak (23), Kalça (17), Baldır (14), Bel (9), Trapez (8), İç-dış bacak (7), Ön kol (7), Boyun (5).
- **Görsel & Animasyon Altyapısı:**
  - **716 WebP Fotoğraf** (`www/ex/<id>/0.webp` ve `1.webp`, 358 egzersizde çift kare, `free-exercise-db` Unlicense kamu malı).
  - **368/368 Animasyonlu SVG Çöp Adam (`figlib.js` — 11 KB):** Sıfır ağ bağımlılığı, 48+ hareket kalıbı, ekipman prop'ları (`bar`, `db`, `kb`, `ball`).
  - **Form İpuçları (`excues.js`):** **54 hareket şablonu** için hem Türkçe (`EXCUE`) hem İngilizce (`EXCUE_EN`) 2–3 maddelik kısa, net form direktifleri.
  - **Çok Dilli Arama (`ex-global.js`):** 285 İngilizce karşılık (`EN`), 83 evrensel terim (Squat, Bench press, Deadlift vb.) ile Türkçe veya İngilizce aramada anında eşleşme (`EX_GLOBAL.matches`).
  - **Egzersiz İçi Tüm Geçmiş Grafiği (`exui.js`):** 3 metrik (`Tahmini 1TM`, `En ağır set`, `Hacim`), gerçek tarih ölçekli dokunmatik SVG çizgi grafiği + erişilebilir veri tablosu (`ptsTable`).

#### 2.2 Head-to-Head Rakip Kıyaslaması (Egzersiz Kütüphanesi)

| Özellik | NeoWell | JEFIT | Fitbod | Hevy | Strong |
|---|---|---|---|---|---|
| **Egzersiz Sayısı** | 368 | **1.400 – 4.000+** | 1.000+ | 400+ | 500+ |
| **Medya Kalitesi** | 2-kare WebP + SVG çöp adam (Offline) | 2D/3D animasyon + video | HD loop video | Loop GIF/video + HD görsel | Statik illüstrasyon |
| **İkincil Kaslar (Secondary Muscles)** | **Yok** (tek `r` bölgesi) | Var (Birincil + İkincil) | Var (Birincil + İkincil) | Var (Birincil + İkincil) | Kısıtlı |
| **Ekipman Filtre Granülaritesi** | 3 kaba grup (Salon/Ev/Ağırlıksız) | 10+ ekipman (Barbell, Cable, Kettlebell, Band...) | 25+ ekipman profili | 9 ekipman filtresi | 8 ekipman filtresi |
| **Özel Egzersiz Limiti (Ücretsiz)** | **Sınırsız** (+48 SVG figür seçimi) | Sınırsız (reklamlı) | Yok | **3–7 limit** | Sınırsız |
| **Çift Dilli Arama (TR + EN)** | **Var** (285 EN + TR) | Sadece EN | Sadece EN | Kısmi lokalizasyon | Sadece EN |

**Puan:** NeoWell **7.4 / 10** vs. Pazar Lideri JEFIT/Hevy **9.0 / 10**

#### 2.3 P0 / P1 / P2 Mühendislik Aksiyonları
- **P0 — Ekipman Filtresini 3'ten 8'e Çıkar:** `exlib.js` içinde zaten `pr` (`bar`, `db`, `kb`, `ball`) ve isim/şablon bilgisi var; `eq` alanını **Halter, Dambıl, Kablo, Makine, Kettlebell, Direnç Bandı, Vücut Ağırlığı, Smith/Bar** olarak 8 gerçek ekipman filtresine ayır.
- **P0 — `gPickHtml` İçinde Çok Dilli Arama Bug'ını Düzelt:** `exui.js` `EX_GLOBAL.matches(e, q)` kullanırken, `gym.js` satır 429'daki antrenman içi egzersiz seçici (`gPickHtml`) hâlâ sadece `tr(e.n).includes(q)` kullanıyor! Antrenman sırasında "Bench press" veya "Pull-up" arayan kullanıcı İngilizce karşılıkları bulamıyor. 1 satırlık kritik düzeltme!
- **P1 — Birincil + İkincil Kas Şeması (`sr: [...]`) Ekle:** Her egzersize `sr` (secondary regions) dizisi ekle (örn. `bench`: `r: "Göğüs"`, `sr: ["Triseps", "Omuz"]`). Bu hem kütüphane detay kartını hem de Kas Haritası'nın bilimsel doğruluğunu katlar.
- **P1 — Çift Kare WebP'yi Akıcı "Canlı Çift-Kare Döngü (Flipbook)" + İsteğe Bağlı Kısa WebM/GIF İndirme Paketine Dönüştür:** Mevcut `0.webp` ve `1.webp` zaten var; CSS/JS ile yumuşak cross-fade veya 1.2 sn döngülü animasyon modu + Wi-Fi üzerinden indirilebilir opsiyonel HD WebP/Lottie animasyon paketi ekle.
- **P2 — Kütüphaneyi 368'den 550+ Egzersize Genişlet:** Özellikle modern salon makineleri (Pendulum squat, Chest-supported T-bar row, Bayeasian cable curl, Bulgarian split squat varyasyonları, Pilates/mobilite) eklenerek Hevy (400+) ve Strong (500+) geride bırakılmalı.

---

### BÖLÜM 3: Kas Haritası & Haftalık Hacim Dengesi
**İncelenen Dosyalar:** `www/modules/gym/musclemap.js` (56 satır), `www/modules/gym/gym.js` (`gWeekRegions`, `gWeekNote`).

#### 3.1 NeoWell Gerçek Uygulama Detayları (Koddan Doğrulanmış)
- **Görsel Yapı:** `viewBox="0 0 220 212"` tek SVG içinde Ön (`f`) ve Arka (`b`) silüet. Sol yarı çizilir, `m: 1` olan bölgeler `translate(100 0) scale(-1 1)` ile aynalanır.
- **16 Anatomik Bölge & 5 Yoğunluk Seviyesi (`lvl`):**
  - Seviye 0: Set yok
  - Seviye 1: 1–4 set
  - Seviye 2: 5–9 set
  - Seviye 3: **10–20 set** (bilimsel kılavuz aralığı, `LO = 10`, `HI = 20`)
  - Seviye 4: 21+ set
- **Erişilebilirlik (Best-in-Class):** Renk körlüğü için hem doğrudan SVG üzerinde sayısal set etiketi hem de 44px dokunmatik chip butonları (`aria-pressed`, `aria-live="polite"`) bulunur.
- **Kural Tabanlı Haftalık Analiz (`gWeekNote`):** `GBIG = ["Göğüs", "Sırt", "Omuz", "Ön bacak", "Arka bacak"]` üzerinden eksik büyük kas gruplarını ve 10 setin altındaki bölgeleri raporlar.
- **Kritik Eksikler:**
  1. **Sadece Birincil Kas Sayımı:** Bench Press yapınca Triseps ve Ön Omuz 0 set görünüyor (Fractional Set Counting — `0.5` ikincil set katsayısı yok).
  2. **Kas Toparlanma / Yorgunluk Modeli Yok:** Fitbod'un en çok satan özelliği olan "Göğüs %35 toparlandı (48 saat önce çalışıldı), Sırt %100 hazır" göstergesi yok.
  3. **Geometrik/Kaba SVG Çizimi:** Kod yorumunda bile *"The shapes are a rough diagram, not anatomy"* yazıyor; dikdörtgen/elips tabanlı figür görsel olarak Strava/Fitbod'un anatomik kas çizimlerinin gerisinde.

#### 3.2 Head-to-Head Rakip Kıyaslaması (Kas Haritası)

| Özellik | NeoWell | Fitbod | Strava | JEFIT | Hevy |
|---|---|---|---|---|---|
| **Anatomik Görsel Kalite** | Basit geometrik SVG (220×212) | **Yüksek kaliteli anatomik ısı haritası** | **Yüksek kaliteli Ön/Arka ısı haritası** | Detaylı anatomik harita | Modern kas dağılım grafiği + harita |
| **Birincil / İkincil Kas Ağırlığı** | Sadece Birincil (1.0) | **Birincil + İkincil** | **Birincil + İkincil** | **Birincil + İkincil** | **Birincil + İkincil (Pro)** |
| **Toparlanma % (Recovery Status)** | Yok | **Canlı %0–100 toparlanma** | Yok | Var (Elite) | Yok |
| **Haftalık 10–20 Set Kılavuzu** | **Var & Ücretsiz** | Yok (AI gizli) | Yok | Yok | Set dağılımı (Pro) |
| **Erişilebilirlik (Renk Körlüğü)** | **Mükemmel (Sayı + Chip)** | Orta | Düşük | Düşük | Orta |

**Puan:** NeoWell **6.5 / 10** vs. Pazar Lideri Fitbod/Strava **9.1 / 10**

#### 3.3 P0 / P1 / P2 Mühendislik Aksiyonları
- **P0 — Kesirli Set Sayımı (Fractional Volume — 1.0 Birincil / 0.5 İkincil):** `exlib.js`'e eklenen ikincil kasları (`sr`) haftalık hacme `0.5` set olarak dahil et (ayarlarda "Sadece birincil / Birincil + 0.5 ikincil" seçilebilir).
- **P0 — Yüksek Çözünürlüklü Anatomik SVG Yükseltmesi:** Mevcut 16 geometrik parçayı, temiz anatomik bezier path'lerden oluşan modern, paylaşıma hazır (Instagram-worthy) Ön/Arka SVG ile değiştir.
- **P1 — Kas Toparlanma (Recovery %) Sekmesi:** Kas haritasına **"Haftalık Hacim | Toparlanma Durumu"** geçişi ekle. Deterministik formül: son çalışılan zamandan geçen saat + yapılan set/RPE yoğunluğuna göre 48–72 saatlik lineer/eksponansiyel toparlanma yüzdesi (Fitbod'un $95/yıl özelliğini ücretsiz sun!).
- **P2 — 30 Günlük / Aylık Kas Dengesi & İtiş/Çekiş Oranı:** Ön/Arka (Push/Pull ve Quad/Hamstring) denge oranı uyarısı ekle.

---

### BÖLÜM 4: Hazır Programlar & Şablon Sistemi
**İncelenen Dosyalar:** `www/modules/gym/programs.js` (49 satır), `www/modules/gym/gym.js` (satır 554–647, 860–900).

#### 4.1 NeoWell Gerçek Uygulama Detayları (Koddan Doğrulanmış)
- **Hazır Program Sayısı:** Yalnızca **7 program** (`PrgLib.PROGRAMS`):
  1. `home3` — Evde tüm vücut, ekipmansız (3 gün, Başlangıç)
  2. `home4` — Ekipmansız üst/alt (4 gün, Orta)
  3. `gym3` — Salon tüm vücut (3 gün, Başlangıç, 5×5 + 3×8 hibrit)
  4. `gym4` — Salon üst/alt (4 gün, Orta)
  5. `ppl` — Salon itiş-çekiş-bacak (3–6 gün dinamik seçim, Orta)
  6. `db3` — Evde dambıl tüm vücut (3 gün, Başlangıç)
  7. `glute3` — Alt vücut ve kalça odaklı (3 gün, Orta)
- **Şablon Motoru:** Sınırsız ücretsiz şablon, seans sonu "Şablon olarak kaydet" (`savetpl`) ve "Şablonu bu seansa göre güncelle" (`tplupd` — set/tekrar hedeflerini günceller), önizleme ve doğrudan **Rehberli başlat** entegrasyonu.
- **Kritik Eksikler:**
  - 7 program, Boostcamp (14.000+), Hevy (topluluk rutinleri) ve Leap Fitness (onlarca 30 günlük plan) karşısında çok sığ kalıyor.
  - **Çok haftalık program takibi (Week 1/8, Day 3/4) yok:** Program eklenince düz şablonlara dönüşüyor, kullanıcının hangi haftada/günde olduğu ve program tamamlama yüzdesi takip edilmiyor.
  - **İleri seviye (Advanced)**, **Powerlifting (5/3/1, GZCLP)**, **50+ Yaş / Fonksiyonel**, **Kettlebell** veya **Direnç Bandı** programı yok.
  - **Şablon Paylaşımı (Link / JSON / QR) yok:** Koçların veya arkadaşların birbirine şablon göndermesi mümkün değil.

#### 4.2 Head-to-Head Rakip Kıyaslaması (Programlar)

| Özellik | NeoWell | Boostcamp | Hevy | Freeletics | Leap Fitness |
|---|---|---|---|---|---|
| **Hazır Program Sayısı** | **7** | **14.000+** (Koç + Topluluk) | 25+ yerleşik + topluluk | AI dinamik Journey | 50+ (30 günlük meydan okuma) |
| **Çok Haftalık İlerleme Takibi** | Yok (düz şablona çevirir) | **Tam (Hafta/Gün/Deload)** | Yok (klasörleme var) | **Tam (6–12 hafta)** | **Tam (30 gün takvim)** |
| **Özel Şablon Limiti (Ücretsiz)** | **Sınırsız** | Sınırsız | **4 limit** | Yok | Kısıtlı |
| **Şablon Klasörleme / Paylaşım** | Yok | **Link paylaşımı + Topluluk** | **Klasör + Link paylaşımı** | Yok | Yok |

**Puan:** NeoWell **5.8 / 10** vs. Pazar Lideri Boostcamp **9.4 / 10**

#### 4.3 P0 / P1 / P2 Mühendislik Aksiyonları
- **P0 — Program Kütüphanesini 7'den 25+ Kanıta Dayalı Programa Çıkar:** `programs.js`'e 5×5 Başlangıç Güç, GZCLP, PHUL (4 gün), Arnold Split, 5 Günlük Upper/Lower/PPL, Evde 30 Günlük Başlangıç, Direnç Bandı Tüm Vücut, Kettlebell Güç, 50+ Yaş Fonksiyonel & Denge, Koşucular İçin Kuvvet (2 gün) ve 20 Dk Ekspres Salon programlarını ekle.
- **P1 — Çok Haftalık Aktif Program Takipçisi (`S.activeProgram`):** Bir program seçildiğinde "Hafta 2 / 8 · Sıradaki: Gün B (Üst Vücut)" kartı `gHome()` ekranının en üstünde çıksın; 4 veya 6. haftada otomatik deload opsiyonu sunsun.
- **P1 — Şablon Klasörleri & Offline QR / Deep-Link Paylaşımı:** Şablonu sıkıştırılmış Base64 URL (`neowell://tpl/...`) veya QR kod olarak paylaşma — sıfır sunucu maliyetiyle viral koç/arkadaş paylaşımı!
- **P2 — Ekipman & Hedef Bazlı Kural Tabanlı Program Sihirbazı:** Kullanıcıya 3 soru sor (Gün sayısı, Ekipman, Odak) → en uygun programı seçip eksik ekipmanlı egzersizleri `exAlternatives` ile otomatik değiştirsin (Fitbod benzeri ama tamamen deterministik ve ücretsiz).

---

### BÖLÜM 5: Rehberli Mod (Guided Mode — Sesli Koç, Tabata, HIIT, Aralıklı Yürüyüş & Denge)
**İncelenen Dosyalar:** `www/modules/gym/guidelib.js` (107 satır), `www/modules/gym/guideui.js` (165 satır), `www/modules/gym/balance.js` (15 satır).

#### 5.1 NeoWell Gerçek Uygulama Detayları (Koddan Doğrulanmış)
- **Zamanlama Motoru (`GuideLib`):**
  - End-timestamp tabanlı **drift-free (kaymasız)** durum makinesi: Arka plandan geç gelen tick birden fazla fazı kaymasız atlar.
  - `PREP = 5` sn hazırlık, tekrarlı hareketlerde kılavuz hızı `TEMPO = 3` sn/tekrar (`Bitti` dokunuşunu bekler).
  - **6 Hazır Akış (`GuideLib.FLOWS`):**
    1. `warmup5` — 5 dk ısınma (9 hareket, 30–40s, 5s geçiş, `warm: true`)
    2. `stretch10` — 10 dk tüm vücut esneme (16 hareket, 30s/8s, `warm: true`)
    3. `balance10` — 10 dk denge ve kuvvet (6 denge hareketi × 2 tur, 40s/10s — yaşlı/rehabilitasyon/genel sağlık için eşsiz!)
    4. `iwt30` — 30 dk Japon aralıklı yürüyüş (5 tur: 3 dk hızlı / 3 dk yavaş + **canlı adım sensörü kadans geri bildirimi** `cadence >= 18s`)
    5. `tabata4` — 4 dk Tabata ekipmansız (8 tur: 20s çalışma / 10s dinlenme)
    6. `hiit8` — 8 dk HIIT 40/20 ekipmansız (8 tur: 40s / 20s)
  - **Evrensel Dönüştürücü (`fromTpl`):** Kullanıcının **herhangi bir özel şablonu** veya **7 hazır programın herhangi bir günü** tek tıkla sesli ve animasyonlu Rehberli Moda dönüştürülebilir!
- **Sesli Koç & Native Entegrasyon:**
  - Android WebView'da `speechSynthesis` çalışmadığı için özel native `Speech` eklentisi (`SpeechPlugin.java`) kullanır; TR ve EN çift dilli, son 3 saniyede `"3, 2, 1, başla"` geri sayımı, 20 karakter altı metinleri sıraya alan kuyruk kuralı.
  - Titreşim paternleri (`[300]` başla, `[150,100,150]` dinlen, `[300,120,300]` bitiş), ekran kapalıyken yerel bildirim (`GD_NID = 9003`), `keepAwake`.
  - Seans sonunda ağırlıklı egzersizler için önceki seansın gerçek kilosu (`gdLastKg`) önceden doldurularak `S.workouts` geçmişine kaydedilir.

#### 5.2 Head-to-Head Rakip Kıyaslaması (Rehberli Mod)

| Özellik | NeoWell | Leap Fitness (Home Workout) | Nike Training Club (NTC) | Freeletics |
|---|---|---|---|---|
| **Hazır Akış / Ders Sayısı** | **6** (+şablonlardan sınırsız) | **100+** (bölge/seviye/30 gün) | **300+ stüdyo dersi** | AI sonsuz kombinasyon |
| **Görsel Sunum** | Animasyonlu SVG figür + tek satır ipucu | Akıcı 2D/3D animasyon + gerçek video | Full HD Master Trainer videosu | HD hareket loop videosu |
| **Sesli Koç & Ses Efektleri** | Native TTS (TR/EN) + titreşim | TTS + düdük/bip/alkış + müzik kısma | Profesyonel eğitmen sesi + müzik | Sesli komut + bip efektleri |
| **Özel Şablonu Rehberli Çalıştırma** | **Var (Büyük Fark!)** | Sadece Premium | Yok | Yok |
| **Aralıklı Yürüyüş + Canlı Kadans** | **Var (`iwt30` — benzersiz)** | Yok | Sadece NRC (ayrı app) | Yok |
| **Offline & Boyut** | **%100 Offline (<15 MB)** | Büyük ölçüde offline (~40 MB) | İnternet/yüksek indirme gerekir | İnternet gerekir |

**Puan:** NeoWell **7.6 / 10** vs. Pazar Lideri Leap Fitness / NTC **9.2 / 10**

#### 5.3 P0 / P1 / P2 Mühendislik Aksiyonları (Leap Fitness'ın 100M+ Kitlesini Yakalamak İçin)
- **P0 — Hazır Akışları 6'dan 20+'ya Çıkar & "30 Günlük Ev Meydan Okumaları" Ekle:** Leap Fitness'ın en büyük indirme motoru olan **"7 Dk Bilimsel Antrenman", "10 Dk Karın", "15 Dk Ekipmansız Yağ Yakım HIIT", "Masa Başı 5 Dk Boyun/Sırt Açma", "Uyku Öncesi 8 Dk Rahatlama Esnemesi", "Koşu Öncesi Dinamik Isınma"** ve **30 Günlük Takvimli Meydan Okuma** akışlarını `guidelib.js`'e ekle.
- **P0 — Web Audio / Native Bip & Müzik Kısma (Audio Ducking):** `SpeechPlugin.java` içinde `AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK` ekleyerek kullanıcı Spotify/YouTube Music dinlerken sesli koç konuştuğunda müziği durdurmak yerine yumuşakça kıssın; ayrıca son 3 saniye için net **3-2-1-BEEP** ses tonu ekle (TTS gecikmesinden bağımsız ritim).
- **P1 — Rehberli Ekranda Çift Kare WebP + SVG Geçişi:** `gdRender()` şu an yalnızca `exFig(e, true)` SVG çöp adamı gösteriyor; kullanıcıya tek tıkla gerçek `0.webp`/`1.webp` fotoğraf görünümüne geçme seçeneği ve dinlenme ekranında **sıradaki hareketin önizleme animasyonunu** göster (Leap Fitness'ın en sevilen UX detayı!).
- **P2 — Özel HIIT / Tabata / EMOM / AMRAP Zamanlayıcı Oluşturucu:** Kullanıcının kendi çalışma/dinlenme/tur sürelerini ve hareketlerini seçip kaydedebileceği hafif bir interval builder.

---

### BÖLÜM 6: Bağımsız Kardiyo Modülü
**İncelenen Dosyalar:** `www/modules/gym/cardiolib.js` (46 satır), `www/modules/gym/cardioui.js` (65 satır), `www/kernel/algo.js` (`exerciseKcal`).

#### 6.1 NeoWell Gerçek Uygulama Detayları (Koddan Doğrulanmış)
- **Kapsam:** 5 kardiyo türü (`KINDS`): Koşu (`run`, 8.3 MET, max 25 km/sa), Yürüyüş (`walk`, 3.5 MET, max 9 km/sa), Bisiklet (`bike`, 6.8 MET, max 60 km/sa), Yüzme (`swim`, 6.0 MET, max 6 km/sa), Eliptik (`elliptical`, 5.0 MET, max 20 km/sa).
- **Bilimsel Kalori & Hız Doğrulaması:**
  - Koşu ve yürüyüşte mesafe girilirse `WK`/`WM` (3.2–8 km/sa → 2.8–8.3 MET) ve `RK`/`RM` (8–16.1 km/sa → 8.3–14.5 MET) Compendium tablosundan lineer interpolasyonla net kalori `(MET - 1) * kg * hours` hesaplanır.
  - Fiziksel olarak imkânsız süre/mesafe girişlerini engeller (örn. yürüyüş > 9 km/sa veya yüzme > 6 km/sa).
  - Otomatik tempo biçimlendirme: Koşu/Yürüyüş `dk/km`, Yüzme `dk/100 m`, Bisiklet/Eliptik `km/sa`.
- **Çift Sayım Koruması (`Algo.exerciseKcal`):** Kullanıcının girdiği bitiş saati `[end - min, end]` aralığındaki otomatik algılanan yürüyüş/koşularla çakışıyorsa otomatik kaydı enerji toplamından düşer.
- **Kritik Eksikler:** Tamamen **manuel giriş** (canlı kronometre/GPS/pace yok), sadece 5 tür (kürek, ip atlama, merdiven, doğa yürüyüşü, futbol/basketbol yok), haftalık kardiyo trend grafiği veya aylık km hedefi yok, `walkui.js` (Adım ekranı) ile `cardioui.js` (Trend ekranı) arasında deneyim kopukluğu var.

#### 6.2 Head-to-Head Rakip Kıyaslaması (Kardiyo)

| Özellik | NeoWell | Strava | Samsung Health | Pacer |
|---|---|---|---|---|
| **Spor Türü Sayısı** | **5** (manuel) | **40+** | **100+** | 10+ |
| **Canlı GPS + Split (km başı tempo)** | Yok | **Altın standart** | **Var** | Var |
| **Kalp Atış Hızı Bölgeleri (HR Zones)** | Yok | Var (abonelik/saat) | **Var (ücretsiz)** | Yok |
| **Manuel Giriş & Çakışma Koruması** | **Çok iyi (Compendium MET)** | Var (basit) | Var | Temel |
| **Haftalık/Aylık Mesafe Trend Grafiği** | Sadece 7 gün metin özeti | **30 gün (ücretsiz) / Tam (Pro)** | **Tam ücretsiz** | Premium |

**Puan:** NeoWell **5.2 / 10** vs. Pazar Lideri Strava **9.5 / 10**

#### 6.3 P0 / P1 / P2 Mühendislik Aksiyonları
- **P0 — `walkui.js` ile `cardioui.js` Birleştirmesi + 12+ Kardiyo Türü:** Adım ekranındaki canlı `walkCard()` ile Trend'deki manuel `cardioCard()` tek bir tutarlı "Kardiyo & Açık Hava" deneyimine bağlanmalı; Kürek, İp Atlama, Doğa Yürüyüşü (Hiking), Merdiven, HIIT/Grup Sporları eklenmeli.
- **P1 — Kardiyo Trend Grafiği & Aylık Mesafe/Dakika Hedefleri:** `cardioCard()` içine 4/12 haftalık haftalık kardiyo dakikası & koşu/bisiklet km bar grafiği ve WHO'nun **haftalık 150 dk orta / 75 dk yüksek yoğunluk** kardiyo ilerleme çubuğu ekle.
- **P2 — İsteğe Bağlı Canlı Koşu/Bisiklet Modu (Split + Sesli Km Anonsu):** Kullanıcının açık onayıyla canlı koşu/bisiklet kaydı sırasında her 1 km'de native `Speech` ile *"3. kilometre, tempo 5 dakika 20 saniye"* sesli anonsu (rota yine sadece cihazda yerel tutulabilir).

---

### BÖLÜM 7: Adım Sayar (Steps), Manuel Yürüyüş & Saatlik Dağılım
**İncelenen Dosyalar:** `www/modules/motion/stepsui.js` (181 satır), `www/modules/motion/walkui.js` (78 satır), `android/.../StepStore.java` (222 satır), `android/.../StepMath.java` (130 satır).

#### 7.1 NeoWell Gerçek Uygulama Detayları (Koddan Doğrulanmış)
- **Donanım & Sensör Mühendisliği (`StepStore.java` + `StepMath.java` — Sınıfının En İyilerinden):**
  - `Sensor.TYPE_STEP_COUNTER` kullanır (düşük pil tüketimli donanım pedometresi).
  - Uygulama açıkken `maxReportLatency = 0` ile canlı dinleme (`live()`) + okuma sırasında donanım FIFO kuyruğunu boşaltmak için `sm.flush()` ve ana thread dışında `8 × 50 ms` bekleme + `4000 ms` timeout koruması.
  - **Edge-Case Zırhı (`StepMath.java`):**
    - `Settings.Global.BOOT_COUNT` + `SystemClock.elapsedRealtime()` ile telefon yeniden başlatıldığında sıfırlanan sayacı `carry` değişkenine eksiksiz aktarır; reboot yoksa geriye düşen bozuk/eski sensör paketini reddeder (`stable()`).
    - **Gece 23:58 Örnekleme Alarmı (`SAMPLE_MINUTES = 1438`):** Android Doze nedeniyle gece yarısı alarmı gecikse bile 06:00'ya kadar (`MAX_LATE_MINUTES = 360`) akşam adımlarını doğru güne yazar.
    - **Batıya Uçuş Koruması (`isBehind`):** Saat dilimi geri alındığında mevcut günün verisini ezmez.
    - **Bozuk Sensör Koruması (`MAX_DAY = 100.000`):** 24 saatlik ultra maratonları korurken bozuk sensör taşmasını sıfırlar.
- **Raporlama & Kalibrasyon (`stepsui.js`):**
  - 120 günlük tarihçe, `7 gün / 14 gün / 30 gün / Bu ay` interaktif SVG bar grafikleri, hedef çizgisi, hedef serisi (`streak` — bugün henüz hedefe ulaşmadıysa dünü kırmaz), 7 ve 30 günlük ortalamalar.
  - **Saatlik Dağılım (`hourlyView`):** 24 saatlik kova grafiği (son 8 gün `SharedPreferences` + JS senkronu).
  - **Adım Uzunluğu:** Kullanıcı 20 adımla ölçtüyse `stepLengthCm`, yoksa `heightCm * 0.415`. Enerji: `0.5 * kg * km`.
  - **Şeffaf Teşhis Kartı (`stepsDiag`):** Telefon vs Saat değeri, son veri saati, son artış saati ve kaynak önceliği.
- **Kritik Eksikler:**
  - Sürekli/opsiyonel **Bildirim Çubuğu Canlı Adım Sayacı** yok (Pacer ve Samsung Health kullanıcılarının en çok sevdiği alışkanlık tetikleyicisi).
  - **Hareketsizlik Hatırlatıcısı (Move Reminder):** Saatlik 0 adım kovaları zaten ölçülüyor ama *"Son 2 saattir hareketsizsin, 5 dk yürü"* gibi opsiyonel dürtü yok.
  - **Oyunlaştırma / Sanal Rotalar / Arkadaş Meydan Okumaları:** Pacer'ı $49.99/yıl sattıran ve Samsung Health Together'ı tutan sosyal/sanal hedef katmanı yok.

#### 7.2 Head-to-Head Rakip Kıyaslaması (Adım Sayar)

| Özellik | NeoWell | Pacer | Samsung Health | Strava |
|---|---|---|---|---|
| **24/7 Telefon Adım Sayar** | **Mükemmel (Reboot/Doze zırhlı)** | Çok iyi | Çok iyi | **Yok** |
| **Saatlik Adım Kırılımı** | **Ücretsiz (Son 8 gün)** | **Premium ($49.99/yıl)** | Ücretsiz | Yok |
| **Telefon + Saat Çift Sayım Koruması** | **Var (`max` veya Saat önceliği)** | Health Connect | **Mükemmel** | Yok |
| **Adım Uzunluğu Kalibrasyonu** | **20-adım ölçüm + Doppler GPS** | Manuel | Boy tahmini | Yok |
| **Reklamsız / Ücretsiz** | **%100 Ücretsiz & Reklamsız** | Reklamlı + Premium | %100 Ücretsiz | Freemium |
| **Sanal Rotalar / Sosyal Ligler** | **Yok** | **Çok güçlü (Premium)** | **Together (Ücretsiz)** | Segment/Kulüp |

**Puan:** NeoWell **8.1 / 10** vs. Pazar Lideri Pacer / Samsung Health **9.0 / 10**

#### 7.3 P0 / P1 / P2 Mühendislik Aksiyonları (Pacer'ı Geçmek İçin)
- **P0 — Opsiyonel Canlı Bildirim Çubuğu Adım Göstergesi & Ana Ekran Widget Güçlendirmesi:** Ayarlardan açılabilen, pil dostu düşük öncelikli (silent) bildirimde günlük adım + hedef ilerleme çubuğu (Pacer'ın en yüksek tutundurma özelliği).
- **P1 — Offline "Kişisel Sanal Rotalar" (Solo Milestones):** Sunucu gerektirmeden toplam yürüyüş mesafesini ikonik rotalara eşle (*"Likya Yolu — 540 km'nin %18'i"*, *"Boğaz'dan Kapadokya'ya"*, *"Everest Ana Kampı"*). Pacer'ın $49.99/yıl sattığı Virtual Adventure deneyiminin reklamsız, gizlilik-dostu karşılığı!
- **P1 — Akıllı Hareketsizlik Dürtmeleri (Opsiyonel):** `StepStore` saatlik kovaları üzerinden kullanıcının seçtiği mesai saatlerinde (örn. 09:00–18:00) 2 saat üst üste <100 adım atıldığında nazik yerel bildirim.
- **P2 — Saatlik Geçmişi 8 Günden 30 Güne Çıkar & Haftanın Günü Analizi Ekle:** "En aktif günün: Cumartesi (9.420 ort.), En sakin günün: Çarşamba (5.110 ort.)" öngörüsü.

---

### BÖLÜM 8: Otomatik Hareket Algılama (Auto-Motion) & Gizlilik-Öncelikli Doppler GPS
**İncelenen Dosyalar:** `www/modules/motion/motionui.js` (116 satır), `android/.../MotionGpsService.java` (168 satır), `android/.../MotionMath.java` (211 satır).

#### 8.1 NeoWell Gerçek Uygulama Detayları (Koddan Doğrulanmış)
- **Gizlilik-Öncelikli Mühendislik Harikası (`MotionGpsService.java` + `MotionMath.java`):**
  - Kullanıcı elle yürüyüş başlattığında, yalnızca **45 saniyelik** (`WINDOW_MS = 45000`, en çok 10 dk `HARD_MS = 600000`) bir ön plan GPS penceresi açar.
  - **Tek bir enlem/boylam noktası bile diske yazılmaz!** Yalnızca Doppler hız ölçümleri (`MIN_FIXES = 20`, `acc <= 15 m`, `speedAcc <= 0.8 m/s`, `stdev <= 0.6 m/s`) ile eşzamanlı adım kadansı eşleştirilir.
  - **Kişisel Adım Uzunluğu Öğrenme Modeli (`MotionMath.Model`):**
    - Başlangıç tahmini: Yürüyüş `h * (0.30 + 0.0010 * cad)`, Koşu `h * (0.40 + 0.0017 * cad)`.
    - GPS örnekleri kişisel ölçek katsayısına `f[WALK]`, `f[RUN]` (`[0.7, 1.3]` aralığında) harmanlanır (`w = n < 10 ? 1/(n+2) : 0.12`). Bu sayede GPS kapalıyken bile sonraki tüm otomatik ve manuel yürüyüşlerin mesafesi kişiye özel doğrulukla ölçülür!
  - **Araç & Gürültü Eleme (`MotionMath`):**
    - `speed > 7 m/s || (speed > 4.2 && cad < 100)` → araç olarak elenir.
    - Minimum yürüyüş eşiği: `>= 3 dakika` ve `>= 150 adım`, kadans `50–220 adım/dk`.
    - **Kesit Bazlı Analiz (`MotionMath.path()`):** Bir yürüyüş boyunca hız/kadans değişimlerini checkpoint kesitleriyle ayrı ayrı hesaplar; duraklama kesitlerine 0 kalori yazar; gece yarısı geçen yürüyüşleri `split()` ile bozmadan böler.
- **Kritik Eksikler:**
  - `motionCard()` yalnızca **Bugün ve Dün** (son 2 gün) kayıtlarını gösteriyor; geçmiş otomatik yürüyüşlere ulaşılacak bir "Tüm hareketler" ekranı yok.
  - Otomatik algılama yalnızca Yürüyüş/Koşu destekliyor; Samsung Health'teki gibi **Otomatik Bisiklet** algılaması yok.
  - Açık havada koşan ve rotasını haritada görmek / GPX dışa aktarmak isteyen kullanıcılar için opsiyonel rota kaydı bulunmuyor.

#### 8.2 Head-to-Head Rakip Kıyaslaması (Auto-Motion)

| Özellik | NeoWell | Samsung Health | Strava | Pacer |
|---|---|---|---|---|
| **Otomatik Yürüyüş/Koşu Algılama** | **Var (3+ dk, kesit bazlı)** | **Var (10+ dk varsayılan, çok kararlı)** | **Yok** (manuel başlat) | Kısıtlı |
| **GPS Olmadan Kişisel Adım Modeli** | **Doppler GPS öğrenmeli (Benzersiz!)** | Sabit boy formülü | Yok | Sabit boy formülü |
| **Gizlilik (Sıfır Konum Depolama)** | **%100 (Koordinat saklamaz)** | Bulut + Konum kaydı | Herkese açık harita/segment | Bulut + Konum |
| **Otomatik Bisiklet Algılama** | Yok | **Var** | Yok | Yok |
| **İsteğe Bağlı Harita / GPX Rota** | Yok | **Var** | **Sektör lideri** | Var |

**Puan:** NeoWell **7.8 / 10** vs. Pazar Lideri Samsung Health **8.8 / 10**

#### 8.3 P0 / P1 / P2 Mühendislik Aksiyonları
- **P0 — Otomatik Hareket Geçmişi Sayfası & Tek Tıkla Kardiyoya Terfi:** `motionCard()` altına "Tüm hareketler (son 30 gün)" listesi ve algılanan bir yürüyüş/koşuya not ekleyip onaylama/düzenleme imkânı ekle.
- **P1 — Kalibrasyon Güven Göstergesi:** Kullanıcıya Doppler GPS'in adım uzunluğunu ne kadar öğrendiğini göster (*"Adım modelin 4 yürüyüşle kalibre edildi — %104 kişisel ölçek"*). Bu mühendislik harikasını görünür kılmak güveni ve ürün algısını ciddi biçimde yükseltir.
- **P2 — Opsiyonel "Yerel Rota Kaydı" (Opt-in GPX):** Varsayılan kapalı, gizlilik politikasını koruyarak yalnızca kullanıcının açıkça seçtiği koşu/bisikletlerde sadece cihazda saklanan ve GPX olarak dışa aktarılabilen hafif rota kaydı.

---

### BÖLÜM 9: Health Connect & Giyilebilir Ekosistem (Wear OS)
**İncelenen Dosyalar:** `www/modules/pulse/hcui.js` (85 satır), `android/.../HealthPlugin.java` (255 satır).

#### 9.1 NeoWell Gerçek Uygulama Detayları (Koddan Doğrulanmış)
- **Mimari:** Android 14+ (API 34+) yerleşik `android.health.connect.HealthConnectManager` kullanır — **sıfır harici Jetpack/Google Play Services bağımlılığı**! Android 12–13'te sınıf yükleme çökmesini önlemek için tüm Health Connect tipleri `private static final class Hc` içine izole edilmiş (temiz mühendislik).
- **Desteklenen İzinler (Sadece 3 Salt-Okunur):**
  1. `READ_STEPS` (günlük toplam, `StepsRecord.STEPS_COUNT_TOTAL`)
  2. `READ_SLEEP` (önceki gün 18:00 – bugün 18:00 arası toplam uyku dakikası, `SleepSessionRecord.SLEEP_DURATION_TOTAL`)
  3. `READ_HEART_RATE` (günlük ortalama ve minimum nabız, `HeartRateRecord.BPM_AVG`, `BPM_MIN`)
- **Senkronizasyon Mantığı (`hcui.js`):**
  - Son 8 gün (`HC_DAYS = 8`, native max 40 gün), 60 sn throttle (`HC_EVERY = 60000`), paralel aggregate çağrıları (`Join` bariyeri).
  - Telefon vs Saat adım çakışmasında çift sayım yapmaz: varsayılan `Math.max(ph, hc)`, saat önceliği seçiliyse `hc > 0 ? hc : ph`.
  - Kullanıcının elle girdiği uyku kaydını ezmez; sildiği geçmiş günleri (`hcFrom`) geri yazmaz.
- **Kritik Eksikler (En Büyük Puan Kaybı — 4.6/10):**
  1. **Sıfır Yazma (`WRITE_*` Yok):** NeoWell'de yapılan 1 saatlik salon antrenmanı veya 5 km koşu **Health Connect'e yazılmıyor!** Dolayısıyla Samsung Health, Google Fit veya Strava, NeoWell'de yapılan antrenmanları göremiyor.
  2. **Eksik Okuma Tipleri:** `READ_EXERCISE` (saatten başlatılan koşu/bisiklet/yüzme), `READ_ACTIVE_CALORIES_BURNED`, `READ_WEIGHT` (akıllı baskül verisi!) ve `READ_RESTING_HEART_RATE` / `READ_HEART_RATE_VARIABILITY` okunmuyor.
  3. **Android 13 ve Altı Kapsam Dışı:** API 34 şartı nedeniyle Android 12–13 cihazlardaki Health Connect APK'sı desteklenmiyor.
  4. **Wear OS Uygulaması Yok:** Hevy ve Fitbod'un en güçlü dönüşüm/tutundurma kolu olan bilekten set işaretleme ve dinlenme titreşimi yok.

#### 9.2 Head-to-Head Rakip Kıyaslaması (Health Connect & Giyilebilirler)

| Özellik | NeoWell | Samsung Health | Hevy | Strava | Pacer |
|---|---|---|---|---|---|
| **Health Connect Okuma** | 3 tip (Adım, Uyku, Nabız) | **Tam (15+ tip)** | Kısıtlı | Antrenman | Adım, Antrenman |
| **Health Connect Yazma** | **Yok (Salt-okunur)** | **Tam** | **Var (`ExerciseSession`)** | **Var (`ExerciseSession`)** | **Var** |
| **Akıllı Baskül (`READ_WEIGHT`)** | **Yok** | **Var** | Yok | Yok | Var |
| **Saat Antrenmanı İçe Aktarma (`READ_EXERCISE`)** | **Yok** | **Doğal** | Yok | **Var** | Var |
| **Wear OS Eşlikçi Uygulaması** | **Yok** | **Derin entegrasyon** | **Sektör lideri (Gym)** | **Sektör lideri (Run)** | Var |

**Puan:** NeoWell **4.6 / 10** vs. Pazar Lideri Samsung Health / Hevy **9.4 / 10**

#### 9.3 P0 / P1 / P2 Mühendislik Aksiyonları
- **P0 — Health Connect Çift Yönlü Yazma (`WRITE_EXERCISE` & `WRITE_TOTAL_CALORIES_BURNED`):** `HealthPlugin.java`'ya `ExerciseSessionRecord` yazma metodu ekle (opsiyonel toggle ile, varsayılan kullanıcı onaylı). Böylece NeoWell'de bitirilen her salon antrenmanı, rehberli akış ve kardiyo anında Samsung Health / Google Fit / Strava ekosistemine akar!
- **P0 — Akıllı Baskül & Saat Antrenmanı Okuma (`READ_WEIGHT`, `READ_EXERCISE`):** `HealthPlugin.java`'ya `WeightRecord` ve `ExerciseSessionRecord` okuma ekle. Akıllı baskülü (Xiaomi, Withings, Samsung, Renpho → Health Connect) olan kullanıcıların kilosu otomatik NeoWell'e aksın; Galaxy Watch/Garmin'de kaydedilen koşu/yüzmeler otomatik Kardiyo geçmişine düşsün.
- **P1 — Uyku Evreleri & Dinlenme Nabzı (`RestingHeartRateRecord` + `SleepSessionRecord.Stage`):** Mevcut "yatakta geçen süre" yerine gerçek uyku evreleri (Derin/REM/Hafif/Uyanık) ve dinlenme nabzı (RHR) verisini çekerek antrenman toparlanma önerisiyle bağla.
- **P2 — Wear OS Hafif Eşlikçi (Tile + Aktif Set Ekranı):** İlk fazda sadece aktif antrenman sırasında bilekte "Egzersiz Adı · 80 kg × 8 · [✓] · Dinlenme 01:30" gösteren ultra hafif Wear OS uygulaması.

---

## 3. Birleşik P0 / P1 / P2 Mühendislik Yol Haritası (Hevy, Leap Fitness, Pacer ve Strava'yı Geçme Planı)

Aşağıdaki yol haritası, NeoWell’in **%100 ücretsiz, offline-first, reklamsız ve gizlilik-odaklı** kimliğini bozmadan, 4 ana kategorideki pazar liderlerini geride bırakacak en yüksek kaldıraçlı mühendislik adımlarını sıralar:

| Öncelik | Hedef Rakip | Mühendislik Aksiyonu | Etkilenen Dosyalar | Beklenen Etki |
|---|---|---|---|---|
| **P0** | Hevy & Strava | **Viral Paylaşım Kartı Motoru (Canvas PNG + Şeffaf Overlay):** Antrenman özeti, 1TM rekoru, eğlenceli ağırlık eşdeğeri ve mini kas haritası ile IG Story / WhatsApp paylaşımı | Yeni `sharecard.js`, `gym.js`, `musclemap.js` | Organik büyüme ve kulaktan kulağa yayılım (0 → 9/10) |
| **P0** | Hevy & Fitbod | **Kesirli Kas Hacmi (1.0 / 0.5) + Modern Anatomik SVG Kas Haritası:** `exlib.js`'e ikincil kas (`sr`) dizisi ekle; `musclemap.js` SVG path'lerini anatomik seviyeye yükselt | `exlib.js`, `musclemap.js`, `gym.js` | Görsel kalite ve antrenman bilimi doğruluğunda sıçrama |
| **P0** | Samsung Health & Hevy | **Health Connect Çift Yönlü Senkron (`WRITE_EXERCISE`, `READ_WEIGHT`, `READ_EXERCISE`):** NeoWell antrenmanlarını HC'ye yaz; akıllı baskül ve saat koşularını HC'den oku | `HealthPlugin.java`, `hcui.js`, `cardioui.js` | Ekosistem kilidini kırar (4.6 → 8.5/10) |
| **P0** | Hevy & Strong | **Antrenman İçi Arama Bug Fix + 8'li Ekipman Filtresi:** `gPickHtml`'i `EX_GLOBAL.matches` ile güncelle; 3 kaba ekipman grubunu 8 gerçek ekipman filtresine böl | `gym.js` (L429), `exlib.js`, `exui.js` | Günlük kullanımda hız ve çok dilli ergonomi |
| **P0** | Leap Fitness | **Rehberli Mod İçerik & Ses Patlaması:** Hazır akışları 6 → 20+ (7 Dk, 10 Dk Karın, Masa Başı Esneme, 30 Günlük Ev Meydan Okumaları) + `SpeechPlugin.java` Audio Ducking + 3-2-1 bip tonu | `guidelib.js`, `guideui.js`, `SpeechPlugin.java` | 100M+ ev antrenmanı pazarından doğrudan pay alma |
| **P0** | Boostcamp | **Program Kütüphanesini 7 → 25+ Çıkar:** 5×5, GZCLP, PHUL, Arnold, Direnç Bandı, Kettlebell, 50+ Fonksiyonel, Koşucu Kuvveti | `programs.js` | Yeni başlayan ve orta-ileri sporcu tutundurması |
| **P0** | Pacer | **Opsiyonel Canlı Adım Bildirim Çubuğu:** Düşük öncelikli bildirimde anlık adım + hedef çubuğu | `StepStore.java`, `stepsui.js` | Günlük açılma sıklığı (DAU) artışı |
| **P1** | Hevy & Strong | **Sabitlenebilir Egzersiz Notu (`pinNote`) + Genişletilmiş CSV Import/Export:** `S.exCfg[id].pinNote` ile her seansta görünen makine ayarı notu + Hevy/Strong uyumlu CSV dışa aktarım | `gym.js`, `importlib.js` | `r/Hevy` / `r/strongapp` göçmenlerini kalıcı kazanma |
| **P1** | Fitbod | **Kas Toparlanma Yüzdesi (%0–100 Recovery) Sekmesi:** Son seans + set/RPE yoğunluğuna dayalı deterministik 48–72 saatlik kas hazır oluş göstergesi | `musclemap.js`, `gym.js` | Fitbod'un $95/yıl özelliğini ücretsiz sunma |
| **P1** | Boostcamp | **Çok Haftalık Program Takipçisi + QR/Link Şablon Paylaşımı:** Aktif program hafta/gün ilerlemesi + sunucusuz Base64/QR şablon paylaşımı | `programs.js`, `gym.js` | Program tamamlama oranı ve koç/arkadaş paylaşımı |
| **P1** | Pacer | **Offline Kişisel Sanal Rotalar (Solo Milestones) + Hareketsizlik Dürtüsü:** Toplam yürüyüş km'sini ikonik rotalara eşleme + saatlik 0-adım dürtüsü | `stepsui.js`, `StepStore.java` | Reklamsız oyunlaştırma ve günlük alışkanlık |
| **P1** | Strava | **Kardiyo Birleştirme + 12+ Tür + WHO 150 dk Trend Grafiği + Hareket Geçmişi (30 gün):** `walkui.js` ve `cardioui.js` entegrasyonu, haftalık kardiyo grafiği | `cardiolib.js`, `cardioui.js`, `motionui.js`, `walkui.js` | Kardiyo ve yürüyüş verisinin bütünleşmesi |
| **P2** | Hevy & Fitbod | **Wear OS Eşlikçi Uygulaması (Hafif Set/Timer Tile):** Bilekten ağırlık/tekrar onayı ve dinlenme sayacı titreşimi | Yeni `wear/` Android modülü | Android saat kullanıcılarında kesin üstünlük |
| **P2** | Strava | **Opt-in Yerel Koşu/Bisiklet GPX & Km Başı Sesli Tempo Anonsu:** Gizlilik-dostu (sadece cihazda) isteğe bağlı rota ve her 1 km'de TTS tempo bildirimi | `MotionGpsService.java`, `walkui.js`, `SpeechPlugin.java` | Koşucu ve bisikletçi segmentine açılım |
| **P2** | JEFIT & Hevy | **550+ Egzersiz + Çift-Kare WebP Döngü Animasyonu / İsteğe Bağlı HD Paket:** Modern salon makineleri + akıcı hareket önizlemesi | `exlib.js`, `exui.js`, `guideui.js` | Kütüphane derinliğinde Hevy & Strong'u aşma |

---

### Sonuç Değerlendirmesi

NeoWell, **algoritmik dürüstlük ve çekirdek mühendislik açısından halihazırda piyasadaki en sağlam ücretsiz fitness/hareket çekirdeklerinden birine sahiptir** (DP plaka hesabı, RPE+deload+sakatlık frenli çift progresyon, Hevy/Strong CSV göçü, Doppler GPS adım uzunluğu öğrenimi, reboot/Doze zırhlı pedometre). Ancak 2025–2026 pazarında kazanan ürünler yalnızca en doğru algoritmayı değil, **en paylaşılabilir görseli (Hevy/Strava)**, **en düşük sürtünmeli ekosistemi (Health Connect çift yönlü + Wear OS)** ve **en zengin hazır içeriği (Boostcamp/Leap Fitness)** sunanlardır. Yukarıdaki **7 adet P0 aksiyonunun** tamamlanmasıyla NeoWell’in bu modül grubundaki genel skoru **6.8/10’dan 8.9/10’a** sıçrayacak ve sıfır abonelik duvarı avantajıyla dört büyük kategoride doğrudan pazar liderlerini zorlayan bir konuma gelecektir.
