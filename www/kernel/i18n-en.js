"use strict";
/* English catalog. The key is the Turkish source text exactly as T() receives it ("{0}" marks the first value); the value is the English text.
   "one|many" picks the form by the first numeric value. Add a key only when its screen is converted too; a missing key stays Turkish and is listed by T.missing(). */
T.add("en",{
  /* Shell (index.html) */
  "Bugün":"Today","Salon":"Gym","Trend":"Trend","Daha fazla":"More","Ana menü":"Main menu","Geri":"Back",
  "Vazgeç":"Cancel","Tamam":"OK","Geri al":"Undo","Rehberli antrenman":"Guided workout",

  /* Screen titles */
  "Ayarlar":"Settings","Egzersiz kütüphanesi":"Exercise library","Adım raporu":"Step report","Tahlil takibi":"Lab results",
  "Tansiyon":"Blood pressure","Şeker":"Blood sugar","İlaçlar":"Medications","Döngü":"Cycle","Geçmiş":"History","Gün":"Day",
  "Profil ve hedefler":"Profile and goals","Hatırlatmalar":"Reminders","Modüller":"Modules","Veri ve yedek":"Data and backup","Hakkında":"About",
  "{0}<b class=\"num\">{1}</b> gün":"{0}<b class=\"num\">{1}</b>-day streak","{0} günlük seri":"{0}-day streak",

  /* More tab */
  "Sağlık takibi":"Health tracking","Beslenme ve hareket":"Food and movement","Veri":"Data","Uygulama":"App",
  "Geçmiş ve takvim":"History and calendar","Her günün kaydı, aylık özet, arama":"Every day's log, monthly summary, search",
  "İlaç saatleri ve bugünkü dozlar":"Dose times and today's doses","Ev ölçümleri ve ortalama":"Home readings and average",
  "Ölçümler ve ortalama":"Readings and average","Sonuçlar ve değişim":"Results and change","Dönem günleri ve tahmin":"Period days and prediction",
  "Uyku ve ruh hali":"Sleep and mood","Bugünkü uykun ve nasıl hissettiğin":"Today's sleep and how you feel",
  "Günlük adım ve yürüyüş":"Daily steps and walks","Nabız":"Pulse","Kamerayla ölç, saatten günlük nabız":"Measure with the camera, daily pulse from a watch",
  "Egzersizler, kaslar, ekipman":"Exercises, muscles, equipment","Kardiyo":"Cardio","Koşu, yürüyüş, bisiklet ve yüzme ekle":"Add a run, walk, ride or swim",
  "Vücut ölçüleri":"Body measurements","Bel, kalça, göğüs, kol ve uyluk":"Waist, hips, chest, arm and thigh",
  "İlerleme fotoğrafı":"Progress photo","Yalnız bu telefonda saklanır":"Stored on this phone only",
  "Uygulama kilidi":"App lock","Açılışta telefonun ekran kilidini iste":"Ask for the phone's screen lock on open",
  "Yedek, tabloya aktarma, silme":"Backup, spreadsheet export, deleting","Gizlilik ve veri":"Privacy and data",
  "Veriler nerede durur, silme":"Where the data lives, deleting","Profil, hatırlatmalar, görünüm":"Profile, reminders, appearance",
  "Takipleri aç ya da kapat":"Turn trackers on or off","Sürüm, kaynaklar ve tıbbi uyarı":"Version, sources and the medical notice",

  /* Settings */
  "İlaç":"Medication","Oruç":"Fasting","Adım":"Steps",
  "{0} yaş":"{0} years","hedef {0} {1}":"goal {0} {1}","Boy, yaş ve hedefler":"Height, age and goals",
  "{0} açık":"{0} on","Hepsi kapalı":"All off","{0} hatırlatma açık":"{0} reminder on|{0} reminders on",
  "Son yedek {0}":"Last backup {0}","Henüz yedek dosyası yok":"No backup file yet","Sürüm {0}":"Version {0}",
  "Kişisel":"Personal",
  "Görünüm ve erişilebilirlik":"Appearance and accessibility","Tema":"Theme","Sistem":"System","Açık":"Light","Koyu":"Dark",
  "Büyük gösterge":"Big metric","Kalori":"Calories",
  "Bugün ekranındaki büyük halkayı ve ana ekran widget'ındaki öne çıkan sayıyı seçer. Adım sayarı kapalıysa kalori gösterilir.":"Chooses the big ring on the Today screen and the number shown first in the home screen widget. Calories are shown when step counting is off.",
  "Büyük yazı ve düğmeler":"Large text and buttons",
  "Yazıları ve düğmeleri büyütür. Telefonun yazı boyutu ayarı da ayrıca çalışır.":"Makes text and buttons larger. The phone's own font size setting still applies too.",
  "Seriyi gizle":"Hide streak","Bugün'deki gün sayısını ve adım serisini kaldırır":"Removes the day count and step streak from Today",
  "Sayıları gizle":"Hide numbers",
  "Bugün, Trend, Geçmiş ve Gün'de kilo, kalori, besin, adım, tansiyon ve şeker rakamları görünmez; Trend'de dokunarak gösterirsin":"Hides weight, calorie, food, step, blood pressure and blood sugar numbers on Today, Trend, History and Day; touch to show them on Trend",
  "Dil":"Language","İngilizce çeviri sürüyor; bazı ekranlar hâlâ Türkçe.":"English is still being translated; some screens are still Turkish.",
  "Telefon":"Phone","İzinler":"Permissions","{0} eksik: {1}":"{0} missing: {1}",
  "Bildirim, alarm, adım ve pil ayarları":"Notification, alarm, step and battery settings","Veri ve uygulama":"Data and app",
  "Depolama dolmak üzere":"Storage is almost full","Son değişiklik kaydedilemedi":"The last change could not be saved",

  /* About */
  "NeoWell logosu":"NeoWell logo","Sağlığın yeni kaynağı":"Your new source of wellbeing","Sürüm":"Version",
  "Tarayıcı":"Browser","Derleme":"Build",
  "NeoWell tıbbi cihaz değildir, tanı koymaz ve tedavi önermez; hekim yerine geçmez. Sağlık kararların için hekimine danış.":"NeoWell is not a medical device. It does not diagnose or recommend treatment and does not replace a doctor. Talk to your doctor about your health decisions.",
  "Veriler nerede durur, hangi servisler internete çıkar":"Where your data lives and which services use the internet",
  "Besin verisi kaynakları ve lisanslar":"Food data sources and licences",
  "Genel besinlerin değerleri ABD Tarım Bakanlığı FoodData Central (SR Legacy) verisidir, CC0 kamu malı: fdc.nal.usda.gov. Türk ev yemekleri bu değerlerden tarifle hesaplanmış tahminlerdir. Sucuk, pastırma, hellim ve karşılaştırma değerlerinde Fransa ANSES Ciqual 2025 tablosu (Etalab Açık Lisans 2.0, ciqual.anses.fr) ile İngiltere McCance and Widdowson CoFID 2021 verisi (Public Health England, Open Government Licence v3.0, gov.uk) kullanıldı; her vekil kayıt kendi notunda belirtilir. Barkoddan gelen ürünler Open Food Facts verisini içerir, Open Database License (ODbL) ile sunulur: world.openfoodfacts.org. Tablo ve paket etiketi değerleri yaklaşık olup ±%20 sapabilir.":"Values for generic foods come from the US Department of Agriculture FoodData Central (SR Legacy), public domain CC0: fdc.nal.usda.gov. Turkish home dishes are estimates calculated from those values by recipe. For sucuk, pastırma, hellim and comparison values, the French ANSES Ciqual 2025 table (Etalab Open Licence 2.0, ciqual.anses.fr) and the UK McCance and Widdowson CoFID 2021 data (Public Health England, Open Government Licence v3.0, gov.uk) were used; each stand-in record says so in its own note. Products from a barcode contain Open Food Facts data, offered under the Open Database License (ODbL): world.openfoodfacts.org. Table and package label values are approximate and may differ by ±20%."
});
