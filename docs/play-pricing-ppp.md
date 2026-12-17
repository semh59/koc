# NeoWell — Google Play Console 12-Ülke PPP Fiyatlandırma Matrisi & Yayın Paketi (2026)

> **Mimari:** Sıfır hesap / sıfır giriş (`BillingPlugin.java` — Google Play Billing Library `8.3.0`). Satın almalar ve geri yükleme doğrudan cihazın Google Play hesabıyla doğrulanır.  
> **Etik İlke:** Kalori/besin kaydı, ücretsiz barkod, cihaz-içi etiket OCR, sınırsız salon şablonu, adım/hareket, su, ilaç alarmı, tansiyon/şeker, döngü, tahlil ve şifreli yedek **sonsuza kadar ücretsizdir.**

---

## 1. Play Console SKU & Teklif Yapılandırması

| SKU ID | Ürün Türü | Temel Plan / Teklif | Önerilen Etiket |
| :--- | :--- | :--- | :--- |
| `neowell_plus_yearly` | Abonelik (`subs`) | Yıllık + **7 gün ücretsiz deneme** (`P7D` offer) | `Önerilen · %50+ tasarruf` |
| `neowell_plus_lifetime` | Tek seferlik (`inapp`) | Ömür boyu erişim (abonelik karşıtı kitle) | `Tek ödeme, yenileme yok` |
| `neowell_plus_monthly` | Abonelik (`subs`) | Aylık esnek plan | `İstediğin zaman durdur` |

---

## 2. 12 Anahtar Pazar PPP Fiyatlandırma Matrisi (Otomatik Kur Yerine Manuel PPP)

| Kademe | Ülke | Para Birimi | Aylık | **Yıllık (7 gün deneme)** | **Ömür Boyu (Tek Ödeme)** | US Bazına Göre PPP |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: |
| **Tier 1** | ABD (US) | USD | `$4.99` | `$29.99` | `$59.99` | `1.00x` |
| **Tier 1** | Birleşik Krallık (GB) | GBP | `£4.49` | `£26.99` | `£54.99` | `1.00x` |
| **Tier 1** | Almanya / Fransa (DE/FR) | EUR | `€4.99` | `€29.99` | `€59.99` | `1.00x` |
| **Tier 1** | Kanada / Avustralya (CA/AU) | CAD / AUD | `6.99` | `39.99` | `79.99` | `0.95x` |
| **Tier 2** | İspanya (ES) | EUR | `€3.49` | `€19.99` | `€39.99` | `0.67x` |
| **Tier 2** | Suudi Arabistan (SA) | SAR | `14.99` | `89.99` | `179.99` | `0.80x` |
| **Tier 2** | Meksika (MX) | MXN | `59.00` | `349.00` | `699.00` | `0.58x` |
| **Tier 2** | Brezilya (BR) | BRL | `R$14.90` | `R$89.90` | `R$179.90` | `0.52x` |
| **Tier 3** | Türkiye (TR) | TRY | `₺59,99` | `₺349,99` | `₺699,99` | `0.30x` |
| **Tier 3** | Hindistan (IN) | INR | `₹129` | `₹799` | `₹1,599` | `0.28x` |
| **Tier 3** | Endonezya (ID) | IDR | `Rp25.000` | `Rp149.000` | `Rp299.000` | `0.28x` |
| **Tier 3** | Mısır (EG) | EGP | `69.99` | `399.99` | `799.99` | `0.25x` |

> **Önemli:** Google Play'de `BillingPlugin.java` `PurchaseState.PENDING` durumunu işlediği için Hindistan **UPI**, Brezilya **PIX/Boleto**, Meksika **OXXO** ve Endonezya e-cüzdan ödemeleri Play Console'da aktif edilmelidir.

---

## 3. Google Play 2026 Yayın Onay Kontrol Listesi
1. **Billing Library 8.3.0:** `scripts/patch-android.js` doğrulandı (`8.0.0+` zorunluluğu tam uyumlu).
2. **Health Apps Beyanı:** Play Console → *App content → Health apps* formu doldurulur (tamamen yerel depolama olsa bile zorunludur).
3. **Gizlilik Politikası URL'si:** Halka açık, coğrafi kilitsiz HTML web sayfası (kesinlikle PDF değil).
4. **`USE_FULL_SCREEN_INTENT` Beyanı:** Kilit ekranında ilaç alarmı tetiklenmesini gösteren <60 sn liste dışı YouTube demo videosu eklenir; izin reddedilirse `ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT` + yüksek öncelikli bildirim fallback'i devrededir.
5. **Metadata Politikası:** 7 dilde başlıklar ≤30 karakter, kısa açıklamalar ≤80 karakter; `"Free"`, `"No Ads"`, `"Best"`, `"#1"`, emoji ve ALL CAPS içermez ([docs/store-listing.md](store-listing.md)).
6. **16 KB Sayfa Hizalama & R8:** `.github/workflows/apk.yml` CI kapısında `zipalign -P 16`, `readelf` 16 KB LOAD ve `minifyEnabled true` + `shrinkResources true` aktif.
