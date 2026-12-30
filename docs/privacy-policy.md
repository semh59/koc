# NeoWell Gizlilik Politikası ve KVKK Aydınlatma Metni

> **Bu metin hukuki danışmanlık değildir.** Uygulamanın gerçek davranışından (kod ve izin listesi) çıkarılmış bir taslaktır. Yayınlamadan önce bir hukukçuya gösterilmesi önerilir (açık karar: G7, `docs/roadmap.md`). Köşeli parantezli `[DOLDURULACAK: ...]` alanları yayın öncesi **mutlaka** doldurulmalıdır; hiçbiri uydurulmamıştır. Her alanın kimden hangi bilgiyle doldurulacağı: `docs/todo.md` > "Doldurulacaklar".

Son güncelleme: [DOLDURULACAK: yayın tarihi] · Uygulama sürümü: [DOLDURULACAK]

## 1. Veri sorumlusu (6698 sayılı KVKK md. 10)
- Ad / unvan: [DOLDURULACAK: AD]
- Adres: [DOLDURULACAK: ADRES]
- İletişim (e-posta): [DOLDURULACAK: İLETİŞİM E-POSTASI]
- KEP / VERBİS bilgisi (varsa): [DOLDURULACAK]

NeoWell'in kendi sunucusu, kullanıcı hesabı ya da reklam/analitik altyapısı yoktur. Verilerin büyük bölümü yalnızca kullanıcının telefonunda işlenir ve geliştiriciye ulaşmaz (bkz. bölüm 5 ve 6).

## 2. İşlenen veri kategorileri
Hepsini kullanıcı kendisi girer ya da telefon sensörlerinden, kullanıcının verdiği izinle alınır:

| Kategori | İçerik |
|---|---|
| Profil | boy, yaş, cinsiyet (isteğe bağlı), hareket düzeyi, hedefler |
| Yakın kişi numarası | isteğe bağlı; "Yakınıma haber ver" için girilen telefon numarası yalnız telefonda durur, hiçbir yere gönderilmez; uygulama mesaj göndermez, mesaj uygulamasını numara ve metinle açar, göndermek kullanıcıya kalır |
| Sağlık verisi (özel nitelikli) | kilo, vücut ölçüleri (bel, kalça vb.), yemek ve su kayıtları, spor ve antrenman setleri, adım ve hareket, tahlil sonuçları, tansiyon ve şeker ölçümleri, nabız (kamerayla ölçtüğün ya da saatinden gelen), ilaç adı-doz-saat-alım kaydı ve stok, uyku, ruh hali, oruç, isteğe bağlı döngü (dönem günleri, akış, belirti, kısa not) kaydı, kullanıcının yazdığı sağlık notu |
| Kullanıcı içeriği | kendi tarifleri, besinleri, favorileri, öğün ve antrenman şablonları |
| Notlar | kullanıcının yazdığı notlar |
| Sesli arama | "Sesli yemek ara" ile söylenen konuşma; Android'in konuşma tanıma hizmetiyle işlenir, ham ses Google'ın bulutuna gönderilebilir (bkz. bölüm 5) |
| Cihaz | bildirim izni durumu; yalnız elle başlattığın yürüyüşte ya da Ramazan modunda "Konumumu kullan"a dokunduğunda, uygulama açıkken kısa konum ölçümü (Ramazan modunda konum yaklaşık 1 km'ye yuvarlanıp yalnız telefonda saklanır ve gönderilmez, "Konumu sil" ile silinir; iyi sinyalde yaklaşık 1 dakika, en çok 10 dakika; sürerken bildirim görünür; yalnız öğrenilen adım uzunluğu saklanır, konum noktası ve rota saklanmaz; arka planda konum istenmez); mikrofon (yalnız sen düğmeye basıp sesli aramayı başlattığında); kamera ve flaş (etiket ve tahlil fotoğrafı ile parmakla nabız ölçümü telefonda işlenir; görüntü saklanmaz ve gönderilmez, nabız ölçümünde yalnız atım sayısı kaydedilir); Health Connect (isteğe bağlı: saatinin adım, uyku ve nabız verisi Samsung Health gibi uygulamalar üzerinden okunur; NeoWell Health Connect'e hiçbir şey yazmaz); ilaç alarmı saatinde ekranı birkaç saniye uyandıran ekran uyandırma (WAKE_LOCK) izni, hiçbir veri toplamaz ve göndermez |

## 3. İşleme amaçları
Kişisel sağlık günlüğü, hedef ve kalori hesabı, hatırlatma bildirimleri, grafik ve raporlar (PDF/CSV), sesli yemek araması. Veri reklam, profilleme ya da satış için kullanılmaz.

## 4. Hukuki sebep
- Uygulamanın temel işlevleri (kayıt, grafik, hatırlatma): veri yalnızca kullanıcının cihazında, kullanıcının kendi eylemiyle işlenir.
- Sesli yemek araması ve barkod okutma: kullanıcının düğmeyle başlattığı tek seferlik işlem; konuşma ve barkod numarası yalnız bu amaçla ilgili hizmete iletilir.

## 5. Alıcılar ve yurt dışına aktarım
Kullanıcının telefonundan internete çıkan veri akışları:

| Hizmet | Ne gider | Ne zaman |
|---|---|---|
| Open Food Facts (açık veri tabanı) | Yalnızca barkod numarası (ve her internet isteğinde olduğu gibi IP adresi) | Kullanıcı barkod okutursa |
| Ezan vakitleri (ezanvakti.emushaf.net, Diyanet vakit tablosunun internetteki bir kopyası) | En yakın il merkezinin ilçe numarası (yaklaşık bölgeyi gösterir) ve her internet isteğinde olduğu gibi IP adresi; konumun gönderilmez. Tablo yalnız telefondaki hesapla karşılaştırmak için alınır ve telefonda saklanır | Yalnız kullanıcı Ramazan modunda konumunu belirleyip ya da "Doğrula"ya dokunursa |
| Android SpeechRecognizer (Google konuşma tanıma) | Sesli yemek aramasında söylediğin ham ses; Google'ın koşullarına göre bulutunda işlenebilir ve tanıma için kullanılabilir | Yalnız sen "Sesli ara" düğmesine basıp konuştuğunda |
| Google barkod tarayıcı ve ML Kit yazı tanıma (Google Play hizmetleri) | NeoWell görüntüyü almaz; barkod ve etiket görüntüsü telefonda işlenir. Google kendi koşullarına göre kullanım ve tanılama bilgisi toplayabilir: ML Kit'in yayımladığı açıklamaya göre cihaz bilgisi (üretici, model, sürüm) ve kuruluma özel, kullanıcıyı ya da cihazı tek başına tanımlamayı amaçlamayan bir tanımlayıcı ([kaynak](https://developers.google.com/ml-kit/android-data-disclosure)). NeoWell'in bu veriye erişimi ve denetimi yoktur. | Barkod okutulurken ya da etiket fotoğrafındaki yazı okunurken; benzer tanılama Google Play hizmetlerinin diğer bileşenlerinde (etkinlik tanıma) de olabilir (doğrulanmadı) |
| MediaPipe poz modeli (`PosePlugin`, `storage.googleapis.com`) | Kullanıcı form/duruş kontrolünü kendi seçip başlattığında yalnızca isteğe bağlı `pose_landmarker_lite.task` (~5,5 MB) model dosyası HTTPS üzerinden bir kez cihazın özel depolamasına indirilir (her internet isteğinde olduğu gibi IP adresi sunucuya görünür). Kamera kareleri yalnız cihaz RAM'inde işlenir, hemen serbest bırakılır; hiçbir görüntü, video ya da eklem verisi cihazdan dışarı gönderilmez veya saklanmaz. Bu indirme Java katmanında yapıldığı için uygulama içi JS ağ defterinde (`NetLog`) görünmez; resmi SHA-256 doğrulama özeti (`59929e1d…574a`) uygulama kodunda (`PosePlugin.java`) sabitlenmiştir ve indirmede doğrulanır. | Yalnız kullanıcı isteğe bağlı kamera form kontrolünü başlatıp modeli indirmeyi kabul ettiğinde |
| Google Drive ya da başka paylaşım hedefi | Kullanıcının kendi seçtiği dosya (yedek parolayla şifrelenir; PDF/CSV/JSON arşiv şifresizdir; döngü kaydı bu dosyalara girmez) | Yalnızca kullanıcı "paylaş" derse |

Çekirdek özellikler (kayıt, hesaplama, grafik, hatırlatmalar) internetsiz çalışır. Uygulamanın kendi gönderdiği her internet isteği (zaman, tür, adres, gövde boyutu; içerik değil) son 30 gün için Gizlilik ve veri ekranında listelenir ve silinebilir. Defter yalnız bu telefonda kalır, yedeğe girmez. Google hizmetlerinin (barkod okuyucu, yazı tanıma, konuşma tanıma) trafiği bu listede görünmez.

**İnternete gönderilmeyenler:** Kilo, yemek, su, spor ve antrenman kayıtların, sağlık notun, ilaçların, uyku ve ruh halin, tahlil, tansiyon, şeker, nabız, saatten (Health Connect) gelen veriler, fotoğraf, konum ve yedek gönderilmez.

**İlerleme fotoğrafları:** Eklediğin ilerleme fotoğrafları yalnız telefondaki uygulamanın özel alanında durur; herhangi bir sunucuya gönderilmez, paylaşma seçeneği yoktur, **yedeğe girmez** (telefon değiştirirsen fotoğraflar yeni telefona taşınmaz) ve "İlerleme fotoğrafları" kategorisiyle ya da "Tüm verileri sil" ile silinir.

**Döngü kaydı (isteğe bağlı, varsayılan kapalı):** Yalnız cihazda durur. Bildirim metnine, widget'a ve CSV dışa aktarımına girmez; yalnız parolayla şifrelenen yedeğe dahildir ve Gizlilik ve veri ekranından silinebilir.

## 6. Saklama süresi
Veriler telefonda, kullanıcı silene ya da uygulamayı kaldırana kadar durur. Ayarlar > Gizlilik ve veri'den kategori bazında (yemek ve su, kilo, spor, adım, ilaç, sağlık ölçümleri, tahlil, uyku/ruh hali/oruç, notlar, vücut ölçüleri, ilerleme fotoğrafları, tarifler, döngü kayıtları), Ayarlar > Veri ve yedek > Tüm verileri sil ile tamamen silinebilir. Profil (boy, yaş, cinsiyet, hedefler), sağlık notu, kendi besinler, favoriler ve şablonlar kategori listesinde yoktur; bunlar yalnız Tüm verileri sil ile gider (güvenlik kopyası da gider). Yedek ve dışa aktarılan dosyalar kullanıcının seçtiği yerde durur ve oradan silinmesi kullanıcıya aittir. Veriler Android otomatik yedeğine ve cihazlar arası aktarıma bilerek dahil edilmez.

## 7. İlgili kişinin hakları (KVKK md. 11)
Kişisel verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, amacına uygun kullanılıp kullanılmadığını öğrenme, yurt içinde/dışında aktarıldığı kişileri bilme, düzeltme, silme/yok etme, bunların aktarıldığı kişilere bildirilmesini isteme, otomatik analiz sonucuna itiraz etme ve zarar halinde giderim talep etme haklarına sahipsiniz.

Pratikte: veriler cihazınızdadır; **tablo (CSV) dışa aktarma ile kopyasını alabilir**, **kategori bazlı silme ya da Tüm verileri sil ile verinizi silebilir**. Bunun dışındaki talepler için: [DOLDURULACAK: BAŞVURU YOLU, ör. e-posta, yanıt süresi].

## 8. Çocuklar
NeoWell 18 yaş ve üzeri içindir; hedef kitle yetişkinlerdir, uygulama çocuklara yönelik değildir ve Play Aile programında yer almaz. İlk kurulumda 18 yaşından küçük bir yaş girilirse kurulum ilerlemez, girilen bilgiler kaydedilmez ve kullanıcı bir yetişkinle ve hekimiyle ya da diyetisyeniyle konuşmaya yönlendirilir. Önceki sürümden kalan ya da sonradan girilen 18 yaş altı profilde kalori açığı ve oruç önerisi kapalı tutulur ve uygulama açılışta bunu bildirir. Yaş yalnız kullanıcının beyanıdır, doğrulanmaz.

## 9. Güvenlik
Veriler yalnız uygulamanın özel depolamasındadır; Android Keystore yalnız hatırlanan yedek parolasını korumak için kullanılır; tüm yedekler (Drive'a gönderilen, paylaş/kopyala/indir ve otomatik yedek) her zaman parolayla şifrelenir; parola zorunludur, en az 10 karakterdir ve çok kolay parolalar kabul edilmez. Parola unutulursa yedek açılamaz, kurtarma yolu yoktur. Eski sürümlerden kalmış şifresiz yedekler yalnız geri yüklenebilir. Cihazınızı ekran kilidiyle korumanız önerilir.

## 10. Tıbbi uyarı
NeoWell tıbbi cihaz değildir, tanı koymaz ve tedavi önermez; hekim yerine geçmez. Sağlık kararları için hekiminize danışın.

## 11. Değişiklikler
Metin değişirse uygulama içinde duyurulur. Güncel metin: [DOLDURULACAK: yayın URL'si]

---

# NeoWell Privacy Policy (short English version)

> Not legal advice. Fields marked `[TO BE FILLED]` must be completed before publication.

**Controller:** [TO BE FILLED: NAME / ADDRESS / CONTACT E-MAIL]. NeoWell has no servers, accounts, ads or analytics.

**Where data lives:** all entries (profile, weight, food, water, workouts, steps, lab results, blood pressure and glucose, medication log, sleep, mood, fasting, notes) stay only on your phone. Location is used only during a walk you start yourself, for a short GPS measurement that begins while the app is open (a notification is shown while it runs, at most 10 minutes); only the learned step length is kept, no location points or routes. Background location is not requested. Backups, PDF and CSV files go only where you choose to share them. They are excluded from Android auto-backup. The medication alarm briefly wakes the screen (wake lock, a few seconds); it collects and sends no data.

**What goes online:** core tracking works offline. Data leaves the phone only when you start the relevant action: (1) Open Food Facts: only the barcode number you scan. (2) Ramadan prayer times: only a static district id is sent to ezanvakti.emushaf.net, never your location. (3) Voice food search: when you tap the microphone, Android SpeechRecognizer processes your speech; the raw audio may be sent to Google's cloud under Google's terms. (4) Google's barcode scanner and ML Kit text recognition (Play services): NeoWell never receives the image; Google may collect usage and diagnostics under its own terms. (5) Optional pose/form check (`PosePlugin`): only when you opt in, the `pose_landmarker_lite.task` model (~5.5 MB) is downloaded once over HTTPS from `storage.googleapis.com` into app-private storage (the server sees your IP address like any HTTPS request); camera frames are analyzed solely in device RAM and recycled immediately — no frames, videos, or landmarks are stored or sent off the device. (6) Google Drive only if you share a backup there. Health Connect is read-only and stays on the device. No advertising, analytics or account SDK is included.

**Your rights (KVKK art. 11):** export your data as CSV, delete it by category in the app or everything at once with Settings > Data and backup > Delete all data (profile, health note, own foods and templates go only this way); other requests: [TO BE FILLED: CONTACT].

**Children:** NeoWell is for adults (18+) and is not directed at children. Setup does not continue when an age under 18 is entered and nothing is saved. For an existing profile under 18, calorie deficits and fasting suggestions stay off. Age is self-declared and not verified.

**Progress photos and units:** progress photos you add stay in the app's private storage on your phone only (never sent to any server, no share option, excluded from backups, deleted with the "Progress photos" category or "Delete all data"); on Android the screen blocks screenshots while the photo section is open. The kg/lb and mg/dL / mmol/L settings only change display and entry; records are stored in kg and mg/dL.

**Watch data and pulse:** optionally NeoWell reads steps, sleep and heart rate from Health Connect (for example from a smartwatch via Samsung Health); it only reads and never writes. The camera pulse measurement uses the camera and flash on your finger; the image is not stored or sent, only the beats-per-minute number is saved on the phone. Pulse is not sent to any server. The pulse measurement is not a medical measurement.

**Medical:** NeoWell is not a medical device, does not diagnose or recommend treatment.
