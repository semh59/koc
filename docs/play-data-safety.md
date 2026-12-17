# Play Data safety (Veri güvenliği) formu cevapları

Kaynak: kod (`www/index.html` barkod ve sesli arama, `scripts/patch-android.js`), `docs/privacy-policy.md` bölüm 2 ve 5, `docs/play-permission-declarations.md`. Son gözden geçirme: 27 Kasım 2026. Hukukçu/hekim onayı gerektiren noktalar en altta.

Ağ çağrıları (kodda tek tek doğrulandı, başka yok): (1) Open Food Facts: barkod araması, yalnız barkod numarası gider. USDA FoodData Central çalışma anında çağrılmaz, veri uygulamaya gömülüdür. (2) Ezan vakitleri: Ramazan modunda yalnız en yakın il merkezinin sabit ilçe numarası `ezanvakti.emushaf.net`e gider; konum noktası gönderilmez. (3) Sesli yemek araması: kullanıcı mikrofon düğmesine bastığında Android SpeechRecognizer konuşmayı tanır; ham ses Google'ın bulutuna gönderilebilir (`RECORD_AUDIO` izni yalnız bu eylemle kullanılır). (4) ML Kit (barkod tarayıcı, yazı tanıma) ve Google Play hizmetleri konum/etkinlik tanıma kitaplığı; ML Kit kendi açıklamasında cihaz bilgisi ve kuruluma özel tanımlayıcı topladığını yazıyor ([kaynak](https://developers.google.com/ml-kit/android-data-disclosure)), formu doldurma sorumluluğunu geliştiriciye bırakıyor. Bu telemetrinin NeoWell'de fiilen çalıştığı doğrulanmadı (ağ trafiği ölçülmedi); aşağıdaki "Cihaz veya diğer kimlikler" satırı ve karar 5 buna bakar. Çekirdek özellikler internetsiz çalışır. Reklam, analitik, kilit açma/hesap, çökme raporu SDK'sı yok (NeoWell'in kendi koduna eklenmiş).

## Genel sorular
| Soru | Cevap |
|---|---|
| Uygulama kullanıcı verisi topluyor mu veya paylaşıyor mu? | Evet (kullanıcının başlattığı barkod araması, sesli yemek araması ve Ramazan modu sorgusu; sağlık kayıtları cihazda kalır) |
| Tüm veri iletim sırasında şifreleniyor mu? | Evet (yalnız https çağrıları) |
| Kullanıcı verinin silinmesini isteyebilir mi? | Evet: uygulama içinde kategori bazlı silme ve Ayarlar > Veri ve yedek > Tüm verileri sil. Geliştiricinin sunucusunda veri olmadığı için ayrıca web silme formu gerekmez. |
| Gizlilik politikası URL'si | [DOLDURULACAK: yayın URL'si, `privacy-policy.md` yayınlanınca] |
| Hesap oluşturma yöntemi | Hesap yok ("Uygulama hesap oluşturmaya izin vermez") |

## Veri türü bazında
"Toplanır" = geliştiriciye ya da cihaz dışına gider. Cihazda kalan, hiçbir yere gönderilmeyen veri toplanmış sayılmaz (Play tanımı: yalnız cihazda işlenen ve gönderilmeyen veri bildirilmez).

| Play veri türü | Toplanıyor | Paylaşılıyor | Amaç | İsteğe bağlı mı | Not |
|---|---|---|---|---|---|
| Sağlık bilgisi (kilo, yemek/kalori, su, adım, uyku, ruh hali, ilaç adı-doz-saat ve uyum, sağlık notu, isteğe bağlı döngü kaydı) | Evet (yalnız cihazda) | Hayır | Uygulama işlevselliği | Hayır | Tahlil, tansiyon, şeker, vücut ölçüsü, tarif ve oruç hiçbir sunucuya GİTMEZ. Döngü kaydı (varsayılan kapalı) yalnız cihazda durur: widget'a, bildirim metnine ve CSV'ye gitmez, yalnız parolalı yedekte bulunur; Gizlilik ve veri'den silinir |
| Sağlık bilgisi: nabız (kamera ölçümü ve Health Connect'ten saat verisi) | Evet (yalnız telefonda) | Hayır | Uygulama işlevselliği | Hayır (isteğe bağlı özellik) | Hiçbir sunucuya gönderilmez. Silme: Ayarlar > Gizlilik ve veri > Nabız |
| Fitness bilgisi (antrenman: son 3 antrenman, hareket adları, set sayıları, spor özeti) | Evet (yalnız cihazda) | Hayır | Uygulama işlevselliği | Hayır | Yalnız kullanıcının ekranında gösterilir |
| Kişisel bilgi: yaş, cinsiyet, boy (profil) | Evet (yalnız cihazda) | Hayır | Uygulama işlevselliği | Hayır | Play'de "Diğer bilgiler"/ilgili tür altında; boy ve yaş sağlık/fitness altında da beyan edilebilir |
| Mesajlar: diğer uygulama içi mesajlar (not metinleri) | Evet (yalnız cihazda) | Hayır | Uygulama işlevselliği | Hayır | Notlar cihazdan çıkmaz |
| Ses/konuşma (mikrofon) | Evet | Evet (Google konuşma tanıma hizmeti) | Sesli yemek araması | Evet (yalnız kullanıcı mikrofon düğmesine bastığında) | Ham ses Google'ın bulutuna gidebilir; kayıt NeoWell'de saklanmaz. `RECORD_AUDIO` yalnız bu eylemde kullanılır |
| Konum (yaklaşık/kesin) | Hayır | Hayır | n/a | n/a | Yalnız elle başlatılan yürüyüşte ve Ramazan modunda "Konumumu kullan"a dokunulunca cihazda işlenir; yürüyüşte yalnız adım uzunluğu saklanır, nokta/rota saklanmaz; Ramazan'da yaklaşık 1 km'ye yuvarlanmış nokta telefonda kalır; konum noktası hiçbir yere gönderilmez |
| Fotoğraf ve video (kamera) | Hayır | Hayır | n/a | n/a | Etiket/tahlil fotoğrafı telefonda ML Kit yazı tanımayla okunur, saklanmaz ve gönderilmez. Barkod görüntüsünü Google Play hizmetleri işler, NeoWell almaz |
| Bildirimler | Hayır | Hayır | n/a | n/a | Yalnızca yerel hatırlatma; sunucu push yok |
| Cihaz veya diğer kimlikler (Google ML Kit / Play hizmetleri tanılaması) | **Toplanıyor olabilir (doğrulanmadı)**; formda güvenli taraf: Evet | Hayır (NeoWell geliştiricisine gitmez; Google kendi hizmetini sağlar) | Uygulama işlevi ve analiz (Google SDK'sının kendi amacı) | Hayır (kapatılamaz) | ML Kit açıklaması: cihaz bilgisi ve kuruluma özel tanımlayıcı. Politika §5 ile tutarlı: "Google tanılama bilgisi toplayabilir". Kesinleşmesi hukukçu ve Play soru listesinde (karar 5) |
| Uygulama etkinliği, kişiler, takvim, dosyalar | Hayır | Hayır | n/a | n/a | Dosya: yedek (her zaman parolayla şifreli, parola zorunlu) / PDF / CSV yalnız kullanıcının seçtiği yere yazılır |
| Finansal bilgi: satın alma geçmişi (Google Play Billing, isteğe bağlı NeoWell Plus) | Evet (yalnız Google Play doğrulaması) | Hayır | Uygulama işlevselliği (satın alma geri yükleme) | Evet (isteğe bağlı) | Ödeme ve faturalandırma tamamen Google Play tarafından yürütülür; NeoWell kart, ad veya hesap bilgisi almaz ve saklamaz |
| Ezan vakitleri (Ramazan modu, ezanvakti.emushaf.net) | En yakın il merkezinin ilçe numarası (sabit bölge kodu) ve IP adresi; konum noktası gönderilmez; yalnız kullanıcı Ramazan modunda konumunu belirler ya da Doğrula derse | Bkz. karar 3 | Uygulama işlevselliği | Evet (kullanıcı seçerse) | |
| Barkod araması (Open Food Facts) | Barkod numarası kişisel veri değil. Hizmet IP adresini görür | Bkz. karar 3 | Uygulama işlevselliği | Evet (kullanıcı okutursa) | |

## Güvenlik uygulamaları
- Veri iletimde şifreli: evet (https).
- Silme talebi mekanizması: uygulama içi (kategori bazlı silme, Ayarlar > Veri ve yedek > Tüm verileri sil). Geliştiricinin sunucusunda veri olmadığı için ayrıca web silme formu gerekmez.
- Bağımsız güvenlik incelemesi: yok, işaretleme.
- Aile politikası: 18 yaş altına yönelik değil. Hedef kitle: yalnız yetişkin (18+). Kurulumda 18 yaş altı kabul edilmez (veri kaydedilmez); eski 18 yaş altı profilde kalori açığı ve oruç önerisi kapalı.

## Sağlık uygulaması beyanı (Play Console > Uygulama içeriği > Sağlık)
- Uygulama kategorisi: sağlık/fitness takibi. "Tıbbi cihaz ya da klinik karar desteği değildir".
- Beyan işaretleri: "Aktivite ve fitness takibi" ve "Beslenme ve kilo yönetimi"; "Tıbbi", "Klinik" ve "Hastalık yönetimi" olarak değil.
- Tansiyon, kan şekeri, tahlil, ilaç takibi: kullanıcının girdiği kayıtları gösteren günlük; ölçüm cihazı değildir, tanı ya da tedavi önerisi yok. Play bu kayıtların kategorisi için "Diğer sağlık ve tıp bilgileri"/ölçüm kaydı beyanı isteyebilir; formda cevap Evet ve açıklama: "yalnız kullanıcı kaydı, yorum yok".
- Zorunlu uyarı uygulamada: `MED_NOTE` (Hakkında, Gizlilik ve veri, ilk açılış).

## Mağaza metninde kaçınılacak ifadeler (Play Sağlık/Yanıltıcı İçerik politikası)
Kural: metin hiçbir tedavi, tanı ya da hekim yerine geçme iddiası taşımaz. Bu sözcükler yalnız **olumsuz ya da sınırlayıcı** kullanımda serbesttir ("tanı koymaz", "tedavi önermez", "hekim yerine geçmez", "tıbbi cihaz değildir"); olumlu iddia olarak yasaktır: iyileştirir, teşhis eder, tedavi eder, garanti, "X kilo ver", "yağ yakar", "klinik olarak kanıtlanmış", "doğrulanmış sağlık verisi", "veriler asla telefondan çıkmaz" (mutlak; çekirdek özellikler internetsiz çalışır, ama barkod, sesli arama ve ezan vakti sorgusu internet ister). Kullanılan kalıp: "tıbbi cihaz değildir, tanı koymaz, tedavi önermez; hekim yerine geçmez". Ayrıntı: `docs/store-listing.md`.

## Kullanıcının karar vermesi gerekenler
1. **Sesli yemek araması (mikrofon) = "paylaşım" mı?** Kullanıcı mikrofon düğmesine bastığında ham ses Google'ın konuşma tanıma hizmetine gider ve bulutta işlenebilir; NeoWell kaydı saklamaz. **Karar: Paylaşılıyor = Evet**, amaç "sesli yemek araması", isteğe bağlı = Evet. Aktarım her seferinde kullanıcı eylemiyle başlar; otomatik kayıt yoktur. Bu beyanın kapsamı hukukçu ve Play incelemesiyle doğrulanmalı.
2. **Veri sorumlusu bilgileri:** `privacy-policy.md` içinde `[DOLDURULACAK]` duruyor; hukukçu doldurmadan yayın yapılmamalı.
3. **Open Food Facts IP adresi:** IP "cihaz veya diğer kimlikler/ağ verisi" sayılabilir mi? Önerilen: bildirme (uygulama işlevi için zorunlu teknik istek). Hukukçu isterse "Cihaz veya diğer kimlikler: paylaşılıyor" işaretlenir.
4. **Tıbbi kategori riski azaldı (karar: "tanı koymak yok"):** tansiyon ve şeker artık yorumlanmaz; 135/85 ve ADA ön ayarları, hedef/eşik alanları, bant, kırmızı işaret ve "hedef aralığında %" kaldırıldı. Tahlilde yalnız laboratuvarın raporda yazdığı aralık "raporda yazan aralık" olarak gösterilir. Tek uyarı kalıbı: "Bu değerleri hekiminle değerlendir."; çok uç ve bugün tarihli değerde etiketsiz tek nötr cümle (cihazı kontrol et, belirtin varsa ya da değer doğruysa 112'yi ara) korunur. Kalan soru: ölçüm kaydı ve ilaç hatırlatıcısı Play'de yine de "tıbbi" beyan gerektirir mi; hekim ve Play yardımıyla netleşmeli.

   Dürüst not ("tanı koymaz" iddiasıyla ilişki): (a) Kayıt anındaki 112 cümlesi sabit bir eşiğe bağlıdır (`www/modules/vitals/vitalslib.js` `crisis`: büyük tansiyon 180 ya da küçük 120 ve üstü; şeker 54 altı ya da 400 üstü; yalnız bugün tarihli kayıtta). Bu bir bilgilendirme eşiğidir; hastalığın adını, risk sınıfını ya da tedaviyi söylemez, ama bir eşikte uyarı vermek de yorum sayılabilir; Play ya da hekim bunu klinik karar desteği görürse cümle kaldırılabilir (seçenek: yalnız "cihazı kontrol et ve hekimine danış"). (b) "Tansiyon doktor raporu" ve "Şeker doktor raporu" kullanıcının girdiği ölçümlerin tablo ve grafikle PDF çıktısıdır; sayfada "yorumlanmamıştır. Bu değerleri hekiminle değerlendir." yazar. Adı "rapor" olduğu için resmi tıbbi belge sanılabilir; hekime götürülen kayıt çıktısıdır, hekim raporu değildir. Önerilen ad değişikliği ("Hekim için ölçüm kaydı") kod sahibine bırakıldı, bu belgede yalnız not. (c) Tahlilde yalnız laboratuvarın raporda yazdığı aralık gösterilir (PDF'te "yorumlanmamıştır"); NeoWell kendi eşiğini koymaz. Bel/boy oranı kartında "belin boyun yarısından küçük olması sık anılan bir referanstır" diye genel bir cümle vardır ("tanı ya da yorum değildir" notuyla); bu da aynı soruya tabidir (doğrulanmadı: Play bunu sorun sayar mı).
5. **Google SDK telemetrisi (Cihaz veya diğer kimlikler):** ML Kit, konuşma tanıma ve Play hizmetleri cihaz bilgisi ve kuruluma özel tanımlayıcı gönderebilir. Güvenli taraf: formda "Cihaz veya diğer kimlikler: toplanıyor" işaretlemek (paylaşım: hayır, amaç: uygulama işlevselliği/analiz, kapatılamaz). Hukukçu ve Play'e sorulacak: bu işaretleme gerekli mi, ve politika §5 cümlesi yeterli mi. Sorular `docs/legal-questions.md` içinde.
