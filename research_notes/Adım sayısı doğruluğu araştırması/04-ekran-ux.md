# Adım ekranı UX ve bilgi tasarımı araştırması (360px ekran + 4x2 widget)

> Not: Bu notlar bir rapor yazarı tarafından sentezlenecek. Kaynaklar mümkün olduğunca birincil (resmî yardım sayfaları, standartlar, hakemli makaleler) olacak şekilde seçildi. "Öneri (çıkarım)" ile işaretlenen maddeler tasarım önerisidir, kanıt değildir; gerekçesi kaynakla desteklenir. Eksik kanıtlar "Gaps" altında açıkça belirtilmiştir.

## 1. Rakip uygulama desenleri (2025-2026)

### Takeaway
Önde gelen uygulamalar ham adım sayısını tek başına göstermek yerine bir **hedef bağlamı** (halka/çubuk/yüzde), **yan metrikler** (mesafe, aktif dakika/kalori, katlar) ve **geçmiş gezinmesi** (gün/hafta/ay, eğilim) ile birlikte sunar; "bugün" ile geçmiş arasında geçiş genellikle halkaya/dokunma noktasına dokunarak veya sekmelerle yapılır.

### Cited Findings
- **Google Health (Google Fit'in yerini alan uygulama):** Telefondaki düşük güçlü adım sensörleri adım, mesafe ve yakılan kaloriyi izler; uygulama açıldığında veri otomatik senkronize olur, giriş yapılmadığında adım izlenmez; telefonun konumu adım sayısını etkilemez. Telefon son 7 günü (bugün dâhil) her zaman saklar; internet bağlantısı olmadan haftalarca veri birikir. — [Google Health Yardım: Track your steps](https://support.google.com/googlehealth/answer/14236404?hl=en)
- **Google Health mesafe ve kalori yöntemi açıklaması:** Mesafe **adım uzunluğu tahminiyle** hesaplanır (varsayılan olarak boy ve cinsiyet kullanılır; kullanıcı adım uzunluğunu düzeltebilir); kalori, boy/kilo/yaş/cinsiyetten hesaplanan **BMR** üzerinden tahmin edilir. — [Google Health Yardım (aynı sayfa)](https://support.google.com/googlehealth/answer/14236404?hl=en)
- **Google Health ana ekran kapsamı (resmî yardım metni, ürün anlatımı/pazarlama niteliğinde):** Fitness sekmesinde "son aktiviteler", günlük adımlar ve haftalık kardiyo yükü gibi eğilimler, ayrıca arkadaşlarla/toplulukla sıralama (leaderboard) bulunur. — [Google Health Yardım: Track your health and fitness goals](https://support.google.com/googlehealth/answer/14236914?hl=en); bu ifadeler **pazarlama/ürün tanıtımıdır, etkinlik kanıtı değildir**.
- **Google Health saatlik adım grafiği:** 5.02 sürümünde "Hourly Activity" (saatlik adım grafiği) günlük adım hedefi yanında yeniden eklendi. — [Digital Trends (ikincil kaynak, resmî değil)](https://www.digitaltrends.com/phones/google-healths-latest-update-brings-back-hourly-activity-and-naps/)
- **Google Fit mağaza metni (pazarlama):** "Heart Points ve Steps hedefindeki günlük ilerlemeyi görün; hedeflere sürekli ulaşıyorsanız zorlamak için hedefleri kolayca ayarlayın." — [Google Play: Google Fit](https://play.google.com/store/apps/details?id=com.google.android.apps.fitness&hl=en-US) — **pazarlama metni**.
- **Google Fit API'leri 2026 sonuna kadar destekleniyor**; yeni geliştirme için Health Connect / Google Health API öneriliyor. — [Android Developers: Fit migration guide](https://developer.android.com/health-and-fitness/health-connect/migration/fit)
- **Samsung Health (resmî destek):** "Daily activity" izleyicisi yürüme/koşu süreleri, yakılan kalori ve mesafeyi tek yerde gösterir; "Steps" izleyicisi **günlük, haftalık ve aylık** adım sayısını gösterir ve ana ekrandan kaldırılamaz (yeniden sıralanabilir). Saatte hedef belirleme "Settings" üzerinden yapılır; "Together" arkadaşlarla haftalık adım karşılaştırması sağlar. — [Samsung Destek: Use and manage trackers in Samsung Health](https://www.samsung.com/us/support/answer/ANS10001351/)
- **Samsung Health ekran yapısı (kullanıcı raporu, resmî değil):** Steps ekranında "Track" ve "Trend" sekmeleri; Trend'de Günler/haftalar/aylar seçimi ile ortalama günlük adım, mesafe ve kalori görünür. — [Samsung Community](https://eu.community.samsung.com/t5/mobile-apps-services/summary-or-view-of-mileage-distance/td-p/1535260)
- **Apple Fitness (resmî kılavuz):** Özet ekranı halkalar, eğilimler, tamamlanan antrenmanlar ve ödülleri gösterir; iPhone'da taşınırken hareket sensörleri adım, mesafe, tırmanılan katları izler ve **aktif kaloriyi tahmin eder**. Kırmızı Move halkası aktif kalori, yeşil Exercise halkası tempolu aktivite dakikası, mavi Stand halkası saatte en az 1 dakika ayağa kalkma gösterir; **halka üst üste bindiğinde hedef aşılmış** olur; halkaya dokunmak günün detayını açar. Summary'de "Step Count" ve "Step Distance" alanları ayrı dokunma noktalarıdır; Trends son 90 günü son 365 günle karşılaştırır ve yukarı/aşağı ok gösterir. Ana ekran/kilit ekran widget'ı mevcuttur. — [Apple iPhone Kılavuzu: See your activity summary in Fitness](https://support.apple.com/guide/iphone/see-your-activity-summary-iph4c34a8a95/ios)
- **Apple Health veri kaynağı yönetimi:** Uygulamalar için sağlık kategorileri açılıp kapatılabilir; Fitness Tracking kapalıysa Health adım verisi izlemeyebilir. — [Apple Destek: Manage Health data](https://support.apple.com/en-us/108779)
- **Fitbit, Garmin, Strava, Withings:** Arama sonuçlarında yalnızca **entegrasyon/senkronizasyon** belgelerine ulaşıldı (ör. Strava–Withings, Strava–Apple Health, Garmin–Apple Health); birincil "günlük adım ekranı" düzeni belgesi bulunamadı. — [Strava–Withings](https://support.strava.com/en-us/articles/15401713-withings-and-strava); [Strava–Apple Health](https://support.strava.com/en-us/articles/15402024-apple-health-and-strava); [Garmin–Apple Health](https://support.garmin.com/en-US/?faq=lK5FPB9iPF5PXFkIpFlFPA)
- **Türkçe yerel uygulamalar** (ör. yerel adım sayar/health uygulamaları) için güvenilir, güncel ekran belgesi bulunamadı; mağaza açıklamaları pazarlama niteliğinde ve ekran düzeni hakkında güvenilir değil.

### Inferences
- **Öneri (çıkarım): Ekranı üç katmanlı kurun — (1) bugün + hedef, (2) bağlam metrikleri, (3) geçmiş/eğilim.** Apple'ın "halka → gün detayı → ayrı adım/mesafe alanları → Trends" akışı ve Samsung'un günlük/haftalık/aylık Steps görünümü bu hiyerarşiyi destekler ([Apple](https://support.apple.com/guide/iphone/see-your-activity-summary-iph4c34a8a95/ios); [Samsung](https://www.samsung.com/us/support/answer/ANS10001351/)).
- **Öneri (çıkarım): "Bugün" varsayılan görünüm olsun; geçmişe gitmek için takvim/süreç sekmeleri (Gün/Hafta/Ay) ve geri ok kullanılabilir.** Google Health'in saatlik grafik + günlük hedef birleşimi ve Apple'ın halkaya dokunup tarih seçme akışı buna örnektir ([Digital Trends](https://www.digitaltrends.com/phones/google-healths-latest-update-brings-back-hourly-activity-and-naps/); [Apple](https://support.apple.com/guide/iphone/see-your-activity-summary-iph4c34a8a95/ios)).
- **Öneri (çıkarım): Sosyal sıralama (leaderboard), seri (streak) ve "ödül" öğelerini varsayılan açma; gizlilik-öncelikli, ticari olmayan uygulamada bunlar isteğe bağlı ve kapalı başlasın.** Google'ın sıralama özelliği ürün/pazarlama anlatımıdır, etkililiğe dair kanıt değildir ([Google Health Yardım](https://support.google.com/googlehealth/answer/14236914?hl=en)); iç motivasyon lehine bulgu için bkz. Bölüm 3.
- **Öneri (çıkarım): Hedefi düzenlenebilir tutun, ancak "daha zor hedef" telkinini nötr ifade edin** ("Hedefini değiştir" → "Hedef: 8.000 adım · Düzenle"); Google Fit'in "hedefleri ayarla" yaklaşımı pazarlama diliyle de olsa kullanıcı kontrolünü gösterir ([Google Play](https://play.google.com/store/apps/details?id=com.google.android.apps.fitness&hl=en-US)).

### Gaps
- Fitbit, Garmin, Strava, Withings için birincil kaynaklardan güncel ekran düzeni/screenshots doğrulanamadı; yalnızca entegrasyon belgeleri bulundu. Bu uygulamaların "ana adım ekranı"nın birebir düzeni hakkında iddia ileri sürülmemeli.
- Türkçe yerel uygulamalar için güvenilir kaynak yok; raporda "bulunamadı" olarak geçmelidir.
- Google Health'in 7 günlük yerel saklama süresi dışında "eski veri" sunum kuralları (ör. 8. gün ne olur) resmî kaynakta detaylandırılmamış.

## 2. Adım sayısının güvenilirliği ve bağlama

### Takeaway
Güven, ham sayıyı **hedef, kişisel başlangıç baselines'ı, mesafe/aktif dakika/kalori ve tahmin yöntemi** ile bağlamlandırarak ve belirsizliği açıkça etiketleyerek artar; büyük uygulamalar mesafe/kaloriyi "tahmin" olarak açıklar ve ölçüm farklarını kullanıcıya tanımlar.

### Cited Findings
- **Mesafe ve kalori tahmindir:** Google Health mesafeyi adım uzunluğundan (boy/cinsiyet varsayılanı; kullanıcı düzeltmesi mümkün), kaloriyi BMR'den tahmin eder ve "mesafe tahmini doğru değilse adım uzunluğunu ayarla" der. — [Google Health Yardım](https://support.google.com/googlehealth/answer/14236404?hl=en)
- **Apple da kaloriyi "tahmin eder"** ve ölçümü "iPhone'u taşıdığınızda hareket sensörleri izler" diye açıklar; üçüncü taraf antrenmanlar halkalara katkıda bulunur. — [Apple Kılavuzu](https://support.apple.com/guide/iphone/see-your-activity-summary-iph4c34a8a95/ios)
- **Cihazlar arası sayım farkı resmî olarak kabul edilir:** Samsung, adım sayıları uyuşmuyorsa "All steps" seçeneğini, telefon–saat bağlantısını ve uygulama güncelliğini kontrol etmeyi önerir. — [Samsung Knowledge: Step Tracker](https://content.samsungknowledge.com/tip/10093/en-US/index.html?locale=en)
- **Tıbbi olmayan veri uyarısı:** SamsungHealth belgelerinde "toplanan bilgiler hastalığı tanılamak, tedavi etmek, hafifletmek veya önlemek için değildir" uyarısı bulunur. — [Samsung Destek](https://www.samsung.com/us/support/answer/ANS10001351/)
- **Bağlam > tek sayı (korelasyonel kanıt):** JAMA 2020 (NHANES, 40+ yaş) özetinde daha fazla günlük adım daha düşük tüm nedenli ölümle anlamlı biçimde ilişkilidir; **toplam adıma göre düzeltilince adım yoğunluğunun (cadence) ölümle anlamlı ilişkisi bulunmamıştır.** — [JAMA 2020 özeti](https://jamanetwork.com/journals/jama/article-abstract/2763292) (arama sonucu özeti; tam metin erişilemedi)
- **Kanıt çelişkisi notu:** Daha sonraki bir JACC 2023 çalışmasının özetinde "orta/yüksek kadansın düşük kadansa göre ek ölüm avantajı" ifadesi yer alır; bu, JAMA 2020'nin "toplam adıma göre düzeltme sonrası yoğunluk bulgusu yok" sonucuyla gerginlik gösterir. — [JACC 2023](https://www.jacc.org/doi/10.1016/j.jacc.2023.07.029) — raporda çelişki olarak sunulmalı, tek taraf seçilmemelidir.
- **Düzenli günler önemli olabilir:** JAMA Internal Medicine 2023 kohort çalışması "haftada kaç gün önerilen adım sayısına ulaşıldı" sorusunu inceler; özetinde özellikle **8.000+ günlük adım**ın daha düşük ölümle ilişkilendiği belirtilir. — [PMC10051082](https://pmc.ncbi.nlm.nih.gov/articles/PMC10051082/)
- **Hedefe göre ölçek:** 2025 meta-analizinde 7.000 adım, 2.000 adıma göre daha düşük riskle ilişkilidir ve yazarlar bunu "pratik halk sağlığı hedefi" olarak önerir; hedef, tek başına bir sayı değil karşılaştırma bağlamıdır. — [ACC özeti](https://www.acc.org/Latest-in-Cardiology/Journal-Scans/2025/07/30/13/38/How-Many-Steps-a-Day); [PubMed 40713949](https://pubmed.ncbi.nlm.nih.gov/40713949/)

### Inferences
- **Öneri (çıkarım): Adım sayısını asla yalnız göstermeyin.** Her zaman "7.842 / 8.000 adım" veya "Hedefin %98'i · 158 adım kaldı" biçiminde hedefle birlikte verin; hedef yoksa "son 7 gün ortalaması 6.910" gibi kişisel baseline kullanın. Gerekçe: büyük uygulamaların hedef + eğilim deseni ([Apple](https://support.apple.com/guide/iphone/see-your-activity-summary-iph4c34a8a95/ios); [Samsung](https://www.samsung.com/us/support/answer/ANS10001351/)) ve adım–sağlık ilişkisinin doz-yanıt niteliği ([ACC](https://www.acc.org/Latest-in-Cardiology/Journal-Scans/2025/07/30/13/38/How-Many-Steps-a-Day)).
- **Öneri (çıkarım): Yan metrikleri "tahmini" etiketiyle gösterin:** "Mesafe ~5,8 km (adım uzunluğu tahmini)", "Aktif ~42 dk", "~310 kcal (tahmini)". Google ve Apple'ın kendi yöntem açıklamaları bu şeffaflığı zaten yapar ([Google](https://support.google.com/googlehealth/answer/14236404?hl=en); [Apple](https://support.apple.com/guide/iphone/see-your-activity-summary-iph4c34a8a95/ios)).
- **Öneri (çıkarım): Kadansı "daha iyi/ daha kötü" diye puanlamayın.** Kanıtlar çelişkili olduğu için cadence bilgisini nötr bir bağlam olarak (ör. "ortalama 96 adım/dk yürüyüş") sunun veya göstermeyin ([JAMA](https://jamanetwork.com/journals/jama/article-abstract/2763292) vs [JACC](https://www.jacc.org/doi/10.1016/j.jacc.2023.07.029)).
- **Öneri (çıkarım): Cihaz/sensör değişimlerinde veriyi "tahmini, cihaz farkı olabilir" diye nitelendirin; tıbbi iddiadan kaçının.** — [Samsung Knowledge](https://content.samsungknowledge.com/tip/10093/en-US/index.html?locale=en); [Samsung Destek uyarısı](https://www.samsung.com/us/support/answer/ANS10001351/)

### Gaps
- "Veriler hatalı olabilir" biçiminde **doğrudan adım verisi uyarısı** metnine büyük uygulamaların resmî yardım sayfalarında rastlanmadı; mesafe/kalori tahmin uyarısı ve cihaz farkı açıklaması dolaylı örneklerdir.
- Kişisel baseline ("kendi ortalamanıza göre") karşılaştırmasını kullanan bir rakip uygulama belgesi bulunamadı; Apple'ın 90 gün vs 365 gün eğilim karşılaştırması en yakın örnektir.
- Bu uygulamaların sensör kapalıyken gösterdiği ekran görüntüsü/metni belgelenemedi.

## 3. Hedef belirleme araştırması (10.000 vs 7.000-8.000, yaşlılar, kademeli artış)

### Takeaway
10.000 adım, fitness uygulamalarının yaygınlaştırdığı **geleneksel/hedef pazarlama eşiğidir**; 2025 meta-analizinde yaklaşık **7.000 adım** tüm incelenen sonuçlarda risk azalmasıyla ilişkili ve "pratik hedef" olarak önerilmiştir. Kademeli, özerk hedef belirleme yaşlı yetişkinlerde olumlu bulgular verir.

### Cited Findings
- **2025 Lancet Public Health meta-analizi (Ding D, Nguyen B, Nau T, et al.; DOI 10.1016/S2468-2667(25)00164-1):** 57 çalışma/35 kohort tarama, 31 çalışma/34 kohort meta-analiz. 2.000 adıma kıyasla 7.000 adım: kardiyovasküler hastalık insidansında **%25**, KV ölümde **%47**, tüm nedenli ölümde **%47** daha düşük riskle ilişkili. KV insidansı için dönüm noktası **7.802 adım**, yaşlı yetişkinlerde yaklaşık **5.400 adım**; KV ölüm için yaklaşık **5.500 adım**. 7.000'den sonra bazı sonuçlarda risk **plato** çizer. Yazarların ifadesi: "Yaklaşık 7.000 adım/gün incelenen tüm sonuçlarda risk azalmasıyla ilişkili ve pratik bir niceliksel halk sağlığı hedefi olabilir." — [ACC Journal Scan](https://www.acc.org/Latest-in-Cardiology/Journal-Scans/2025/07/30/13/38/How-Many-Steps-a-Day); [PubMed 40713949](https://pubmed.ncbi.nlm.nih.gov/40713949/)
- **Gözlemsel tasarım uyarısı:** Bu çalışmalar cihazla ölçülmüş adım ile sonuçlar arasındaki **ilişkiyi** inceler; 7.000 adımın nedensel "eşik" olduğu anlamına gelmez. — [ACC aynı özet; çalışma yöntemi: prospektif kohortlar](https://www.acc.org/Latest-in-Cardiology/Journal-Scans/2025/07/30/13/38/How-Many-Steps-a-Day)
- **10.000 eşiğinin kökeni pazarlama/uzlaşı:** JAMA haber özeti 10.000 adımı "fitness takipçileri tarafından tanıtılan resmî olmayan kıstas" olarak niteler; ACC özeti 7.000'i "önceden övülen 10.000'den daha gerçekçi hedef" olarak sunar. — [JAMA haber özeti](https://jamanetwork.com/journals/jama/article-abstract/2837830); [ACC](https://www.acc.org/Latest-in-Cardiology/Journal-Scans/2025/07/30/13/38/How-Many-Steps-a-Day)
- **Yaş farkı:** Aynı meta-analizde KV insidansı dönüm noktası genç yetişkinlerde aynı kalırken **yaşlı yetişkinlerde ~5.400 adıma kayar** — tek hedefin herkese uymadığına dair kanıt. — [ACC](https://www.acc.org/Latest-in-Cardiology/Journal-Scans/2025/07/30/13/38/How-Many-Steps-a-Day)
- **Düzenli tekrar:** JAMA Internal Medicine 2023 kohortunda özellikle 8.000+ adıma düzenli ulaşmanın ölümle ilişkisi incelenmiştir. — [PMC10051082](https://pmc.ncbi.nlm.nih.gov/articles/PMC10051082/)
- **Kademeli hedef (yaşlı yetişkinler):** 2024/2025'te yayımlanan bir çalışmanın özeti, "kademeli hedef belirleme (step-by-step goal-setting) içeren giyilebilir aktivite izleyicinin yaşlı yetişkinlerde fiziksel aktiviteyi ve sarkopeni göstergelerini iyileştirmede etkili bir yaklaşım olduğu" sonucunu bildirir; davranış değişikliği teknikleri önerilir. — [PubMed 39486024](https://pubmed.ncbi.nlm.nih.gov/39486024/) (arama özeti; tam metin erişilemedi)
- **Özerklik/iç motivasyon:** MOVEAGE-ACT çalışmasında aktif yaşlıların fiziksel aktivite uygulamasında belirlediği hedefler çoğunlukla **özerk ve içsel** motivasyonluydu; uygulamaların spesifik hedef **amaçları** belirlemeye teşvik etmesinin sahiplenme ve katılımı artırabileceği ifade edilir. — [Maynooth University / MOVEAGE-ACT](https://mural.maynoothuniversity.ie/id/eprint/21479/); [ScienceDirect](https://www.sciencedirect.com/science/article/pii/S2211335522003916)
- **Hedef artışı ürün dili:** Google Fit mağaza açıklaması, hedefe sürekli ulaşan kullanıcıya "zorlamak için hedefleri ayarlamayı" önerir — pazarlama metnidir, araştırma kanıtı değildir. — [Google Play](https://play.google.com/store/apps/details?id=com.google.android.apps.fitness&hl=en-US)

### Inferences
- **Öneri (çıkarım): Varsayılan hedef 7.000-8.000 aralığında olsun; 10.000 "önerilen varsayılan" olarak sunulmasın.** Kullanıcı hedefi değiştirebilsin; arayüzde "10.000 adım yaygın bir gelenektir; araştırmalar ~7.000'den itibaren fayda gösteriyor" gibi kısa, tarafsız bir bilgi kutusu bulunsun. — [ACC](https://www.acc.org/Latest-in-Cardiology/Journal-Scans/2025/07/30/13/38/How-Many-Steps-a-Day); [JAMA haber](https://jamanetwork.com/journals/jama/article-abstract/2837830)
- **Öneri (çıkarım): Hedefi otomatik yükseltmeyin; "kademeli artış" kullanıcı onayıyla, küçük adımlarla (ör. +500) ve geri alınabilir olsun.** Kademeli hedefleme olumlu bulgu verir ([PubMed 39486024](https://pubmed.ncbi.nlm.nih.gov/39486024/)), özerk hedef belirleme iç motivasyonu destekler ([MOVEAGE-ACT](https://mural.maynoothuniversity.ie/id/eprint/21479/)).
- **Öneri (çıkarım): Hedefe ulaşıldığında nötr, bilgilendirici bir durum gösterin** ("Hedefe ulaşıldı · 8.240 adım") ve ekstra adımı "fazla/eksik" diye etiketlemeyin; Apple'ın "üst üste binen halka = hedef aşıldı" yaklaşımı nötr bir örnektir. — [Apple Kılavuzu](https://support.apple.com/guide/iphone/see-your-activity-summary-iph4c34a8a95/ios)
- **Öneri (çıkarım): Yaşlı kullanıcılar için tek bir sabit eşik yerine kişiselleştirilmiş, daha düşük hedef seçenekleri sunun** (yaş grubuna göre eşik kayması bulgusu). — [ACC](https://www.acc.org/Latest-in-Cardiology/Journal-Scans/2025/07/30/13/38/How-Many-Steps-a-Day)

### Gaps
- JAMA 2020 için tam metin erişilemedi (403); yalnızca özet arama sonucu doğrulandı. Yaşa göre kesin eşik sayılarını rapora **eklemeyin**.
- 2022 Lancet meta-analizi (PubMed 35247352) için sayısal sonuçlar erişilemedi; yalnızca varlığı doğrulandı.
- "Hedefe ulaşamama"nın motivasyon/kırılganlık üzerine etkisini ölçen, bu uygulamaya doğrudan uygulanabilir bir deney bulunamadı; suçluluk içermeyen dil önerisi kanıttan çok tasarım ilkesidir.

## 4. Erişilebilirlik (WCAG 2.2 / Material / TalkBack)

### Takeaway
Büyük sayılar ve grafikler **metin eşdeğeri**, yeterli kontrast ve en az 24x24 CSS px (tercihen 48x48 dp) dokunma alanıyla desteklenmeli; renk tek başına bilgi taşımamalı, otomatik güncellenen içerik durdurulabilmelidir.

### Cited Findings
- **WCAG 2.2 (W3C Recommendation, 12 Aralık 2024)** ilgili başarı ölçütleri: 1.1.1 Non-text Content (A); 1.3.1 Info and Relationships (A); 1.4.1 Use of Color (A); 1.4.3 Contrast (Minimum) (AA): normal metin **4.5:1**, büyük metin **3:1**; 1.4.4 Resize Text (AA) **%200**; 1.4.10 Reflow (AA) **320 CSS px**; 1.4.11 Non-text Contrast (AA) UI bileşenleri ve grafik nesneleri için **3:1**; 1.4.12 Text Spacing (AA); 2.2.2 Pause, Stop, Hide (A) otomatik güncellenen içerik için durdurma/kontrol; 2.5.5 Target Size (Enhanced) (AAA) **44x44 CSS px**; 2.5.7 Dragging Movements (AA); 2.5.8 Target Size (Minimum) (AA, yeni) **24x24 CSS px** (veya eşdeğer boşluk kuralı); 4.1.2 Name, Role, Value (A); 4.1.3 Status Messages (A). — [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- **Material/Android dokunma alanı:** Dokunma hedefleri en az **48x48 dp** olmalı; bu yaklaşık **9 mm** fiziksel boyuta karşılık gelir, önerilen aralık **7-10 mm**; çoğu durumda aralarında 8dp boşluk olmalı. — [Material Design: Metrics & keylines](https://m1.material.io/layout/metrics-keylines.html); [Android Accessibility Help](https://support.google.com/accessibility/android/answer/7101858?hl=en-GB)
- **Material Design 3 erişilebilirlik yaklaşımı:** Target size rehberi, göremeyen veya küçük hedefleri dokunamayan kullanıcılar için geçerlidir; tasarım görsel UI'dan metin tabanlı, doğrusal bir deneyime çevrilmelidir (renk ve kontrast gezinmeyi destekler). — [Material Design 3: Accessibility designing](https://m3.material.io/foundations/designing/structure)
- **WCAG görsel olmayan içerik kuralı:** Grafik/bar/halka gibi içerik eşdeğer metin alternatifiyle sunulmalı; renk tek başına ayırt edici araç olmamalı. — [WCAG 1.1.1 ve 1.4.1](https://www.w3.org/TR/WCAG22/)

### Inferences
- **Öneri (çıkarım): İlerleme halkasının yanında her zaman sayısal metin ve yüzde bulunsun.** TalkBack için örnek etiket: *"Günlük adım hedefi 8.000, 7.842 adım, yüzde 98"*. Halka yalnızca dekorasyon olsun; bilgi metinde de mevcut olsun. — [WCAG 1.1.1 / 1.4.1 / 4.1.2](https://www.w3.org/TR/WCAG22/)
- **Öneri (çıkarım): Saatlik bar grafiği için eşdeğer metin/erışılabilir liste sunun** (ör. "Her bar bir saati gösterir; 09:00 620 adım, 10:00 1.180 adım…" veya "Grafik verisi tablo olarak aç"); barkodların rengi tek başına anlam taşımasın, "hedef üzeri / hedef altı / veri yok" ayrıca metin veya şekil ile belirlensin. — [WCAG 1.1.1 / 1.4.1 / 1.4.11](https://www.w3.org/TR/WCAG22/)
- **Öneri (çıkarım): Tüm dokunma hedefleri (tarih okları, Gün/Hafta/Ay sekmeleri, hedef düzenle) en az 48x48 dp olsun; 360px genişlikte 16dp kenar boşluğu + 8dp aralık kullanın.** — [Material/Android 48dp kuralı](https://m1.material.io/layout/metrics-keylines.html); [WCAG 2.5.8](https://www.w3.org/TR/WCAG22/)
- **Öneri (çıkarım): Kullanıcı sistem yazı boyutunu büyütünce (200%) metin kesilmesin; 360dp ekran dikey kaydırmaya izin versin, yatay kaydırma gerektirmesin; renk kontrastı 4.5:1 / 3:1 eşiğini karşılasın.** — [WCAG 1.4.3 / 1.4.4 / 1.4.10 / 1.4.11](https://www.w3.org/TR/WCAG22/)
- **Öneri (çıkarım): Otomatik güncellenen "canlı adım" sayacı için duraklatma yoksa güncellemeyi yavaş tutun; ekran okuyucuya status message olarak yalnızca önemli geçişleri (hedefe ulaşma, veri kesintisi) bildirin.** — [WCAG 2.2.2 / 4.1.3](https://www.w3.org/TR/WCAG22/)

### Gaps
- WCAG'ın grafikler için özel bir "progress ring contentDescription" örneği bulunamadı; öneriler 1.1.1/4.1.2'den çıkarılmıştır.
- Jetpack Compose + TalkBack ile özel çizilmiş (Canvas) grafikler için resmî örnek/kılavuz bu taramada elde edilmedi; uygulamada `contentDescription` veya `clearAndSetSemantics` doğrulaması ayrıca test edilmelidir.
- Türkçe TalkBack telaffuzu (ör. "7.842" okunuşu, "adım" birimi) için özel rehber bulunamadı.

## 5. Android widget kısıtları (4x2, glanceability, Android 12+)

### Takeaway
Widget "at-a-glance" bilgi parçasıdır: ana içerik uygulamada, widget'ta özet ve uygulamaya dönüş bağlantısı olur; yatay kaydırma yoktur, yalnızca dokunma ve dikey kaydırma desteklenir; Android 12+ boyut kısıtları ve duyarlı düzenler önerilir.

### Cited Findings
- **Widget türleri ve kullanım:** Information widget'lar önemli veriyi ve zaman içindeki değişimi gösterir; dokunmak genellikle uygulamada ilgili detay ekranını açar. Widget "bilgi atıştırmalığı", uygulama ise "tam yemektir"; uygulama her zaman widget'tan daha fazla detay göstermelidir. — [Android Developers: App widgets overview](https://developer.android.com/develop/ui/views/appwidgets/overview)
- **Gestüler:** Widget'larda yalnızca **dokunma** ve **dikey kaydırma** kullanılabilir; yatay kaydırma ana ekran gezinmesine aittir. — [Android Developers: App widgets overview](https://developer.android.com/develop/ui/views/appwidgets/overview)
- **Boyut ve yeniden boyutlandırma:** Güncel örnekler 3x2 (küçük), 5x2 (orta), 5x4 (büyük) boyutlardadır; küçük boyutta yalnızca temel bilgi, büyüdükçe bağlam eklenir. Cihazlar arası hücre boyutu/aralığı değiştiği için **kesit (bucket) bazlı planlama** önerilir; sistem dp aralığı bildirir. Android 12'den itibaren hedef hücre boyutu, maksimum boyut, duyarlı düzen (responsive layout) ve kesin boyut düzenleri (exact-size layouts) desteklenir. — [Android Developers: App widgets overview](https://developer.android.com/develop/ui/views/appwidgets/overview)
- **Widget kontrol listesi:** Az ve bakılabilir bilgi; doğru widget türü; içeriğin farklı boyutlara uyarlanması; yön/c ihazdan bağımsız esneklik; gerekirse kullanıcı yapılandırması. — [Android Developers: Widget design checklist](https://developer.android.com/develop/ui/views/appwidgets/overview)
- **Android 12+ davranışı:** CheckBox/Switch/RadioButton ile durumlu davranış desteklenir, ancak widget **stateless** kalır; durum uygulamada saklanır ve değişim olayları kaydedilir; `RemoteViews.setCompoundButtonChecked` ile açıkça durum atanmalıdır. Android 12+ için `res/layout-v31`, önceki sürümler için varsayılan `res/layout` önerilir. — [Android Developers: Create a basic app widget](https://developer.android.com/develop/ui/views/appwidgets)
- **Güncelleme kısıtları:** Bitmap'ler sistem belleği sınırındadır (6 × genişlik × yükseklik bayt; Android 17 değişikliği); `AppWidgetProvider.onReceive/onUpdate` içinden foreground service başlatılmamalı, `WorkManager` kullanılmalı; Jetpack Glance (Compose) önerilen yaklaşımdır. — [Android Developers: App widgets](https://developer.android.com/develop/ui/views/appwidgets)
- **Widget yapılandırması:** Android 12'den itibaren varsayılan yapılandırma verilebilir ve kullanıcı sonradan yeniden yapılandırabilir; Android 11 ve altında yapılandırma aktivitesi her eklemede açılır. — [Android Developers: App widgets](https://developer.android.com/develop/ui/views/appwidgets)

### Inferences
- **Öneri (çıkarım): 4x2 widget için yalnızca 4 öğe koyun — (1) büyük "7.842 adım", (2) hedef oranı/çubuk "8.000'in %98'i", (3) tazelik satırı "Son veri 14:32 · tahmini", (4) uygulamaya açma dokunma alanı.** Android belgelerindeki 3x2 örnek en küçük bilgi yoğunluğunu, 5x2 ise ek bağlamı gösterir; 4x2 bu iki kova arasındadır ([Android overview](https://developer.android.com/develop/ui/views/appwidgets/overview)).
- **Öneri (çıkarım): Widget'ta yatay kaydırmalı saatlik grafik veya çoklu metrik koymayın** — yatay geste ana ekran tarafından kullanılır ve widget stateless'tir ([Android overview](https://developer.android.com/develop/ui/views/appwidgets/overview); [App widgets](https://developer.android.com/develop/ui/views/appwidgets)).
- **Öneri (çıkarım): Tıklama tüm widget'ı "Bugün" ekranına götürsün; "hedefi düzenle" gibi ikincil eylem uygulamada olsun.** Bu, information widget'ın dokunma → detay ekranı desenidir ([Android overview](https://developer.android.com/develop/ui/views/appwidgets/overview)).
- **Öneri (çıkarım): Android 12+ için `targetCellWidth=4`, `targetCellHeight=2` ve duyarlı düzen tanımlayın; daha küçük dp aralıklarında tazelik satırını gizleyip yalnızca sayı+hedef bırakın.** — [Android overview](https://developer.android.com/develop/ui/views/appwidgets/overview)
- **Öneri (çıkarım): Widget görünümü için kullanıcıya "hedefi değiştir" gibi basit birControl eklemeyin; durum uygulamada tutulmadığı için tutarsızlık riski vardır.** — [Android App widgets](https://developer.android.com/develop/ui/views/appwidgets)
- **Öneri (çıkarım): Güncellemeleri WorkManager ile, düşük sıklıkta planlayın; widget'a büyük bitmap yerine vektör/çizilmiş ilerleme çubuğu koyun.** — [Android App widgets](https://developer.android.com/develop/ui/views/appwidgets)

### Gaps
- Android belgelerinde "4x2" ifadesi bu sayfalarda doğrudan geçmiyor; 4x2 önerisi kullanıcı gereksiniminden gelir, belgelerdeki 3x2/5x2 örneklerinden çıkarılmıştır.
- Farklı launcher'ların 4x2 hücrelerine karşılık gelen gerçek dp değerleri cihaza göre değişir; somut dp değerleri bu kaynaklarda verilmez.
- Glance ile 4x2 özel örnek/kod bulunamadı.

## 6. Veri tazeliği, sensör kapalı ve uyarı yorgunluğu

### Takeaway
Tazelik bilgisi **nötr bir durum etiketi** olarak sunulmalı; sensör kapalı/veri yok durumunda "eksik" suçlaması değil, neyin neden eksik olduğu ve nasıl düzeltileceği kısaça yazılmalı; uyarılar tekrarlanmamalı, kullanıcı kontrol edilebilir olmalıdır.

### Cited Findings
- **Google Health:** Veri uygulama açılınca otomatik senkronize olur, senkronize olmazsa manuel seçenek vardır; giriş yapılmadığında adım izlenmez; telefon son 7 günü saklar, bağlantı yokken veri birikir. — [Google Health Yardım](https://support.google.com/googlehealth/answer/14236404?hl=en)
- **Apple:** Health verileri uygulama bazında kategori izinleriyle yönetilir; Fitness Tracking kapalıysa adım verisi izlenmeyebilir. — [Apple Destek 108779](https://support.apple.com/en-us/108779)
- **Samsung:** Cihazlar arası adım farkının nedenleri resmî olarak listelenir ("All steps" seçeneği, telefon–saat bağlantısı, uygulama güncelliği). — [Samsung Knowledge](https://content.samsungknowledge.com/tip/10093/en-US/index.html?locale=en)
- **Otomatik güncelleme ve durum mesajları:** WCAG 2.2.2 otomatik güncellenen içerik için durdurma/gizleme/sıklık kontrolü ister; 4.1.3 status messages ekran okuyucuya önemli durum değişimlerini bildirmeyi gerektirir; 2.3.3 animation from interactions hareket azaltmayı destekler. — [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- **Widget güncelleme disiplini:** Widget arka planda `onUpdate` içinden foreground service başlatmamalı; `WorkManager` önerilir. — [Android App widgets](https://developer.android.com/develop/ui/views/appwidgets)

### Inferences
- **Öneri (çıkarım): Ekranın üstünde küçük, nötr bir satır:** "Son veri: 14:32 · Tahmini ölçüm" / "Bugünün verisi henüz yok" / "Sensör kapalı — adımlar kaydedilmiyor". Kırmızı alarm, ünlem, "Başarısız" veya tekrarlayan bildirim yok. Gerekçe: tazelik/senkronizasyon bilgisi resmî yardımda nötr bir bilgi olarak sunulur ([Google](https://support.google.com/googlehealth/answer/14236404?hl=en); [Apple](https://support.apple.com/en-us/108779)).
- **Öneri (çıkarım): Bayat veriyi "güncel değil" diye etiketleyin ama sayıyı silmeyin; widget'ta "Son veri 14:32" satırı veri eskiyse görünür kalsın, ölçüm yoksa "—" gösterilsin.** — [Google veri saklama/senkronizasyon](https://support.google.com/googlehealth/answer/14236404?hl=en)
- **Öneri (çıkarım): Sensör kapalıysa tek bir satırda neden + eylem:** "Adım sensörü kapalı · Ayarlardan açın"; kullanıcı kapattıysa tekrar hatırlatma yapmayın. Kullanıcı kontrolü ve durum mesajı ilkeleri: [Apple izin yönetimi](https://support.apple.com/en-us/108779); [WCAG 2.2.2 / 4.1.3](https://www.w3.org/TR/WCAG22/).
- **Öneri (çıkarım): Hedefe ulaşma bildirimi en fazla günde bir kez, kullanıcı açıkça istemedikçe sessiz/sessiz moda saygılı olsun; "bugün 3.000 adım eksik" gibi bildirim gönderilmesin.** Bu, güvenilirlik ve sosyal karşılaştırma bulgularının (Bölüm 2-3) suçlayıcı olmayan uygulamasıdır; doğrudan "notification fatigue" kanıtı bu taramada elde edilmedi (bkz. Gaps).

### Gaps
- "Uyarı yorgunluğu / bildirim yorgunluğu" konusunda hakemli, adım uygulamalarına özgü bir kaynak bu taramada bulunamadı; öneriler erişilebilirlik ilkeleri (WCAG 2.2.2, 4.1.3) ve nötr dil ilkesine dayanır, davranışsal kanıt olarak sunulmamalıdır.
- Sensör kapalı durumunda rakip uygulamaların gösterdiği metin/ekran görüntüsü doğrulanamadı.
- Çok eski (7 günden fazla) verinin nasıl işaretleneceğine dair resmî yönergeler sınırlıdır.

## 7. Somut UI önerileri: 360px Android ekranı ve 4x2 widget

### Takeaway
360dp genişlikte ekran: **başlık/tazelik → büyük adım + hedef → ilerleme (metin eşdeğerli) → 3 bağlam metriği → saatlik barlar → Gün/Hafta/Ay geçişi**; 4x2 widget yalnızca sayı, oran ve tazelik + uygulamaya açma.

### Cited Findings
- Hedefli gösterim, eğilim ve gün detayı: [Apple Fitness Kılavuzu](https://support.apple.com/guide/iphone/see-your-activity-summary-iph4c34a8a95/ios); günlük/haftalık/aylık adım: [Samsung Destek](https://www.samsung.com/us/support/answer/ANS10001351/); saatlik adım + hedef grafiği: [Digital Trends](https://www.digitaltrends.com/phones/google-healths-latest-update-brings-back-hourly-activity-and-naps/); tahmin etiketleri: [Google Health Yardım](https://support.google.com/googlehealth/answer/14236404?hl=en); 7.000 adım hedefi: [ACC/Lancet 2025](https://www.acc.org/Latest-in-Cardiology/Journal-Scans/2025/07/30/13/38/How-Many-Steps-a-Day); erişilebilirlik: [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [Material 48dp](https://m1.material.io/layout/metrics-keylines.html); widget: [Android overview](https://developer.android.com/develop/ui/views/appwidgets/overview).

### Inferences
**Öneri (çıkarım) — 360dp ekran, yukarıdan aşağıya (16dp kenar boşluğu → 328dp içerik):**
1. **Başlık (≈32dp):** "Bugün, 27 Kasım" + sağda küçük durum metni "Son veri 14:32 · tahmini". — [Google tazelik/senkronizasyon](https://support.google.com/googlehealth/answer/14236404?hl=en)
2. **Kahraman alan (≈120dp):** 44-56sp "7.842" + altında 16sp "adım · 8.000 hedefinin %98'i" (veya "158 adım kaldı — hedefe ulaşıldı" durumunda nötr metin). Halka kullanılırsa merkezde aynı sayı tekrarlanır; halka dekorasyondur, TalkBack etiketi: *"7.842 adım, 8.000 hedefinden yüzde 98"*. — [Apple halka + detay](https://support.apple.com/guide/iphone/see-your-activity-summary-iph4c34a8a95/ios); [WCAG 1.1.1 / 4.1.2](https://www.w3.org/TR/WCAG22/)
3. **Bağlam satırı (3 eşit kart, ≈72dp):** "~5,8 km (tahmini mesafe)" · "42 dk aktif" · "~310 kcal (tahmini)". Her biri 48dp dokunma alanıyla detay açar; tahmin ifadesi küçültülmez. — [Google mesafe/kalori yöntemi](https://support.google.com/googlehealth/answer/14236404?hl=en); [Apple aktif kalori tahmini](https://support.apple.com/guide/iphone/see-your-activity-summary-iph4c34a8a95/ios)
4. **Saatlik adım grafiği (≈120dp):** 24 ince çubuk veya 12x2 saatlik gruplar; bugünün saatleri dolu, gelecek saatler açık/gri, veri yok ayrı desenle; dokununca o saatin adım sayısı 12sp etikette görünür; eşdeğer metin/listeye "Grafik verisini tablo olarak gör" bağlantısı. — [Google Health Hourly Activity](https://www.digitaltrends.com/phones/google-healths-latest-update-brings-back-hourly-activity-and-naps/); [WCAG 1.1.1 / 1.4.1](https://www.w3.org/TR/WCAG22/)
5. **Geçiş şeridi (≈48dp):** "Gün · Hafta · Ay" segmentleri (her biri ≥48dp yükseklik) ve tarih okları; hafta görünümünde 7 günlük bar + günlük ortalama, ay görünümünde 30 günlük ısı haritası/bar ve ortalama; bugün her zaman geri dönüş okuyla bir tık ötede. — [Samsung gün/hafta/ay](https://www.samsung.com/us/support/answer/ANS10001351/); [Apple tarih seçimi](https://support.apple.com/guide/iphone/see-your-activity-summary-iph4c34a8a95/ios)
6. **Hedef kartı (katlanabilir):** "Hedef: 8.000 adım · Düzenle" + kısa bilgi: "Araştırmalar ~7.000 adımdan itibaren fayda gösteriyor; 10.000 yaygın bir gelenektir." Kademeli artış kullanıcı onayıyla. — [ACC](https://www.acc.org/Latest-in-Cardiology/Journal-Scans/2025/07/30/13/38/How-Many-Steps-a-Day); [JAMA haber](https://jamanetwork.com/journals/jama/article-abstract/2837830); [PubMed 39486024](https://pubmed.ncbi.nlm.nih.gov/39486024/)
7. **Durum/dil:** "Başarısız", "Dün daha iyiydin", "Seri bozuldu" gibi suçlayıcı metin yok; yerine "Veri yok", "Hedefe ulaşıldı", "Hedefini gözden geçir". — [MOVEAGE-ACT özerklik bulgusu](https://mural.maynoothuniversity.ie/id/eprint/21479/); nötr durum sunumu [Apple](https://support.apple.com/guide/iphone/see-your-activity-summary-iph4c34a8a95/ios)

**Öneri (çıkarım) — 4x2 widget (yaklaşık yerleşim):**
- Satır 1: küçük etiket "Bugün · 27 Kasım" (12sp)
- Satır 2: büyük sayı "7.842 adım" (32-40sp, sistem yazı boyutunu izler)
- Satır 3: ince ilerleme çubuğu + "8.000'in %98'i"
- Satır 4: "Son veri 14:32 · tahmini" (11-12sp, 4.5:1 kontrast)
- Tüm widget tek bir dokunma hedefi → uygulamanın "Bugün" ekranı; alternatif olarak üstteki başlık uygulamaya, gövde detaya gider. Yatay kaydırma, çoklu metrik ve canlı sayaç yok.
- Android 12+ için hedef hücre 4x2; duyarlı düzen: 3x2'ye düşerse tazelik satırı gizlenir, 4x3'e çıkarsa haftalık mini bar eklenir; güncellemeler WorkManager ile; `contentDescription` Türkçe ve sayısal değerleri içerir. — [Android widget kuralları](https://developer.android.com/develop/ui/views/appwidgets/overview); [Android App widgets](https://developer.android.com/develop/ui/views/appwidgets); [WCAG](https://www.w3.org/TR/WCAG22/)

**Öneri (çıkarım) — Türkçe terim sözlüğü (tasarım önerisi):** "adım", "adım hedefi", "mesafe (tahmini)", "aktif dakika", "yakılan kalori (tahmini)", "saatlik adımlar", "son veri", "veri yok", "sensör kapalı", "hedefi düzenle". Sayı-biçimlendirme ve birimler Türkçe yerel ayara (nokta/binlik ayırıcı, km) göre yapılmalıdır.

### Gaps
- 360dp ekran için ölçüler uygulamanın mevcut tasarım sistemi/theme'ine göre uyarlanmalı; bu not evrensel bir pixel değeri değil, erişilebilirlik tabanlı bir öneri sunar.
- Widget'ta gösterilecek "tahmini" ifadesinin 4x2'de okunabilirliği cihaz başına test edilmelidir; gerçek cihaz/screenshot doğrulaması yapılmadı.
- Türkçe yerel uygulamaların görsel dili/beklenen terminolojisi için güvenilir kaynak bulunamadı.
