# Google Play mağaza metni

Kaynak: kod (`www/`, `assets/android/`), `docs/privacy-policy.md`, `docs/play-permission-declarations.md`. Sayılar Aralık 2026 koduna göre: **949 besin kaydı** (`www/modules/nutrition/foods.js`), **879 egzersiz** (`www/modules/gym/exlib.js`: 360 + `ex-real873.js`: 511 + `balance.js`: 6 denge + 2 yürüyüş), **7 hazır program** (`www/modules/gym/programs.js`), **23 hazır tarif** (`www/modules/nutrition/recipelib.js`), **19 3D animasyonlu hareket** (+ 2 anatomik gövde haritası, `www/ex3d/`), **7 dil** (Türkçe, İngilizce, İspanyolca, Almanca, Fransızca, Portekizce ve RTL Arapça, `www/kernel/i18n.js`). Sayı değişirse bu dosya ve README güncellenir.

Play 2026 Metadata Kuralı: Başlık (≤30 karakter) ve kısa açıklamada (≤80 karakter) "Free", "No Ads", "Ad-Free", "Ücretsiz", "Reklamsız", "Best", "#1", emoji ve ALL CAPS kullanılmaz. Gizlilik politikası URL'si halka açık web sayfası (PDF değil) olur.

Yazım kuralı: tedavi, tanı ya da hekim yerine geçme iddiası yok. "Tedavi", "tanı", "hekim yerine" gibi sözcükler yalnız olumsuz ya da sınırlayıcı kullanımda ("tanı koymaz", "tedavi önermez", "hekim yerine geçmez") serbest; olumlu iyileştirme, kesin sonuç veya zayıflama vaadi hiç geçmez (aynı kural: `docs/play-data-safety.md`), "çevrimdışı" yalnız çekirdek özellikler için; barkod araması, sesli yemek araması, isteğe bağlı form kontrolü model indirmesi ve Ramazan modundaki ezan vakti doğrulaması internet ister.

## Türkçe

**Uygulama adı (30/30):** NeoWell: Kalori, Spor & Sağlık

**Kısa açıklama (79/80):**
Çevrimdışı kalori, su, spor, ilaç ve sağlık günlüğü. Hesap gerekmez, telefonda.

> "Verilerin telefonunda kalır" gibi mutlak bir cümle kullanılmadı: barkod araması, sesli yemek araması ve Ramazan modundaki doğrulama veri gönderir; çekirdek özellikler internetsiz çalışır.

**Uzun açıklama:**

NeoWell, yemek, su, kilo, spor ve sağlık kayıtlarını tek yerde tutan kişisel bir günlüktür. Hesap açmak gerekmez, reklam yoktur. Kayıtların telefonunda durur; çekirdek özellikler internet olmadan çalışır. 7 dilde (Türkçe, İngilizce, İspanyolca, Almanca, Fransızca, Portekizce ve sağdan sola Arapça) kullanılabilir.

BESİN, KALORİ VE MENÜ
- 949 besin kaydı (yerel ve küresel yemekler): kalori, protein, karbonhidrat ve yağ, porsiyonla birlikte
- 23 hazır tarif; kahvaltı, tabak, ara öğün ve restoran menüsü gibi hazır öğünler
- 7 günlük menü ve otomatik alışveriş listesi
- Kendi besinini, tarifini, favorini ve öğün şablonunu ekle
- Barkod okut: ürün Open Food Facts veritabanında aranır (internet ister; yalnız barkod numarası gider)
- Ramazan modu (isteğe bağlı, kapalı başlar): imsak ve iftar saatlerini bulunduğun yerden telefonda hesaplar (internet istemez) ve dokununca Diyanet tablosuyla karşılaştırıp doğrulandığını söyler (yalnız en yakın il merkezinin ilçe numarası gider; konumun telefonda kalır); oruç tutmayı önermez
- Paket etiketinin fotoğrafından değer okuma (yazı tanıma telefonda yapılır, fotoğraf saklanmaz)
- Sesli yemek araması: mikrofon düğmesiyle besin adını söyle (konuşma Android konuşma tanıma ile işlenir; ham ses Google'ın bulutuna gidebilir, mikrofon izni ve internet ister)
- Günlük kalori ve protein aralığı; değerler yaklaşıktır

SU, KİLO VE VÜCUT
- Tek dokunuşla su ekle, ana ekran widget'ı
- Tartı kaydı, kilo trendi ve vücut ölçüleri (bel, kalça vb.)
- Haftalık özet, grafikler, PDF, PNG, CSV, JSON ve FHIR R4 dışa aktarma
- Oruç sayacı (aralıklı oruç), uyku ve ruh hali kaydı, alışkanlık takibi
- Döngü takibi (isteğe bağlı): yalnız telefonunda tutulur, CSV/JSON/FHIR dışa aktarımlarına dahil edilmez

SPOR VE 3D HAREKET
- 879 egzersizlik kütüphane: kas bölgesi, ekipman, seviye
- 19 3D animasyonlu hareket ve ön/arka anatomik kas haritası
- İsteğe bağlı kamera form/poz kontrolü: görüntüler yalnız telefonun belleğinde (RAM) işlenir, kaydedilmez ve hiçbir yere gönderilmez (ilk kullanımda model indirilir)
- Salon takibi: set, tekrar, ağırlık, rekorlar, bir sonraki antrenman için ağırlık önerisi ve Strong / Hevy CSV içe-dışa aktarma
- 7 hazır program; kendi şablonlarını kaydet
- Sesli rehberli antrenman modu
- Adım sayar ve yürüyüş/koşu algılama (telefonun sensörüyle) ve isteğe bağlı Health Connect saat okuması (adım, uyku, nabız — yalnız okuma); isteğe bağlı kısa GPS ölçümü yalnız senin başlattığın yürüyüşte, rota saklanmaz

SAĞLIK KAYITLARI
- Tahlil sonuçlarını kaydet ve değişimi izle (kâğıttan fotoğrafla okuma telefonda yapılır)
- Ev tansiyonu ve kan şekeri ölçümlerini kaydet, ortalamalarını gör
- İsteğe bağlı kamera PPG nabız ölçümü: parmak ucuyla genel bilgi amaçlı nabız eğilimi (tıbbi ölçüm değildir)
- İlaç saatleri, alım kaydı ve stok takibi; ilaç alarmı dozda telefon kilitliyken ekranı birkaç saniye yakar
- Hatırlatmalar: su, tartı, ilaç, oruç ve yedek
Bu bölümler kayıt ve görüntüleme içindir. NeoWell bu değerleri yorumlamaz, hedef ya da eşik karşılaştırması yapmaz; raporlarını hekimine götürebilirsin.

GİZLİLİK VE NEOWELL PLUS
- Hesap, kendi sunucumuz, reklam ve analitik yok.
- Yedek dosyası senin seçtiğin yere gider, parolayla şifrelenir.
- Paylaşılan PDF, PNG, CSV ve JSON dosyalarını da isteğe bağlı olarak parolayla şifreleyebilirsin.
- Ayarlar > Gizlilik ve veri'den kategori bazında silebilirsin.
- Tüm çekirdek özellikler açık ve sınırsızdır; isteğe bağlı NeoWell Plus desteği hesap açmadan Google Play üzerinden yönetilir.

ÖNEMLİ: NeoWell tıbbi cihaz değildir, tanı koymaz ve tedavi önermez; hekim yerine geçmez. Değerler yaklaşıktır. Sağlık kararların için hekimine danış. Hamilelik, yeme bozukluğu ya da hastalık varsa diyet ve spor değişikliğinden önce hekimine danış.

## English

**App name (30/30):** NeoWell: Calorie, Gym & Health

**Short description (78/80):**
Offline calorie, gym, water & health log — no account needed, stays on device.

**Full description:**

NeoWell is a personal log for food, water, weight, workouts and health records. No account is needed and there are no ads. Your entries stay on your phone, and the core features work without internet. Available in 7 languages (Turkish, English, Spanish, German, French, Portuguese and right-to-left Arabic).

FOOD, CALORIES AND MEAL PLANS
- 949 food entries (global & local foods) with calories, protein, carbs and fat, per serving
- 23 ready recipes; breakfasts, plates, snacks and restaurant menus
- 7-day meal plan and automatic shopping list
- Add your own foods, recipes, favourites and meal templates
- Scan a barcode: the product is looked up in Open Food Facts (needs internet; only the barcode number is sent)
- Optional Ramadan mode (off by default): calculates suhoor and iftar times on your phone and optionally verifies against the official schedule using only the nearest provincial district ID (your location stays on the phone); does not recommend fasting
- Read values from a nutrition label photo (text recognition runs on the phone; the photo is not stored)
- Voice food search: say the food name with the microphone button (speech is processed by Android speech recognition; raw audio may go to Google's cloud; microphone permission and internet needed)
- Daily calorie and protein range; values are approximate

WATER, WEIGHT AND BODY
- One-tap water logging and a home screen widget
- Weight log, weight trend and body measurements
- Weekly summary, charts, PDF, PNG, CSV, JSON and FHIR R4 export
- Intermittent fasting timer, sleep and mood log, habit tracking
- Optional cycle tracking: kept strictly on your phone and excluded from CSV/JSON/FHIR exports

WORKOUTS AND 3D MOTION
- 879-exercise library: muscle group, equipment, level
- 19 3D animated movements and a front/back anatomical muscle map
- Optional on-device camera form/pose check: frames are processed in device RAM only and never saved or uploaded (downloads a pose model on first use)
- Gym log: sets, reps, weight, records, suggested weight for your next workout, and Strong / Hevy CSV import & export
- 7 ready-made programs; save your own templates
- Voice-guided workout mode
- Step counter, walk/run detection using the phone's sensor, and optional read-only Health Connect smartwatch sync (steps, sleep, heart rate); an optional short GPS measurement only on a walk you start yourself, routes are not stored

HEALTH RECORDS
- Log lab results and track changes (reading from a paper photo happens on the phone)
- Log home blood pressure and blood glucose and see averages
- Optional camera PPG pulse check for general resting pulse trend (informational wellness only, not a medical measurement)
- Medication times, intake log and stock; the medication alarm briefly lights up the screen when the phone is locked
- Reminders: water, weigh-in, medication, fasting and backup
These sections are for logging and viewing. NeoWell does not interpret these values or compare them with targets or thresholds; you can take the reports to your doctor.

PRIVACY AND NEOWELL PLUS
- No account, no servers of our own, no ads, no analytics.
- Backups go where you choose and are password-encrypted.
- Shared PDF, PNG, CSV and JSON exports can also be encrypted with a password.
- Delete data by category in Settings > Privacy and data.
- Core tracking is free without limits; optional NeoWell Plus supporter extras are managed through Google Play with no account.

IMPORTANT: NeoWell is not a medical device, does not diagnose or recommend treatment, and does not replace a doctor. Values are approximate. Consult your doctor for health decisions, and before changing diet or exercise if you are pregnant, have an eating disorder history or a medical condition.

## Español (Global / LatAm & España)

**Nombre (30/30):** NeoWell: Calorías, Gym y Salud

**Descripción corta (77/80):**
Diario offline de calorías, agua, gimnasio y salud en tu móvil. Sin registro.

**Descripción completa:**
NeoWell es tu diario personal de alimentación, agua, peso, entrenamientos y registros de salud. Sin crear cuenta, sin anuncios y sin servidores propios: tus datos permanecen en tu teléfono y las funciones principales funcionan sin internet. Disponible en 7 idiomas (incluyendo árabe RTL).

- **Alimentación, recetas y menús:** 949 alimentos con calorías y macros, 23 recetas listas, menú de 7 días con lista de compras, escáner de código de barras (Open Food Facts; requiere internet y solo envía el número del código) y lectura de etiquetas en el teléfono (la foto no se guarda). La búsqueda de alimentos por voz usa el reconocimiento de Android y puede enviar audio a Google (requiere permiso de micrófono e internet).
- **Gimnasio y 3D:** biblioteca de 879 ejercicios, 19 movimientos animados en 3D con mapa muscular anatómico, revisión opcional de postura/forma por cámara en el teléfono (los fotogramas se procesan solo en memoria RAM y no se guardan ni se suben; descarga el modelo al primer uso), 7 programas listos, seguimiento de series/repeticiones/peso, importación y exportación CSV de Strong/Hevy, modo guiado por voz y contador de pasos con lectura opcional de Health Connect (GPS corto opcional solo en caminatas iniciadas por ti; no guarda rutas).
- **Salud y hábitos:** agua con widget en pantalla de inicio, tendencia de peso, sueño, estado de ánimo, ayuno intermitente, recordatorios de medicamentos, presión arterial, glucosa, medición opcional de pulso por cámara (PPG, solo referencia de bienestar), análisis de laboratorio (lectura de foto local) y seguimiento opcional del ciclo (solo en el teléfono, excluido de exportaciones CSV/JSON/FHIR). Exportación a PDF, PNG, CSV, JSON y FHIR R4.
- **Privacidad y NeoWell Plus:** sin cuenta, sin anuncios ni analítica. Las copias de seguridad y las exportaciones se pueden cifrar con contraseña y van a donde tú elijas; puedes borrar datos por categoría en Ajustes > Privacidad y datos. El modo Ramazan opcional solo envía el identificador de la provincia más cercana para verificar horarios calculados en el teléfono. Las funciones principales son gratuitas; el apoyo opcional NeoWell Plus se gestiona mediante Google Play sin registro.

Estas secciones son solo para registrar y consultar datos; NeoWell no interpreta valores ni los compara con umbrales médicos.

IMPORTANTE: NeoWell no es un dispositivo médico, no diagnostica ni recomienda tratamientos y no sustituye a un médico. Los valores son aproximados. Consulta a tu médico ante decisiones de salud o antes de cambiar dieta o ejercicio en caso de embarazo, antecedentes de trastornos alimentarios o alguna condición médica.

## Deutsch (DACH)

**App-Name (30/30):** NeoWell: Kalorien, Gym & Sport

**Kurzbeschreibung (73/80):**
Offline-Tagebuch für Kalorien, Wasser, Training & Gesundheit. Ohne Konto.

**Vollständige Beschreibung:**
NeoWell ist dein persönliches Tagebuch für Ernährung, Wasser, Gewicht, Krafttraining und Gesundheitsdaten. Kein Konto, keine Werbung, keine eigenen Server: Deine Einträge bleiben auf deinem Telefon und die Kernfunktionen laufen offline. Verfügbar in 7 Sprachen (inkl. Arabisch RTL).

- **Ernährung, Rezepte & Wochenplan:** 949 Lebensmittel mit Kalorien und Makros, 23 fertige Rezepte, 7-Tage-Menüplan mit Einkaufsliste, Barcode-Scanner (Open Food Facts; Internet nötig, es wird nur die Barcode-Nummer gesendet) und Nährwertetikett-Erkennung direkt auf dem Gerät (Foto wird nicht gespeichert). Die Sprachsuche nutzt die Android-Spracherkennung und kann Audio an Google senden (Mikrofonberechtigung und Internet nötig).
- **Training & 3D:** 879 Übungen, 19 animierte 3D-Bewegungen mit anatomischer Muskelkarte, optionale Kamera-Formkontrolle/Pose-Analyse auf dem Gerät (Bilder werden nur im Arbeitsspeicher RAM verarbeitet, nicht gespeichert oder hochgeladen; Modell-Download beim ersten Start), 7 fertige Trainingspläne, Sätze/Wiederholungen/Gewichte, Bestleistungen, Strong/Hevy-CSV-Import & -Export, sprachgeführter Modus und Schrittzähler inkl. optionalem Health Connect (optionales kurzes GPS nur bei selbst gestarteten Spaziergängen, keine Routenspeicherung).
- **Gesundheit & Gewohnheiten:** Wasser-Widget, Gewichtstrend, Schlaf, Stimmung, Intervallfasten, Medikamenten-Erinnerungen, Blutdruck, Blutzucker, optionaler Kamera-Puls (PPG, nur als Wellness-Trend), Laborwerte (lokale Fotoerkennung) und optionales Zyklustracking (bleibt strikt auf dem Gerät, ausgeschlossen aus CSV/JSON/FHIR-Exporten). PDF-, PNG-, CSV-, JSON- und FHIR-R4-Export.
- **Datenschutz & NeoWell Plus:** kein Login, keine Werbung, keine Analyse-SDKs. Backups und Exporte lassen sich mit Passwort verschlüsseln und landen dort, wo du es wählst; Löschung nach Kategorie unter Einstellungen > Datenschutz und Daten. Der optionale Ramadan-Modus sendet nur die Kennung des nächstgelegenen Bezirks zur Prüfung lokal berechneter Zeiten. Alle Kernfunktionen sind kostenlos; optionales NeoWell Plus läuft über Google Play ohne Konto.

Diese Bereiche dienen nur der Protokollierung und Ansicht; NeoWell interpretiert keine Werte und vergleicht sie nicht mit medizinischen Grenzwerten.

WICHTIG: NeoWell ist kein Medizinprodukt, stellt keine Diagnosen, gibt keine Behandlungsempfehlungen und ersetzt keinen Arzt. Werte sind Richtwerte. Frage bei gesundheitlichen Entscheidungen sowie vor Ernährungs- oder Trainingsänderungen in der Schwangerschaft, bei Essstörungen oder Vorerkrankungen deinen Arzt.

## Français (Global)

**Nom de l'application (30/30) :** NeoWell: Calories, Sport Santé

**Description courte (79/80):**
Journal hors ligne calories, eau, musculation et santé sur mobile. Sans compte.

**Description complète:**
NeoWell réunit alimentation, hydratation, poids, musculation et suivi santé dans une seule application. Aucun compte requis, aucune publicité et aucun serveur propriétaire : vos données restent sur votre téléphone et les fonctions clés marchent hors ligne. Disponible en 7 langues (dont l'arabe RTL).

- **Alimentation, recettes et menus :** 949 aliments avec calories et macros, 23 recettes prêtes, menu de 7 jours avec liste de courses, lecteur de code-barres (Open Food Facts ; internet requis, seul le numéro du code est envoyé) et lecture d'étiquettes sur l'appareil (photo non conservée). La recherche vocale passe par la reconnaissance vocale Android et peut transmettre l'audio à Google (micro et internet requis).
- **Sport et 3D :** 879 exercices, 19 mouvements animés en 3D avec carte musculaire anatomique, contrôle optionnel de posture/forme par caméra sur l'appareil (images traitées uniquement en mémoire vive RAM, jamais enregistrées ni envoyées ; modèle téléchargé au premier usage), 7 programmes prêts, séries/répétitions/charges, records, import/export CSV Strong et Hevy, séances guidées par la voix et podomètre avec lecture optionnelle Health Connect (courte mesure GPS optionnelle uniquement sur une marche que vous démarrez ; aucun tracé conservé).
- **Santé et habitudes :** widget eau, tendance du poids, sommeil, humeur, jeûne intermittent, rappels de médicaments, tension, glycémie, mesure optionnelle du pouls par caméra (PPG, simple tendance bien-être), analyses (lecture locale sur photo) et suivi optionnel du cycle (strictement sur le téléphone, exclu des exports CSV/JSON/FHIR). Exports PDF, PNG, CSV, JSON et FHIR R4.
- **Confidentialité et NeoWell Plus :** sans connexion, sans publicité et sans suivi analytique. Les sauvegardes et exports peuvent être chiffrés par mot de passe vers l'emplacement de votre choix ; suppression par catégorie dans Paramètres > Confidentialité et données. Le mode Ramadan optionnel n'envoie que l'identifiant du centre provincial le plus proche pour vérifier les horaires calculés localement. Les fonctions essentielles sont gratuites ; le soutien optionnel NeoWell Plus passe par Google Play sans compte.

Ces rubriques servent uniquement à enregistrer et consulter vos données ; NeoWell n'interprète pas ces valeurs et ne les compare pas à des seuils médicaux.

IMPORTANT : NeoWell n'est pas un dispositif médical, ne pose aucun diagnostic, ne recommande aucun traitement et ne remplace pas un médecin. Les valeurs sont approximatives. Consultez un médecin pour toute décision de santé et avant de modifier votre alimentation ou votre sport en cas de grossesse, d'antécédents de troubles alimentaires ou de pathologie.

## Português (Brasil & Portugal)

**Nome (30/30):** NeoWell: Calorias, Gym e Saúde

**Descrição curta (74/80):**
Diário offline de calorias, água, treino e saúde no celular. Sem cadastro.

**Descrição completa:**
NeoWell é um diário pessoal de alimentação, água, peso, treinos e saúde. Sem cadastro, sem anúncios e sem servidores próprios: seus registros ficam no seu telefone e os recursos principais funcionam offline. Disponível em 7 idiomas (incluindo árabe RTL).

- **Alimentação, receitas e cardápios:** 949 alimentos com calorias e macros, 23 receitas prontas, cardápio de 7 dias com lista de compras, leitor de código de barras (Open Food Facts; requer internet e envia apenas o número do código) e leitura de rótulos no aparelho (a foto não é salva). A busca por voz usa o reconhecimento do Android e pode enviar áudio ao Google (requer microfone e internet).
- **Treinos e 3D:** 879 exercícios, 19 movimentos animados em 3D com mapa muscular anatômico, análise opcional de postura/forma pela câmera no aparelho (quadros processados apenas na memória RAM, nunca salvos nem enviados; modelo baixado no primeiro uso), 7 programas prontos, séries/repetições/cargas, recordes, importação e exportação CSV do Strong/Hevy, modo guiado por voz e contador de passos com leitura opcional do Health Connect (GPS curto opcional apenas em caminhadas iniciadas por você; rotas não são salvas).
- **Saúde e hábitos:** widget de água, tendência de peso, sono, humor, jejum intermitente, lembretes de medicamentos, pressão arterial, glicemia, medição opcional de pulso pela câmera (PPG, apenas tendência de bem-estar), exames laboratoriais (leitura local por foto) e acompanhamento opcional do ciclo (somente no telefone, excluído das exportações CSV/JSON/FHIR). Exportação em PDF, PNG, CSV, JSON e FHIR R4.
- **Privacidade e NeoWell Plus:** sem login, sem anúncios e sem análise de uso. Backups e exportações podem ser criptografados com senha e vão para onde você escolher; exclua dados por categoria em Configurações > Privacidade e dados. O modo Ramazan opcional envia apenas o identificador da província mais próxima para conferir os horários calculados no aparelho. Recursos essenciais gratuitos; o apoio opcional NeoWell Plus funciona pelo Google Play sem cadastro.

Essas seções são apenas para registro e visualização; o NeoWell não interpreta valores nem os compara com limites médicos.

IMPORTANTE: NeoWell não é um dispositivo médico, não faz diagnósticos nem recomenda tratamentos e não substitui um médico. Os valores são aproximados. Consulte um médico para decisões de saúde e antes de mudar dieta ou treino em caso de gravidez, histórico de transtorno alimentar ou condição médica.

## العربية (العالم العربي — RTL)

**اسم التطبيق (27/30):** NeoWell: سعرات وتمارين وصحة

**وصف مختصر (74/80):**
سجل يومي بدون إنترنت للسعرات والماء والتمارين والصحة على هاتفك. بدون حساب.

**الوصف الكامل:**
NeoWell هو سجلك الشخصي للتغذية والماء والوزن والتمارين والقياسات الصحية. لا حاجة لإنشاء حساب، ولا توجد إعلانات أو خوادم خاصة بنا: تبقى بياناتك على هاتفك وتعمل الميزات الأساسية بدون إنترنت. متاح بـ 7 لغات (بما فيها العربية من اليمين إلى اليسار).

- **التغذية والوصفات والقوائم:** 949 صنفاً غذائياً مع السعرات والبروتين والكربوهيدرات والدهون، 23 وصفة جاهزة، خطة طعام لمدة 7 أيام مع قائمة تسوق، ماسح الباركود (Open Food Facts؛ يتطلب إنترنت ويرسل رقم الباركود فقط) وقراءة الملصق الغذائي على الهاتف (لا تُحفظ الصورة). يعتمد البحث الصوتي على خدمة التعرف الصوتي في Android وقد يرسل الصوت إلى Google (يتطلب إذن الميكروفون وإنترنت).
- **التمارين والرسوم ثلاثية الأبعاد:** مكتبة من 879 تمريناً، 19 حركة ثلاثية الأبعاد مع خريطة عضلية تشريحية، فحص اختياري للوضعية/الشكل عبر الكاميرا على الهاتف (تُعالج الإطارات في الذاكرة RAM فقط ولا تُحفظ ولا تُرفع؛ يُنزَّل النموذج عند أول استخدام)، 7 برامج جاهزة، تتبع المجموعات والتكرارات والأوزان، استيراد وتصدير CSV لـ Strong وHevy، التمرين الموجه بالصوت وعداد الخطوات مع قراءة اختيارية من Health Connect (قياس GPS قصير اختياري فقط أثناء المشي الذي تبدأه بنفسك ولا تُحفظ المسارات).
- **السجلات الصحية والعادات:** ويدجت الماء، اتجاه الوزن، النوم والمزاج والصيام المتقطع، تذكير الأدوية، ضغط الدم، سكر الدم، قياس اختياري للنبض بالكاميرا (PPG كمؤشر عام للعافية فقط وليس قياساً طبياً)، التحاليل (قراءة محلية من الصورة)، وتتبع اختياري للدورة الشهرية (يبقى على الهاتف فقط ولا يدخل في تصديرات CSV/JSON/FHIR). تصدير PDF وPNG وCSV وJSON وFHIR R4.
- **الخصوصية وNeoWell Plus:** بدون تسجيل دخول أو إعلانات أو تحليلات. يمكنك تشفير النسخ الاحتياطية والملفات المصدَّرة بكلمة مرور وحفظها أينما تختار، وحذف البيانات حسب الفئة من الإعدادات > الخصوصية والبيانات. وضع رمضان الاختياري يرسل فقط رقم أقرب مركز محافظة للتحقق من المواقيت المحسوبة محلياً على الهاتف. الميزات الأساسية مجانية، ويمكن دعم التطبيق اختيارياً عبر Google Play بدون حساب.

هذه الأقسام مخصصة للتسجيل والعرض فقط؛ لا يفسر NeoWell القيم ولا يقارنها بحدود أو أهداف طبية.

مهم: NeoWell ليس جهازاً طبياً ولا يقدم تشخيصاً أو توصية علاجية ولا يغني عن الطبيب. القيم تقريبية. استشر طبيبك في قراراتك الصحية وقبل تغيير النظام الغذائي أو التمارين في حال الحمل أو تاريخ اضطرابات الأكل أو وجود حالة طبية.
