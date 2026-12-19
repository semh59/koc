# Beslenme QA Denetim Raporu #2 — 7 Dilde Besin Arama, İsim Çevirisi ve Hızlı Metin (Quick-Text) Ayrıştırıcı

- **Denetçi:** Bağımsız Beslenme QA Denetçisi #2
- **Kapsam:** `www/modules/nutrition/foods.js`, `www/modules/nutrition/food-global.js`, `www/modules/nutrition/quicklib.js`, `www/kernel/common.js`, `www/kernel/i18n.js`, `www/kernel/i18n-en.js`, `www/kernel/i18n-global.js` (+ UI entegrasyon kontrolü: `www/main/04-sheets.js`, `www/modules/nutrition/quickui.js`)
- **Yöntem:** Tüm dosyalar `www/index.html` yükleme sırasıyla (`common.js → i18n.js → i18n-en.js → i18n-global.js → foods.js → food-global.js → quicklib.js`) Node.js `vm` ortamında programatik olarak çalıştırıldı ve tüm metrikler deterministik olarak ölçüldü. Kod dosyalarında hiçbir değişiklik yapılmadı.

---

## Yönetici Özeti (P0 / P1 / P2)

| Öncelik | Bulgu Özeti | Etki |
| :--- | :--- | :--- |
| **P0** | **`QuickLib.parse` bitişik gram/ml (`150g`, `100g`, `200ml`), boşlukla ayrılmış çoklu öğe ve ES/DE/FR/PT bağlaçlarını (`y`, `con`, `mit`, `avec`, `e`) ayrıştıramıyor** | 20 gerçek çoklu öğe cümlesinden **11'i kısmen veya tamamen `MISS`** oldu; bitişik gram içerenlerin **%100'ü** başarısız. |
| **P0** | **`QuickLib.parse` yanlış besin eşleştirme ve sessiz miktar/kalori bozulmaları üretiyor** | `"200 ml süt"` → `Bademli sütlü çikolata` (216 kcal); `"1 orta patates"` → `Hamburger menü` (777 kcal); `"2 eggs"` → `Menemen` (400 g / 388 kcal); `"1 Ei"` → `Protein tozu` (106 kcal); `"yarım avokado"` → `0,5 × 1/2 adet` = çeyrek avokado (50 g / 80 kcal); birim uyuşmazlığında `q` sessizce `1`'e sıfırlanıyor. |
| **P0** | **5 global dilde (`es, de, fr, pt, ar`) besin görünen adı çevirisi %0; İngilizce dahil tüm yabancı dillerde 949 besinin 382'si (%40,3) ham Türkçe, 208'i (%21,9) bozuk "Tarzanca" (`autoEn`) sızdırıyor** | Yalnızca **359 / 949 (%37,8)** besinin gerçek İngilizce adı var; `es/de/fr/pt/ar` için **0 / 949** yerelleştirilmiş ad mevcut. Ayrıca `sheetPortion` (`04-sheets.js:258`) ve `QuickLib.label` (`quicklib.js:98-101`) `FOOD_GLOBAL.name(f)` bile çağırmıyor. |
| **P1** | **Yabancı dil aramalarında `foodSearch` sıralama (ranking) hatası ve `0`-sonuç kırılması** | `de: "hühnchen"` **0 sonuç** döndürdü (`MULTI` sadece `hähnchen` içeriyor, `fuzzySearch` UI'da hiç çağrılmıyor). `en: "chicken"` → Top-1 `Butter Chicken with rice`; `en: "egg"` ve `"rice"` → Top-1 `Egg Fried Rice`; `fr: "oeuf"` → Top-1 `Boeuf Bourguignon`. |
| **P1** | **Kısmi alt-dize (substring) eşleşmeleri yanlış sonuç üretiyor** | `tr: "INCE"` → `Ayva` (`quince` içinde `ince`); `pt: "ovo"` #2 → `Kaşar peyniri` (`provolone` içinde `ovo`); `de: "1 Ei"` → `Protein tozu` (`peynir`/`protein` içinde `ei`); `tr: "200 ml süt"` → `Bademli sütlü çikolata` (`bademli` içinde `ml`). |
| **P1** | **`FOOD_GLOBAL.EN` içinde 44 adet sahipsiz (orphaned) anahtar var** | `EN` sözlüğündeki 414 anahtarın 359'u `FOODS`'ta, 11'i `recipelib.js`'de, **44'ü hiçbir yerde eşleşmiyor** (örn. `EN`'de `"Elma ve fıstık ezmesi"`, `FOODS`'ta `"Elma dilimleri ve fıstık ezmesi"`). |
| **P2** | **Porsiyon etiketleri 7 dilde yerelleştirilmemiş ve `MULTI` sözlüğü yalnızca 28 / 949 (%2,95) besini kapsıyor** | İngilizce/Avrupa/Arapça kullanıcılar `"1 adet (50 g)"`, `"1 yemek kaşığı (20 g)"` gibi ham Türkçe porsiyon etiketleri görüyor; `ar` aramaları (`بيض`, `أرز`, `حليب`) yalnızca 1'er sonuç döndürüyor. |

---

## 1. 949 Besin İçin 7 Dil Kapsama Denetimi (`FOOD_GLOBAL.name(f)`)

`FOODS` veri seti tam **949** besin içermektedir (`www/modules/nutrition/foods.js`).  
`FOOD_GLOBAL.name(f)` fonksiyonunun implementasyonu (`www/modules/nutrition/food-global.js:195`):

```js
const name=f=>(typeof T!=="undefined"&&T.lang()!=="tr"&&(EN[f.n]||autoEn(f.n)))||f.n;
```

Bu mimarinin doğrudan sonucu olarak `T.lang() !== "tr"` olan **tüm 6 dil** (`en, es, de, fr, pt, ar`) birebir aynı çıktıyı alır; İspanyolca, Almanca, Fransızca, Portekizce ve Arapça için hiçbir besin görünen adı tablosu yoktur.

### 1.1 Dil Bazlı Kesin Sayılar (Toplam = 949 Besin)

| Dil | Yerel Dilde Çeviri (`native`) | `EN` Sözlük Eşleşmesi | `autoEn` Karma (Turkglish) | Ham Türkçe Sızıntısı (`f.n`) | Toplam Türkçe / Bozuk Sızıntı (`autoEn` + Ham TR) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **`tr`** | **949** (%100,0) | — | — | 0 | 0 (%0,0) |
| **`en`** | **359** (%37,8) | 359 (%37,8)* | 208 (%21,9) | **382** (%40,3) | **590** (%62,2) |
| **`es`** | **0** (%0,0) | 359 (EN fallback) | 208 (EN/TR karma) | **382** (%40,3) | **590** (EN hariç) / **949** (yerel dil eksik) |
| **`de`** | **0** (%0,0) | 359 (EN fallback) | 208 (EN/TR karma) | **382** (%40,3) | **590** (EN hariç) / **949** (yerel dil eksik) |
| **`fr`** | **0** (%0,0) | 359 (EN fallback) | 208 (EN/TR karma) | **382** (%40,3) | **590** (EN hariç) / **949** (yerel dil eksik) |
| **`pt`** | **0** (%0,0) | 359 (EN fallback) | 208 (EN/TR karma) | **382** (%40,3) | **590** (EN hariç) / **949** (yerel dil eksik) |
| **`ar`** | **0** (%0,0) | 359 (EN fallback) | 208 (EN/TR karma) | **382** (%40,3) | **590** (EN hariç) / **949** (yerel dil eksik) |

> \* `EN` sözlüğünde eşleşen 359 besinin 14'ü uluslararası ortak isimdir (`Pizza`, `Hamburger`, `Kefir`, `Mango`, `Granola`, `Mozzarella`, `Papaya`, `Donut`, `Cheesecake`, `Brownie`, `Tofu`, `Granola bar`, `Espresso`, `Quiche Lorraine`).

### 1.2 Temel 106 Besin (`FOOD_CORE = 106`) İçindeki Sızıntılar
En sık kullanılan ilk 106 temel besinde bile:
- **73** besin `EN` sözlüğünde, **10** besin `autoEn` karma çıktısında, **23** besin ise **%100 ham Türkçe** olarak sızmaktadır:
  - Gündelik evrensel besin örnekleri: `Şeker`, `Meyve suyu`, `Haşlanmış mısır`, `İncir (taze)`, `Kuru üzüm`, `Kuru kayısı`, `Bisküvi (petibör)`, `Cips`
  - Yerel yemek/tatlı örnekleri: `Pekmez`, `Lahmacun`, `Ezogelin çorbası`, `Tarhana çorbası`, `Yayla çorbası`, `Karnıyarık`, `İmam bayıldı`, `Zeytinyağlı yaprak sarma`, `Baklava`, `Sütlaç`, `Kazandibi`, `Künefe`, `Aşure`, `Helva (tahin)`, `Lokum`

### 1.3 `autoEn` Çıktılarının Kalite Sorunu (208 Besin)
`autoEn` (`food-global.js:159-176`) yalnızca 39 regex değişimi yaptığı için ürettiği **208** ismin **145'i (%69,7)** hâlâ Türkçe özel harf (`ç, ğ, ı, İ, ö, ş, ü`) içermekte ve neredeyse tamamı yarım Türkçe/yarım İngilizce ("Tarzanca") ve büyük/küçük harf bozukluğu olan adlar üretmektedir:
- `"Tost (kaşarlı)"` → `"toast (kaşarlı)"`
- `"İçli köfte"` → `"İçli meatball"`
- `"Etli sebze yemeği"` → `"Etli sebze stew"`
- `"Zeytinyağlı taze fasulye"` → `"Zeytinyağlı taze bean"`
- `"Kuru fasulye (çiğ)"` → `"Kuru bean (raw)"`
- `"Somon, kinoa ve avokado kasesi"` → `"salmon, kinoa ve avokado bowl"`
- `"Yulaf, soya sütü ve muz kasesi"` → `"Yulaf, soya sütü ve muz bowl"`
- `"Makarna (çiğ)"` → `"pasta (raw)"`

### 1.4 `FOOD_GLOBAL.EN` İçindeki 44 Sahipsiz (Orphaned) Anahtar (P1)
`FOOD_GLOBAL.EN` toplam **414** anahtar içerir:
- **359** anahtar `FOODS` içinde birebir eşleşir.
- **11** anahtar `recipelib.js` hazır tarifleriyle eşleşir.
- **44** anahtar ise **ne `FOODS`'ta ne de `recipelib.js`'de mevcuttur**. Çoğu, `FOODS`'taki isimlerle küçük yazım farkı olan fitness kaseleri/shake'leridir:
  - `EN`: `"Izgara somon, kinoa ve avokado kasesi"` ↔ `FOODS`: `"Somon, kinoa ve avokado kasesi"`
  - `EN`: `"Elma ve fıstık ezmesi"` ↔ `FOODS`: `"Elma dilimleri ve fıstık ezmesi"`
  - `EN`: `"Cottage peyniri ve ananas"` ↔ `FOODS`: `"Cottage peyniri ve ananas kasesi"`
  - `EN`: `"Yumurta akı, ıspanak ve mantar omlet"` ↔ `FOODS`: `"Yumurta akı ve ıspanaklı omlet"`
  - `EN`: `"Whey protein ve yarım yağlı süt shake"` ↔ `FOODS`: `"Protein shake (sütlü)"`
  - Ayrıca `Americano`, `Latte`, `Cappuccino` `FOODS`'ta hiç yer almıyor.

### 1.5 UI Entegrasyon Sızıntıları
- `www/main/04-sheets.js:258` (`sheetPortion`): Arama listesinde `FOOD_GLOBAL.name(f)` gösterilse de, kullanıcı bir besine dokunduğunda açılan porsiyon seçim ekranı `<h3>${esc(curFood.n)}</h3>` basarak **ham Türkçe ada geri dönmektedir**.
- `www/modules/nutrition/quicklib.js:98-101` (`QuickLib.label`): Önizleme ve günlüğe kaydedilen metin `f.n` ve ham Türkçe porsiyon etiketi `f.u[r.por][0]` kullanmaktadır (örn. EN modunda `"Tam buğday ekmeği, 2 × 1 dilim (30 g)"`).

---

## 2. 7 Dilde Arama Doğruluğu Denetimi (`foodSearch` & `FOOD_GLOBAL`)

35 gerçek kullanıcı sorgusu 7 dilde `foodSearch(q, 8, FOODS)` ve `FOOD_GLOBAL.fuzzySearch(q, FOODS, 5)` ile test edildi.

### 2.1 Tüm 35 Sorgu Sonuç Tablosu

| # | Dil | Sorgu | `foldTr` | Sonuç Sayısı | Top-1 (TR → Görünen Ad) | Top-2 | Durum / Tespit |
| :-: | :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `tr` | `tavuk` | `tavuk` | 8 | Izgara tavuk göğsü | Fırın tavuk but | ✅ Doğru |
| 2 | `tr` | `yumurta` | `yumurta` | 8 | Haşlanmış yumurta | Sahanda yumurta | ✅ Doğru |
| 3 | `tr` | `pilav` | `pilav` | 8 | Pirinç pilavı | Bulgur pilavı | ✅ Doğru |
| 4 | `tr` | `TAVUK` | `tavuk` | 8 | Izgara tavuk göğsü | Fırın tavuk but | ✅ Doğru |
| 5 | `tr` | `INCE` | `ince` | 1 | **Ayva** | — | ⚠️ **P1 Yanlış eşleşme** (`quince` içinde `ince`) |
| 6 | `tr` | `Ispanak` | `ispanak` | 8 | Ispanak (çiğ) | Ispanak (haşlanmış) | ✅ Doğru |
| 7 | `tr` | `ISPANAK` | `ispanak` | 8 | Ispanak (çiğ) | Ispanak (haşlanmış) | ✅ Doğru |
| 8 | `tr` | `elma` | `elma` | 8 | Elma | Elma suyu | ✅ Doğru |
| 9 | `tr` | `yoğurt` | `yogurt` | 8 | Yoğurt (tam yağlı) | Yoğurt (yarım yağlı) | ✅ Doğru |
| 10 | `tr` | `ekmek` | `ekmek` | 8 | Beyaz ekmek | Ev yapımı ekmek | ✅ Doğru |
| 11 | `en` | `chicken` | `chicken` | 8 | **Butter Chicken with rice** `[Öğün]` | Grilled chicken breast | ❌ **P1 Yanlış Top-1** |
| 12 | `en` | `egg` | `egg` | 8 | **Egg Fried Rice** `[Öğün]` | Boiled egg | ❌ **P1 Yanlış Top-1** |
| 13 | `en` | `rice` | `rice` | 8 | **Egg Fried Rice** `[Öğün]` | Rice pilaf | ❌ **P1 Yanlış Top-1** |
| 14 | `en` | `oats` | `oats` | 6 | Rolled oats (dry) | Oats (raw) | ✅ Doğru |
| 15 | `en` | `banana` | `banana` | 5 | Banana | Protein shake (muzlu ve yulaflı) | ⚠️ Top-1 doğru; #2/#3 Türkçe sızıyor |
| 16 | `en` | `whey` | `whey` | 3 | **Protein bar (whey & oats)** | Whey protein powder | ⚠️ Top-1 bar; whey tozu #2 |
| 17 | `en` | `avocado` | `avocado` | 5 | Avocado | Avocado egg toast | ⚠️ Top-1 doğru; #3 `salmon, kinoa ve avokado bowl` |
| 18 | `en` | `salmon` | `salmon` | 8 | Grilled salmon | Salmon (raw) | ✅ Doğru |
| 19 | `en` | `bread` | `bread` | 8 | White bread | Whole wheat bread | ✅ Doğru |
| 20 | `en` | `milk` | `milk` | 8 | Whole milk | Milk chocolate | ⚠️ #2 çikolata (`Yarım yağlı süt` #3) |
| 21 | `en` | `yogurt` | `yogurt` | 8 | Whole yogurt | Low-fat yogurt | ✅ Doğru |
| 22 | `es` | `pollo` | `pollo` | 6 | Grilled chicken breast | Roasted chicken breast | ✅ Arama doğru (ad EN) |
| 23 | `es` | `huevo` | `huevo` | 2 | **Huevos Rancheros** `[Öğün]` | Boiled egg | ❌ **P1 Yanlış Top-1** |
| 24 | `de` | `hühnchen` | `huhnchen` | **0** | *(Sonuç yok)* | — | ❌ **P1 0-Sonuç Hatası** (`fuzzySearch` 2 sonuç buluyor ama UI çağırmıyor) |
| 25 | `de` | `haferflocken` | `haferflocken` | 2 | Rolled oats (dry) | Magerquark & blueberry bowl | ✅ Arama doğru (ad EN) |
| 26 | `fr` | `poulet` | `poulet` | 3 | Grilled chicken breast | Roasted chicken breast | ✅ Arama doğru (ad EN) |
| 27 | `fr` | `oeuf` | `oeuf` | 3 | **Boeuf Bourguignon** `[Öğün]` | Boiled egg | ❌ **P1 Yanlış Top-1** (`boeuf` içinde `oeuf`) |
| 28 | `pt` | `frango` | `frango` | 4 | Grilled chicken breast | Roasted chicken breast | ✅ Arama doğru (ad EN) |
| 29 | `pt` | `ovo` | `ovo` | 2 | Boiled egg | **Kashar / Provolone cheese** | ⚠️ **P1 Yanlış #2** (`provolone` içinde `ovo`) |
| 30 | `pt` | `arroz` | `arroz` | 3 | **Brazilian Rice & Beans** `[Öğün]` | White rice (cooked) | ❌ **P1 Yanlış Top-1** |
| 31 | `ar` | `دجاج` | `دجاج` | 4 | Grilled chicken breast | Roasted chicken breast | ✅ Arama doğru (ad EN) |
| 32 | `ar` | `بيض` | `بيض` | 1 | Boiled egg | — | ⚠️ Yalnızca 1 sonuç (omlet/sahanda/çiğ yok) |
| 33 | `ar` | `أرز` | `ارز` | 1 | White rice (cooked) | — | ✅ Hemze NFD ile doğru katlandı; ama 1 sonuç |
| 34 | `ar` | `خبز` | `خبز` | 2 | White bread | Whole wheat bread | ✅ Arama doğru (ad EN) |
| 35 | `ar` | `حليب` | `حليب` | 1 | Whole milk | — | ⚠️ Yalnızca 1 sonuç (yarım yağlı/yağsız yok) |

### 2.2 Kök Neden Analizi (Arama ve Sıralama)
1. **Türkçe `I → ı` Katlama (`foldTr`, `common.js:3`):**
   - `String(s||"").toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replace(/ı/g,"i")`
   - `Ispanak`, `ISPANAK`, `İncir`, `İNCİR`, `PİRİNÇ`, `PIRINÇ`, `KISIR`, `ÇİĞ`, `أرز` → tamamı beklenen şekilde ASCII tabanlı/aksansız forma katlanmaktadır (`ispanak`, `incir`, `pirinc`, `kisir`, `cig`, `ارز`). Dolayısıyla **`I → ı` katlama kaynaklı 0-sonuç hatası bulunmamıştır**.
2. **Yabancı Dil Sorgularında Yanlış Top-1 Hatası (`foods.js:993-994`):**
   - `foodSearch` yalnızca Türkçe `f.n` üzerinde `rank 0..3` verirken, İngilizce ve `MULTI` çevirilerinin eklendiği `f.a` (alias) alanına **sabit `rank 4`** vermektedir.
   - Bu yüzden parantez içinde İngilizce veya yerel ad barındıran hazır yemekler (`Tereyağlı tavuk köri (Butter Chicken)`, `Yumurtalı kızarmış pirinç (Egg Fried Rice)`, `Fransız dana yahni (Boeuf bourguignon)`, `Huevos rancheros`, `Brezilya pirinç ve fasulye (Arroz com feijão)`), `f.n` eşleşmesiyle `rank 0..2 (+1 öğün cezası = 1..3)` alarak, gerçek temel besinlerin (`rank 4`) önüne geçmektedir!
3. **`de: "hühnchen"` 0-Sonuç Hatası ve Ölü Kod `fuzzySearch`:**
   - `FOOD_GLOBAL.MULTI` (`food-global.js:130`) `"Izgara tavuk göğsü"` için `hahnchen hähnchen` tanımlamış ama Almancada çok yaygın olan `hühnchen` kelimesini eklememiştir.
   - `FOOD_GLOBAL.fuzzySearch` (`food-global.js:219`) edit-distance ≤ 1 ile `"hühnchen"` için 2 sonuç bulabilmesine rağmen, **`04-sheets.js` veya başka hiçbir UI dosyası `fuzzySearch`'ü hiç çağırmamaktadır**.
4. **Kelime Sınırı (Word Boundary) Eksikliği (`foods.js:993`):**
   - `ws.every(w => n.includes(w) || al.includes(w))` kontrolü kelime sınırı (`" " + w`) kullanmadığı için kısa sorgular başka kelimelerin içindeki rastgele harf dizileriyle eşleşmektedir: `ince` ∈ `quince` (Ayva), `ovo` ∈ `provolone` (Kaşar peyniri), `oeuf` ∈ `boeuf` (Dana yahni), `ei` ∈ `protein`/`peynir`.

---

## 3. Hızlı Metin Doğal Dil Ayrıştırıcısı Denetimi (`QuickLib.parse`)

20 gerçek çoklu öğe cümlesi TR (7), EN (5), ES (2), DE (2), FR (2), PT (2) dillerinde `QuickLib.parse(text, FOODS)` ile test edildi.

### 3.1 Tüm 20 Cümle Test Sonuçları

| # | Dil | Girdi Cümlesi | Satır | Ayrıştırılan Öğeler (`foodTr` · `label` · `g` · `kcal` · `flag`) | Sonuç |
| :-: | :-: | :--- | :-: | :--- | :--- |
| 1 | `tr` | `"2 yumurta 1 dilim beyaz peynir"` | 1 | **MISS:** `"2 yumurta 1 dilim beyaz peynir"` (`q:2, name:"yumurta 1 dilim beyaz peynir"`) | ❌ **P0** Bölünemedi |
| 2 | `tr` | `"150g tavuk göğsü ve 100g pirinç pilavı"` | 2 | **MISS:** `"150g tavuk göğsü"` (`q:null`); **MISS:** `"100g pirinç pilavı"` (`q:null`) | ❌ **P0** `150g` ayrıştırılamadı |
| 3 | `tr` | `"1 kase yoğurt 30g badem"` | 1 | **MISS:** `"1 kase yoğurt 30g badem"` (`q:1, unit:"kase", name:"yogurt 30g badem"`) | ❌ **P0** Bölünemedi |
| 4 | `tr` | `"2 dilim tam buğday ekmeği, yarım avokado, 1 haşlanmış yumurta"` | 3 | 1) Tam buğday ekmeği · 60 g · 151 kcal ✅<br>2) **Avokado · `0,5 × 1/2 adet (100 g)` · 50 g · 80 kcal** ⚠️<br>3) Haşlanmış yumurta · 50 g · 78 kcal ✅ | ⚠️ **P0 Çarpan Hatası:** `yarım avokado` çeyrek (50 g) oldu! |
| 5 | `tr` | `"1,5 porsiyon mercimek çorbası ve 1 adet simit"` | 2 | 1) **Mercimek çorbası · `1 kase (250 g)` · `q:1` · 250 g · 158 kcal · `flag:unit`** ⚠️<br>2) Simit · 120 g · 368 kcal ✅ | ⚠️ **P0 Çarpan Hatası:** `1,5` sessizce `1` yapıldı! |
| 6 | `tr` | `"bir buçuk kase yulaf ezmesi ve 200 ml süt"` | 2 | 1) **Yulaf ezmesi (kuru) · `4 yemek kaşığı (40 g)` · `q:1` · 40 g · 152 kcal · `flag:unit`** ⚠️<br>2) **Bademli sütlü çikolata · `1 bar (41 g)` · `q:1` · 41 g · 216 kcal · `flag:qty`** ❌ | ❌ **P0 Kritik Hata:** `200 ml süt` → çikolata barı! `1,5` → `1`! |
| 7 | `tr` | `"200 g ızgara somon, 1 orta patates, 1 yemek kaşığı zeytinyağı"` | 3 | 1) Izgara somon · 200 g · 392 kcal ✅<br>2) **Hamburger menü (tek köfte, orta patates, kola) · 584 g · 777 kcal** ❌<br>3) Zeytinyağı · 10 g · 88 kcal ✅ | ❌ **P0 Kritik Hata:** `1 orta patates` → 777 kcal Hamburger menü! |
| 8 | `en` | `"2 eggs and 1 banana"` | 2 | 1) **Menemen · `2 × 1 porsiyon (200 g)` · 400 g · 388 kcal** ❌<br>2) Muz · 120 g · 107 kcal ✅ *(label TR: `"Muz, 1 orta (120 g)"`)* | ❌ **P0 Kritik Hata:** `2 eggs` → 2 porsiyon Menemen (388 kcal)! |
| 9 | `en` | `"150g chicken breast 100g rice"` | 1 | **MISS:** `"150g chicken breast 100g rice"` (`q:null`) | ❌ **P0** Bölünemedi + `150g` |
| 10 | `en` | `"1 cup oats and 1 scoop whey protein"` | 2 | 1) Yulaf ezmesi (kuru) · `40 g` · 152 kcal · `flag:unit` ⚠️<br>2) **MISS:** `"1 scoop whey protein"` (`name:"scoop whey protein"`) | ❌ **P1** `scoop` birimi yok |
| 11 | `en` | `"2 slices whole wheat bread with 1 tbsp peanut butter"` | 2 | 1) Tam buğday ekmeği · 60 g · 151 kcal ✅<br>2) Fıstık ezmesi · 16 g · 96 kcal ✅ | ✅ Doğru hesap *(label hâlâ TR)* |
| 12 | `en` | `"6 oz salmon and 1 bowl green salad"` | 2 | 1) Izgara somon · 170,1 g · 333 kcal ✅<br>2) Yeşil salata · 100 g · 15 kcal ✅ | ✅ Doğru hesap *(label hâlâ TR)* |
| 13 | `es` | `"2 huevos y 100g arroz"` | 1 | **MISS:** `"2 huevos y 100g arroz"` | ❌ **P0** `y` bağlacı + `100g` + çoğul `huevos` yok |
| 14 | `es` | `"150g pollo con 1 manzana"` | 1 | **MISS:** `"150g pollo con 1 manzana"` | ❌ **P0** `con` bağlacı + `150g` |
| 15 | `de` | `"100g Haferflocken mit 200ml Milch"` | 1 | **MISS:** `"100g Haferflocken mit 200ml Milch"` | ❌ **P0** `mit` bağlacı + `100g`/`200ml` |
| 16 | `de` | `"2 Scheiben Brot und 1 Ei"` | 2 | 1) **Vollkornbrötchen · 190 g · 382 kcal · `q:1` · `flag:unit`** ❌<br>2) **Protein tozu (whey) · 30 g · 106 kcal** ❌ | ❌ **P0 Kritik Hata:** `Brot`→peynirli sandviç, `1 Ei`→Protein tozu! |
| 17 | `fr` | `"2 oeufs et 1 tranche pain"` | 2 | 1) **MISS:** `"2 oeufs"` (çoğul yok)<br>2) Beyaz ekmek · 30 g · 80 kcal ✅ | ❌ **P1** Çoğul `oeufs` yok |
| 18 | `fr` | `"150g poulet avec 100g riz"` | 1 | **MISS:** `"150g poulet avec 100g riz"` | ❌ **P0** `avec` bağlacı + `150g` |
| 19 | `pt` | `"150g frango e 100g arroz"` | 1 | **MISS:** `"150g frango e 100g arroz"` | ❌ **P0** `e` bağlacı + `150g` |
| 20 | `pt` | `"2 ovos e 1 banana"` | 1 | **MISS:** `"2 ovos e 1 banana"` | ❌ **P0** `e` bağlacı + çoğul `ovos` yok |

**Özet Skor (20 Cümle):**
- **Tam doğru ayrıştırılan:** yalnızca **2 / 20 (%10)** (Test #11 ve #12; üstelik bunlarda bile `QuickLib.label()` ham Türkçe çıktı üretiyor).
- **Tamamen veya kısmen `MISS` (eşleşmeyen):** **11 / 20 (%55)**.
- **Yanlış besin veya yanlış gram/kalori çarpanı üreten:** **7 / 20 (%35)** (Test #4, #5, #6, #7, #8, #10, #16).

### 3.2 `QuickLib.parse` Kök Nedenleri (Kod Satırlarıyla)
1. **Bitişik sayı+birim ayrıştırılmıyor (`quicklib.js:31, 40, 50`):**
   - `tok()` sayı ile birim arasına boşluk koymuyor (`"150g"` tek token olarak kalıyor). `numOf("150g")` `null` döndürdüğü için `"150g"`, `"100g"`, `"30g"`, `"200ml"` içeren **tüm** ifadeler `q: null` ile başarısız oluyor.
2. **`ml` / `l` / `scoop` / `ölçek` / `orta` birimleri eksik (`quicklib.js:17-30, 50`):**
   - `gm` regex'i sadece `g|gr|gram|grams|kg|oz|ounces?|lb|lbs` kabul ediyor; sıvı birimleri (`ml`, `cl`, `l`, `lt`) hiç yok! `"200 ml süt"` yazıldığında `q=200`, `name="ml sut"` oluyor; `q > MAX_Q(20)` yüzünden `flag:"qty"` ve `q=1` atanıyor, `"ml sut"` sorgusu da `badeMLi sutlu cikolata` ile eşleşiyor!
   - `scoop` / `ölçek` ve `orta` (medium) `UNITS` listesinde yok; `"1 orta patates"` → `Hamburger menü (tek köfte, orta patates, kola)` (777 kcal) döndürüyor!
3. **Çok dilli bağlaç ve boşlukla ayrılmış çoklu öğe bölünmesi eksik (`quicklib.js:63`):**
   - Segment regex'i: `/(?<!\d),|,(?!\d)|;|\s+(?:ve|and|with|und|et)\s+|\s*&\s*/i`
   - İspanyolca (`y`, `con`), Almanca (`mit`), Fransızca (`avec`), Portekizce (`e`, `com`) ve Arapça (`و`) bağlaçları eksik. Ayrıca virgül/bağlaç olmadan yazılan `"2 yumurta 1 dilim beyaz peynir"` gibi en doğal kullanıcı girişleri sayı sınırı (`\s+(?=\d)`) ile bölünmediği için tek parça kalıp `MISS` oluyor.
4. **Birim uyuşmazlığında `q` miktarının sessizce `1`'e ezilmesi (`quicklib.js:85`):**
   - `if(i>=0)por=i; else{flag="unit"; q=1}` satırı, kullanıcının girdiği `1,5` veya `2` miktarını silip `1` yapıyor.
5. **Kesirli varsayılan porsiyonlarda çift-bölme hatası (`quicklib.js:92`):**
   - `Avokado` ilk porsiyonu `"1/2 adet (100 g)"` olarak tanımlı. Kullanıcı `"yarım avokado"` (`q=0.5`) yazdığında `100 g × 0.5 = 50 g` hesaplayarak yarım yerine **çeyrek avokado** (80 kcal) kaydediyor.
6. **Çoğul formlar (`eggs`, `huevos`, `oeufs`, `ovos`) ve kısa kelime eşleşmeleri:**
   - `FOOD_GLOBAL.MULTI` ve `ALIASES` çoğunlukla tekil form içerdiği için `"2 eggs"` → `Haşlanmış yumurta` (`egg`) yerine içinde `"scrambled eggs"` geçen `Menemen`'e (400 g / 388 kcal) eşleşiyor; `"2 oeufs"`, `"2 huevos"`, `"2 ovos"` hiç bulunamıyor.

---

## 4. Önceliklendirilmiş Düzeltme Önerileri

1. **[P0] `QuickLib` ön-işleyici ve ayrıştırıcı onarımı (`quicklib.js`):**
   - `tok()` içinde sayı-birim ayrımı ekle: `.replace(/(\d)(g|gr|gram|grams|kg|ml|l|lt|oz|lb|lbs)\b/gi, "$1 $2")`.
   - `gm` regex'ine `ml|cl|l|lt` ekle (`ml` → 1 g yoğunluk yaklaşımı, `l`/`lt` → 1000 g); `UNITS` listesine `olcek`, `scoop`, `scoops`, `orta`, `medium`, `kucuk`, `buyuk` ekle.
   - `segments()` regex'ine `y|con|mit|avec|e|com|و` bağlaçlarını ve metin ortasındaki yeni öğe sayı sınırlarını (`(?<=[^\d,.])\s+(?=\d+(?:[.,]\d+)?\s*(?:g|gr|ml|kg|oz|lb|adet|dilim|kase|bardak|porsiyon|slice|cup|bowl|tbsp|tsp|\p{L}))`) ekle.
   - `pick()` içinde `else { flag = "unit"; }` yaparken kullanıcının `q` değerini **sıfırlama**; ayrıca varsayılan porsiyon etiketi `1/2` veya `4 yemek kaşığı` gibi 1'den farklı katsayı içeriyorsa `yarım`/`bir` çarpanını buna göre normalize et.
   - `QuickLib.label()` içinde `FOOD_GLOBAL.name(f)` kullan.
2. **[P0] 7 Dilde Besin Görünen Adları ve UI Tutarlılığı (`food-global.js`, `04-sheets.js`):**
   - 44 sahipsiz `EN` anahtarını gerçek `FOODS` isimleriyle hizala; `FOOD_CORE` içindeki 23 ham Türkçe temel besini ve `autoEn` ile bozulan 208 besini tam İngilizceye çevir.
   - `es, de, fr, pt, ar` için en azından temel 150-200 besinin yerel görünen adlarını ve arama çoğullarını (`huevos`, `oeufs`, `ovos`, `hühnchen`, `eggs`) ekle.
   - `04-sheets.js:258` (`sheetPortion`) başlığını `FOOD_GLOBAL.name(curFood)` yapacak şekilde düzelt ve porsiyon birim etiketlerini (`adet`, `dilim`, `kase`, `yemek kaşığı`, `su bardağı`, `porsiyon`) `T()` ile yerelleştir.
3. **[P1] `foodSearch` Sıralama, Kelime Sınırı ve `fuzzySearch` Bağlantısı (`foods.js`, `04-sheets.js`):**
   - `foodSearch`'te `f.a` (alias) üzerindeki tam kelime eşleşmelerini `rank 1` seviyesine yükselt (veya aktif dil `tr` değilse `FOOD_GLOBAL.name(f)` üzerinde `rank 0..2` çalıştır); böylece `chicken` → `Grilled chicken breast`, `egg` → `Boiled egg`, `rice` → `White rice` Top-1 olur.
   - Alias ve isim aramalarında kısa terimler (`len <= 4`: `ei`, `ovo`, `ince`, `ml`) için kelime sınırı (`" " + w`) zorunlu kıl.
   - `04-sheets.js` içinde `foodSearch` 0 sonuç döndürdüğünde `FOOD_GLOBAL.fuzzySearch` fallback'ini devreye al.
