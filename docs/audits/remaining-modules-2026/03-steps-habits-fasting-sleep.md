# Bağımsız QA Denetim Raporu #3: Adım, Health Connect, Alışkanlıklar, Su/Kafein, Oruç, Uyku ve Bugün/İçgörü

**Denetim Tarihi:** 2026-12-19  
**Kapsam:**  
- [stepsui.js](file:///d:/PROJECT/NeoWell/www/modules/motion/stepsui.js), [motionlib.js](file:///d:/PROJECT/NeoWell/www/modules/motion/motionlib.js), [StepCounterPlugin.java](file:///d:/PROJECT/NeoWell/assets/android/StepCounterPlugin.java), [HealthPlugin.java](file:///d:/PROJECT/NeoWell/assets/android/HealthPlugin.java)
- [habitlib.js](file:///d:/PROJECT/NeoWell/www/modules/habits/habitlib.js), [habitui.js](file:///d:/PROJECT/NeoWell/www/modules/habits/habitui.js)
- [weeklylib.js](file:///d:/PROJECT/NeoWell/www/modules/insights/weeklylib.js), [weeklyui.js](file:///d:/PROJECT/NeoWell/www/modules/insights/weeklyui.js), [sharecard.js](file:///d:/PROJECT/NeoWell/www/modules/insights/sharecard.js)
- [03-screens.js](file:///d:/PROJECT/NeoWell/www/main/03-screens.js) (Bugün & Trend)

---

## Yönetici Özeti (2 P0, 4 P1, 2 P2)

| Öncelik | Sayı | Özet |
|---|---:|---|
| **P0 (Kritik)** | 2 | 1) `stepsui.js:65` 8 günden sonra **bugünün saatlik adımlarını siliyor** (`.slice(0,8)` yerine `.slice(-8)` olmalı).<br>2) `sharecard.js:76-77` tanımsız `Algo.PAGE.c.soft`/`line` kullanıyor + `weeklyui.js:12-18` `hideNums` modunda kalori ortalamalarını gizlemiyor. |
| **P1 (Yüksek)** | 4 | 3) `habitui.js:59` `reminders.find(...)` null kontrolsüz çökme riski.<br>4) `habitlib.js:56` özel alışkanlık `id` çakışması.<br>5) `stepsui.js`, `habitui.js` (tüm `fastTodo` kartı!) ve `weeklyui.js` içinde yaygın `T()` eksikliği.<br>6) `stepsui.js:150` `hideNums` modunda `Yaklaşık enerji (kcal)` sızdırıyor + `sharecard.js:16,113` `"water"`/`"mineral"` içeceklerini saymıyor. |
| **P2 (Orta/Düşük)** | 2 | 7) `habitlib.js` uyku kaydı günde 1 kayıtla sınırlı ve <60 dk kestirme kaydedilemiyor.<br>8) `weeklylib.js:49,95` sabit `"tr-TR"` yerel ayarı ve sabit Türkçe gün kısaltmaları. |

---

## P0 (Kritik) Bulgular

### P0-1: `stepsSync()` 8 Günden Sonra Bugünün Saatlik Adımlarını Siliyor
- **Konum:** [stepsui.js:65-66](file:///d:/PROJECT/NeoWell/www/modules/motion/stepsui.js#L65-L66)
- **Kod:** `const hk=Object.keys(hh).sort().slice(0,8);`
- **Kök Neden & Kanıt:** Tarih anahtarları (`YYYY-MM-DD`) artan sırada sıralanıp `.slice(0,8)` alındığı için **en eski 8 gün tutuluyor, en yeni günler (bugün dahil) siliniyor**. 10 günlük `hh` nesnesinde Node doğrulaması: `.slice(0,8)` `2026-12-01..08` aralığını tutup `09` ve `10` (bugün) kayıtlarını siliyor.
- **Önerilen Düzeltme:** `.slice(-8)` yapılmalı.

### P0-2: `ShareCard` Tanımsız Canvas Renkleri + `weekCompareCard()` `hideNums` Bypass
- **Konum:** [sharecard.js:76-77](file:///d:/PROJECT/NeoWell/www/modules/insights/sharecard.js#L76-L77), [weeklyui.js:12-18](file:///d:/PROJECT/NeoWell/www/modules/insights/weeklyui.js#L12-L18), [03-screens.js:181](file:///d:/PROJECT/NeoWell/www/main/03-screens.js#L181)
- **Kanıt:** `Algo.PAGE.c` anahtarları `['bg','ink','mut','frame','rule','band','prim','water']` şeklindedir; `P.soft` ve `P.line` `undefined`'dır. Ayrıca `weekCompareCard()` fonksiyonu `mask`/`S.settings.hideNums` parametresini almadığı için Trend ekranında sayılar gizliyken bile geçen hafta ve bu haftanın ortalama kalorisini açıkça gösterir.
- **Önerilen Düzeltme:** `ShareCard` içinde `P.band` ve `P.frame` kullanılmalı; `weekCompareCard(mask)` `mask` true iken değerleri `"•••"` olarak maskelemelidir.

---

## P1 (Yüksek) Bulgular

1. **[habitui.js:59](file:///d:/PROJECT/NeoWell/www/modules/habits/habitui.js#L59):** `st.reminders.find(r=>r.id===FAST_REMINDER).on=false` satırında `find(...)` `undefined` dönerse `TypeError` fırlatır. (`const rem=...; if(rem)rem.on=false;` olmalı.)
2. **[habitlib.js:56](file:///d:/PROJECT/NeoWell/www/modules/habits/habitlib.js#L56):** Özel alışkanlık `id` çakışma yedeği `h${out.length+1}`, önceki bir öğe zaten `"h2"` id'sine sahipse çakışır (`while(ids.has(id))` ile benzersizleştirilmeli).
3. **Yaygın `T()` Eksikliği:**
   - [habitui.js:27-29, 43-46, 56, 67, 131-132, 140](file:///d:/PROJECT/NeoWell/www/modules/habits/habitui.js#L27-L29): Bugün ekranındaki tüm Oruç kartı (`Oruç`, `geçti`, `Hedef doldu`, `kaldı`, `Orucu bitir`, `Orucu başlat`, `Hekimime danıştım`) ve toast'lar `T()` olmadan sabit Türkçe.
   - [stepsui.js:9-15, 98-99, 176-180](file:///d:/PROJECT/NeoWell/www/modules/motion/stepsui.js#L9-L15): `stepCard` (`Adım`, `sayılar gizli`, `Hedef tamam`, `adım kaldı`), `stepsStatus`, `stepsFreshText` ve `stepsOpen` toast'ları `T()` olmadan sabit Türkçe.
   - [weeklyui.js:5-8](file:///d:/PROJECT/NeoWell/www/modules/insights/weeklyui.js#L5-L8): PDF toast ve başlıkları `T()` ile sarılmamış.
4. **[stepsui.js:150](file:///d:/PROJECT/NeoWell/www/modules/motion/stepsui.js#L150) & [sharecard.js:16, 113](file:///d:/PROJECT/NeoWell/www/modules/insights/sharecard.js#L16):** `viewSteps` `hideNums` açıkken `Yaklaşık enerji (kcal)` kartını hâlâ gösteriyor; `ShareCard` su sayımında `e.dr==="water"||e.dr==="mineral"` kayıtlarını atlıyor (`WeeklyLib.isWater` ile tutarsız).

---

## P2 (Orta/Düşük) Bulgular
1. **[habitlib.js:26-29, 36-39](file:///d:/PROJECT/NeoWell/www/modules/habits/habitlib.js#L26-L29):** Uyku kaydı günde 1 kayıtla sınırlı (`perDay`) ve en az 60 dk şartı nedeniyle kısa kestirme (nap) eklenemiyor / ana uykuyu eziyor.
2. **[weeklylib.js:49, 95](file:///d:/PROJECT/NeoWell/www/modules/insights/weeklylib.js#L49):** Sayı biçimlendirmede sabit `"tr-TR"` ve PDF tablosunda sabit Türkçe gün kısaltmaları kullanılıyor.

---

## Doğrulanan Güçlü Yönler
- **Bugün & Güvenlik Freni (`03-screens.js:45, 76-77, 92, 142`):** Düşük BMI / 18 yaş altı / yeme bozukluğu freni (`kcalCount()`) ve `hideNums` ana halkalarda tutarlı çalışıyor.
- **Health Connect & StepCounter (`StepCounterPlugin.java`, `HealthPlugin.java`):** Salt-okunur Health Connect, Android 14+ izin ayrımı, telefon+saat çift sayım önleme (`Math.max(ph, hc)` veya `stepSource==="watch"`) ve `stepsRecompute()` sağlam.
- **XSS:** `habitui.js`, `stepsui.js`, `03-screens.js` kullanıcı notlarını ve alışkanlık adlarını `esc()` ile koruyor.
