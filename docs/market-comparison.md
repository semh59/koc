# Piyasa karşılaştırması (2026-10-07)

Her bölümde kalite olarak en iyi ve en çok tercih edilen uygulama NeoWell ile karşılaştırılır. Ayrıntı, kaynak ve tablolar:
- [Hareket, spor, su, kilo](market/a-motion-sport.md)
- [Yemek, besin, tarif, oruç](market/b-food-nutrition.md)
- [İlaç, tansiyon, tahlil, döngü, uyku](market/c-health.md)

**Kaynak sınırı:** Google Play, chrome-stats ve AppBrain sayfaları okunamadı. İndirme sayıları ikincil kaynaklardan; doğrulanamayanlar dosyalarda işaretli. Kalite bulgularının bir kısmı rakiplerin kendi blog yazılarına dayanır. "Var" ifadesi kodda var demektir, telefonda denendi demek değildir.

## Öncelikli boşluklar
| Öncelik | İş | Boyut | Not |
|---|---|---|---|
| Yüksek | KVKK: mikrofon ve konum gibi izinlerde açık rıza/dayanak tekrarlayan kullanımda yetmeyebilir | S | Hukukçuya sorulacak |
| Yüksek | Health Connect (adım, kilo, tansiyon, uyku) | L | Karar bekliyor; Google Fit kapanıyor |
| Yüksek | Barkod ve oruç telefonda gerçek test | S | |

| Orta | Kilo trendine göre otomatik hedef | M | Yapıldı (www/modules/insights/goallib.js, Trend ekranı kartı): en az 14 gün/3 tartı, tam kayıtlı günler, haftalık en çok ±250 kcal ÖNERİ; onaylamadan uygulanmaz, "Şimdi değil" 7 gün susturur, fren/18 yaş/taban/tavan korunur |
| Orta | TalkBack ve büyük yazı testi | M | Kod tarafı yapıldı: axe (WCAG 2.1 AA, açık/koyu), 44 px hedef, %200 yazı ve 320 px taşma e2e'de yeşil; menü büyük yazıda uzuyor. Gerçek cihaz testi `todo.md`'de |
| Orta | Ayrı kardiyo kaydı, ilerleme fotoğrafı | M | Yapıldı. Kardiyo (www/modules/gym/cardiolib.js, cardioui.js, Trend kartı): koşu/yürüyüş/bisiklet/yüzme/eliptik, süre, km, tempo, MET kcal, not, geçmiş, haftalık özet; sıradan spor kaydıdır, çift sayım yok. Fotoğraf (www/modules/data/photoui.js): IndexedDB, en çok 24, 900 px JPEG, karşılaştırma, silme onaylı, yedeğe/Koç'a girmez, Android ekran görüntüsü kilidi |
| Orta | Hazır tarif kütüphanesi | M | Yapıldı (28 Kasım 2026): `www/modules/nutrition/recipelib.js`, 12 Türk yemeği yerel besin listesinin gramlarıyla ve mevcut tarif motoruyla hesaplanır; Yemek ekle > Hazır tarifler, tek dokunuşla porsiyon ekleme, kopyalayıp düzenleme. Rakiplerde ücretli; burada ücretsiz ve sunucusuz. `scripts/ready-recipes.test.js` 8 PASS, `e2e/ready-recipes.spec.js` 2 PASS. Haftalık menüye bağlandı: `menulib.js`/`menuui.js` hedef kaloriyi 25/35/40 üçe böler, 7 gün önerir, günü değiştirir ve tek geri almayla üç öğün olarak kaydeder (`scripts/weekly-menu.test.js` 12 PASS, `e2e/weekly-menu.spec.js` 2 PASS). Alışveriş listesi: menüdeki ham malzemeler porsiyon başı gramlarıyla toplanıp kopyalanır/paylaşılır (`scripts/shopping-list.test.js` 11 PASS, `e2e/shopping-list.spec.js` 2 PASS). Liste kaba kategorilere gruplanır (sebze, bakliyat, süt, et, yağ, ekmek, diğer); işaretler telefonda saklanır, kopya/paylaşım metninde ✓ görünür ve temizlenebilir. Menü + alışveriş listesi tek sayfalık PDF olarak paylaşılır (`scripts/weekly-menu.test.js` 13 PASS). |
| Orta | Uyku ve ruh hali korelasyonu | M | Yapıldı (Trend > Bağlantılar): uyku/adım ↔ ruh hali, kalori ↔ kilo trendi; en az 14 çift gün, skor/teşhis iddiası yok, Koç'a gitmez |
| Düşük | İçecek türü, mmol/L, lb birimi | S | Yapıldı. Ayarlar > Profil: kg/lb, mg/dL / mmol/L (depolama kg ve mg/dL, Koç değişmez); su türü etiketi (hepsi su hedefine sayılır). Tahlil değerleri laboratuvarın yazdığı birimde kalır |

## Bilerek yapılmayanlar
Fotoğraftan kalori (iptal edildi), oruç evre iddiaları (tıbbi iddia riski), depresyon/uyku skoru, sosyal özellikler, Wear OS.

**Çok dil (başladı, 10 Aralık 2026):** `www/kernel/i18n.js` Türkçeyi kaynak dil yapar; `T()` etkin dilin çevirisini, yoksa Türkçe metni döndürür ve çevrilmemiş metinleri `T.missing()` ile ölçer. İngilizce katalog `www/kernel/i18n-en.js`; şimdiye kadar kabuk, Bugün, Geçmiş (takvim/aylar/arama), More, Ayarlar kökü, Hakkında ve yemek/su/kilo/spor pencerelerinin çerçevesi çevrildi, diğer ekranlar sırayla. Dil seçimi Ayarlar > Görünüm. Kalıcı kullanıcıya açmadan önce tüm ana sekmelerde `T.missing()` boş olmalı; testler `scripts/i18n.test.js` ve `e2e/i18n.spec.js`.
