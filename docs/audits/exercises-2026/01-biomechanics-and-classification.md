# Bağımsız QA Denetim Raporu #1: Biyomekanik ve Sınıflandırma

**Denetçi:** Independent QA Auditor #1 (Biomechanics & Classification)  
**Kapsam:** `www/modules/gym/exlib.js` (360), `www/modules/gym/balance.js` (8), `www/modules/gym/ex-real873.js` (517), `www/modules/gym/figtpl.js`, `www/modules/gym/musclemap.js`  
**Toplam İncelenen Egzersiz:** **885** (mükerrer ID: **0**)  
**Yöntem:** Tüm 885 egzersiz Node.js betikleriyle tek tek yüklenip `EXREG`, `GROUPS`, `GREG`, `FigTpl`, `EXCUE`, `EXCAT`, `EXKIND`, `GNEWQ` ve `MuscleMap.REGIONS` şemalarına ve biyomekanik anahtar kelime/talimat (`st`) kurallarına karşı doğrulanmıştır.

---

## Yönetici Özeti ve Önem Dereceleri

| Önem | Bulgu Sayısı | Etkilenen Egzersiz | Özet |
|---|---:|---:|---|
| **P0 (Kritik)** | 1 | **131** (%14,8) | `FigTpl` ve `EXCUE` içinde tanımlı olmayan 4 geçersiz `tp` değeri (`stretch`: 82, `raise`: 25, `tricep`: 22, `glute`: 2). Bu egzersizlerde çöp-adam figürü (`exDef() -> null`) ve Türkçe form ipuçları hiç gösterilmiyor. |
| **P1 (Yüksek)** | 4 | **179+** | (a) Geçerli `tp` taşıyan ancak hareketle tamamen uyumsuz **130** egzersiz (ör. biceps curl → `bench`/`row`, leg curl → `curl`, bench sprint → `bench`, ab pull-in → `row`, dips → `pushup`/`bench`); (b) Biyomekanik olarak hatalı/tutarsız birincil kas bölgesi (`r`) atamaları (**29** kesin/yüksek öncelikli vaka); (c) `k` (tür) ve `c` (kategori) hataları (**21** vaka: statik/izometrik/denge hareketlerinin `k:"w"` olması, vücut ağırlığı hareketlerinin `k:"w"` olması, pliyometrik/denge hareketlerinin `c:"g"`/`c:"e"` olması); (d) `ex-real873.js` içindeki **517** egzersizin tamamında `inc` ve `pr` alanlarının eksik olması. |
| **P2 (Orta)** | 3 | **523+** | (a) **523** (%59,1) egzersizde `sec` (ikincil kaslar) eksikliği (`exlib.js` %100 eksik, `balance.js` %100 eksik, `ex-real873.js` 155 eksik); (b) `MuscleMap.weightedSets` / `recovery` fonksiyonlarının `e.sec` verisini hiç kullanmayıp 5 bölgelik sabit `SYNERGISTS` tablosuna dayanması; (c) Ekipman (`q`) ve prop (`pr`) tutarsızlıkları (**15** vaka, ör. `SMR` köpük rulo egzersizlerinin `Ağırlıksız` işaretlenmesi, `floorpress` prop=`kb`, `chairsquat` `q:"Salon"`). |

---

## Veri Kaynağı Envanteri

- `www/modules/gym/exlib.js`: **360** egzersiz (`EXDB` çekirdeği; Türkçe adlar, `inc`, `pr`, `o` mevcut; `sec` ve `st` yok).
- `www/modules/gym/balance.js`: **8** egzersiz (6 denge + 2 aralıklı yürüyüş; `sec` ve `st` yok).
- `www/modules/gym/ex-real873.js`: **517** egzersiz (`fd_*` ön ekli, `free-exercise-db` kaynaklı; İngilizce adlar ve `st` talimatları var; `inc` ve `pr` yok; 362'sinde `sec` var).
- **Toplam:** **885** benzersiz egzersiz (`0` çakışan ID).

---

## 1. Birincil Kas Bölgesi (`r`) ve Grup (`g`) Doğrulaması

### 1.1 Şema Geçerliliği
- `EXREG` (16 bölge) dışında kalan `r` değeri: **0 / 885**
- `GROUPS` (`Bacak`, `İtiş`, `Çekiş`, `Omuz`, `Kol`, `Karın`) dışında kalan `g` değeri: **0 / 885**
- `r → g` (`GREG` eşleme tablosu) uyumsuzluğu: **0 / 885**

**Bölge (`r`) Dağılımı (885 egzersiz):**  
Omuz: 127 | Ön bacak: 122 | Karın: 94 | Göğüs: 85 | Arka bacak: 78 | Sırt: 75 | Triseps: 72 | Biseps: 53 | Tüm vücut: 36 | Baldır: 28 | Bel: 25 | Ön kol: 25 | Kalça: 24 | İç-dış bacak: 20 | Trapez: 13 | Boyun: 8.

### 1.2 Biyomekanik Olarak Hatalı veya Tutarsız Birincil Kas (`r`) Atamaları (**P1**)

Aşağıdaki egzersizler adları ve `st` talimatları incelenerek doğrulanmış, **29** biyomekanik sınıflandırma hatası/tutarsızlığı tespit edilmiştir:

#### A. Açık Birincil Kas Hataları (11 egzersiz)
| ID | Egzersiz Adı | Mevcut `r` (`g`) | Önerilen `r` | Gerekçe |
|---|---|---|---|---|
| `fd_intermediate_groin_stretch` | Intermediate Groin Stretch | Arka bacak (Bacak) | **İç-dış bacak** | Kasık/addüktör esnetmesi (`groin`), bacağı yana açarak iç bacağı esnetir. |
| `fd_crossover_reverse_lunge` | Crossover Reverse Lunge | Bel (Çekiş) | **Ön bacak** veya **Kalça** | Geri hamle + gövde rotasyonu; birincil yük alt gövde/kalça esnemesindedir. |
| `fd_iron_crosses_stretch` | Iron Crosses (stretch) | Ön bacak (Bacak) | **Bel** veya **Kalça** | Sırtüstü bacağı karşıya çapraz atarak bel/kalça rotasyonu yapar, kuadriseps esnetmez. |
| `fd_rear_leg_raises` | Rear Leg Raises | Ön bacak (Bacak) | **Kalça** veya **Arka bacak** | Bacağı arkaya kaldırma (kalça ekstansiyonu), kuadriseps değil kalça/arka bacaktır. |
| `fd_split_squats` | Split Squats | Arka bacak (Bacak) | **Ön bacak** | Bölünmüş squat (aynı kütüphanedeki `splitsquat` `Ön bacak` olarak kayıtlıdır). |
| `fd_box_jump_multiple_response` | Box Jump (Multiple Response) | Arka bacak (Bacak) | **Ön bacak** veya **Tüm vücut** | Kutuya sıçrama (karşılaştırma: `boxjump` → `Tüm vücut`, `fd_dumbbell_seated_box_jump` → `Ön bacak`). |
| `fd_box_skip` | Box Skip | Arka bacak (Bacak) | **Ön bacak** veya **Tüm vücut** | Kutular arası patlayıcı sıçrama/sekme. |
| `fd_lunge_pass_through` | Lunge Pass Through | Arka bacak (Bacak) | **Ön bacak** | Hamle hareketi; `exlib.js` içindeki tüm hamleler `Ön bacak`tır. |
| `fd_chair_lower_back_stretch` | Chair Lower Back Stretch | Sırt (Çekiş) | **Bel** | Adı doğrudan "Lower Back" olup `sec` içinde `Bel` geçmektedir. |
| `fd_bent_press` | Bent Press | Karın (Karın) | **Omuz** veya **Tüm vücut** | Kettlebell'i baş üstüne iten bileşik omuz/gövde presidir (`tp="crunch"` da hatalıdır). |
| `fd_kettlebell_turkish_get_up_lu` | Kettlebell Turkish Get-Up (Lunge style) | Omuz (Omuz) | **Tüm vücut** | `exlib.js` içindeki `getup` ("Turkish get-up") `Tüm vücut` iken bu varyasyon `Omuz` olarak ayrışmış. |

#### B. Bench Press / Floor Press / Deadlift / Pullover Tutarsızlıkları (18 egzersiz)
`free-exercise-db` ham verisinden miras kalan bu atamalar `exlib.js` sınıflandırmasıyla çelişmektedir:
- **Bench Press varyasyonları `Triseps` atanmış (3):**
  - `fd_bench_press_powerlifting` ("Bench Press - Powerlifting") → `r="Triseps"` (`Göğüs` olmalı; standart bench press).
  - `fd_bench_press_with_chains` ("Bench Press with Chains") → `r="Triseps"` (`Göğüs` olmalı).
  - `fd_reverse_band_bench_press` ("Reverse Band Bench Press") → `r="Triseps"` (`Göğüs` olmalı).
- **Floor Press tutarsızlığı (4):** `exlib.js`'teki `floorpress` ("Yerde dumbbell press") `r="Göğüs"` iken, `ex-real873.js` içindeki 4 floor press (`fd_dumbbell_floor_press`, `fd_floor_press`, `fd_floor_press_with_chains`, `fd_one_arm_floor_press`) `r="Triseps"` atanmış.
- **Deadlift bölge parçalanması (11):** Aynı kalça menteşesi (deadlift) ailesi 4 farklı bölgeye dağılmış durumda:
  - `Sırt` olarak atananlar (`exlib.js`): `deadlift`, `rackpull`, `defdl`.
  - `Bel` olarak atananlar (`ex-real873.js`): `fd_axle_deadlift`, `fd_deadlift_with_bands`, `fd_deadlift_with_chains`, `fd_reverse_band_deadlift`.
  - `Ön bacak` olarak atananlar (`ex-real873.js`): `fd_car_deadlift`, `fd_leverage_deadlift`, `fd_one_arm_side_deadlift`, `fd_rickshaw_deadlift`.
  - *(Not: `exlib.js` içindeki `cableincpush` "Eğimli kablo pushdown" → `r="Sırt"` ve `tp="pulldown"` olarak kayıtlıdır; adında "pushdown" geçtiği için triseps pushdown ile karıştırılmaya açıktır, "Eğimli kablo pulldown" olarak netleştirilmesi önerilir.)*

---

## 2. Hareket Şablonu (`tp`) Doğruluğu

### 2.1 Geçersiz `tp` Değerleri — **P0 (KRİTİK): 131 Egzersiz (%14,8)**

`www/modules/gym/figtpl.js` içinde toplam **54** geçerli şablon (`FigTpl`) tanımlıdır. Ancak `ex-real873.js` içindeki **131** egzersiz `FigTpl` ve `EXCUE` tablolarında **hiç bulunmayan 4 geçersiz `tp` değeri** kullanmaktadır:

| Geçersiz `tp` | Adet | `FigTpl` Durumu | `EXCUE` Durumu | Kullanıcı Etkisi |
|---|---:|---|---|---|
| `stretch` | **82** | Yok (`undefined`) | Yok (`undefined`) | Liste küçük resmi boş, detay ekranında animasyon yok, Türkçe form talimatı boş. |
| `raise` | **25** | Yok (`undefined`) | Yok (`undefined`) | Liste küçük resmi boş, detay ekranında animasyon yok, Türkçe form talimatı boş. |
| `tricep` | **22** | Yok (`undefined`) | Yok (`undefined`) | Liste küçük resmi boş, detay ekranında animasyon yok, Türkçe form talimatı boş. |
| `glute` | **2** | Yok (`undefined`) | Yok (`undefined`) | Liste küçük resmi boş, detay ekranında animasyon yok, Türkçe form talimatı boş. |
| **Toplam** | **131** | | | **Kütüphanenin %14,8'i kırık şablona sahip.** |

#### Geçersiz `tp` Tam Listesi ve Önerilen `FigTpl` Eşlemeleri

**1) `tp="glute"` (2 egzersiz):**
- `fd_downward_facing_balance` ("Downward Facing Balance") → `backext` (veya `plank`)
- `fd_leg_lift` ("Leg Lift") → `legcurl` (veya `legraise`)

**2) `tp="tricep"` (22 egzersiz):**
- `skull` önerilenler (11): `fd_chain_handle_extension`, `fd_lying_close_grip_barbell_tri`, `fd_lying_close_grip_barbe_2`, `fd_lying_triceps_press`, `fd_incline_barbell_triceps_exte`, `fd_tate_press`, `fd_jm_press`, `fd_dumbbell_tricep_extension_pr`, `fd_one_arm_pronated_dumbbell_tr`, `fd_one_arm_supinated_dumbbell_t`, `fd_standing_bent_over_two_arm_d`
- `overheadext` önerilenler (6): `fd_dumbbell_one_arm_triceps_ext`, `fd_kneeling_cable_triceps_exten`, `fd_machine_triceps_extension`, `fd_seated_bent_over_one_arm_dum`, `fd_seated_bent_over_two_arm_dum`, `fd_standing_towel_triceps_exten`
- `bench` önerilenler (3): `fd_board_press`, `fd_close_grip_ez_bar_press`, `fd_pin_presses`
- `pushup` önerilenler (2): `fd_body_up`, `fd_body_tricep_press`

**3) `tp="raise"` (25 egzersiz):**
- `latraise` önerilenler (12): `fd_barbell_incline_shoulder_rai`, `fd_dumbbell_incline_shoulder_ra`, `fd_dumbbell_lying_one_arm_rear_`, `fd_dumbbell_lying_rear_lateral_`, `fd_dumbbell_raise`, `fd_lying_one_arm_lateral_raise`, `fd_lying_rear_delt_raise`, `fd_one_arm_incline_lateral_rais`, `fd_seated_bent_over_rear_delt_r`, `fd_seated_side_lateral_raise`, `fd_single_dumbbell_raise`, `fd_smith_incline_shoulder_raise`
- `frontraise` önerilenler (4): `fd_front_incline_dumbbell_raise`, `fd_side_laterals_to_front_raise`, `fd_standing_dumbbell_straight_a`, `fd_standing_front_barbell_raise`
- `shrug` önerilenler (3): `fd_calf_machine_shoulder_shrug`, `fd_middle_back_shrug`, `fd_smith_machine_behind_the_bac`
- `calf` önerilenler (3): `fd_donkey_calf_raises`, `fd_rocking_standing_calf_raise`, `fd_smith_machine_reverse_calf_r`
- `backext` önerilenler (2): `fd_floor_glute_ham_raise`, `fd_natural_glute_ham_raise`
- `legraise` önerilen (1): `fd_smith_machine_hip_raise`

**4) `tp="stretch"` (82 egzersiz):**
- `hamstretch` önerilenler (38): `fd_90_90_hamstring`, `fd_adductor`, `fd_adductor_groin`, `fd_ankle_circles`, `fd_ankle_on_the_knee`, `fd_anterior_tibialis_smr`, `fd_calf_stretch_elbows_against_`, `fd_calves_smr`, `fd_chair_leg_extended_stretch`, `fd_foot_smr`, `fd_front_leg_raises`, `fd_groin_and_back_stretch`, `fd_hamstring_smr`, `fd_hip_circles_prone`, `fd_it_band_and_glute_stretch`, `fd_iliotibial_tract_smr`, `fd_intermediate_groin_stretch`, `fd_knee_circles`, `fd_leg_up_hamstring_stretch`, `fd_lying_bent_leg_groin`, `fd_lying_crossover`, `fd_lying_glute`, `fd_lying_hamstring`, `fd_peroneals_smr`, `fd_peroneals_stretch`, `fd_piriformis_smr`, `fd_posterior_tibialis_stretch`, `fd_rear_leg_raises`, `fd_runner_s_stretch`, `fd_seated_hamstring`, `fd_seated_hamstring_and_calf_st`, `fd_side_lying_groin_stretch`, `fd_standing_hip_circles`, `fd_standing_soleus_and_achilles`, `fd_the_straddle`, `fd_upper_back_leg_grab`, `fd_pyramid`, `fd_dancer_s_stretch`
- `armstretch` önerilenler (17): `fd_brachialis_smr`, `fd_chair_upper_body_stretch`, `fd_chest_stretch_on_stability_b`, `fd_dynamic_back_stretch`, `fd_elbow_circles`, `fd_elbows_back`, `fd_kneeling_forearm_stretch`, `fd_latissimus_dorsi_smr`, `fd_one_arm_against_wall`, `fd_one_handed_hang`, `fd_overhead_triceps`, `fd_rhomboids_smr`, `fd_round_the_world_shoulder_str`, `fd_seated_biceps`, `fd_seated_front_deltoid`, `fd_shoulder_raise`, `fd_side_wrist_pull`, `fd_tricep_side_stretch`, `fd_wrist_circles` (19 adet üst gövde/kol esnetmesi)
- `qstretch` önerilenler (9): `fd_all_fours_quad_stretch`, `fd_intermediate_hip_flexor_and_`, `fd_looking_at_ceiling`, `fd_lying_prone_quadriceps`, `fd_on_your_back_quad_stretch`, `fd_one_half_locust`, `fd_quadriceps_smr`, `fd_sit_squats` (veya `squat`), `fd_split_squats` (veya `lunge`)
- `twiststretch` önerilenler (12): `fd_chair_lower_back_stretch`, `fd_crossover_reverse_lunge`, `fd_hug_a_ball`, `fd_hug_knees_to_chest`, `fd_iron_crosses_stretch`, `fd_lower_back_smr`, `fd_overhead_stretch`, `fd_pelvic_tilt_into_bridge` (veya `bridge`), `fd_seated_overhead_stretch`, `fd_side_lying_floor_stretch`, `fd_spinal_stretch`, `fd_standing_pelvic_tilt`
- `neckstretch` önerilen (1): `fd_neck_smr`
- Esneme olmayan ancak yanlışlıkla `stretch` atanmış olanlar (3): `fd_frog_hops` → `squat` (veya `highknees`), `fd_stomach_vacuum` → `plank`, `fd_toe_touchers` → `crunch` (veya `hamstretch`).

---

### 2.2 Geçerli Ancak Hareketle Uyumsuz `tp` Atamaları — **P1 (YÜKSEK): 130 Egzersiz**

**Kök Neden:** `ex-real873.js` oluşturulurken şablon atayıcı betik egzersiz adında `"bench"`, `"pulley"`, `"pull"`, `"curl"` gibi kelimeleri bağlamsız alt-dize (substring) olarak eşlemiş, eşleşmeyenleri ise kas bölgesinin varsayılan şablonuna (`squat`, `crunch`, `hinge`, `ohp`, `row`) düşürmüştür.

| Hata Grubu | Adet | Etkilenen ID + Ad + Mevcut `tp` → Önerilen `tp` |
|---|---:|---|
| **Biceps/Wrist Curl → `bench`** | 4 | `fd_lying_high_bench_barbell_cur` ("Lying High Bench Barbell Curl") `bench→curl`; `fd_palms_down_wrist_curl_over_a` ("Palms-Down Wrist Curl Over A Bench") `bench→curl`; `fd_palms_up_barbell_wrist_curl_` ("Palms-Up Barbell Wrist Curl Over A Bench") `bench→curl`; `fd_standing_one_arm_dumbbell_cu` ("Standing One-Arm Dumbbell Curl Over Incline Bench") `bench→curl` |
| **Biceps/Wrist Curl → `row`** | 2 | `fd_lying_close_grip_bar_curl_on` ("Lying Close-Grip Bar Curl On High Pulley") `row→curl`; `fd_seated_two_arm_palms_up_low_` ("Seated Two-Arm Palms-Up Low-Pulley Wrist Curl") `row→curl` |
| **Hamstring Curl → `curl` (kol)** | 1 | `fd_seated_band_hamstring_curl` ("Seated Band Hamstring Curl") `curl→legcurl` |
| **Karın / Bacak / Kürek / Dips → `bench`** | 7 | `fd_barbell_rollout_from_bench` `bench→plank`; `fd_bench_sprint` `bench→highknees`; `fd_flat_bench_leg_pull_in` `bench→legraise`; `fd_seated_flat_bench_leg_pull_i` `bench→legraise`; `fd_straight_bar_bench_mid_rows` `bench→row`; `fd_weighted_bench_dip` `bench→dips`; `fd_forward_drag_with_press` `bench→walk` |
| **Dips → `pushup`** | 1 | `fd_ring_dips` ("Ring Dips") `pushup→dips` |
| **Ab Pull-In / İp Tırmanma → `row`** | 2 | `fd_exercise_ball_pull_in` ("Exercise Ball Pull-In") `row→legraise`; `fd_rope_climb` ("Rope Climb") `row→pullup` |
| **Pull-Up / Chin-Up / Muscle Up → `row`** | 4 | `fd_kipping_muscle_up` `row→pullup`; `fd_mixed_grip_chin` `row→pullup`; `fd_muscle_up` `row→pullup`; `fd_weighted_pull_ups` `row→pullup` |
| **Pulldown / Row → `pullup`** | 4 | `fd_rope_straight_arm_pulldown` `pullup→pulldown`; `fd_wide_grip_pulldown_behind_th` `pullup→pulldown`; `fd_underhand_cable_pulldowns` `pullup→pulldown`; `fd_kneeling_high_pulley_row` `pullup→seatedrow` *(not: `scappull` hariç)* |
| **Overhead Triceps → `ohp`** | 2 | `fd_sled_overhead_triceps_extens` `ohp→overheadext`; `fd_speed_band_overhead_triceps` `ohp→overheadext` |
| **Balance Board → `calf`** | 1 | `fd_balance_board` ("Balance Board") `calf→onefoot` |
| **Hip Flexion → `squat`** | 1 | `fd_hip_flexion_with_band` ("Hip Flexion with Band") `squat→legraise` |
| **Turkish Get-Up → `lunge`** | 1 | `fd_kettlebell_turkish_get_up_lu` `lunge→situp` (tutarlılık: `getup` → `situp`) |
| **Sled / Carry / Çeviklik / Sıçrama → `squat`** | 21 | `fd_alternate_leg_diagonal_bound`, `fd_depth_jump_leap`, `fd_dumbbell_seated_box_jump`, `fd_lateral_box_jump`, `fd_lateral_cone_hops`, `fd_linear_depth_jump`, `fd_side_hop_sprint`, `fd_side_standing_long_jump`, `fd_single_leg_hop_progression`, `fd_single_leg_lateral_hop`, `fd_single_leg_stride_jump` (`squat→highknees`); `fd_backward_drag`, `fd_bear_crawl_sled_drags`, `fd_carioca_quick_step`, `fd_conan_s_wheel`, `fd_rickshaw_carry`, `fd_side_to_side_box_shuffle`, `fd_single_cone_sprint_drill`, `fd_sled_drag_harness`, `fd_sled_push`, `fd_yoke_walk` (`squat→walk`) |
| **Strongman Yerden Kaldırma → `squat`** | 5 | `fd_atlas_stone_trainer`, `fd_atlas_stones`, `fd_keg_load`, `fd_sandbag_load`, `fd_tire_flip` (`squat→hinge`) |
| **Pliyometrik Sıçrama / Sekme → `hinge`** | 5 | `fd_box_jump_multiple_response` (`hinge→stepup`), `fd_box_skip` (`hinge→stepup`), `fd_hurdle_hops` (`hinge→highknees`), `fd_standing_long_jump` (`hinge→highknees`), `fd_stride_jump_crossover` (`hinge→highknees`) |
| **Rotasyon / Yan Eğilme / Windmill → `crunch`** | 14 | `fd_bent_press`, `fd_cable_judo_flip`, `fd_double_kettlebell_windmill`, `fd_kettlebell_windmill`, `fd_kneeling_cable_crunch_with_a`, `fd_landmine_180_s`, `fd_pallof_press_with_rotation`, `fd_plate_twist`, `fd_russian_twist`, `fd_seated_barbell_twist`, `fd_spell_caster`, `fd_standing_cable_wood_chop` (`crunch→woodchop`); `fd_bosu_ball_cable_crunch_with_`, `fd_weighted_ball_side_bend` (`crunch→sidebend`) |
| **Bacak/Kalça Kaldırma → `crunch`** | 6 | `fd_bottoms_up`, `fd_butt_ups`, `fd_cocoons`, `fd_seated_leg_tucks`, `fd_side_jackknife`, `fd_tuck_crunch` (`crunch→legraise`) |
| **Tam Mekik (Sit-Up) → `crunch`** | 4 | `fd_3_4_sit_up`, `fd_decline_crunch` / `fd_frog_sit_ups`, `fd_weighted_sit_ups_with_bands`, `fd_janda_sit_up` (`crunch→situp`) |
| **Sağlık Topu Atma / Çarpma → `row`/`crunch`/`ohp`** | 9 | `fd_backward_medicine_ball_throw`, `fd_catch_and_overhead_throw`, `fd_medicine_ball_scoop_throw`, `fd_standing_two_arm_overhead_th`, `fd_supine_chest_throw`, `fd_supine_one_arm_overhead_thro`, `fd_supine_two_arm_overhead_thro` (`row→woodchop`); `fd_one_arm_medicine_ball_slam` (`crunch→woodchop`); `fd_overhead_slam` (`ohp→woodchop`) |
| **Göğüs Pas / Atma → `bench`** | 5 | `fd_chest_push_from_3_point_stan`, `fd_chest_push_multiple_response`, `fd_chest_push_single_response`, `fd_chest_push_with_run_release`, `fd_medicine_ball_chest_pass` (`bench→pushup`) |
| **Fly / Crossover → `bench`** | 3 | `fd_around_the_worlds`, `fd_cross_over_with_bands`, `fd_one_arm_flat_bench_dumbbell_` (`bench→fly`) |
| **Incline Press → düz `bench`** | 4 | `fd_hammer_grip_incline_db_bench`, `fd_incline_cable_chest_press`, `fd_incline_dumbbell_bench_with_`, `fd_straight_raises_on_incline_b` (`bench→incline` veya `frontraise`) |
| **Skull Crusher → `bench`** | 1 | `fd_decline_close_grip_bench_to_` ("Decline Close-Grip Bench To Skull Crusher") `bench→skull` |
| **Pullover → `row` / `bench`** | 5 | `fd_front_raise_and_pullover`, `fd_straight_arm_dumbbell_pullov`, `fd_wide_grip_decline_barbell_pu` (`row→skull`); `pullover`, `bbpullover` (`bench→skull`) |
| **Omuz Kaldırma / Rotasyon → `ohp` / `row` / `curl`** | 9 | `fd_car_drivers` (`ohp→frontraise`), `fd_crucifix`, `fd_external_rotation_with_band`, `fd_external_rotation_with_cable`, `fd_internal_rotation_with_band`, `fd_one_arm_side_laterals` (`ohp→latraise`), `fd_bent_over_low_pulley_side_la` (`row→latraise`), `extrot`, `cableintrot` (`curl→latraise`) |
| **Upright Row → `curl` / `row`** | 7 | `bandupright`, `dbupright`, `dbupright1`, `smithupright` (`curl→shrug`); `fd_smith_machine_one_arm_uprigh`, `fd_upright_barbell_row`, `fd_upright_cable_row` (`row→shrug`) |
| **Oturarak/Makine Kürek → eğilerek `row`** | 2 | `fd_elevated_cable_rows`, `fd_leverage_iso_row` (`row→seatedrow`) |

*(Not — **P2:** `exlib.js` içindeki **18** esneme egzersizi (`c:"e"`) kasıtlı olarak en yakın dinamik hareket şablonunu kullanmaktadır — ör. `hipflexor`→`lunge`, `catstretch`→`plank`, `toetouch`→`hinge`, `superman`→`backext`, `tristretch`→`overheadext`. Bunlar kırık değildir ancak `FigTpl` içine genel esneme varyantları eklenirse daha doğru gösterilebilir.)*

---

## 3. Ekipman (`q`), Kategori (`c`), Tür (`k`) ve Prop (`pr`) Tutarlılığı

### 3.1 Şema Geçerliliği
- Geçersiz `q` (`Ağırlıksız`, `Ev tipi`, `Salon`): **0 / 885** (Salon: 327, Ev tipi: 350, Ağırlıksız: 208)
- Geçersiz `c` (`g`, `e`, `k`, `p`, `d`): **0 / 885** (`g`: 679, `e`: 123, `p`: 61, `k`: 16, `d`: 6)
- Geçersiz `k` (`w`, `b`, `t`, `i`, `c`): **0 / 885** (`w`: 594, `b`: 132, `t`: 135, `c`: 15, `i`: 9)
- Geçersiz `l` (`Başlangıç`, `Orta`, `İleri`): **0 / 885**
- **Eksik alanlar (P1):** `ex-real873.js` içindeki **517** egzersizin tamamında `inc` (ağırlık artış adımı) ve `pr` (figür ekipman ikonu: `bar`, `db`, `kb`, `-`) alanları **hiç tanımlanmamıştır** (`exlib.js` ve `balance.js` içindeki 368 egzersizin tamamında mevcuttur).

### 3.2 Tür (`k`) Hataları — **P1 (15 kesin vaka)**
- **Statik / İzometrik / Denge hareketleri ağırlıklı (`w`) veya tekrarlı (`b`) işaretlenmiş (5):**
  - `fd_balance_board` ("Balance Board") → `k="w"` (`k="t"` olmalı; denge tahtasında süre tutma).
  - `fd_crucifix` ("Crucifix") → `k="w"` (`k="t"` olmalı; izometrik kol açış tutuşu).
  - `fd_downward_facing_balance` ("Downward Facing Balance") → `k="w"` (`k="t"` olmalı; top üstünde denge tutuşu).
  - `fd_isometric_wipers` ("Isometric Wipers") → `k="b"` (`k="t"` olmalı).
  - `inchworm` ("Tırtıl") → `c="e"` (Esneme) olduğu halde `k="i"` (aralıklı); diğer tüm esnemeler `k="t"`dir.
- **Vücut ağırlığı hareketleri ağırlıklı (`k="w"`) işaretlenmiş (9):**
  - `chairsquat` ("Sandalye squat") → `k="w"`, `q="Salon"` (`k="b"`, `q="Ağırlıksız"` veya `"Ev tipi"` olmalı!).
  - `fd_one_arm_chin_up` ("One Arm Chin-Up") → `k="w"` (`k="b"` olmalı).
  - `fd_ring_dips` ("Ring Dips") → `k="w"` (`k="b"` olmalı).
  - `fd_suspended_push_up` ("Suspended Push-Up") → `k="w"` (`k="b"` olmalı).
  - `fd_push_ups_with_feet_on_an_exe` ("Push-Ups With Feet On An Exercise Ball") → `k="w"` (`k="b"` olmalı).
  - `dipschest` ("Paralel bar dips (göğüs)") ve `paralleldip` ("Paralel bar dips") → `k="w"` iken `dipstri` ("Paralel bar dips (triceps)") `k="b"` olarak tutarsız işaretlenmiş.
  - `dipraise` ("Paralel barda diz kaldırma") → `k="w"` (`k="b"` olmalı).
  - `susprow` ("Askıda kürek") → `k="w"` (`k="b"` olmalı).
- **Ağırlıklı hareket vücut ağırlığı (`k="b"`) işaretlenmiş (1):**
  - `fd_dumbbell_seated_box_jump` ("Dumbbell Seated Box Jump") → `k="b"` (`k="w"` olmalı; dambıl ile yapılıyor).

### 3.3 Kategori (`c`) Hataları — **P1 (6 kesin vaka)**
- `jumpsquat` ("Sıçrama squat") → `c="g"` (`c="p"` Pliyometrik olmalı).
- `fd_balance_board` ("Balance Board") → `c="g"` (`c="d"` Denge olmalı).
- `fd_downward_facing_balance` ("Downward Facing Balance") → `c="g"` (`c="d"` Denge olmalı).
- `fd_one_arm_medicine_ball_slam` ("One-Arm Medicine Ball Slam") → `c="g"` (`c="p"` Pliyometrik olmalı).
- `fd_plyo_kettlebell_pushups` ("Plyo Kettlebell Pushups") → `c="g"` (`c="p"` Pliyometrik olmalı).
- `fd_frog_hops` ("Frog Hops") → `c="e"` Esneme (`c="p"` Pliyometrik olmalı; sıçrama egzersizi).

### 3.4 Ekipman (`q`) ve Prop (`pr`) Tutarsızlıkları — **P2 (15 vaka)**
- **Köpük rulo (SMR) egzersizleri `q="Ağırlıksız"` işaretlenmiş (10):** `fd_brachialis_smr`, `fd_calves_smr`, `fd_hamstring_smr`, `fd_iliotibial_tract_smr`, `fd_latissimus_dorsi_smr`, `fd_lower_back_smr`, `fd_peroneals_smr`, `fd_piriformis_smr`, `fd_quadriceps_smr`, `fd_rhomboids_smr` — talimatlarında açıkça `foam roller` istenmesine rağmen `q="Ağırlıksız"` (`fd_anterior_tibialis_smr` ise `Ev tipi`; tutarsız).
- **Adında ekipman geçen ancak `q="Ağırlıksız"` olanlar (2):** `fd_close_grip_push_up_off_of_a_` (dumbbell), `fd_crunch_legs_on_exercise_ball` (exercise ball) → `Ev tipi` olmalı.
- **Adında "Bodyweight" geçip ekipmanlı işaretlenenler (2):** `fd_bodyweight_mid_row` (`q="Ev tipi"`, barfiks barı gerekir — kabul edilebilir ama adla çelişiyor), `fd_bodyweight_flyes` (`q="Salon"`, talimatlarında iki adet yüklü EZ bar kullanılıyor — `free-exercise-db` kaynaklı yanıltıcı ad).
- **Yanlış figür prop'u (`pr`) (1):** `floorpress` ("Yerde dumbbell press") → `pr="kb"` (kettlebell çiziyor, `pr="db"` olmalı).

---

## 4. İkincil Kaslar (`sec`) ve `MuscleMap` Analizi

### 4.1 Kapsam ve Geçerlilik
| Kaynak Dosya | Toplam | `sec` Var | `sec` Yok | Eksiklik Oranı |
|---|---:|---:|---:|---:|
| `exlib.js` | 360 | 0 | 360 | **%100,0** |
| `balance.js` | 8 | 0 | 8 | **%100,0** |
| `ex-real873.js` | 517 | 362 | 155 | **%30,0** |
| **Toplam** | **885** | **362 (%40,9)** | **523 (%59,1)** | **%59,1** |

- `ex-real873.js` içinde `sec` eksik olan **155** egzersizin dağılımı: **107** güç (`c="g"`), **46** esneme (`c="e"`), **2** pliyometrik (`c="p"`).
- `sec` içinde geçersiz kas adı (`EXREG` veya `MuscleMap.REGIONS` dışında): **0** (100% geçerli).
- `sec` içinde birincil kas (`r`) tekrarı: **0**.
- `sec` kas frekansları (362 egzersiz içinde): Kalça (139), Omuz (132), Baldır (119), Arka bacak (114), Triseps (99), Bel (67), Ön kol (66), Ön bacak (64), Trapez (63), Göğüs (47), Karın (46), Biseps (45), İç-dış bacak (36), Sırt (35), Boyun (1).

### 4.2 `MuscleMap` Mimari Uyumsuzluğu (**P2**)
`www/modules/gym/musclemap.js` (satır 56–92) incelendiğinde `MuscleMap.weightedSets()` ve `MuscleMap.recovery()` fonksiyonlarının egzersiz nesnelerindeki `e.sec` alanını **hiç okumadığı** görülmüştür. Bunun yerine yalnızca 5 birincil bölge için sabit bir `SYNERGISTS` sözlüğü kullanılmaktadır (`Göğüs→[Triseps,Omuz]`, `Sırt→[Biseps,Ön kol,Bel]`, `Omuz→[Triseps,Trapez]`, `Ön bacak→[Kalça,Arka bacak]`, `Arka bacak→[Kalça,Bel]`). Sonuç olarak:
1. `ex-real873.js` içinde özenle taşınan 362 egzersizin gerçek `sec` verisi haftalık set ağırlıklandırmasına ve toparlanma (recovery) hesabına yansımamaktadır.
2. `Kalça`, `Karın`, `Bel`, `Trapez` ve `Tüm vücut` birincil bölgeleri için hiçbir sinerjist kredi tanımlanmamıştır.

---

## Önceliklendirilmiş Aksiyon Özeti

1. **[P0 — Acil]** `ex-real873.js` içindeki **131** geçersiz `tp` (`stretch`, `raise`, `tricep`, `glute`) geçerli `FigTpl` anahtarlarına (`hamstretch`, `qstretch`, `armstretch`, `twiststretch`, `neckstretch`, `latraise`, `frontraise`, `shrug`, `calf`, `backext`, `legraise`, `skull`, `overheadext`, `bench`, `pushup`, `bridge`, `legcurl`) eşlenmeli.
2. **[P1 — Yüksek]** `ex-real873.js` içindeki **130** anlamsal `tp` uyumsuzluğu (özellikle `"bench"`/`"pulley"`/`"curl"` alt-dize hataları) düzeltilmeli.
3. **[P1 — Yüksek]** **29** birincil kas (`r`) hatası/tutarsızlığı (groin stretch → `İç-dış bacak`, powerlifting bench → `Göğüs`, split squats → `Ön bacak`, deadlift/floor press standardizasyonu) ve **21** `k`/`c` hatası (`chairsquat`, `fd_balance_board`, `fd_crucifix`, `jumpsquat`, `fd_frog_hops` vb.) düzeltilmeli.
4. **[P1 — Yüksek]** `ex-real873.js` içindeki 517 egzersize varsayılan `inc` (ve mümkünse `pr`) değerleri eklenmeli.
5. **[P2 — Orta]** `exlib.js` (360) egzersizlerine `sec` eklenip `MuscleMap.weightedSets` / `recovery` fonksiyonları varsa `e.sec` verisini (yoksa `SYNERGISTS` yedeğini) okuyacak şekilde güncellenmeli; 15 `q`/`pr` tutarsızlığı giderilmeli.
