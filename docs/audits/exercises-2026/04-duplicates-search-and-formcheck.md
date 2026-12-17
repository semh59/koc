# Bağımsız QA Denetim Raporu #4: Tekrarlar (Duplicates), Arama Kalitesi, FormCheck Doğruluğu, Programlar ve Non-SaMD Güvenliği

**Denetlenen Kapsam:** Tüm **885** egzersiz (`www/modules/gym/exlib.js`: 360 + `www/modules/gym/balance.js`: 8 + `www/modules/gym/ex-real873.js`: 517) + `www/modules/gym/ex-global.js` + `www/modules/gym/formcheck.js` + `www/modules/gym/programs.js`  
**Yöntem:** Tüm dosyalar Node.js (v24.19.0) üzerinde uygulamanın gerçek `tr()` fonksiyonu (`www/js/01-core.js` satır 49) ile birebir yüklenerek 885/885 egzersiz programatik olarak denetlendi.

---

## Yönetici Özeti ve Öncelikli Bulgular

| Alan | Ölçüm / Kapsam | Bulgular | Öncelik |
| :--- | :--- | :--- | :--- |
| **Kütüphane Bütünlüğü** | 885 egzersiz (360 + 8 + 517) | 0 tekrarlayan `id` | Temiz |
| **Tekrarlar (Duplicates)** | 885 egzersiz çapraz & iç tarama | **4** birebir/köksel çapraz kopya, **3** `ex-real873` içi kopya, **3** `exlib` içi anlamsal kopya, **28** yüksek örtüşmeli anlamsal çift | **P1** |
| **Arama Kalitesi (`EX_GLOBAL.matches`)** | 25 sorgu (15 TR + 10 EN) | `"kalf"` (0), `"bicep curl"` (0), `"dambıl"` (1), `"karın"` (2/94), `"sırt"` (5/75), `"göğüs"` (9/85), `"pull up"` (3), büyük `I`→`ı` hatası (`"INCLINE"`=0 vs `"incline"`=32) | **P0** |
| **FormCheck (`FormCheck.ruleFor`)** | **492 / 885 (%55,6)** egzersizde aktif | **180 / 492 (%36,6)** ağır yanlış pozitif (tamamen alakasız hareket veya imkânsız geometri) + **23** curl duruş/salınım uyumsuzluğu | **P0** |
| **Programlar (`programs.js`)** | 7 program, 26 gün, 155 yuva, 72 benzersiz ID | **0** eksik ID, **0** geçersiz set/tekrar formatı | Temiz |
| **Non-SaMD & Metin/Kodlama** | 885 ad + 285 EN ad + 514 `e.st` | **0** tıbbi/tedavi iddiası, **0** UTF-8/mojibake hatası; 3 `ex-real873` kaydında `e.st` eksik, 3 noktadan sonra boşluk hatası, 14 kaynak İngilizce yazım hatası | **P2** |

---

## 1. Birebir ve Anlamsal Tekrarlar (Duplicates)

`EXDB` içinde tekrarlayan `id` yoktur (**0** adet). Ancak `exlib.js` (Türkçe + `EX_GLOBAL.EN` İngilizce adları) ile `ex-real873.js` (İngilizce `free-exercise-db` adları) birleştirildiğinde yalnızca `id` üzerinden tekilleştirme yapıldığı için aynı egzersizlerin hem Türkçe hem İngilizce olarak çiftlendiği görülmüştür.

### 1.1. Birebir / Köksel (Exact & Stemmed) Çapraz Tekrarlar — `exlib.js` ↔ `ex-real873.js` (4 Çift) — P1

| # | `exlib.js` ID | `exlib.js` Adı (TR / `EX_GLOBAL.EN`) | `ex-real873.js` ID | `ex-real873.js` Adı |
| :- | :--- | :--- | :--- | :--- |
| 1 | `floorpress` | Yerde dumbbell press / *Dumbbell floor press* | `fd_dumbbell_floor_press` | Dumbbell Floor Press |
| 2 | `russiantwist` | Rus bükülmesi / *Russian twist* | `fd_russian_twist` | Russian Twist |
| 3 | `kbwindmill` | Kettlebell yel değirmeni / *Kettlebell windmill* | `fd_kettlebell_windmill` | Kettlebell Windmill |
| 4 | `splitsquat` | Bölünmüş squat / *Split squat* | `fd_split_squats` | Split Squats |

### 1.2. `ex-real873.js` İçi Birebir / Neredeyse Birebir Tekrarlar (3 Çift) — P1

| # | 1. Kayıt | 2. Kayıt | Not |
| :- | :--- | :--- | :--- |
| 1 | `fd_squat_with_bands` (*Squat with Bands*) | `fd_squats_with_bands` (*Squats - With Bands*) | Yalnızca çoğul eki ve tire farkı |
| 2 | `fd_decline_smith_press` (*Decline Smith Press*) | `fd_smith_machine_decline_press` (*Smith Machine Decline Press*) | Aynı hareketin farklı dizilimi |
| 3 | `fd_flat_bench_leg_pull_in` (*Flat Bench Leg Pull-In*) | `fd_seated_flat_bench_leg_pull_i` (*Seated Flat Bench Leg Pull-In*) | İkisi de `exlib.js`'deki `legpullin` ile çakışıyor |

### 1.3. `exlib.js` İçi Anlamsal Tekrarlar (3 Çift) — P2

| # | 1. Kayıt | 2. Kayıt | Not |
| :- | :--- | :--- | :--- |
| 1 | `pushupfeet` (Ayaklar yüksekte şınav / *Decline push-up (feet elevated)*) | `pushupdec` (Ters eğimli şınav / *Decline push-up*) | Aynı hareket, aynı bölge (`Göğüs`) ve ekipman |
| 2 | `dipstri` (Paralel bar dips (triceps) / *Triceps dips*) | `paralleldip` (Paralel bar dips / *Parallel bar dips*) | İkisi de `r:"Triseps"`, `tp:"dips"` |
| 3 | `dbcalf` (Dumbbell calf raise) | `calfdbstep` (Dambıl üstünde calf raise / *Dumbbell standing calf raise*) | Aynı hareket ve bölge (`Baldır`) |

### 1.4. `exlib.js` ↔ `ex-real873.js` Anlamsal / Yakın Tekrarlar (28 Çift) — P1

Temel hareket ve ekipman aynı olup yalnızca niteleyici/tutuşturma ifadesi farklı olan başlıca çiftler:

- **Göğüs / İtiş:** `bench` (*Bench press*) ↔ `fd_bench_press_powerlifting` (*Bench Press - Powerlifting*); `cablepress` (*Kablo göğüs press*) ↔ `fd_standing_cable_chest_press`; `pushupinc` (*Eğimli şınav*) ↔ `fd_incline_push_up_medium`.
- **Bacak / Squat:** `squat` (*Squat*) ↔ `fd_olympic_squat` & `fd_weighted_squat`; `frontsquat` (*Ön squat*) ↔ `fd_front_squat_clean_grip`.
- **Omuz:** `ohp` (*Omuz press*) ↔ `fd_seated_dumbbell_press` & `fd_standing_dumbbell_press`; `bbohp` (*Halterli omuz press*) ↔ `fd_standing_military_press` & `fd_seated_barbell_military_pres`; `levohp` (*Makinede omuz press*) ↔ `fd_machine_shoulder_military_pr`; `cableohp` (*Kablo omuz press*) ↔ `fd_seated_cable_shoulder_press`.
- **Sırt / Çekiş:** `pulldown` (*Lat pulldown*) ↔ `fd_full_range_of_motion_lat_pul`; `straightarm` (*Düz kol pulldown*) ↔ `fd_rope_straight_arm_pulldown`; `longrow1` (*Tek kol uzun bar kürek*) ↔ `fd_one_arm_long_bar_row`; `tbar` (*T-bar kürek*) ↔ `fd_bent_over_two_arm_long_bar_r`; `kbrow` (*Kettlebell kürek*) ↔ `fd_two_arm_kettlebell_row`; `bandgm` (*Lastikle good morning*) ↔ `fd_band_good_morning_pull_throu`.
- **Kol / Ön Kol:** `dboverhead1` (*Tek kol baş üstü triceps*) ↔ `fd_dumbbell_one_arm_triceps_ext`; `wristcurl` (*Bilek curl*) ↔ `fd_seated_dumbbell_palms_up_wri`; `wristrev` (*Ters bilek curl*) ↔ `fd_seated_dumbbell_palms_down_w`; `wristcurlbar` (*Halterle bilek curl*) ↔ `fd_palms_up_barbell_wrist_curl_` & `fd_seated_palms_down_barbell_wr`.
- **Karın & Esneme:** `obliquecrunch` (*Yan crunch*) ↔ `fd_oblique_crunches_on_the_floo`; `legpullin` (*Bacak çekme*) ↔ `fd_seated_flat_bench_leg_pull_i` & `fd_flat_bench_leg_pull_in`; `hamcalfstretch` (*Arka bacak ve baldır esnetme*) ↔ `fd_seated_hamstring_and_calf_st`; `wallcalf` (*Duvarda baldır esnetme*) ↔ `fd_calf_stretch_elbows_against_`.

---

## 2. Arama Kalitesi Denetimi (`EX_GLOBAL.matches`)

`EX_GLOBAL.matches(e, q)` yalnızca `e.n`, `EX_GLOBAL.EN[e.id]` ve `e.id` üzerinde basit alt-dize (`includes`) araması yapar. `e.r` (bölge), `e.g` (grup), `e.q` (ekipman) ve eşanlamlılar aranmaz; sonuçlar alaka düzeyine göre sıralanmaz.

### 2.1. Türkçe Sorgular (15 Sorgu)

| Sorgu | Toplam | `exlib+bal` | `real873` | İlk 3 Sonuç | Değerlendirme |
| :--- | :-: | :-: | :-: | :--- | :--- |
| `bench` | 39 | 15 | 24 | Bench press, Eğimli bench press, Ters eğimli bench press | İyi |
| `squat` | 56 | 20 | 36 | Squat, Derin halterli squat, Ön squat | İyi |
| `biceps` | 8 | 4 | 4 | Biceps curl, Dönüşümlü biceps curl, Makinede biceps curl | **Zayıf** (`r:"Biseps"` olan 53 egzersiz var; çoğu sadece "curl" adıyla geçiyor) |
| `sırt` | 5 | 5 | 0 | Sırt ekstansiyonu, Yerde sırt ekstansiyonu, Top ile sırt ekstansiyonu | **P0 — Kritik eksiklik** (`r:"Sırt"` olan **75** egzersiz var; barfiks, pulldown, row hiç gelmiyor!) |
| `göğüs` | 9 | 9 | 0 | Makinede göğüs press, Kaldıraçlı göğüs press, Kablo göğüs press | **P0 — Kritik eksiklik** (`r:"Göğüs"` olan **85** egzersiz var; bench press ve şınav gelmiyor!) |
| `omuz` | 22 | 22 | 0 | Omuz press, Halterli omuz press, Tek kol omuz press | **Zayıf** (`r:"Omuz"` olan **127** egzersiz var; `lateral raise`, `face pull`, `arnold` ve 90+ `real873` egzersizi gelmiyor) |
| `karın` | 2 | 2 | 0 | Karın tekerleği, Karın crunch makinesi | **P0 — Kritik eksiklik** (`r:"Karın"` olan **94** egzersiz var; crunch, mekik, plank hiç gelmiyor!) |
| `kalça` | 11 | 11 | 0 | Halterli kalça köprüsü, Kalça köprüsü, Lastikle kalça kaldırma | **Zayıf** (`r:"Kalça"` olan 24 egzersiz var; `hip thrust` gelmiyor!) |
| `şınav` | 10 | 10 | 0 | Şınav, Geniş şınav, Dar şınav | Orta (`ex-real873`'teki 13 İngilizce push-up gelmiyor) |
| `barfiks` | 5 | 5 | 0 | Kürek kemiği barfiks, Barfiks, V-bar barfiks | Orta (Sıralama yok: "Barfiks" 2. sırada; `chin-up` ve `real873` pull-up'ları gelmiyor) |
| `dambıl` | 1 | 1 | 0 | Dambıl üstünde calf raise | **P0 — Kırık** (Kütüphanede "dumbbell" yazıldığı için 100+ dambıl egzersizi bulunamıyor!) |
| `mekik` | 3 | 3 | 0 | Üç çeyrek mekik, Çakı mekik, Janda mekik | **P1 — Zayıf** (`crunch` / `sit-up` eşanlamlısı yok) |
| `plank` | 2 | 1 | 1 | Plank, Push Up to Side Plank | Yeterli (kütüphanedeki plank sayısı az) |
| `deadlift` | 25 | 11 | 14 | Romanian deadlift, Düz bacak deadlift, Düz bacak deadlift (dumbbell) | Orta (Sıralama yok: tam eşleşen `Deadlift` ilk 3'te değil!) |
| `kalf` | **0** | 0 | 0 | *(sonuç yok)* | **P0 — 0 Sonuç** (`r:"Baldır"` olan **28** egzersiz var; Türkçe "kalf" araması boş dönüyor!) |

### 2.2. İngilizce Sorgular (10 Sorgu)

| Sorgu | Toplam | `exlib+bal` | `real873` | İlk 3 Sonuç | Değerlendirme |
| :--- | :-: | :-: | :-: | :--- | :--- |
| `bench press` | 16 | 8 | 8 | Bench press, Eğimli bench press, Ters eğimli bench press | İyi |
| `pull up` | 3 | 2 | 1 | Barfiks, Lastik destekli barfiks, Weighted Pull Ups | **P0 — Tire hatası** (`Pull-up` tireli olduğu için `vbarpull`, `widepull`, `scappull`, `fd_rocky_pull_ups_pulldowns` kaçıyor!) |
| `push up` | 12 | 9 | 3 | Şınav, Geniş şınav, Dar şınav | **P1 — Tire hatası** (`Push-Up` tireli 10 `real873` egzersizi kaçıyor; `exlib` sadece `e.id` içinde `pushup` geçtiği için tesadüfen bulunuyor) |
| `bicep curl` | **0** | 0 | 0 | *(sonuç yok)* | **P0 — 0 Sonuç** (`biceps` çoğul yazıldığı için tekil `bicep curl` 0 sonuç döndürüyor!) |
| `lat pulldown` | 5 | 4 | 1 | Lat pulldown, Dar tutuş lat pulldown, Ters tutuş pulldown | İyi |
| `leg press` | 4 | 4 | 0 | Leg press, Dar duruş leg press, Smith leg press | İyi |
| `romanian deadlift` | 2 | 1 | 1 | Romanian deadlift, Romanian Deadlift from Deficit | İyi |
| `shoulder press` | 8 | 5 | 3 | Omuz press, Tek kol omuz press, Kablo omuz press | Orta (`Barbell overhead press`, `Military Press` eşanlamlısı yok) |
| `tricep` | 41 | 20 | 21 | Triceps pushdown, İp ile pushdown, Alt kablo triceps | İyi |
| `calf raise` | 13 | 10 | 3 | Calf raise, Dumbbell calf raise, Halterli calf raise | İyi |

### 2.3. Arama Altyapısında Ek Teknik Hatalar

1. **P0 — Türkçe `tr()` Fonksiyonunun İngilizce Büyük `I` Harfini Bozması:** `EX_GLOBAL.matches` sorguyu `tr(q)` ile küçültüyor (`I` → `ı`). Bu nedenle İngilizce büyük `I` içeren sorgular bozuluyor:
   - `"INCLINE"` → **0 sonuç** (`"incline"` → 32 sonuç)
   - `"Incline"` → **23 sonuç** (`"incline"` → 32 sonuç)
   - `"Isometric"` → **1 sonuç** (`"isometric"` → 3 sonuç)
   - `"Iron"` → **2 sonuç** (`"iron"` → 4 sonuç)
2. **P1 — `EX_GLOBAL.EN` Kapsam Eksikliği:** `exlib.js` + `balance.js` içindeki **83** egzersizin `EX_GLOBAL.EN` karşılığı yok. Bunların 56'sının adı zaten İngilizce (`Squat`, `Bench press` vb.), ancak **27 Türkçe esneme egzersizi** (`seatedhamstretch`, `toetouch`, `hamcalfstretch`, `elevquad`, `sidequad`, `standhipflexor`, `kneeacross`, `kneechest`, `seatedglute`, `wallcalf`, `seatedcalfstretch`, `chestshoulder`, `dynchest`, `behindchest`, `shoulderstretch`, `upstretch`, `tristretch`, `bistretch`, `chinchest`, `sideneck`, `neckiso`, `midback`, `upperback`, `overheadlat`, `lowerbackcurl`, `wgstretch`, `groiners`) İngilizce modda bile Türkçe görünür ve İngilizce aramada bulunamaz.
3. **P1 — 517 `ex-real873.js` Egzersizinin Türkçe Aranamaması:** Tüm `fd_*` kayıtları yalnızca İngilizce ad taşıdığı için 10 Türkçe sorguda `real873` katkısı **0**'dır.

---

## 3. Kamera FormCheck (`FormCheck.ruleFor(e)`) Doğruluk Denetimi

### 3.1. Kapsam ve Dağılım

`exui.js` satır 97–102'de `"Kamera ile form kontrolü (Beta)"` butonu doğrudan `!!FormCheck.ruleFor(e)` koşuluyla gösterilir. `FormCheck.ruleFor(e)` ise yalnızca `e.tp` (çöp adam SVG şablonu) alanını 10 analizöre eşler.

- **FormCheck aktif egzersiz sayısı:** **492 / 885 (%55,6)**
  - `exlib.js` + `balance.js`: **180 / 368** (%48,9)
  - `ex-real873.js`: **312 / 517** (%60,3)
- **Ağır Yanlış Pozitif (P0):** **180 / 492 (%36,6)** (`exlib`: 46, `ex-real873`: 134) — Tamamen farklı kas/hareket kalıbı veya analizörün matematiksel olarak asla tekrar sayamayacağı/sürekli yanlış uyarı vereceği egzersizler.
- **Duruş / Salınım Uyumsuzluğu (P1):** Özellikle `curl` kuralında **23 / 64** egzersiz (yatarak, eğimli, preacher, spider, high-cable) ayakta dik üst kol varsayan `swing > 0.55` kuralı yüzünden sürekli yanlış uyarı üretir.

### 3.2. Analizör Bazında Kesin Sayılar ve Yanlış Pozitif Dökümü

| Analizör (`rule`) | Toplam Aktif | Ağır Yanlış Pozitif (P0) | Hata Oranı | Başlıca Yanlış Pozitifler (Doğrulanmış Örnekler) |
| :--- | :-: | :-: | :-: | :--- |
| `squat` | 93 | **44** | %47,3 | **Ön kol / Boyun / Yatarak:** `fd_dumbbell_lying_pronation`, `fd_dumbbell_lying_supination`, `fd_lying_face_down_plate_neck_r`, `fd_lying_face_up_plate_neck_res`, `fd_standing_olympic_plate_hand_`, `fd_wrist_rotations_with_straigh`. **Kardiyo / Taşıma / Kızak / Strongman:** `fd_skating`, `fd_step_mill`, `fd_rickshaw_carry`, `fd_yoke_walk`, `fd_conan_s_wheel`, `fd_backward_drag`, `fd_bear_crawl_sled_drags`, `fd_sled_drag_harness`, `fd_sled_push`, `fd_atlas_stones`, `fd_atlas_stone_trainer`, `fd_keg_load`, `fd_sandbag_load`, `fd_tire_flip`. **Sıçrama/Çeviklik (18):** `longjump`, `rocketjump`, `fd_carioca_quick_step`, `fd_lateral_cone_hops`, `fd_single_cone_sprint_drill` vb. **Geometri hatası:** `fd_lying_machine_squat` (yatarak yapıldığı için `torsoLean` daima >48° uyarısı verir), `fd_kneeling_squat`, `fd_power_jerk`, `fd_squat_jerk`. |
| `row` | 65 | **25** | %38,5 | **Tamamen farklı hareketler:** `rower` (kürek makinesi kardiyo), `fd_prowler_sprint`, `fd_exercise_ball_pull_in` (karın), `fd_seated_two_arm_palms_up_low_` (bilek curl!), `fd_lying_close_grip_bar_curl_on` (biceps curl!), `fd_standing_low_pulley_one_arm_` (triceps extension!), `fd_standing_low_pulley_deltoid_` & `fd_bent_over_low_pulley_side_la` (lateral raise!), **7 sağlık topu fırlatma** (`fd_backward_medicine_ball_throw`, `fd_supine_chest_throw` vb.), **3 düz kol pullover** (`fd_straight_arm_dumbbell_pullov` vb.), `fd_rack_pull_with_bands`, `fd_rope_climb`, `reardelt`, 4 upright row/high pull. |
| `hinge` | 90 | **23** | %25,6 | **Sıçrama / Sprint (8):** `fd_box_jump_multiple_response`, `fd_box_skip`, `fd_front_cone_hops_or_hurdle_ho`, `fd_hurdle_hops`, `fd_knee_tuck_jump`, `fd_linear_3_part_start_techniqu`, `fd_linear_acceleration_wall_dri`, `fd_moving_claw_series`. **Yüzüstü / Sırtüstü / Statik (9):** `superman` (statik tutuş), `backextfloor`, `ballhyper`, `ghr`, `revhyper`, `toetouch` (statik esneme), `fd_platform_hamstring_slides`, `fd_prone_manual_hamstring`, `seatedgm` (otururken kalça açısı ~90° olduğu için >160° eşiğine asla çıkamaz!). **Diğer (6):** `fd_power_stairs`, `fd_sledgehammer_swings`, `fd_vertical_swing`, `fd_snatch_shrug`, `fd_snatch_balance`, `fd_heaving_snatch_balance`. |
| `ohp` | 65 | **21** | %32,3 | **İmkânsız geometri:** `handstand` (amuda şınav — baş aşağı olduğu için `s.w.y < s.s.y` koşulu ASLA sağlanmaz!), `fd_anti_gravity_press` (yüzüstü yatay itiş). **Alakasız hareketler:** `fd_car_drivers` (direksiyon çevirme), `fd_crucifix` & `fd_iron_cross` (izometrik yan tutuş), **3 rotator cuff rotasyonu** (`fd_external_rotation_with_band`/`cable`, `fd_internal_rotation_with_band`), `fd_overhead_cable_curl` (biceps!), `fd_one_arm_side_laterals` & `fd_power_partials` (lateral raise), `fd_overhead_slam`, `fd_sled_overhead_backward_walk`, **2 triceps extension** (`fd_sled_overhead_triceps_extens`, `fd_speed_band_overhead_triceps`), `fd_kneeling_arm_drill`, `fd_return_push_from_stance`, `kbhalo`, `fd_kettlebell_halo_with_overhea`, `fd_kettlebell_pirate_ships`, `fd_rack_delivery`. |
| `latraise` | 39 | **21** | %53,8 | **Baldır / Bacak / Karın / Trapez (`tp:"raise"` tuzağı!):** `fd_donkey_calf_raises`, `fd_rocking_standing_calf_raise`, `fd_smith_machine_reverse_calf_r` (3 baldır!), `fd_floor_glute_ham_raise`, `fd_natural_glute_ham_raise` (2 arka bacak!), `fd_smith_machine_hip_raise` (karın!), `fd_calf_machine_shoulder_shrug`, `fd_middle_back_shrug`, `fd_smith_machine_behind_the_bac` (3 shrug!). **Diğer:** `wristroller` (ön kol), `bistretch` (statik biceps esneme!), 3 yatarak eğimli scapular raise, 4 yatarak arka/yan omuz, 3 yatay açış (`pullapart`, `cablerear`, `bandbackfly` — kollar <30° eşiğine hiç inmez!). |
| `curl` | 64 | **18** (+23 P1) | %28,1 (%64,1 P1 dahil) | **Bacak curl (!):** `fd_seated_band_hamstring_curl` (arka bacak hareketi kol curl analizörüne düşüyor!). **11 Bilek/Parmak curl:** `wristcurl`, `wristrev`, `wristcurlbar`, `cablewrist`, `fd_finger_curls` ve 6 `fd_*_wrist_curl` (dirsek sabit, hiç bükülmez!). **4 Dik çekiş:** `bandupright`, `dbupright`, `dbupright1`, `smithupright`. **2 Omuz rotasyonu:** `extrot`, `cableintrot`. **+23 P1 Duruş Uyumsuzluğu:** Yatarak (`fd_lying_cable_curl`, `fd_lying_supine_dumbbell_curl`), eğimli (`inccurl`, `bbinccurl` vb.), preacher (8 egzersiz), `spider`, `fd_high_cable_curls`, `machcurl`, `concurl` hareketlerinde `swing > 0.55` kuralı sürekli yanlış uyarı verir. |
| `lunge` | 26 | **13** | %50,0 | **6 Statik Esneme (`k:"t", c:"e"`):** `hipflexor`, `standhipflexor`, `calfstretch`, `wallcalf`, `wgstretch`, `groiners`. **Kardiyo / Sıçrama / Olimpik:** `stairs` (merdiven makinesi), `boxjump`, `benchjump`, `fd_lunge_sprint`, `fd_kettlebell_turkish_get_up_lu`, `fd_one_arm_kettlebell_split_jer`, `fd_split_jerk`. |
| `plank` | 10 | **8** | %80,0 | 10 hareketten yalnızca 2'si (`plank`, `fd_side_bridge`) statik plank! Yanlış pozitifler: `catstretch` (kedi esnemesi — 4 ayak üstünde), `abroller`, `rollout`, `bbabrollknee` (3 dinamik rollout), `climber` (dinamik kardiyo — `plank` sadece `holdSec` sayar!), `inchworm` (dinamik esneme), `fd_heavy_bag_thrust`, `fd_london_bridges`. |
| `pullup` | 18 | **4** | %22,2 | Düz kolla yapılan 4 hareket (`scappull`, `straightarm`, `fd_rope_straight_arm_pulldown`, `cableincpush`) — `elb < 85°` koşuluna asla ulaşamaz! |
| `pushup` | 22 | **3** | %13,6 | `fd_ring_dips` (dikey halka dipsi, yatay şınav değil!), `fd_incline_push_up_depth_jump`, `fd_push_up_to_side_plank`. |
| **TOPLAM** | **492** | **180** | **%36,6** | Kök neden: Görsel SVG şablonu (`e.tp`) ile biyomekanik kamera analizörünün (`FormCheck.MAP`) aynı alana bağlanması. |

---

## 4. Programlar (`programs.js`), Non-SaMD Güvenliği ve Metin/Kodlama

### 4.1. `programs.js` Bütünlük Denetimi — TEMİZ
- **7** hazır program (`home3`, `home4`, `gym3`, `gym4`, `ppl`, `db3`, `glute3`), toplam **26** antrenman günü, **155** egzersiz yuvası ve **72** benzersiz egzersiz ID'si doğrulandı.
- **Eksik/geçersiz ID:** **0** (72/72 ID `EXDB` içinde mevcut).
- **Geçersiz set/tekrar/süre formatı:** **0** (`PrgLib.tg()` tüm 155 satırı hatasız ayrıştırıyor).

### 4.2. Non-SaMD (Tıbbi Cihaz Olmama) Güvenlik Taraması — TEMİZ
- 885 egzersiz adı, 285 `EX_GLOBAL.EN` adı ve 514 `e.st` talimat dizisi tıbbi/tedavi/teşhis/rehabilitasyon anahtar kelimeleriyle tarandı.
- **Tıbbi veya tedavi edici iddia sayısı:** **0**.
- Regex taramasında yakalanan 18 satırın tamamı tek tek incelendi: 10'u PNF esneme talimatlarında partner direnci (*"while your partner prevents any movement"*), 5'i genel egzersiz güvenliği (*"to avoid injury keep elbows slightly bent"*, *"wear protective gear"*), 2'si *"prescribed grip/repetitions"* ve 1'i makine diz pedi (*"prevent your body from being raised"*) ifadesidir. Hiçbir tıbbi/terapötik beyan yoktur.

### 4.3. Metin, Kodlama ve Veri Hijyeni Bulguları — P2
- **UTF-8 / Mojibake / HTML entity / kontrol karakteri hatası:** **0**.
- **Eksik `e.st` talimatları:** `ex-real873.js` içindeki 517 egzersizin 514'ünde `e.st` mevcut; **3** egzersizde (`fd_iron_cross`, `fd_side_bridge`, `fd_side_jackknife`) `e.st` alanı yok (`exlib.js` + `balance.js` içindeki 368 egzersiz ise `EXCUE[e.tp]` kullanıyor).
- **Noktalama sonrası boşluk hatası (3 kayıt):** `fd_bench_press_with_chains` (`length.Place`), `fd_leg_over_floor_press` (`side.Your`), `fd_one_arm_overhead_kettlebell_` (`...w.T...`).
- **Kaynak (`free-exercise-db`) İngilizce yazım hataları (14 kayıt):** `You feet` (6 kayıt: `fd_axle_deadlift`, `fd_car_deadlift`, `fd_deadlift_with_chains`, `fd_reverse_band_deadlift`, `fd_rickshaw_deadlift`, `fd_standing_olympic_plate_hand_`), `guage` (`fd_alternate_leg_diagonal_bound`), `Begin my leaning` (`fd_bent_press`), `doing actually doing` (`fd_overhead_triceps`), `position be driving` (`fd_band_good_morning_pull_throu`), `you being to walk` (`fd_conan_s_wheel`), `the drive upwards` (`fd_circus_bell`), `relax the muscles if the` (`fd_adductor`), `number or repetitions` (`fd_side_hop_sprint`).
- **ID kırpılması:** 21 `fd_*` ID'si 30 karakter sınırından kesildiği için alt çizgi (`_`) ile bitiyor (ör. `fd_bosu_ball_cable_crunch_with_`, `fd_calf_stretch_elbows_against_`). Fonksiyonel hata yaratmıyor ancak temizlenebilir.

---

## 5. Öncelikli İyileştirme Önerileri

1. **[P0 — FormCheck] Beyaz Liste (Allowlist) veya Açık `fc` Alanına Geçiş:** `FormCheck.ruleFor(e)` görsel `e.tp` şablonundan tamamen ayrılmalıdır. Sadece ayakta/standart geometride güvenilir çalışan egzersizlere açık `fc` kuralı atanmalı (veya `c !== "g"` esneme/kardiyo/pliyometrik, yatarak/oturarak/bilek/boyun/kızak/fırlatma egzersizleri hariç tutulmalı); böylece **180** ağır yanlış pozitif ve **23** curl duruş hatası sıfırlanır.
2. **[P0 — Arama] `EX_GLOBAL.matches` İyileştirmesi:**
   - Bölge (`e.r`, `e.g`) ve ekipman (`e.q`) alanları aramaya dahil edilmeli (böylece `sırt`, `göğüs`, `karın`, `kalça` tüm ilgili egzersizleri getirir).
   - Tire/boşluk normalizasyonu yapılmalı (`pull up` ↔ `pull-up`, `push up` ↔ `push-up`).
   - Temel TR/EN eşanlamlılar ve tekil/çoğul eşleştirme eklenmeli (`dambıl`↔`dumbbell`, `kalf`↔`calf`/`baldır`, `mekik`↔`crunch`/`sit-up`, `bicep`↔`biceps`).
   - İngilizce metinlerle eşleştirirken `tr(q)` yerine ASCII `toLowerCase()` de denenmeli (`"INCLINE"`→0 hatası çözülür).
   - Tam ad eşleşmeleri ve `startsWith` sonuçları liste başına sıralanmalı.
3. **[P1 — Tekrarlar & EN Kapsam]:** 4 birebir çapraz kopya (`floorpress`, `russiantwist`, `kbwindmill`, `splitsquat` karşılıkları) ve 3 `ex-real873` içi kopya temizlenmeli; `exlib.js`'deki 27 Türkçe esneme egzersizine `EX_GLOBAL.EN` karşılıkları eklenmelidir.
