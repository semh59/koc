# Kalan işler (25 Aralık 2026)

Tek güncel liste. Eski ayrıntılar: `todo.md` (telefon test adımları), `roadmap.md` (yapılanlar), `plan-acik-isler.md` (son plan).

**Güncel envanter:** **949** besin (`793` doğrulanmış USDA lif, `156` eksik), **879** egzersiz, **23** hazır tarif, **19** 3D animasyonlu hareket (`www/ex3d/mv/`, 38 kare), **31** Android Java dosyası (`assets/android/*.java`), **7** dil (TR + EN/ES/DE/FR/PT/AR RTL), **111+** test dosyası (**2.800+** test).

**Dalga 1A / 1B / 2 (`d7c925b`) ile kapananlar:**
- API 31 WebView uyumu (`netlog.js`, `06-events.js`, `app.css`), klinik/veri P0 (`lablib.js`, `ramadanlib.js`, `gym.js`, `menulib.js`).
- Güvenlik ve yaşam döngüsü (`04-sheets.js` `stopSheetMedia()`, `healthreport.js` nötr şeker etiketi + `sealOut`, `historyui.js` CSV injection + `esc(hgTxt)`, `backuplib.js`, `privacyui.js` `cacheClean`, `apk.yml` `sha256sum -c` + `persist-credentials: false`).
- Android yerel P1 (`PosePlugin.java` HTTPS/boyut/atomik/SHA-256 altyapısı, `SpeechPlugin.java` `EXTRA_PREFER_OFFLINE`, `StepStore.java` `hh_d`/`hh_b` tarih filtresi, `MedWakeReceiver.java` `PARTIAL_WAKE_LOCK`, `BillingPlugin.java` allowlist/`pending_ack`/lifecycle, `patch-android.js` `WAKE_LOCK`/`RecognitionService`/tek `release`/dinamik ML Kit, `nw_widget.xml` 7 dil).
- Mağaza ve i18n (`docs/store-listing.md` 7/7 sınırlar + güncel sayılar, `store/*.png` 8/8 RGB opak 4 sekme UI, `docs/play-data-safety.md`, `README.md`, `i18n-en.js` 0 duplicate, `i18n-global.js` 5 dil eşit, `03-screens.js` `<bdi dir="ltr">`).
- Dalga 3 (bu dal): `PosePlugin.java` resmi `pose_landmarker_lite.task` SHA-256 özeti pinlendi (`59929e1d…574a`), `BillingPlugin.java` `SHA1withRSA` doğrulama altyapısı (opsiyonel `PLAY_LICENSE_KEY` secret), 22 yeni Android Java string anahtarı (7/7 dil eşit), `medui`/`stepsui`/`03-screens`/`04-sheets` Arapça RTL & Türkçe sızıntı temizliği, `bike`/donuk/`quadstretch`/`pushuptri`/`plank-0` egzersiz görsel davranışı & `ex-real873`/`ex-global` temizliği, `ReviewLib` + `ReviewPlugin.request()` olumlu dönüm noktası bağlantısı, `billinglib`/`billingui` etik Plus değer özeti, `privacy-policy.md` teknik `PosePlugin` HTTPS beyanı (yasal yer tutucular dokunulmadı), USDA lif doğrulaması (`usda-subset.json` `f` = yağ, `l` = lif; `0` uydurma!).

**Gerçekten açık kalan insan / yasal / CI / cihaz işleri:**
- `BillingPlugin.java`: Play Console `PLAY_LICENSE_KEY` sırrının CI'da (`scripts/patch-android.js` `buildConfigField`) tanımlanması.
- `docs/privacy-policy.md`: `[DOLDURULACAK]` (9) ve `[TO BE FILLED]` (3) yasal alanları, hukukçu kontrolü ve yayın URL'si.
- Google Play 12 testçi × 14 gün kapalı test, Play App Signing ve beyanlar (Sağlık, tam ekran bildirim, ön plan servisi videosu, IARC, hedef kitle).
- Gerçek cihaz QA (API 31 WebView dahil), CI Gradle derlemesi ve yerel git-ignored `android/` senkronu.

## 1. Semih'ten gereken bilgi
- Gizlilik politikası: veri sorumlusu adı, adres (il/ülke yeterli mi?), yayınlanabilir iletişim e-postası, yayın tarihi ve adresi (`todo.md` "Doldurulacaklar").
- "Yanıtı bildir" düğmesi için aynı e-posta.
- Kararlar: G1 (Mi Band/saat), G4 (karartılmış tahlil PDF'i), G5 (eski klasörler, olası sızmış token'lar), G13 (TürKomp izni).
- Depo kalıcı public olsun mu (şimdilik private; yalnız sürüm çıkarırken kısa süre public).

## 2. Telefonda denenecekler (öncelik sırasıyla)
1. Samsung ilaç alarmı tam ekran (Ayarlar > İlaç hatırlatıcı > "Kilitli ekran testi"; olmazsa Ayarlar > Modüller alarm kaydı AS/AE satırları).
2. Ramazan modu: "Konumumu kullan" izni, kartın "doğrulandı" demesi, bildirimler.
3. Yeni özellikler: hızlı yemek yazma, rahat mod, CSV içe aktarma, tüm veri arşivi, denge egzersizleri, lif çubuğu, hekim hazırlığı (hepsi yalnız jsdom/e2e ile kanıtlı).
4. Health Connect okuma, kamerayla nabız ölçümü.
5. `todo.md` "Telefonda tek tek test edilecekler" (eski özellikler; yalnız barkod telefonda denendi).

## 3. Play yayını
- Beyanlar: Sağlık, tam ekran bildirim, ön plan servisi videosu, IARC, hedef kitle.
- Hesap: kişisel hesapta 12 testçi ve 14 gün kapalı test; Play App Signing.
- Release anahtarı (`D:\PROJECT\koc-release-key\`) iki ayrı yere yedeklenecek.

## 4. Bilinen sınırlar (bilinçli)
- Güvenlik freni: yumuşak ağ geniş; yeme bozukluğu işareti kalıcı. Oruç ve protein metinleri hekim gözünden geçmedi.
- Ramazan hesabı yalnız Ekim 2026 verisiyle ölçüldü; mevsim sapması kartta "Doğrula" ile yakalanır.
- Faz 6: `settings` bölünmedi (veri şeması riski), modül→çekirdek bağımlılıkları daraltılmadı.
- Testler: `test:clock` artık sınırlı iş havuzuyla koşar (eskiden 4 saat dilimi x 91 dosya aynı anda; yük altında app/units/screens sahte kırılırdı); saate bağlı testler sabit saat ya da göreli tarih kullanır. Emülatör smoke (CI) son 40 koşunun 7'sinde "Open and check in the emulator" adımında kırıldı; yerelde adb/emülatör yok, nedeni doğrulanamadı (su/widget adımı şüpheli).
- Hukuki süreç yok (kararı); `legal-questions.md` yalnız veri akışlarını listeler.

## 5. Ar-Ge raporu (`docs/rd/`) durumu
Birleşik liste `rd/oncelik.md`; takım raporları öneri numaralarıyla kodla karşılaştırıldı (11 Ekim 2026).

**Yapıldı:** Dalga 1 ve 2'nin tamamı (sodyum hariç), Dalga 3'ten tam arşiv (JSON), denge/işlevsel güç içeriği ve FHIR R4 dosyası (tansiyon, kilo ve şeker; HAPI R4 doğrulayıcıdan hatasız geçti). Ayrıca öneri listelerinden: aralıklı yürüyüş akışı (adım/dk geri bildirimi yok), geçmiş aylık özetinde kişisel normal bandı (adım, su, kalori; Trend'de yok), kuvvet x kilo satırı (Bağlantılar), tahlil detayında önceki 30 günün ev ölçümü, döngü kartında dönemden önceki 5 günün ruh hali/uyku özeti, "bu hareket rahatsız etti" işareti ve benzer hareketler, "Kendi deneyin" (14 gece, tek sabit soru).

**Bilerek yapılmadı:**
- Sodyum/tuz çubuğu: tariflerde tuz bileşeni yok (`recipes.txt`, `meals.txt`); hesap yalnız malzemenin kendi sodyumunu sayar, eklenen tuzu saymaz. Kaynaksız bir tuz varsayımı eklemek uydurma olur.
- Health Connect'ten tansiyon/şeker okuma: yerel Java kodu yalnız CI'da derlenir, telefonda denenemez; Play beyanını değiştirir. `rd/analiz-dalga-3.md` kararı: Play ilk onayından sonra.
- (FHIR şeker kodu sonradan HL7 terminoloji sunucusundan doğrulandı: 41653-7; dosyaya eklendi.)
- Kendiliğinden SMS gönderme: `SEND_SMS` Play politikasında kısıtlı (yalnız varsayılan SMS uygulaması ya da onaylı istisna). Bunun yerine mesaj uygulaması numara ve metinle açılır, gönder tuşu kullanıcıda (yapıldı).
- Aralıklı yürüyüşte adım/dk (yapıldı, 28 Kasım 2026): `GuideLib.cadence` saf eşiği (en az 18 sn faz), `guideui` faz sınırında telefon sayacı farkından adım/dk hesaplar; yalnız hızlı/yavaş yürüyüş akışlarında, nötr "tahmini, iyi/kötü değerlendirmesi değil" notuyla gösterir. Testler: `scripts/guide-cadence.test.js` 5 PASS, `e2e/guide-cadence.spec.js` 2 PASS. Gerçek cihazda yürüyüşle doğrulanacak.

## 6. Adım doğruluğu çalışması (28 Kasım 2026)
Araştırma: `reports/Adım sayısı doğruluğu araştırması.md`, notlar `research_notes/Adım sayısı doğruluğu araştırması/`.
- **Faz 0 yapıldı ve test edildi:** kaynaksız "%5-10 sapma" cümlesi kaldırıldı; yerine yavaş yürüyüş/taşıma koşullu açıklama, "Son veri" satırı, tahmini mesafe/enerji etiketi, 7.000 adım için nötr gözlemsel bağlam ve sensör/Health Connect okuma hataları için uyarı vermeyen nötr durum mesajı eklendi. `scripts/steps-honesty.test.js` önce kırmızı (6 başarısız), sonra yeşil (10 PASS); tam E2E 244/244.
- **Faz 0b yapıldı ve test edildi (28 Kasım 2026):** gündüz sayım durması da yakalandı. Saat 14:00'ten sonra telefon sayacı 4 saatten fazla artmadıysa (saat veya elle adım kanıt sayılmaz, dünkü değer taşınmaz) Bugün'de nötr "Adım sayımı durmuş olabilir" satırı çıkıyor; Ayarla / Bugün gizle düğmeleri var. Adım raporunda "Son veri"nin yanında "Son artış" saati gösteriliyor. Test: `scripts/steps-stalled.test.js` (10 PASS). Telefonda OEM pil kısıtlamasıyla doğrulanacak. Ayrıca 320 px adım grafiği e2e boşluğu kapatıldı: `e2e/steps-320.spec.js` (4 PASS; bar sayıları, etiket sınırları, yatay taşma, dokunma balonu). Kaynak önceliği de eklendi (Ayarlar > Profil > Adım kaynağı, varsayılan "Büyük olan"; saat önceliği seçenek, geçmiş ph/hc'den yeniden hesaplanır): `scripts/step-source.test.js` (18 PASS). Telefonda gerçek saatle doğrulanacak. Ayrıca adım uzunluğu ölçümü ve kaynak/son durum paneli eklendi (`scripts/step-calibration.test.js` 13 PASS, `e2e/step-calibration.spec.js` 2 PASS); yerel sayaç eşiği 60.000'den 100.000'e çıkarıldı (ultra-distance günler yanlış sıfırlanmasın), CI kaynak denetimi güncellendi. Saatlik adım kovaları eklendi: StepMath saf mantığı (24 kova, sınır ve bozuk veri), StepStore kalıcı `hh_*` kayıtları, StepCounterPlugin JS `hours`/`historyHours` alanları, JS'de 8 günlük şifreli depolama ve adım raporunda 24 çubuk + tablo + okuma aralığı uyarısı. Testler: `scripts/hourly-steps.test.js` 7 PASS, `e2e/hourly-steps.spec.js` 2 PASS, `scripts/android.test.js` kaynak denetimleri. Java derlemesi yalnız CI'da (yerel JDK yok); gerçek cihazda saatlik dağılım doğrulanacak. Saatlik görünümde gün seçici eklendi: saklanan 8 günün her biri seçilebilir, panel yeniden çizimde açık kalır (`scripts/hourly-steps.test.js` 11 PASS, `e2e/hourly-steps.spec.js` 2 PASS).
- **Faz 1 (bekliyor):** Health Connect `aggregate(COUNT_TOTAL)` birincil kaynak, Haziran 2026 SPN atfı ve kaynak/cihaz kimliği — gerçek cihaz doğrulaması olmadan tamamlanmış sayılmaz. `sum`'a geçilmeyecek.
- **Faz 2-4 (bekliyor):** ekran/widget yeniden düzeni, OEM tanılama, cihaz matrisi ve Bland–Altman ölçümü.

## 7. Ürün yönü (27 Kasım 2026)
- **Büyük gösterge:** kullanıcı Ayarlar > Görünüm ve erişilebilirlik'ten Bugün ekranındaki büyük halkayı ve ana ekran widget'ındaki öne çıkan sayıyı kalori ya da adım olarak seçer (varsayılan kalori; adım sayarı kapalıysa kalori kalır). Yapıldı.
- **Adım teknolojileri:** sonraki fazda ekip kurulup sensör doğruluğu, Health Connect verileri, aralıklı yürüyüş/dk geri bildirimi ve OEM cihaz matrisi üzerinde çalışılacak. Bu faz şimdilik kod kapsamı dışındadır; önce gerçek cihaz testi ve ölçüm gerekir.

- **Beslenme lif doğrulaması (25 Aralık 2026):** `tools/nutrition/usda-subset.json` içinde `f` alanı **yağ**dır; diyet lifi (USDA 1079, g/100g) `l` alanındadır. `334/338` USDA anahtarında `l` mevcut olup `generate.js` ile `foods.js`'e eksiksiz işlenmiştir (`793/949`). Eksik **156** kayıttan `3` doğrudan USDA (`Semizotu`, `Brownie`, `trail mix`) ve `13` bileşende (`Waffle`, `12` CIQUAL/CoFID kaydı) kaynakta `l` değeri yoktur; tahmin/uydurma yapılmadı.
- **İngilizce ve 7 dil yerelleştirme:** `i18n-en.js` (0 tekrar) ve `i18n-global.js` (5 dil eşit) senkronlandı; kalan `EXCUE`/bazı modül metinleri ve Arapça RTL ek sarmaları ayrı iş kalemidir.
