# Adım sayısı doğruluğu araştırması — 01: Mevcut uygulamanın koduyla denetimi

> Kapsam: `D:\PROJECT\NeoWell` deposu, salt okunur denetim. Tüm "[kaynak](...)" bağlantıları depo içi dosya:line göndergeleridir (ör. `[StepMath.java:24-26](assets/android/StepMath.java#L24-L26)`). "Kodda doğrulandı" ile "yalnızca belgede/iddiada" ayrımı yapılmıştır. Denetim tarihi 2026-11-27.

---

## 1. Yerel (native) sayım yolu: TYPE_STEP_COUNTER, StepStore, eklenti, alarm, reboot, gün sınırı

### Takeaway
Sayım yalnız donanım `TYPE_STEP_COUNTER` ile yapılır; `TYPE_STEP_DETECTOR` hiç kullanılmaz. Sayaç "cihaz açılışından bu yana toplam" olduğu için uygulama kendi `base/carry/last` durumunu SharedPreferences'ta tutar; gece yarısı kapatma, reboot ve counter düşüşü StepMath içinde saf mantıkla çözülür. Kod oldukça savunmacıdır (flush bekleme, 4 sn timeout, boot_count, tek örnekten zaman+anahtar), ama sensör okuması başarısız olduğunda sessizce `null` döner ve 60.000 üstü "bozuk" sayım sıfırlanır.

### Cited Findings
- `StepStore.available()` yalnızca `Sensor.TYPE_STEP_COUNTER` varlığını kontrol eder; depoda `TYPE_STEP_DETECTOR` geçmez (yalnız 3 gönderme: `StepStore.java:43,52,75`) — [StepStore.java:41-44](assets/android/StepStore.java#L41-L44).
- Uygulama açıkken sürekli dinleyici kaydedilir; `maxReportLatency 0` ile toplu (batched) gecikme engellenir, aksi halde "tek seferlik kayıtta ilk olay gecikir / eski değer gelir ve sayaç donar" yorumu var — [StepStore.java:49-69](assets/android/StepStore.java#L49-L69), özellikle [63](assets/android/StepStore.java#L63).
- `read()`: canlı değer varsa `sm.flush(live)` yapar, ana thread olmayan kodda en fazla 8×50 ms bekler; amaç donanım kuyruğundaki güncel değeri göstermek — [StepStore.java:26-27](assets/android/StepStore.java#L26-L27), [80-99](assets/android/StepStore.java#L80-L99). Canlı değer yoksa tek seferlik dinleyici + 4.000 ms timeout kurulur; sensor cevap vermezse `cb.done(null, history)` — [100-122](assets/android/StepStore.java#L100-L122).
- Okuma zamanı (`sampledAt`) `ThreadLocal<Long>` tutulur; yorum gerekçesi: canlı değer eklenti thread'inde, tek seferlik olay main thread'inde işlendiği için paylaşılan static başka okumanın zamanını taşıyabilir — [StepStore.java:124-131](assets/android/StepStore.java#L124-L131).
- `apply()` prefs'tan `day, base, carry, last, sampled` okur; reboot `el < sp.el` (elapsedRealtime, saat değişiminden etkilenmez) VEYA `BOOT_COUNT` değişimi ile saptanır — [StepStore.java:133-145](assets/android/StepStore.java#L133-L145).
- Gün anahtarı, dakika ve geri çağrıya verilen zaman **tek bir örnekten** alınır (gece yarısı yarışı: adımlar düne, zaman bugüne yazılmasın) — [StepStore.java:147-155](assets/android/StepStore.java#L147-L155).
- `MAX_DAY = 60.000`; üstü "bozuk sayaç durumu" sayılıp `carry=0, base=counter, steps=0` yapılır — [StepMath.java:21-22](assets/android/StepMath.java#L21-L22), [StepStore.java:156-160](assets/android/StepStore.java#L156-L160).
- Geçmiş gün toplamları `h_<day>` anahtarlarında tutulur ve `Math.max` ile yazılır (batıya uçuşta gün anahtarı geri gelse bile yazılmış toplam düşürülmez) — [StepStore.java:163-164](assets/android/StepStore.java#L163-L164). `wipe()` yalnız `snapAt` ve `h_*` siler, bugünün sayacını korur — [175-181](assets/android/StepStore.java#L175-L181).
- StepMath saf mantığı: `total = max(0, round(carry + counter - base))` [StepMath.java:24-26](assets/android/StepMath.java#L24-L26); `stable()` boot count biliniyorsa düşen counter'ı "bayat okuma" sayıp `last` döndürür [28-31](assets/android/StepMath.java#L28-L31); `handleReboot()` reboot'ta `carry += max(0,last-base); base=0` yapar [33-40](assets/android/StepMath.java#L33-L40).
- Gün kapatma: 23:58 örneği varsa (`SAMPLE_MINUTES = 23*60+58`, [18-19](assets/android/StepMath.java#L18-L19)) `closeDay` örnekle kapatır; örnek yoksa ve alarm 06:00'dan (`MAX_LATE_MINUTES = 360`, [42-44](assets/android/StepMath.java#L42-L44)) geç değilse adımlar düne yazılır, geç ise yazılmaz — [51-64](assets/android/StepMath.java#L51-L64). `update()` benzer kuralı uygular [66-94](assets/android/StepMath.java#L66-L94). `isBehind()` saat geri gidince günü ne kapatır ne üzerine yazar [46-49](assets/android/StepMath.java#L46-L49).
- `StepSnapshotReceiver` iki inexact alarm kurar: 00:00:20 ve 23:58:00 — [StepSnapshotReceiver.java:11-26](assets/android/StepSnapshotReceiver.java#L11-L26). Alarm intentinde action yoktur; boot dışındaki action'larda (güncelleme, saat/tarih/saat dilimi değişimi) **gün kapatılmaz**, yalnız widget yenilenir — [32-43](assets/android/StepSnapshotReceiver.java#L32-L43). `closeFirst = (a == null)` yalnız gece alarmıdır — [44](assets/android/StepSnapshotReceiver.java#L44).
- `StepCounterPlugin`: `@Permission(ACTIVITY_RECOGNITION, alias="activity")` [16-19](assets/android/StepCounterPlugin.java#L16-L19); `granted()` SDK<29 için izin aramaz [24-26](assets/android/StepCounterPlugin.java#L24-L26); `requestAccess` izin ister [36-43](assets/android/StepCounterPlugin.java#L36-L43); `start()` alarmı kurar ve (`granted` ise) canlı dinleyiciyi açar [56-62](assets/android/StepCounterPlugin.java#L56-L62); `handleOnResume/onPause` dinleyiciyi yaşam döngüsüne bağlar [64-72](assets/android/StepCounterPlugin.java#L64-L72); `read()` izin yoksa `call.reject("no permission")` [74-88](assets/android/StepCounterPlugin.java#L74-L88).
- Eklenti `MainActivity.java:23` üzerinden kayıtlı — [MainActivity.java:23](assets/android/MainActivity.java#L23). Alarm `Alarms.setInexact` kullanır (tam alarm izni gerekmez) — [android.test.js:116-119](scripts/android.test.js#L116-L119).
- `HealthPlugin` salt okunur (`READ_STEPS/SLEEP/HEART_RATE`, `WRITE_` yok), en fazla 40 gün ister, gün başına değeri `minValue=1` ile yazar (0 adımlı gün "veri yok" sayılır) — [HealthPlugin.java:39](assets/android/HealthPlugin.java#L39), [41](assets/android/HealthPlugin.java#L41), [127-130](assets/android/HealthPlugin.java#L127-L130), [204-223](assets/android/HealthPlugin.java#L204-L223).

### Inferences
- "Donanım sayacı < %2 pil" ve "yeniden başlatma/geç alarm hatası giderildi" iddiaları kodda karşılığını bulur (yalnız TYPE_STEP_COUNTER + alarm çifti + boot_count). Ancak bunlar **yerel Java testi/jsdom ile kanıtlıdır; gerçek cihazda doğrulanmamıştır** — [android-device-coverage.md:11-13](docs/analysis/android-device-coverage.md#L11-L13).
- `permResult()` izin sonucunu yeniden okumak yerine doğrudan `resolveGranted()` çağırır; red durumunda bile `granted` hesaplanıp döndürülür, yani JS red bilgisini yine alır (hatalı "muted" değil) ama callback isimlendirmesi yanıltıcıdır — [StepCounterPlugin.java:45-54](assets/android/StepCounterPlugin.java#L45-L54).
- Okuma hatası (`steps == null`) JS'e sessizce iletilir (`catch{}`), kullanıcıya "sensör okunamadı" diye bir uyarı gösterilmez — [StepCounterPlugin.java:80-87](assets/android/StepCounterPlugin.java#L80-L87), [stepsui.js:37](www/modules/motion/stepsui.js#L37).

### Gaps
- HAL sensör "offset"i (Sensor event `values[0]` dışında bir ofset alanı) kodda yok; ofset işlevini `base/carry` yazılımı görüyor. Donanım ofsetinin okunup okunmadığına dair bir API kullanımı bulunamadı.
- "Sensitivity/accuracy" için ölçülmüş bir sapma/hata oranı kodda yok; yalnızca UI'da "%5-10" yazısı var (bkz. bölüm 4).
- `MAX_DAY=60.000` eşiğinin kaynağı/yataş sınırı belgelenmemiş; 24 saatte 60.000 adım atan bir kullanıcı için yanlış sıfırlama riski (bkz. bölüm 6'daki çelişkiler).

---

## 2. JS sayım yolu: stepsShown(), stepsSync, Health Connect, "sayım durdu", yürüyüş

### Takeaway
`stepsShown()` = max(telefon sensörü, saat) + gece yarısı sonrası "geç" adımlar + elle girilenler. Telefon ve saatin değerleri **toplamaz, büyük olanı alınır**; elle girişler üstüne eklenir. Günlük hedef varsayılan 8.000. "Sayım durdu" kartı yalnızca gece kapatma zaman damgası 26 saati aşınca ya da dün 0 ve önceki 7 gün ortalaması >1000 olunca çıkar.

### Cited Findings
- `stepsShown()` tanımı: `hn=hcNow()`, `t=max(stepToday, hn)`, `late = dayKey()!==calKey() ? daySteps(false) : 0`, sonuç `max(t,0)+late+manualSteps()` — [stepsui.js:48](www/modules/motion/stepsui.js#L48). `manualSteps()` = bugünün elle girilen `steps` toplamı — [45-46](www/modules/motion/stepsui.js#L45-L46).
- `stepToday` yalnızca `SC().read()` yanıtındaki `r.steps` sayısal ise güncellenir; okuma her 3 sn'de bir (STEP_POLL=3000) ve yalnız `today`/`steps` sekmelerinde, görünürken yapılır — [stepsui.js:31-44](www/modules/motion/stepsui.js#L31-L44). `visibilitychange` ve açılışta da `stepsSync()` çağrılır — [06-events.js:110](www/main/06-events.js#L110), [120](www/main/06-events.js#L120).
- `stepsSync()` önce `hcSync()` çağırır, `stepsOn` kapalıysa veya eklenti yoksa sensor okumaz; `r.history` günlerini `setSteps()` ile yazar, bugünü `calKey()` ile yazar; değişiklik varsa `render()` ya da `widgetPush()` — [stepsui.js:27-38](www/modules/motion/stepsui.js#L27-L38).
- `setSteps()`/`setHc()` gün değeri `v` 0..200.000 aralığına ve `stepsFrom` (kullanıcının sildiği günler) sınırına tabi tutar; aynı günün kaydı varsa `v = max(ph, hc)` alınır, HC düşerse gün değeri de düşer (kaynak düzeltmesi) — [stepsui.js:10-26](www/modules/motion/stepsui.js#L10-L26). Bu davranış HC testinde açıkça doğrulanır: telefon 100 + saat 500 → 500; telefon 700 → 700; telefon 0 → saat 500 kalır; saat 200 → 200 — [hc.test.js:21-30](scripts/hc.test.js#L21-L30).
- `stepIdx()` tek geçişte `Map` kurar (bir yıllık geçmişte binlerce taramayı önler) — [stepsui.js:8-9](www/modules/motion/stepsui.js#L8-L9); performans testi 1.800 gün/21.800 kayıtta 500 ms altını doğrular — [stepsync-perf.test.js:6-11](scripts/stepsync-perf.test.js#L6-L11).
- `stepGoal` varsayılanı 8.000, ayar aralığı 1.000-100.000, etiketi "Günlük adım" — [01-core.js:53](www/main/01-core.js#L53), [70-71](www/main/01-core.js#L70-L71).
- "Sayım durdu" koşulu: `LogLib.stalled(snapAt, now, yest, prev7) = (snapAt>0 && now-snapAt>26h) || (yest===0 && prev7>1000)` — [loglib.js:111](www/modules/log/loglib.js#L111). Kart Bugün'de yalnız `stepsOn||hcOn`, ilk okuma tamamlandı (`stepsRead`), `stepWarnDay !== calKey()` ve koşul doğruysa çıkar — [03-screens.js:110](www/main/03-screens.js#L110), [134](www/main/03-screens.js#L134). `dün` ve `önceki 7 gün ortalaması` takvim günü bazında (`calOff`) hesaplanır — [110](www/main/03-screens.js#L110). "Bugün gizle" `stepWarnDay=calKey()` yazar — [07-actions.js:58](www/main/07-actions.js#L58); "Ayarla" `stepsfix → batFix` (Xiaomi özel ayar sayfası / pil ayarı) — [07-actions.js:57](www/main/07-actions.js#L57), [05-notifications.js:123](www/main/05-notifications.js#L123).
- Yürüyüş: `walkStart()` önce `stepsSync()` yapar, ardından `S.walk={t0,s0:stepToday}` kurar ve GPS'i açar; `walkStop()` bitiş anında `t1` ve `s1`i kilitler, `stepsSync()` ve `motionStatus()` çağırır — [walkui.js:11-26](www/modules/motion/walkui.js#L11-L26). `walkSteps()` yalnız aynı takvim günü ve `s1>=s0` ise farkı verir (gece yarısı/counter geri gitmesi → null) — [27-31](www/modules/motion/walkui.js#L27-L31). `walkSave()` yalnızca `exercise` kaydı yazar; adımlar günlük sayaca zaten dahil, ikinci kez eklenmez — [51-59](www/modules/motion/walkui.js#L51-L59), [47](www/modules/motion/walkui.js#L47).
- GPS yalnız kullanıcı "Yürüyüş başlat"a bastığında, uygulama ön plandayken açılır; arka plan konumu istenmez ve `MotionReceiver` GPS servisine dokunmaz — [smart-gps-design.md:5-21](docs/smart-gps-design.md#L5-L21), [android.test.js:69-76](scripts/android.test.js#L69-L76). Manifest'te `ACCESS_BACKGROUND_LOCATION` yok, `foregroundServiceType="location"` var — [android.test.js:48-51](scripts/android.test.js#L48-L51).
- Etkinlik Tanıma otomatik aralıkları: `MotionReceiver` adım sayacı farkını kontrol noktası olarak kullanır; gün değişimi/3 saatte bir kapatılıp yeniden açılır; zaman damgası `StepStore.sampledAt()`'tan gelir — [android.test.js:60-67](scripts/android.test.js#L60-L67).
- Health Connect JS tarafı: `hcNow() = hcDay===calKey() ? hcToday : null`; `HC_DAYS=8`, `HC_EVERY=60.000` ms, izin yokken `HC_RETRY=5.000` ms; `hcSync()` 8 günü `calOff(-i)` ile ister, `setHc()` ile yazar — [hcui.js:3-7](www/modules/pulse/hcui.js#L3-L7), [14-36](www/modules/pulse/hcui.js#L14-L36). HC kartı "adımda telefon ve saatin büyük olanı alınır, toplanmaz" der — [61](www/modules/pulse/hcui.js#L61). İzin iptal edilirse `hcToday=null` olur ve gösterimden düşer — [18-24](www/modules/pulse/hcui.js#L18-L24), [hc.test.js:79-86](scripts/hc.test.js#L79-L86).

### Inferences
- `late` düzeltmesi yalnız `dayKey() !== calKey()` olduğunda devreye girer; bu, uygulama gün başlangıcı (`dayStart`) 00:00'dan farklıysa, saat 00:00-04:00 arasında dünün sensör toplamını bugünün halkasına ekler. Test: 07. gün 02:00, dayStart=4, telefon 500 + dün 7.000 → `stepsShown() === 7500` — [dayboundary.test.js:50-55](scripts/dayboundary.test.js#L50-L55).
- Saatten gelen 0 adım "veri yok" sayılır (HealthPlugin `minValue=1`); dolayısıyla saatli ancak o gün hiç adım olmayan günler HC tarafından yazılmaz, telefon değeri görünür — [HealthPlugin.java:127-130](assets/android/HealthPlugin.java#L127-L130), [stepsui.js:23](www/modules/motion/stepsui.js#L23).
- `stepsSync()` tüm hataları `catch{}` ile yutar; HC `catch(e){}` ile yutar. Sensör okunamaması, izin hatası veya eklenti çökmesi kullanıcıya sessiz yansır — [stepsui.js:37](www/modules/motion/stepsui.js#L37), [hcui.js:35](www/modules/pulse/hcui.js#L35).

### Gaps
- "Telefon ve saat çift sayımı"na karşı max() kuralı var, fakat hangi kaynağın daha güvenilir olduğuna dair bir ağırlık/kaynak önceliği yok; "saat varsa telefonu saymama" kullanıcı isteği belgede duruyor — [steps-research.md:25](docs/steps-research.md#L25), [37](docs/steps-research.md#L37).
- Kişiselleştirilmiş kalibrasyon (20 adım dene-ölç, cinsiyet/boy tabanlı adım uzunluğu) öneri olarak duruyor, kodda yok — [steps-research.md:36](docs/steps-research.md#L36).
- Aralıklı yürüyüşte adım/dk geri bildirimi "faz sınırında sayaç farkı ister; sensör eklentisi telefonda denenmeden bağlanmadı" denmiş — [kalan-isler.md:40](docs/kalan-isler.md#L40). Kodda `guidelib` akışı var ama sayaç bağlantısı yoktu; 28 Kasım 2026'da eklendi (faz sınırındaki sayaç farkı → adım/dk, nötr etiket, yalnız yürüyüş akışları) — [hareket-spor.md:125](docs/rd/hareket-spor.md#L125).

---

## 3. Veri saklama: "steps" kayıtları, shard'lar, dayKey/calKey, elle giriş, yedek

### Takeaway
Adımlar `S.entries` içinde `type:"steps"` kayıtları olarak tutulur; sensör/HC değeri `ph`/`hc` alt alanlarıyla birlikte saklanır, `v` her zaman ikisinin büyüğüdür. Sensör kayıtları **takvim gününe** (`calKey`), elle girilenler **uygulama gününe** (`dayKey`/`fday`) yazılır. Adımlar yedeğe girer (S tümüyle şifrelenir), gizlilikten silinince `stepsFrom` bugün+1 yapılır.

### Cited Findings
- Kayıt modeli: `Log.put({day,time:"00:00",type:"steps",v,ph:v,text:""})` ve HC için `{v,ph:0,hc:v}` — [stepsui.js:14](www/modules/motion/stepsui.js#L14), [23](www/modules/motion/stepsui.js#L23). `text:"manual"` elle girişi ayırt eder — [49-53](www/modules/motion/stepsui.js#L49-L53).
- `cleanEntries()` steps için `v > 0 && v <= 200.000` zorunluluğu, `ph`/`hc` alanlarını 0..200.000 aralığında kopyalar; 0 değerli bir gün kaydı "geçersiz" sayılıp düşürülür — [01-core.js:152-174](www/main/01-core.js#L152-L174), özellikle [159](www/main/01-core.js#L159), [167](www/main/01-core.js#L167). `stepZero()` da 0'a düşen kaydı siler — [stepsui.js:7](www/modules/motion/stepsui.js#L7).
- `dayKey()` uygulama günü (`dayStart` kaydırmalı), `calKey()` telefon takvim günüdür; sensör, ilaç, Ramazan saatleri `calKey()` izler — [01-core.js:5-14](www/main/01-core.js#L5-L14). Sensör okuması `calKey()` ile yazılır — [stepsui.js:35](www/modules/motion/stepsui.js#L35); test bunu doğrular — [dayboundary.test.js:50-53](scripts/dayboundary.test.js#L50-L53).
- Elle adım girişi `add("steps", n, "manual", fday())` kullanır — [stepsui.js:53](www/modules/motion/stepsui.js#L53); `fday()` varsayılanı `dayKey()`'tir — [04-sheets.js:75](www/main/04-sheets.js#L75). Chart ise `calOff(-i)` (takvim günü) üzerinden indekslenir — [stepsui.js:62-64](www/modules/motion/stepsui.js#L62-L64).
- Yedek: `backupJson = encrypt({S: structuredClone(S), at, app})` — yani tüm `S.entries` (steps dahil) şifreli yedeğe girer — [backupui.js:6-7](www/modules/data/backupui.js#L6-L7). Otomatik yedek aynı formatı 7 günde bir yazar — [backupui.js:66-68](www/modules/data/backupui.js#L66-L68), [116](www/modules/data/backupui.js#L116). Arşiv (readable JSON) de steps kayıtlarını kapsar; dışarıda tutulanlar yalnız `cycle/cycleSym` — [archivelib.js:2-4](www/modules/data/archivelib.js#L2-L4).
- Gizlilik kategorisi "Adım ve hareket": `S.moves.length + Log.count("steps")` sayar; silince `nativeWipe(["Motion"])`, `S.moves=[]`, `S.walk=null`, `stepsFrom=keyOff(1)`, `Log.drop("steps")` — [motion/index.js:3](www/modules/motion/index.js#L3). `stepsFrom` sonraki sensor/HC yazımlarını engeller — [stepsui.js:11](www/modules/motion/stepsui.js#L11), [20](www/modules/motion/stepsui.js#L20).
- Kayıtlar IndexedDB modunda `shardOf(S)` ile parçalanır, localStorage modunda tek JSON — [01-core.js:269-290](www/main/01-core.js#L269-L290). `DAY_KEYS` içinde `stepWarnDay` ve `stepsFrom` var; eski tarihli değerler yüklemede sıfırlanır — [01-core.js:81](www/main/01-core.js#L81), [92](www/main/01-core.js#L92).
- CSV dışa aktarma steps'i "adım" olarak yazar; günlük/haftalık rapor ve geçmiş satırları da steps toplamını kullanır — [log/index.js:22-24](www/modules/log/index.js#L22-L24), [32](www/modules/log/index.js#L32), [49](www/modules/log/index.js#L49), [weeklylib.js:49](www/modules/insights/weeklylib.js#L49).

### Inferences
- `v=0` kaydının geçersiz sayılması, "counter reset" düzeltmesinde HC değeri korunurken telephone 0 yazılamamasına yol açar: `setSteps(day,0)` mevcut kaydı `v=max(0,hc)` yapıp `stepZero` ile yalnız HC yoksa siler — [stepsui.js:13](www/modules/motion/stepsui.js#L13). Bu, "sensör sıfırlandı ama saat varsa dünün değeri korunur" testiyle uyumlu — [hc.test.js:26-27](scripts/hc.test.js#L26-L27).
- `dayStart>0` iken elle girilen adım uygulama gününe, sensör adımı takvim gününe yazılır; chart takvim günleriyle indekslendiği için elle giriş, sensör kaydıyla aynı çubuğa düşmeyebilir. Kodda bunu birleştiren bir normalize etme yok.

### Gaps
- Yedekten geri yüklemede `ph`/`hc` alanlarının korunduğu test var — [hc.test.js:44-46](scripts/hc.test.js#L44-L46) — ancak eski sürüm yedeklerinde bu alanlar yoksa `v` telefon değeri varsayılmış olur; bu durum için ayrı bir göç/kalibrasyon kodu bulunamadı (yorum: [stepsui.js:18](www/modules/motion/stepsui.js#L18)).
- Shard başına steps kayıtlarının nasıl bölündüğü (`shardOf` uygulaması) bu denetimde ayrıntılı okunmadı; yalnız `S` bütününün sharded olduğu doğrulandı.

---

## 4. Arayüz: Adım raporu, grafik, Today kartı, widget, erişilebilirlik, ayarlar

### Takeaway
Adım raporu 120 günlük geçmişten 7/14/30/"bu ay" aralıklarıyla SVG bar grafik çizer; hedef çizgisi, ✓ işaretleri, 7/30 gün ortalaması, en iyi gün ve hedef serisi vardır. Today kartı ve widget aynı `stepsShown()` değerini kullanır. Büyük gösterge kullanıcı tarafından kalori/adım olarak seçilebilir. Erişilebilirlik için ARIA etiketleri, `hideNums`, `hideStreak`, büyük yazı ve 320 px uyumu kodda mevcut; ancak açık bir 320 px testi bu denetimde bulunamadı.

### Cited Findings
- `viewSteps()`: `L=120` gün, `stepRange` varsayılan 14, `N = stepRange || bugünün günü`; `all` dizisi `calOff(-i)` ile kurulur — [stepsui.js:60-66](www/modules/motion/stepsui.js#L60-L66). Aralık seçici [7,14,30,0("Bu ay")] — [72](www/modules/motion/stepsui.js#L72), tıklama [06-events.js:100](www/main/06-events.js#L100).
- Grafik `viewBox="0 0 320 130"`, `W=320`, çubuk genişliği N>14'te 2, else 6; etiketler N<=7'de hafta günü, aksi halde seyrek tarih; hedefe ulaşan günler koyu/✓ — [stepsui.js:68-74](www/modules/motion/stepsui.js#L68-L74). Tüm değerler için tablo + ekran okuyucu `aria-label` var — [74](www/modules/motion/stepsui.js#L74).
- İstatistikler `Algo.stepStats(vals, goal)` ile hesaplanır: ortalama yalnızca >0 olan günlerden, seri dünden geriye doğru, bugün hedefin altındaysa seriyi bozmaz — [algo.js:210-218](www/kernel/algo.js#L210-L218); kullanım [stepsui.js:66](www/modules/motion/stepsui.js#L66).
- Yaklaşık mesafe `today*heightCm*0.415/1e5`, enerji `0.5*kg*km`; boy yoksa mesafe gösterilmez ve uyarı çıkar — [stepsui.js:76-77](www/modules/motion/stepsui.js#L76-L77), [93](www/modules/motion/stepsui.js#L93).
- Hedef düzenleme: "Günlük adım" sayısal alan, aralık 1.000-100.000 — [03-screens.js:273](www/main/03-screens.js#L273), [01-core.js:70](www/main/01-core.js#L70).
- Elle ekleme: "Adım ekle (elle)" sheet'i, 1-100.000 doğrulaması, gün seçici (`dayOptions`) — [stepsui.js:49-54](www/modules/motion/stepsui.js#L49-L54), doğrulama mesajı [04-sheets.js:206](www/main/04-sheets.js#L206). Listede düzenle/sil düğmeleri — [stepsui.js:79-80](www/modules/motion/stepsui.js#L79-L80).
- Adım raporu "Adım sayımı durdu olabilir" kartını **göstermez**; kart yalnız Bugün ekranındaki yapılacaklar listesinde çıkar — [03-screens.js:134](www/main/03-screens.js#L134).
- Yürüyüş UI: başlat/bitir/kaydet/sil akışı ve sayaç (1 sn `setInterval`) — [walkui.js:60-66](www/modules/motion/walkui.js#L60-L66).
- Today step kartı: `hideNums` açıksa "•••" ve `aria-label="Adım raporunu aç"`; kapalıysa ARIA'da "hedef tamam / X adım kaldı, n / goal, raporu aç" — [stepsui.js:55-59](www/modules/motion/stepsui.js#L55-L59). Kartın büyük halka olması `todayBig==="steps"` ile seçilir — [03-screens.js:250](www/main/03-screens.js#L250), [46](www/main/03-screens.js#L46), e2e kanıtı [today.spec.js:31-44](e2e/today.spec.js#L31-L44).
- Ayarlar: "Büyük gösterge" (kcal/adım), "Büyük yazı ve düğmeler" (`comfy`), "Seriyi gizle" (`hideStreak`), "Sayıları gizle" (`hideNums`) — [03-screens.js:250](www/main/03-screens.js#L250). `stepsOn` anahtarı "Adım sayar", `motionOn` "Hareket algılama" — [278](www/main/03-screens.js#L278), [motionui.js:21](www/modules/motion/motionui.js#L21). Gizleme bugün, trend ve widget'a yayılır — [03-screens.js:346](www/main/03-screens.js#L346), [NeoWidget.java:131-134](assets/android/NeoWidget.java#L131-L134).
- CSS "comfy" modu 52 px dokunma hedefi ve 320 px ekrana sığdırma iddiası taşır — [app.css:385-396](www/app.css#L385-L396). SVG yazı boyutu `--fs-svg` ile sınırlı — [82](www/app.css#L82).
- Widget: sayaç satırı `nw_steps`, `textSize=13sp`, `maxLines=1`, varsayılan `gone` — [nw_widget.xml:60-67](assets/android/res/layout/nw_widget.xml#L60-L67). Java `refresh()` değeri `(fresh ? num(steps) : "–") + " adım"` olarak yazar; `stepsBig` seçiliyse büyük alana adım, küçük satıra kalori taşınır — [NeoWidget.java:123-143](assets/android/NeoWidget.java#L123-L143). `onUpdate` her yenilemede sensörü okur ama `setSteps` `Math.max(steps, pushed)` ile uygulamanın gönderdiği (saat + elle dahil) değeri düşürmez — [168-184](assets/android/NeoWidget.java#L168-L184), [77-83](assets/android/NeoWidget.java#L77-L83). Tazelik `sday` (takvim günü) damgasıyla kontrol edilir — [40-42](assets/android/NeoWidget.java#L40-L42).
- UI metnindeki doğruluk iddiası: "Yalnızca telefonu taşıdığın adımlar sayılır. Çok yavaş yürüyüşte az sayabilir, genelde sapma %5-10 civarıdır." — [stepsui.js:94](www/modules/motion/stepsui.js#L94).

### Inferences
- Widget'ın adım satırı 13sp iken büyük kalori 32sp'dir; adım "büyük gösterge" seçilince 32sp'ye çıkar. Yani varsayılan görünümde adım ikincil bilgidir — [nw_widget.xml:57,66](assets/android/res/layout/nw_widget.xml#L57), [NeoWidget.java:132](assets/android/NeoWidget.java#L132).
- `hideNums` açıkken stepsShown() hâlâ hesaplanır ve widget'a gönderilir; Java gizleme bayrağıyla satırı gizler — [03-screens.js:346](www/main/03-screens.js#L346), [NeoWidget.java:139-143](assets/android/NeoWidget.java#L139-L143).
- "%5-10 sapma" ifadesi kaynaksız bir UI iddiasıdır; ne kodda ne de testte bu sayıyı destekleyen bir ölçüm vardır. `steps-research.md:19` yalnızca donanım sayacının "<%2 pil" tükettiğini söyler, doğruluk için kaynak vermez.

### Gaps
- 320 px testi eklendi (28 Kasım 2026): `e2e/steps-320.spec.js` — 14/30/Bu ay bar sayıları, etiketlerin ekran içinde kalması, yatay taşma olmaması ve dokunma balonunun kırpılmaması; 4/4 geçti. `todo.md:151` yine de telefonda denenecek (gerçek dokunma ve yazı tipi).
- "Sayım durdu" kartının eşikleri (26 saat, 1000 adım) kullanıcıya açıklanmaz; Doze gecikmesinde yanlış uyarı riski yalnızca `todo.md:99` notunda.
- Grafik, elle girilen adımları da `dayTotal("steps")` ile toplar; sensör/HC/elle ayrımı çubukta görünmez.

---

## 5. Değişiklikleri kısıtlayan testler

### Takeaway
StepMath Java birim testi gece yarısı/reboot/batıya uçuş senaryolarını sıkı sıkıya sabitler; JS tarafında HC, gün sınırı, stalled ve performans testleri var; e2e'de Today kartı ve elle ekleme akışı var. Ancak gerçek cihaz/sensör kapsamı yok ve bazı davranışlar yalnızca regex ile kaynak metin üzerinden denetleniyor.

### Cited Findings
- `scripts/StepMathTest.java`: bilinen boot count ile geçici counter düşüşü, reboot sonrası toplam, yeni gün 0'dan başlama, 23:58 örneği, 07:00/02:30 geç alarm, boot sabahı, flying-west ("day key going back"), 09:00'da okuma gap'i tahmin etmeme — [StepMathTest.java:18-114](scripts/StepMathTest.java#L18-L114). `android.test.js` bu senaryoların varlığını regex ile de doğrular — [android.test.js:120-125](scripts/android.test.js#L120-L125), [188](scripts/android.test.js#L188).
- `scripts/android.test.js`: snapAt yalnız gerçek kapanınca yazılır [26]; canlı dinleyici/flush [29-30]; alarm aksiyonları [117-119]; widget'ın sensor değeriyle pushed değeri düşürmemesi [142]; reboot boot_count [124]; GPS yalnız elle yürüyüş [69-76]; BACKUP `allowBackup=false` ve tüm domain'ler hariç [39-45].
- `scripts/hc.test.js`: max(ph,hc) kuralı [21-30], kaynak düzeltmesi [28-29], `stepsShown` max + elle [40-43], 8 gün okuma [51-55], 60 sn yeniden okuma yok [56-57], izin yoksa okuma yok [63-65], gece yarısı HC değeri taşınmaz [76-78], izin iptali [79-86], yedekte ph/hc korunur [44-46], Android salt okunur izinler/MAX_DAYS [122-124].
- `scripts/dayboundary.test.js`: sensor takvim gününe yazar [50-53], gece 00:00-04:00 arası `late` toplamı [54-55].
- `scripts/log.test.js`: `stalled` 26 saat eşiği ve dün=0 / prev7>1000 koşulu — [log.test.js:21-23](scripts/log.test.js#L21-L23).
- `scripts/motion.test.js`: algılanan hareket kayıt alanları, geçersiz girdi, gün geçerliliği, rota/konum alanı yokluğu — [motion.test.js:6-29](scripts/motion.test.js#L6-L29).
- `scripts/stepsync-perf.test.js`: 1.800 gün, 21.800 kayıtta tek geçiş — [6-11](scripts/stepsync-perf.test.js#L6-L11).
- `e2e/today.spec.js`: 4.321 sensör adımı kartı, elle 1.500 ekleme → 5.821 [98-111]; büyük gösterge adım/kalori değişimi [31-44].
- `e2e/units.spec.js`: doğrudan adım testi yok; kardiyo ve birim dönüşümü kapsar [1-79].
- `docs/analysis/android-device-coverage.md`: gerçek cihaz/sensör/GPS/Health Connect/reboot/OEM şeridi yok; yalnız API 36 smoke ve jsdom/e2e var — [3-13](docs/analysis/android-device-coverage.md#L3-L13), [30](docs/analysis/android-device-coverage.md#L30).

### Inferences
- Java StepMath testleri davranışı sabitler; `SAMPLE_MINUTES`, `MAX_LATE_MINUTES`, `MAX_DAY` değiştirilirse testler kırılır. JS tarafında `stepsShown()` formülü HC testinde üç ayrı durumla sabitlenmiştir.
- `android.test.js` kaynak metin regex'leriyle "kod şekli" denetler; bu, davranışı değil biçimi korur (ör. `sm.flush(live)` dizesi varlığı).

### Gaps
- `scripts/step*.test.js` adı altında yalnız `stepsync-perf.test.js` var; adım doğruluğunu ölçen bir test yok.
- `hc*.test.js` için `hc-card.test.js` de var; bu denetimde içeriği okunmadı (kapsam dışı bırakıldı).
- E2E `native:{steps:4321}` sahte eklenti kullanır; gerçek sensör değeri hiçbir testte yer almaz.

---

## 6. Belgelenen bilinen sorunlar, iddialar ve kodla çelişkiler

### Takeaway
Belgeler "sayım durdu uyarısı, yürüyüş başlat/durdur, çift sayım koruması, kalibrasyon" ihtiyaçlarını sıralar; kod ilk üçünü kısmen karşılar, kalibrasyonu karşılamaz. En belirgin çelişkiler: (a) "saat varsa telefonu saymama" isteği varken kod max() yapar; (b) belgede "GPS arka planda yok" kararı kodla uyumlu olsa da otomatik algılamada adım/dk geri bildirimi hâlâ yok; (c) "%5-10 sapma" UI'da iddia edilir ama ölçüm yok; (d) "next phase" Ar-Ge planı kod kapsamı dışında bırakılmış.

### Cited Findings
- `steps-research.md` rekabet taraması: en sık şikâyetler arka planda sayımın durması, yanlış sayım (yavaş yürümede eksik, kol sallamada fazla, saat+telefon çift sayım), Xiaomi/HyperOS pil kısıtı; istekler: kaynak önceliği (saat varsa telefonu saymama), yürüyüş başlat/durdur, kalibrasyon — [steps-research.md:15-28](docs/steps-research.md#L15-L28). "Zaten avantajlı: ... yeniden başlatma ve geç alarm hatası giderildi" — [31](docs/steps-research.md#L31).
- Aynı belge önerileri: "sayım durdu uyarısı" (gün içinde 12:00'den sonra sensör ilerlemediyse), yürüyüş başlat/durdur, kalibrasyon, çift sayım koruması — [33-40](docs/steps-research.md#L33-L40). Kodda kart 26 saat eşiğiyle sınırlıdır, gün içi 12:00 kuralı yoktur — [loglib.js:111](www/modules/log/loglib.js#L111).
- `kalan-isler.md`: kodla bitirilecek iş kalmadığı, kalanların telefona/Semih'e bağlı olduğu; "Adım teknolojileri: sonraki fazda ekip kurulup sensör doğruluğu, Health Connect verileri, aralıklı yürüyüş/dk geri bildirimi ve OEM cihaz matrisi üzerinde çalışılacak. Bu faz şimdilik kod kapsamı dışındadır; önce gerçek cihaz testi ve ölçüm gerekir." — [kalan-isler.md:3](docs/kalan-isler.md#L3), [42-44](docs/kalan-isler.md#L42-L44).
- `rd/hareket-spor.md`: mevcut durum "kodda doğrulandı" başlığı altında HC'nin salt okunur ve gün değerinin telefon/saat büyüğü olduğunu söyler — [hareket-spor.md:42-46](docs/rd/hareket-spor.md#L42-L46). Aralıklı yürüyüşte adım/dk için "şu an yalnız elle yürüyüş bunu yapıyor" — [125](docs/rd/hareket-spor.md#L125).
- `rd/analiz-dalga-2a.md`: 100 adım/dk yoğunluk eşiği kaynağı CADENCE-Adults yalnız 41-60 yaş, hedef kitle 60+ olduğu için kanıtsız; sayısal doğruluk iddiası kodla desteklenmiyor — [analiz-dalga-2a.md:150](docs/rd/analiz-dalga-2a.md#L150), [191](docs/rd/analiz-dalga-2a.md#L191).
- `todo.md`: elle adım, "sayım durdu" kartı, gece alarmı, widget gün değişimi, adım aylık görünüm/seri, elle yürüyüş, uzun hareket aralığı maddeleri hâlâ telefonda test edilecekler listesinde (`[ ]`) — [todo.md:81](docs/todo.md#L81), [98-99](docs/todo.md#L98-L99), [112](docs/todo.md#L112), [115](docs/todo.md#L115), [118](docs/todo.md#L118), [153](docs/todo.md#L153), [156-158](docs/todo.md#L156-L158). HC okuma "yapıldı, telefonda denenmedi" — [41](docs/todo.md#L41).
- `phone-test-short.md`: "Adım sayısı makul olmalı ... 100 adım yürü, sayı yaklaşık 100 artmalı" ve "gece yarısını geçince dünün adımı doğru güne yazılmalı" maddeleri aktif telefon testi — [phone-test-short.md:18-21](docs/phone-test-short.md#L18-L21); HC "telefon ile saatin büyüğü olmalı (toplamı değil)" — [35](docs/phone-test-short.md#L35).
- `smart-gps-design.md`: arka plan GPS 2026-10-03'te kaldırıldı; otomatik aralıkta GPS açılmaz, yalnız elle yürüyüşte kısa Doppler penceresi — [smart-gps-design.md:1-21](docs/smart-gps-design.md#L1-L21). Kod bunu doğrular — [android.test.js:69-76](scripts/android.test.js#L69-L76).

### Inferences
- Belge ve kod **çelişmiyor** ama "çift sayım koruması" önerisi ile kodun max() kuralı aynı şey değil: max() çift sayımı önler ancak kaynak önceliği (saat varsa telefonu yok sayma) uygulanmaz — [steps-research.md:25](docs/steps-research.md#L25) vs [stepsui.js:48](www/modules/motion/stepsui.js#L48).
- "Kodla bitirilecek iş kalmadı" ifadesi, adım doğruluğu araştırmasının kapsamını daraltır: yeni çalışma ya ölçüm/cihaz işi ya da ürün kararıdır, mevcut kodun basit bir hatası değildir — [kalan-isler.md:3](docs/kalan-isler.md#L3), [44](docs/kalan-isler.md#L44).
- 60+ hedef kitle ile 41-60 yaş kadans kaynağı arasındaki uyuşmazlık, adım/dk tabanlı doğruluk iddialarının mevcut belgelerle desteklenmediğini gösterir — [analiz-dalga-2a.md:150](docs/rd/analiz-dalga-2a.md#L150).

### Gaps
- Mi Band/saat varlığı hâlâ açık soru; HC'nin gerçek bir cihazda okunduğuna dair hiçbir kanıt yok — [steps-research.md:42](docs/steps-research.md#L42), [android-device-coverage.md:11-13](docs/analysis/android-device-coverage.md#L11-L13).
- "Gerçek adım doğruluğu" için karşılaştırmalı ölçüm (ör. bilinen mesafe / referans cihaz) ne kodda ne belgede mevcut; yalnızca kullanıcıya "%5-10" yazısı ve telefon testi isteği var.
- OEM cihaz matrisi (Xiaomi/HyperOS vb.) için uygulama içinde kullanıcıya özel bir "sayım dondu" tanılama ekranı/ölçümü yok; yalnız genel pil ayarı sayfasına yönlendirme var — [03-screens.js:134](www/main/03-screens.js#L134).
