# Hukukçuya sorular (NeoWell)

Bu metin olduğu gibi iletilebilir. Hukuki tavsiye değildir; yalnız karar gereken noktaları toplar. Güncelleme: 27 Kasım 2026.

## Uygulama kısaca
NeoWell, Android için yemek, su, kilo, spor ve sağlık kaydı (tansiyon, şeker, tahlil, ilaç) tutan, hesapsız ve reklamsız bir günlüktür. Kendi sunucumuz yoktur; kayıtlar yalnız kullanıcının telefonunda durur. Veri çıkışları şunlardır: barkod aramasında Open Food Facts'e yalnız barkod numarası gider; Ramazan modunda (isteğe bağlı) saatler telefonda konumdan hesaplanır; kullanıcı "Doğrula"ya dokununca en yakın il merkezinin ilçe numarası ezanvakti.emushaf.net'e gider (yaklaşık bölge + IP adresi); konum noktası gönderilmez, yaklaşık 1 km'ye yuvarlanıp yalnız telefonda saklanır. Sesli yemek aramasında kullanıcı mikrofon düğmesine bastığında ham ses Android konuşma tanıma ile işlenir ve Google'ın bulutuna gidebilir. Tahlil, tansiyon, şeker, vücut ölçüsü ve fotoğraf hiçbir yere gönderilmez; Health Connect salt okunur, adım ve konum verisi cihazda kalır. Çekirdek özellikler internetsiz çalışır. Gizlilik politikası taslağı: `docs/privacy-policy.md`.

## 1. Veri sorumlusu kim?
Uygulama veriyi toplamıyor ve görmüyor; veri yalnız kullanıcının telefonunda işleniyor. Bu durumda veri sorumlusu kim sayılır: biz mi, kullanıcı mı? Politikaya hangi unvan, adres ve e-posta yazılmalı (şahıs mı, şirket mi)? VERBİS kaydı ya da muafiyet gerekir mi?

## 2. Sesli arama ve yurt dışına aktarım (KVKK m.6 ve m.9)
Kullanıcı mikrofon düğmesine bastığında ham ses Google'ın konuşma tanıma hizmetine gider ve bulutta işlenebilir. Bu aktarımın hukuki sebebi nedir: kullanıcının düğmeyle verdiği açık onay mı, yoksa hizmet sağlayıcının kendisi mi? Google'ın veriyi saklama süresi ve kendi koşulları kullanıcıya nasıl açıklanmalı? Politika ve Play Data safety beyanı bu akış için yeterli mi?

## 3. Yaş beyanı yeterli mi?
Uygulama 18 yaş ve üzeri içindir. Kurulumda yaş kullanıcının beyanıyla alınır; 18'den küçük yaş girilirse kurulum ilerlemez ve bilgi kaydedilmez. Yaş doğrulaması yoktur. Yalnız beyan yeterli mi? Yaşı sonradan 18'in altına düşürülen ya da yaşı hiç girilmeyen profilde kalori açığı ve oruç önerilerini kapalı tutmak yeterli bir önlem mi? Çocuk verisi açısından ek yükümlülük doğar mı?

## 4. Open Food Facts ve Google bileşenleri: IP adresi ve cihaz bilgisi
(a) Barkod aramasında Open Food Facts'e yalnız barkod numarası gider; her internet isteğinde olduğu gibi IP adresi de karşı tarafa ulaşır. Bunu kişisel veri aktarımı olarak politikada ve Play Data safety formunda ayrıca beyan etmek gerekir mi, yoksa "uygulama işlevi için zorunlu teknik istek" demek yeterli mi?
(b) Google'ın bileşenleri (ML Kit barkod ve yazı tanıma, konuşma tanıma, Play hizmetleri) kendi açıklamasına göre cihaz bilgisi ve kuruluma özel bir tanımlayıcı toplayabiliyor; biz bu veriye erişmiyoruz. Data safety formunda "Cihaz veya diğer kimlikler: toplanıyor" işaretlemek gerekir mi?

## 5. Tıbbi cihaz sınıfı
Uygulama tansiyon ve şeker ölçümlerini, tahlil sonuçlarını ve ilaç saatlerini yalnız kayıt olarak tutar; yorum, hedef ya da eşik karşılaştırması yapmaz, tanı koymaz, tedavi önermez ve bunu uygulamada ve mağaza metninde yazar. İki nokta tartışmalı olabilir: (1) bugün tarihli çok uç tansiyon (180/120 ve üstü) ya da şeker (54 altı, 400 üstü) kaydında "cihazı kontrol et, belirtin varsa ya da değer doğruysa 112'yi ara" uyarısı çıkar; (2) kayıtlar "doktor raporu" adıyla PDF olarak dışa aktarılır ("yorumlanmamıştır" notuyla). Bu özellikler uygulamayı tıbbi cihaz yazılımı (Tıbbi Cihaz Yönetmeliği, MDR) ya da Play'in "tıbbi/klinik" uygulama sınıfı yapar mı? Hangi ifadeler ya da ad değişikliği riski azaltır?

## Döngü verisi
Döngü verisi cihazda kaldığı için ayrı bir beyan gerekir mi?
