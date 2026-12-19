# NeoWell Beslenme QA Denetimi #4 — NutriIntel, NutriUI, Kalori Hedefleri ve State Bağlantısı

**Kapsam:** `www/modules/nutrition/nutriintel.js`, `www/modules/nutrition/nutriui.js`, `www/main/01-core.js`, `www/main/04-sheets.js`, `www/main/03-screens.js`, `www/main/06-events.js`, `www/modules/nutrition/foods.js`, `www/modules/gym/index.js`, `www/modules/habits/index.js`, `www/modules/log/entries.js`, `www/modules/log/loglib.js`, `www/kernel/modules.js`, `scripts/boundary.test.js`.  
**Metodoloji:** Statik kod incelemesi + salt-okunur Node.js doğrulama ve uç durum stres testleri (hiçbir kaynak dosya değiştirilmemiştir).

---

## Yönetici Özeti (P0 / P1 / P2)

| Öncelik | Sayı | Öne Çıkan Bulgular |
| --- | --- | --- |
| **P0 (Kritik / Bozuk Özellik)** | **5** | 1) `nutriui.js` `ctxData()` içinde **6 yanlış state yolu** (`S.goals`, `S.gym.log`, `s.ok`, `Log` içinde `type:"sleep"`, `S.profile.sex`, `S.profile.wGoal/w`) — gerçek kullanıcı verileri hiç okunmuyor.<br>2) `NutriIntel.smartRecents()` öğün anahtarlarını `"b"/"l"/"d"/"s"` ile karşılaştırırken `LogLib.MEALS` `"breakfast"/"lunch"/"dinner"/"snack"` yazar — **"Bu saatte sık yediklerin" şeridi gerçek kayıtların neredeyse tamamı için boş (`[]`) döner.**<br>3) `NutriIntel.synthesizeMeal()` içindeki `matchPct` formülünde **100× ölçekleme hatası** (`(kcalErr*55+proErr*45)*100`) — %99 isabetli öğün bile her zaman **`%40`** görünür.<br>4) `NutriUI` güvenlik freni (`risk().hard` / `kcalCount()`) ve `S.settings.hideNums` ayarını tamamen yok sayar (18 yaş altı / yeme bozukluğu / hamilelik veya sayıları gizle modunda kalori açığı/bütçesi gösterir).<br>5) `qualityAndBank()` Pazar günü / eksik kayıtlı haftada `balancedDaily` için **14.000 kcal** gibi gerçekdışı günlük hedef önerir. |
| **P1 (Yüksek / Yanlış Hesap veya Veri Kaybı)** | **7** | 1) `adaptiveTdee()` 3 tartıda orta ölçümü iki kez sayarak kilo hızını %50, TDEE'yi ~550 kcal hatalı hesaplar; aynı gün çoklu tartıları tekilleştirmez.<br>2) `waterRetentionCheck()` üst tarih sınırı koymadığı için tartıdan **sonraki** günlerin karbonhidratını toplayıp sahte su tutulumu uyarısı üretir.<br>3) `synthesizeMeal()` `remKcal: 0` / `remPro: 0` için `|| 450` / `|| 30` fallback yapar; 10–12 malzemede `leftK = Math.max(60, ...)` ve `min 20 g` yüzünden 150 kcal bütçede 556 kcal (3,7×) öğün üretir.<br>4) `synthesizeMeal()`, `NutriUI` (pantry & el porsiyonu) ve `smartRecents()` `fb` (lif), `sg`, `na` alanlarını düşürür — bu da Bugün ekranındaki Lif çubuğunu (`meals.every(e => e.fb != null)`) bozar.<br>5) `qualityAndBank()` `mealsWithPro` hesabını öğün toplamı yerine tekil yemek bazında (`e.p >= 12`) yapar ve `day` tanımsızsa `weekEaten = 0` döner.<br>6) `NutriUI.wireFoodSheet()` (`data-ni-rec`) `fday()` yerine `dayKey()` kullanır — kullanıcı yemek penceresinde "Dün" seçse bile bugüne ekler.<br>7) `04-sheets.js` (`goEntry`, `goFood`, `goNutrition`, `foodToast`, `goTpl`, `goMyDelete`, `sheetMissing`) ve `06-events.js` içinde **20+ çevrilmemiş (`T()` sarmalanmamış) kullanıcı metni** + `barcodeFind` içinde yanlış kapasite metni (`200` yerine `MYFOODS_MAX = 2000`). |
| **P2 (Orta / İyileştirme)** | **5** | 1) `satiety()` `0 kcal` / `null` için `score: 42, hours: 2.8`; `79→80 kcal` sınırında +23 puanlık ani sıçrama; saf zeytinyağı için `52 ("mid")`.<br>2) `NutriUI` `PANTRY_PRESETS` ve `HAND_PORTIONS` besin adlarında `FOOD_GLOBAL.name(f)` kullanmaz (TR dışı dillerde Türkçe kalır).<br>3) `addFoods()` döngü içinde her öğe için `add()` üzerinden `save()` çağırır (`N+1` yazma) ve `commit()`/hata geri alma kullanmaz.<br>4) `foodDetail()` yalnızca `p, c, f` düzenlemeye izin verir (`fb` düzenlenemez).<br>5) `nutriui.js:105` `#niclose` üzerinde gereksiz `data-g="closesheet"` (Gym click handler'a sızıntı) + `adaptiveTdee().suggestedGoal` ve `confidence` alanlarının UI'da kullanılmaması + `goalMode` için `"gain"` dalının hiç üretilmemesi. |

---

## 1. Kritik State Şeması Denetimi (`nutriui.js` vs `01-core.js`, `gym`, `habits`)

`www/modules/nutrition/nutriui.js` içindeki `ctxData()` (satır 8–26), uygulamanın gerçek state şemasından (`www/main/01-core.js` satır 52–68 `DEF`, `www/modules/gym/index.js`, `www/modules/habits/index.js`, `www/modules/log/entries.js`) **neredeyse tamamen kopuk** alan adları okumaktadır.

| Satır (`nutriui.js`) | Okunan Hatalı Yol | Gerçek Şema / Doğru API | Etki | `boundary.test.js` Kuralı |
| --- | --- | --- | --- | --- |
| **L13** | `S.goals && S.goals.kcal` | `S.settings.kcal` (`01-core.js:53`) veya hareket bonusu dahil `kcalGoal(day)` (`entries.js:21`, `Modules.log.api`) | **`S.goals` tanımsız.** Kalori hedefi her zaman `2000` varsayılanına düşer; kullanıcının belirlediği hedef ve `moveKcalOn` bonusu hiç kullanılmaz. | `S.settings` (core) ve `kcalGoal` (`log.api`) serbesttir. |
| **L14** | `S.goals && S.goals.pro` | `S.settings.macroP` (`01-core.js:53`); `0` ise `Algo.protein(riskInput(weightNow()))` veya varsayılan | **`S.goals` tanımsız.** Protein hedefi her zaman `100 g` varsayılanına düşer. | `S.settings` serbesttir. |
| **L18–19** | `S.gym && Array.isArray(S.gym.log)` ve `s.ok` | `Gym.workouts()` (`gym/index.js:14`, `S.workouts`) ve set tamamlanma bayrağı **`s.done`** (`gym/index.js:3`, `exui.js:152`) | **`S.gym` tanımsız** ve set alanı `s.ok` değil `s.done`. `gymSets` **her zaman `0`** döner! Cross-module `"Antrenman günü"` tavsiyesi ve `waterRetentionCheck` `recentHeavyGym` bayrağı **hiç tetiklenmez**. | **DİKKAT:** `S.workouts` doğrudan okunursa `boundary.test.js` **FAIL** olur! Mutlaka `Gym.workouts()` kullanılmalıdır. |
| **L20–21** | `allLog.find(e=>e.type==="sleep"&&e.day===day)` ve `+sleepRec.v` | `Habits.sleep()` (`habits/index.js:17`, `S.sleep`), şema `{day, min, q}` — saat için **`r.min / 60`** (`habits/index.js:3`) | `01-core.js:75` `TYPES = ["water","weight","food","exercise","note","steps"]`; `Log.all()` içinde `"sleep"` tipi **yoktur**. `sleepHours` **her zaman `0`** döner! `"Kısa uyku koruması"` **hiç tetiklenmez**. | **DİKKAT:** `S.sleep` doğrudan okunursa `boundary.test.js` **FAIL** olur! Mutlaka `Habits.sleep()` kullanılmalıdır. |
| **L22** | `(Habits.fasting&&Habits.fasting())\|\|(Habits.fast&&Habits.fast().t0)` | `Habits.fasting()` (`ramNow()?.kind==="iftar"`) ve `Habits.fast().t0` (`S.fast.t0`) (`habits/index.js:17–18`) | **DOĞRU ÇALIŞIR.** Mevcut tek sağlam cross-module bağlantıdır. | `Habits.*` serbesttir. |
| **L23** | `S.profile && S.profile.sex` | `S.settings.sex` (`"m" \| "f" \| ""`, `01-core.js:53, 97`) | **`S.profile` tanımsız.** `sex` her zaman `""` olur; kadın kullanıcıda `adaptiveTdee` tabanı `1200` yerine `1500` uygulanır. | `S.settings` serbesttir. |
| **L24** | `S.profile.wGoal` ve `S.profile.w` | Hedef kilo: `S.settings.goalKg` (`01-core.js:53`); güncel kilo: `weights()` son değeri (`entries.js:23`, `Modules.log.api`) | **`S.profile` tanımsız.** `goalMode` **her zaman `"maintain"`** döner (`"lose"` ve `"gain"` hiç seçilmez; `adaptiveTdee` `suggestedGoal` hep `realTdee` olur). | `S.settings` ve `weights()` (`log.api`) serbesttir. |

**Ek `nutriui.js` Bağlantı Bulguları:**
- **P0 — Güvenlik Freni ve `hideNums` İhlali (`nutriui.js:48–107`):** `03-screens.js:45, 77, 95` ve `04-sheets.js:344`, `S.settings.hideNums === true` olduğunda tüm kalori/kilo sayılarını maskeler; `risk().hard.length > 0` (`kcalCount() === false` — 18 yaş altı, yeme bozukluğu, hamilelik, düşük BKİ) olduğunda kalan kalori geri sayımını kapatır. `NutriUI` bu iki kontrolü **hiç yapmaz**.
- **P1 — Negatif Kalan Bütçenin Gizlenmesi (`nutriui.js:25`):** `remK: Math.max(150, goalK - eatenK)` ve `remP: Math.max(15, goalP - eatenP)` nedeniyle kullanıcı günlük hedefini 500 kcal aşmış olsa bile UI `"Kalan bütçe: 150 kcal · 15 g P"` gösterir ve yeni öğün önerir.
- **P1 — `data-ni-rec` Seçili Günü Yok Sayar (`nutriui.js:41`):** `sheetFood()` içinde kullanıcı `#fday` ile geçmiş bir gün seçmiş olsa da `addFoods([r], dayKey(), r.text)` her zaman bugüne (`dayKey()`) yazar (`06-events.js:46` doğru biçimde `fday()` kullanır).
- **P2 — Gereksiz `data-g="closesheet"` (`nutriui.js:105`):** `#niclose` düğmesinde hem `cl.onclick = () => closeSheet()` (`L111`) hem `data-g="closesheet"` vardır; tıklama `06-events.js:15` üzerinden `Gym`'in `gClick` işleyicisine de düşer.

---

## 2. `PANTRY_PRESETS` (12) ve `HAND_PORTIONS` (6) Eşleşme Denetimi (`foods.js`)

`www/modules/nutrition/foods.js` içindeki **949 besin** ile Node.js üzerinden birebir doğrulama yapılmıştır.

### 2.1 `NutriIntel.PANTRY_PRESETS` (12/12 Eşleşti)

| # | Preset Adı | `FOODS` Eşleşmesi | 100 g Değerleri (`k / p / c / f / fb`) | Not |
| --- | --- | --- | --- | --- |
| 1 | `Haşlanmış yumurta` | Tam eşleşme | `155 / 13 / 1.1 / 11 / —` | OK |
| 2 | `Izgara tavuk göğsü` | Tam eşleşme | `160 / 31 / 0 / 3.6 / —` | OK |
| 3 | `Süzme yoğurt (az yağlı)` | Tam eşleşme | `73 / 9.95 / 3.94 / 1.92 / 0` | OK |
| 4 | `Yulaf (çiğ)` | Tam eşleşme | `379 / 13.15 / 67.7 / 6.52 / 10.1` | `fb: 10.1` `synthesizeMeal`'de düşürülüyor |
| 5 | `Ton balığı (taze, pişmiş)` | Tam eşleşme | `184 / 29.91 / 0 / 6.28 / 0` | OK |
| 6 | `Lor peyniri` | Tam eşleşme | `103 / 9.4 / 3.1 / 6 / —` | OK |
| 7 | `Pirinç pilavı` | Tam eşleşme | `148 / 2.5 / 28.1 / 2.5 / 0.5` | `fb: 0.5` düşürülüyor |
| 8 | `Bulgur pilavı` | Tam eşleşme | `139 / 4 / 24.5 / 3.7 / 4.1` | `fb: 4.1` düşürülüyor |
| 9 | `Avokado` | Tam eşleşme | `160 / 2 / 8.53 / 14.66 / 6.7` | `fb: 6.7` düşürülüyor |
| 10 | `Muz` | Tam eşleşme | `89 / 1.1 / 23 / 0.3 / —` | OK |
| 11 | `Badem (kavrulmuş)` | Tam eşleşme | `598 / 21 / 21 / 52.5 / 10.9` | `fb: 10.9` düşürülüyor |
| 12 | `Kırmızı mercimek (çiğ)` | Tam eşleşme | `358 / 23.91 / 63.1 / 2.17 / 10.8` | `fb: 10.8` düşürülüyor |

### 2.2 `NutriIntel.HAND_PORTIONS` (6/6 Eşleşti)

| # | ID | `hint` (`x.n === h.hint`) | Gram | `FOODS` Eşleşmesi | Not |
| --- | --- | --- | --- | --- | --- |
| 1 | `palm` | `Izgara tavuk göğsü` | 120 g | Tam eşleşme | `fb/sg/na` eklenmiyor |
| 2 | `fist` | `Pirinç pilavı` | 150 g | Tam eşleşme | `fb: 0.5` düşürülüyor |
| 3 | `cup` | `Yoğurt (yarım yağlı)` | 200 g | Tam eşleşme | `fb/sg/na` düşürülüyor |
| 4 | `handful` | `Badem (kavrulmuş)` | 30 g | Tam eşleşme | `fb: 10.9` düşürülüyor |
| 5 | `thumb` | `Zeytinyağı` | 12 g | Tam eşleşme | OK |
| 6 | `slice` | `Beyaz peynir` | 30 g | Tam eşleşme | `fb/sg/na` düşürülüyor |

**Özet:** İsim eşleşmesi açısından **18/18 kusursuz**; ancak hem `synthesizeMeal` hem `HAND_PORTIONS` ekleme yolu (`nutriui.js:135, 144`) `fb, sg, na` alanlarını taşımadığı için:
1. Lifli pantry öğünlerinde `satiety()` lif bonusunu (+20 puana kadar) kaybeder (ör. 300 kcal / 15 g P / 12 g lif öğün `83` yerine `63` puan alır).
2. Günlük kayda `fb: undefined` olarak girer ve `03-screens.js:83` (`meals.every(e => e.fb != null)`) koşulunu kırarak Bugün ekranındaki **Lif barını gizler**.

---

## 3. `NutriIntel` 6 Sütun Matematik ve Uç Durum Stres Testi

Tüm 6 sütun doğrudan Node.js ile uç girdilerde test edilmiştir:

### Sütun 1 — `satiety(item)` (`nutriintel.js:15–34`)
- **P2 — `0 kcal` / `null` / `{}` / `NaN`:** `k = Math.max(1, 0) = 1` alınır, `score: 42, hours: 2.8` döner (0 kalorinin 2,8 saat tok tuttuğunu söyler).
- **P2 — `0 kcal` + makro (ör. `{k:0, p:20, fb:10}`):** `k=1`'e bölündüğü için `proPct=80` olur; `k<80` tavanıyla `score: 55 ("mid"), hours: 3.3` döner.
- **P2 — `79 → 80 kcal` Süreksizliği:** `{k:79, p:19}` → `score: 55` iken `{k:80, p:20}` → `score: 78` (1 kcal farkla +23 puan sıçrama).
- **P2 — Saf Yağ (884 kcal, 100 g yağ):** `score: 52 ("mid"), hours: 3.6` (saf zeytinyağına "orta tokluk, 3,6 saat" verir).

### Sütun 2 — `crossModuleAdvice(opts)` (`nutriintel.js:37–57`)
- Fonksiyonun kendi mantığı temiz ve crash-free (`empty -> []`, sınırlar `sets >= 8`, `0 < sleepH < 6`, `fasting`, `remPro >= 30`).
- Ancak Bölüm 1'deki state şeması hataları yüzünden `gym` ve `sleep` dalları uygulamada **hiç tetiklenemiyor**; ayrıca `extraPro: 20` alanı UI tarafından hiç kullanılmıyor.

### Sütun 3 — `adaptiveTdee(opts)` & `waterRetentionCheck(opts)` (`nutriintel.js:66–130`)
- **P1 — 3 Tartıda %50 Hata (`nutriintel.js:95–96`):**
  - Test: 14 gün boyunca günde `2000 kcal`, tartılar `Jun 1: 82 kg`, `Jun 8: 81 kg`, `Jun 15: 80 kg` (gerçek değişim `-1.0 kg/hafta`, gerçek TDEE `3100 kcal`).
  - Kod: `firstAvg = (ws[0].v + ws[1].v)/2 = 81.5`, `lastAvg = (ws[2].v + ws[1].v)/2 = 80.5` → `ws[1]` iki uca da girer, `kgDiff = -1.0` (gerçeğin yarısı!), `span = 14`.
  - Çıktı: `weeklyKgDelta: -0.5`, **`realTdee: 2550`** (**550 kcal hata!**). 4+ tartıda da uç ortalamaların orta tarihleri yerine `ws[n-1] - ws[0]` aralığı kullanıldığı için sistematik düşük tahmin oluşur.
- **P1 — Aynı Gün Çoklu Tartı Tekilleştirilmiyor (`nutriintel.js:89–91, 111`):** Aynı güne girilen 3 tartı `ws.length >= 3` eşiğini geçer (`span = Math.max(7, 0) = 7`). `entries.js:23` (`weights()`) gibi gün bazında tekilleştirme yapılmalıdır.
- **P1 — `waterRetentionCheck` Üst Tarih Sınırı Eksik (`nutriintel.js:118`):**
  - Kod: `dayNum(e.day) >= dayNum(latest.day) - 2` (üst sınır `<= dayNum(latest.day)` yok!).
  - Test: Son tartı `2026-06-03` (+0.6 kg), yemek kaydı `2026-06-10` (7 gün **sonra**, 500 g karb) → `likely: true` döndü!

### Sütun 4 — `synthesizeMeal(opts)` (`nutriintel.js:139–183`)
- **P0 — `matchPct` 100× Ölçekleme Hatası (`nutriintel.js:180`):**
  - Kod: `const matchPct = Math.round(clamp(100 - (kcalErr*55 + proErr*45)*100, 40, 99));`
  - `kcalErr*55 + proErr*45` zaten 0–100 ölçeğindeyken `*100` ile çarpıldığı için **%1 hata bile `100` puan düşürür**.
  - Stres testindeki **7 senaryonun tamamı** (`438/400 kcal, 34.9/30 g P` dahil) `matchPct: 40` döndü! Doğrusu: `100 - (kcalErr*55 + proErr*45)` olmalıdır (veya `kcalErr*55 + proErr*45` yerine `kcalErr*0.55 + proErr*0.45` ile `*100`).
- **P1 — `remKcal: 0` / `remPro: 0` Falsy Fallback (`nutriintel.js:143–144`):**
  - `+(o.remKcal) || 450` nedeniyle `0` geçildiğinde `150`'ye clamp edilmek yerine `450 kcal` hedefler (aynı şekilde `remPro: 0` → `30 g`).
- **P1 — Çoklu Malzemede Bütçe Patlaması (`nutriintel.js:167, 171`):**
  - 12 malzeme + `remKcal: 150` senaryosunda her öğe en az `20 g` alır ve `leftK = Math.max(60, leftK - k)` yüzünden son öğe (`Muz`) `70 g` (`62 kcal`) alır → **`totK: 556 kcal`** (bütçenin **3,7 katı**!).
- **P2 — Yalnızca Yağ Pantry (`Zeytinyağı`, `600 kcal`):** `capG = 40` ile `40 g` (`354 kcal, 0 g P, 40 g F`), `satiety: 52 ("mid")`, `matchPct: 40`.

### Sütun 5 — `smartRecents(foodLog, hour, todayDay, max)` (`nutriintel.js:195–220`)
- **P0 — Öğün Anahtarı Uyumsuzluğu (`nutriintel.js:195–212` vs `loglib.js:95`):**
  - `slotOf(hour)` `"b" | "l" | "d" | "s"` döndürür.
  - `LogLib.MEALS` (`loglib.js:95`) tüm gerçek yemek kayıtlarına `e.meal = "breakfast" | "lunch" | "dinner" | "snack"` yazar.
  - `L211–212`: `const eslot = e.meal || slotOf(...); if (eslot !== slot) continue;` → `e.meal` dolu olan **hiçbir gerçek kayıt eşleşmez**!
  - Doğrulama testi: `meal: "breakfast"` olan 2 kayıt elendi, yalnızca `meal` alanı olmayan sahte kayıt döndü.
  - Ek olarak dönen nesne `meal: "b"` taşır ve `fb, sg, na, lo, hi` alanlarını kopyalamaz (`L214, L216`). Ayrıca `slotOf` akşam bitişi `22:00` iken `LogLib.mealOf` `21:00` kullanır.

### Sütun 6 — `qualityAndBank(opts)` (`nutriintel.js:223–269`)
- **P0 — Pazar / Eksik Kayıtlı Haftada Aşırı `balancedDaily` (`nutriintel.js:257–260`):**
  - Hafta başı Pazartesi (`dow = (getUTCDay()+6)%7`) doğru hesaplanır; ancak boş veya eksik kayıtlı günlerde `weekEaten` 0 kaldığı için Pazar günü (`daysLeft = 1`) boş haftada **`balancedDaily: 14000 kcal`**, 2 gün kayıtlı haftada **`balancedDaily: 9500 kcal`** önerir! Haftalık banka yalnız geçmiş günlerde yemek kaydı olan günlerin farkını devretmeli (kayıtsız günleri `0 kcal` saymamalı) ve güvenli üst tavan uygulamalıdır.
- **P1 — `mealsWithPro` Tekil Öğe Hatası (`nutriintel.js:237`):**
  - `todayItems.filter(e => (+e.p || 0) >= 12)` tekil kayıtları filtreler; kahvaltıda `8 g` + `8 g` = `16 g` protein yiyen kullanıcıda `mealsWithPro = 0` (`distScore = 0/20`) hesaplanır. Öğün bazında (`meal`) toplanıp `>= 12 g` kontrol edilmelidir.
- **P1 — `day` Parametresi Boşsa `todayN = 0` (`nutriintel.js:247–249`):**
  - `L247` `day` yoksa bugüne fallback yapar ama `L249` `dayNum(day)` çağırıp `0` alır → `weekEaten` her zaman `0` olur.

---

## 4. Yemek Giriş Penceresi (`04-sheets.js`), Makro Yayılımı, Geri Alma ve i18n Denetimi

### 4.1 `sheetFood`, `addFoods`, `foodDetail` ve Makro Yayılımı
- **`addFoods` (`04-sheets.js:113–117`):**
  - `copyNutr(s, e)` (`loglib.js:6`) `NUTR = ["p","c","f","fb","sg","na"]` alanlarının tamamını taşır; yani `addFoods` kendisi makro düşürmez. Makro kaybı çağıran taraftadır (`nutriui.js:135, 144` ve `nutriintel.js:214–216`).
  - **Geri alma (Undo):** `()=>{Log.remove(e=>ids.includes(e.id));if(undo)undo();save();render()}` toplu eklenen tüm `ids` kayıtlarını geri alır; `undoLast()` ile uyumludur.
  - **P2 — `N+1` `save()` ve `commit()` Eksikliği:** `add()` her çağrıda `save()` çalıştırır (`entries.js:8`), ardından `addFoods` bir kez daha `save()` çağırır. Depolama doluysa `addFoods` geri alma yapmadan sheet'i kapatır (oysa `goEntry` `L233` `commit()` kullanır).
- **`foodDetail` (`04-sheets.js:170–175`) & `goEntry` (`L214–226`):**
  - `p, c, f` düzenlenebilir; kalori değişirse `lo, hi` silinir (`L226`), `fb, sg, na` korunur (`{...e}` kopyası). Ancak `fb` (lif) eksikse kullanıcı `foodDetail` üzerinden tamamlayamaz (P2).
- **P1 — Yanlış Kapasite Metni (`04-sheets.js:325`):**
  - `barcodeFind`: `"Besin listen dolu (en çok 200)..."` yazar; oysa `01-core.js:151` `MYFOODS_MAX = 2000` olarak tanımlıdır.

### 4.2 i18n (`T()`) Denetimi
- **`NutriUI` & `NutriIntel` Sözlük Kapsamı:** `nutriui.js` içindeki **31 `_t()` anahtarı** ve `nutriintel.js` içindeki **25 dinamik metnin tamamı** `www/kernel/i18n-en.js` / `i18n-global.js` içinde mevcuttur.
  - **Eksik (P2):** `nutriui.js` satır `55, 59, 92, 135, 144` besin adlarını `FOOD_GLOBAL.name(f)` yerine ham Türkçe (`n`, `h.hint`, `f.n`) gösterir.
- **P1 — `04-sheets.js` & `06-events.js` İçindeki Eksik `T()` Sarmalayıcıları:**
  - `04-sheets.js:179` (`sheetMissing`): `NLBL[k]` `T(NLBL[k])` ile sarılmamış (`foodDetail` `L172`'de sarılı).
  - `04-sheets.js:203, 204, 207, 208, 212, 216, 217, 218, 223, 227, 235` (`goEntry`): **11 doğrulama hatası, onay penceresi ve `"Kayıt güncellendi"` toast'u** `T()` olmadan yazılmış.
  - `04-sheets.js:243, 245` (`goTpl`): `"Öğün"` ve `"Şablona bir ad yaz"` `T()` eksik.
  - `04-sheets.js:329` (`goMyDelete`): `"Besin listenden silindi"` `T()` eksik.
  - `04-sheets.js:332` (`goNutrition`): `"Miktarı 0,1 ile 20 arasında yaz"` `T()` eksik (`L281`'de sarılı).
  - `04-sheets.js:344` (`foodToast`): `` `Kaydedildi. ${...} ${Math.round(top)} / ${g} kcal` `` ve `"Yemek kaydedildi"` **her iki dalda da `T()` eksik** (her yemek kaydında görünür!).
  - `04-sheets.js:348, 349, 350` (`goFood`): 3 doğrulama hatası `T()` eksik.
  - `06-events.js:46, 49, 52, 53`: `${x.text} eklendi`, `"En fazla 20 favori"`, `${t.n}: ${t.items.length} yemek eklendi`, `"Şablon silinsin mi?"` `T()` eksik.

### 4.3 `scripts/boundary.test.js` Risk Analizi
- Mevcut durumda `node scripts/boundary.test.js` **PASS** geçmektedir.
- **Kritik Düzeltme Kuralı:** `nutriui.js` (`www/modules/nutrition/`) düzeltilirken:
  - `S.workouts` veya `S.sleep` **ASLA** doğrudan okunmamalıdır (`boundary.test.js` `keyOwner` kontrolünü kırar). Bunun yerine **`Gym.workouts()`** ve **`Habits.sleep()`** çağrılmalıdır.
  - `S.settings.*` (core) ve `Modules.log.api` içindeki `kcalGoal(day)`, `weights()` doğrudan kullanılabilir.
  - `data-g="closesheet"` kaldırılarak `gym` modülüne gereksiz olay bağlantısı kesilmelidir.
