# Bağımsız QA Denetim Raporu #3: Dil Saflığı, Egzersiz Adları, İpuçları ve Meta Veri Çevirileri

**Denetlenen Sistem:** NeoWell Egzersiz Kütüphanesi (885 egzersiz, 7 dil: `tr, en, es, de, fr, pt, ar`)  
**Denetim Yöntemi:** `www/index.html` yükleme sırasına birebir uygun Node.js VM çalıştırmasıyla tüm 885 egzersizin, `EX_GLOBAL`, `EXCUE`, `EXCUE_EN`, `EXCAT`, `EXKIND` ve `T` (i18n) kataloglarının programatik tam taraması.  
**İncelenen Dosyalar:**
- `www/modules/gym/exlib.js` (360 egzersiz)
- `www/modules/gym/ex-real873.js` (517 egzersiz)
- `www/modules/gym/balance.js` (8 egzersiz: 6 `EXBAL` + 2 `EXWALK`)
- `www/modules/gym/ex-global.js`
- `www/modules/gym/excues.js`
- `www/modules/gym/exui.js`
- `www/kernel/i18n.js`, `www/kernel/i18n-en.js`, `www/kernel/i18n-global.js`

---

## Yönetici Özeti ve Öncelikli Bulgular (P0 / P1)

| Öncelik | Bulgu | Etki Alanı | Kesin Sayı / Oran |
| :--- | :--- | :--- | :--- |
| **P0** | **Türkçe (`tr`) modda ham İngilizce egzersiz adları** | `EX_GLOBAL.name(e)` (`T.lang() === "tr"`) | **574 / 885 (%64,9)** ham İngilizce (`517/517` `ex-real873.js` + `57/360` `exlib.js`) |
| **P0** | **`exListHtml` ekranında `e.q.toLowerCase()` Türkçe sızıntısı** | `exui.js:22` (`en, es, de, fr, pt, ar`) | **885 / 885 (%100)** egzersiz satırında `"ağırlıksız"`, `"ev tipi"`, `"salon"` ham Türkçe görünür |
| **P0** | **27 Türkçe-only egzersiz adı yabancı dillere sızıyor** | `exlib.js` + `ex-global.js` (`en, es, de, fr, pt, ar`) | **27 / 885 (%3,1)** egzersiz `EX_GLOBAL.EN` içinde yok; tüm yabancı dillerde Türkçe adıyla görünür |
| **P0** | **`es, de, fr, pt, ar` dillerinde egzersiz ipuçları İngilizce kalıyor** | `exui.js:95` (`EXCUE_EN[e.tp]`) | **885 / 885 (%100)** egzersiz için `es, de, fr, pt, ar` dillerinde çevrilmemiş İngilizce ipuçları gösterilir |
| **P1** | **`es, de, fr, pt, ar` dillerinde egzersiz adları yerelleştirilmemiş** | `ex-global.js:73` | **0 / 885** yerelleştirilmiş ad; 5 dilin tamamı `en` çıktısıyla birebir aynıdır |
| **P1** | **Filtre başlığı `"Ekipman"` ve `exui.js` içi çevrilmemiş metinler** | `exui.js:36, 42, 54, 81-83, 211, 247` | `"Ekipman"` **0 / 6** yabancı dilde çevrilmiş; filtre güncellemesinde `"X sonucu göster"` Türkçe kalır |
| **P1** | **`exui.js` içinde `EX_GLOBAL.name(e)` yerine ham `e.n` kullanımı** | `exui.js:13, 112, 133, 143, 156, 158, 161, 193, 205, 211, 222, 263, 284` | Geçmiş, zamanlayıcı, plaka hesabı, benzer egzersizler, tekrar/dinlenme panellerinde 311 Türkçe/hibrit ad yabancı dillere sızar |
| **P1** | **`e.st` özel talimatları yalnızca `en` dilinde kullanılıyor** | `exui.js:95` | `ex-real873.js` içindeki **514** egzersizin ayrıntılı `e.st` adımları `tr` ve `es/de/fr/pt/ar` dillerinde yoksayılıp 2 cümlelik genel şablona düşer |

---

## 0. Veri Seti Bileşimi

Uygulama `www/index.html` sırasıyla üç kaynaktan `EXDB` dizisini oluşturur:

| Kaynak Dosya | Egzersiz Sayısı | `EX_GLOBAL.EN` Eşlemesi | Not |
| :--- | ---: | ---: | :--- |
| `www/modules/gym/exlib.js` | 360 | 277 | 83 egzersiz `EX_GLOBAL.EN` içinde yok (56 uluslararası/İngilizce ad + 27 Türkçe sızıntı) |
| `www/modules/gym/ex-real873.js` | 517 | 517 | Yüklenirken `EX_GLOBAL.EN[it.id] = it.n` olarak otomatik eklenir (`0` çakışma/atlanan kayıt) |
| `www/modules/gym/balance.js` | 8 | 8 | 6 `EXBAL` + 2 `EXWALK`; tamamı `EX_GLOBAL.EN` içinde tanımlı |
| **Toplam (`EXDB`)** | **885** | **802** | `EX_GLOBAL.EN` içinde geçersiz (stale) anahtar sayısı: **0** |

---

## 1. Türkçe (`tr`) Dil Saflığı Denetimi

`EX_GLOBAL.name(e)` fonksiyonu (`ex-global.js:73`):
```js
const name=e=>!e?"":((typeof T!=="undefined"&&T.lang()!=="tr"&&EN[e.id])||e.n);
```
`T.lang() === "tr"` olduğunda doğrudan `e.n` döndürülür. Tüm 885 egzersizin Türkçe görünüm dağılımı:

| Kaynak | Toplam | Ham İngilizce | Karma (TR + EN Terim) | Saf Türkçe |
| :--- | ---: | ---: | ---: | ---: |
| `exlib.js` | 360 | **57** (%15,8) | 159 (%44,2) | 144 (%40,0) |
| `ex-real873.js` | 517 | **517** (%100,0) | 0 (%0,0) | 0 (%0,0) |
| `balance.js` | 8 | **0** (%0,0) | 1 (%12,5) | 7 (%87,5) |
| **TOPLAM** | **885** | **574 (%64,9)** | **160 (%18,1)** | **151 (%17,1)** |

### Ayrıntılı Değerlendirme
1. **`ex-real873.js` (517 / 517 = %100 Ham İngilizce — P0):**
   - `free-exercise-db` kaynağından eklenen 517 egzersizin **hiçbirinde** Türkçe ad yoktur.
   - Örnekler: `"90/90 Hamstring"`, `"All Fours Quad Stretch"`, `"Ankle On The Knee"`, `"Backward Medicine Ball Throw"`, `"Chair Lower Back Stretch"`, `"Close-Grip Push-Up off of a Dumbbell"`, `"Conan's Wheel"`, `"Standing Toe Touches"`.
   - Türkçe kullanan bir kullanıcı kütüphanede gezindiğinde veya arama yaptığında 885 egzersizin **%58,4'ü** tamamen çevrilmemiş İngilizce başlıklarla görünür.
2. **`exlib.js` (57 / 360 Ham İngilizce):**
   - 56 egzersiz `EX_GLOBAL.EN` haritasına alınmadan doğrudan İngilizce/uluslararası salon adıyla bırakılmıştır (`"Squat"`, `"Goblet squat"`, `"Dumbbell squat"`, `"Smith squat"`, `"Plie squat"`, `"Hack squat"`, `"Leg press"`, `"Smith leg press"`, `"Leg extension"`, `"Romanian deadlift"`, `"Good morning"`, `"Leg curl"`, `"Glute-ham raise"`, `"Sumo deadlift"`, `"Clean deadlift"`, `"Trap bar deadlift"`, `"Hip thrust"`, `"Calf raise"`, `"Dumbbell calf raise"`, `"Smith calf raise"`, `"Bench press"`, `"Dumbbell bench press"`, `"Incline dumbbell press"`, `"Smith bench press"`, `"Dumbbell fly"`, `"Pullover"`, `"Arnold press"`, `"Push press"`, `"Kettlebell press"`, `"Lateral raise"`, `"Scaption"`, `"Face pull"`, `"Kettlebell halo"`, `"Chin-up"`, `"Lat pulldown"`, `"V-bar pulldown"`, `"Deadlift"`, `"Rack pull"`, `"Deficit deadlift"`, `"Superman"`, `"Biceps curl"`, `"EZ bar curl"`, `"Preacher curl"`, `"Zottman curl"`, `"Spider curl"`, `"Triceps pushdown"`, `"V-bar pushdown"`, `"Skull crusher"`, `"Triceps kickback"`, `"Bench dips"`, `"Crunch"`, `"Dead bug"`, `"Plank"`, `"Pallof press"`, `"Thruster"`, `"Turkish get-up"`).
   - 1 egzersiz (`cleanpull`: `"Clean pull"`) `EX_GLOBAL.EN` içinde de birebir `"Clean pull"` olarak yer alır.
   - `exlib.js` içindeki bu 57 adın çoğu Türkiye'deki spor salonlarında yaygın kullanılan terimlerdir; buna karşılık `ex-real873.js` içindeki 517 adın büyük çoğunluğu günlük İngilizce tamlamalardır (ör. `"Chair Upper Body Stretch"`, `"Calf Stretch Elbows Against Wall"`).

---

## 2. İngilizce (`en`) ve Diğer 5 Dil (`es, de, fr, pt, ar`) Egzersiz Adları

### 2.1. `es, de, fr, pt, ar` Dillerinde Yerelleştirme Yok (P1)
- `EX_GLOBAL.name(e)` yalnızca `T.lang() !== "tr"` kontrolü yapar ve tüm yabancı diller için aynı `EN[e.id] || e.n` değerini döndürür.
- Programatik karşılaştırma sonucu:
  - `es` vs `en` fark sayısı: **0 / 885**
  - `de` vs `en` fark sayısı: **0 / 885**
  - `fr` vs `en` fark sayısı: **0 / 885**
  - `pt` vs `en` fark sayısı: **0 / 885**
  - `ar` vs `en` fark sayısı: **0 / 885**
- Arapça (`ar`, RTL) dahil 5 dilde hiçbir egzersiz adı hedef dile çevrilmemiştir.

### 2.2. Yabancı Dillere Sızan 27 Türkçe-Only Egzersiz Adı (P0)
`exlib.js` içindeki **27** esneme/boyun egzersizinin `EX_GLOBAL.EN` sözlüğünde karşılığı bulunmadığı için `en, es, de, fr, pt, ar` dillerinin **tamamında** ham Türkçe adları görünür:

| # | `id` | `en / es / de / fr / pt / ar` Modunda Görünen Türkçe Ad |
| ---: | :--- | :--- |
| 1 | `seatedhamstretch` | `Oturarak arka bacak esnetme` |
| 2 | `toetouch` | `Ayakta parmak ucu uzanma` |
| 3 | `hamcalfstretch` | `Arka bacak ve baldır esnetme` |
| 4 | `elevquad` | `Yüksekte ön bacak esnetme` |
| 5 | `sidequad` | `Yanda ön bacak esnetme` |
| 6 | `standhipflexor` | `Ayakta kalça fleksörü` |
| 7 | `kneeacross` | `Dizi çapraz çekme` |
| 8 | `kneechest` | `Dizi göğse çekme` |
| 9 | `seatedglute` | `Oturarak kalça esnetme` |
| 10 | `wallcalf` | `Duvarda baldır esnetme` |
| 11 | `seatedcalfstretch` | `Oturarak baldır esnetme` |
| 12 | `chestshoulder` | `Göğüs ve ön omuz esnetme` |
| 13 | `dynchest` | `Dinamik göğüs esnetme` |
| 14 | `behindchest` | `Baş arkası göğüs esnetme` |
| 15 | `shoulderstretch` | `Omuz esnetme` |
| 16 | `upstretch` | `Yukarı esneme` |
| 17 | `tristretch` | `Triceps esnetme` |
| 18 | `bistretch` | `Biceps esnetme` |
| 19 | `chinchest` | `Çene göğüse esneme` |
| 20 | `sideneck` | `Yan boyun esnetme` |
| 21 | `neckiso` | `Boyun izometrik (yan)` |
| 22 | `midback` | `Orta sırt esnetme` |
| 23 | `upperback` | `Üst sırt esnetme` |
| 24 | `overheadlat` | `Baş üstü kanat esnetme` |
| 25 | `lowerbackcurl` | `Bel kıvırma` |
| 26 | `wgstretch` | `Dünyanın en iyi esnemesi` |
| 27 | `groiners` | `Kasık esnetme` |

*(Not: `EX_GLOBAL.EN` sözlüğünün kendi değerlerinde Türkçe karakter veya Türkçe kelime sızıntısı yoktur: `0 / 802`.)*

### 2.3. `exui.js` İçinde `EX_GLOBAL.name(e)` Kullanılmayan Noktalar (P1)
`exListHtml` (satır 22) ve `exSheet` (satır 99) `EX_GLOBAL.name(e)` kullanırken, aynı dosyadaki aşağıdaki yerler doğrudan ham `e.n` değerini basar — bu da yabancı dillerde `exlib.js` + `balance.js` kaynaklı **311** Türkçe/hibrit egzersiz adının ekrana sızmasına yol açar:
- `exFig` (`exui.js:13`): `aria-label` içinde `e.n`
- `gSheetHistSimple` (`exui.js:112`): `<h3>${esc(ex.n)}</h3>`
- Süreli set zamanlayıcısı ve bildirimleri (`exui.js:133, 143, 156, 158, 161, 284`): `gEx(x.id).n`
- `exPlateSheet` (`exui.js:193`): `<h3>${esc(gEx(x.id).n)}</h3>`
- `exAltSheet` (`exui.js:205`): başlıkta `gEx(id).n` ve alternatif egzersiz listesinde `esc(a.n)`
- `exRangeSheet` (`exui.js:211`) ve `exRestSheet` (`exui.js:222`): `<h3>${esc(gEx(id).n)}</h3>`
- `exClick("exadd")` (`exui.js:263`): toast mesajında `gEx(p1).n`

---

## 3. Egzersiz Talimatları / İpuçları (`exSheet`, `EXCUE`, `EXCUE_EN`)

### 3.1. Şablon Kapsamı ve 0-İpucu Kontrolü
- 885 egzersizin tamamı geçerli bir `e.tp` değerine sahiptir (**0** eksik `e.tp`).
- Kullanılan benzersiz `e.tp` sayısı: **58**.
- `EXCUE` anahtar sayısı: **58** (her anahtarda 2–3 Türkçe cümle).
- `EXCUE_EN` anahtar sayısı: **58** (her anahtarda 2–3 İngilizce cümle).
- `EXCUE` ile `EXCUE_EN` anahtarları birebir örtüşür (`0` eksik, `0` fazla/kullanılmayan anahtar).
- **0 ipucu (boş dizi) üreten egzersiz sayısı:**
  - Türkçe (`tr`): **0 / 885**
  - İngilizce (`en`): **0 / 885**
  - `es, de, fr, pt, ar`: **0 / 885**

### 3.2. `es, de, fr, pt, ar` Dillerinde İpuçları İngilizce Kalıyor (P0)
`www/modules/gym/exui.js` satır 94–95:
```js
const lang=T.lang();
const rawSteps=lang==="tr"?(EXCUE[e.tp]||[]):lang==="en"?(Array.isArray(e.st)&&e.st.length?e.st:(EXCUE_EN[e.tp]||[])):(EXCUE_EN[e.tp]||[]);
```
- Doğrulama: `T.lang()` değeri `es`, `de`, `fr`, `pt` veya `ar` olduğunda kod doğrudan üçüncü kola düşer ve **`EXCUE_EN[e.tp]` (İngilizce)** döndürür.
- `es, de, fr, pt, ar` dilleri için yerelleştirilmiş ipucu kataloğu **hiç yoktur** (**885 / 885 = %100 İngilizce**).

### 3.3. Ayrıntılı Talimat (`e.st`) Asimetrisi (P1)
- `ex-real873.js` içindeki **514** egzersizde harekete özel adım adım İngilizce talimat (`e.st`) bulunur. Yalnızca **3** `ex-real873.js` egzersizinde `e.st` yoktur ve `en` modunda `EXCUE_EN[e.tp]` yedeğine düşer:
  1. `fd_iron_cross` (`"Iron Cross"`, `tp: "ohp"`)
  2. `fd_side_bridge` (`"Side Bridge"`, `tp: "plank"`)
  3. `fd_side_jackknife` (`"Side Jackknife"`, `tp: "crunch"`)
- `en` modunda: **514** egzersiz harekete özel `e.st` talimatını, **371** egzersiz (`360 exlib + 8 balance + 3 real873`) genel `EXCUE_EN[e.tp]` şablonunu gösterir.
- `tr` modunda: `e.st` hiç çevrilmediği için 517 `ex-real873.js` egzersizinin tamamı 2 cümlelik genel `EXCUE[e.tp]` şablonunu gösterir (ör. tüm köpük rulo / SMR ve özel esneme hareketleri aynı genel `"Sırtı düz tutarak kontrollü esne..."` metnini alır).
- `es, de, fr, pt, ar` modlarında: Hem yerelleştirme yoktur hem de `en` modundaki özel `e.st` adımları bile gösterilmeyip 2 cümlelik genel İngilizce `EXCUE_EN[e.tp]` gösterilir.

---

## 4. Meta Veri Etiketleri (`e.r`, `e.q`, `e.l`, `EXCAT[e.c]`, `EXKIND[e.k]`, Filtreler)

885 egzersizdeki tüm benzersiz meta veri değerleri 6 yabancı dil (`en, es, de, fr, pt, ar`) için `T.catalog(lang)` üzerinden doğrudan eşleşme, İngilizce fallback ve Türkçe sızıntı açısından denetlenmiştir:

| Meta Veri Alanı | Benzersiz Değerler | `en` | `es` | `de` | `fr` | `pt` | `ar` | Durum |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **`e.r` (Bölge)** | 16 değer (`Arka bacak`, `Baldır`, `Bel`, `Biseps`, `Boyun`, `Göğüs`, `Kalça`, `Karın`, `Omuz`, `Sırt`, `Trapez`, `Triseps`, `Tüm vücut`, `Ön bacak`, `Ön kol`, `İç-dış bacak`) | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | Tam kapsam |
| **`e.q` (Ekipman — Baş Harf Büyük)** | 3 değer (`Ağırlıksız`, `Ev tipi`, `Salon`) — `exSheet` ve filtre çiplerinde kullanılır | 3/3 | 3/3 | 3/3 | 3/3 | 3/3 | 3/3 | Tam kapsam |
| **`e.q.toLowerCase()` (`exListHtml:22`)** | 3 değer (`ağırlıksız`, `ev tipi`, `salon`) — **Kütüphane listesinde kullanılır!** | **0/3** | **0/3** | **0/3** | **0/3** | **0/3** | **0/3** | **P0: 6 dilde Türkçe sızıntı!** |
| **`e.l` (Seviye)** | 3 değer (`Başlangıç`, `Orta`, `İleri`) | 3/3 | 3/3 | 3/3 | 3/3 | 3/3 | 3/3 | Tam kapsam |
| **`exLv()` Şablonları** | 2 değer (`başlangıç seviyesi`, `{0} seviye`) | 2/2 | 2/2 | 2/2 | 2/2 | 2/2 | 2/2 | Tam kapsam |
| **`EXCAT[e.c]` (Tür)** | 5 değer (`Güç`, `Esneme`, `Kardiyo`, `Pliyometrik`, `Denge`) | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | Tam kapsam |
| **`EXKIND[e.k]` (Kayıt Türü)** | 5 değer (`Ağırlık × tekrar`, `Tekrar (vücut ağırlığı)`, `Süreli tutuş`, `Aralıklı (tur)`, `Süre (dakika)`) | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | Tam kapsam |
| **`e.g` (Ana Grup)** | 6 değer (`Bacak`, `Karın`, `Kol`, `Omuz`, `Çekiş`, `İtiş`) | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | Tam kapsam |
| **`e.sec` (İkincil Kaslar)** | 15 değer | 15/15 | 15/15 | 15/15 | 15/15 | 15/15 | 15/15 | Tam kapsam |
| **Filtre Başlıkları (`exui.js:36`)** | 6 değer (`Tümü`, `Bölge`, `Tür`, `Ekipman`, `Filtre`, `Filtreleri temizle`) | **5/6** | **5/6** | **5/6** | **5/6** | **5/6** | **5/6** | **P1: `"Ekipman"` 6 dilde Türkçe sızıyor** |

### 4.1. P0 Kritik Hata: `exListHtml()` İçinde `T(e.q.toLowerCase())` (`exui.js:22`)
```js
// www/modules/gym/exui.js satır 22:
<span class="mut sm">${T(e.r||e.g)}${e.q?" · "+T(e.q.toLowerCase()):""}${e.l?" · "+exLv(e.l):""}</span>
```
- `i18n-en.js` ve `i18n-global.js` içinde yalnızca büyük harfle başlayan `"Ağırlıksız"`, `"Ev tipi"`, `"Salon"` anahtarları tanımlıdır.
- `exListHtml()` ise `e.q.toLowerCase()` çağırarak `T("ağırlıksız")`, `T("ev tipi")`, `T("salon")` arar. `T()` büyük/küçük harf duyarlı olduğu için **6 dilin hiçbirinde eşleşme bulamaz** ve doğrudan Türkçe dizeyi geri döndürür!
- Sonuç olarak kütüphanedeki **885 egzersizin tamamı**, liste görünümünde yabancı dillerde şöyle görünür:
  - `en`: `Quads · salon · beginner level` / `Hamstrings · ağırlıksız · beginner level`
  - `de`: `Oberschenkel vorn · salon · Anfängerniveau`
  - `ar`: `أمام الفخذ · salon · مستوى مبتدئ`
- Çözüm çok basittir: `T(e.q.toLowerCase())` yerine `T(e.q).toLowerCase()` (veya `exSheet`'teki gibi `T(e.q)`) kullanılmalıdır.

### 4.2. P1: `exui.js` İçinde Çevirisi Eksik veya `T()` ile Sarılmamış Arayüz Metinleri
1. **`"Ekipman"` (`exui.js:36`):** `T("Ekipman")` çağrılıyor ancak `i18n-en.js` ve `i18n-global.js` içinde `"Ekipman"` anahtarı yok. Filtre penceresinde **6 yabancı dilin tamamında** Türkçe `"Ekipman"` başlığı görünür.
2. **`exRefreshChips()` (`exui.js:42`):** `ok.textContent = \`${exFiltered().length} sonucu göster\`` satırında `T` etiketli şablonu unutulmuştur (satır 39'da `T\`${exFiltered().length} sonucu göster\`` varken satır 42'de yok). Kullanıcı filtre çipine tıkladığı anda buton metni Türkçe'ye döner.
3. **Diğer `T()` eksik metinler (`exui.js`):**
   - `EXMET` (`exui.js:54, 72, 82`): `"Tahmini 1TM"`, `"En ağır set"`, `"Hacim"` ve grafik alt metinleri (`exui.js:81, 83`: `"Grafik için en az iki seans gerekir..."`, `". seans"`).
   - `exRangeSheet` (`exui.js:211`): `<div class="lbl">Tekrar aralığı</div>`.
   - `exClick("gpl")` (`exui.js:247`): `toast("En az bir plaka kalmalı")`.

---

## 5. Önerilen Düzeltme Yol Haritası (Öncelik Sırasıyla)

1. **P0 (Hızlı Düzeltme — Dakikalar):**
   - `exui.js:22`: `T(e.q.toLowerCase())` → `T(e.q)` (veya `T(e.q).toLowerCase()`).
   - `i18n-en.js` & `i18n-global.js`: `"Ekipman"` için 6 dilde çeviri ekle (`Equipment`, `Equipamiento`, `Ausrüstung`, `Équipement`, `Equipamento`, `المعدات`).
   - `ex-global.js`: Eksik **27** Türkçe esneme/boyun egzersizi için İngilizce adları `EX_GLOBAL.EN` içine ekle.
   - `exui.js:42`: `ok.textContent = T\`${exFiltered().length} sonucu göster\``.
2. **P0 (Orta Kapsam — Türkçe & Çok Dilli İçerik):**
   - `ex-real873.js` içindeki **517** egzersiz için Türkçe ad sözlüğü (`EX_TR` veya `n` alanlarının yerelleştirilmesi) oluştur.
   - `excues.js`: 58 şablon için `es, de, fr, pt, ar` çevirilerini (`EXCUE_ES`, `EXCUE_DE`, `EXCUE_FR`, `EXCUE_PT`, `EXCUE_AR` veya kompakt çok dilli tablo) ekleyip `exui.js:95`'i buna bağla.
3. **P1 (Kalite ve Tutarlılık):**
   - `exui.js` içindeki tüm ham `e.n` / `gEx(...).n` kullanımlarını `EX_GLOBAL.name(...)` ile değiştir.
   - `exui.js:54, 81-83, 211, 247` içindeki `T()` eksik metinleri yerelleştir.
   - `es, de, fr, pt, ar` için en azından çekirdek/sık kullanılan egzersiz adlarını yerelleştir (veya bilinçli tasarım kararı olarak İngilizce standart ad kullanılacaksa bunu ürün kararında belgele).
