# Google Play mağaza metni

Kaynak: kod (`www/`, `assets/android/`), `docs/privacy-policy.md`, `docs/play-permission-declarations.md`. Sayılar Aralık 2026 koduna göre: 861 besin kaydı (`www/modules/nutrition/foods.js`; metinde güvenli alt sınır "850+" yazılı, kayıt eklendikçe metin bozulmaz), 368 egzersiz (`www/modules/gym/exlib.js` + denge/yürüyüş), 7 hazır program, 20 hazır tarif. Sayı değişirse bu dosya ve README güncellenir.

Play 2026 Metadata Kuralı: Başlık (≤30 karakter) ve kısa açıklamada (≤80 karakter) "Free", "No Ads", "Ad-Free", "Ücretsiz", "Reklamsız", "Best", "#1", emoji ve ALL CAPS kullanılmaz. Gizlilik politikası URL'si halka açık web sayfası (PDF değil) olur.

Yazım kuralı: tedavi, tanı ya da hekim yerine geçme iddiası yok. "Tedavi", "tanı", "hekim yerine" gibi sözcükler yalnız olumsuz ya da sınırlayıcı kullanımda ("tanı koymaz", "tedavi önermez", "hekim yerine geçmez") serbest; "teşhis", "iyileştirir", "garanti", "kilo verdirir" hiç geçmez (aynı kural: `docs/play-data-safety.md`), "çevrimdışı" yalnız çekirdek özellikler için; barkod araması, sesli yemek araması ve Ramazan modundaki ezan vakti doğrulaması internet ister.

## Türkçe

**Uygulama adı (30/30):** NeoWell: Kalori, Spor & Sağlık

**Kısa açıklama (77/80):**
Çevrimdışı kalori, su, spor, ilaç ve sağlık günlüğü. Hesap gerekmez, telefonda.

> "Verilerin telefonunda kalır" gibi mutlak bir cümle kullanılmadı: barkod araması, sesli yemek araması ve Ramazan modundaki doğrulama veri gönderir; çekirdek özellikler internetsiz çalışır.

**Uzun açıklama:**

NeoWell, yemek, su, kilo, spor ve sağlık kayıtlarını tek yerde tutan kişisel bir günlüktür. Hesap açmak gerekmez, reklam yoktur. Kayıtların telefonunda durur; çekirdek özellikler internet olmadan çalışır.

BESİN VE KALORİ
- 850'den fazla yerel ve küresel yemek ile besin: kalori, protein, karbonhidrat ve yağ, porsiyonla birlikte
- Kahvaltı, tabak, ara öğün ve restoran menüsü gibi hazır öğünler
- Kendi besinini, tarifini, favorini ve öğün şablonunu ekle
- Barkod okut: ürün Open Food Facts veritabanında aranır (internet ister; yalnız barkod numarası gider)
- Ramazan modu (isteğe bağlı, kapalı başlar): imsak ve iftar saatlerini bulunduğun yerden telefonda hesaplar (internet istemez) ve dokununca Diyanet tablosuyla karşılaştırıp doğrulandığını söyler (yalnız en yakın il merkezinin ilçe numarası gider; konumun telefonda kalır); oruç tutmayı önermez
- Paket etiketinin fotoğrafından değer okuma (yazı tanıma telefonda yapılır, fotoğraf saklanmaz)
- Sesli yemek araması: mikrofon düğmesiyle besin adını söyle (konuşma Android konuşma tanıma ile işlenir; ham ses Google'ın bulutuna gidebilir, mikrofon izni ve internet ister)
- Günlük kalori ve protein aralığı; değerler yaklaşıktır

SU, KİLO VE VÜCUT
- Tek dokunuşla su ekle, ana ekran widget'ı
- Tartı kaydı, kilo trendi ve vücut ölçüleri (bel, kalça vb.)
- Haftalık özet, grafikler, PDF ve CSV dışa aktarma
- Oruç sayacı, uyku ve ruh hali kaydı, alışkanlık takibi

SPOR
- 360+ hareketlik egzersiz kütüphanesi: kas bölgesi, ekipman, seviye
- Salon takibi: set, tekrar, ağırlık, rekorlar ve bir sonraki antrenman için ağırlık önerisi
- 7 hazır program; kendi şablonlarını kaydet
- Sesli rehberli antrenman modu
- Adım sayar ve yürüyüş/koşu algılama (telefonun sensörüyle); isteğe bağlı kısa GPS ölçümü yalnız senin başlattığın yürüyüşte, rota saklanmaz

SAĞLIK KAYITLARI
- Tahlil sonuçlarını kaydet ve değişimi izle (kâğıttan fotoğrafla okuma telefonda yapılır)
- Ev tansiyonu ve kan şekeri ölçümlerini kaydet, ortalamalarını gör
- İlaç saatleri, alım kaydı ve stok takibi; ilaç alarmı dozda telefon kilitliyken ekranı birkaç saniye yakar
- Hatırlatmalar: su, tartı, ilaç, oruç ve yedek
Bu bölümler kayıt ve görüntüleme içindir. NeoWell bu değerleri yorumlamaz, hedef ya da eşik karşılaştırması yapmaz; raporlarını hekimine götürebilirsin.

GİZLİLİK
- Hesap, kendi sunucumuz, reklam ve analitik yok.
- Yedek dosyası senin seçtiğin yere gider, parolayla şifrelenir.
- Ayarlar > Gizlilik ve veri'den kategori bazında silebilirsin.

ÖNEMLİ: NeoWell tıbbi cihaz değildir, tanı koymaz ve tedavi önermez; hekim yerine geçmez. Değerler yaklaşıktır. Sağlık kararların için hekimine danış. Hamilelik, yeme bozukluğu ya da hastalık varsa diyet ve spor değişikliğinden önce hekimine danış.

## English

**App name (30/30):** NeoWell: Calorie, Gym & Health

**Short description (78/80):**
Offline calorie, gym, water & health log — no account needed, stays on device.

**Full description:**

NeoWell is a personal log for food, water, weight, workouts and health records. No account is needed and there are no ads. Your entries stay on your phone, and the core features work without internet.

FOOD AND CALORIES
- 850+ global & local foods with calories, protein, carbs and fat, per serving
- Ready meals: breakfasts, plates, snacks and restaurant menus
- Add your own foods, recipes, favourites and meal templates
- Scan a barcode: the product is looked up in Open Food Facts (needs internet; only the barcode number is sent)
- Read values from a nutrition label photo (text recognition runs on the phone; the photo is not stored)
- Voice food search: say the food name with the microphone button (speech is processed by Android speech recognition; raw audio may go to Google's cloud; microphone permission and internet needed)
- Daily calorie and protein range; values are approximate

WATER, WEIGHT AND BODY
- One-tap water logging and a home screen widget
- Weight log, weight trend and body measurements
- Weekly summary, charts, PDF and CSV export
- Fasting timer, sleep and mood log, habit tracking

WORKOUTS
- 360+ exercise library: muscle group, equipment, level
- Gym log: sets, reps, weight, records and a suggested weight for your next workout
- 7 ready-made programs; save your own templates
- Voice-guided workout mode
- Step counter and walk/run detection using the phone's sensor; an optional short GPS measurement only on a walk you start yourself, routes are not stored

HEALTH RECORDS
- Log lab results and track changes (reading from a paper photo happens on the phone)
- Log home blood pressure and blood glucose and see averages
- Medication times, intake log and stock; the medication alarm briefly lights up the screen when the phone is locked
- Reminders: water, weigh-in, medication, fasting and backup
These sections are for logging and viewing. NeoWell does not interpret these values or compare them with targets or thresholds; you can take the reports to your doctor.

PRIVACY
- No account, no servers of our own, no ads, no analytics.
- Backups go where you choose and are password-encrypted.
- Delete data by category in Settings > Privacy and data.

IMPORTANT: NeoWell is not a medical device, does not diagnose or recommend treatment, and does not replace a doctor. Values are approximate. Consult your doctor for health decisions, and before changing diet or exercise if you are pregnant, have an eating disorder history or a medical condition.

## Español (Global / LatAm & España)

**Nombre (30/30):** NeoWell: Calorías, Gym y Salud

**Descripción corta (77/80):**
Diario offline de calorías, agua, gimnasio y salud en tu móvil. Sin registro.

**Descripción completa:**
NeoWell es tu diario personal de alimentación, agua, peso, entrenamientos y registros de salud. Sin crear cuenta, sin anuncios y sin servidores propios: tus datos permanecen en tu teléfono y las funciones principales funcionan sin internet.

- **Alimentación y calorías:** más de 850 alimentos con calorías y macros, recetas propias, escáner de código de barras (Open Food Facts) y lectura de etiquetas en el teléfono.
- **Gimnasio y actividad:** biblioteca de 360+ ejercicios, registro de series/repeticiones/peso, récords, programas listos, modo guiado por voz y contador de pasos.
- **Salud y hábitos:** agua con widget en pantalla de inicio, tendencia de peso, sueño, estado de ánimo, ayuno, recordatorios de medicamentos, presión arterial, glucosa y análisis con exportación a PDF y CSV.
- **Privacidad y NeoWell Plus:** sin registro ni inicio de sesión. Las funciones principales son gratuitas; el apoyo opcional NeoWell Plus se gestiona directamente mediante Google Play y se restaura sin cuenta.

IMPORTANTE: NeoWell no es un dispositivo médico, no diagnostica ni recomienda tratamientos y no sustituye a un médico.

## Deutsch (DACH)

**App-Name (29/30):** NeoWell: Kalorien & Training

**Kurzbeschreibung (77/80):**
Offline-Tagebuch für Kalorien, Wasser, Training & Gesundheit. Ohne Konto.

**Vollständige Beschreibung:**
NeoWell ist dein persönliches Tagebuch für Ernährung, Wasser, Gewicht, Krafttraining und Gesundheitsdaten. Kein Konto, keine Werbung, keine eigene Cloud: Deine Einträge bleiben auf deinem Telefon und die Kernfunktionen laufen offline.

- **Ernährung & Kalorien:** über 850 Lebensmittel mit Kalorien und Makros, eigene Rezepte, Barcode-Scanner (Open Food Facts) und Nährwertetikett-Erkennung direkt auf dem Gerät.
- **Training & Bewegung:** 360+ Übungen, Sätze/Wiederholungen/Gewichte, Bestleistungen, fertige Trainingspläne, sprachgeführter Modus und Schrittzähler.
- **Gesundheit & Export:** Wasser-Widget, Gewichtstrend, Schlaf, Stimmung, Fasten, Medikamenten-Erinnerungen, Blutdruck, Blutzucker, Laborwerte sowie PDF- und CSV-Export.
- **Datenschutz & NeoWell Plus:** kein Login erforderlich. Alle Kernfunktionen sind kostenlos; optionales NeoWell Plus läuft direkt über Google Play und lässt sich ohne Konto wiederherstellen.

WICHTIG: NeoWell ist kein Medizinprodukt, stellt keine Diagnosen, gibt keine Behandlungsempfehlungen und ersetzt keinen Arzt.

## Français (Global)

**Nom de l'application (29/30) :** NeoWell: Calories, Sport & Santé

**Description courte (78/80) :**
Journal hors ligne calories, eau, musculation et santé sur mobile. Sans compte.

**Description complète :**
NeoWell réunit alimentation, hydratation, poids, musculation et suivi santé dans une seule application. Aucun compte requis, aucune publicité : vos données restent sur votre téléphone et les fonctions clés marchent hors ligne.

- **Alimentation :** plus de 850 aliments avec calories et macros, recettes personnelles, lecteur de code-barres (Open Food Facts) et lecture d'étiquettes sur l'appareil.
- **Sport :** 360+ exercices, suivi des séries/répétitions/charges, records, programmes prêts à l'emploi, séances guidées par la voix et podomètre.
- **Santé :** widget eau, tendance du poids, sommeil, humeur, jeûne, rappels de médicaments, tension, glycémie, analyses et exports PDF/CSV.
- **Confidentialité & NeoWell Plus :** sans connexion. Les fonctions essentielles restent gratuites ; le soutien optionnel NeoWell Plus passe directement par Google Play avec restauration sans compte.

IMPORTANT : NeoWell n'est pas un dispositif médical, ne pose aucun diagnostic et ne remplace pas un médecin.

## Português (Brasil & Portugal)

**Nome (30/30):** NeoWell: Calorias, Treino & Saúde

**Descrição curta (78/80):**
Diário offline de calorias, água, treino e saúde no celular. Sem cadastro.

**Descrição completa:**
NeoWell é um diário pessoal de alimentação, água, peso, treinos e saúde. Sem cadastro e sem anúncios: seus registros ficam no seu telefone e os recursos principais funcionam offline.

- **Alimentação:** mais de 850 alimentos com calorias e macros, receitas próprias, leitor de código de barras (Open Food Facts) e leitura de rótulos no aparelho.
- **Treinos:** 360+ exercícios, séries/repetições/cargas, recordes, programas prontos, modo guiado por voz e contador de passos.
- **Saúde:** widget de água, tendência de peso, sono, humor, jejum, lembretes de medicamentos, pressão arterial, glicemia, exames e exportação em PDF/CSV.
- **Privacidade e NeoWell Plus:** sem login. Recursos essenciais gratuitos; o apoio opcional NeoWell Plus funciona diretamente pelo Google Play com restauração em um toque.

IMPORTANTE: NeoWell não é um dispositivo médico, não faz diagnósticos nem recomenda tratamentos e não substitui um médico.

## العربية (العالم العربي — RTL)

**اسم التطبيق (29/30):** NeoWell: سعرات وتمارين وصحة

**وصف مختصر (76/80):**
سجل يومي بدون إنترنت للسعرات والماء والتمارين والصحة على هاتفك. بدون حساب.

**الوصف الكامل:**
NeoWell هو سجلك الشخصي للتغذية والماء والوزن والتمارين والقياسات الصحية. لا حاجة لإنشاء حساب ولا توجد إعلانات؛ تبقى بياناتك على هاتفك وتعمل الميزات الأساسية بدون إنترنت.

- **التغذية والسعرات:** أكثر من 850 صنفاً غذائياً مع السعرات والبروتين والكربوهيدرات والدهون، وصفاتك الخاصة، ماسح الباركود (Open Food Facts) وقراءة الملصق الغذائي على الهاتف.
- **التمارين والنشاط:** مكتبة من 360+ تمريناً، تتبع المجموعات والتكرارات والأوزان، الأرقام القياسية، برامج جاهزة، التمرين الموجه بالصوت وعداد الخطوات.
- **السجلات الصحية:** ويدجت الماء، اتجاه الوزن، النوم والمزاج والصيام، تذكير الأدوية، ضغط الدم، سكر الدم، التحاليل وتصدير PDF وCSV.
- **الخصوصية وNeoWell Plus:** بدون تسجيل دخول. الميزات الأساسية مجانية دائماً؛ ويمكن دعم التطبيق اختيارياً عبر Google Play مع استعادة تلقائية بدون حساب.

مهم: NeoWell ليس جهازاً طبياً ولا يقدم تشخيصاً أو علاجاً ولا يغني عن الطبيب.
