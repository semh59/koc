# 07 — Cihaz İçi Kamera Poz Kestirimi ve Egzersiz Form Kontrolü Derin Araştırma Dosyası (2025–2026)

**Hedef:** NeoWell'in mevcut Android cihaz içi form kontrolü motorunu (`PosePlugin.java` + `formcheck.js` + `formcheckui.js`), **%100 çevrimdışı/cihaz içi (sıfır bulut, sıfır video kaydı)**, **Android 15+ 16 KB sayfa uyumlu** ve **non-SaMD (genel sağlık/fitness)** sınırları içinde kalarak **Kemtai, Zing Coach, Onyx, Tempo ve Freeletics** seviyesinin üzerine taşımak.

---

## 1. Yönetici Özeti ve Rekabetçi Konumlandırma (2025–2026)

2025–2026 mobil fitness pazarında kamera tabanlı AI form koçluğu, "sadece tekrar sayan oyuncak" aşamasından çıkıp **gerçek zamanlı biyomekanik geri bildirim + sesli koçluk + otomatik kadraj kalibrasyonu** standardına ulaşmıştır. Ancak önde gelen rakiplerin her birinde önemli sürtünme noktaları vardır:

| Platform | Algılama Mimarisi | Donanım / Bulut Gereksinimi | Güçlü Yönü | Zayıf Yönü / NeoWell Fırsatı |
| :--- | :--- | :--- | :--- | :--- |
| **Tempo** | 3D ToF / derinlik sensörü + kamera (Tempo Vision) | Özel donanım veya abonelik + 1.8–2.4 m boş alan | Akıllı aralıklı koçluk (alert fatigue önleme), yüksek derinlik doğruluğu | Pahalı donanım/abonelik, spor salonunda taşınabilir değil |
| **Kemtai** | Monoküler 2D/3D web/mobil poz kestirimi (44+ nokta) | Standart telefon/laptop kamerası, SaaS/B2B odaklı | Klinik/rehab seviyesinde form skorlama ve görsel kılavuz | Yüksek B2B/abonelik maliyeti, ağırlıklı bulut/hesap bağımlılığı |
| **Zing Coach** | Mobil kamera poz takibi + kişiselleştirilmiş plan | Standart telefon, yüksek yıllık abonelik | Güçlü onboarding, tekrar + tempo takibi | Agresif paywall, offline gizlilik garantisi zayıf |
| **Onyx** | Cihaz içi 3D poz takibi + sesli koçluk | Ağırlıklı iOS odaklı, abonelik | Hızlı tekrar sayımı ve akıcı sesli geri bildirim | Android tarafında zayıf erişim, Türkçe dil/ses desteği yok |
| **Freeletics** | Ağırlıklı kural/zaman tabanlı koçluk (sınırlı kamera) | Standart telefon, abonelik | Güçlü egzersiz akışı ve topluluk | Gerçek zamanlı biyomekanik eklem form kontrolü derinliği düşük |
| **NeoWell (Hedef)** | **MediaPipe `PoseLandmarker` 3D `worldLandmarks` + 1€ Filter + Biyomekanik FSM** | **%100 Cihaz İçi Android, Sıfır Bulut, Sıfır Video Kaydı, 16 KB Uyumlu** | **Gizlilik liderliği, müzik kesmeyen Türkçe TTS koçluk, 10 temel harekette kanıta dayalı hata tespiti** | **Mevcut v1'de `IMAGE` modu, 2D ham açı, 12 nokta ve sessiz UI var → P0 yükseltmeleriyle kapatılacak** |

**Temel Sonuç:** NeoWell'in mevcut altyapısı (`PosePlugin.java` + `formcheck.js` + `formcheckui.js`) mimari olarak doğru temele (%100 yerel, sıfır depolama, 16 KB uyumlu `tasks-vision:0.10.26`) sahiptir. Ancak **5 kritik P0 yükseltmesi** (`RunningMode.VIDEO` + `worldLandmarks()` 3D + 19 landmark, One-Euro Filter + minimum tekrar süresi/histerezis, otomatik kadraj/açı kalibrasyonu, Spotify'ı kesmeyen Android TTS audio-ducking sesli koçluk ve eklem bazlı renk kodlu iskelet + 10 egzersiz biyomekanik genişletmesi) ile Android'de gizlilik odaklı en iyi form kontrol deneyimine ulaşabilir.

---

## 2. Mobil Cihazda 3D vs 2D Poz Kestirimi (MediaPipe `PoseLandmarker`)

### 2.1. `worldLandmarks()` (3D Metrik) vs `landmarks()` (2D Normalize)
MediaPipe `PoseLandmarker` (BlazePose GHUM 3D iki aşamalı boru hattı: kişi dedektörü + 33 noktalı eklem kestiricisi) her karede iki ayrı koordinat kümesi üretir:

1. **`result.landmarks()` (2D Normalize Görüntü Koordinatları):** `x, y ∈ [0.0, 1.0]` görüntü çerçevesine göre normalize edilmiştir; `z` kalça merkezli göreceli derinliktir.
   - **Ne zaman kullanılmalı?** Canvas üzerine iskelet çizimi (`drawSkeleton`), kadraj doluluk oranı (bounding-box yüksekliği) ve ekran kenarı kesilme (edge clipping) kontrolü.
   - **Neden tek başına yetersiz?** Perspektif bozulması ve kamera açısına (ör. 45° çapraz duruş) aşırı duyarlıdır. Kullanıcı kameraya tam 90° yan durmadığında 2D diz ve kalça açıları 10°–25° arası sistematik hata üretir.
2. **`result.worldLandmarks()` (3D Metrik Dünya Koordinatları):** Gerçek dünya biriminde (**metre**) 3D `(x, y, z)` koordinatları verir; orijin `(0, 0, 0)` her zaman iki kalça ekleminin tam orta noktasıdır.
   - **Ne zaman kullanılmalı?** Eklem açıları (`angle3D(a, b, c)` vektör iç çarpımı), gövde eğimi, kamera açısı kestirimi ve mesafeden bağımsız biyomekanik eşikler.
   - **2024–2026 Doğrulama Bulguları:** Kinovea ve optik hareket yakalama (MoCap) sistemleriyle yapılan 2024–2026 biyomekanik doğrulama çalışmalarında MediaPipe `worldLandmarks` özellikle **sagittal düzlem hareketlerinde** (squat, lunge, push-up, hinge) yüksek göreli güvenilirlik (**ICC > 0.89–0.95**) ve squat derinliği/form sınıflandırmasında **~%89–90 doğruluk** göstermiştir.
   - **Bilinen Sınırlar (Mühendislik Tedbiri):** Monoküler 3D kestirimde Z-ekseni (derinlik) gürültüsü, öz-oklüzyon (kolların gövdeyi örtmesi) ve frontal/transvers düzlemdeki mikro rotasyonlarda (ör. hafif diz valgusu) hata payı artar. Bu nedenle **hibrit yaklaşım** şarttır:
     - Sagittal açılar (diz, kalça, dirsek, omuz fleksiyon/abdüksiyon) → **3D `worldLandmarks`**.
     - Frontal düzlem diz valgusu (FPPA) ve kenar/mesafe kalibrasyonu → **2D `landmarks` (ön/45° açı doğrulamasıyla)**.

### 2.2. Çalışma Modları: `IMAGE` vs `VIDEO` vs `LIVE_STREAM`
NeoWell'in mevcut `PosePlugin.java` dosyası (satır 109) **`RunningMode.IMAGE`** kullanmaktadır. Bu, gerçek zamanlı form kontrolü için en büyük performans ve kararlılık darboğazıdır:

| Mod | Kişi Dedektörü | Temporal Takip & Dahili Yumuşatma | Kullanım Senaryosu | NeoWell İçin Uygunluk |
| :--- | :--- | :--- | :--- | :--- |
| **`RunningMode.IMAGE`** *(Mevcut)* | **Her karede** sıfırdan çalışır (yavaş, yüksek pil/ısı) | **Yok** (her kare bağımsız → yüksek titreşim) | Tekil fotoğraf analizi | **Uygun değil — acil değiştirilmeli** |
| **`RunningMode.VIDEO`** | Yalnızca ilk karede veya takip kaybında çalışır; ara karelerde önceki ROI kullanılır | **Var** (`minTrackingConfidence` aktif, çok daha stabil) | Senkron/sıralı video kareleri (`detectForVideo(mpImage, timestampMs)`) | **P0 Geçiş için ideal:** Mevcut Capacitor köprüsüyle minimum kod değişikliğiyle hemen temporal takip + hız kazanımı |
| **`RunningMode.LIVE_STREAM`** | Yalnızca takip kaybında çalışır | **Var** + **Otomatik kare düşürme (frame drop)** ile kuyruk birikmesini engeller | Native CameraX `ImageAnalysis` boru hattı (`detectAsync`) | **P1/P2 Hedef Mimarisi:** Base64 JPEG köprüsünü tamamen kaldırıp 30 FPS akıcı analiz sağlar |

### 2.3. Model Seçimi: `Lite` vs `Full` (Orta Segment Android Gecikme Kıyaslaması)
Qualcomm Snapdragon orta-üst segment (Snapdragon 6/7/8 serisi) Android cihazlarda iki aşamalı MediaPipe boru hattı tipik gecikmeleri:

| Model Varyantı | Dosya Boyutu | CPU (XNNPACK Çoklu Çekirdek) | GPU (OpenGL/OpenCL) | NPU/DSP (QNN/Hexagon) | Öneri |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`pose_landmarker_lite.task`** *(Mevcut)* | ~5.8 MB | **15–30 ms** (~33–66 FPS) | **10–20 ms** (~50–100 FPS) | 2–8 ms | **Varsayılan model olarak kalmalı** (düşük/orta segment cihazlarda ısınmasız 20–30 FPS, ilk indirme hızlı) |
| **`pose_landmarker_full.task`** | ~9.4 MB | **30–60 ms** (~16–33 FPS) | **20–35 ms** (~28–50 FPS) | 5–12 ms | **İsteğe bağlı "Yüksek Hassasiyet" ayarı (P2):** Bilek, ayak bileği ve oklüzyon durumlarında daha düşük titreşim; GPU delegate ile orta-üst cihazlarda akıcı |

> **GPU Delegate Notu:** `BaseOptions.Delegate.GPU` özellikle `Full` modelde belirgin hızlanma sağlar; ancak bazı düşük segment Android GPU sürücülerinde başlatma hatası verebilir. Bu nedenle `PosePlugin.java` içinde **try GPU → catch fallback CPU (XNNPACK)** kalıbı kullanılmalıdır.

### 2.4. Android 15+ 16 KB Bellek Sayfa Boyutu (ELF Alignment) Uyumluluğu
- **Google Play Zorunluluğu:** 1 Kasım 2025 itibarıyla Android 15+ (API 35+) hedefleyen yeni uygulamalar ve güncellemeler için native `.so` kütüphanelerinin (`libmediapipe_tasks_vision_jni.so` dahil) `0x4000` (16 KB) `LOAD` segment hizalamasına sahip olması zorunludur; 1 Şubat 2027 itibarıyla kapsam genişletilmektedir.
- **NeoWell'in Mevcut Durumu:** `scripts/patch-android.js` (satır 163) halihazırda **`com.google.mediapipe:tasks-vision:0.10.26`** sürümünü kullanmaktadır. `0.10.26`, Google Maven'da 16 KB ELF hizalamasının (NDK r28+) eklendiği kilometre taşı sürümdür.
- **Önerilen Güncelleme:** `0.10.29` veya `0.10.32` sürümüne yükselterek 16 KB uyumluluğunu korurken JNI dışa aktarım kararlılığı, API3 hesaplayıcı optimizasyonları ve bellek içi görüntü iyileştirmeleri kazanılabilir. Her release öncesi `readelf -l libmediapipe_tasks_vision_jni.so | grep LOAD` ile `0x4000` hizalaması CI'da doğrulanmalıdır.

### 2.5. Landmark Setinin Genişletilmesi (12 → 19 Nokta)
Mevcut `PosePlugin.java` yalnızca 12 noktayı (`11–16, 23–28`) JS katmanına iletmektedir. Biyomekanik hataların kritik bir kısmı şu eksik 7 nokta olmadan ölçülemez:
- **`0` (Burun / `nose`), `7` (Sol Kulak / `lear`), `8` (Sağ Kulak / `rear`):** Şınav/plankta **baş sarkması**, lateral raise ve pull-up'ta **omuz silkme (kulak-omuz mesafesi)**, pull-up'ta **çene/burun bar hizası**.
- **`29` (Sol Topuk / `lheel`), `30` (Sağ Topuk / `rheel`), `31` (Sol Ayak Ucu / `lfoot`), `32` (Sağ Ayak Ucu / `rfoot`):** Squatta **topuk kalkması (heel lift)** ve ayak hizalama/denge kontrolü.

---

## 3. Sinyal Yumuşatma (Smoothing) ve Titreme Önleme (Anti-Jitter)

### 3.1. Neden One-Euro Filter (`1€ Filter`)?
Ham MediaPipe eklem koordinatları sabit dururken bile yüksek frekanslı mikro-titremeler (jitter) içerir.
- **Basit Hareketli Ortalama / Sabit EMA:** Titreşimi kesmek için düşük `alpha` seçildiğinde hızlı şınav, squat veya curl hareketlerinde ciddi faz gecikmesi (lag) yaratır ve dip açı kaçırılır.
- **Kalman Filtresi:** 33×3 boyutlu iskelet için yüksek ayar karmaşıklığı ve sabit hız/ivme varsayımı nedeniyle ani yön değişimlerinde (squat dibinde durup kalkma) overshoot üretebilir.
- **One-Euro Filter (`1€ Filter`):** Hız-adaptif birinci dereceden alçak geçiren filtredir:
  $$f_c = f_{c_{\min}} + \beta \cdot |\dot{\hat{x}}|$$
  - Kullanıcı sabitken veya yavaş inerken ($|\dot{\hat{x}}| \approx 0$): Kesim frekansı $f_{c_{\min}}$ düzeyinde kalır → **titreşimi neredeyse tamamen yok eder**.
  - Kullanıcı hızlı hareket ederken ($|\dot{\hat{x}}|$ yüksek): Kesim frekansı yükselir → **gecikmeyi (lag) sıfıra yaklaştırır**.
- **Fitness Poz Kestirimi İçin Önerilen Başlangıç Parametreleri (JS'de ~35 satır saf matematik):**
  - `min_cutoff = 1.0 Hz` (eklem koordinatları için `0.8–1.2 Hz`)
  - `beta = 0.007` (normalize 2D için `0.005–0.01`, metrik 3D `worldLandmarks` için `0.05–0.15`)
  - `d_cutoff = 1.0 Hz` (türev yumuşatma)

### 3.2. Çift Sayım ve Hayalet Tekrar Önleme (4 Katmanlı Koruma)
1. **Görünürlük ve Varlık Kapısı (Visibility Gate):** `MIN_V` değeri `0.40`'tan **`0.55`**'e çıkarılmalı; 3 ardışık düşük-güven karesinde durum makinesi **dondurulmalı (hold/freeze)**, hemen sıfırlanmamalıdır (anlık kol geçişinde tekrar iptalini önler).
2. **Çift Eşikli Histerezis (FSM):** Aktivasyon eşiği (ör. squat dip `<105°`) ile sıfırlama eşiği (üst `>155°`) arasında en az **40°–50° ölü bant (deadband)** bırakılmalıdır.
3. **Minimum Tekrar Süresi (`MIN_REP_MS`) ve Minimum Faz Süresi (`MIN_PHASE_MS`):**
   - Bir tekrarın sayılabilmesi için toplam döngü süresi en az **`650 ms`** (squat/hinge için `800 ms`, pushup/curl için `600 ms`) olmalıdır.
   - Dip (eccentric peak) veya tepe (concentric peak) fazında en az **2 ardışık kare (veya `>= 120 ms`)** kalınması şart koşulmalıdır; tek karelik açı sıçramaları asla tekrar sayamaz.
4. **Tempo / Eksantrik Hız Ölçümü:** `downStartTs` ile `bottomTs` arasındaki süre (`eccentricSec`) kaydedilerek hem çok hızlı düşüşler (`< 1.0 sn` → "Çok hızlı — kontrollü in") yakalanır hem de tekrar kalite skoruna dahil edilir.

---

## 4. Kamera Yerleşimi ve Otomatik Kalibrasyon (Auto-Calibration UX)

AI fitness uygulamalarında kullanıcı kaybının (drop-off) bir numaralı nedeni, ilk 10 saniyede yanlış telefon konumlandırması yüzünden iskeletin kırılmasıdır. Tempo, Kemtai ve Zing Coach'un 2025–2026 pratiklerinden çıkarılan **4 adımlı kalibrasyon akışı**:

1. **Mesafe Kontrolü (Bounding-Box Yükseklik Oranı):**
   - Görünür tüm landmark'ların `y_max - y_min` (normalize yükseklik oranı `bodyH`) ölçülür:
     - `bodyH < 0.45` → `"Kameraya biraz yaklaş"` (eklem çözünürlüğü düşük, hata artar; tipik >3.5 m)
     - `0.50 <= bodyH <= 0.85` → **İdeal mesafe** (tipik 1.8–2.5 m)
     - `bodyH > 0.90` veya herhangi bir zorunlu eklem `y < 0.04` / `y > 0.96` / `x < 0.04` / `x > 0.96` → `"1–2 adım geri çık, tüm vücudun kadrajda olsun"`
2. **Kamera Açısı Otomatik Algılama (`front` / `oblique45` / `side`):**
   - 2D omuz genişliğinin gövde uzunluğuna oranı: $R_{2D} = \frac{|x_{ls} - x_{rs}|}{|y_{hip} - y_{sh}|}$
   - 3D `worldLandmarks` omuz ekseni açısı: $\theta_{cam} = \arctan2(|z_{ls} - z_{rs}|, |x_{ls} - x_{rs}|)$
     - $\theta_{cam} < 25^\circ$ (veya $R_{2D} > 0.55$) → **Ön Profil (`front`)** — *Lateral Raise, OHP, Squat Valgus analizi için ideal*
     - $25^\circ \le \theta_{cam} \le 65^\circ$ → **45° Çapraz Profil (`oblique45`)** — *Squat, Lunge, Curl, OHP için en iyi genel açı (hem derinlik hem valgus/simetri okunabilir)*
     - $\theta_{cam} > 65^\circ$ (veya $R_{2D} < 0.30$) → **Yan Profil (`side`)** — *Push-up, Plank, Deadlift/RDL, Row için ideal*
   - Uygulama, seçilen egzersiz için yanlış açıdaysa nazik görsel+sesli yönlendirme verir (ör. Plank'ta ön profildeyse `"Kameraya yan dön"`).
3. **Kilitlenme Geri Sayımı (Auto-Lock):** Tüm zorunlu eklemler + mesafe + açı **1.5 saniye** boyunca yeşil kaldığında hayalet çerçeve (ghost silhouette) kaybolur, kısa bir bip/sesli onay (`"Hazır, başlayabilirsin"`) ile set başlar.
4. **Aydınlatma, Oklüzyon ve Kesintisiz Kurtarma:**
   - Ortalama eklem güveni (`avgVis < 0.50`) 2 saniyeden uzun sürerse: `"Işığı öne al veya kadraja dön"` uyarısı verilir; set **sıfırlanmaz**, kullanıcı kadraja döndüğünde kaldığı tekrardan devam eder.

---

## 5. Kanıta Dayalı Biyomekanik Form Hataları ve Eşikleri (NSCA / ACSM — İlk 10 Egzersiz)

Aşağıdaki eşikler NSCA, ACSM ve 2024–2026 spor biyomekaniği literatürüne dayalı olup, **cihaz içi MediaPipe `worldLandmarks` (3D) + `landmarks` (2D)** ile güvenilir biçimde ölçülebilecek şekilde kalibre edilmiştir.

| # | Egzersiz | İdeal Açı | Gerekli Landmark'lar | Tekrar Histerezisi (Ana Açı) | Ölçülebilir Form Hataları & Eşikler | Kısa Türkçe Sesli İpucu |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Squat** | 45° Çapraz veya Yan | `s, h, k, a, heel` (bilateral) | Diz açısı (3D): Dip `< 100°` (veya `hip.y >= knee.y - 0.03`), Üst `> 155°` | • **Yetersiz derinlik:** `minKnee > 105°`<br>• **Diz valgusu (FPPA, ön/45°):** Kalça–diz–ayak bileği içe sapması `> 12°` (veya dizler arası mesafe / ayak bileği mesafesi `< 0.75`)<br>• **Aşırı gövde eğimi:** Dikey eksene göre `> 45°–48°` (veya gövde–kaval açı farkı `> 20°`)<br>• **Topuk kalkması:** `heel.y` başlangıç baz hattından `> 0.03` yukarı çıkması | • `"Biraz daha derin in"`<br>• `"Dizlerini dışa it"`<br>• `"Göğsünü dik tut"`<br>• `"Topuklarını yerde tut"` |
| **2** | **Deadlift / RDL** | Yan (90°) veya 45° | `ear, s, h, k, a` | Kalça açısı (3D): Dip `< 115°`, Üst kilitleme `> 162°` | • **Squat'a dönüşme (RDL):** İnişte diz fleksiyonu `> 28°–30°` (ideal sabit `15°–20°`)<br>• **Sırt yuvarlanması (proxy):** Başlangıçta ölçülen `omuz–kalça` uzunluğunun kısalması veya `kulak–omuz–kalça` açısının `< 155°` düşmesi<br>• **Kilitlemede bel hiperekstansiyonu:** Tepe noktada `hipAngle > 185°` (omuz, kalçanın dikey eksende aşırı gerisinde `> 10°`) | • `"Dizleri fazla bükme, kalçayı geriye al"`<br>• `"Sırtını düz tut, göğsü aç"`<br>• `"Yukarıda belini geriye yaslama"` |
| **3** | **Push-Up (Şınav)** | Yan (90°) | `ear, s, e, w, h, a` | Dirsek açısı (3D): Dip `< 95°`, Üst `> 155°` | • **Bel çökmesi (Lumbar Sag):** Kalçanın omuz–ayak bileği hattının **altına** işaretli sapması `> 10°` (`bodyAngle < 165°` ve işaret negatif)<br>• **Kalça yükselmesi (Hip Pike):** Kalçanın hattın **üstüne** sapması `> 12°` (işaret pozitif)<br>• **Yetersiz derinlik:** `minElbow > 105°`<br>• **Baş sarkması:** `kulak–omuz–kalça` açısı `< 155°` | • `"Karın ve kalçayı sık, belin çökmesin"`<br>• `"Kalçanı biraz indir"`<br>• `"Göğsü yere yaklaştır"`<br>• `"Başını nötr tut"` |
| **4** | **Plank** | Yan (90°) | `ear, s, h, a` | İzometrik tutuş (yalnızca temiz formda `holdSec` artar) | • **Bel çökmesi (Lumbar Sag):** İşaretli sapma `> 8°–10°` aşağı (`body < 165°`)<br>• **Kalça yükselmesi (Hip Pike):** İşaretli sapma `> 10°–12°` yukarı<br>• **Baş sarkması:** `kulak–omuz–kalça < 155°` | • `"Belin çöküyor, karnını sık"`<br>• `"Kalçanı hizaya indir"`<br>• `"Boynunu uzat, başın sarkmasın"` |
| **5** | **Lunge (Hamle)** | 45° Çapraz veya Yan | `s, h, k, a` (bilateral, ön/arka bacak ayrımı) | Ön diz açısı (3D): Dip `< 100°`, Üst `> 155°` | • **Yetersiz derinlik:** Ön diz `minKnee > 108°` (arka diz yere yaklaşmıyor)<br>• **Gövde öne eğilmesi:** Lunge'da gövde dikeyden `> 22°` öne eğik<br>• **Ön diz valgusu (45°):** Ön diz içe sapması `> 12°` | • `"Arka dizini yere yaklaştır"`<br>• `"Gövdeni dik tut"`<br>• `"Ön dizini ayak ucuna hizala"` |
| **6** | **Bicep Curl** | Yan (90°) veya 45° | `s, e, w, h` | Dirsek açısı (3D): Tepe `< 55°`, Alt `> 148°` | • **Dirsek salınımı / öne kaçması:** Üst kolun dikeyden öne sapması `> 18°` veya `|e.x - s.x| / upperArmLen > 0.38`<br>• **Gövde ivmelenmesi (momentum):** Gövde geriye salınımı `> 12°`<br>• **Yarım tekrar (eksik ROM):** Tepe `> 65°` veya alt `< 135°` | • `"Dirsekleri gövdede sabitle"`<br>• `"Gövdenle sallanma"`<br>• `"Kolları tam aç"` |
| **7** | **Overhead Press (OHP)** | 45° Çapraz veya Yan | `s, e, w, h, k` | Dirsek açısı (3D) + `w.y < s.y`: Tepe `> 160°`, Alt `< 95°` | • **Bel hiperekstansiyonu / kaburga açılması:** Gövde geriye eğimi (omuz–kalça–diz ekseninden) `> 15°`<br>• **Eksik kilitleme / öne itiş:** Tepe noktada bileğin omuz dikey hattının belirgin önünde kalması (`|w.x - s.x| / armLen > 0.25`)<br>• **Omuz asimetrisi (ön/45°):** Sol-sağ bilek yükseklik farkı `> 0.08` | • `"Karnını sık, belini geriye bükme"`<br>• `"Kolları baş üstünde tam kilitle"`<br>• `"İki kolu eşit it"` |
| **8** | **Pull-Up / Chin-Up** *(Yeni)* | Ön (0°) veya 45° | `nose, ear, s, e, w, h` | Dirsek açısı + çene/bilek Y hizası: Tepe `nose.y <= avg(lw.y, rw.y) + 0.02` ve `elb < 75°`; Alt `elb > 155°` | • **Yarım çekiş (çene barı geçmiyor):** `minNoseY > wristY + 0.05`<br>• **Kipping / gövde salınımı:** Kalça–omuz hattı yatay salınımı `> 15°`<br>• **Omuz silkme / boyun uzatma:** Kulak–omuz mesafesi daralması `> %20` | • `"Çeneni bar hizasına çek"`<br>• `"Salınımı durdur, kontrollü çek"`<br>• `"Omuzlarını aşağı bastır"` |
| **9** | **Row (Bent-Over / DB Row)** *(Yeni)* | Yan (90°) | `ear, s, e, w, h, k` | Dirsek–omuz göreli konumu + dirsek açısı: Tepe `elb < 90°` ve `e.y <= s.y + 0.04`; Alt `elb > 145°` | • **Gövde kalkması (momentum):** Çekiş anında gövde açısının başlangıç menteşe açısından (`35°–55°`) `> 15°` dikleşmesi<br>• **Omuz silkme:** Kulak–omuz mesafesi `> %18` daralması<br>• **Yarım çekiş:** Dirsek gövde hattına ulaşmıyor | • `"Gövde açını sabit tut"`<br>• `"Omuzları kulaklardan uzaklaştır"`<br>• `"Dirseği kalçaya doğru çek"` |
| **10** | **Lateral Raise** | Ön (0°) | `ear, s, e, w, h` (bilateral) | Omuz abdüksiyon açısı (`h–s–e`): Tepe `75°–90°`, Alt `< 25°` | • **Omuz silkme / trapez baskınlığı:** `60°` öncesinde veya tepede kulak–omuz dikey mesafesinin başlangıç baz hattına göre `> %15` kısalması<br>• **Aşırı kaldırma (impingement riski):** Abdüksiyon `> 100°` (bilek omuzdan belirgin yüksek)<br>• **Asimetri:** Sol-sağ açı farkı `> 15°` | • `"Omuzlarını aşağıda tut, silkme"`<br>• `"Omuz hizasında dur, fazla kaldırma"`<br>• `"İki kolu eşit kaldır"` |

> **Önemli Biyomekanik Ayrım (Lumbar Sag vs Hip Pike):** Mevcut `formcheck.js` (satır 89, 108) `angle(s, h, a) < 150` kontrolü yaptığı için bel çökmesi ile kalça yükselmesini ayırt edememektedir. 2D/3D çapraz çarpım (veya kalça noktasının omuz–ayak bileği doğrusuna dik işaretli uzaklığı) kullanılarak **çökme (sag)** ve **yükselme (pike)** net biçimde ayrılmalı ve farklı sesli direktif verilmelidir.

---

## 6. Spor Salonunda Gerçekten Kullanılan UX ve Uyumluluk

### 6.1. Gerçek Zamanlı Sesli Koçluk (Native Android TTS + Audio Ducking)
Kullanıcı squat dibinde, şınavda veya plankta iken 2 metre ötedeki telefon ekranındaki küçük yazıyı **okuyamaz**. Bu nedenle sesli koçluk "ekstra özellik" değil, **ürünün kullanılabilirlik şartıdır**.
- **Spotify / YouTube Music Dostu Audio Ducking:** Android `AudioManager` üzerinde `AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK` (`USAGE_ASSISTANCE_NAVIGATION_GUIDANCE` + `CONTENT_TYPE_SPEECH`) kullanılmalıdır. Böylece kullanıcı kulaklıkla müzik dinlerken koçluk sesi geldiğinde müzik kesilmez, yalnızca ~%20 seviyesine yumuşakça kısılır ve `UtteranceProgressListener.onDone` tetiklendiği milisaniyede müzik %100'e geri döner.
- **Uyarı Yorgunluğunu (Alert Fatigue) Önleme Kuralları:**
  1. **Soğuma (Cooldown):** Aynı hata mesajı en az **4–5 saniye** (veya en az 2 tekrar) geçmeden tekrar söylenmez.
  2. **Tek Öncelikli Hata:** Aynı anda 2 hata varsa (ör. hem diz valgusu hem yetersiz derinlik), yalnızca en yüksek öncelikli (güvenlik/eklem yükü önce: valgus / lumbar sag > derinlik > tempo) hata seslendirilir.
  3. **Kısa ve Emredici Türkçe:** Maksimum 2–4 kelime (`"Dizleri dışa it"`, `"Göğsünü dik tut"`, `"Yavaş indir"`).
  4. **Övgü Dengesi:** Her tekrarda "Harika tekrar" demek yerine tekrar numarasını söylemek (`"1"`, `"2"`, `"3"`) ve yalnızca temiz 3–5 tekrarlık serilerde veya form düzeldiğinde kısa onay vermek (`"Çok iyi düzelttin"`) insan antrenör hissini yaratır.
  5. **Ses Modu Seçeneği:** Kullanıcıya tek dokunuşla `Sesli Koç (Müzik Kıs)` / `Yalnızca Tekrar Say` / `Sessiz` seçimi sunulmalıdır.

### 6.2. Tekrar Kalite Skoru (0–100%) ve Tempo Geri Bildirimi
Her tamamlanan tekrar için deterministik bir **Kalite Skoru (0–100)** hesaplanır:
- **ROM / Derinlik (%40):** Hedef açıya ne kadar ulaşıldığı.
- **Form / Hizalama Temizliği (%40):** Tekrar boyunca hata tetiklenen karelerin oranı (valgus, bel çökmesi, gövde eğimi, dirsek salınımı).
- **Tempo Kontrolü (%20):** Eksantrik (iniş) süresi `1.5–3.5 sn` aralığındaysa tam puan; `< 0.8 sn` (serbest düşüş) ise puan kırılır ve `"İnişi yavaşlat"` ipucu verilir.
- **Set Sonu Özet Kartı:** `"8 tekrar · Ortalama Form %88 · En iyi geliştirme alanı: Son 2 tekrarda göğsünü daha dik tut."` (isteğe bağlı olarak mevcut Gym set kaydına otomatik tekrar sayısı olarak aktarılabilir!).

### 6.3. Eklem Bazlı Renk Kodlu İskelet ve Ayna Düzeltmesi
- Mevcut `formcheckui.js` (satır 19) tüm iskeleti tek renk (`--ok` veya `--warn`) boyamaktadır.
- **Hedef:** Normal eklem/kemikler temiz yeşil/beyaz, **yalnızca hatalı eklem/segment** (ör. valgus yapan diz, çöken kalça/bel hattı, salınan dirsek) kırmızı/kehribar renkte ve hafif nabız (glow) ile çizilmelidir. Ayrıca aktif eklemin yanında anlık açı yayı (arc) gösterilmelidir.
- **Ön Kamera Ayna (Mirror) Düzeltmesi:** `facing === "user"` iken `<video>` elementi `scaleX(-1)` ile aynalandığında `<canvas>` çiziminin de eşleşmesi gerekir; aksi halde kullanıcı sol kolunu kaldırdığında iskelet ters tarafta görünür.

### 6.4. Google Play Store Non-SaMD ve Gizlilik Uyumluluğu (2025–2026)
- **Non-SaMD Sınırı:** Uygulama hiçbir koşulda tıbbi tanı, fizik tedavi reçetesi, skolyoz/yaralanma teşhisi veya tedavi iddiasında bulunmamalıdır. Tüm dil "genel fitness, egzersiz tekniği farkındalığı ve duruş geri bildirimi" çerçevesinde kalmalıdır. NeoWell'in mevcut uyarısı (`formcheckui.js` satır 41) bu açıdan güçlüdür ve korunmalıdır.
- **Google Play Health Apps Declaration & Data Safety:** Kamera kareleri yalnızca RAM içinde işlenip hemen `bmp.recycle()` ile silindiği, video/iskelet verisi sunucuya gönderilmediği için Data Safety formunda video/biyometrik veri "toplanmaz ve paylaşılmaz" olarak beyan edilebilir. İlk açılışta kısa, açık bir kullanıcı onayı + gizlilik politikasında "MediaPipe cihaz içi işleme" maddesi GDPR/KVKK uyumluluğunu tamamlar.

---

## 7. NeoWell Mevcut Kod Tabanı İçin Somut Yükseltme Planı

### 7.1. Mevcut Kod Tabanı Teşhisi
İncelenen dosyalar: [`PosePlugin.java`](file:///d:/PROJECT/NeoWell/assets/android/PosePlugin.java), [`formcheck.js`](file:///d:/PROJECT/NeoWell/www/modules/gym/formcheck.js), [`formcheckui.js`](file:///d:/PROJECT/NeoWell/www/modules/gym/formcheckui.js), [`patch-android.js`](file:///d:/PROJECT/NeoWell/scripts/patch-android.js).

1. **`PosePlugin.java` darboğazları:**
   - Satır 109: `RunningMode.IMAGE` kullanıyor → temporal takip yok, her karede ağır kişi dedektörü çalışıyor.
   - Satır 106: GPU delegate denemesi yok (sabit CPU).
   - Satır 45–46: Yalnızca 12 landmark dönüyor (`nose`, `ears`, `heels`, `foot_index` eksik).
   - Satır 148–164: `res.worldLandmarks()` hiç okunmuyor; yalnızca 2D `(x, y, v)` dönüyor.
2. **`formcheck.js` darboğazları:**
   - Sinyal yumuşatma (One-Euro Filter) yok; ham açılar eşiklere giriyor.
   - `MIN_REP_MS` ve minimum faz bekleme yok; anlık sıçrama çift sayım yapabilir.
   - `pickSide()` tek taraflı çalışıyor → diz valgusu (FPPA), asimetri ve kamera açısı tespiti yapılamıyor.
   - `lunge` doğrudan `squat` kolunu paylaşıyor (satır 63); `pullup` ve `row` hiç yok.
   - `pushup` ve `plank` bel çökmesi (sag) ile kalça yükselmesini (pike) ayırt etmiyor.
   - Tempo (eksantrik süre) ve tekrar kalite skoru (0–100%) yok.
3. **`formcheckui.js` darboğazları:**
   - Sesli koçluk (TTS) ve audio ducking yok.
   - Kadraj/mesafe/açı kalibrasyon katmanı yok.
   - `drawSkeleton()` tüm iskeleti tek renk boyuyor; hatalı eklem vurgusu yok.
   - Set sonu özet kartı ve mevcut set kaydına otomatik tekrar aktarımı yok.

### 7.2. Önceliklendirilmiş Mühendislik Yol Haritası (P0 / P1 / P2)

| Öncelik | Yükseltme Paketi | Etkilenen Dosya(lar) | Etki | Efor | Somut Teknik Kapsam |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **P0-1** | **`RunningMode.VIDEO` + 3D `worldLandmarks()` + 19 Landmark + GPU Fallback** | `PosePlugin.java` | **Çok Yüksek** | Düşük (0.5–1 gün) | `RunningMode.VIDEO` + monoton `timestampMs` (`detectForVideo`), `minTrackingConfidence(0.5f)`, GPU→CPU fallback, `IDXS` 12→19 (`0,7,8,11..16,23..32`), çıktıya `world` (3D metre) + `landmarks` (2D) eklenmesi. |
| **P0-2** | **One-Euro Filter + 3D Açı Motoru + Histerezis & `MIN_REP_MS` Anti-Jitter** | `formcheck.js` | **Çok Yüksek** | Düşük-Orta (1 gün) | Saf JS `OneEuroFilter` (koordinat başına), `angle3D()` (`worldLandmarks` üzerinden), `MIN_V = 0.55`, `MIN_REP_MS = 650–800`, 2-kare faz doğrulaması, anlık oklüzyonda durum dondurma. |
| **P0-3** | **Otomatik Kadraj, Mesafe ve Kamera Açısı Kalibrasyonu** | `formcheck.js`, `formcheckui.js` | **Çok Yüksek** | Orta (1–1.5 gün) | Bounding-box yükseklik oranı (`0.50–0.85`), kenar kesilme kontrolü, 3D omuz vektörü ile `front / oblique45 / side` tespiti, 1.5 sn otomatik kilitlenme, kadraj kaybında sıfırlamadan bekleme. |
| **P0-4** | **Müzik Kesmeyen Türkçe Sesli Koçluk (Android TTS + Audio Ducking)** | `PosePlugin.java` (veya yeni `TtsCuePlugin`), `formcheckui.js` | **Çok Yüksek** | Orta (1 gün) | `TextToSpeech` (tr-TR) + `AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK`, 4–5 sn hata soğuması (cooldown), öncelik kuyruğu, 3 modlu sessiz/sayım/koç anahtarı. |
| **P1-1** | **10 Egzersiz Tam Biyomekanik Motoru (NSCA/ACSM Eşikleri)** | `formcheck.js` | **Yüksek** | Orta (2 gün) | Squat (valgus FPPA + topuk kalkması + paralel), Deadlift/RDL (diz açısı + sırt proxy + hiperekstansiyon), Pushup/Plank (işaretli sag vs pike + baş sarkması), ayrı Lunge analizörü, OHP (bel hiperekstansiyonu), Lateral Raise (omuz silkme), **yeni `pullup` ve `row`**. |
| **P1-2** | **Tekrar Kalite Skoru (0–100%), Tempo Takibi ve Eklem Bazlı Renkli İskelet** | `formcheck.js`, `formcheckui.js` | **Yüksek** | Orta (1–1.5 gün) | Eksantrik süre ölçümü, 0–100 tekrar skoru, `faultJoints[]` ile yalnızca hatalı eklemi kırmızı/kehribar çizme, ön kamera ayna düzeltmesi, set sonu özet kartı + Gym set loguna tek tıkla tekrar aktarımı. |
| **P2-1** | **Native CameraX + `RunningMode.LIVE_STREAM` (Base64 Köprüsünü Kaldırma)** | `PosePlugin.java`, `formcheckui.js` | **Yüksek** | Yüksek (3–4 gün) | WebView `toDataURL` Base64 (7 FPS) yerine native CameraX `ImageAnalysis` (640×480) + `detectAsync` ile **25–30 FPS**, düşük pil tüketimi ve sıfır GC baskısı. |
| **P2-2** | **`tasks-vision` `0.10.32` Güncellemesi + Opsiyonel `Full` Model Seçeneği** | `scripts/patch-android.js`, `PosePlugin.java` | **Orta** | Düşük (0.5 gün) | 16 KB ELF uyumlu en güncel `tasks-vision` sürümü + güçlü cihazlar için Ayarlar'da "Yüksek Hassasiyet (`full`, 9.4 MB)" seçeneği + CI'da `readelf` 16 KB kapısı. |

---

## 8. Kaynakça
1. Google AI Edge / MediaPipe Tasks Vision — *Pose Landmarker Android Guide (`worldLandmarks`, `RunningMode.VIDEO` / `LIVE_STREAM`, Lite vs Full)* (2025–2026).
2. Google Maven & MediaPipe Release Notes — *`com.google.mediapipe:tasks-vision` v0.10.26 / v0.10.29 / v0.10.32 Android 16 KB Page Size Alignment* (2025–2026).
3. Android Developers — *Support 16 KB page sizes & Google Play compliance timeline (Nov 1, 2025 / Feb 1, 2027)*; *Manage Audio Focus (`AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK`)*.
4. Casiez, G., Roussel, N., & Vogel, D. — *1€ Filter: A Simple Speed-based Low-pass Filter for Noisy Input in Interactive Systems* (CHI / MediaPipe yerleşik yumuşatma referansı).
5. Sports Biomechanics & Clinical Validation Studies (2024–2026) — *Concurrent validity of MediaPipe PoseLandmarker vs. Kinovea and optical MoCap in deep squat kinematics* (JMIR, MDPI Sensors/Applied Sciences, JPTRS, ICC > 0.89–0.95).
6. NSCA (*Essentials of Strength Training and Conditioning*) & ACSM Guidelines — *Dynamic knee valgus (FPPA), squat torso lean, deadlift/RDL lumbar neutrality and knee flexion, push-up/plank lumbar sag, OHP lumbar hyperextension, scapulohumeral rhythm*.
7. Qualcomm AI Hub / MediaPipe Benchmarks — *Pose Landmarker Lite vs. Full inference latency across Snapdragon CPU (XNNPACK), GPU, and NPU delegates*.
8. Google Play Policy Center & FDA General Wellness Guidance (2025–2026) — *Health Apps Declaration, Data Safety for on-device camera processing, and non-SaMD wellness disclaimers*.
