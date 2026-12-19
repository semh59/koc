# Bağımsız Beslenme QA Denetim Raporu #1 — 949 Besinin Matematik ve Veri Bütünlüğü

- **Denetim Kapsamı:** `www/modules/nutrition/foods.js` içindeki tüm **949** besin kaydı (`FOODS[0..948]`, 340 adet `s=1` USDA/doğrulanmış kayıt, 609 adet `s=0` tarif/vekil tahmin kaydı; 338 adet `o=1` öğün kaydı; 982 porsiyon tanımı).
- **Yöntem:** `foods.js` Node.js (`require('./www/modules/nutrition/foods.js')`) üzerinden doğrudan yüklenerek tüm 949 kayıt programatik olarak 5 ana denetim başlığında ve ek çapraz bütünlük kontrollerinde test edildi.
- **Genel Değerlendirme:** Veri setinin **fiziksel makro toplamları, Atwater enerji tutarlılığı, sayısal geçerlilik, porsiyon ağırlıkları ve `[lo, hi]` aralık bütünlüğü açısından P0 (kritik) hata sayısı 0'dır.** Buna karşın, **yinelenen / neredeyse aynı besin kayıtları (P1/P2)** ve **birkaç kaynak/etiket tutarsızlığı (P2)** tespit edilmiştir.

---

## Yönetici Özeti (P0 / P1 / P2)

| Öncelik | Kategori | Bulgu Sayısı | Özet |
| :--- | :--- | :---: | :--- |
| **P0 (Kritik)** | Fiziksel imkânsızlık, Atwater matematik hatası, NaN/negatif/boş alan, `[lo, hi]` ihlali | **0** | 949 besinin tamamı `P+C+F <= 100 g`, Atwater eşiği, sayısal geçerlilik, porsiyon aralığı `[2 g, 707 g]` ve `0 <= lo <= k <= hi` kontrollerinden **sıfır hatayla** geçti. |
| **P1 (Yüksek)** | Birebir / neredeyse birebir yinelenen kayıtlar ve içerik-etiket çelişkisi | **4 çift** | `[20] "Tost (kaşarlı)"` ↔ `[571] "Kaşarlı tost"`, `[23] "Lahmacun"` ↔ `[515] "Lahmacun (tarif hesaplı)"`, `[681] "Fıstık ezmeli elma"` ↔ `[760] "Elma dilimleri ve fıstık ezmesi"`, `[7] "Zeytin"` (`alias: "olive siyah zeytin"`) ↔ `[166] "Yeşil zeytin"` (aynı yeşil zeytin değerleri). |
| **P2 (Orta/Düşük)** | İkincil çakışan kayıtlar, `s` bayrağı ve `[lo, hi]` tutarsızlıkları | **7 grup** | `[695] "Bitter çikolata ve badem"` ↔ `[765] "Bitter çikolata ve badem ara öğünü"`, `[450] "Baba ganuş"` ↔ `[840] "Babagannuş (Baba Ghanoush)"`, `[14] "Yulaf ezmesi (kuru)"` ↔ `[190] "Yulaf (çiğ)"`, `[102] "Bisküvi (petibör)"` ↔ `[540] "Marie bisküvi"`, `[73] "Meyve suyu"` ↔ `[169] "Elma suyu"`, `[925..931]` kavrulmuş kuruyemişlerde birebir USDA verisine rağmen `s=false` atanması, `[837] "Foul medames"` alias'ında yanlışlıkla `"فلافل"` (falafel) geçmesi. |

---

## 1. Makro Toplamı Fizik Kontrolü (`P + C + F > 102 g / 100 g`)

- **Kural:** 100 g besinde `f.p + f.c + f.f > 102` olan kayıtlar fiziksel olarak imkânsızdır.
- **Sonuç:** **0 ihlal** (`> 102 g`: **0**, `100 < toplam <= 102 g`: **0**).
- Tüm 949 besin içinde maksimum makro toplamı tam **100.0 g** olup yalnızca saf yağ ve saf şeker kayıtlarında görülür:

| İndeks | Besin Adı | kcal (`k`) | P (g) | C (g) | F (g) | P+C+F (g) |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: |
| 13 | Zeytinyağı | 884 | 0 | 0 | 100 | 100.00 |
| 74 | Şeker | 387 | 0 | 100 | 0 | 100.00 |
| 259 | Ayçiçek yağı | 884 | 0 | 0 | 100 | 100.00 |
| 260 | Mısırözü yağı | 900 | 0 | 0 | 100 | 100.00 |
| 265 | Pudra şekeri | 389 | 0 | 99.77 | 0 | 99.77 |
| 306 | Jelibon | 396 | 0 | 98.90 | 0 | 98.90 |

---

## 2. Atwater Kalori Tutarlılığı (`4*P + 4*C + 9*F` vs `f.k`)

- **Kural:** `f.k > 20` ve `Math.abs(f.k - calc) > Math.max(35, f.k * 0.25)` koşulunu ihlal eden tüm kayıtlar.
- **Sonuç:** **0 ihlal.**
- **949 besinin `|f.k - calc|` dağılımı:**
  - `<= 5 kcal`: **681** besin (%71,8)
  - `5 – 15 kcal`: **199** besin (%21,0)
  - `15 – 35 kcal`: **42** besin (%4,4)
  - `> 35 kcal`: **27** besin (%2,8) — tamamı `f.k * 0.25` sınırının oldukça altındadır (%6,2 – %18,7).
  - `f.k > calc + 20` (beklenmedik fazla kalori / alkol / yazım hatası şüphesi): **0** besin.
  - `f.k <= 20` düşük kalorili besinlerde maksimum fark: **-5,4 kcal** (`[136] "Kuşkonmaz"`, `k=20`, `calc=25,4`, `fb=2,1 g`).

### Sınıra En Yakın Gözlemler (Gerçek Hata vs. Normal Lif/Atwater Farkı)

- **Tek orta düzey sapma (`> max(20, 0.15*k)`):**
  - `[280] "Kurutulmuş domates"` (`s=true`): `k=258`, `P=14.11`, `C=55.76`, `F=2.97`, `fb=12.3 g`. Genel Atwater `calc=306.21` (`diff = -48.21 kcal`, `%18,7`). Lif düzeltmeli Atwater (`4*P + 4*(C-fb) + 2*fb + 9*F = 281.61`) ile fark `-23.61 kcal`'e düşer; kalan fark USDA SR Legacy'nin sebzeler için kullandığı besine özgü Atwater katsayılarından kaynaklanır. **Hata değildir.**
- **Mutlak farkı `> 35 kcal` olan 27 besinin tamamı:** Kuruyemiş, tohum, tahin, fıstık/fındık ezmesi ve kurutulmuş domatestir (en yüksek: `[182] "Çam fıstığı"` `k=673`, `calc=722.41`, `diff=-49.41`, `%7,3`; `[91] "Fındık"` `k=628`, `calc=677`, `diff=-49`, `%7,8`; `[92] "Ceviz"` `k=654`, `calc=701`, `diff=-47`, `%7,2`). USDA SR Legacy kuruyemişlerde sindirilebilirlik katsayılarını daha düşük tutar (yağ ~8,37 kcal/g, protein ~3,47 kcal/g) ve toplam karbonhidrata (`f.c`) lifi dahil eder. **Tamamı bilimsel olarak beklenen varyanstır; matematik hatası yoktur.**
- **Göreli yüzdesi en yüksek düşük kalorili besinler (`f.k > 20`):**
  - `[150] "Limon suyu"`: `k=22`, `calc=31.16` (`diff=-9.16 kcal`, `%41,6`) — sitrik asit (organik asit ~2,45 kcal/g) USDA'da toplam karbonhidrata dahil edildiği için `4*C` fazla hesaplar.
  - `[122] "Mantar (çiğ)"` (`diff=-6.46`), `[114] "Ispanak (çiğ)"` (`diff=-6.47`, `fb=2.2 g`), `[142] "Ispanak (haşlanmış)"` (`diff=-6.22`, `fb=2.4 g`), `[146] "Bamya (haşlanmış)"` (`diff=-5.41`, `fb=2.5 g`) — yüksek lif / düşük kalori etkisi. **Hata değildir.**

---

## 3. Negatif / NaN / Eksik / Absürt Değer Kontrolü

Tüm 949 besin ve 982 porsiyon tanımı tarandı:

| Kontrol | İhlal Sayısı | Gözlenen Aralık / Detay |
| :--- | :---: | :--- |
| Boş veya geçersiz isim (`n`) | **0** | Tüm 949 isim boş olmayan string. |
| `NaN`, `Infinity` veya negatif `k / p / c / f` | **0** | `k ∈ [0, 900]`, `p ∈ [0, 80]`, `c ∈ [0, 100]`, `f ∈ [0, 100]`. |
| Eksik veya boş porsiyon dizisi (`u`) | **0** | Her besinde en az 1 porsiyon var (toplam 982 porsiyon). |
| Absürt porsiyon gramajı (`< 2 g` veya `> 1200 g`) | **0** | En küçük: **2 g** (`[313] "Hazır kahve (toz)"` → `"1 tatlı kaşığı (2 g)"`). En büyük: **707 g** (`[731] "Balık burger menü (orta patates, kola)"` → `"1 menü (707 g)"`). |
| Porsiyon etiketi ile gramaj uyuşmazlığı (`"(X g)"` vs `g`) | **0** | Tüm porsiyon etiketlerindeki gram/ml sayıları sayısal `g` değeriyle birebir eşleşiyor. |
| Lif anomalisi (`fb < 0`, `NaN` veya `fb > c + 0.5`) | **0** | 793 besinde `fb` tanımlı; hepsi geçerli ve `fb <= c`. |

---

## 4. Birebir ve Neredeyse Aynı (Duplicate / Near-Duplicate) Besin Adları

- **Birebir aynı ad (`exact`):** **0**
- **Normalize edilmiş birebir aynı ad (`foldTr` + noktalama temizliği):** **0**
- **Kelime kümesi birebir aynı (sıra farklı) veya içerik/anlam olarak çakışan kayıtlar:** Aşağıdaki somut çakışmalar tespit edildi.

### P1 — Doğrudan Tekilleştirilmesi veya Netleştirilmesi Gereken Çakışmalar

1. **Kelime sırası ters birebir eşanlamlı kayıt (`kasarli tost`):**
   - `[20] "Tost (kaşarlı)"` — `k=315, P=13.4, C=35.8, F=13, s=false, o=false, r=[236, 394], u=[["1 adet (130 g)", 130]]`
   - `[571] "Kaşarlı tost"` — `k=320, P=14.8, C=29.1, F=15.9, s=false, o=true, r=[312, 329], u=[["1 adet (105 g)", 105]]`
   - **Sorun:** Kullanıcı "kaşarlı tost" aradığında biri `o=false` (130 g, geniş aralık), diğeri `o=true` (105 g, dar aralık) ve farklı makrolarla iki ayrı "kaşarlı tost" görür.

2. **Birebir aynı makroya sahip çift Lahmacun kaydı:**
   - `[23] "Lahmacun"` — `k=230, P=8.6, C=32.5, F=7, s=false, o=false, r=[161, 299], u=[["1 adet (120 g)", 120]]`
   - `[515] "Lahmacun (tarif hesaplı)"` — `k=230, P=8.6, C=32.5, F=7, s=false, o=false, r=[225, 236], u=[["1 adet (108 g)", 108]]`
   - **Sorun:** Her iki kayıt da `o=false`, birebir aynı 100 g makrolarına sahip; `[23]`'ün `PROXY_NOTES` açıklaması zaten `[515]` ile aynı değeri kullandığını belirtiyor. Son kullanıcı aramasında gereksiz çift kayıt oluşturur.

3. **Birebir aynı makro ve porsiyona sahip çift ara öğün:**
   - `[681] "Fıstık ezmeli elma"` — `k=121, P=2.9, C=14.6, F=6.2, s=false, o=true, r=yok, u=[["1 porsiyon (170 g)", 170]]`
   - `[760] "Elma dilimleri ve fıstık ezmesi"` — `k=121, P=2.9, C=14.6, F=6.2, s=false, o=true, r=[103, 139], u=[["1 porsiyon (170 g)", 170]]`
   - **Sorun:** İkisi de `o=true`, birebir aynı besin değerleri ve 170 g porsiyona sahip; yalnızca `[760]`'ta `[lo, hi]` aralığı ve İngilizce alias var.

4. **İçerik-etiket çelişkisi + birebir aynı değer (`Zeytin` vs `Yeşil zeytin`):**
   - `[7] "Zeytin"` — `k=145, P=1.03, C=3.84, F=15.32, s=true, a="olive siyah zeytin"`
   - `[166] "Yeşil zeytin"` — `k=145, P=1.03, C=3.84, F=15.32, s=true, a="green olive"`
   - **Sorun:** `[7] "Zeytin"` kaydı `"siyah zeytin"` aramasıyla eşleşecek şekilde alias almış; ancak birebir USDA yeşil zeytin değerlerini (`145 kcal, 15.32 g yağ`) taşıyor (USDA siyah/olgun zeytin ~115 kcal, 10.7 g yağ).

### P2 — İkincil Neredeyse Aynı / Birebir Makrolu Çiftler

- **Neredeyse aynı ara öğün:** `[695] "Bitter çikolata ve badem"` (`k=588, P=14.5, C=33.7, F=46.3, 40 g, o=true, r=yok`) ↔ `[765] "Bitter çikolata ve badem ara öğünü"` (`k=587, P=15.2, C=32.4, F=46.7, 45 g, o=true, r=[499, 675]`).
- **Aynı mezenin iki yazımı:** `[450] "Baba ganuş"` (`k=124, P=2.4, C=8.5, F=9.8, o=false, a="babaganuş"`) ↔ `[840] "Babagannuş (Baba Ghanoush)"` (`k=129, P=2.6, C=10.1, F=9.8, o=true`).
- **Birebir aynı USDA satırını paylaşan temel/ikincil çiftler:**
  - `[14] "Yulaf ezmesi (kuru)"` (40 g) ↔ `[190] "Yulaf (çiğ)"` (80 g) — birebir `379 / 13.15 / 67.7 / 6.52`.
  - `[102] "Bisküvi (petibör)"` (25 g) ↔ `[540] "Marie bisküvi"` (28 g, `a="petibör"`) — birebir `406 / 7.05 / 70.54 / 10.58`.
  - `[73] "Meyve suyu"` ↔ `[169] "Elma suyu"` — birebir `46 / 0.1 / 11.3 / 0.13` (genel meyve suyu elma suyu ile aynı).
  - `[24] "Pizza"` (`o=false`, 110 g) ↔ `[525] "Peynirli pizza dilimi (restoran)"` (`o=true`, 107 g) — birebir `266 / 11.39 / 33.33 / 9.69`.
  - `[25] "Hamburger"` (`o=false`, 180 g) ↔ `[516] "Hamburger, tek köfteli, soslu (restoran)"` (`o=true`, 97 g) — birebir `263 / 13.3 / 29.57 / 10.18`.
  - `[66] "Patates kızartması"` (`o=false`, 150 g) ↔ `[522] "Patates kızartması, orta boy (restoran)"` (`o=true`, 117/71/154 g) — birebir `312 / 3.43 / 41.44 / 14.73`.
- **Diğer küçük veri hijyeni notu:** `[837] "Foul medames (bakla ezmesi)"` kaydının Arapça alias alanında yanlışlıkla `"فلافل"` (falafel) kelimesi yer alıyor (`"foul medames ful فلافل فول مدمس"`).

*(Not: Çiğ/haşlanmış, tam yağlı/az yağlı, çiğ/kavrulmuş gibi 30+ temel isim grubu — örn. `[184] "Bulgur (çiğ)"` vs `[185] "Bulgur (haşlanmış)"` — kasıtlı ve geçerli varyantlardır, hata olarak sayılmamıştır.)*

---

## 5. Kalori Aralığı `[lo, hi]` Tutarlılığı

- **Kapsam:** 949 besinden **543**'ünde `[lo, hi]` aralığı tanımlı (tümü `s=false` tahmin/tarif/öğün kayıtları; `s=true` olup aralığı olan **0** kayıt).
- **Matematiksel Geçerlilik Sonucu:** **0 ihlal.**
  - Eksik tek taraflı aralık (`lo` var `hi` yok veya tersi): **0**
  - `NaN` veya negatif `lo / hi`: **0**
  - `lo > hi` veya `lo === hi`: **0**
  - `k < lo` veya `k > hi` (`k` aralık dışında): **0**
  - `lo === 0` iken `k > 0`: **0**
  - `hi > 950`: **0**
- **Aralık genişliği istatistikleri:**
  - En geniş göreli aralıklar: `%88,9` (`[888] "Şalgam suyu"` `k=9 [5, 13]`, `[891] "Türk kahvesi (sade)"` `k=9 [5, 13]`), `%81,8` (`[59] "Çoban salatası"` `k=44 [26, 62]`), `%80,4` (`[3] "Menemen"` `k=97 [58, 136]`).
  - En dar göreli aralıklar: `%3,4` (`[472] "Kaşarlı pide"` `k=295 [291, 301]`), `%4,6` (`[391] "Kuzu tandır"` `k=305 [299, 313]`), `%4,8` (`[515] "Lahmacun (tarif hesaplı)"` `k=230 [225, 236]`).
- **P2 Metadata Gözlemleri:**
  - **66 adet `s=false` kaydında `[lo, hi]` aralığı yok:** Bunların 2'si kasıtlı ayarlı çekirdek kayıt (`[43] "Et döner"`, `[52] "Sucuk (pişmiş)"`), kalan 64'ü yağ varyantı/bileşen aralığı tanımlanmamış tarif ve öğün kayıtlarıdır (`[400] "Makarna salatası"`, `[441] "Rus salatası"`, `[561..597]` ve `[670..701]` gruplarının bir kısmı).
  - **`[925..931]` kavrulmuş kuruyemiş kayıtları:** `[925] "Badem (kavrulmuş)"`, `[926] "Fındık (kavrulmuş)"`, `[927] "Kaju (kavrulmuş)"`, `[928] "Antep fıstığı (kavrulmuş)"`, `[929] "Yer fıstığı (kavrulmuş, tuzsuz)"`, `[930] "Ay çekirdeği (kavrulmuş, içi)"`, `[931] "Kabak çekirdeği (kavrulmuş, içi)"` kendi `PROXY_NOTES` metinlerinde `"USDA SR Legacy ... birebir"` olarak belgelenmesine rağmen `s=false` ve `±%10` `[lo, hi]` aralığıyla işaretlenmiştir (karşılaştırma: `[335] "Yer fıstığı (kavrulmuş, tuzlu)"` `s=true` ve aralıksızdır).
