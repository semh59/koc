# Dalga 2 (madde 8-12): kod düzeyinde uygulama analizi

Tarih: 2026-10-10. Kod: `main`, 9b7c0d4. Yöntem: kod gerçekten okundu (`dosya:satır`), "yok" iddiaları grep ile sınandı, dış kaynaklar bu oturumda açıldı. Kod değiştirilmedi, commit atılmadı.

## 0. Karar özeti

| # | Madde | Karar | Tek satır neden |
|---|---|---|---|
| 8 | Birleşik hekim raporu | DEĞİŞTİR | Fikir doğru; mevcut haftalık çizici 30/90 gün için taşar, yeni sayfa düzeni gerekir; PDF'te "yorum yok" ilkesi tahlil okunun işaretiyle çelişir (karar gerekir). |
| 11 | Ramazan modu | DEĞİŞTİR | Saat hesabı cihazda mümkün ve ölçüldü (±1 dk); ama başlangıç tarihi otomatik olamaz, sert bayrakta mod kapalı, ilaç saati dokunulmaz, S.fast kullanılmaz. |
| 12 | Haftalık hareket kılavuzu kartı | DEĞİŞTİR | "Tempolu dakika" ayrımı kodda yok ve kadans eşiği 60+ için doğrulanmamış; kart mevcut spor dakikası + kuvvet günü ile sınırlanmalı; denge satırı içerik olmadan eklenmez. |

RED çıkan madde yok; alt özellik RED'leri ilgili bölümlerde (11: ilaç saati kaydırma, otomatik Hicri başlangıç).

## 0.1 Çelişkiler (rapor ve kod arasında)

1. **Madde 12 / hareket-spor Ö3**: raporda "salon süresi tempolu dakikaya girmez". Kodda haftalık spor toplamı `sum("exercise",...)` salon antrenmanını da sayıyor (`main/03-screens.js:118`; salon bitince `gLogExercise` bir `exercise` kaydı yazıyor, `gym.js:557-559`). Aynı ekranda iki farklı "haftalık dakika" çıkardı. Ayrıca raporun önerdiği `Motion.moves()` API'si yok: `modules/motion/index.js` yalnız `Data.privacy.push` içeriyor (1 satır).
2. **Madde 8 / saglik Ö1 test (c) "PDF'te hiçbir eşik/renk işareti yok"**: mevcut tahlil PDF'i "▲ Raporda yazan aralığın üstünde" yazıyor (`labs/lablib.js:342`, `drawPage`). Birleşik rapora aynı çizim alınırsa test kırılır. Bkz. 8.5.
3. **Madde 8 / kullanilabilirlik Ö3**: "ilaç uyumu zaten rapora girer (`roadmap.md:34`)". Doğrulanamadı (`dogrulama.md` 2.7); gerçek kaynak `weeklylib.js:52-55`, yalnız 7 gün.
4. **Madde 11 / beslenme Ö1**: "fren başlatmayı engellemez" ifadesi `roadmap.md` C maddesiyle çelişiyor; `dogrulama.md` aynı sonuca vardı. Bu analizde çelişki giderildi (11.3).
7. Satır kayması: beslenme.md `habitlib.js:28` `fastState` diyor; fiilen `habitlib.js:24-27`. Önemsiz.

---

## Madde 8: Birleşik hekim raporu

### 8.1 İddianın yeniden doğrulanması
- Bugün dört ayrı giriş: `main/03-screens.js:96` (`reportRows`): Son 7 gün, Tansiyon, Şeker, Tahlil. Doğrulandı.
- Yedi gün raporu `WeeklyLib.build(D,endDay,days=7,...)` zaten `days` parametresi alıyor (`weeklylib.js:19`), ama `drawPage` tek sayfa ve her gün için 52 px'lik satır çiziyor (`weeklylib.js:80-90`, `ROW=52`, sayfa yüksekliği `Algo.PAGE.h=1754`, `algo.js:303`). 30 gün = 1560 px tablo; başlık+özet (~190+7*44) ile sığmaz. Yani "dönem seçici" yalnız parametre değil, yeni yerleşim ister.
- Tansiyon/şeker raporu çok sayfalı ve dönem seçmeli (7/14/30/90, `vitalsui.js:166-168`); sayfalama `VitalsLib.paginate` (`vitalslib.js:120-125`). Tahlil raporu dönem seçmez, son değer + grafik bloğu (`lablib.js:~310`, BLOCK=250).
- PDF = canvas JPEG'leri (`shareui.js:5-11`, `LabLib.buildPdf`): metin seçilemez. Bu sınır kalır (rapor altına CSV önerisi zaten var: `privacyui.js:41`).
- Ek bulgu: `homeAvg(rows,endDay,days)` pencere parametresi alır (`vitalslib.js:78`), 90 gün de çalışır.

### 8.2 Değişecek dosyalar ve modül sınırı
- Yeni `www/modules/insights/doctorlib.js` (saf, DOM yok, `WeeklyLib` kalıbı): `build(D,{from,to,questions,sections})` + `plan(data)` (sayfa dağılımı) + `drawPage(ctx,page,info)`. Mevcut `VitalsLib.reportRows/homeAvg/gStats/drawChart`, `MedLib.adherence`, `LabLib.series/rangeText/fmtN` çağrılır; lib-lib çağrısı serbest (`weeklylib.js:5`, `boundary.test.js:1-14` yalnız `S.<alan>` yakalar).
- Yeni `www/modules/insights/doctorui.js` (sheet + `canvasPdf` + `sharePdf`; `weeklyui.js` kalıbı). Veri yalnız API'den: `Log.all()`, `Vitals.all()`, `Meds.meds()/log()`, `Habits.sleep()/mood()` hazır; **eksik:** tahlil için `Labs.all()` (şimdi yalnız `Labs.latest`, `labs/index.js:3`). `S.labs` doğrudan okunursa `boundary.test.js` kırılır (insights, labs'ın sahibi değil).
- `www/index.html`: iki `<script>` satırı (weekly satırlarının yanına, 64 ve 77 civarı). `main/03-screens.js:96`: dört satırın yerine/yanına tek "Hekime hazırlan" satırı (eski dört satır "Ayrı raporlar" altında kalabilir; silmek mevcut e2e/app testlerini kırar: `app.test.js:689,2435`).
- `docs/boundary-map.md` otomatik üretilir: `node scripts/boundary-map.js` (insights dosya sayısı artar, S alanı tablosu değişmez).

### 8.3 Şema, kalıcı anahtar, yedek, `clean*`
- Zorunlu kalıcı veri yok. İsteğe bağlı: `settings.lastVisit` (gün, "son görüşme"): `DEF.settings` (`01-core.js:47`) + `DAY_KEYS` (`01-core.js:74`) satırına eklenir; `cleanSettings` (`01-core.js:75-84`) `dayOk` ile temizler, yedeğe `S` içinde girer (`backupui.js:7` tüm `S`'yi şifreler), geri yüklemede `buildState` aynı temizleyiciyi çalıştırır. Başka `clean*` değişmez.
- "Sorularım" metni kalıcı saklanmaz (PDF üretilince biter); aksi halde yeni alan + `cleanSettings` uzunluk sınırı + yedek testi gerekir. Önerilen: saklama yok.
- Yeni ağ yok, yeni izin yok.

### 8.4 Kullanıcı akışı (60 yaş)
1. Trend > "Daha fazla ölçüm" > **Hekime hazırlan** (tek satır, alt yazı "Tek PDF, yorum içermez").
2. Sayfa açılır: "Hangi dönem?" iki büyük düğme: **Son 30 gün** (seçili) / **Son 90 gün**. Altında "Son görüşmemden beri" (yalnız `lastVisit` varsa).
3. "Hekime sormak istediklerin" 5 kutu, hepsi boş ve isteğe bağlı, 140 karakter sınırı; ayrıntılı bölüm seçimi "Gelişmiş" katlanır bölümünde (tansiyon, şeker, ilaç uyumu, uyku/ruh hali, tahlil; kapalı modüller zaten yok sayılır).
4. **PDF hazırla** > paylaşım ekranı. Bitince "Görüşme tarihi bugün olsun mu?" evet/hayır (yalnız `lastVisit`).
- Metin taslağı: Başlık "Hekime hazırlan". Gövde: "Seçtiğin dönemdeki kayıtların tek PDF'te toplanır. Kayıtlar olduğu gibi yazılır; yorum ve değerlendirme yoktur. PDF şifresizdir, paylaştığın yere gider." PDF alt notu: "Kullanıcının kendi kayıtlarından derlenmiştir. Yorum içermez, tanı ve tedavi yerine geçmez. Bu değerleri hekiminle değerlendir." (mevcut `vitalslib.js:164` cümlesiyle aynı).
- Sayfa 1 başlığında **eksik gün sayısı**: "Tansiyon: 21 günün 9'unda ölçüm var" (saglik Ö1 riski: yanlış/eksik veri hekime gider).

### 8.5 Kenar durumlar ve risk
- Boş modül: bölüm "kayıt yok" yazar (sayfa boş çıkmaz). Tüm bölümler boşsa mevcut kalıp: toast "Bu dönemde rapor için kayıt yok" (`weeklyui.js:5`).
- Büyük veri: 90 gün tansiyon ~360 satır ≈ 8-9 sayfa canvas JPEG; her sayfa 1240x1754. Bellek: `canvasPdf` tüm sayfaları aynı anda tutar (`shareui.js:6`). Ölçüm gerekir; öneri: en çok 12 sayfa, aşılırsa yalnız günlük ortalama tablosu, ham satırlar kırpılır ve PDF'te yazılır.
- Tahlil bölümü kararı (SAHİBİNE KALAN): (a) yalnız değer + "Raporda yazan aralık: 70 - 100" metni, ▲/▼ yok (öneri; "yorum yok" ilkesiyle ve `legal-questions.md` §5 ile tutarlı) ya da (b) mevcut işaretli çizim. (a) seçilirse tahlil PDF'iyle tutarsız olur ama risk azalır.
- Hukuk/Play: `legal-questions.md` §5 "doktor raporu" adlandırmasını zaten soru olarak işaretlemiş; yeni düğme adı "Hekime hazırlan" bu soruyu büyütmez ama yanıt gelmeden "rapor" kelimesi artırılmamalı. Play: yorum yok, eşik yok (`play-data-safety.md` karar 4). Kaynak: Google Play Health Content politikası (`support.google.com/googleplay/android-developer/answer/16679511`, saglik.md alıntısı; dogrulama.md doğruladı).
- İlaç adları PDF'e yazılmaz (yalnız uyum %, `weeklylib.js:52-55` kalıbı); `medShowName` gizliliğiyle uyumlu. Ad listesi isteniyorsa "Gelişmiş" altında açık seçenek ve ad gizliyse çıkmaz.
- JPEG PDF erişilebilir değil (ekran okuyucu okuyamaz); ilk sürümde CSV yolu mevcut.

### 8.6 Kabul koşulları = testler
- `scripts/doctor.test.js` (yeni, saf lib): (a) 30 günlük sentetik veride tansiyon ortalaması `VitalsLib.homeAvg` ile, ilaç uyumu `MedLib.adherence` ile birebir; (b) bölüm boşsa "kayıt yok" satırı ve sayfa sayısı; (c) PDF metin kaynağında yasaklı sözcük taraması ("yüksek", "düşük", "normal", "risk", "iyi", "kötü") ve renk işareti çağrısı yok; (d) 5'ten fazla soru kırpılır; (e) `plan()` hiçbir satırı sayfa dışına koymaz (satır başı y <= RH-FOOT).
- `scripts/app.test.js` eklemesi (`app.test.js:689-696` kalıbı): düğme görünür, PDF `%PDF-` ile başlar, `numPages` beklenen, dosya adı `neowell-hekim-YYYY-MM-DD.pdf` (not: `cacheClean` regex'i `neowell-.+\.pdf` ile kapsıyor, `shareui.js:16`), kapalı modül bölümü yok.
- `scripts/boundary.test.js` değişmeden geçer; `scripts/data.test.js`'e `lastVisit` yedek tur testi (yalnız bu alan eklenirse).
- e2e: `senior.spec.js` kontrol sayısı eşiği (Daha fazla: 16, `kullanilabilirlik-gizlilik.md` tablosu) aşılmamalı; yeni satır katlanır bölüm içinde.

### 8.7 İş büyüklüğü
Orta. Gerekçe: çizim parçaları hazır ama sayfa yerleşimi (bölüm başına yükseklik hesabı) ve çok bölümlü sayfalama yeni; tahmini 300-400 satır kod + 120 satır test. En riskli kısım bellek ve sayfa taşması.

### 8.8 Yapılmaması için neden
Yok. Düşük risk, yüksek değer. Şart: "doktor raporu" adlandırma sorusu hukukçuya gitmeden yeni metin eklenmemeli; tahlil işareti kararı verilmeli.

---

## Madde 11: Ramazan modu

### 11.1 İddianın yeniden doğrulanması
- Kodda Ramazan/imsak/iftar yok: `rg -i "ramazan|iftar|sahur|imsak" www` boş (beslenme.md aynı sonuç).
- Mevcut oruç: sabit planlar 14/16/18/20 (`habitlib.js:4`), `S.fast={plan,t0,log}` (`habitlib.js:9-13`); başlatma `fastGo` (`habitui.js:34-43`). Kural: sert bayrakta başlatma kapalı (`habitui.js:25,37`), 18+ saatlik planlarda tek seferlik ek onay (`LONG_PLAN=18`).
- Bildirim: hatırlatma 11 `fastBlock` ile kurulmuyor (`05-notifications.js:44` `r.id===11&&fastBlock`), süren orucun bitiş bildirimi 9100 de (`:54`). Her bildirim günü tek tek "one-shot" alarm olarak 30 gün ileri kuruluyor (`:44-52`, `SCHED_DAYS=30`), dolayısıyla her gün için farklı saat verilebilir.
- Risk freni `Algo.riskFlags` (`algo.js:117-130`): **sert** = 18 yaş altı, yeme bozukluğu işareti, hamilelik/emzirme, BMI<18,5 ya da hedef BMI<18,5; **yumuşak** = sağlık notu, ilaç kaydı, son 90 günde şeker/tansiyon ölçümü (30 gün "Hekimime danıştım" ile kalkar). `roadmap.md:72` bunları belgeliyor.
- Pratik sonuç (rapora girmemiş): ilaç kullanan ya da tansiyon ölçümü kayıtlı bir 60 yaşındaki kullanıcıda **yumuşak** frende `block` dolu; yani Ramazan modunda geri sayım ve bildirim "Hekimime danıştım" onayı olmadan açılmamalı. Bu çoğu hedef kullanıcıyı kapsar.

### 11.2 Saat hesabı: cihazda, ağsız, ölçüldü
**Algoritma**: Güneşin konumu için düşük duyarlıklı (NOAA/Meeus tipi) denklemler: günün juliyen gününden boylam, eğim (declination) ve zaman denklemi; her vakit için saat açısı `H = acos((sin(-h) - sin(lat) sin(dec)) / (cos(lat) cos(dec)))`, 5 tekrar yineleme. İmsak = güneş ufkun 18° altında (sabah), yatsı 17° (gerekmez). Akşam/iftar = gün batımı (h=0,833°) + 8 dk.
**Kaynak/doğrulama**: Diyanet'in açıları 18° imsak ve 17° yatsı (Diyanet'e atfedilen açıklama, `praytimes.net` ve `takvim.com.tr` sonuçları ikincil; Adhan kütüphanesi `Turkey` yöntemi: `CalculationParameters('Turkey',18,17)` ve `sunrise:-7, dhuhr:5, asr:4, maghrib:7`, `github.com/batoulapps/adhan-js/src/CalculationMethod.ts`, 2026-10-10). Bu oturumda kendi hesabımı Diyanet verisinin kamusal aynasıyla (`ezanvakti.emushaf.net/vakitler/{ilceId}`, Diyanet verisi; resmi sayfa değil) karşılaştırdım: 6 il merkezi (Ankara, İstanbul, İzmir, Erzurum, Kars, Edirne), her biri 32 gün (6 Ekim - 6 Kasım 2026 dönemi): **imsak farkı -1..+1 dk** (Ankara ve Erzurum 0..0), **akşam = hesaplanan gün batımı + 7..8 dk** (sonra +8 ile fark -1..0 dk), yatsı -2..0 dk. Betik: oturum kapsamında yazıldı, repoda yok.
**Sınırlar (dürüst)**:
1. Yalnız Ekim-Kasım 2026 ölçüldü. Ramazan 2027 (Şubat-Mart civarı) için Diyanet verisi bu oturumda yoktu; mevsim bağımlılığı **doğrulanmadı**. Uygulama öncesi Diyanet'in yayımlanmış Ramazan imsakiyesiyle ±2 dk testi zorunlu.
2. Koordinat tablosu (81 il merkezi enlem/boylam) repoda yok; kaynak gerekir (ör. TÜİK/Wikipedia/GeoNames, lisansı kontrol). İlçe farkı Diyanet'te ayrı satır; il merkeziyle ilçe arasındaki dakika farkı ölçülemedi (API oturum içinde sınırladı), DOĞRULANAMADI. Doğu-batı geniş illerde (Erzurum, Van) birkaç dk bekleniyor; çözüm: kullanıcıya -5..+5 dk "düzeltme" alanı ve metinde "yaklaşık".
3. Rakım/refraksiyon farkı Diyanet'in kendi tablosundan farklı olabilir; "camide ya da Diyanet takviminde yazanla karşılaştır" uyarısı şart.
4. Dini bir vakit ilanı değil, hesaplanmış yaklaşık değer: uygulama "imsak/iftar vakti budur" hükmü vermez.

**Başlangıç tarihi otomatik olamaz**: Aynı gün için `Intl.DateTimeFormat('en-u-ca-<takvim>')` takvimleri 1 gün farklı çıktı (Node/ICU, 2027-02-07: `islamic-umalqura` 8/30/1448, `islamic-civil` 8/29/1448, `islamic` 9/1/1448; 2027-02-08'de üçü de 9/1). Diyanet kendi takvimini ilan eder (beslenme.md: 8 Şubat 2027, haber siteleri, DOĞRULANAMADI) ve Chrome 60 WebView'de bu takvimlerin bulunup bulunmadığı cihazda sınanmadı. Sonuç: mod kullanıcı tarafından elle açılır ve kapatılır; "otomatik başla/bitir" YOK.

### 11.3 Orucun risk freniyle etkileşimi (kural)
- **Sert bayrak**: Ramazan modu açılamaz. Ayarda satır pasif; açıklama: "Bu mod, oruç tutmanın sana uygun olmayabileceği bir işaret (yaş, hamilelik, yeme düzeni, düşük kilo) olduğu için kapalı. Oruç tutmayı düşünüyorsan önce hekimine danış." İmsak/iftar saatleri de gösterilmez (geri sayım ve hatırlatma yok; en fazla bu bilgi satırı). Gerekçe: `roadmap.md:72` ve `dogrulama.md` 4.2 sonucu; yeme bozukluğunda sayaç/geri sayım tetikleyici olabilir (kaynak: Play Health Content "hekime danış" şartı, `support.google.com/googleplay/android-developer/answer/16679511`; uygulamanın kendi `Algo.riskFlags` gerekçesi).
- **Yumuşak bayrak** (ilaç, tansiyon/şeker kaydı, sağlık notu): `riskok` ("Hekimime danıştım", 30 gün, `main/07-actions.js:46`) olmadan geri sayım ve bildirimler kurulmaz; mod açılabilir ama imsak/iftar satırı da onaydan önce gösterilmez (tutarlılık için karar; istenirse yalnız satır serbest bırakılabilir). Onay sonrası geri sayım+bildirim açılır. `risk().block` zaten kaynak (`habitui.js:25`, `05-notifications.js:42`); yeni mantık yazılmaz.
- İlk açılışta mevcut `fastInfo` bilgilendirmesi (`habitui.js:48-52`, diyabet/insülin/hamilelik/18 altı) gösterilir ve `fastInfoOk` onayı ister; Ramazan'da aynı kapıdan geçer, onay yeniden yazılmaz.
- Diyabet ve ilaç: IDF-DAR Ramazan kılavuzu, oruç öncesi değerlendirme önerir (6-8 hafta önce) ve yüksek riskli grupları sınıflar (Diabetes Res Clin Pract 2017;126:303-316, PubMed 28347497; özet düzeyinde okundu, tam metin okunmadı). Uygulama bu sınıflamayı YAPMAZ; yalnız metinde "hekimine danış" der. Şeker/tansiyon kaydı olan kullanıcı zaten yumuşak bayrakla onay kapısından geçer.
- **RED alt özellik**: ilaç hatırlatma saatlerini sahur/iftara kaydırma ya da önerme. Doz zamanı tıbbi karardır; ilaç alarmlarına dokunulmaz. Metne tek cümle: "İlaç saatlerini hekimine sormadan değiştirme."
- Mevcut `S.fast` ile ilişki: Ramazan modu `S.fast`'i KULLANMAZ. `cleanFast` 14/16/18/20 dışını 16'ya çeviriyor (`habitlib.js:12`); beslenme.md'nin `fast.mode:"ramazan"` önerisi gereksiz ve `fast.log` geçmişini kirletir. Ramazan günlük geri sayımı kalıcı veri değil, anlık hesap.

### 11.4 Değişecek dosyalar ve modül sınırı
- Yeni `www/modules/habits/ramadanlib.js` (saf: güneş hesabı, `times(day,lat,lon,adjMin)`, koordinat tablosu `CITIES` 81 satır ≈ 3 KB) ve `ramadanui.js` (Bugün satırı, ayar satırı, sheet). Oruç `habits` modülünde olduğundan aynı klasör doğal; `S.settings` çekirdeğin.
- `main/01-core.js`: `DEF.settings` + `ramOn` (bool), `ramCity` (RANGES `[0,81,true]`, 0 = seçilmedi), `ramAdj` (`[-9,9,true]`; `ZEROOK`'a 0 için), `ramFrom` (`DAY_KEYS`'e, otomatik kapanma için). `cleanSettings` bool/aralık/gün döngüleri (`01-core.js:76-83`) bunları otomatik temizler; ek `clean*` yazılmaz.
- `main/05-notifications.js`: `scheduleReminders` içinde `if(ramOn&&!fastBlock)` ile imsak-45 dk (sahur) ve iftar-5 dk bildirimi; yeni kimlikler 9200+gün; `keep` kümesine alınmaz (her seferinde iptal-yeniden kurma mevcut akışta). Alarm bütçesi `MedLib.BUDGET` ortak; 30 gün x 2 = 60 ek alarm, ilaç ağırlıklı kullanıcıda en uzak gün düşer (kabul, kod zaten nearest-first).
- `main/03-screens.js` Bugün: `habitRow`/`fastTodo` yanına tek satır; `modules.js` değişmez (yeni S anahtarı yok, hepsi `settings`).
- Su bölme: yalnız metin ("Su hedefini iftar ile sahur arasında içebilirsin"); hedefi değiştirmez (`waterMl` aynı). Öğün etiketi (Kahvaltı/Akşam yerine Sahur/İftar) v1'de YOK: `LogLib.mealOf` saat aralığına bağlı (`loglib.js:85`: 05-11 kahvaltı, 16-21 akşam; sahur 04:00 civarı "atıştırmalık" çıkar), anahtar eklemek `MEALS`, `cleanEntries`, `MEAL_KEYS`, CSV'yi etkiler. İstenirse v2: etiket yeniden adlandırma yalnız görünümde.
- Yeni izin yok: konum izni gereksiz (il listesi). Manifestte `ACCESS_FINE_LOCATION` var ama kullanılmaz (beslenme.md doğru).
- Play: bu mod sağlık uygulaması beyanını değiştirmez; "hekime danış" metni uygulama içinde mevcut. Dini içerik beyanı Data safety'yi etkilemez (yeni veri yok).

### 11.5 Kullanıcı akışı (60 yaş) ve metin
1. Ayarlar > Modüller > **Ramazan modu** anahtarı (kapalı başlar). Sert bayrakta satır pasif, açıklama yukarıdaki.
2. Açınca (yumuşak bayrakta önce mevcut "Hekimime danıştım" kapısı): "Hangi ildesin?" tek liste (arama kutusu, 81 il); sonra isteğe bağlı "Saat farkı" (-9..+9 dk, varsayılan 0, "Camideki saatle uyuşmuyorsa ayarla").
3. Bugün ekranında tek kart, büyük yazı: **"İftara 2 sa 10 dk"** (gündüz), **"Sahura 1 sa 20 dk"** (geceleyin, imsaktan önce); altında soluk: "İmsak 05:32 · İftar 18:50 · yaklaşık".
4. İsteğe bağlı iki hatırlatma anahtarı: "Sahur hatırlat (imsaktan 45 dk önce)", "İftar hatırlat". Varsayılan kapalı.
5. Kapatma: aynı anahtar. Otomatik kapanma: açıldıktan 31 gün sonra "Ramazan bitti mi? Modu kapatalım mı?" sorusu (`ramFrom`).
- Metinler: Anahtar altı "İmsak ve iftar saatlerini ilin için hesaplar. Yaklaşık değerdir, resmî takvimle karşılaştır." Bilgi kutusu: "Oruç tutmak sana uygun olmayabilir: hamilelik, emzirme, diyabet, ilaç kullanımı, yeme düzeni sorunu ya da düşük kilo varsa önce hekimine danış. Baş dönmesi, halsizlik ya da çarpıntı olursa orucu bırak ve hekimine danış. İlaç saatlerini hekimine sormadan değiştirme." Uygulama oruç tutmayı teşvik etmez ifadesi bilgi satırına: "NeoWell oruç tutmayı önermez; tutan kişi için saat bilgisi verir."

### 11.6 Kenar durumlar
- Gece yarısını aşan geri sayım ("iftara" -> "sahura"): imsak ile iftar arası gündüz = oruç penceresi; iftar-imsak arası gece. Yarın imsakı için ertesi günün hesabı gerekir.
- Yaz saati: Türkiye 2016'dan beri kalıcı UTC+3. Saat dilimi telefondan değil sabit +3 ile hesaplanmalı; kullanıcı yurt dışındaysa (il listesi yalnız TR) saatler yanlış. Telefon saat dilimi +3 değilse karta "Bu hesap Türkiye saatine göredir" notu (`Intl.DateTimeFormat().resolvedOptions().timeZone` Chrome 60'ta var; cihazda doğrulanmadı).
- Saat/tarih elle değişirse hesap yeniden yapılır (anlık).
- Kutup/yüksek enlem: gerekmez (TR enlemlerinde `|c|<=1` hep sağlanır; test ile 36-42° için doğrulanır).
- Ramazan günü aşırı uzun/kısa: Türkiye'de Şubat 2027 gündüz yaklaşık 12,5-13,5 saat; yaz Ramazanlarında 16-17 saate çıkar. Bu yüzden `LONG_PLAN` mantığı (18 saat) burada işlemez; yaz Ramazanı için ek uyarı: gündüz süresi 16 saati aşarsa "Gündüz bu yıl uzun; hekimine danış" satırı (eşik sezgisel, kaynaksız, ayarlanabilir sabit).
- Süren normal oruç (S.fast.t0) varken Ramazan modu açılırsa: önce biten, çakışma yok (`fastToggle` kalıbı: "Önce orucu bitir").

### 11.7 Kabul koşulları = testler
- `scripts/prayer.test.js` (yeni, saf): (a) 6 il x 31 gün Diyanet fixture'ı (bu oturumda alınan veri JSON olarak `scripts/fixtures/` altına konur; kaynak URL ve erişim tarihi dosya başında): imsak |fark| <= 2 dk, iftar <= 2 dk; (b) **Ramazan 2027 imsakiyesi** yayımlandığında 3 il için aynı test (mevsim doğrulaması; bu olmadan mod yayımlanmaz); (c) `ramAdj` toplanır; (d) 36-42° enlemde NaN yok.
- `scripts/risk.test.js` eklemesi: sert bayrakta `ramOn` temizleyiciden sonra bile bildirim listesi boş ve satır pasif; yumuşak bayrakta onay yokken bildirim yok, onaydan sonra var; `riskClearedAt` 30 gün sonunda tekrar kapanır.
- `scripts/data.test.js`/`backup.test.js`: yeni 4 ayar yedek turundan geçer; aralık dışı `ramCity` 0'a düşer; `S.fast` değişmez.
- `scripts/habit.test.js`: 14/16/18/20 planları ve `cleanFast` aynen (mod kapalıyken regresyon yok).
- `app.test.js`: kart metni biçimi, mod kapanınca kart yok; `scripts/android.test.js`: yeni izin eklenmedi.
- Telefonda (kullanıcı): bildirim saatleri il takvimiyle uyuşuyor mu.

### 11.8 İş büyüklüğü
Orta-büyük. Gerekçe: saf hesap ~60 satır ve ölçüldü; asıl iş koordinat tablosunun kaynaklı hazırlanması, bildirim kurulumu, iki ekran, risk freni testleri, mevsim doğrulaması (dış veri beklemeli). Tahmini 350-450 satır + 150 satır test + fixture.

### 11.9 Yapılmaması için neden / RED önerisi
Mod kendisi RED değil; ama **şart bağlı**: (1) Ramazan 2027 Diyanet imsakiyesiyle ±2 dk doğrulama yapılmadan yayınlanmaz, (2) sert bayrakta kapalı, (3) hekime-danış metni hukukçu/hekim gözünden geçmeden (roadmap'te "oruç bilgilendirmesi hekim/hukukçu gözünden geçmedi" açık maddesi, `roadmap.md` Güvenlik freni "Açık" satırı) yayına çıkmaz. Rakip kıyasına dayanan "büyük fark" iddiası kullanılmaz (dogrulama.md 4.1: Türkçe/İslami uygulamalar taranmadı). Yapılmayacaklar: otomatik Hicri başlangıç, ilaç saati kaydırma, "oruç açma/iftar menüsü kalori hedefi", kilo-oruç ilişkisi gösterimi.

---

## Madde 12: Haftalık hareket kılavuzu kartı

### 12.1 İddianın yeniden doğrulanması
- WHO sayıları: yetişkin "at least 150-300 min of moderate-intensity aerobic physical activity" ya da "75-150 min vigorous" ya da eşdeğer birleşim; kas güçlendirme "2 or more days a week"; 65+ için "varied multicomponent physical activity that emphasises functional balance and strength training ... 3 or more days a week"; kısıtlı kişi için "according to their abilities" (Bull ve ark., Br J Sports Med 2020, `pmc.ncbi.nlm.nih.gov/articles/PMC7719906/`, 2026-10-10, metin ilk 100.000 karakter okundu). Kaynak üzerinden doğrulandı. WHO bilgi notu sayfası bu ayrıntıları vermiyor (aynı gün denendi); kart kaynağı olarak PMC makalesi gösterilmeli.
- Mevcut hareket verisi: haftalık spor dakikası `sum("exercise",...)` (`03-screens.js:118`), `sportWeek` hedef (`01-core.js:47`, aralık 10-3000). **Bu toplam salon antrenmanını da içeriyor** (`gym.js:557-559`) ve yoğunluk ayrımı yok. Algılanan yürüyüş/koşu (`S.moves`) bu toplama girmiyor, yalnız kcal'e (`algo.js:224-235`).
- Kuvvet günü sayacı yok: `grep -rn "strengthDays|kuvvet gün" www` boş (hareket-spor ile aynı).
- Kardiyo kayıtları `ck` alanlı `exercise` girişleri (`cardiolib.js:3-4,32`); kadans eşiği 100 adım/dk kaynağı CADENCE-Adults yalnız 41-60 yaş (hareket-spor DOĞRULANAMADI 8, dogrulama.md 3). Hedef kullanıcımız 60+ olduğundan yoğunluk sınıflaması kanıtsız.
- Ek bulgu: rehberli akışlar da `gLogExercise` ile `exercise` kaydı yazıyor (`guideui.js:120`, ısınma hariç `!gd.meta.warm`); yani Esneme/Tabata akışı "spor dakikası"na giriyor. "Kuvvet günü" tanımı bu yüzden egzersiz kategorisine (`c:"g"`, `exlib.js:3`) bakmalı, her antrenmana değil.

### 12.2 Değişen kapsam
Kart yalnız: (1) **Spor süresi** `X / sportWeek dk` (mevcut sayı, aynı kaynak; yeni "tempolu" iddiası yok), (2) **Kuvvet günü** `Y / 2` (S.workouts'tan). 65 yaş ve üstü için üçüncü "denge ve kuvvet" satırı **eklenmez** (kütüphanede denge içeriği yok, hareket-spor Ö4 yapılmadı; kullanıcıya takip edemeyeceği hedef vermek 60+ için yanıltıcı). Bunun yerine 65+ için bilgi cümlesi: "65 yaş üstü için kılavuz, haftada 3 gün denge ve kuvvet çalışmasını da önerir." (kaynaklı, hedef çubuğu değil.)
WHO 150-300 aralığı ile `sportWeek` (varsayılan 150) uyumlu; kullanıcı hedefi değiştirmişse (ör. 90 dk) kart kendi hedefini gösterir, "kılavuz 150" ayrı gösterilmez.

### 12.3 Değişecek dosyalar ve sınır
- Yeni `www/modules/insights/activitylib.js` (saf): `weekMove({entries,workouts,from,to,exCat})` -> `{min, days, strengthDays}`. Kuvvet günü = `w.t1!=null`, gün `from..to` içinde, ve o antrenmanda `c==="g"` olan egzersizlerde toplam >= 3 çalışma seti (`gSetOk`, ısınma hariç; eşik sezgisel, kaynaksız, ayarlanabilir sabit). Egzersiz kategorisi `gEx(id).c` salon modülünde; saf lib'e `exCat` fonksiyonu enjekte edilir (`Gym` API'si).
- `modules/gym/index.js`: `Gym.workouts()` zaten var (`index.js:12-14`); kategori için `Gym.cat(id)` eklenir (1 satır). `S.moves` gerekmediği için `Motion` API'si yok.
- Kart çizimi: `main/03-screens.js` Trend "Hareket" sekmesi (`:125`, `cardioCard()` yanına) ve "Daha fazla ölçüm" içindeki haftalık spor satırı (`:135`) bu kartı gösterir. Bugün'e eklenmez (ekran kalabalığı; `senior.spec.js` kontrol sayısı).
- Sınır haritası: `S.workouts` yalnız `Gym` API'siyle okunur; `boundary.test.js` geçer.

### 12.4 Şema, yedek
Yeni veri yok, yeni ayar yok (kuvvet gün hedefi 2 sabit; kullanıcı ayarı gerekmez). Hesap her çizimde yeniden yapılır. Yedek/`clean*` etkilenmez.

### 12.5 Kullanıcı akışı ve metin
Trend > Hareket sekmesinde iki satırlı kart, ilerleme çubuğu ve sayı birlikte (renk tek başına anlam taşımaz):
- "Bu hafta spor: **95 / 150 dk**"
- "Kuvvet çalışması: **1 / 2 gün**"
- Soluk alt not: "Genel kılavuz (WHO): haftada 150-300 dk orta tempolu hareket ve 2 gün kuvvet çalışması. Kişisel tavsiye değil; bir rahatsızlığın varsa hekimine danış." 65+ ise ek cümle (12.2).
- Hiç kayıt yoksa: "Bu hafta henüz spor kaydı yok." (davet cümlesi, ilerleme çubuğu yok.)
- Hedef dolunca tebrik yazısı konmaz (yargı yok); yalnız çubuk dolar.
- Yargı kelimesi yasak: "yeterli", "yetersiz", "riskli".

### 12.6 Kenar durumlar ve risk
- Çift sayım: yok (tek `exercise` toplamı). Algılanan `moves` v1'de hesaba girmez; kartta "Telefonun algıladığı yürüyüşler bu süreye eklenmez" cümlesi YAZILMALI, yoksa kullanıcı 10.000 adım atıp "0 dk" görür ve şaşırır. Adım kartı ayrıdır (Trend Hareket sekmesi `miniBars`).
- Yoğunluk bilgisi yok: metin "orta tempolu" demez; "bu hafta spor" der ve WHO alt notu "orta tempolu" kavramını kullanıcıya bırakır. Bu bilinçli taviz: kılavuz ile kart birebir eşleşmez (yoğun egzersiz yarım sayılır, gerçekte 75-150).
- Salon süresi: antrenman süresi dinlenme dahil; "dk" şişkin olabilir. Kabul edilen yaklaşıklık; metin "yaklaşık".
- Hukuk/Play: genel kılavuz karşılaştırması, tanı/tedavi yok; Play Health Content / izin politikası (`support.google.com/googleplay/android-developer/answer/12991134`, hareket-spor bölüm 1) tıbbi cihaz sınırı uyarısı: "yeterli/yetersiz sağlık hükmü yok", yukarıdaki not. Kronik hastalıkta WHO "abilities" cümlesi nedeniyle kart zorlayıcı dil kullanmaz.
- Yeni izin yok.

### 12.7 Kabul koşulları = testler
- `scripts/activity.test.js` (yeni, saf): (a) 3 antrenman günü, biri yalnız esneme (c:"s") ve biri 2 çalışma seti -> kuvvet günü 1; (b) iki antrenman aynı gün -> 1 gün; (c) ısınma setleri sayılmaz; (d) `exercise` kayıtları toplamı `sum("exercise")` ile birebir (salon dahil); (e) hafta penceresi son 7 gün, bugün dahil (`weeklylib` ile aynı); (f) boş hafta -> davet cümlesi.
- `app.test.js` (`:2435` kalıbı): kart Trend Hareket sekmesinde görünür; yasaklı sözcük taraması; 65+ ayarlıyken ek cümle, 50'de yok; yaş girilmemişse 65+ cümlesi yok.
- `e2e/senior.spec.js` ve `access.spec.js`: ek sayfa kontrol sayısı eşiği aşmaz, 44 px ve axe temiz.

### 12.8 İş büyüklüğü
Küçük-orta (lib ~40 satır, kart ~30 satır, test ~70 satır). hareket-spor "orta" demişti; tempolu/çift sayım/yaş satırları çıkınca küçülüyor.

### 12.9 Yapılmaması için neden
Raporun orijinal biçimiyle (tempolu dakika + denge satırı) YAPILMAMALI: sayısal doğruluk iddiası kodla desteklenmiyor ve 60+ için kadans eşiği kanıtsız. Daraltılmış biçimiyle UYGULA. Yenilik iddiası kullanılmaz (aerobik hedef Google Fit/Garmin'de var, hareket-spor tablosu).

---

## Ek: çapraz bağımlılıklar ve sıralama önerisi
1. Madde 10, Dalga 1 #1 ile aynı PR'da (ortak `Egress`).

3. Madde 8 ve 12 `insights/` klasöründe bağımsız; madde 12 için `Gym.cat` tek ortak dokunuş.
4. Madde 11 en son (dış veri beklemeli: Ramazan 2027 imsakiyesi, koordinat kaynağı, hekim/hukukçu metni).

## DOĞRULANAMADI (bu raporda)
1. Ramazan 2027 için hesabın Diyanet imsakiyesiyle uyumu (yalnız Ekim-Kasım 2026 ölçüldü).
2. İl merkezi ile ilçe arasındaki dakika farkı (API oturum içinde sınırladı).
3. Chrome 60 WebView'de `Intl` İslam takvimleri (kullanılmıyor, yalnız kararı destekledi).
4. Diyanet 1 Ramazan 2027 tarihi (yalnız ikincil).
6. 90 günlük çok sayfalı canvas PDF'in cihazdaki bellek davranışı.
7. IDF-DAR kılavuzunun tam metni (özet düzeyinde okundu; sınıflama uygulamaya alınmadı).
8. Yerleşik Diyanet açıklamalarının birincil kaynağı (praytimes.net/takvim.com.tr ikincil); açı değerleri ayrıca Adhan kütüphanesi ve ölçümle desteklendi.
