# NeoWell Derin Pazar ve Ürün Araştırması (2026) — Modül 02: Beslenme, Besin Veritabanı, Arama, Hızlı Metin, Ses, Barkod, Etiket OCR, Tarifler ve Haftalık Menü

**Hazırlayan:** Takım B (Beslenme, Veri Mühendisliği, OCR ve Menü Planlama Araştırma Ekibi)  
**Tarih:** Aralık 2026  
**Kapsam:** `foods.js`, `food-global.js`, `tools/nutrition/generate.js`, `quicklib.js`, `quickui.js`, `04-sheets.js`, `offlib.js`, `labellib.js`, `ocrui.js`, `recipelib.js`, `recipeui.js`, `menulib.js`, `menuui.js`  
**Hedef:** NeoWell’in tüm beslenme ekosistemini kaynak kod düzeyinde denetlemek; 2025–2026 global rekabet verileriyle (MyFitnessPal, Cronometer, Lose It!, Yazio, FatSecret, Lifesum, Noom, Eat This Much, Samsung Food/Whisk, Diyetkolik) karşılaştırmak; bölgesel boşlukları ve Mealime kapanışının yarattığı pazar fırsatını somut P0/P1/P2 mühendislik aksiyonlarına dönüştürmek.

---

## 1. Yönetici Özeti ve Modül Skor Kartı

NeoWell’in beslenme mimarisi, pazarda nadir görülen **%100 çevrimdışı (local-first), sıfır bulut/sunucu bağımlılığı, sıfır ödeme duvarı (paywall) ve bilimsel şeffaflık** ilkeleri üzerine kuruludur. Özellikle **USDA SR Legacy tabanlı deterministik tarif/fire hesaplama hattı (`tools/nutrition/generate.js`)**, **kalori belirsizlik aralığı (`[lo, hi]`)**, **Atwater tutarlılık denetimli Open Food Facts doğrulayıcısı (`offlib.js`)** ve **cihaz içi (on-device) çok dilli ML Kit Etiket OCR (`labellib.js`, `ocrui.js`)** teknik açıdan sınıfının en temiz mühendislik örneklerindendir.

Buna karşın global ölçekte (ABD, AB, Hindistan, LatAm, MENA, Doğu Asya) pazar liderlerini geçmenin önünde **5 kritik yapısal darboğaz** tespit edilmiştir:
1. **Veritabanı ölçeği ve dil/bölge kilidi:** 861 besinin yalnızca %31,2’si (269 adet) İngilizce eşlemeye sahip; ABD, AB, Hindistan, LatAm, MENA ve Asya mutfakları yok denecek düzeyde ve ortalama porsiyon seçeneği besin başına yalnızca **1,04** (861 besinden sadece 31’inde >1 porsiyon var).
2. **Hızlı Metin & Ses kopukluğu:** `QuickLib` tamamen Türkçe sözlük/birimlere sabitlenmiş durumda (`yarim`, `dilim`, ` ve `); sesli arama ise çoklu öğün ayrıştırıcısına değil, tekli arama kutusuna (`#fq`) bağlandığı için doğal dilde öğün kaydı yapılamıyor.
3. **ABD Etiket OCR hatası ve 200 ürün tavanı:** `LabelLib` yalnızca "100 g başına" değer varsaydığı için porsiyon bazlı ABD FDA etiketlerinde 2x–4x kalori hatası üretiyor; `MYFOODS_MAX = 200` sınırı ise aktif barkod/OCR kullanıcılarını hızla kilitliyor.
4. **Tek kaynaklı barkod bağımlılığı:** Yalnızca Open Food Facts (OFF) kullanımı Avrupa’da %80–95 başarı verirken ABD’de %70–75, Türkiye’de %40–60, Hindistan ve LatAm’da %30–50’ye düşüyor.
5. **Haftalık Menü algoritmasının öğün-tipi körlüğü:** `MenuLib.plan`, 20 hazır tarif arasında kahvaltı/öğle/akşam ayrımı yapmadan yalnızca kalori yakınlığına baktığı için kahvaltıya *Kuru fasulye* veya *Kıymalı bulgur*, akşama *Yulaflı kahvaltı* atayabiliyor; makro, diyet kısıtı ve kişi sayısı desteği bulunmuyor.

### Genel Modül Skor Kartı (NeoWell vs. Pazar Lideri — 2026)

| Alt Modül / Ekran | NeoWell Skoru (/10) | Pazar Lideri (2026) | Lider Skoru (/10) | Fark | Temel Avantaj / Kritik Eksik |
| :--- | :---: | :--- | :---: | :---: | :--- |
| **1. Besin Veritabanı & Veri Hijyeni** | **5,8** | Cronometer (kalite) / FatSecret (yerel) | **9,2** | -3,4 | `+` Bilimsel aralık `[lo,hi]`, USDA köken, sıfır kirlilik / `-` 861 satır, 1,04 porsiyon, mikrobesin yok |
| **2. Arama, Favoriler, Şablonlar & Kayıt Akışı** | **6,5** | MacroFactor / Lose It! | **9,3** | -2,8 | `+` 1-dokunuş `+`, dünkünü tekrarla, geri al / `-` Fuzzy/typo yok, çevrimiçi arama yok, kişiselleştirme yok |
| **3. Hızlı Metin (Quick Text) & Doğal Dil** | **5,5** | MacroFactor (*Describe*) | **9,1** | -3,6 | `+` Şeffaf önizleme, çevrimdışı çalışma / `-` %100 Türkçe sabit sözlük, global kullanıcıda çalışmıyor |
| **4. Sesli Yemek Kaydı** | **3,8** | Lose It! (*Say It!*) / Cronometer Voice | **8,8** | -5,0 | `+` KVKK/GDPR açık rıza, ham ses kaydı yok / `-` Çoklu yemek/NLP yok, sadece `#fq` aramasına yazar |
| **5. Barkod Tarama (OFF + Yerel Önbellek)** | **6,4** | Yazio / FatSecret / Cronometer (Ücretsiz) | **8,9** | -2,5 | `+` Ücretsiz, Atwater doğrulama, OCR köprüsü / `-` Sadece OFF (USDA/TR/IN açığı), 200 kayıt tavanı, Web yok |
| **6. Besin Etiketi OCR (ML Kit)** | **7,4** | Cronometer Gold OCR / PlateLens | **8,7** | -1,3 | `+` %100 cihaz içi, 6 Avrupa/TR dili, Atwater denetimi / `-` ABD porsiyon (per-serving) etiketi bozuk, porsiyon çıkarmıyor |
| **7. Tarif Motoru & Hazır Tarifler** | **6,2** | Samsung Food (Whisk) / Paprika | **9,0** | -2,8 | `+` Pişmiş ağırlık (`rcw`), metinden yapıştırma / `-` 20 tarif, URL içe aktarma yok, adım/foto/etiket/EN UI yok |
| **8. Haftalık Menü & Alışveriş Listesi** | **4,6** | Eat This Much / Samsung Food | **8,8** | -4,2 | `+` Çevrimdışı PDF & checklist, ücretsiz / `-` Öğün-tipi ayrımı yok, makro/diyet/kişi sayısı yok, gram-only liste |
| **ORTALAMA (Beslenme Ekosistemi)** | **5,78** | **En İyi Sınıf Karması** | **8,98** | **-3,20** | **Güçlü çekirdek + gizlilik avantajı; global veri ve NLP/algoritma sıçraması şart** |

---

## 2. 2025–2026 Global Rekabet ve Pazar İstihbaratı

### 2.1. 10 Rakip Karşılaştırma Matrisi (Veritabanı, Fiyat, Ödeme Duvarı, Zayıf Noktalar)

| Uygulama | Veritabanı Boyutu & Tipi | Barkod Tarayıcı | Ses / NLP / OCR | Fiyatlandırma (2025–2026 ABD / TR) | En Büyük Kullanıcı Şikayetleri (Reddit / Trustpilot) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **MyFitnessPal (MFP)** | **14M – 20,5M+** (Kitle kaynaklı, yüksek kirlilik) | **Ücretli** (Premium) | Voice Log (Premium, ağırlıklı EN/ABD) | \$9,99–19,99/ay; **\$79,99/yıl**; Premium+ \$99+/yıl | "Duplicate tax" (aynı yemekte 30 farklı yanlış kalori), ücretsiz barkodun kaldırılması, agresif reklam ve yüksek fiyat |
| **Cronometer** | **1,1M – 1,2M** (USDA, NCCDB, lab doğrulamalı; 84 mikrobesin) | **Ücretsiz** | Voice + Siri + Label OCR (Gold) | Gold: **\$59,99/yıl** | Yerel/etnik ürünlerde eksik, klinik/yoğun arayüz, reklamsız kullanım ve OCR için Gold zorunluluğu |
| **Lose It!** | **Çok Büyük** (Ticari + kısmen doğrulanmış kitle) | **Ücretli** (Premium) | *Say It!* Sesli NLP (Premium) | Premium: **\$39,99/yıl** (sık indirimli) | Barkodun ödeme duvarı arkasına alınması, ABD dışı yerel ürün kapsamının zayıflığı |
| **Yazio** | **~4M+** (AB odaklı yerelleştirilmiş) | **Ücretsiz** | Sınırlı AI foto (PRO) | PRO: **~\$48/yıl** (sık kampanyalı) | Sürekli PRO pop-up baskısı, makro hedefleri ve tariflerin ödeme duvarında olması, aralıklı oruç dayatması |
| **FatSecret** | **1,5M – 2M** (Ülke bazlı güçlü yerel DB, TR dahil) | **Ücretsiz** | Temel foto/metin (Premium) | \$14,99/ay; **\$59,99/yıl** (TR’de düşük yerel TL fiyat) | Eski/hantal arayüz, topluluk verilerinde porsiyon tutarsızlığı, yemek planlayıcının Premium olması |
| **Lifesum** | **Hibrit** (USDA, UK FSA, İskandinav + kullanıcı; ~%6–7 sapma) | **Ücretsiz** | AI Multimodal (Premium) | \$9,99–14,99/ay; \$99,99/yıl (kampanya **\$44,99/yıl**) | Sık arayüz değişiklikleri, hatalı kullanıcı girdilerini düzeltme zorluğu, diyet planlarının pahalı olması |
| **Noom** | **Kapalı/Renk Kodlu** (Yeşil/Sarı/Turuncu; zayıf DB) | Kısıtlı / Hatalı | Yok | ~\$70/ay; 4 ay \$169; **12 ay \$209** | Pazarın en çok şikayet edilen DB’si (yanlış kaloriler, bölgesel yokluk); kullanıcılar MFP’de takip edip Noom’da ders okuyor |
| **Eat This Much** | **Otomatik Plan Motoru** (Tarif + USDA) | Premium | Yok | Sınırlı ücretsiz; Premium **~\$5–10/ay** | Haftalık plan ve alışveriş listesinin ücretli olması, tariflerin tekrarlayıcı/robotik olması, yerel mutfak eksikliği |
| **Samsung Food (Whisk)** | **Açık Web Clipper** + Topluluk Tarifleri | Sınırlı | Web URL ayrıştırma + AI | Güçlü ücretsiz; Food+ **\$6,99/ay (\$59,99/yıl)** | Makro/kalori günlüğü olarak zayıf (daha çok tarif kutusu), Samsung ekosistemine itme |
| **Diyetkolik (TR)** | **TR Yerel Lider** (Geleneksel ev yemekleri + markalar) | Var | Yok | Dönemsel 1/3/6/12 ay TL paketler | Ev yemeklerinde yağ/porsiyon belirsizliği (aralık gösterimi yok), çevrimdışı çalışmama, global dil desteği yok |

### 2.2. Akademik Doğruluk Bulguları ve Barkod İsabet Oranları (2025–2026)

* **Doğruluk Gerçeği:** Beslenme literatüründe (NIH / Nutrition.org değerlendirmeleri) kalori takip hatalarının ana kaynağı yalnızca veritabanı değil, **porsiyon tahmini** (göz kararı gram/kaşık) ve **gizli pişirme yağlarıdır** (ghee *tadka*, zeytinyağı, tereyağı). AI fotoğraf tanıma araçları bile karışık tabaklarda gizli yağ ve derinlik nedeniyle yüksek sapma üretmektedir. NeoWell’in `foods.js` içindeki **0,6x–1,5x yağ varyansı `[lo, hi]` aralığı** bu akademik gerçeğe doğrudan çözüm üreten en güçlü bilimsel farklılaştırıcıdır.
* **Open Food Facts (OFF) Küresel Sağlık ve Bölgesel İsabet (2025–2026):** OFF 4,8–4,9 milyon ürüne ulaşmış olsa da küresel satırların **%22–23’ü eksik besin değerine** sahiptir. Bölgesel barkod isabet oranları:
  * **Batı/Kuzey Avrupa:** **%80 – %95** (Fransa, Almanya, Belçika, Birleşik Krallık, İspanya, İtalya — en güçlü bölge).
  * **ABD:** **%70 – %75** (OFF tek başına; **USDA Branded Food Products DB** hibriti ile **%90–95+**).
  * **Türkiye:** **%40 – %60** (Ülker, Eti, Pınar, Sütaş, Migros iyi; yerel/BİM-A101-ŞOK özel markalar ve bölgesel ürünler zayıf).
  * **Hindistan:** **%30 – %50** (Amul, Britannia, ITC iyi; parçalı yerel atıştırmalıklar çok düşük).
  * **Latin Amerika:** **%30 – %50** (Şili, Meksika, Brezilya siyah uyarı etiketi etkisiyle daha iyi; diğerleri düşük).

### 2.3. Mealime Kapanışının (21 Ekim 2026) Yarattığı Tarihi Pazar Fırsatı

Albertsons Companies’in **Mealime’ı 21 Ekim 2026’da kalıcı olarak kapatıp tüm kullanıcı verilerini silmesi** ve kullanıcıları yalnızca ABD’deki Safeway/Albertsons market uygulamalarının içindeki *Meals Hub*’a yönlendirmesi, global yemek planlama pazarında büyük bir güven krizi ve göç dalgası yarattı:
* **Sıfır Veri Dışa Aktarımı (Zero Export) Öfkesi:** Kullanıcıların yıllarca biriktirdiği favoriler, tarif notları ve haftalık planlar dışa aktarma aracı olmadan silindi; topluluk üçüncü parti tarayıcı script’leriyle veri kurtarmaya çalıştı.
* **Uluslararası Kullanıcıların Dışlanması:** ABD dışındaki (AB, Kanada, Birleşik Krallık, Avustralya, TR) yüz binlerce Mealime kullanıcısı tamamen sahipsiz kaldı.
* **NeoWell İçin Altın Konumlandırma:** NeoWell’in **%100 yerel veri sahipliği + şifreli yedekleme + aboneliksiz/ücretsiz haftalık menü + PDF/TXT dışa aktarım** mimarisi, Mealime mültecilerinin tam olarak aradığı *"bir daha asla kapatılmayacak, verinin sende kaldığı hızlı haftalık planlayıcı"* konumunu doldurabilir — ancak bunun için `recipelib.js` ve `menulib.js`’in ürünleştirilmesi şarttır.

---

## 3. Ekran ve Özellik Bazında Derin Kod Denetimi, Rekabet Analizi ve Aksiyon Planı

### 3.1. Besin Veritabanı ve Veri Üretim Hattı (`foods.js`, `food-global.js`, `tools/nutrition/generate.js`)

#### NeoWell Gerçek Kod Analizi
* **Toplam Boyut ve Yapı:** `www/modules/nutrition/foods.js` = **188.327 bayt (~184 KB)**, toplam **861 besin satırı**, %100 çevrimdışı gömülü JS.
* **Veri Dağılımı (`generate.js` & Node denetimi):**
  * **106 çekirdek satır** (`core-rows.txt`; 20’si `core-usda.tsv` verbatim USDA, 39’u `core-computed.txt` tarif/vekil hesaplı, geri kalanı doğrulanmış/ayarlı çekirdek)
  * **230 USDA SR Legacy jenerik besin** (`generic.tsv`), **45 paketli/restoran USDA ürünü** (`extra.tsv`)
  * **180 Türk ev yemeği tarifi** (`recipes.txt` — 8 pişirme verim katsayısı `YIELD`: `raw:1, soup:0.9, stew:0.85, pilaf:0.94, bake:0.8, fry:0.85, dough:0.88, dessert:0.9`)
  * **225 öğün kaydı** (`meals.txt`, `o:true`), **70 vekil Türk besini** (`proxies.txt`), **5 vekil öğün** (`proxy-meals.txt`).
  * **Doğrulama oranı:** **340 satır (%39,5)** USDA verbatim (`s:true`), **521 satır (%60,5)** hesaplanmış/vekil (`s:false`).
  * **Bilimsel zenginlik:** **455 satırda (%52,8)** düşük/yüksek yağ kalori aralığı `[lo, hi]`, **740 satırda (%85,9)** diyet lifi (`fb`), **514 satırda** hammadde ayrıştırması (`parts`), **444 satırda** arama takma adı (`a`), **118 satırda** vekil/çapraz kontrol notu (`v`).
* **Kritik Eksikler (Koddan Doğrulanan):**
  1. **Porsiyon fakirliği:** Ortalama porsiyon sayısı **1,04**; 861 besinin yalnızca **31’inde (%3,6)** 1’den fazla porsiyon seçeneği var! (Örn. kullanıcı "100 g" yerine "1 yemek kaşığı / 1 oz / 1 cup / 1 orta boy" seçemiyor).
  2. **Küresel dil açığı (`food-global.js`):** `EN` sözlüğünde 283 kayıt var; `FOODS` ile eşleşen yalnızca **269 / 861 (%31,2)**! Geri kalan **592 besin (%68,8)** İngilizce kullanıcıya hâlâ Türkçe görünmekte ve İngilizce aranamamaktadır. ES, DE, FR, AR, HI, PT, JA/KO/ZH kapsamı **%0**.
  3. **Besin öğesi derinliği:** `foods.js` yalnızca `k, p, c, f` ve kısmen `fb` taşır; **şeker (`sg`) ve sodyum (`na`) yerel veritabanında %0** (yalnızca barkod/OCR’dan gelir). **Mikrobesinler (demir, kalsiyum, B12, D vit., potasyum, doymuş yağ) %0** (Cronometer’da 84).
  4. **Karbonhidrat tanımı uyuşmazlığı (`template.js` satır 4):** USDA/tarif satırları toplam karbonhidrat (lif dahil), OFF/etiket satırları net karbonhidrat (lif hariç) kullanır; ancak UI’da kullanıcıya net vs. toplam karbonhidrat birleştirme veya uyarı mekanizması sunulmaz.

#### Bölgesel Mutfak Boşluk Analizi (7 Bölge)

| Bölge | NeoWell Mevcut Kapsam | Kritik Eksik Temel Yemekler & Yerel Ölçüler | Lider Rakip / Referans |
| :--- | :--- | :--- | :--- |
| **Türkiye (TR)** | **Güçlü (9/10)** — ~500+ TR ev yemeği, kebap, pide, çorba, tatlı, simit, kahvaltılık | Zincir marka/kahve (Starbucks/Kahve Dünyası TR, yerel börek/çiğ köfte varyantları), çoklu porsiyon (kaşık/kepçe/dilim) | Diyetkolik, FatSecret TR |
| **ABD (US)** | **Çok Zayıf (2,5/10)** — Temel USDA + 9 fast food (burger/pizza/taco) | Oatmeal/bagel/pancake varyantları, Chipotle/Subway/Chick-fil-A/Starbucks tarzı kalıplar, `oz`, `cup`, `tbsp`, `fl oz` birimleri | Cronometer, Lose It!, MFP |
| **Avrupa (EU)** | **Zayıf (3/10)** — Temel peynir/ekmek/makarna | *Baguette, muesli, quark, skyr, bratwurst, paella, risotto, tapas, schnitzel, fish & chips, porridge*; CIQUAL/CoFID/BLS kapsamı | Yazio, Lifesum, FatSecret |
| **Hindistan (IN)** | **Yok (0,5/10)** — Sadece düz pirinç/mercimek | *Dal tadka, roti/chapati, dosa, idli, poha, upma, paneer tikka, biryani, rajma, chole, sambar, chai*; **`katori`**, **`piece/roti`** ölçüleri | HealthifyMe, Thali, Loqma |
| **Latin Amerika (LatAm)** | **Çok Zayıf (1/10)** — 3 ABD tarzı taco/burrito/quesadilla | *Arepa, pupusa, empanada, tamales, feijoada, arroz con frijoles, ceviche, pão de queijo, plantain (tostones/maduros), tapioca* | FatSecret BR/MX, MFP |
| **MENA (Orta Doğu/K. Afrika)** | **Zayıf (2,5/10)** — Humus, tahin, hurma, bazı ortak kebaplar | *Kabsa, mansaf, koshari, ful medames, falafel, shawarma, tabbouleh, fattoush, labneh, manakish, tagine, couscous dishes* | FatSecret, Loqma |
| **Doğu/G.Doğu Asya** | **Yok (0,5/10)** — Sadece tofu, edamame, beyaz pirinç | *Ramen, pho, sushi/onigiri, bibimbap, kimchi, fried rice, congee, dim sum/dumplings, pad thai, miso soup, bento, nasi lemak*; `bowl/chopstick` | FatSecret JP/KR, RiceCal |

#### Skor: **NeoWell 5,8 / 10** vs. **Cronometer 9,2 / 10**

#### P0 / P1 / P2 Aksiyonları
* **P0:** `foods.js` içindeki tüm 861 satıra minimum **3–4 standart porsiyon** ekle (`100 g`, doğal adet/dilim/kase, `1 oz` / `1 cup` emperyal mod için); `food-global.js` kapsamını %31,2’den **%100’e (861/861)** çıkar ve `sg`, `na`, `satFat` alanlarını `usda-subset.json`’dan otomatik derle.
* **P1:** Modüler, dil/bölge paketli çevrimdışı besin paketleri (`foods-pack-us.js`, `foods-pack-eu.js`, `foods-pack-in.js`, `foods-pack-latam.js`, `foods-pack-mena.js`, `foods-pack-asia.js`) oluştur — her paket 200–300 en sık tüketilen bölgesel yemek + yerel ölçü birimleri (*katori, cup, oz, bowl, piece*) içersin ve kullanıcının seçtiği dile/bölgeye göre lazy-load edilsin (~40 KB/paket).
* **P2:** USDA SR Legacy / Foundation Foods’dan temel 10–15 klinik mikrobesini (Demir, Kalsiyum, Potasyum, D/C/B12 vit., Doymuş Yağ, Kolesterol) isteğe bağlı "Detaylı Besin" katmanı olarak ekle; Cronometer kullanıcılarını ücretsiz olarak kazan.

---

### 3.2. Arama, Hızlı Ekleme, Favoriler, Şablonlar ve Öğün Kayıt Akışı (`04-sheets.js`, `foods.js`)

#### NeoWell Gerçek Kod Analizi
* **Dokunuş Sayısı (Tap Count):**
  * Favoriden/Son yediklerinden ekleme: **2 dokunuş** (Yemek ekle -> satıra dokun).
  * Aramadan ilk porsiyonla ekleme (`+` butonu, `quickFood`): **3 dokunuş** (Yemek ekle -> yaz -> `+`).
  * Aramadan porsiyon/miktar seçerek ekleme (`sheetPortion`): **4–5 dokunuş**.
  * Dünkünü tekrarla (`repeatYesterday`): **2 dokunuş** (tüm dünkü öğünleri tek seferde kopyalar, tek dokunuşla geri alınabilir `UNDO_MS = 10000 ms`).
* **Arama Motoru (`foodSearch`, `template.js` satır 26–35):** Tamamen yerel, `foldTr` ile Türkçe karakter/aksan duyarsız, 5 kademeli sıralama (tam kelime + iyelik eki `s?[iu]` -> kelime başı -> alt dize -> tüm kelimeler isimde -> tüm kelimeler isim+alias’ta). Kullanıcının kendi besinleri (`f.my`) -1 öncelik bonusu, öğün kayıtları (`f.o`) +1 ceza alır. En fazla **8 sonuç** döner.
* **Limitler (`loglib.js`, `01-core.js`):** `MYFOODS_MAX = 200`, `FAVS_MAX = 20`, `TPL_MAX = 20` (şablon başı maks 15 öğe), `RECENTS_MAX = 8` (son 30 gün), öğün kopyalama/gün kopyalama (`sheetCopy`), eksik makro tamamlama ekranı (`sheetMissing`).
* **Kritik Eksikler:**
  1. **Yazım hatası (Typo) toleransı sıfır:** `"yulaf"` yerine `"yualf"` veya `"chicken"` yerine `"chiken"` yazıldığında **0 sonuç** döner.
  2. **Frekans/Yakınlık (Recency) sıralaması yok:** Kullanıcının her sabah yediği *Haşlanmış yumurta*, arama sonuçlarında sabit dizi indeksine (`a.i - b.i`) göre sıralanır.
  3. **Çevrimiçi arama yedeği yok:** Yerel 861 satırda bulunamayan bir marka/restoran ürünü için kullanıcıya Open Food Facts veya USDA FDC metin araması seçeneği sunulmaz.
  4. **Limitler dar:** `FAVS_MAX = 20` ve `RECENTS_MAX = 8` aktif kullanıcılar için (MacroFactor/MFP’de sınırsız) yetersiz; `MYFOODS_MAX = 200` barkod önbelleğiyle aynı havuzu paylaştığı için hızla dolar.

#### Rekabet Karşılaştırması
* **MacroFactor:** 1–2 dokunuşla birleşik "Plate" çoklu ekleme, anlık frekans bazlı sıralama, fuzzy arama, tek ekranda barkod+metin+AI.
* **Lose It!:** Akıllı geçmiş/saat bazlı öneri ("Sabah 08:00’de genelde bunları yiyorsun").
* **FatSecret:** Ülke bazlı çevrimiçi + önbellekli arama, marka filtreleme.

#### Skor: **NeoWell 6,5 / 10** vs. **MacroFactor 9,3 / 10**

#### P0 / P1 / P2 Aksiyonları
* **P0:** `foodSearch` içine hafif 1-edit-distance (Damerau-Levenshtein / trigram) fuzzy eşleşme ekle; sonuç sayısını 8’den **15’e** çıkar; kullanıcının son 30 günde yediği besinlere frekans bonusu ver.
* **P1:** Arama 0 sonuç verdiğinde veya liste altında tek dokunuşla **"Çevrimiçi Ara (OFF + USDA)"** butonu ekle (çevrimdışıysa gizle); `MYFOODS_MAX` tavanını **1000’e** (veya barkod önbelleğini ayrı LRU 500 havuzuna), `FAVS_MAX`’ı **50’ye**, `RECENTS_MAX`’ı **20’ye** çıkar.
* **P2:** Saat/öğün bazlı akıllı öneri şeridi (ör. sabah açıldığında son 14 günde kahvaltıda en çok girilen 4 yemek 1-dokunuş çipleri).

---

### 3.3. Hızlı Metin (Quick Text) ve Çoklu Öğün Ayrıştırma (`quicklib.js`, `quickui.js`)

#### NeoWell Gerçek Kod Analizi
* **Çalışma Biçimi:** Yemek ekle -> *"Birden çok yemek yaz"* -> 600 karakterlik metin kutusuna virgül/satır/noktalı virgül/` ve ` ile ayrılmış en fazla **15 satır** (`MAX_LINES = 15`, `MAX_Q = 20`) yaz -> *"Hazırla"* -> şeffaf önizleme kartı (porsiyon çipleri, 3 alternatif besin çipi, anlaşılmayan ölçüde onay zorunluluğu `ack`) -> *"Hepsini ekle"* (tek toplu kayıt + tek geri al).
* **Dokunuş Sayısı:** **4 dokunuş** + metin yazma (15 yemeği 15 ayrı aramaya göre 5–6x hızlandırır).
* **Güçlü Yanı:** MacroFactor’ün *Describe* felsefesine çok benzer şekilde, **kara kutu değil tamamen şeffaf ve düzenlenebilir önizleme** sunar; %100 çevrimdışıdır ve sıfır API maliyeti vardır.
* **Kritik Kod Hataları / Global Engeller:**
  1. **%100 Türkçe Sabit Kodlama (`quicklib.js` satır 8–10, 22, 40):**
     * Sayı kelimeleri sadece Türkçe: `WORDS = {yarim, ceyrek, bir..on}` + `"bucuk"`.
     * Ölçü birimleri sadece 19 Türkçe birim: `yemek kasigi, tatli kasigi, cay bardagi, su bardagi, porsiyon, dilim, adet, tabak, kase, avuc...`
     * Bağlaç ayırıcı sadece ` ve ` (`/\s+ve\s+/i`).
     * Sonuç: İngilizce bir kullanıcı `"2 slices whole wheat bread, half an avocado and 1 cup milk"` yazdığında `2` hariç hiçbir kelime/birim/bağlaç çalışmaz; tüm cümle bozulur!
  2. **Doğal dil dolgu kelimeleri (stop-words) temizlenmiyor:** `"sabah 2 tane haşlanmış yumurta yedim"` yazıldığında `"sabah"` ve `"yedim"` kelimeleri besin adına yapışır ve `foodSearch` 0 sonuç döner!
  3. **Birim eşleme katılığı:** Yalnızca besinin kendi `f.u` etiketinde geçen birim kabul edilir; `foods.js`’in %96,4’ünde tek porsiyon olduğu için `"2 yemek kaşığı yoğurt"` veya `"1 avuç badem"` sıklıkla `flag:"unit"` uyarısı verir ve kullanıcıyı ekstra `Tamam` dokunuşuna zorlar.

#### Rekabet Karşılaştırması
* **MacroFactor (*Describe*):** Çok dilli NLP, serbest cümleleri ("I had two scrambled eggs with a slice of sourdough toast and black coffee") anında düzenlenebilir tabağa böler; ücretli abonelik.
* **Lose It! / Cronometer:** Bulut LLM tabanlı doğal dil ayrıştırma; internet zorunlu ve ücretli (Premium/Gold).
* **MyFitnessPal:** Serbest metin çoklu ayrıştırma yerine sadece tekli "Quick Add" (sadece kalori/makro rakamı girme) ve ücretli Voice Log.

#### Skor: **NeoWell 5,5 / 10** vs. **MacroFactor 9,1 / 10**

#### P0 / P1 / P2 Aksiyonları
* **P0:** `QuickLib` sözlüklerini çok dilli yap (`EN`, `ES`, `DE`, `FR`, `TR` sayı kelimeleri, birimler `cup/tbsp/tsp/oz/lb/slice/bowl/piece/katori`, bağlaçlar `and/with/plus/ve/ile/y/und/et`); evrensel birim->gram çevirim tablosu ekle (ör. `1 yemek kaşığı / tbsp` yoğunluğa göre 10–15 g, `1 oz = 28,35 g`, `1 katori = 150 g`) böylece `flag:"unit"` sürtünmesi %80 azalsın.
* **P1:** Dolgu kelimelerini ve öğün belirteçlerini (*"sabah / kahvaltıda / for breakfast / I had / yedim / içtim / with / a / an / of"*) ayrıştırıp otomatik olarak öğün çipini (`breakfast`/`lunch`/`dinner`) seçen hafif kural tabanlı NLP ön-işlemcisi ekle.
* **P2:** `MAX_LINES` sınırını 15’ten 30’a çıkar; önizleme ekranında miktarı doğrudan `− / +` step butonlarıyla değiştirme ekle.

---

### 3.4. Sesli Yemek Arama ve Kayıt (`04-sheets.js` satır 133–145)

#### NeoWell Gerçek Kod Analizi
* **Mevcut Mimarisi:** `sheetFood()` içinde arama kutusunun yanında `Mikrofon` butonu bulunur. İlk kullanımda KVKK/GDPR uyumlu açık rıza penceresi (`foodVoiceConsent`, versiyon 1 + ISO tarih) gösterir. Native’de Capacitor `Speech` eklentisini, web’de `SpeechRecognition / webkitSpeechRecognition` API’sini `lang: T.locale()` ile çağırır.
* **Kritik Mimari Darboğaz (`04-sheets.js` satır 138):**
  `foodVoiceHandleTranscript(text)` fonksiyonu tanınan metni **doğrudan tekli arama kutusuna (`#fq`) yazar ve `foodListHtml(q)` çalıştırır!**
  * Yani kullanıcı *"iki yumurta, bir dilim tam buğday ekmeği ve yarım avokado"* dediğinde sistem tek bir yemek arar ve **boş liste döner!**
  * Dahası, `quickui.js` (satır 10) kullanıcıya *"Klavyedeki mikrofonla söylersen sesi telefonunun klavyesi işler; NeoWell ses almaz"* diyerek çoklu sesli girişi telefon klavyesine havale eder.
* **Dokunuş Sayısı:** Tek yemek için 4 dokunuş (Yemek ekle -> Mikrofon -> konuş -> sonuçtan seç); çoklu yemek için **çalışmıyor**.

#### Rekabet Karşılaştırması
* **Lose It! (*Say It!*):** Tek dokunuşla konuş, tüm öğünü çoklu kalem olarak kaydeder (Premium).
* **Cronometer Voice + Siri:** Konuşma -> doğrulanmış USDA/NCCDB eşleştirmesi -> önizleme -> onay (Gold).
* **MyFitnessPal Voice Log:** Konuşma -> öğün tipi + porsiyon + çoklu besin ayrıştırma (Premium, ağırlıklı EN).

#### Skor: **NeoWell 3,8 / 10** vs. **Lose It! 8,8 / 10**

#### P0 / P1 / P2 Aksiyonları
* **P0:** `foodVoiceHandleTranscript(text)` çıktısını akıllı yönlendir: metin sayı/birim/virgül/`ve`/`and` içeriyorsa veya 3+ kelimeden uzunsa otomatik olarak `QuickLib.parse` üzerinden **`qkPreview()` (çoklu yemek onay ekranı)** aç! Böylece NeoWell **dünyanın ilk %100 ücretsiz, çok dilli çoklu sesli yemek kaydedicisi** olur (MFP \$80/yıl, Cronometer \$60/yıl, Lose It! \$40/yıl ücretli sunuyor).
* **P1:** `quickui.js` içine doğrudan uygulama içi mikrofon butonu yerleştir; konuşma bitince otomatik `Hazırla` tetiklensin (2 dokunuşta tüm öğün kaydı).
* **P2:** Android App Shortcuts / iOS Siri Shortcuts ile ana ekrandan tek dokunuşla "Sesle öğün ekle" derin bağlantısı (`neowell://voice-food`).

---

### 3.5. Barkod Tarama ve Open Food Facts Entegrasyonu (`04-sheets.js` satır 283–327, `offlib.js`)

#### NeoWell Gerçek Kod Analizi
* **Teknoloji:** Yalnızca native (Android/iOS) uygulamada Capacitor `BarcodeScanner` (Google ML Kit Barcode modülü; `EAN_13`, `EAN_8`, `UPC_A`, `UPC_E`). İlk açılışta Google modülü yoksa otomatik indirir.
* **Akış ve Hız (3 dokunuş):** Yemek ekle -> Barkod okut -> okutma anında önce yerel `allFoods().findIndex(f => f.b === code)` (0 ms, %100 çevrimdışı!), yoksa `world.openfoodfacts.org/api/v2/product/{code}.json` (10 sn zaman aşımı).
* **Sınıfının En İyi Veri Hijyeni (`offlib.js`):**
  * `kJ -> kcal` otomatik dönüşümü (`/ 4.184`).
  * `0 <= kcal <= 900`, `0 <= macro <= 100`, `p + c + f <= 100.5`, `sugar <= carbs + 0.5`, `sodium <= 40.000 mg` (`salt * 400` dönüşümü).
  * **Atwater Enerji Tutarlılık Denetimi (satır 34–35):** `|k - (4p + 4c + 9f)| > max(20, 0.25 * max(k, a))` ise bozuk OFF verisini reddeder (`status:"bad"`). MFP ve Yazio’da kullanıcıları çıldırtan "100 g = 4500 kcal" gibi hataları sıfırlar!
  * Porsiyon çıkarma: `serving_quantity` (`1–2000 g`) + `product_quantity` (`1–5000 g`) + `100 g`.
  * `status:"ok"` ürünler otomatik `S.myFoods` içine kaydedilir (sonraki tarama çevrimdışı!).
* **Kritik Kod Eksikleri:**
  1. **Tek Veri Kaynağı (OFF-Only):** ABD’de %25–30, Türkiye’de %40–60, Hindistan ve LatAm’da %50–70 oranında **"Ürün bulunamadı"** hatası üretir.
  2. **`MYFOODS_MAX = 200` Duvarı (`01-core.js` satır 151):** Barkodla okutulan her geçerli ürün `S.myFoods` kotasından yer; 200. üründen sonra sistem ürünleri kaydetmeyi bırakır ve kullanıcı her taramada internete bağımlı kalır.
  3. **OFF Miss -> OCR Köprüsünde Eksik CTA (`04-sheets.js` satır 321):** Barkod bulunamadığında açılan banner metinde *"Etiket oku ile fotoğraflarsan kaydederim"* der ama **banner içine doğrudan `Etiket oku` butonu koymaz!** Kullanıcı manuel formun üstüne kaydırıp butonu aramak zorundadır.
  4. **Web/PWA Desteği Yok:** `isNative() && BS()` koşulu nedeniyle tarayıcı/PWA’da barkod butonu tamamen gizlidir.
  5. **Çoklu Dil Adlandırma:** `offlib.js` satır 19 yalnızca `tr` ve `en` seçer (`product_name_de`, `_fr`, `_es`, `_pt` alanlarını istemez).

#### Rekabet Karşılaştırması
* **Cronometer / Yazio / FatSecret:** Ücretsiz barkod, çoklu kaynak (USDA Branded + OFF + tescilli yerel katalog), sınırsız tarama geçmişi.
* **MyFitnessPal / Lose It!:** Barkodu ödeme duvarı arkasına (yıllık \$40–80) koyarak kullanıcıların en büyük nefretini topladı — NeoWell için dev bir pazarlama silahı.

#### Skor: **NeoWell 6,4 / 10** vs. **Cronometer / Yazio 8,9 / 10**

#### P0 / P1 / P2 Aksiyonları
* **P0:** Barkod bulunamadığında (`barcodeMiss`) banner içine **1-dokunuş `Etiket oku (Kamera)` primary CTA butonu** ekle (`pendingBarcode` zaten bağlı!). Barkod önbelleğini `S.myFoods`’dan ayırıp 500–1000 kapasiteli LRU önbelleğe (`S.barcodeCache`) taşı.
* **P1:** **Çok Katmanlı (Waterfall) Barkod Çözümleyici** kur: (1) Yerel önbellek -> (2) Open Food Facts v2 -> (3) **USDA FoodData Central Branded API** (ABD isabet oranını %72’den **%92+’ya** çıkarır, ücretsiz CC0/API key) -> (4) İsteğe bağlı FatSecret/Edamam veya anonimleştirilmiş topluluk katkısı (kullanıcı OCR ile okuttuğu barkodu tek dokunuşla OFF’a gönderebilsin — sıfır sunucu maliyetiyle Türkiye/Hindistan/LatAm kapsamını büyütür!).
* **P2:** Web/PWA için `BarcodeDetector` API + hafif WASM fallback; `offlib.js` `FIELDS` içine kullanıcının aktif diline göre `product_name_${lang}` ekle.

---

### 3.6. Besin Etiketi OCR (`labellib.js`, `ocrui.js`)

#### NeoWell Gerçek Kod Analizi
* **Teknoloji:** %100 cihaz içi Google ML Kit Text Recognition (Capacitor `Ocr` eklentisi). Fotoğraf 1800 px max kenar, JPEG %90 olarak küçültülür, **hiçbir sunucuya gönderilmez** (`ocrui.js` satır 22–28). Cihaz başı 1 kez kendi kendini test eder (`ocrSelfTest`).
* **Çok Dilli Ayrıştırıcı (`labellib.js`):** 6 dili (TR, EN, DE, ES, PT, FR) yerel regex’lerle destekler; `col100()` ile "100 g" ve "porsiyon" sütunlarının sırasını algılar; `"of which / bunun / davon / dont / de los cuales / dos quais"` alt satırlarını ayırır; `tuz -> sodyum` (`*400`) ve `kJ -> kcal` dönüşümü yapar; `OffLib` Atwater tutarlılık denetiminden geçirir (uyuşmazlıkta 2 dokunuşla kullanıcı onayı `labelWarned`).
* **Dokunuş Sayısı:** **5 dokunuş** (Yemek ekle -> Etiket oku -> Fotoğraf çek -> ürün adı yaz & kontrol -> Kaydet ve ekle -> Porsiyon onayla).
* **Kritik Kod Hataları / Global Engeller:**
  1. **ABD FDA Etiket Felaketi (P0 Bug):** ABD, Kanada ve birçok LatAm/Asya paketinde **100 g sütunu YOKTUR** — tüm değerler yalnızca *"Serving Size: 28 g (or 1 cup / 240 ml)"* bazında yazılır! `LabelLib.parse()` ise çıkan rakamları körü körüne **100 g başına değer** olarak kaydeder (`u: [["100 g", 100]]`). ABD’de 28 g porsiyonlu 150 kcal’lik bir cips okutulduğunda NeoWell bunu **100 g = 150 kcal** (gerçeği 535 kcal — **3,5x eksik!**) olarak kaydeder!
  2. **Porsiyon Boyutu Çıkarılmıyor:** Etikette yazan `Porsiyon: 30 g` / `Serving size: 2 tbsp (32 g)` metni ayrıştırılmıyor; kaydedilen üründe sadece `100 g` seçeneği oluşuyor.
  3. **Ürün Adı Boş Geliyor:** Kullanıcı her seferinde ürün adını elle yazmak zorunda (barkodsuz taramada sürtünme).
  4. **Alfabe/Dil Sınırı:** Arapça (MENA), Hintçe/Devanagari (IN), Japonca/Korece/Çince (Asya) ve Rusça/Kiril etiket regex’leri yok.
  5. **ML Kit vs. Tesseract Konumlandırması:** 2025–2026 kıyaslamaları Google ML Kit’in temiz etiketlerde **%90–95+** doğrulukla Tesseract’ı (%70–85) açık ara geçtiğini doğruluyor; NeoWell’in ML Kit seçimi teknik olarak mükemmel.

#### Rekabet Karşılaştırması
* **Cronometer Gold OCR:** Porsiyon boyutunu ve ABD/AB formatını otomatik tanır, 25+ besin öğesini (doymuş yağ, kolesterol, vitamin/mineral) okur; ancak **\$59,99/yıl** ödeme duvarında.
* **PlateLens / Cal AI:** Bulut Vision LLM kullanır (yüksek gecikme, gizlilik riski, abonelik maliyeti).
* **Yuka / FatSecret:** Yuka makro loglamaz (sadece katkı maddesi puanı); FatSecret ağırlıklı barkod odaklıdır.

#### Skor: **NeoWell 7,4 / 10** vs. **Cronometer Gold OCR 8,7 / 10**

#### P0 / P1 / P2 Aksiyonları
* **P0 (ABD/Global Kritik Düzeltme):** `LabelLib` içine **Mod Algılama (`100 g` vs `Porsiyon / Serving Size`)** ekle:
  * Etikette `100 g / 100 ml` yoksa ve `Serving size / Porsiyon ... (X g / ml)` varsa porsiyon gramını otomatik çıkar (`servingG`), kullanıcıya **"Değerler: [100 g] / [1 porsiyon (X g)]"** geçiş çipi sun ve kaydederken hem normalize 100 g hem de `1 porsiyon (X g)` birimini `food.u` içine yaz!
* **P1:** Doymuş yağ (`sf`) ve eklenmiş şeker satırlarını da çıkar; barkoddan gelindiyse (`pendingBarcode`) OFF’tan isim varsa ön-doldur; inceleme ekranında kamera görüntüsünün kırpılmış küçük önizlemesini (thumbnail) üstte göster ki kullanıcı pakete dönüp bakmadan rakamları karşılaştırabilsin.
* **P2:** Arapça, CJK ve Kiril etiket anahtar kelimelerini `LabelLib.ROWS` içine ekle; "Açık Veriye Katkı" (isteğe bağlı tek tıkla OFF’a ürün gönderme) ekle.

---

### 3.7. Tarif Motoru ve Hazır Tarifler (`recipelib.js`, `recipeui.js`)

#### NeoWell Gerçek Kod Analizi
* **Hazır Tarifler (`recipelib.js`):** Toplam **20 hazır tarif** (`id: -1 .. -20`): 12 klasik Türk/günlük tarif (*Mercimek çorbası, Bulgur/Pirinç pilavı, Nohut, Kuru fasulye, Menemen, Kıymalı bulgur...*) + 8 global fitness/kase tarifi (*Avokadolu yumurtalı tost, Tavuklu pirinç kasesi, Somonlu kinoa kasesi, Tofu sebze kasesi, Yüksek proteinli omlet...*).
* **Kullanıcı Tarifleri (`recipeui.js`):** Maksimum **50 tarif** (`RECIPES_MAX = 50`), tarif başı en fazla **30 malzeme** (`RECIPE_ITEMS_MAX = 30`), 1–50 porsiyon.
* **Standout (Üstün) Özellikler:**
  * **Pişmiş Ağırlık Desteği (`rcw`):** Kullanıcı pişen yemeği tartarsa çiğ toplamın `0,2x–5x` aralığında doğrulayarak 100 g / porsiyon değerlerini pişmiş ağırlığa göre yeniden hesaplar (Cronometer ve MacroFactor’ün en sevilen pro özelliği!).
  * **Metinden Malzeme Yapıştırma (`rpPaste`):** Malzeme listesini satır satır yapıştırıp `QuickLib.parse` ile otomatik grama çevirir.
  * **Çoğaltma (`dup`) ve Hazır Tariften Kopyalama (`rcopy`):** Tek tıkla özelleştirme.
* **Kritik Kod Hataları ve Eksikler:**
  1. **İngilizce UI Hatası (`recipeui.js` satır 8):** `food-global.js` 14 hazır tarifin İngilizce çevirisini içermesine rağmen `recipeListHtml()` fonksiyonu `FOOD_GLOBAL.name(r)` yerine doğrudan `esc(r.n)` basar! İngilizce kullanıcı tarif listesinde hâlâ *"Tavuklu pirinç kasesi"* görür.
  2. **Web URL’den Tarif İçe Aktarma Yok:** Samsung Food, Paprika, MFP ve Lose It!’in en çok kullanılan özelliği olan *"tarif linki yapıştır -> otomatik malzeme & makro çıkar"* özelliği yok. (Post-Mealime göçünde #1 talep!).
  3. **Tarif Metaverisi Sıfır:** Hazır ve kullanıcı tariflerinde **hazırlama süresi, pişirme adımları, öğün tipi (`breakfast`/`lunch`/`dinner`/`snack`), diyet etiketleri (`vegan`, `vejetaryen`, `glutensiz`, `helal`, `yüksek protein`, `düşük karbonhidrat`), alerjenler** ve **fotoğraf** alanı yok.
  4. **Veri Taşınabilirliği (Export/Share):** Tekil tarifi veya tarif defterini paylaşılabilir JSON/Markdown/PDF olarak dışa aktarma yok (Mealime kapanışı sonrası kullanıcıların en hassas olduğu konu!).
  5. **İngilizce `rpPaste` Bozuk:** `QuickLib` Türkçe sabitli olduğu için İngilizce tarif yapıştırma çalışmıyor ve `MAX_LINES = 15` sınırı uzun tarifleri kesiyor.

#### Rekabet Karşılaştırması
* **Samsung Food (Whisk):** Herhangi bir web sitesinden 1 tıkla tarif çeker, topluluk tarifleri + akıllı mutfak entegrasyonu, ücretsiz güçlü katman.
* **Paprika / Plan to Eat:** Tek seferlik ödeme veya abonelik, yerel veri sahipliği, URL clipper, adım adım pişirme modu.
* **Yazio / Lifesum:** Binlerce fotoğraflı, filtreli tarif — tamamı ödeme duvarı arkasında (\$45–100/yıl).

#### Skor: **NeoWell 6,2 / 10** vs. **Samsung Food 9,0 / 10**

#### P0 / P1 / P2 Aksiyonları
* **P0:** `recipeListHtml()` ve `menuui.js` içinde `FOOD_GLOBAL.name()` kullanımını düzelt; her tarife `mealType[]` (`breakfast`, `lunch`, `dinner`, `snack`), `tags[]` (`vegan`, `veg`, `gf`, `df`, `high_protein`, `quick_15m`), `prepMin` ve opsiyonel `steps[]` şemasını ekle.
* **P1:** Hazır tarif kütüphanesini **20’den 100+ bölgesel/global tarife** çıkar (TR, Akdeniz/AB, ABD yüksek protein, Hindistan, LatAm, MENA, Asya — her biri 15–30 dk, Mealime tarzı sade malzemeli); **Schema.org JSON-LD (`@type: Recipe`) URL İçe Aktarıcı** ekle (tarif sitelerinin %85’i standart JSON-LD taşır — sunucusuz, doğrudan istemciden veya hafif proxy’den çekilip `QuickLib` ile makrolanır).
* **P2:** `RECIPES_MAX` sınırını 50’den **250’ye** çıkar; tekil tarif/tarif defteri için açık **JSON / Markdown / Paprika uyumlu dışa aktarım ve içe aktarım** ekle (*"Tariflerin sonsuza kadar senin"* — Mealime mültecilerine doğrudan mesaj).

---

### 3.8. Haftalık Menü Planlayıcı ve Alışveriş Listesi (`menulib.js`, `menuui.js`)

#### NeoWell Gerçek Kod Analizi
* **Algoritma (`MenuLib.plan`, `menulib.js` satır 4–16):**
  * Günlük kalori hedefini (`800–8000 kcal`) sabit 3 öğüne böler: `%25 kahvaltı, %35 öğle, %40 akşam` (`SHARE = [0.25, 0.35, 0.40]`).
  * Her öğün için tüm tarifleri `|recipe.k - target|` mutlak farkına göre sıralar, ilk 3’ünü alır (`slice(0,3)`), 7 güne `(d+m) % 3` modülo döngüsüyle dağıtır.
  * Günlük değiştirme (`swap`): O günün 3 öğününü birden sıradaki adaya döndürür.
  * Tek tıkla günlük kayda ekleme (`apply`): Seçilen günün 3 öğününü `08:00`, `13:00`, `19:00` saatleriyle günlüğe yazar.
* **Alışveriş Listesi ve PDF (`MenuLib.shopping`, `drawPage`):**
  * 7 günün ham malzemelerini (`it.g / r.s`) isim bazında birleştirir, 6 sabit Türkçe market kategorisine (`CATS`) gruplar, işaretlemeleri `S.settings.shopChecked` (maks 200) içinde saklar.
  * Pano kopyalama, `.txt` paylaşım ve **%100 çevrimdışı 1 sayfalık Canvas PDF** dışa aktarımı sunar.
* **Kritik Kod Hataları ve Rekabet Açıkları:**
  1. **Öğün-Tipi Körlüğü (P0 Algoritma Hatası):** `closest()` kahvaltı, öğle ve akşam için aynı havuzu tarar! 2000 kcal hedefte (kahvaltı = 500 kcal) *Kuru fasulye* veya *Kıymalı bulgur* kahvaltıya, *Yulaflı kahvaltı* akşam yemeğine atanabilir. Bu durum gerçek kullanıcıda uygulamaya olan güveni anında kırar.
  2. **Tekrarlı 3-Gün Döngüsü:** `slice(0, 3)` nedeniyle 7 gün boyunca aynı 3 yemek sürekli döner; tekil bir öğünü (sadece akşamı) değiştirme yok (`swap` tüm günü değiştiriyor).
  3. **Makro, Diyet ve Aile Çarpanı Sıfır:** Protein hedefini (ör. 150 g/gün), diyet kısıtlarını (vejetaryen, vegan, glutensiz, süt alerjisi, domuz/helal, bütçe) ve **kişi sayısını** (ör. 2 kişilik ev -> alışveriş listesi 2x) hiç hesaba katmaz. Ara öğün (snack) desteği yok.
  4. **Alışveriş Listesi Birim ve Dil Sorunları:**
     * Tüm miktarlar ham gram cinsinden (`Haşlanmış yumurta: 400 g`, `Ekmek: 420 g` -> kullanıcı markette kaç yumurta / kaç ekmek alacağını hesaplamak zorunda!).
     * `CATS` kelimeleri ve `drawPage()` PDF başlıkları (`"NeoWell · Haftalık menü"`, `"Alışveriş listesi"`) **%100 Türkçe sabit kodlu** — İngilizce kullanıcı PDF aldığında Türkçe belge çıkar!
     * `drawPage()` tek sayfa (`y > H - M - 80` olunca `break`) ile sınırlı; geniş alışveriş listesi sessizce kesilir!

#### Rekabet Karşılaştırması
* **Eat This Much:** Kalori + makro (P/K/Y) + diyet tipi + öğün sayısı (1–6 öğün) + bütçe + pişirme süresi optimizasyonu; ancak haftalık plan ve alışveriş listesi **ücretli (~\$5–10/ay)**.
* **Samsung Food:** Açık tariflerden sürükle-bırak haftalık takvim + akıllı reyon gruplamalı alışveriş listesi + market teslimat entegrasyonu; makro optimizasyonu Food+ (**\$59,99/yıl**).
* **Mealime (Kapatıldı — Ekim 2026):** 30 dakikalık düşük israflı (malzeme paylaşan) akşam yemekleri + tek tıkla alışveriş listesi. Kapanışıyla devasa bir boşluk bıraktı.

#### Skor: **NeoWell 4,6 / 10** vs. **Eat This Much 8,8 / 10**

#### P0 / P1 / P2 Aksiyonları
* **P0:**
  * `MenuLib.plan` içine **öğün-tipi filtresi** (`breakfast`, `lunch`, `dinner`, opsiyonel `snack`) zorunlu kıl; 7 günde aynı yemeğin üst üste gelmesini engelleyen çeşitlilik penceresi (`window = 7`) ekle.
  * Tekil öğün değiştirme (`swap:day:meal`) ve tarif kilitleme (`lock`) ekle.
  * `drawPage()` PDF metinlerini `T(...)` ile yerelleştir ve 2. sayfaya taşma (multi-page PDF) desteği ekle; `CATS` kategorilerini çok dilli yap.
* **P1:**
  * **Makro + Diyet Kısıtı Optimizasyonu:** Kullanıcının protein/karb/yağ hedefini ve diyet filtrelerini (Vejetaryen, Vegan, Glutensiz, Laktozsuz, Yüksek Protein, 20 dk altı) dikkate alan hafif yerel optimizasyon (greedy + 2-opt swap, <15 ms).
  * **Malzeme İsrafı Azaltma (Mealime Moat):** Haftalık plan oluştururken ortak malzemeli (ör. ıspanak/avokado/tavuk) tariflere bonus puan vererek market sepetini küçült.
  * **İnsan Okunur Alışveriş Birimleri + Kişi Sayısı Çarpanı (1–6 kişi):** `400 g yumurta` yerine `8 adet yumurta (~400 g)` göster; kullanıcının listeye manuel madde (ör. "Bulaşık deterjanı") ekleyebilmesini sağla.
* **P2:** "Buzdolabımda ne var?" (elindeki 3 malzemeyi seç -> uygun tarifleri ve haftalık planı öne çıkar) ve tek tıkla "Artan Yemek (Batch Cook / Meal Prep)" modu (Pazartesi pişen yemeği Salı öğleye otomatik koy).

---

## 4. Küresel Liderlik İçin Önceliklendirilmiş Yol Haritası (P0 / P1 / P2)

### Faz 1 — P0 (Acil Hata Düzeltmeleri ve Küresel Engellerin Kaldırılması — 2–4 Hafta)
1. **ABD/Global Etiket OCR Düzeltmesi (`labellib.js`, `ocrui.js`):** Per-serving (porsiyon bazlı) etiket algılama + `servingG` çıkarma + `100 g / 1 porsiyon` geçiş çipi. (ABD pazarına açılmadan önce bloklayıcı hata).
2. **Çok Dilli `QuickLib` + Ses -> Çoklu Öğün Köprüsü (`quicklib.js`, `04-sheets.js`):** EN/ES/DE/FR/TR sayı, birim, bağlaç sözlükleri ve sesli aramanın çoklu cümleleri doğrudan `qkPreview()` ekranına yönlendirmesi. (**MFP/Cronometer/Lose It!’te \$40–80/yıl olan özellik NeoWell’de ücretsiz!**)
3. **Haftalık Menü Öğün-Tipi ve PDF Dil Düzeltmesi (`menulib.js`, `menuui.js`, `recipelib.js`):** Kahvaltı/öğle/akşam etiketleri, `FOOD_GLOBAL.name()` düzeltmesi, tekil öğün `swap`, çok dilli PDF + çok sayfa desteği.
4. **Barkod Miss -> 1-Dokunuş OCR CTA + Önbellek Ayrımı (`04-sheets.js`, `01-core.js`):** Barkod bulunamadığında doğrudan kamera OCR butonu; `S.barcodeCache` (500+ LRU) ile `MYFOODS_MAX = 200` darboğazını kaldır.
5. **Veritabanı Tam İngilizce Eşleme + Çoklu Porsiyon + Fuzzy Arama (`food-global.js`, `foods.js`):** 861/861 EN kapsam, besin başı 3+ porsiyon, `sg`/`na` dolumu, 1-edit-distance typo toleransı.

### Faz 2 — P1 (Pazar Payı Kazanımı ve Mealime Mültecilerini Çekme — 1–2 Ay)
1. **Hibrit Barkod Çözümleyici (OFF + USDA Branded API):** ABD barkod isabet oranını %72’den %92+’ya sıçrat; isteğe bağlı "OFF’a Katkı Yap" ile TR/IN/LatAm kapsamını organik büyüt.
2. **100+ Hazır Bölgesel Tarif + JSON-LD Web URL Clipper:** Mealime kapanışından çıkan yüz binlerce kullanıcıyı *"ücretsiz, yerel, kapanmaz, dışa aktarılabilir"* vaadiyle çek; malzeme-paylaşımlı haftalık menü + kişi sayısı çarpanı + insan okunur alışveriş listesi (`adet/demet/paket`).
3. **Bölgesel Çevrimdışı Besin Paketleri (Lazy-Load):** US, EU, India (*katori/roti*), LatAm, MENA, East Asia paketleri (~250 besin/paket) + çevrimiçi arama fallback’i.
4. **Makro & Diyet Kısıtlı Menü Optimizasyonu:** Vejetaryen/vegan/glutensiz/yüksek-protein filtreleri + protein hedefi uyumu.

### Faz 3 — P2 (Kategori Liderliği ve Savunulabilir Hendek — 3–6 Ay)
1. **Opsiyonel Mikrobesin Katmanı (15 Temel Vitamin/Mineral):** USDA SR Legacy / Foundation Foods’dan ücretsiz mikrobesin takibi (Cronometer’ın ana kalesine doğrudan hamle).
2. **Açık Tarif Ekosistemi:** Paprika/JSON/Markdown tek tık içe/dışa aktarım, batch-cook / meal-prep planlama, "Buzdolabımda ne var?" filtresi.
3. **PWA/Web Barkod + CJK/Arapça/Kiril OCR + Saat Bazlı Akıllı Öğün Önerisi:** Platformdan bağımsız en düşük sürtünmeli (2 dokunuş) günlük takip deneyimi.

---

## 5. Stratejik Sonuç: NeoWell Global Pazarda Nasıl Kazanır?

2026 beslenme uygulaması pazarı iki uç arasında sıkışmış durumda: **MyFitnessPal / Lose It! / Noom** temel özellikleri (barkod, ses, makro) \$40–209/yıl ödeme duvarına kilitleyip kirli veritabanı ve reklamla kullanıcıyı bezdirirken; **Mealime’ın Ekim 2026’da kullanıcı verilerini silerek kapanması** bulut-kilitli uygulamalara olan güveni sarstı.

NeoWell’in elinde üç eşsiz yapısal avantaj var:
1. **Ücretsiz + Gizli + Çevrimdışı Çekirdek:** Ücretsiz barkod + cihaz içi ML Kit OCR + çevrimdışı çoklu metin/ses kaydı.
2. **Bilimsel Dürüstlük:** Kalori aralığı `[lo, hi]`, Atwater tutarlılık denetimi ve pişmiş ağırlık (`rcw`) tarif motoru.
3. **Gerçek Veri Sahipliği:** Şifreli yerel yedekleme ve açık dışa aktarım (Mealime antitezi).

Yukarıdaki P0 (özellikle ABD per-serving OCR, çok dilli `QuickLib`+Ses birleşimi, öğün-tipli menü ve 861/861 EN + porsiyon zenginleştirme) ve P1 (USDA Branded barkod, bölgesel besin paketleri, URL tarif clipper ve makro-optimize menü) aksiyonları tamamlandığında, NeoWell beslenme ekosistem skoru **5,78/10’dan 8,9+/10’a** yükselerek hem kalori takibinde (MFP/Lose It!/Cronometer) hem de haftalık menü/tarif planlamada (Eat This Much/Samsung Food/eski Mealime) küresel ölçekte rekabet üstünlüğü elde edecektir.
