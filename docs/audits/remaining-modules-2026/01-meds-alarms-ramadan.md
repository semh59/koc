# Bağımsız QA Denetim Raporu #1: İlaçlar, Alarmlar ve Ramazan Modu

**Tarih:** 2026-12-19  
**Denetçi:** Independent QA Auditor #1 (Meds, Alarms & Ramadan)  
**Kapsam:** `www/modules/meds/*`, `www/modules/habits/ramadanlib.js`, `www/modules/habits/ramadanui.js`, `www/main/05-notifications.js`, `www/modules/log/quickui.js`, `assets/android/{MedWakePlugin,MedWakeReceiver,AlarmActivity,Alarms,QuickLogPlugin,QuickMath,MainActivity,LockText}.java`, `scripts/patch-android.js`, `www/kernel/i18n*.js`  
**Mod:** Salt-okunur kod denetimi + Node.js VM sınır durum doğrulaması

---

## Yönetici Özeti

Mevcut 14 ilgili test paketi (`med.test.js`, `alarm.test.js`, `ramadan*.test.js`, `medfix*.test.js`, `meds2/3.test.js`, `medclean.test.js`, `android.test.js`, `i18n.test.js`) başarıyla geçmiştir (exit code `0`). Ancak derinlemesine kod incelemesi ve Node.js VM sınır durum testleri sonucunda mevcut testlerin yakalamadığı **2 adet P0 (Kritik)**, **4 adet P1 (Yüksek)** ve **6 adet P2 (Orta/Düşük)** bulgu tespit edilmiştir.

**Non-SaMD Uyumluluk Durumu:** **Uyumlu.** İlaç ve Ramazan modüllerinde tıbbi tavsiye, tanı, doz önerisi veya ilaç etkileşimi iddiası bulunmamaktadır. Açık sorumluluk reddi metinleri (`medui.js:21,254,286`, `medlib.js:202`, `ramadanui.js:98,103-104`, `medui.js:179,198`) ve risk freni (`risk().block`) doğru biçimde uygulanmıştır.

| Öncelik | Sayı | Özet |
| :--- | :---: | :--- |
| **P0 (Kritik)** | 2 | İlaç adıyla Stored XSS (`medui.js:94, 422`); `EARLY_MS` erken alarm dokunuşunda dozun yanlış güne yazılması/düşmesi (`medlib.js:312-315`) |
| **P1 (Yüksek)** | 4 | Gruplanmış ilaçlarda tek doz işaretlenince diğer alınmamış dozların tekrar bildirimlerinin iptali; uygulama içi işaretlemede snooze alarmının iptal edilmemesi; 7 dil i18n eksikleri (`en` eksik anahtarlar + yaygın `T()` dışı Türkçe + hardcoded Java metinleri); `dayStart > 0` iken `ramSkip` gün uyumsuzluğu |
| **P2 (Orta/Düşük)** | 6 | `keepToday` köprüsünün `on:false`/doz/bitiş değişikliklerini bugün için ezmesi; `medRamRedo` geri al butonunun tüm Ramazan kaydırmasını silmesi; `im < 00:30` negatif saat üretimi; `timesGlobal` ölü kod/TR kilidi; `WAKE_LOCK` manifest beyanı & `wipe()` test alarmı temizliği; PRN aynı dakika çift kayıt ve `k=0` stok uyarısı |

---

## P0 (Kritik) Bulgular

### P0-1: Stored XSS — İlaç Adı HTML ve Öznitelik Bağlamında Kaçışsız (`esc()` olmadan) İşleniyor
- **Dosya / Satır:**
  - [medui.js](file:///d:/PROJECT/NeoWell/www/modules/meds/medui.js#L94) (`medRows`)
  - [medui.js](file:///d:/PROJECT/NeoWell/www/modules/meds/medui.js#L422) (`medAtSheet`)
- **Sorun:**
  1. `medui.js:422` (`medAtSheet`):
     ```js
     openSheet(`<h3>${T("Alınan saati düzenle")}</h3><p class="mut sm">${T`${m.n}, ${slot} dozu, ${fd(day)}`}</p>...`);
     ```
     `m.n` doğrudan `openSheet()` (`#sheet.innerHTML`) içine yazılmaktadır. `MedLib.cleanMeds` ilaç adında HTML karakterlerini temizlemez (yalnızca `.trim().slice(0, 60)` uygular). Yedek/CSV içe aktarma veya kullanıcı girişiyle `<img src=x onerror=alert(1)>` adı taşıyan bir ilacın alınan saatini düzenleme ekranı açıldığında WebView içinde keyfi JavaScript çalışır.
  2. `medui.js:94` (`medRows`):
     ```js
     aria-label="${r?.at?T`${m.n}: alındı ${r.at}, saati değiştir`:T`${m.n}${wh}: alındı, saat ekle`}"
     ```
     `m.n` kaçışlanmadığı için `"` içeren ilaç adı (`A" onmouseover="alert(1)`) öznitelik dışına çıkar (attribute breakout XSS) ve doz "alındı" durumuna geçtiği anda DOM'a enjekte olur.
- **Kanıt (Node.js VM Çıktısı):**
  ```text
  XSS med name after cleanMeds: <img src=x onerror=alert(1)>
  medAtSheet raw HTML: <p class="mut sm"><img src=x onerror=alert(1)>, 08:00 dozu, 10 Haz</p>
  medRows aria-label raw HTML: aria-label="A" onmouseover="alert(1): alındı 08:00, saati değiştir"
  ```
- **Önerilen Düzeltme:**
  - `medui.js:94` içinde `esc(m.n)` kullan (veya tüm `aria-label` değerini `esc(...)` ile sar).
  - `medui.js:422` içinde `${esc(T`${m.n}, ${slot} dozu, ${fd(day)}`)}` veya `${T`${esc(m.n)}, ${slot} dozu, ${fd(day)}`}` kullan.

---

### P0-2: Erken Çalan Alarmda (`EARLY_MS = 5000 ms`) Kilit Ekranı / Bildirim Dokunuşunun Dozu Yanlış Güne Yazması veya Sessizce Kaybetmesi
- **Dosya / Satır:**
  - [medlib.js](file:///d:/PROJECT/NeoWell/www/modules/meds/medlib.js#L312-L315) (`dayForTap`)
  - [medui.js](file:///d:/PROJECT/NeoWell/www/modules/meds/medui.js#L440-L443) (`medIngest`)
  - [AlarmActivity.java](file:///d:/PROJECT/NeoWell/assets/android/AlarmActivity.java#L82) & [MedWakeReceiver.java](file:///d:/PROJECT/NeoWell/assets/android/MedWakeReceiver.java#L32)
- **Sorun:**
  Android `AlarmManager` alarmları planlanan dakikadan birkaç saniye önce tetikleyebilir; bu nedenle `MedWakeReceiver.EARLY_MS = 5000` tanımlanmış ve `AlarmActivity.due()` (`QuickMath.alarmDue`) planlı saatten 5 sn öncesine kadar dozu ekranda gösterir. Ancak kullanıcı `08:00` dozu için `07:59:57`'de "Aldım" düğmesine dokunduğunda `medIngest` → `MedLib.dayForTap("08:00", tapMs)` çağrılır:
  ```js
  return sm > d.getHours()*60 + d.getMinutes() ? addDay(key(d), -1) : key(d);
  ```
  `480 > 479` olduğundan fonksiyon **dünü (`2026-06-09`)** döndürür:
  - Dünün `08:00` dozu zaten alınmışsa `medIngest` (`if(MedLib.statusOf(...)) continue`) dokunuşu **sessizce düşürür**; ancak `QuickLogPlugin.recordMed` bu sırada tekrar bildirimlerini (`+10/+20 dk`) ve `MedWakeReceiver` doz kaydını zaten silmiştir — kullanıcı ilacı aldığını sanır ama bugünün dozu kaydedilmez.
  - Dünün `08:00` dozu alınmamışsa yanlışlıkla dünün dozu işaretlenir.
  - Aralıklı/haftalık ilaç dün aktif değilse `miss++` ile dokunuş düşer.
  - Gece yarısı `00:00` dozu `23:59:57`'de işaretlendiğinde de aynı hata tekrarlanır (`2026-06-09` yerine `2026-06-10` olmalı).
- **Kanıt (Node.js VM Çıktısı):**
  ```text
  { tapAt: '2026-06-10 07:59:57', slot: '08:00', dayForTap: '2026-06-09', expected: '2026-06-10' }
  { tapAt: '2026-06-09 23:59:57', slot: '00:00', dayForTap: '2026-06-09', expected: '2026-06-10' }
  Early tap at 2026-06-10 07:59:57 -> dayForTap: 2026-06-09 alreadyMarked: true today 08:00 logged: false
  ```
- **Önerilen Düzeltme:**
  - `MedLib.dayForTap(slot, tapMs)` içinde `EARLY_MS` (veya 1–5 dk erken çalma) toleransı ekle: `tapMs` yerine `tapMs + 60000` (veya `AlarmLib.AHEAD` ile uyumlu 5 dk) üzerinden gün karşılaştırması yap; daha sağlam çözüm olarak `QuickLogPlugin` kuyruğunda dozun planlı `at` zaman damgasını taşıyıp `medIngest`'te doğrudan bu günü kullan.

---

## P1 (Yüksek) Bulgular

### P1-1: Aynı Dakikadaki Gruplanmış İlaçlarda Kilit Ekranından Tek Doz İşaretlenince Diğer Alınmamış İlaçların Bildirim ve Tekrar Alarmlarının İptal Edilmesi
- **Dosya / Satır:**
  - [medlib.js](file:///d:/PROJECT/NeoWell/www/modules/meds/medlib.js#L274-L280), [medlib.js](file:///d:/PROJECT/NeoWell/www/modules/meds/medlib.js#L323-L329) (`wakeDoses`)
  - [AlarmActivity.java](file:///d:/PROJECT/NeoWell/assets/android/AlarmActivity.java#L156), [AlarmActivity.java](file:///d:/PROJECT/NeoWell/assets/android/AlarmActivity.java#L195-L199)
  - [QuickLogPlugin.java](file:///d:/PROJECT/NeoWell/assets/android/QuickLogPlugin.java#L64-L81) (`recordMed`, `cancelSiblings`)
- **Sorun:**
  Aynı dakikada (ör. `08:00`) iki ilaç (Aspirin + Metformin) olduğunda `MedLib.notifications` bunları tek bildirimde (`id = 1001000`, `extra.g = "1_0800,2_0800"`) birleştirir ve `MedLib.wakeDoses` her iki doza da aynı `nid: 1001000` değerini atar. Kullanıcı `AlarmActivity` üzerinde yalnızca Aspirin için "Aldım" dediğinde `QuickLogPlugin.recordMed` → `cancelSiblings(c, 1001000, true)` çağrılır ve ortak bildirimi ile **+10 dk (`2001000`) ve +20 dk (`3001000`) tekrar hatırlatmalarını tamamen iptal eder**. Kullanıcı ekranı kapatırsa henüz almadığı Metformin için bir daha hiç bildirim/tekrar gelmez.
- **Kanıt (Node.js VM Çıktısı):**
  ```text
  wakeDoses for 2 meds at 08:00: [
    { at: 1781067600000, nid: 1001000, m: 1, s: '08:00', b: 'Aspirin · 100 mg' },
    { at: 1781067600000, nid: 1001000, m: 2, s: '08:00', b: 'Metformin · 500 mg' }
  ]
  Both share same nid? true nid: 1001000
  ```
- **Önerilen Düzeltme:**
  `AlarmActivity.mark()` içinde `d.optInt("nid")` değerini paylaşan başka bekleyen (işaretlenmemiş) doz varsa `QuickLogPlugin.recordMed` içine `cancel = false` (veya `nid = 0`) geç; yalnızca o `nid` grubundaki son bekleyen doz işaretlendiğinde `cancelSiblings` çalışsın.

---

### P1-2: Bugün / İlaçlar Ekranından Doz Alındığında veya İlaç Hatırlatıcısı Kapatıldığında Bekleyen Erteleme (Snooze) Alarmının İptal Edilmemesi
- **Dosya / Satır:**
  - [alarmui.js](file:///d:/PROJECT/NeoWell/www/modules/meds/alarmui.js#L80-L82) (`alarmSnoozeCancel`)
  - [medui.js](file:///d:/PROJECT/NeoWell/www/modules/meds/medui.js#L46-L53) (`medToggle`), [medui.js](file:///d:/PROJECT/NeoWell/www/modules/meds/medui.js#L389-L418) (`medMark`, `medTakeAll`)
  - [05-notifications.js](file:///d:/PROJECT/NeoWell/www/main/05-notifications.js#L89) (`keep`)
- **Sorun:**
  `alarmSnoozeCancel()` yalnızca `alarmui.js:80` içinde (uygulama içi tam ekran alarm penceresinden tüm dozlar bitirildiğinde) çağrılır. `scheduleReminders()` ise `AlarmLib.SNOOZE_NID`'i (`7148`) `keep` kümesinde tutar ve `MW().snooze({at:0})` çağırmaz. Dolayısıyla:
  1. Kullanıcı kilit ekranında veya alarm ekranında "10 dk sonra hatırlat" dedikten sonra uygulamayı açıp Bugün veya İlaçlar ekranından dozu işaretlerse, 10 dk sonra erteleme alarmı yine ekranı uyandırır ve `Ertelediğin ilacın saati geldi` bildirimi çalar.
  2. Kullanıcı Ayarlar'dan ilaç hatırlatıcısını tamamen kapatsa (`medToggle` → `medOn = false`) bile kurulu snooze alarmı çalmaya devam eder.
- **Önerilen Düzeltme:**
  `medMark`, `medTakeAll` ve `medIngest` sonrası `AlarmLib.due(S.meds, S.medLog, new Date()).length === 0` ise ve `medToggle` ile `medOn = false` yapıldığında `alarmSnoozeCancel()` çağrılmalıdır.

---

### P1-3: 7 Dil i18n Kapsama Eksikleri (`en` Eksik Anahtarlar, Yaygın `T()` Dışı Türkçe ve Hardcoded Native Java Metinleri)
- **Dosya / Satır:**
  - [alarmui.js](file:///d:/PROJECT/NeoWell/www/modules/meds/alarmui.js#L21), [alarmui.js](file:///d:/PROJECT/NeoWell/www/modules/meds/alarmui.js#L36) & [i18n-en.js](file:///d:/PROJECT/NeoWell/www/kernel/i18n-en.js)
  - [medui.js](file:///d:/PROJECT/NeoWell/www/modules/meds/medui.js#L22), [medui.js](file:///d:/PROJECT/NeoWell/www/modules/meds/medui.js#L88-L180), [medui.js](file:///d:/PROJECT/NeoWell/www/modules/meds/medui.js#L230-L235), [medui.js](file:///d:/PROJECT/NeoWell/www/modules/meds/medui.js#L331-L353)
  - [medlib.js](file:///d:/PROJECT/NeoWell/www/modules/meds/medlib.js#L6), [medlib.js](file:///d:/PROJECT/NeoWell/www/modules/meds/medlib.js#L202-L203), [medlib.js](file:///d:/PROJECT/NeoWell/www/modules/meds/medlib.js#L277-L305), [medlib.js](file:///d:/PROJECT/NeoWell/www/modules/meds/medlib.js#L336-L403)
  - [ramadanui.js](file:///d:/PROJECT/NeoWell/www/modules/habits/ramadanui.js#L71-L91), [ramadanlib.js](file:///d:/PROJECT/NeoWell/www/modules/habits/ramadanlib.js#L106-L120)
  - [AlarmActivity.java](file:///d:/PROJECT/NeoWell/assets/android/AlarmActivity.java#L138-L184), [MedWakeReceiver.java](file:///d:/PROJECT/NeoWell/assets/android/MedWakeReceiver.java#L90-L212), [LockText.java](file:///d:/PROJECT/NeoWell/assets/android/LockText.java#L5)
- **Sorun:**
  1. `alarmui.js` içindeki `T("Alındı")` ve `T("Hepsini aldım")` anahtarları `es/de/fr/pt/ar` dillerinde mevcut olmasına rağmen **`i18n-en.js` içinde eksiktir**; İngilizce arayüzde Türkçe kalır.
  2. `medui.js:22` dinamik string'i tagged template yerine normal `T(...)` çağrısıyla geçirir (`T(st.medNear ? \`Yakınım: ${esc(st.medNear)} · değiştir\` : ...)`), bu yüzden yakın numarası eklendiğinde anahtar hiçbir katalogda eşleşmez.
  3. `alarmui.js:24` kullanıcı ilaç adını `T(r.name)` içine geçirerek her ilaç adını `T.missing()` listesine ekler.
  4. Toplamda `medui.js` (65 satır: `medTodo`, `medPrnRows`, `medRamTodo`, `medRamCard`, `medWhen`, `medSave` doğrulama metinleri, `WEEKDAYS_SHORT`), `medlib.js` (41 satır: bildirim metinleri, `wakeLine`, `wakeIssues`), `ramadanui.js` (23 satır: `ramadanTodo` kartı) ve **native Android kilit ekranı alarmı (`AlarmActivity.java`, `MedWakeReceiver.java`, `LockText.java`)** `T()` / `R.string.*` yerine hardcoded Türkçe metinler kullanmaktadır.
- **Kanıt (Node.js VM Çıktısı):**
  ```text
  EN Alındı: "Alındı" EN Hepsini aldım: "Hepsini aldım" missing: [ 'Alındı', 'Hepsini aldım' ]
  ES Alındı: "Tomado" ES Hepsini aldım: "Tomar todo"
  www/modules/meds/medui.js: 65 lines with Turkish text without T()
  www/modules/meds/medlib.js: 41 lines with Turkish text without T()
  www/modules/habits/ramadanui.js: 23 lines with Turkish text without T()
  ```
- **Önerilen Düzeltme:**
  - `i18n-en.js` içine `"Alındı": "Taken"` ve `"Hepsini aldım": "Take all"` ekle.
  - `medui.js:22` satırını `st.medNear ? T\`Yakınım: ${esc(st.medNear)} · değiştir\` : T("Yakınıma haber ver: numara ekle")` olarak düzelt.
  - `medTodo`, `medPrnRows`, `medRamCard`, `medSave` uyarıları, `ramadanTodo` ve bildirim metinlerini `T()` kapsamına al; `AlarmActivity.java` / `MedWakeReceiver.java` / `LockText.java` metinlerini mevcut `assets/android/res/values-*/nw_strings.xml` kaynaklarına taşı.

---

### P1-4: Ramazan "Bugün Tutmuyorum" (`ramSkip`) Gün Sınırı (`dayStart > 0`) Uyumsuzluğu
- **Dosya / Satır:**
  - [ramadanui.js](file:///d:/PROJECT/NeoWell/www/modules/habits/ramadanui.js#L14), [ramadanui.js](file:///d:/PROJECT/NeoWell/www/modules/habits/ramadanui.js#L18), [ramadanui.js](file:///d:/PROJECT/NeoWell/www/modules/habits/ramadanui.js#L68), [ramadanui.js](file:///d:/PROJECT/NeoWell/www/modules/habits/ramadanui.js#L141)
  - [medui.js](file:///d:/PROJECT/NeoWell/www/modules/meds/medui.js#L155)
  - [05-notifications.js](file:///d:/PROJECT/NeoWell/www/main/05-notifications.js#L67)
- **Sorun:**
  `ramadanui.js:141` `st.ramSkip = dayKey()` ile uygulama gününü (`dayStart` kadar kaydırılmış) kaydeder. Ancak `medRamPlan()` (`medui.js:155`) `calKey()`, `scheduleReminders()` (`05-notifications.js:67`) `dayKey(at)` (= `calKey(at)`) ve `RamadanLib.reminders()` (`ramadanlib.js:114`) UTC+3 takvim gününü kullanır.
  Kullanıcının gün başlangıcı `dayStart = 4` (04:00) ise ve gece `01:30`'da (sahurdan önce) "Bugün tutmuyorum" düğmesine dokunursa `ramSkip` **düne** yazılır. Sonuç olarak o sabahın sahur ve iftar hatırlatmaları yine çalar, su/hareket hatırlatmaları iftara kaydırılır ve İlaçlar ekranı hâlâ Ramazan saat kaydırması önerir.
- **Önerilen Düzeltme:**
  `ramSkip` yazım ve okumalarında (`ramadanui.js:18, 75, 141`) `dayKey()` yerine takvim günü olan `calKey()` kullanılmalıdır.

---

## P2 (Orta/Düşük) Bulgular

### P2-1: `MedLib.keepToday` Bir Saat Kaldırılırken Aynı Düzenlemede Yapılan `on: false`, Doz ve Bitiş Tarihi Değişikliklerini Bugün İçin Eziyor
- **Dosya / Satır:** [medlib.js](file:///d:/PROJECT/NeoWell/www/modules/meds/medlib.js#L119-L129) (`keepToday`)
- **Sorun:**
  Kullanıcı bir ilacı düzenlerken mevcut bir saati değiştirip/kaldırıp aynı anda ilacı kapatır (`on: false`) veya doz metnini (`10 mg` → `20 mg`) ya da bitiş tarihini güncellerse, `keepToday` köprü sürümü `b.on`, `b.d`, `b.p`, `b.e` (eski değerler) ile oluşturulur. İlaç bugün hâlâ aktif kalır ve eski doz metniyle görünür.
- **Kanıt (Node.js VM Çıktısı):**
  ```text
  dropped: [ '08:00' ]
  dosesOn today (despite on=false!): [
    { slot: '08:00', dose: '10 mg' },
    { slot: '09:00', dose: '10 mg' },
    { slot: '20:00', dose: '10 mg' }
  ]
  dosesOn tomorrow: []
  ```
- **Önerilen Düzeltme:** `o.on === false` ise köprü sürümü oluşturma; yeni doz metni/bitiş tarihi değiştiyse köprüde güncel `o` değerlerini koru.

---

### P2-2: `medRamRedo` ("Yeniden Hesapla") Geri Al Düğmesi Yalnızca Hesaplamayı Değil Tüm Ramazan Kaydırmasını Geri Alıyor
- **Dosya / Satır:** [medui.js](file:///d:/PROJECT/NeoWell/www/modules/meds/medui.js#L218-L227) (`medRamRedo`)
- **Sorun:**
  Satır 226'da `toast(..., () => medRamUndo(id))` kullanıldığı için kullanıcı imsak kayması sonrası "Yeniden hesapla" deyip hemen "Geri al"a dokunursa, önceki Ramazan saatlerine dönmek yerine tüm Ramazan kaydırması silinip orijinal gündüz saatlerine dönülür.
- **Önerilen Düzeltme:** `medRamRedo` öncesinde `S.meds`, `S.medLog`, `ramMeds`, `ramMedsRef` anlık görüntüsü alınıp toast geri alma işlevi bu önceki duruma dönmelidir.

---

### P2-3: `RamadanLib.medMap` ve `reminders` İmsak `< 00:30` / `< 00:45` Sınırında Negatif Geçersiz Saat (`"-1:-10"`) Üretiyor
- **Dosya / Satır:** [ramadanlib.js](file:///d:/PROJECT/NeoWell/www/modules/habits/ramadanlib.js#L118), [ramadanlib.js](file:///d:/PROJECT/NeoWell/www/modules/habits/ramadanlib.js#L139-L141)
- **Sorun:**
  `im < 30` (ör. `00:20`, yüksek enlem yaz ayları veya bozuk tablo girdisi) olduğunda `im - 30 = -10` → `hm(-10) = "-1:-10"` (`timeOk === false`) döner. `medRetime` → `cleanMeds` bu geçersiz saati sessizce siler. Benzer şekilde `reminders` içinde `mins(d[0]) - 45 < 0` sahur hatırlatmasını `NaN` ile düşürür. (Türkiye enlemlerinde imsak `>= 02:30` olduğundan TR'de oluşmaz.)
- **Kanıt (Node.js VM Çıktısı):**
  ```text
  medMap with imsak=00:20: { '08:00': '-1:-10', '12:00': '21:40' }
  timeOk(map['08:00']): false
  ```
- **Önerilen Düzeltme:** Negatif dakika durumunda `1440` modülo ile bir önceki gece saatine sar (`(x + 1440) % 1440`) veya `x >= 0` kontrolü ekle.

---

### P2-4: `RamadanLib.timesGlobal` ve `GLOBAL_CITIES` Ölü Kod; Ramazan Arayüzü Yalnızca Türkiye ve UTC+3'e Kilitli
- **Dosya / Satır:** [ramadanlib.js](file:///d:/PROJECT/NeoWell/www/modules/habits/ramadanlib.js#L17), [ramadanlib.js](file:///d:/PROJECT/NeoWell/www/modules/habits/ramadanlib.js#L41-L51), [ramadanui.js](file:///d:/PROJECT/NeoWell/www/modules/habits/ramadanui.js#L57), [01-core.js](file:///d:/PROJECT/NeoWell/www/main/01-core.js#L70)
- **Sorun:**
  `ramadanlib.js` içinde 16 dünya şehri (`GLOBAL_CITIES`) ve `timesGlobal()` fonksiyonu yazılmış olmasına rağmen `ramadanui.js` bunu hiç kullanmaz; Türkiye dışı GPS'i reddeder, yalnızca 81 TR ilini listeler, `RANGES` koordinatları TR ile sınırlar ve `TR_MS = UTC+3` sabitini kullanır. 7 dil hedefleyen uygulamada yurtdışı kullanıcılar Ramazan modunu yerel saatleriyle kullanamaz.
- **Önerilen Düzeltme:** TR dışı kullanıcılar için `timesGlobal` ve yerel saat dilimi desteğini `ramadanui.js` ile bağla veya kapsam dışıysa ölü kodu temizle.

---

### P2-5: Android Manifest'te `WAKE_LOCK` İzni Açıkça Beyan Edilmemiş ve `MedWakeReceiver.wipe()` Test Alarmını İptal Etmiyor
- **Dosya / Satır:** [patch-android.js](file:///d:/PROJECT/NeoWell/scripts/patch-android.js#L11), [MedWakeReceiver.java](file:///d:/PROJECT/NeoWell/assets/android/MedWakeReceiver.java#L125-L137), [MedWakeReceiver.java](file:///d:/PROJECT/NeoWell/assets/android/MedWakeReceiver.java#L417-L421)
- **Sorun:**
  1. `MedWakeReceiver.wake()` doğrudan `PowerManager.WakeLock.acquire()` kullanır; ancak `android.permission.WAKE_LOCK` ne `patch-android.js` içinde ne de `android/app/src/main/AndroidManifest.xml` içinde açıkça tanımlıdır (yalnızca transitif AAR manifest birleşimine güvenilmektedir).
  2. `MedWakeReceiver.wipe()` `0..MAX-1` doz alarmlarını ve `SNOOZE_RC`'yi iptal eder ancak `pi(c, MAX)` test alarmını iptal etmez ve `TEST`/`RANG`/`SNOTE` SharedPreferences anahtarlarını temizlemez.
- **Önerilen Düzeltme:** `patch-android.js:11` izin listesine `"WAKE_LOCK"` ekle; `MedWakeReceiver.wipe()` içinde `pi(c, MAX, FLAG_NO_CREATE)` iptalini ve `TEST`/`RANG`/`SNOTE` temizliğini ekle.

---

### P2-6: PRN (Gerektiğinde) İlaçta Aynı Dakika İçinde Çift Kayıt Stok Düşümü ve `k = 0` Stok Uyarısı Eksikliği
- **Dosya / Satır:** [medui.js](file:///d:/PROJECT/NeoWell/www/modules/meds/medui.js#L113), [medlib.js](file:///d:/PROJECT/NeoWell/www/modules/meds/medlib.js#L167), [medlib.js](file:///d:/PROJECT/NeoWell/www/modules/meds/medlib.js#L230-L237)
- **Sorun:**
  1. PRN ilaçta `slot` olarak `medNowHM()` (`HH:MM`) kullanıldığı için kullanıcı aynı dakika içinde uyarıyı onaylayarak zorla ikinci kez "Şimdi aldım" derse mevcut `(id, day, slot)` kaydının üzerine yazılır (`prevSt === "t"`) ve stok ikinci kez düşmez.
  2. `stockDays(m)` PRN ilaçlarda (`m.t = []`) `null` döndürdüğü için stok `0`'a inse bile `stockLow(m)` `false` döner ve "Stok bitti" uyarısı gösterilmez.
- **Kanıt (Node.js VM Çıktısı):**
  ```text
  After 2 forced PRN takes in same minute 14:00: stock = 9 log len = 1
  stockDays for PRN with k=0: null stockLow: false
  ```
- **Önerilen Düzeltme:** PRN için `m.k === 0` durumunda `stockLow` `true` döndürebilir (sabit eşik veya 0 kontrolü); aynı dakika çift kaydında kullanıcıya bilgilendirme gösterilebilir.

---

## Doğrulanan Güçlü Yönler (Sorun Bulunmayan Alanlar)
- **PendingIntent çakışma güvenliği:** `MedWakeReceiver` (`7100..7140`), `SNOOZE_RC` (`7141`), `SNOOZE_NID` (`7148`), `MED_TEST_NID` (`7149`), `MedWakeReceiver.NID` (`7150`), `MotionReceiver` (`7001..7002`), `NeoWidget` (`72xx`), `RamadanLib.NID` (`7000000..7000999`), `MedLib` (`1000000..3999999`) aralıkları birbirinden tamamen ayrılmıştır; çakışma yoktur.
- **Android 12–16 `SCHEDULE_EXACT_ALARM` ve reboot dayanıklılığı:** `Alarms.setClock()` `SecurityException` yakalayıp `canScheduleExactAlarms()` → `setAndAllowWhileIdle()` geri dönüşü yapar; `MedWakeReceiver` `BOOT_COMPLETED`, `MY_PACKAGE_REPLACED`, `TIME_SET`, `TIMEZONE_CHANGED` ve `SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED` yayınlarını dinleyip dozları ve ertelemeyi yeniden kurar.
- **Bildirim güvenliği (QuickLog):** 128-bit `SecureRandom` token (`extra.tk`) sabit-zamanlı (`MessageDigest.isEqual`) doğrulanır ve `FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY` + `seen` imzasıyla tekrar teslim koruması mevcuttur.
- **Non-SaMD uyumluluğu:** Doz önerisi, etkileşim kontrolü veya tıbbi tanı dili yoktur; risk freni ve kullanıcı onayı zorunlulukları yerindedir.
