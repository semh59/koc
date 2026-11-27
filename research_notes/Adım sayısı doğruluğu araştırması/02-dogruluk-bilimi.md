# Adım sayısı doğruluğunun bilimi ve mühendisliği (2026)

> Kapsam: 2018–2026 birincil literatür ve resmî Android/Health Connect/AOSP dokümanları. Daha eski çalışmalar **(eski)** olarak etiketlendi. Doğrulanamayan sayılar "Gaps" bölümünde belirtildi; hiçbir kaynak uydurulmadı.

---

## 1. Android sensörleri: `TYPE_STEP_COUNTER`, `TYPE_STEP_DETECTOR` ve ham ivmeölçer

### Takeaway
`TYPE_STEP_COUNTER` donanım ya da yazılım tabanlı olabilen, cihazın **son reboot'tan bu yana** aktif olduğu sürede attığı adımları kümülatif veren düşük güçlü bir "sanal sensör"dür (gecikme 10 saniyeye kadar); `TYPE_STEP_DETECTOR` her adımda tek olay üretir (gecikme <2 s) ve daha az doğrudur. Ham ivmeölçer ise ham veri verir, algoritma tamamen uygulamaya aittir. OEM'ler aynı sensor type'ı farklı donanım mimarileri (sensor hub / ASIC / SoC) ve farklı algoritmalarla uygular; bu yüzden cihazlar arası sapma kaçınılmazdır. Health Connect, Android 14 + SDK Extension 20+ cihazlarda bizzat `TYPE_STEP_COUNTER`'ı okuyup dakikada en fazla bir kez kayıt yazar.

### Cited Findings
- `TYPE_STEP_COUNTER`, "kullanıcının son reboot'tan bu yana sensör aktifken attığı adım sayısı"nı döndürür; `TYPE_STEP_DETECTOR` her adımda bir olay tetikler; ikisi de **donanım veya yazılım tabanlı** olabilir. — [Android Sensor reference](https://developer.android.com/reference/android/hardware/Sensor#TYPE_STEP_COUNTER); [Motion sensors guide](https://developer.android.com/guide/topics/sensors/sensors_motion)
- Step counter'ın gecikmesi **10 saniyeye kadar**, step detector'ın gecikmesi **2 saniyenin altında**; step counter detector'dan **daha doğru** kabul edilir. Pil tasarrufu için `JobScheduler` ile seyrek okuma önerilir. — [Motion sensors guide](https://developer.android.com/guide/topics/sensors/sensors_motion)
- Android 10 (API 29)+ cihazlarda bu sensörleri kullanmak için `ACTIVITY_RECOGNITION` izni gerekir. — [Motion sensors guide](https://developer.android.com/guide/topics/sensors/sensors_motion)
- Android, üreticilerin belirli sensörleri koymasını zorunlu kılmaz; aynı tipte birden fazla sensör olabilir ve "default sensor" seçimi gerekir. Uygulamalar `getVendor()` / `getVersion()` ile uygulamayı cihaza göre uyarlayabilir (ör. AOSP gravity sensörü: vendor "Google LLC", version 3). — [Sensors overview](https://developer.android.com/guide/topics/sensors/sensors_overview)
- AOSP'ye göre sensörler `sensors.h` HAL'i üzerinden tanımlanır; adım algılama genellikle **sensor hub**'da (mikrodenetleyici), hareket algılama ise ivmeölçer ASIC'inde yapılır. Mimari seçimi **doğruluk, güç, fiyat ve paket boyutuna** göre üreticiye aittir. Resmî tipler CTS ile test edilir, ancak AOSP dokümanı açıkça CDD'nin "lenient" (gevşek) olduğunu ve CDD'yi karşılamanın yüksek kaliteyi garanti etmediğini söyler. — [AOSP Sensors](https://source.android.com/docs/core/sensors)
- Sensörler çoğunlukla **wake-up / non-wake-up çiftleri** olarak tanımlanır; aynı tipte iki sensör bulunabilir, olaylar `elapsedRealtimeNanos()` zaman damgası taşır. — [AOSP Sensors](https://source.android.com/docs/core/sensors)
- Health Connect, cihaz üstü adım sayımı için doğrudan `TYPE_STEP_COUNTER` kullanır; veri **dakikada en fazla bir kez** yazılır (pil tasarrufu); yalnızca en az bir uygulamaya `READ_STEPS` izni verilmişse aktiftir; Android 14 (API 34) + SDK Extension ≥20 gerekir. — [Health Connect: Track steps](https://developer.android.com/health-and-fitness/health-connect/features/steps)
- Health Connect yerleşik takibi (steps, distance, active calories) yalnızca bir uygulama izin istediğinde başlar; kullanıcı sistem ayarlarından kapatabilir, geçmiş veri korunur. Mesafe ve aktif kalori, **adım sayısından tahmin** edilir; uygulamanın kendi algoritmasını yazmasına gerek yoktur. — [Health Connect: Native on-device tracking](https://developer.android.com/health-and-fitness/health-connect/features/native-tracking)
- Haziran 2026 itibarıyla cihaz üstü adımlar artık genel `android` paket adı yerine cihaza/uygulamaya özel **Synthetic Package Name (SPN)** ile atfedilir; eski kayıtlar `android` kalır. Uygulamalar SPN'yi sabit kodlamamalı, `getCurrentDeviceDataSource()` ile almalıdır. — [Health Connect: Track steps](https://developer.android.com/health-and-fitness/health-connect/features/steps)
- Google Fit API'leri **2026 sonuna kadar** desteklenir; Health Connect önerilen göç hedefidir. — [Health Connect overview](https://developer.android.com/health-connect)
- OEM/cihaz farkı ölçülmüş bir bulgu: Beltrán-Carrillo ve ark. (2019), aynı Samsung Health uygulamasının iki farklı Samsung modelinde (Galaxy Core Prime vs Galaxy S4) **aynı yürüme testinde birinde negatif, diğerinde pozitif bias** verdiğini bildirdi (ör. SGCP kolda koşarken −7,2%; SGS4 belde yürürken +5,4%; SGS4 elde koşarken +0,5%). — [Beltrán-Carrillo et al., J Sports Sci 2019](https://doi.org/10.1080/02640414.2018.1527199)
- Höchsmann ve ark. (2018): iPhone SE (üç farklı konumda) ≥3,2 km/h ve serbest yürüyüşte MAPE <3 iken Samsung Galaxy S6 Edge yalnızca 4,8 ve 6,0 km/h ile serbest yürüyüşte küçük MAPE gösterdi; yani **aynı protokolde cihazlar farklı performans verdi**. — [Höchsmann et al., Scand J Med Sci Sports 2018](https://doi.org/10.1111/sms.13074)

### Inferences
- `TYPE_STEP_COUNTER` bir "kara kutu": algoritmanın içeriği OEM/HAL implementasyonuna bağlıdır; uygulama yalnızca sayacı okuyabilir. Doğruluk iyileştirmesi için sensörü "eğitmek" mümkün değildir; en fazla kaynağı seçme, zamanlama ve birleştirme yapılabilir.
- Ham ivmeölçer ile kendi algoritmanızı yazmak, OEM'in kötü algoritmasını aşabilir ama **pil ve doğrulama maliyeti** getirir; ayrıca Android 9+ arka plan kısıtları nedeniyle sürekli ham örnekleme foreground service gerektirir.
- Health Connect'in kendi cihaz üstü adımları yazması, uygulamanın aynı adımları kendi `TYPE_STEP_COUNTER` okumasıyla da yazması durumunda **aynı fiziksel adımlar iki kayıt olarak** görünür (bkz. Bölüm 4).

### Gaps
- Belirli OEM'lerin (Samsung, Xiaomi, OPPO, Google Pixel) HAL'inde adım algoritmasının tam olarak nasıl çalıştığına dair üretici tarafından yayımlanmış teknik bir doküman bulunamadı. Yalnızca AOSP'nin mimari esnekliği ve CTS/CDD çerçevesi doğrulanabildi.
- `TYPE_STEP_DETECTOR`'ın `TYPE_STEP_COUNTER`'a göre niceliksel doğruluk farkını veren 2018–2026 tarihli bir bağımsız çalışma bulunamadı; "daha az doğru" ifadesi Android dokümanına dayanır.
- Android Activity Recognition API ile adım sayacının **aynı cihazda** çapraz doğrulandığı, hata oranı veren birincil bir çalışma bulunamadı (Garval 2026 yalnızca aktivite sınıflandırmasını karşılaştırdı).

---

## 2. Hakemli validasyon çalışmaları: gerçek hata oranları, hız, yerleşim ve yürüme dışı aktiviteler

### Takeaway
Kontrollü, normal hızlı yürüyüşte iyi uygulamalar/cihazlar **~%1–7** hata verir; yavaş yürüyüşte (<3 km/h) hata **~%18–20**'ye çıkar. Serbest yaşam (free-living) koşullarında hata çoğunlukla **%12–22 arası altı sayma** olur ve bu, sensörün değil **telefonun taşınmamasının** sonucudur. Telefon yerleşimi bazı çalışmalarda belirleyici, bazılarında değildir; bisiklet/sabit kalışta telefonlar sistematik olarak **yanlış adım** üretir.

### Cited Findings

**Kontrollü laboratuvar / treadmill (iyi senaryo)**
- Wagner ve ark. (2022, ROM hastaları): Android yerleşik pedometre sanal sensörü, manuel sayıma göre genel **MAPE %5,9**; 2,5 km/h'de ortalama hata **%18,5**; hız ve kadans arttıkça hata anlamlı biçimde azaldı. — [Wagner et al., Sensors 2022](https://doi.org/10.3390/s22239396)
- Höchsmann ve ark. (2018): iPhone SE tüm konumlarda ≥3,2 km/h treadmill ve serbest yürüyüşte **MAPE <3**; Samsung Galaxy ve kalça ActiGraph yalnızca 4,8–6,0 km/h'de küçük MAPE; bilek ActiGraph tüm koşullarda **MAPE %17–47** (kötü referans). Telefon konumunun doğruluğu etkilemediği sonucu bildirildi. — [Höchsmann et al., 2018](https://doi.org/10.1111/sms.13074)
- Duncan ve ark. (2018, iPhone Health): laboratuvar koşullarında 5, 7,5 ve 10 km/h'de ortalama bias **±%5'ten küçük**; serbest yaşamda bias **%21,5 (1340 adım/gün)**. — [Duncan et al., J Sports Sci 2018](https://doi.org/10.1080/02640414.2017.1409855)
- Simonsen ve ark. (2020): 2, 3, 4 km/h treadmill ve 982 m saha testi; **tüm cihazlar 2 km/h'de kötü**, yalnızca akıllı telefon 3 km/h'de iyi; telefon dört cihaz arasında hem saha hem treadmill'de en doğru ve saha testinde en düşük ortalama bias'a sahip. Treadmill 4 km/h sonuçları saha testiyle benzer değildi. — [Simonsen et al., Gait & Posture 2020](https://doi.org/10.1016/j.gaitpost.2020.05.037)
- Beltrán-Carrillo ve ark. (2019): Samsung Health için "kabul edilebilir" olduğu durumlarda bias −8,3% ile +5,4% arası; model, vücut konumu ve yürüme/koşma kombinasyonunun geri kalanında doğruluk "kabul edilemez" olarak sınıflandı. — [Beltrán-Carrillo et al., 2019](https://doi.org/10.1080/02640414.2018.1527199)
- **(eski)** Johnson ve ark. (2016): Samsung S Health, serbest tempolu yürüyüşte StepWatch referansına göre placement'dan bağımsız olarak istatistiksel olarak farklı değildi; koşuda da adım sayısı farklı değildi, fakat enerji tahmini farklıydı. — [Johnson et al., Digit Health 2016](https://doi.org/10.1177/2055207616652747)
- **(eski)** Leong ve ark. (2016/2017): 3 Android uygulamasından en iyisi laboratuvarda **APE %6,7**, diğerleri %16,8 ve %19,7. — [Leong & Wong, J Sports Sci 2017](https://doi.org/10.1080/02640414.2016.1154592)
- **(eski)** Konharn ve ark. (2016): normal kilolu ve obez genç yetişkinlerde uygulamalar çoğu değişkende doğru değildi; ortalama yüzde farklar **%30,1–48,9**. — [Konharn et al., J Phys Act Health 2016](https://doi.org/10.1123/jpah.2015-0544)
- Rubin ve ark. (2020): iOS CMPedometer adımları pedometre ile **ICC 0,87 (0,79–0,92)**; mesafe modeli R=0,72 (adım, adım uzunluğu, yaş, BMI ile). — [Rubin et al., Anesth Analg 2020](https://doi.org/10.1213/ANE.0000000000004440)
- Jesus ve ark. (2022): ücretsiz telefon uygulaması adımları ivmeölçere göre ortalama **−58,7 adım (−%8,7)**; 95% GA −326,5 (−%46,8) ila 209,1 (+%29,3) — yani ortalamada küçük ama bireysel olarak çok geniş belirsizlik. — [Jesus et al., IJERPH 2022](https://doi.org/10.3390/ijerph19031118)
- Ata ve ark. (2018, PAD hastaları): iPhone CMPedometer adım bias'ı **−%7,2 ± %13,8**; ActiGraph ile fark %5,7 ± %20,5. Mesafe algoritması **+%43 ± %42** yanlış (adım uzunluğu tahmininden), düzeltme katsayısıyla **%8 ± %32**'ye indi. — [Ata et al., npj Digital Medicine 2018](https://doi.org/10.1038/s41746-018-0073-x)

**Serbest yaşam / taşıma uyumu (gerçek dünya)**
- Amagasa ve ark. (2019): iPhone, doğrulanmış bel pedometrine göre günlük **%12 daha az** adım (9253 vs 10530 adım/gün, p<0,001); Spearman ρ=0,78. Telefonu "nadir taşıyan" grupta fark **−3036 adım/gün**, "neredeyse her zaman taşıyan"da **−929 adım/gün** — farkın ana nedeni taşınmama. — [Amagasa et al., JMIR mHealth 2019](https://doi.org/10.2196/10418)
- **(eski)** Leong ve ark.: serbest yaşamda APE **%16,6–18,0**; hiçbir uygulama doğru sayılmadı. — [Leong & Wong, 2017](https://doi.org/10.1080/02640414.2016.1154592)
- Sistematik derleme (Parmenter ve ark., 2022): 149 çalışmadan yalnızca 5'i dahil edildi (n=322); literally "geçerlilik, güvenilirlik ve duyarlılık" özelliklerini birlikte değerlendiren çalışma sayısı çok az; yazarlar daha fazla araştırma çağrısı yaptı. — [Parmenter et al., JMIR mHealth 2022](https://doi.org/10.2196/39085)

**Yerleşim (pocket / çanta / kol / el) ve yürüme dışı aktiviteler**
- Garval ve ark. (2026, Samsung Galaxy A53, Android 14): beş yerleşim (ön cep, arka cep, sırt çantası, kol bandı, bel çantası). Yürüme/koşuda **tüm yerleşimler** uyluk sensörüne göre daha az adım saydı (koşuda kol bandı istisna); **sabit duruşta tüm yerleşimler daha fazla** adım saydı; **bisiklette çoğu yerleşim daha fazla** adım üretti (yüksek yoğunlukta sırt çantası ve bel çantası istisna). Aktivite sınıflandırması: ön cep bisiklette %89–93, genel olarak arka cep en iyi; referans SENS Motion %96–98. Transition API'nin ortalama algılama gecikmesi **37,64 s (SD 19,06)**; gecikme telafisi doğruluğu artırdı, ancak LOCF yumuşatma bisikleti yanlışlıkla "yürüme" olarak etiketleyebildi. — [Garval et al., Sensors 2026](https://doi.org/10.3390/s26072033); [tam metin](https://pmc.ncbi.nlm.nih.gov/articles/PMC13075226/)
- Höchsmann ve ark. (2018), telefon konumunun doğruluğu etkilemediğini bildirdi — Garval 2026 ve Beltrán-Carrillo 2019 ile **çelişir**; protokol/hız/referans farkı muhtemel neden. — [Höchsmann et al., 2018](https://doi.org/10.1111/sms.13074)
- Tekerlekli sandalye (not: Apple Watch, telefon değil): Glasheen ve ark. (2021), düşük kadansta itme sayımında MAPE **%22** ve istatistiksel olarak anlamlı **fazla sayma**; orta %3, yüksek %1, değişken kadans %6; arazi görevlerinde MAPE %15–21. — [Glasheen et al., Ann Phys Rehabil Med 2021](https://doi.org/10.1016/j.rehab.2020.03.007)
- Karinharju ve ark. (2021, Apple Watch push mode): gerçek itmelere göre **ortalama −103 itme** (LoA −423…+217), MAPE **%13,5**, ICC 0,77; grup düzeyinde kullanılabilir, bireysel hassas ölçüm için yetersiz. — [Karinharju et al., J Spinal Cord Med 2021](https://doi.org/10.1080/10790268.2019.1576444)

### Inferences
- "Doğru adım sayacı" tek bir sayı değildir: **hız, taşıma, cihaz ve referans** birlikte hata dağılımını belirler. Aynı cihaz laboratuvarda %2 hata verirken serbest yaşamda %20 altı sayabilir.
- Lab sonuçları bir **üst sınır (optimistik)** olarak okunmalıdır; free-living verisi kullanıcıya gösterilecek sayının gerçekçi beklentisi açısından daha ilgilidir.
- Bisiklet/sabit duruşta fazla adım, telefonun titremesinin adım tepe noktası olarak algılanmasından kaynaklanır; aktivite bağlamı (Activity Recognition / bisiklet algılama) olmadan yazılımsal olarak ayırt edilemez.

### Gaps
- 2018–2026 için **merdiven (stair)** başına ayrılmış hata yüzdesi veren birincil çalışma bulunamadı (Höchsmann ve Garval merdiven kategorilerinden bahseder ancak bağımsız hata oranı vermez).
- Koşu sırasında telefon yerleşiminin etkisini niceliksel olarak karşılaştıran çok az çalışma var; Garval 2026 dışında net bir sıralama bulunamadı.
- Telefon + akıllı saat birlikte taşınırken "aynı adımların" ne kadarının çakıştığını ölçen bir çalışma bulunamadı; bu yüzden max/sum kararı için ampirik bir katsayı verilemiyor (bkz. Bölüm 4).

---

## 3. Algoritmik iyileştirmeler: tepe algılama, eşik uyarlaması, adım uzunluğu, kalibrasyon, ML, pil/gizlilik

### Takeaway
En iyi kanıtlanmış yazılımsal iyileştirmeler: (a) ham ivmeölçerden **konuma bağımsız, açık kaynaklı algoritma** kullanmak (ortalama bias ~%0,5 ama bireysel LoA geniş), (b) **yerleşim sınıflandırıcısı + regresyon** ensembleri (%98,1–98,8 doğruluk, kontrollü yürüyüş), (c) hız/kadans ile uyarlanan eşik ve gecikme telafisi, (d) mesafe için **kişiye özel adım uzunluğu kalibrasyonu** (Ata 2018'de %43'lük mesafe hatası %8'e indi). GPS tabanlı kalibrasyon için 2018–2026 birincil kanıt sınırlı; PDR literatürü Wi-Fi/GPS füzyonunu konum hatasını sınırlamak için kullanır.

### Cited Findings
- Açık kaynak adım sayma algoritması (Straczkiewicz ve ark., 2023, 8 veri seti): çapraz-vücut doğrulamada ortalama bias **−7,2 adım (%−0,5; LoA −47,6…+33,3)**; görsel gerçekliğe göre **−0,4 adım (%0,1; LoA −75,2…+74,3)**; Fitbit'e göre **−67,1 adım (%3,4; LoA −603,8…+469,7)**. Yani **ortalama bias mükemmel, bireysel güven aralığı geniş** — raporlamada LoA mutlaka belirtilmeli. — [Straczkiewicz et al., JMIR Cancer 2023](https://doi.org/10.2196/47646)
- Yerleşimden bağımsız ensemble ML (Song ve ark., 2022): random forest sınıflandırıcı ile telefon konumunu tespit edip regresyonla adım sayan model, kendi hızında yürüyüşte **%98,1–98,8** doğruluk; yerleşim etkisini azaltmak için tasarlandı; zemin gerçeği FSR sensörlerinden alındı. — [Song et al., Sensors 2022](https://doi.org/10.3390/s22103736)
- Çok sensörlü füzyon (Isaia ve ark., 2026): ivmeölçer + lineer ivmeölçer + jiroskop + manyetometrenin "optimum füzyonu" ile farklı yerleşim ve yürüme hızları için robust adım sayma; yön ekseni eşleme (HEAT-MAP) ve Wi-Fi fingerprinting ile kümülatif PDR hatası azaltıldı. — [Isaia et al., Sensors 2026](https://doi.org/10.3390/s26061968)
- Eşik/adaptasyon için kritik niceliksel bulgu: hız ve kadans arttıkça hata azalır (Wagner 2022'de 2,5 km/h'de %18,5 → genel %5,9); bu, sabit eşik yerine kadana göre uyarlanmış eşik lehinedir. — [Wagner et al., 2022](https://doi.org/10.3390/s22239396)
- Gecikme telafisi ve yumuşatma: Garval 2026'da Transition API gecikmesi ortalama **37,64 s** olup telafi sınıflandırmayı iyileştirdi; ancak LOCF (son gözlemi ileri taşıma) filtresi bisikleti "yürüme"ye çevirerek **yanlış pozitif** üretti. Yumuşatmanın zararı olduğu somut örnek. — [Garval et al., 2026](https://doi.org/10.3390/s26072033)
- Adım uzunluğu / mesafe kalibrasyonu: Ata 2018'de iPhone mesafe algoritması adım uzunluğu nedeniyle **+%43 ± %42** hata verdi; düzeltme katsayısıyla **%8 ± %32**'ye indi. Rubin 2020'de mesafe modeli adım + adım uzunluğu + yaş + BMI ile R=0,72. Jesus 2022'de 6MWD tahmin denklemi R²=0,609 (boy, yaş, kilo, adım). — [Ata et al., 2018](https://doi.org/10.1038/s41746-018-0073-x); [Rubin et al., 2020](https://doi.org/10.1213/ANE.0000000000004440); [Jesus et al., 2022](https://doi.org/10.3390/ijerph19031118)
- Health Connect, mesafeyi ve aktif kaloriyi adımlardan tahmin ederek uygulamaya bu algoritmayı yazma yükünden kurtarır; ancak bu, **adım uzunluğu hatasını ortadan kaldırmaz**, sadece standartlaştırır. — [Native tracking](https://developer.android.com/health-and-fitness/health-connect/features/native-tracking)
- ML literature review (Woll ve ark., 2025): 49 çalışmanın %55'i hareket ölçümü olarak adım sayısı, %44'ü ham ivmeölçer kullandı; ortalama metodolojik kalite 9 kategoride **6,47/18**; yazarlar ham veri kullanımı, empirik özellik seçimi ve **görülmemiş veride doğrulama** önerdi. — [Woll et al., JMIR mHealth 2025](https://doi.org/10.2196/59660)
- Gizlilik: IMU yürüyüş izlerinden birkaç saniyelik veriyle yaş ve cinsiyet tahmin edilebilir; yazarlar sensörlerin "beklenmeyen yan kanal" olarak hassas özellik sızdırdığını vurgular. — [Van Hamme et al., Sensors 2019](https://doi.org/10.3390/s19132945)
- Dijital fenotipleme scoping review (Badier ve ark., 2026): 162 çalışmanın %39'unda sonuç adım sayısı; önişleme %54, eksik veri yönetimi yalnızca %22 oranında raporlanmış; yöntemsel heterojenlik yüksek. — [Badier et al., JMIR 2026](https://doi.org/10.2196/91747)
- Pil/kısıtlar: Android 12+ için ivmeölçer/jiroskop/manyetometre örnekleme hızı `registerListener` ile **200 Hz** ile sınırlı; `SensorDirectChannel` ~50 Hz; daha yüksek hız için `HIGH_SAMPLING_RATE_SENSORS` izni gerekir; mikrofon kapatma toggle'ı motion sensörleri her durumda rate-limit'e sokar. Android 9+ arka planda continuous/on-change sensör olayları alınamaz; foreground service gerekir. İvmeölçer diğer hareket sensörlerinden **~10 kat daha az güç** tüketir. — [Sensors overview](https://developer.android.com/guide/topics/sensors/sensors_overview); [Motion sensors guide](https://developer.android.com/guide/topics/sensors/sensors_motion)

### Inferences
- Sabit eşikli peak detection yerine **kadans/heız ve konum bilgisine göre uyarlanan eşik + ölü süre (refractory period)** mantıklı; bunu destekleyen en güçlü niceliksel kanıt Wagner 2022 ve Song 2022'dir.
- Doğruluk iddiası verirken **ortalama bias değil Bland–Altman LoA** da verilmelidir; Straczkiewicz 2023'te %0,1 bias'a rağmen ±75 adım LoA vardı.
- Ham ivmeölçer algoritması geliştirmek, pil ve Play Store izin maliyeti nedeniyle ancak OEM sensörünün yetersiz olduğu cihazlar için "fallback" olarak mantıklı; varsayılan kaynak `TYPE_STEP_COUNTER`/Health Connect olmalı.
- GPS ile adım uzunluğu kalibrasyonu, mesafe hatalarını düzeltmek için umut verici bir mühendislik çözümüdür ama literatürde 2018–2026 doğrudan "GPS→step length→step count" doğrulaması bulunamadı; bu bir çıkarsamadır, kanıtlanmış bir sayı değildir.

### Gaps
- GPS tabanlı adım uzunluğu kalibrasyonunun adım **sayısını** (mesafeyi değil) iyileştirdiğini gösteren 2018–2026 birincil çalışma bulunamadı.
- Telefon yerleşimini otomatik sınıflandırıp üretimde kullanan bir uygulamanın gerçek hayat (free-living) hata oranı verilmedi; Song 2022 kontrollü yürüyüşte ölçtü.
- Önerilen derin öğrenme modellerinin cihaz üstü (on-device) güç/gecikme maliyeti hakkında karşılaştırmalı veri bulunamadı.

---

## 4. Gün/gece sınırı, reboot, kümülatif sayaç semantiği ve çok kaynaklı birleştirme (max vs sum)

### Takeaway
`TYPE_STEP_COUNTER` sıfırlanabilir, kümülatif bir değerdir; uygulama kendi "başlangıç ofsetini" saklamak ve reboot/temiz kurulumda yeniden kurmak zorundadır. Health Connect kayıtları ise `startTime`/`endTime` + `zoneOffset` taşır ve günlük toplama bu zaman aralığına göre yapılır. Birden fazla kaynak (telefon sensörü + saat + uygulamanın yazdığı kayıtlar) `$sum$` ile toplandığında **aynı fiziksel adımlar çift sayılır**; bu yüzden kaynak seçimi (dataOrigin filtresi) veya tek kaynak + `max` benzeri bir çakışma çözümü gerekir.

### Cited Findings
- `TYPE_STEP_COUNTER` tanımı gereği "son reboot'tan bu yana, sensör aktifken atılan adımlar"ı verir; dolayısıyla **reboot sonrası sayaç yeniden başlar** ve önceki oturumun ofseti geçersiz olur. — [Android Sensor reference](https://developer.android.com/reference/android/hardware/Sensor#TYPE_STEP_COUNTER); [Motion sensors guide](https://developer.android.com/guide/topics/sensors/sensors_motion)
- Android, uygulamaların bu değeri `JobScheduler` ile belirli aralıklarla okumasını önerir (sürekli dinleme gerekmez); bu, örnekleme anları arasındaki farkın alınması anlamına gelir. — [Motion sensors guide](https://developer.android.com/guide/topics/sensors/sensors_motion)
- `StepsRecord` alanları: `count` (Long), `startTime`, `endTime`, `startZoneOffset`, `endZoneOffset` — yani gün sınırı kaydın **zaman damgasına** göre belirlenir, okuma anına göre değil. — [Health Connect: Track steps](https://developer.android.com/health-and-fitness/health-connect/features/steps)
- Health Connect aggregasyonu `AggregateRequest(metrics = StepsRecord.COUNT_TOTAL, timeRangeFilter = TimeRangeFilter.between(start, end))` ile yapılır; `dataOriginFilter` verilmezse **cihaz üstü adımlar otomatik olarak toplama dahil edilir**. — [Health Connect: Track steps](https://developer.android.com/health-and-fitness/health-connect/features/steps)
- Cihaz üstü adımlar dakikada en fazla bir kez yazılır; yani bir gün sınırına yakın yazılan kayıt, sınırın iki tarafına ait adımları içerebilir (zaman çözünürlüğü 1 dakika). — [Health Connect: Track steps](https://developer.android.com/health-and-fitness/health-connect/features/steps)
- Health Connect metadata: her kayıt benzersiz Health Connect ID, son değiştirilme zamanı, **DataOrigin (kaynak uygulama paket adı)**, cihaz bilgisi, Client ID / Client record version (senkronizasyon ve çakışma çözümü için) ve recording method taşır. — [Health Connect data format](https://developer.android.com/health-and-fitness/health-connect/data-format)
- Haziran 2026'dan sonra cihaz üstü adımların DataOrigin'i `android` yerine cihaza özel SPN'dir; doğru filtreleme için `android` **ve** mevcut SPN birlikte kullanılmalıdır. — [Health Connect: Track steps](https://developer.android.com/health-and-fitness/health-connect/features/steps)
- Android 13 ve altı için Health Connect yoksa yerel Recording API önerilir; bu, aynı gün içinde iki farklı kaynaktan adım gelebileceği anlamına gelir. — [Health Connect: Track steps](https://developer.android.com/health-and-fitness/health-connect/features/steps)
- Health Connect cihaz üstü takibi yalnızca en az bir uygulamanın `READ_STEPS` izni varsa açılır; izin geri alınırsa üretim durur, geçmiş veri kalır. — [Native tracking](https://developer.android.com/health-and-fitness/health-connect/features/native-tracking)

### Inferences
- **Reboot/ofset:** Uygulama, her cihaz için son görülen kümülatif değeri (`lastRawCount`) ve günlük tabanı (`baseline`) kalıcı olarak saklamalı; yeni değer öncekinden küçükse (negatif delta) sayaç sıfırlanmış demektir → yeni taban kurulur, o örnekleme aralığı için delta **0** kabul edilir (veya cihaz saatiyle doğrulanır). Bu davranış doğrudan "since last reboot" tanımından çıkar; Android dokümanında örnek kod verilmez.
- **Gün sınırı:** Ham `TYPE_STEP_COUNTER` okunuyorsa, iki okuma arasındaki delta hangi güne ait olduğu bilinmez; en iyi yaklaşım okuma zaman damgasını kaydetmek ve gerekiyorsa delta'yı aralığa orantılı bölmek ya da doğrudan Health Connect `StepsRecord`'larını `TimeRangeFilter` ile gün bazında okumaktır (1 dakikalık çözünürlük kabul edilir).
- **max vs sum:** Health Connect aggregate, filtre vermezse tüm DataOrigin'leri **toplar**; uygulama kendi adımlarını da yazarsa cihaz üstü adımlarla çift sayma olur. Telefon ve saat birlikte taşındığında da aynı adımlar iki kaynakta görünir. Bu nedenle (1) yalnızca **bir kaynağı** seçmek (tercihen cihaz üstü Health Connect adımları), (2) kaynaklar farklı cihazlara aitse ve çakışma bilinmiyorsa `max`, (3) telefon hiç yanında değilken saatin adımlarını kurtarmak için yine `max` mantığı mantıklıdır. `sum` yalnızca kaynakların **aynı fiziksel adımları içermediği** garanti edildiğinde (ör. telefon öğleden sonra, saat sabah) doğrudur. Bu tamamen çıkarımdır; resmî dokümanda "max kullanın" diyen bir ifade bulunamadı.
- SPN değişimi, "yeni cihaz" sanıp eski tabanı sıfırlamaya yol açmamalı; `metadata.device` ile cihaz kimliği ve `getCurrentDeviceDataSource()` ile SPN birlikte kullanılmalı.

### Gaps
- Reboot/gün sınırı için Android tarafından yayımlanmış resmî "reference implementation" veya örnek kod bulunamadı; yukarıdaki ofset önerisi doküman semantiğinden çıkarılmıştır.
- Health Connect'in aynı zaman aralığında çakışan kayıtları birleştirme (merge) algoritmasının ayrıntılı resmî açıklamasına ulaşılamadı (ilgili "architecture"/"write-data" sayfaları 404 döndü).
- `max` stratejisinin telefon+saat için niceliksel doğruluğunu ölçen çalışma bulunamadı.

---

## 5. Uygulama geliştiricileri için pratik rehber: yazılımda ne iyileşir, ne donanıma bağlıdır, kullanıcıya ne söylenmelidir

### Takeaway
Yazılımla iyileştirilebilir olan: kaynak seçimi, zamanlama/ofset yönetimi, aktivite bağlamıyla yanlış pozitif bastırma, kişiye özel adım uzunluğu ve şeffaf belirsizlik raporlaması. Donanıma/HAL'e bağlı olan: tek adımın tespiti, yavaş yürüyüşte duyarlılık, bisiklet/telefon titremesinin ayırt edilmesi. Gerçekçi beklenti: laboratuvarda %1–7, yavaş yürüyüşte ~%18, serbest yaşamda %12–22 altı sayma ve özellikle telefon taşınmadığında binlerce adımlık eksik.

### Cited Findings
- Kaynak hiyerarşisi önerisi (dokümanlara dayanır): Android 14 + SDK ext ≥20 cihazlarda Health Connect cihaz üstü adımları (`TYPE_STEP_COUNTER` tabanlı, ≤1/dk) birincil kaynak; izin yoksa/uyumlu değilse uygulamanın kendi `TYPE_STEP_COUNTER` okuması; yalnızca özel ihtiyaç (OEM algoritmasını aşma) varsa ham ivmeölçer + doğrulanmış algoritma. — [Health Connect steps](https://developer.android.com/health-and-fitness/health-connect/features/steps); [Motion sensors](https://developer.android.com/guide/topics/sensors/sensors_motion)
- Yanlış pozitifleri azaltmak için Activity Recognition (Sampling/Transition API) kullanılabilir, fakat Garval 2026 bu API'lerin gecikmesini (~37,6 s) ve LOCF'un bisikleti yürümeye çevirebileceğini gösterdi; yani **bağlam tek başına çözüm değil**. — [Garval et al., 2026](https://doi.org/10.3390/s26072033)
- Mesafe gösterilecekse ham "adım × sabit adım uzunluğu" yerine kişiselleştirilmiş/kalibre edilmiş adım uzunluğu gerekir; Ata 2018'de bu düzeltme %43'lük hatayı %8'e indirdi. — [Ata et al., 2018](https://doi.org/10.1038/s41746-018-0073-x)
- Kullanıcıya gösterilecek sayı için önerilen şeffaflık: "ortalama bias + Bland–Altman LoA" ayrımı; Straczkiewicz 2023 ve Jesus 2022'de bias küçük olsa da LoA çok genişti. — [Straczkiewicz et al., 2023](https://doi.org/10.2196/47646); [Jesus et al., 2022](https://doi.org/10.3390/ijerph19031118)
- Pil: `JobScheduler` ile seyrek okuma; ham ivmeölçer gerekiyorsa foreground service + makul örnekleme hızı (200 Hz üst sınır, özel izin); `onSensorChanged` içinde ağır işlem yapmamak; listener'ları `onPause`'da kapatmak. — [Motion sensors](https://developer.android.com/guide/topics/sensors/sensors_motion); [Sensors overview](https://developer.android.com/guide/topics/sensors/sensors_overview)
- Gizlilik: yürüyüş IMU verisi yaş/cinsiyet gibi hassas özellikleri dolaylı olarak açığa çıkarabilir; veri minimizing ve yerel işleme tercih edilmeli. — [Van Hamme et al., 2019](https://doi.org/10.3390/s19132945); [Sensors overview](https://developer.android.com/guide/topics/sensors/sensors_overview)
- Klinik bağlamda dikkat: iPhone adımları "research-grade" sayılmak için taşıma uyumu gerekir; iPhone yetersiz taşındığında serbest yaşam farkı 21,5%'ye (Duncan 2018) ve 3036 adım/güne (Amagasa 2019) ulaştı. — [Duncan et al., 2018](https://doi.org/10.1080/02640414.2017.1409855); [Amagasa et al., 2019](https://doi.org/10.2196/10418)
- Godet/uygulama mağazası: Google Fit API'leri 2026 sonunda desteklenmeyi bırakıyor; yeni entegrasyon Health Connect'e yapılmalı. — [Health Connect overview](https://developer.android.com/health-connect)

### Inferences
- Kullanıcıya açıkça şu üç sınır söylenmelidir: (1) telefon yanında değilse adım sayılamaz, (2) yavaş yürüyüş ve bisiklet/bel çantası dışı yerleşimler hata artırır, (3) telefon ile saat aynı anda kullanılıyorsa kaynak çakışması olabilir; uygulama tek bir kaynağı gösterir.
- "Doğruluk %X" ifadesi yerine koşul bazlı ifade ("normal tempolu yürüyüşte tipik olarak birkaç yüzde; serbest yaşamda telefonsuz geçen saatler nedeniyle daha düşük") daha dürüsttür.
- Test stratejisi: cihaz modeli × yerleşim × hız matrisi oluşturup kendi uygulamanızı video/manuel sayıma karşı Bland–Altman ile doğrulayın; literatürdeki cihaz farkı (Beltrán-Carrillo 2019) bunu zorunlu kılar.

### Gaps
- NeoWell'in mevcut adım sayma mimarisi/kaynak seçimi bu araştırmada incelenmedi; somut kod önerisi verilmedi (görev kapsamı dışı).
- Capacitor ekosisteminde Health Connect + TYPE_STEP_COUNTER birleştirmesini ele alan hakemli bir çalışma bulunamadı; resmî Android dokümanları temel alındı.
- Kullanıcıya hata payı gösteren tüketici uygulamalarının (Samsung Health, Google Fit) güncel doğruluk iddialarına dair 2025–2026 birincil ölçüm bulunamadı.
