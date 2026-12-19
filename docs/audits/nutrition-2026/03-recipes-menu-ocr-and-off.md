# Bağımsız Beslenme QA Denetim Raporu #3: Hazır Tarifler, Haftalık Menü, Alışveriş Listesi, Etiket OCR, OFF ve Tarif URL

**Denetim Tarihi:** 2026-12-17  
**Denetçi:** Bağımsız Beslenme QA Denetçisi #3  
**Kapsam:**  
- [foods.js](file:///d:/PROJECT/NeoWell/www/modules/nutrition/foods.js) (949 besin)
- [recipelib.js](file:///d:/PROJECT/NeoWell/www/modules/nutrition/recipelib.js) (20 hazır tarif)
- [menulib.js](file:///d:/PROJECT/NeoWell/www/modules/nutrition/menulib.js) & [menuui.js](file:///d:/PROJECT/NeoWell/www/modules/nutrition/menuui.js)
- [labellib.js](file:///d:/PROJECT/NeoWell/www/modules/nutrition/labellib.js), [ocrui.js](file:///d:/PROJECT/NeoWell/www/modules/nutrition/ocrui.js) & [lablib.js](file:///d:/PROJECT/NeoWell/www/modules/labs/lablib.js) (`fold`)
- [offlib.js](file:///d:/PROJECT/NeoWell/www/modules/nutrition/offlib.js) & [04-sheets.js](file:///d:/PROJECT/NeoWell/www/main/04-sheets.js)
- [recipeurl.js](file:///d:/PROJECT/NeoWell/www/modules/nutrition/recipeurl.js) & [recipeui.js](file:///d:/PROJECT/NeoWell/www/modules/nutrition/recipeui.js)

**Yöntem:** Tüm modüller Node.js VM ortamında gerçek bağımlılıklarıyla (`common.js`, `algo.js`, `loglib.js`, `lablib.js`, `foods.js`) programatik olarak yüklendi; 20 hazır tarifin tamamı, tüm diyet/kalori kombinasyonlarında haftalık menü üretimi, 1–6 kişi alışveriş listesi ölçekleme ve kategorilendirmesi, 15 gerçekçi OCR etiket senaryosu, 12 Open Food Facts kenar durumu ve 9 JSON-LD tarif URL senaryosu doğrudan çalıştırılarak doğrulandı.

---

## Yönetici Özeti (P0 / P1 / P2)

| Öncelik | Sayı | Özet Bulgular |
|---|---:|---|
| **P0 (Kritik)** | 3 | 1) Haftalık menü PDF dışa aktarımında tüm günlük kaloriler `~0 kcal` basılıyor (`menuui.js:60`).<br>2) `LabelLib` + `LabLib.fold()` aksanlı Latin harflerini ve `ß`'yi katlamadığı için **Fransızca ve İspanyolca etiketler tamamen çöker (`status: "none"`), Almanca `Eiweiß` okunamaz**.<br>3) `04-sheets.js:254` arama sonucunda `aria-label` içinde OFF/kullanıcı besin adı `esc()` olmadan basılıyor (**DOM XSS riski**). |
| **P1 (Yüksek)** | 4 | 4) Etiket OCR'da `O`/`0` gürültüsü 10x hatalı kalori/protein üretiyor; birimsiz `Enerji (kJ/kcal) 1420 / 340` satırında kJ değeri kcal sanılıyor; gramsız FDA porsiyon etiketi sessizce `100g` varsayılıyor.<br>5) `vegan` havuzunda **0 kahvaltı tarifi** var (kahvaltıda makarna/çorba/nohut çıkıyor) ve `MenuLib.plan` aynı gün aynı yemeği iki kez verebiliyor.<br>6) Haftalık menü 1800–2800 kcal hedeflerinde **-512 ile -1712 kcal/gün** arasında ciddi kalori açığı üretiyor.<br>7) Alışveriş listesinde `"Ton balığı"` → **"Yağ ve baharat"** (`"bal"` alt-dizesi yüzünden!), `"Tam buğday ekmeği"` ve `"Izgara somon"` → **"Diğer"** kategorisine düşüyor. |
| **P2 (Orta/Düşük)** | 4 | 8) Alışveriş listesi UI'da yalnızca 1–4 kişi butonları var (5–6 kişi koda rağmen seçilemiyor); `MenuLib.shopping` ondalıklı kişi sayısını engellemiyor.<br>9) `hp` etiketi tutarsız (`Kıymalı bulgur` 15,4 g proteinle `hp`, `Peynirli kahvaltı` 26,4 g ile değil); `Menemen`/`Omlet` malzemesi "Haşlanmış yumurta"; `Yoğurtlu salatalık` (110 kcal) ana öğün.<br>10) `OffLib`: `serving_size` istenmiyor; Atwater kontrolü yüksek lifli/alkollü ürünleri yanlış reddediyor; şeker > karbonhidrat sessizce düşürülüyor.<br>11) `RecipeUrlLib` UI'a bağlı değil; `application/ld+json; charset=utf-8` eşleşmiyor; HTML entity'ler çözülmüyor. |

---

## 1. Hazır Tarifler (`recipelib.js`) ve Diyet Etiketi Denetimi

### 1.1 Malzeme Bütünlüğü ve Kalori/Makro Doğruluğu
`READY` dizisindeki **20 tarifin 20'si** de `FOODS` (949 kayıt) içinde birebir ad eşleşmesine sahiptir. **0 eksik/kırık malzeme** vardır; `readyRecipes()` 20/20 tarif döndürür. `LogLib.recipeFood()` tarafından hesaplanan porsiyon başı kalori ve protein değerleri, ham malzeme toplamlarının porsiyon sayısına bölümüyle **±0 kcal / ±0,1 g** doğrulukla eşleşmektedir.

| ID | Tarif | Pors. | Öğün (`m`) | Diyet (`d`) | kcal/pors | Protein (g / %kcal) | Karb (g) | Yağ (g) | Malzemeler |
|---:|---|---:|---|---|---:|---:|---:|---:|---|
| -1 | Mercimek çorbası | 4 | l, d | veg, vegan | 246 | 12,6 g (%20) | 36,8 | 6,2 | Kırmızı mercimek (çiğ) 200g, Soğan 100g, Havuç 80g, Domates 100g, Zeytinyağı 20g |
| -2 | Bulgur pilavı | 4 | l, d | veg, vegan | 229 | 6,6 g (%12) | 41,0 | 5,7 | Bulgur (çiğ) 200g, Domates 120g, Soğan 80g, Zeytinyağı 20g |
| -3 | Pirinç pilavı | 4 | l, d | veg | 214 | 3,7 g (%7) | 41,1 | 3,4 | Pirinç (çiğ) 200g, Tereyağı 15g, Soğan 50g |
| -4 | Domatesli makarna | 2 | l, d | veg, vegan | 451 | 13,7 g (%12) | 77,6 | 9,2 | Makarna (çiğ) 200g, Domates 150g, Zeytinyağı 15g |
| -5 | Nohut yemeği | 4 | l, d | veg, vegan | 229 | 9,5 g (%17) | 31,3 | 7,7 | Nohut (haşlanmış) 400g, Soğan 100g, Havuç 80g, Zeytinyağı 20g |
| -6 | Kuru fasulye | 4 | l, d | veg, vegan | 225 | 12,2 g (%22) | 33,4 | 5,5 | Kuru fasulye (çiğ) 200g, Soğan 100g, Domates 100g, Zeytinyağı 20g |
| -7 | Menemen | 2 | b | veg | 255 | 14,3 g (%22) | 8,7 | 18,7 | Haşlanmış yumurta 200g, Domates 200g, Soğan 80g, Zeytinyağı 15g |
| -8 | Yoğurtlu salatalık | 2 | l, d | veg | 110 | 6,1 g (%22) | 11,0 | 5,1 | Yoğurt (tam yağlı) 300g, Salatalık 200g, Maydanoz 10g |
| -9 | Tavuk salatası | 2 | l, d | hp | 257 | 43,1 g (%67) | 7,8 | 5,7 | Izgara tavuk göğsü 250g, Yoğurt (yarım yağlı) 150g, Salatalık 100g, Limon suyu 20g |
| -10 | Kıymalı bulgur | 4 | l, d | hp | 310 | 15,4 g (%20) | 37,6 | 11,9 | Dana kıyma (çiğ) 200g, Bulgur (çiğ) 180g, Soğan 100g, Domates 120g, Zeytinyağı 15g |
| -11 | Yulaflı kahvaltı | 1 | b | veg | 336 | 11,7 g (%14) | 53,1 | 9,2 | Yulaf ezmesi (kuru) 40g, Süt (tam yağlı) 200g, Bal 20g |
| -12 | Peynirli kahvaltı | 1 | b | veg | 441 | 26,4 g (%24) | 29,1 | 24,8 | Haşlanmış yumurta 100g, Beyaz peynir 40g, Zeytin 20g, Tam buğday ekmeği 60g |
| -13 | Avokadolu yumurtalı tost | 1 | b | veg | 418 | 21,9 g (%21) | 32,7 | 23,4 | Tam buğday ekmeği 60g, Avokado 70g, Haşlanmış yumurta 100g |
| -14 | Tavuklu pirinç kasesi | 1 | l, d | hp | 513 | 53,4 g (%42) | 48,9 | 11,2 | Izgara tavuk göğsü 150g, Beyaz pirinç (haşlanmış) 150g, Brokoli (çiğ) 100g, Zeytinyağı 5g |
| -15 | Somonlu kinoa kasesi | 1 | l, d | hp | 495 | 41,9 g (%34) | 35,5 | 21,2 | Izgara somon 150g, Kinoa (haşlanmış) 150g, Ispanak (çiğ) 80g, Limon suyu 10g |
| -16 | Meyveli süzme yoğurt kasesi | 1 | b | veg, hp | 324 | 24,3 g (%30) | 45,1 | 6,0 | Süzme yoğurt (az yağlı) 200g, Yaban mersini 60g, Yulaf ezmesi (kuru) 30g, Bal 10g |
| -17 | Ton balıklı salata | 1 | l, d | hp | 242 | 26,1 g (%43) | 10,8 | 11,8 | Ton balığı (konserve, suda) 120g, Marul 100g, Salatalık 100g, Domates 100g, Zeytinyağı 10g |
| -18 | Fıstık ezmeli yulaf | 1 | b | veg | 468 | 17,6 g (%15) | 69,8 | 15,2 | Yulaf ezmesi (kuru) 50g, Yarım yağlı süt 200g, Muz 100g, Fıstık ezmesi 15g |
| -19 | Tofu sebze kasesi | 1 | l, d | veg, vegan, hp | 548 | 33,4 g (%24) | 54,9 | 25,0 | Tofu 150g, Esmer pirinç (haşlanmış) 150g, Brokoli (çiğ) 100g, Havuç 60g, Zeytinyağı 10g |
| -20 | Yüksek proteinli omlet | 1 | b | veg, hp | 411 | 34,0 g (%33) | 4,5 | 28,8 | Haşlanmış yumurta 150g, Yumurta akı 60g, Ispanak (çiğ) 60g, Kaşar peyniri 25g, Zeytinyağı 5g |

### 1.2 Kritik Diyet Etiketi Denetimi (`vegan`, `veg`, `hp`)
- **`vegan` (6 tarif: ID -1, -2, -4, -5, -6, -19):** **0 ihlal.** Hiçbirinde et, tavuk, balık, yumurta, süt, yoğurt, peynir, tereyağı veya bal bulunmuyor.
- **`veg` (15 tarif):** **0 ihlal.** Hiçbirinde et, tavuk, hindi, dana, kuzu, somon, ton balığı veya deniz ürünü bulunmuyor. (Tereyağı, yumurta, süt, yoğurt, peynir, bal lakto-ovo vejetaryenliğe uygundur.)
- **`hp` (Yüksek Protein — P2 Bulgu):** `ID -10 Kıymalı bulgur` yalnızca **15,4 g protein/porsiyon (kalorinin %20'si)** ile `hp` etiketli. Buna karşılık `ID -12 Peynirli kahvaltı` (26,4 g, %24) ve `ID -13 Avokadolu yumurtalı tost` (21,9 g, %21) daha yüksek proteinli olmasına rağmen `hp` etiketi taşımıyor.
- **Öğün (`m`) ve Malzeme Anomalileri (P2):**
  - `ID -8 Yoğurtlu salatalık` (110 kcal) bir yan yemek/cacık olmasına rağmen `m: ["l","d"]` ana öğün olarak etiketli.
  - `ID -7 Menemen` ve `ID -20 Yüksek proteinli omlet` tariflerinde çiğ yumurta yerine `"Haşlanmış yumurta"` kullanıldığı için alışveriş listesinde de `"Haşlanmış yumurta"` yazıyor.

---

## 2. Haftalık Menü (`menulib.js`, `menuui.js`) ve Alışveriş Listesi

### 2.1 [P0] PDF Dışa Aktarımında Tüm Günlük Kaloriler `~0 kcal` Yazılıyor
- **Konum:** [menuui.js](file:///d:/PROJECT/NeoWell/www/modules/nutrition/menuui.js#L58-L63) ve [menulib.js](file:///d:/PROJECT/NeoWell/www/modules/nutrition/menulib.js#L37) / [menulib.js](file:///d:/PROJECT/NeoWell/www/modules/nutrition/menulib.js#L84).
- **Kök Neden:** `menuui.js:60`, `MenuLib.drawPage` fonksiyonuna `menuRecipes()` (içinde `.k` alanı hesaplanmış nesneler) yerine ham `[...readyRecipes(), ...Nutrition.recipes()]` dizisini gönderiyor. Ham tarif nesnelerinde `.k` alanı yoktur. `MenuLib.kcalOf(id, recipes)` ise `Math.round(r.k)` hesaplar → `NaN` → `NaN || 0 = 0`.
- **Doğrulama Çıktısı:**
  - `kcalOf` ile `menuRecipes`: `[468, 513, 495]`
  - `kcalOf` ile `readyRecipes` (`menuui.js:60`): `[NaN, NaN, NaN]` → PDF'te her gün `~0 kcal` basılıyor.
- **Ek Hata:** `MenuLib.drawPage` satır 87 `shopping(state, recipes)` çağrısında `shopPeople` bilgisini almıyor; kullanıcı 2–4 kişi seçmiş olsa bile PDF her zaman 1 kişilik alışveriş listesi üretiyor.

### 2.2 [P1] Vegan Menüde 0 Kahvaltı Tarifi + Aynı Gün Tekrarlayan Öğünler
- **Konum:** [recipelib.js](file:///d:/PROJECT/NeoWell/www/modules/nutrition/recipelib.js#L3-L24), [menulib.js](file:///d:/PROJECT/NeoWell/www/modules/nutrition/menulib.js#L7-L24).
- **Bulgu 1 (Vegan Kahvaltı Yokluğu):** 6 vegan tarifin hiçbiri `m: ["b"]` değildir. `poolFor(recipes, 0, "vegan")` boş `typed` listesi görünce tüm vegan öğle/akşam yemeklerine düşüyor. Sonuç olarak vegan kullanıcının kahvaltısında **Domatesli makarna, Tofu sebze kasesi, Mercimek çorbası, Nohut yemeği** çıkıyor.
- **Bulgu 2 (Aynı Gün Çift Öğün):** `MenuLib.plan()` gün içindeki 3 öğünde aynı tarifin seçilmesini engellemiyor:
  - `diet: "all"`, 1400 kcal → **7 günün 4'ünde** aynı yemek tekrar ediyor (örn. 2. gün: *Meyveli süzme yoğurt kasesi · Domatesli makarna · Domatesli makarna*).
  - `diet: "vegan"`, 1400 kcal → **7 günün 5'inde** tekrar (örn. 2. gün: *Mercimek çorbası · Mercimek çorbası · Nohut yemeği*).
  - `diet: "vegan"`, 1800 kcal → **7 günün 2'sinde** tekrar (örn. 1. gün: *Domatesli makarna · Domatesli makarna · Mercimek çorbası*).

### 2.3 [P1] Kalori Hedefiyle Büyük Sapma (1800–2800 kcal)
`MenuLib.plan` her öğünde sabit 1 porsiyon seçtiğinden, hazır tariflerin kalori tavanı (~450–548 kcal) yüksek hedefleri karşılayamıyor:

| Diyet | Hedef 1400 kcal | Hedef 1800 kcal | Hedef 2200 kcal | Hedef 2800 kcal |
|---|---:|---:|---:|---:|
| Tümü (`all`) | Ort. 1369 (-31) | Ort. 1433 (-367) | Ort. 1433 (-767) | Ort. 1433 (-1367) |
| Vejetaryen (`veg`) | Ort. 1079 (-321) | Ort. 1137 (-663) | Ort. 1137 (-1063) | Ort. 1137 (-1663) |
| Vegan (`vegan`) | Ort. 1011 (-389) | Ort. 1088 (-712) | Ort. 1088 (-1112) | Ort. 1088 (-1712) |
| Yüksek Protein (`hp`) | Ort. 1284 (-116) | Ort. 1288 (-512) | Ort. 1288 (-912) | Ort. 1288 (-1512) |

### 2.4 [P1] Alışveriş Listesi Kategorilendirme Hataları (`menulib.js:55-63`)
`MenuLib.category()` yalın `includes()` araması yaptığı için Türkçe ünsüz yumuşaması (`k → ğ`) ve kısa anahtar kelimeler (`"bal"`) nedeniyle yanlış kategorilendirme yapıyor:
- **`Ton balığı (konserve, suda)` → `Yağ ve baharat`!** (`"balık"` eşleşmiyor çünkü `"balığı"`, ama `"bal"` eşleşiyor!)
- **`Tam buğday ekmeği` → `Diğer`!** (`"ekmek"` eşleşmiyor çünkü `"ekmeği"`!)
- **`Izgara somon` → `Diğer`!** (`"somon"` `Et ve balık` listesinde yok.)
- Ayrıca hazır tariflerdeki şu 7 malzeme de `Diğer` kategorisine düşüyor: `Avokado`, `Brokoli (çiğ)`, `Yaban mersini`, `Zeytin`, `Kinoa (haşlanmış)`, `Tofu`, `Fıstık ezmesi`.

### 2.5 [P2] Alışveriş Listesi Kişi Ölçekleme (1–6)
- **Matematik ve Yuvarlama:** `MenuLib.shopping(state, recipes, people)` fonksiyonu `1..6` için gramajları eksiksiz ölçekliyor (`people=1..6` testlerinde `Brokoli (çiğ)` 600g → 1200g → 1800g → 2400g → 3000g → 3600g; yuvarlama sapması >0,2 g yok). `0`, `7`, `NaN` güvenli biçimde `1`'e düşüyor.
- **UI Eksikliği ([menuui.js:35](file:///d:/PROJECT/NeoWell/www/modules/nutrition/menuui.js#L35)):** Kişi seçim butonları `[1, 2, 3, 4]` ile sabitlenmiş; `MenuLib` ve `menuui.js:56` 1–6 desteklese de **5 ve 6 kişi arayüzden seçilemiyor**.
- **Ondalık Kişi Sayısı:** `people=1.5` geçerli kabul ediliyor (`Number.isInteger` yerine sadece `Number.isFinite` kontrolü var).

---

## 3. Etiket OCR Ayrıştırıcı (`labellib.js`) — 12+ Senaryo Test Sonuçları

| # | Senaryo | Beklenen | Gerçek Çıktı | `check()` | Sonuç |
|---:|---|---|---|---|---|
| 1 | TR standart (100g + porsiyon, 100g ilk) | k:442, f:15.2, c:62, sg:14.5, fb:5.4, p:11.8, na:340 | Birebir eşleşti | `ok` | **GEÇTİ** |
| 2 | TR çift sütun (Porsiyon ilk, 100g ikinci) | k:360, f:8, c:50, p:20, na:400 | Birebir eşleşti | `ok` | **GEÇTİ** |
| 3 | US FDA porsiyon bazlı (`55g`) | k:418.2, f:14.5, c:67.3, fb:7.3, sg:21.8, p:5.5, na:290.9 (`serving`) | Birebir eşleşti | `ok` | **GEÇTİ** |
| 4 | **Almanca (`Brennwert`, `Eiweiß`, `Salz`)** | p: 11.8 | **`p: undefined`** | `partial` | **BAŞARISIZ (P0)** |
| 5 | **Fransızca (`Énergie`, `Matières grasses`, `Protéines`)** | k:362, f:8.5, p:9.8 | **`k: undef, f: undef, p: undef`** | `none` | **BAŞARISIZ (P0)** |
| 6 | **İspanyolca (`Valor energético`, `Azúcares`, `Proteínas`)** | k:400, sg:18, p:10.5 | **`k: undef, sg: undef, p: undef`** | `none` | **BAŞARISIZ (P0)** |
| 7 | **Gürültülü OCR (`35O kcal`, `1O,5 g`, `<0,5 g`)** | k:350, p:10.5, f:0.5 | **`k: 35, p: 5`** | `bad` | **BAŞARISIZ (P1)** |
| 8 | Yalnızca kJ (`Enerji 1674 kJ`) | k: 400.1 | k: 400.1 | `ok` | **GEÇTİ** |
| 9 | Satır içi `of which sugars` / `of which saturates` | k:320, f:4, c:60, sg:15, p:10, na:200 | Birebir eşleşti | `ok` | **GEÇTİ** |
| 10 | US FDA sıvı porsiyon (`1 cup (240 mL)`) | k:62.5, f:3.3, c:5, sg:5, p:3.3, na:50 (`ml`) | Birebir eşleşti | `ok` | **GEÇTİ** |
| 11 | **Birimsiz `Enerji (kJ / kcal) 1420 / 340`** | k: 340 | **`k: 1420`** (kJ'yi kcal aldı!) | `bad` | **BAŞARISIZ (P1)** |
| 12 | Ayrı satır `Bunun şekerleri 12 g` | sg: 12 | sg: 12 | `ok` | **GEÇTİ** |
| 13 | **US FDA gramsız porsiyon (`Serving size 1 cookie`)** | `basis: "serving"` veya uyarı | **`basis: "100g"`, k: 120** (yanlış 100g!) | `ok` | **BAŞARISIZ (P1)** |

### Kök Nedenler
1. **[P0] `LabLib.fold()` ([lablib.js:5-7](file:///d:/PROJECT/NeoWell/www/modules/labs/lablib.js#L5-L7)):** Yalnızca Türkçe karakter haritası kullanıyor. `normalize("NFD").replace(/[\u0300-\u036f]/g, "")` ve `ß → ss` dönüşümü olmadığı için `labellib.js` içinde özellikle desteklenmek üzere yazılmış `energie`, `matieres grasses`, `proteines`, `valor energetico`, `azucares`, `proteinas`, `eiweiss` regex'leri gerçek Fransızca/İspanyolca/Almanca etiketlerde **hiç eşleşmiyor**.
2. **[P1] Gürültülü OCR (`O`/`0`):** `35O kcal` ifadesi `pairs(raw, "kcal")` tarafından reddediliyor (`(?![a-zA-Z])` nedeniyle), ardından `numbers()` yalnızca `35`'i çıkarıyor. `1O,5 g` ifadesinde ise `5 g` yakalanıp `p = 5` dönüyor.
3. **[P1] `Enerji (kJ / kcal) 1420 / 340`:** [labellib.js:69-70](file:///d:/PROJECT/NeoWell/www/modules/nutrition/labellib.js#L69-L70) satırında hem `kJ` hem `kcal` başlıkta bulunduğunda `!/kcal/i.test(raw)` yanlış döndüğü için ilk sayı (`1420`) bölünmeden `kcal` olarak alınıyor.
4. **[P1] Gramsız Porsiyon Etiketi:** [labellib.js:54](file:///d:/PROJECT/NeoWell/www/modules/nutrition/labellib.js#L54) `servingG > 0` koşulu sağlanmadığında `basis: "100g"` döndürüyor; porsiyon başına değerler kullanıcıya 100 g değeriymiş gibi sunuluyor.

---

## 4. Open Food Facts (`offlib.js`) ve Tarif URL (`recipeurl.js`) Denetimi

### 4.1 Open Food Facts (`offlib.js` & `04-sheets.js`)
- **[P0 — DOM XSS] Kaçışsız `aria-label` ([04-sheets.js:254](file:///d:/PROJECT/NeoWell/www/main/04-sheets.js#L254)):**
  - `OffLib.parse()` ürün adını HTML karakterlerinden arındırmadan döndürür (örn. `"><img src=x onerror=alert(1)>`).
  - `04-sheets.js:254` satırında `<b>${esc(dn)}</b>` kaçışlıyken, aynı satırdaki butonun `aria-label="${T`${dn}, ilk porsiyonla ekle`}"` özniteliğinde `esc()` **eksiktir**. OFF veritabanından gelen tırnak içeren bir ürün adı HTML özniteliğinden çıkıp DOM XSS oluşturabilir.
- **[P2] `serving_size` Alanı İstenmiyor ([offlib.js:8,27](file:///d:/PROJECT/NeoWell/www/modules/nutrition/offlib.js#L8)):** `FIELDS` yalnızca `serving_quantity` istiyor. Sadece `serving_size: "40 g"` dolu olan ürünlerde porsiyon seçeneği kayboluyor, yalnızca `"100 g"` ekleniyor.
- **[P2] Atwater Kontrolü Yanlış Pozitifleri ([offlib.js:34-35](file:///d:/PROJECT/NeoWell/www/modules/nutrition/offlib.js#L34-L35)):** `a = 4*pr + 4*c + 9*f` formülü diyet lifini (ABD etiketlerinde toplam karbonhidratın içinde, ~2 kcal/g veya 0 kcal/g) ve alkolü (~7 kcal/g) hesaba katmıyor. Gerçek **Yulaf kepeği** (246 kcal, 15,4 g lif) ve **Bira** (43 kcal) `status: "bad"` ile reddedildi.
- **[P2] Şeker > Karbonhidrat Sessiz Düşürme ([offlib.js:26](file:///d:/PROJECT/NeoWell/www/modules/nutrition/offlib.js#L26)):** `sugars_100g: 25`, `carbohydrates_100g: 10` durumunda şeker sessizce silinip `status: "ok"` dönüyor.
- **[P2] Ondalık Biçimlendirme:** `serving_quantity: "30,5"` için porsiyon etiketi `"1 porsiyon (30.5 g)"` (nokta ayracıyla) oluşturuluyor.

### 4.2 Tarif URL Ayrıştırıcı (`recipeurl.js`)
- **Çalışan Durumlar:** Standart JSON-LD, `@graph` iç içe yapısı, `@type` dizisi (`["Recipe","HowTo"]`), `https://schema.org/Recipe`, bozuk ilk `<script>` sonrası geçerli ikinci `<script>`, eksik `recipeIngredient` (`null`), `recipeYield: "4-6"` (`4`) düzgün çalışıyor.
- **[P2] UI Bağlantısı Yok:** `recipeurl.js` [index.html:161](file:///d:/PROJECT/NeoWell/www/index.html#L161) içinde yüklü ancak `www/` altında hiçbir UI modülü `RecipeUrlLib` çağırmıyor.
- **[P2] `type` Özniteliği Parametresi:** `<script type="application/ld+json; charset=utf-8">` formatı [recipeurl.js:21](file:///d:/PROJECT/NeoWell/www/modules/nutrition/recipeurl.js#L21) regex'iyle eşleşmeyip `null` dönüyor.
- **[P2] HTML Entity & XSS Güvenliği:** `"Mac &amp; Cheese &#39;Classic&#39;"` ham olarak dönüyor (entity çözülmüyor). `<img src=x onerror=alert(1)>` gibi HTML yükleri temizlenmeden `name` ve `ingredients` içine geçiyor; UI'a bağlandığında mutlaka `esc()` ile render edilmelidir.

---

## 5. Önerilen Düzeltme Öncelik Sırası

1. **(P0)** `menuui.js:60` PDF çağrısında `menuRecipes()` veya `k` alanlı tarif listesi ve `shopPeople` aktarımı; `MenuLib.drawPage` imzasının `people` parametresini desteklemesi.
2. **(P0)** `LabLib.fold()` (veya `LabelLib` içi yerel `fold`) içine `normalize("NFD").replace(/[\u0300-\u036f]/g,"")` ve `ß -> ss` eklenmesi.
3. **(P0)** `04-sheets.js:254` satırında `aria-label="${T`${esc(dn)}, ilk porsiyonla ekle`}"` düzeltmesi.
4. **(P1)** `LabelLib`: sayı bağlamında OCR `O`/`0` düzeltmesi, başlıkta `kJ / kcal` varsa ikinci sayının veya <900 olanın seçilmesi, `hasServing && !has100 && !servingG` durumunda kullanıcıya porsiyon gramı sorulması.
5. **(P1)** `recipelib.js`: En az 2–3 vegan kahvaltı tarifi eklenmesi (örn. bitkisel sütlü yulaf, fıstık ezmeli muzlu tost, nohut unlu omlet) ve `MenuLib.plan` içinde aynı gün öğün tekilliği + hedef kaloriye göre porsiyon ölçekleme/ara öğün desteği.
6. **(P1)** `menulib.js` `CATS`: `ekmeğ`, `balığ`, `somon`, `avokado`, `brokoli`, `yaban mersini`, `zeytin`, `kinoa`, `tofu`, `fıstık` eklenmesi ve `"bal"` için kelime sınırı (`\bbal\b`) kullanılması.
7. **(P2)** `menuui.js:35` kişi çiplerinin `[1,2,3,4,5,6]` yapılması; `OffLib` lif/alkol Atwater toleransı ve `serving_size` fallback; `RecipeUrlLib` `charset` regex'i ve HTML entity decode.
