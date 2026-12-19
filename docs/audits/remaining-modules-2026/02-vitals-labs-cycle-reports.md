# Bağımsız QA Denetim Raporu #2: Vitals, Labs, Cycle, Pulse, Measures & Reports

- **Denetlenen Kapsam:** `www/modules/vitals/`, `www/modules/labs/`, `www/modules/cycle/`, `www/modules/pulse/`, `www/modules/measures/`, `www/modules/data/healthreport.js`, `www/modules/data/fhirlib.js`, `www/modules/data/photolib.js`, `www/modules/data/photoui.js`, `www/modules/data/privacyui.js` (FHIR/dışa aktarma), `www/main/01-core.js`, `www/main/04-sheets.js` (kilo sayfası), `www/kernel/algo.js`, `www/kernel/unitlib.js`, `www/kernel/share.js`, `www/kernel/i18n.js`
- **Yöntem:** Statik kod incelemesi + Node.js v24.19.0 ile gerçek kenar durum (edge case) yürütme testleri + 7 dil (`tr, en, es, de, fr, pt, ar`) `T()` sözlük kapsamı taraması + `scripts/boundary.test.js` modül sınırı doğrulaması
- **Kaynak Kod Değişikliği:** Yok (salt okunur denetim)

---

## Özet Tablo

| Öncelik | Sayı | Öne Çıkan Bulgular |
|---|---:|---|
| **P0 (Kritik)** | **3** | `HealthReport` içinde tansiyon/şekerin her zaman `null` dönmesi (`Vitals.bp`/`bg` yok + şema uyumsuzluğu); ilaç uyumunun hiç toplanmaması ve şema uyumsuzluğu (`st:"taken"` vs `st:"t"`); `HealthReport`'ta `hideNums` ve `risk().hard` güvenlik freninin tamamen atlanması |
| **P1 (Yüksek)** | **8** | `HealthReport` PNG paylaşımının Android'de çalışmaması (`ShareLib` yok) ve `sealOut` şifrelemesini atlaması; `HealthReport` birim dönüşümlerinin (`lb`/`mmol/L`) ve `Algo.PAGE.c` token'larının bozuk olması; `labui.js` `+ Satır` tıklamasında girilen değer/sınırların silinmesi; `LabLib.toNum()`'un İngilizce 3 ondalıklı sayıları 1000× büyütmesi; `LabLib.keyFor()` önek çakışmasıyla farklı testleri birleştirmesi; `vitalsui.js` tansiyon grafiği ve PDF'inde sıralanmamış veri; `CycleLib.fertile()`'ın 65+ gün gecikmede bile gelecek doğurgan pencere vermesi; `cycleui.js` takviminde bitişsiz eski dönemlerin 14 gün boyanması |
| **P2 (Orta/Düşük)** | **7** | `LabLib` Unicode `≤`/`≥`, İngilizce tarih etiketleri, `cleanLabs` `lo>hi` ve PDF uyarı satırı taşması; `vitalsui` `mmol/L` alt sınır yuvarlama çelişkisi ve sınır doğrulama eksikleri; `BleLib` RFU `0x0801` ve aralık doğrulaması; `T()` ile sarılmamış Türkçe metinler ve `cycDay` kırpma eksiği; `photoui`/`measureui` `hideNums` ve `lb` alt sınır çelişkisi; `FhirLib` sıralama karşılaştırıcısı ve nabız/not eksiği |

### Doğrulanan Güçlü Yönler (Sorunsuz Alanlar)
- **`boundary.test.js` Uyumu:** `node scripts/boundary.test.js` çalıştırıldı — **3/3 PASS** (modül sınır ihlali yok).
- **XSS Güvenliği:** Denetlenen tüm modüllerde kullanıcı girdileri (`note`, `s.n`, `s.u`, `r.n`, `r.q`, `data-tip`) `esc()` ile kaçırılmaktadır. `Meds.bpSince()` yalnızca sabit şablon metin döndürmektedir. Doğrulanmış XSS açığı bulunmadı.
- **Pulse DSP (`PulseLib.analyze`):** Sentetik 45 / 72 / 150 bpm PPG sinyallerinde tam isabet (`bpm: 45, 72, 150`), düz sinyalde `reason: "flat"` ile reddetme doğrulandı.
- **7 Dil `T("...")` Sözlük Kapsamı:** Denetlenen 9 UI dosyasındaki toplam 293 adet `T("...")` anahtarının tamamı (`en, es, de, fr, pt, ar`) **%100 çevrilmiş** durumda (eksik anahtar yok; sorun yalnızca `T()` ile hiç sarılmamış sabit Türkçe metinlerde — bkz. P2-5).
- **Kilo EWMA (`Algo.trend`) & `Units` Çevrimi:** `Units.wIn`/`fw` ve `Units.gIn`/`fg` ara değerlerde kayıpsız gidiş-dönüş (round-trip) sağlamaktadır; `FhirLib.build` geçerli R4 `Bundle` (`Patient`, `85354-9`, `29463-7`, `41653-7`) üretmektedir.

---

## P0 (Kritik) Bulgular

### P0-1. `HealthReport`: Tansiyon ve Kan Şekeri verileri her zaman `null` ("Veri yok") dönüyor
- **Konum:**
  - `www/modules/data/healthreport.js:55-69` (`summarize`)
  - `www/modules/data/healthreport.js:83-84` (`collect`)
  - `www/modules/vitals/index.js:9-18` (`Vitals` genel API'si)
- **Sorun:**
  1. `collect()` içinde `Vitals.bp()` ve `Vitals.bg()` çağrılıyor, ancak `Vitals` API'si yalnızca `{ all, before, pages, addAll, remove }` dışa aktarıyor. Bu nedenle `bp` ve `glucose` dizileri her zaman `[]` oluyor.
  2. `summarize()` işlevi tansiyon kayıtlarında `x.s`, `x.d` alanlarını; kan şekeri kayıtlarında `x.v` alanını okuyor. Gerçek `S.vitals` şeması ise tansiyon için `{ k: "t", sys, dia }`, şeker için `{ k: "s", g }` kullanıyor.
- **Kanıt (Node.js):**
  Gerçek `S.vitals` kayıtlarıyla (`[{k:"t", sys:128, dia:82}, {k:"s", g:105}]`) çağrılan `HealthReport.summarize(...)` çıktısı:
  `"bp":null, "glucose":null`.
- **Önerilen Düzeltme:**
  `collect()` içinde `const vitals = typeof Vitals !== "undefined" ? Vitals.all() : [];` kullanarak `k === "t"` ve `k === "s"` kayıtlarını ayırın; `summarize()` içinde hem gerçek şemayı (`x.sys`/`x.dia`, `x.g`) hem geriye dönük uyumluluk gerekiyorsa eski alanları destekleyin (veya `VitalsLib.timeInRange` / `VitalsLib.homeAvg` kullanın).

### P0-2. `HealthReport`: İlaç uyumu (`medAdherence`) hiç toplanmıyor, şema uyumsuz ve önizleme ekranında yok
- **Konum:**
  - `www/modules/data/healthreport.js:71-75` (`summarize`)
  - `www/modules/data/healthreport.js:85` (`collect`)
  - `www/modules/data/healthreport.js:129-133` (`open`)
  - `www/modules/meds/index.js:7, 18` (`Meds.log()` şeması)
- **Sorun:**
  1. `collect()` hiçbir zaman `Meds.log()` çağırmıyor ve `summarize()`'a `medLog` geçirmiyor. Bu yüzden PNG raporunda "İlaç uyumu" her zaman "Veri yok" görünüyor.
  2. `medLog` geçirilse bile `summarize()` satır 73 `x.st === "taken" || x.ok` kontrolü yapıyor. Gerçek `S.medLog` kayıtlarında alındı durumu `x.st === "t"`, atlandı `x.st === "s"` şeklindedir.
  3. `open()` içindeki HTML önizleme kartında ilaç uyumu satırı hiç yer almıyor (yalnız `renderCanvas()` çiziyor).
- **Kanıt (Node.js):**
  Gerçek `S.medLog` (`[{st:"t"}, {st:"s"}]`) verildiğinde `HealthReport.summarize()` çıktısı:
  `"medAdherence":{"taken":0,"total":2,"pct":0}` (beklenen: `taken: 1, pct: 50`).
- **Önerilen Düzeltme:**
  `collect()` içinde `const medLog = typeof Meds !== "undefined" && Meds.log ? Meds.log() : [];` ekleyip `summarize()`'a geçirin; satır 73'ü `x.st === "t" || x.st === "taken" || x.ok` yapın; `open()` HTML kartına ilaç uyumu satırını ekleyin.

### P0-3. `HealthReport`: `hideNums` ve `risk().hard` güvenlik freni tamamen atlanıyor
- **Konum:**
  - `www/modules/data/healthreport.js:99-106` (`renderCanvas`)
  - `www/modules/data/healthreport.js:125-151` (`open`)
- **Sorun:**
  Kullanıcı `S.settings.hideNums = true` açtığında veya `risk().hard.length > 0` (yeme bozukluğu işareti, 18 yaş altı, BMI < 18,5, gebelik/emzirme) etkin olduğunda bile `HealthReport.open()` ve `renderCanvas()` ham kilo (`start → latest kg`, `delta`) ve günlük ortalama kalori (`avgKcal kcal`) değerlerini açıkça ekranda ve PNG dosyasında gösteriyor.
- **Kanıt:**
  `www/modules/data/healthreport.js` dosyasında `hideNums` veya `risk` referansı hiç bulunmamaktadır.
- **Önerilen Düzeltme:**
  `collect()`/`open()`/`renderCanvas()` içinde `S.settings.hideNums` ve `risk().hard.length` kontrolü ekleyin; aktifken kilo ve kalori sayılarını maskeleyin (`•••` veya satırı gizleyin) ve PNG çıktısına yansıtmayın.

---

## P1 (Yüksek) Bulgular

### P1-1. `HealthReport`: PNG paylaşımı Android/Capacitor'da çalışmıyor ve `sealOut` şifrelemesini atlıyor
- **Konum:** `www/modules/data/healthreport.js:142-146`, `www/kernel/share.js:16, 20-51`
- **Sorun:**
  Satır 142 `if (typeof ShareLib !== "undefined" && ShareLib.sharePng)` kontrolü yapıyor; ancak projede `ShareLib` adında bir modül yoktur. Kod her zaman `<a download>` dalına düşmektedir (Capacitor Android WebView'de çalışmaz). Ayrıca kullanıcının `S.settings.sealOut` (parolayla şifrele) ayarını tamamen atlar. Oysa `www/kernel/share.js` zaten `shareOut()` ve `cacheClean()` içinde `neowell-*.png` temizliğini desteklemektedir.
- **Önerilen Düzeltme:**
  `const b64 = cv.toDataURL("image/png").split(",")[1];` sonrası `await shareOut(false, \`neowell-30d-${s.day}.png\`, _t("30 Günlük Sağlık Özeti"), "image/png", b64);` çağrısını kullanın.

### P1-2. `HealthReport`: Birim dönüşümleri (`lb`, `mmol/L`) yok sayılıyor ve `Algo.PAGE.c` token uyuşmazlığı var
- **Konum:** `www/modules/data/healthreport.js:92, 100, 103, 112, 129, 132`, `www/kernel/algo.js:356`
- **Sorun:**
  1. Kilo her zaman `kg`, şeker her zaman `mg/dL` olarak basılıyor (`Units.fw`/`Units.wu`/`Units.fg`/`Units.gl` kullanılmıyor).
  2. `Algo.PAGE.c` yalnızca `{ bg, ink, mut, frame, rule, band, prim, water }` içerir; `line` ve `card` alanları yoktur. `g.strokeStyle = pal.line` ifadesi `undefined` atar ve 6 kartın tamamında çerçeve rengi varsayılan siyah kalır.
- **Kanıt (Node.js):**
  Mock Canvas ile `HealthReport.renderCanvas(...)` çalıştırıldığında 6 kez `strokeStyle=undefined` uyarısı üretildi.
- **Önerilen Düzeltme:**
  Birim gösteriminde `Units` yardımcılarını kullanın; canvas renklerinde `pal.rule || pal.frame` kullanın.

### P1-3. `labui.js`: "＋ Satır" (`addrow`) butonuna basıldığında önceki satırlara yazılan Değer, Alt Sınır ve Üst Sınır siliniyor
- **Konum:** `www/modules/labs/labui.js:62, 73-77, 216`
- **Sorun:**
  `addrow` tıklandığında önce `labCollect()` sonra `labRender()` çağrılıyor. `labCollect()` (satır 76) kullanıcının yazdığı değerleri `r.vs`, `r.ls`, `r.hs` alanlarına kaydediyor; ancak `labRowHtml()` (satır 62) input değerlerini `r.v`, `r.lo`, `r.hi` alanlarından dolduruyor. Sonuç: "Elle ekle" veya PDF inceleme ekranında kullanıcı bir satırın değerini/sınırını yazıp `+ Satır` eklediğinde önceki satırların değer ve sınır alanları boşalıyor veya eski değerine geri dönüyor.
- **Önerilen Düzeltme:**
  `labRowHtml()` içinde `r.vs != null ? r.vs : (r.q||"") + (r.v==null ? "" : LabLib.fmtN(r.v))` (ve benzer şekilde `r.ls`, `r.hs` için) kullanın.

### P1-4. `LabLib.toNum()`: İngilizce 3 ondalıklı sayıları 1000 kat büyütüyor (`"1.250"` → `1250`)
- **Konum:** `www/modules/labs/lablib.js:72-82` (özellikle satır 79)
- **Sorun:**
  `else if(d) v = /^[1-9]\d{0,2}(\.\d{3})+$/.test(s) && !/^\d+\.0(?!00$)\d\d$/.test(s) ? s.replace(/\./g,"") : s;`
  İngilizce laboratuvar PDF'lerinde (TSH, kreatinin, PSA, bilirubin vb.) 3 ondalık basamaklı değerler (`1.250`, `4.520`, `1.000`) Türkçe binlik ayracı sanılıp nokta siliniyor ve 1000 kat büyük kaydediliyor.
- **Kanıt (Node.js):**
  `LabLib.toNum("1.250") === 1250`, `LabLib.toNum("4.520") === 4520`, `LabLib.toNum("1.000") === 1000`.
- **Önerilen Düzeltme:**
  Tek bir nokta içeren `X.YYY` biçiminde belgenin genel ondalık biçimini (belgede virgüllü ondalık yoğunluğu olup olmadığı) bağlam olarak değerlendirin veya 1–9 arası tek haneli başlangıçları (`1.250`, `4.520`) binlik yerine ondalık kabul edin.

### P1-5. `LabLib.keyFor()`: Kısmi önek eşleşmesiyle ilgisiz testleri yanlış sözlük testine birleştiriyor
- **Konum:** `www/modules/labs/lablib.js:137-145, 296`
- **Sorun:**
  `keyFor(name)` `findAlias(name)` kullanır; `findAlias` ise dizenin tamamının eşleşmesini değil yalnızca başlangıcın (`f.startsWith(a)`) eşleşmesini kontrol eder. Kısa takma adlar (`k`, `mg`, `ca`, `hb`, `d vitamini`) başka bir test adının başında geçtiğinde o testi yanlış sözlük anahtarına bağlar ve aynı grafikte birleştirir.
- **Kanıt (Node.js):**
  - `LabLib.keyFor("Hb elektroforezi")` → `"hgb"` (Hemoglobin!)
  - `LabLib.keyFor("K testi")` → `"potasyum"`
  - `LabLib.keyFor("Mg/dL bakir")` → `"magnezyum"`
  - `LabLib.keyFor("D vitamini 1,25")` → `"d3"` (25-OH D vitamini!)
- **Önerilen Düzeltme:**
  `keyFor(name)` içinde tam eşleşme (`f === a` veya `hit.end === trimmed.length`) şartı arayın; kısmi eşleşmede `slug(name)` döndürün.

### P1-6. `vitalsui.js`: Tansiyon grafiği (`viewBp`) ve PDF raporu (`vReportInfo`) geçmiş tarihli kayıtlarda sıralanmıyor
- **Konum:** `www/modules/vitals/vitalsui.js:221, 270, 280`
- **Sorun:**
  `S.vitals` yeni kayıtları sona ekler (kronolojik sıralı değildir). `viewGlucose()` satır 236 `.sort(VitalsLib.cmpAt)` uygularken, `viewBp()` satır 221 ve `vReportInfo()` satır 270 ile 280 `raw` dizisini sıralamadan SVG `<polyline>` ve PDF `drawChart` fonksiyonlarına gönderir. Kullanıcı geçmiş bir güne ölçüm eklediğinde grafik çizgisi geriye doğru zikzak çizer.
- **Önerilen Düzeltme:**
  Satır 221, 270 ve 280'de `.sort(VitalsLib.cmpAt)` ekleyin.

### P1-7. `CycleLib.fertile()`: Dönem haftalarca/aylarca gecikmişken bile gelecek doğurgan pencere gösteriyor
- **Konum:** `www/modules/cycle/cyclelib.js:78-84`, `www/modules/cycle/cycleui.js:64, 73-74, 85`
- **Sorun:**
  `predict()` son kayıttan sonraki tahmini aralığı (`p.from..p.to`) döndürür ve `overdue(p, today) >= 7` olduğunda ekran "hekimine danış" uyarısı gösterir. Ancak `fertile(p, today)` içindeki `while (addDays(ov, 1) < today) ov = addDays(ov, Math.round(p.mean))` döngüsü dönemin düzenli sürdüğünü varsayarak yumurtlama ve doğurgan pencereyi bugünün ilerisine taşır. Kullanıcı 65 gündür dönem kaydetmemişken (olası gebelik veya uzun ara) ekranda hem "hekimine danış" hem de güvenle bir sonraki haftaya ait "Tahmini doğurgan pencere" görünür.
- **Kanıt (Node.js):**
  Son kaydı `2025-11-26` olan düzenli 28 günlük döngüde `2026-03-01` tarihinde:
  `overdue === 65`, fakat `fertile(pred, "2026-03-01")` → `{"ov":"2026-03-04","from":"2026-02-27","to":"2026-03-05"}`.
- **Önerilen Düzeltme:**
  `overdue(p, today) >= 7` (veya `today > p.to`) durumunda `fertile()` `null` döndürmeli veya gecikme nedeniyle doğurgan pencere tahminini gizlemelidir.

### P1-8. `cycleui.js`: Bitiş tarihi girilmemiş eski dönemler takvimde 14 gün boyunca boyanıyor
- **Konum:** `www/modules/cycle/cycleui.js:33`
- **Sorun:**
  `const spans = S.cycle.map(r => [r.s, r.e || CycleLib.addDays(r.s, Math.min(CycleLib.MAXLEN - 1, Math.max(0, CycleLib.diff(today, r.s))))]);`
  Bitiş tarihi (`r.e`) girilmemiş herhangi bir geçmiş dönem için `diff(today, r.s) >= 13` olduğundan takvim o dönemi **14 ardışık gün** boyunca "Dönem günü" olarak boyar.
- **Önerilen Düzeltme:**
  Yalnızca aktif açık dönem (`r === S.cycle[S.cycle.length - 1]` ve `diff(today, r.s) < CycleLib.MAXLEN`) için bugüne kadar uzatın; geçmiş bitişsiz kayıtları yalnızca başlangıç günü (`[r.s, r.s]`) olarak işaretleyin.

---

## P2 (Orta / Düşük) Bulgular

### P2-1. `LabLib`: Unicode `≤`/`≥`, İngilizce tarih etiketleri, `cleanLabs` `lo > hi` ve `flag()` sınır durumu
- **Konum:** `www/modules/labs/lablib.js:65-66, 118-125, 128-134, 171-174, 239-251, 254-258`
- **Sorun & Kanıt (Node.js):**
  - `parseLine("CRP 3,2 mg/L ≤ 5")` → `hi` okunmuyor; `parseLine("CRP ≤ 0,5 mg/L < 5")` → `null` (Unicode `≤`/`≥` desteklenmiyor).
  - `parseDate(["Collection Date: 2026-04-01", "Reported: 02/04/2026"], "2026-04-15")` → `null` (`tiers` yalnızca Türkçe anahtar kelimeler içeriyor).
  - `cleanLabs([{day:"2026-04-01", n:"Glukoz", k:"glukoz", v:95, lo:110, hi:70}])` → `lo > hi` bozuk kaydını temizlemeden geçiriyor.
  - `flag({v:5, q:">", hi:5})` → `null` (`> 5` değeri üst sınır `5` ile eşit olduğunda yüksek işaretlenmiyor).
- **Önerilen Düzeltme:**
  `parseLine`/`parseRange` başında `≤`→`<=`, `≥`→`>=` normalize edin; `parseDate` `tiers` dizisine İngilizce anahtarları (`collection|specimen|sample`, `reported|result|date`) ekleyin; `cleanLabs`'te `o.lo > o.hi` kontrolü yapın; `flag()`'de `r.q === ">" && r.hi != null && r.v >= r.hi` durumunu `"high"` (ve `<` için `"low"`) sayın.

### P2-2. `LabLib.drawPage()`: PDF uyarı metni A4 canvas'tan sağa taşıyor
- **Konum:** `www/modules/labs/lablib.js:328, 334`
- **Sorun & Kanıt (Node.js):**
  154 karakterlik uyarı metni `24px sans-serif` ile tek satırda çiziliyor; tahmini bitiş `~2124 px` olup `RW = 1240 px` (kullanılabilir alan `1170 px`) genişliğini aşıyor ve sağdan kesiliyor. Ayrıca `s.n` (60 karaktere kadar, `bold 34px`) `cx = 520` konumundaki grafiğin üstüne binebiliyor.
- **Önerilen Düzeltme:**
  Uyarı metnini iki satıra bölün (veya kelime sarma yardımcı fonksiyonu ekleyin) ve `s.n` için `maxWidth = cx - RM - 16` parametresini `ctx.fillText(s.n, RM, y + 52, cx - RM - 16)` olarak geçin.

### P2-3. `vitalsui.js` & `vitalslib.js`: `mmol/L` alt sınır yuvarlama çelişkisi, sınır doğrulama eksikleri ve PDF erişilebilirlik şekilleri
- **Konum:** `www/modules/vitals/vitalsui.js:11, 125, 182, 274`, `www/modules/vitals/vitalslib.js:196-205`
- **Sorun & Kanıt (Node.js):**
  - `mmol/L` modunda hata mesajı alt sınırı `1,1 mmol/L` olarak gösterir (`dg(20)`), ancak kullanıcı `1,1` yazdığında `Units.gIn(1.1) === 19.8 < 20` olduğu için kayıt reddedilir.
  - `vSaveLimits()` (satır 125) `gFastLo >= gPostHi` ve `bpDiaHi >= bpSysHi` tutarlılığını kontrol etmez.
  - `vSaveBp()` (satır 182) yalnızca `rows[0]` için `needsConfirm` çalıştırır; 2. ölçümdeki anormal sıçramayı sormaz.
  - `vReportInfo()` (satır 274) PDF tansiyon serilerine `shape`, `dash`, `short` vermediğinden renk körü / siyah-beyaz baskı ayrımı kaybolur.
  - `VitalsLib.drawPage()` (satır 196) 1. sayfada `items.length === 0` olduğunda (çok sayıda özet satırı varsa) yine de boş tablo başlığı çizer.
- **Önerilen Düzeltme:**
  `vErrText` alt sınırını `mmol/L` için `1,2` (yukarı yuvarlanmış) gösterin veya `LIM.g[0]` toleransını `19.8` kabul edin; `vSaveLimits` çapraz kontrollerini ekleyin; `vReportInfo` serilerine `shape`/`dash`/`short` ekleyin; `drawPage` içinde `if (items.length)` kontrolü koyun.

### P2-4. `BleLib`: IEEE-11073 SFLOAT `0x0801` (RFU) ve GATT aralık doğrulaması
- **Konum:** `www/modules/vitals/blelib.js:15-21, 22-45`
- **Sorun & Kanıt (Node.js):**
  - `BleLib.sfloat([0x01, 0x08], 0)` IEEE-11073 özel değeri `0x0801` (RFU) için `null` yerine `-2047` döndürür.
  - `parseBloodPressure` `sys <= dia` (örn. `sys:80, dia:120`) veya fizyolojik sınır dışı değerleri kabul eder; `parseGlucose` üst sınır kontrolü yapmaz (`5000 mg/dL` kabul eder).
- **Önerilen Düzeltme:**
  `sfloat` kontrolüne `raw === 0x0801` ekleyin; `parseBloodPressure` için `sys > dia` ve `50..300 / 30..200`, `parseGlucose` için `20..800` sınırlarını doğrulayın.

### P2-5. Çok dilli kapsam (`T()` sarılmamış metinler) ve `cycleui.js` `cycDay` kırpma eksiği
- **Konum:**
  - `www/modules/cycle/cycleui.js:9, 27, 58-59, 78, 88, 138`
  - `www/modules/vitals/vitalsui.js:24, 32, 43, 93, 168, 201, 209, 238, 288, 294-295, 325`
  - `www/modules/labs/labui.js:16, 18, 22, 27, 143, 200-201, 228, 230`
- **Sorun:**
  - `T("...")` ile sarılmış 293 anahtarın tamamı 7 dilde eksiksiz çevrilmiş olsa da, yukarıdaki satırlarda doğrudan Türkçe metinler (ör. `cycNotif` bildirim başlık/gövdesi, `cycNote`, `cycDaily` belirti etiketleri, `vTodo` satırı, `viewGlucose` SVG lejantı, `labStat`, toast mesajları) `T()` çağrısı olmadan kullanıldığı için İngilizce/Almanca/Arapça vb. dillerde Türkçe görünür.
  - `cycleui.js:138` `dsym` tıklamasında `cycDay` tarihini `today` ve son 90 gün aralığına kırpmadan `CycleLib.toggleDay` çağırır (satır 57'deki kırpma ile tutarsız).
- **Önerilen Düzeltme:**
  Sarılmamış UI ve bildirim metinlerini `T(...)` içine alın ve çeviri kataloglarına ekleyin; `dsym` işleyicisinde `const day = cycDay > today ? today : cycDay || today` kullanın.

### P2-6. `photoui.js` & `measureui.js`: `hideNums` uyumu ve sınır mesajı tutarsızlığı
- **Konum:** `www/modules/data/photoui.js:58, 63, 78, 108`, `www/modules/measures/measureui.js:19, 43-45`
- **Sorun:**
  - `photoui.js` `S.settings.hideNums` açıkken bile fotoğraf kartlarında ve karşılaştırma ekranında kilo etiketlerini ve kilo farkını göstermeye devam eder.
  - `photoui.js:78` `lb` modunda alt sınırı `dw(20, 0)` → `"44 lb"` gösterir, ancak `Units.wIn(44) === 19.958 < 20` olduğu için `44` reddedilir.
  - `measureui.js:19` hata mesajında `(20 ile 250 arası)` sabit kodludur (`${lo}`/`${hi}` kullanılmıyor).
- **Önerilen Düzeltme:**
  `photoui.js` içinde `S.settings.hideNums` aktifken kilo etiketini/farkını gizleyin; `lb` alt sınır mesajında `Math.ceil(Units.w(PhotoLib.KG[0]))` (`45`) kullanın; `measureui.js:19`'da `${lo}` ve `${hi}` kullanın.

### P2-7. `FhirLib.build()`: Sıralama karşılaştırıcısı ve eksik BP nabız/not alanları
- **Konum:** `www/modules/data/fhirlib.js:17-21, 27`
- **Sorun:**
  - `.sort((a,b) => (a.day+a.time < b.day+b.time ? -1 : 1))` eşit zaman damgalarında `0` yerine `1` döndürür (zayıf sıralama ihlali, aynı dakikadaki 1. ve 2. ölçümleri ters çevirebilir).
  - Tansiyon kayıtlarındaki `pulse` (LOINC `8867-4`) ve kullanıcı `note` alanları FHIR çıktısına aktarılmıyor.
- **Önerilen Düzeltme:**
  `VitalsLib.cmpAt` benzeri `0` döndüren 3 yönlü karşılaştırıcı kullanın; isteğe bağlı olarak `v.pulse` için nabız Observation'ı ve `v.note` için `note: [{text: v.note}]` ekleyin.
