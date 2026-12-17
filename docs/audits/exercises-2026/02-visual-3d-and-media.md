# NeoWell Egzersiz Kütüphanesi — Görsel, 3D ve Medya Bütünlüğü Denetim Raporu

**Denetçi:** Bağımsız QA Denetçisi #2 (Görseller, 3D ve Medya Bütünlüğü)  
**Kapsam:** Tüm egzersiz kataloğu (`www/modules/gym/exlib.js` + `www/modules/gym/ex-real873.js`), 3D görüntüleyici (`www/modules/gym/ex3d.js`), kütüphane/detay arayüzü (`www/modules/gym/exui.js`), liste küçük resimleri (`www/modules/gym/figtpl.js`), kas haritası (`www/modules/gym/musclemap.js`) ve disk üzerindeki tüm medya dosyaları (`www/ex/`, `www/ex3d/`).

> [!IMPORTANT]
> **Katalog Sayısı Notu:** Denetim isteğinde 885 egzersiz belirtilmiş olsa da, uygulamada çalışma zamanında yüklenen toplam yerleşik egzersiz sayısı **877**'dir (`exlib.js`: **360** temel egzersiz + `ex-real873.js`: **517** ek egzersiz = **877**). Tüm istatistikler ve disk doğrulamaları bu **877** egzersizin tamamı üzerinden programatik olarak hesaplanmıştır.

---

## Yönetici Özeti ve Kritik Bulgular

| Öncelik | Bulgu | Etki / Kapsam |
|---|---|---|
| **P0 (Kritik)** | **3D Hareket Sprite'larında %91,8 Görsel-Egzersiz Uyuşmazlığı** (`ex3d.js` / `ex-real873.js` / `exlib.js`) | 3D hareket gösteren **694** egzersizin **637'si (%91,8)** yanlış ekipman, yanlış açı/pozisyon veya **tamamen ilgisiz bir hareket** göstermektedir. Bunların **376'sı (%54,2) ağır/absürt uyumsuzluktur** (örn. *Boyun direnci* ve *El bileği rotasyonu* için **Halterli Back Squat**, *Bilek curl* ve *Bench Sprint* için **Düz Halter Bench Press**, *Prowler Sprint* ve *Sağlık Topu Fırlatma* için **Eğilerek Barbell Row** gösterilmesi). |
| **P0 (Kritik)** | **Gerçek `free-exercise-db` Fotoğraflarının Yanlış 3D Sprite Uğruna Gizlenmesi** (`exui.js:93`) | Diskte doğru ve hazır 2 kareli fotoğrafı (`e.im === 2`) bulunan **225** Kova A egzersizinin fotoğrafları `!has3dMv` koşuluyla gizlenmektedir. Bunların **188'i** yanlış 3D sprite göstermekte, **78'i** ise **ağır uyumsuz** 3D sprite yüzünden doğru fotoğrafını kaybetmektedir (örn. *Amudiye şınav* gerçek fotoğrafı yerine ayakta dumbbell OHP; *Kalça geri tekme* gerçek fotoğrafı yerine yatarak leg curl makinesi gösterir). |
| **P1 (Yüksek)** | **Kütüphane Listesinde 131 Egzersizin Küçük Resminin (Thumbnail) Boş Çıkması** (`exui.js:22` + `figtpl.js`) | `ex-real873.js` içinde kullanılan 4 `tp` anahtarı (`stretch`: 82, `raise`: 25, `tricep`: 22, `glute`: 2) `FigTpl` nesnesinde tanımlı değildir. Liste ekranında **131 / 877 (%14,9)** egzersizin sol küçük resim kutusu tamamen boş görünür. |
| **P1 (Yüksek)** | **50 Egzersizde Hem 3D Hareket Hem Fotoğraf Yok (Yalnızca 3D Kas Gövdesi)** | Kova C'deki **50 (%5,7)** egzersizde kullanıcı hareketin nasıl yapıldığını gösteren hiçbir görsel (ne 3D animasyon ne fotoğraf) göremez; yalnızca statik kas vurgusu sunulur. |
| **P2 (Orta)** | **91 Egzersizde İkincil Kaslar Varsayılan Gövde Yüzünde Görünmez** (`ex3d.js`) | `Ex3D.defaultSide(pri)` birincil kası doğru yüzde açsa da, **91** egzersizde listelenen ikincil kasların (`sec`) hiçbiri varsayılan yüzde elips içermediği için (örn. *Ön bacak* ön yüzde açılır, sinerjist *Kalça/Arka bacak* yalnızca arka yüzde vardır) ilk ekranda ikincil kas vurgusu görünmez. |
| **P2 (Orta)** | **Diskte 2 Boş Egzersiz Klasörü** (`www/ex/kbhalo`, `www/ex/kboverhead`) | `im: 0` işaretli 2 egzersiz için diskte içi tamamen boş klasörler kalmıştır. |

---

## 1. Tüm 877 Egzersizin Görsel Kovalarına Sınıflandırılması

`exui.js` (satır 91–106) ve `ex3d.js` (satır 64–67, 87–91) mantığına göre her egzersizin detay sayfasındaki görsel sunumu 3 kesin kovaya ayrılır:

| Kova | Tanım | Egzersiz Sayısı | Oran |
|---|---|---:|---:|
| **Kova A** | **3D Hareket Animasyonu Var** (`Ex3D.moveKey(e)` truthy) — Varsayılan olarak 2 kareli 3D hareket açılır, *3D Kaslar* sekmesine geçilebilir. (`!has3dMv` nedeniyle fotoğraf gizlenir) | **694** | **%79,1** |
| └─ *Kova A1* | Kova A içinde olup diskte gerçek fotoğrafı (`e.im > 0`) bulunan ancak gizlenenler | *225* | *%25,7* |
| └─ *Kova A2* | Kova A içinde olup fotoğrafı bulunmayanlar (`e.im === 0`) | *469* | *%53,5* |
| **Kova B** | **3D Hareket Yok, Gerçek Fotoğraf Var** (`e.im > 0`) + **3D Kas Gövdesi** | **133** | **%15,2** |
| **Kova C** | **3D Hareket Yok VE Fotoğraf Yok** (`e.im === 0`) — **YALNIZCA 3D Kas Gövdesi** | **50** | **%5,7** |
| **TOPLAM** | `EXDB` (360 temel + 517 `EX_REAL873`) | **877** | **%100,0** |

### 1.1. Kova A — 19 3D Sprite Başına Egzersiz Dağılımı

`Ex3D.MOVES` toplam 20 `tp` anahtarını (`hamstretch` ve `stretch` ikisi de `"stretch"` hedefine gider) **19 benzersiz 3D sprite** dosyasına eşler:

| 3D Sprite (`ex3d/mv/<key>`) | 3D Render Gerçekte Ne Gösteriyor? (Görsel Olarak Doğrulandı) | Egzersiz Sayısı |
|---|---|---:|
| `squat` | Ayakta **Halterli Back Squat** (bar omuz/trapez arkasında, ön bacak vurgulu) | **92** |
| `stretch` | Ayakta **Öne Eğilerek Arka Bacak Esnetme** (hamstring + baldır + kalça + bel vurgulu) | **90** |
| `hinge` | Ayakta **Halterli Deadlift / RDL** (düz bar kaval kemiği önünde, arka bacak + kalça vurgulu) | **84** |
| `ohp` | Ayakta **Çift Dumbbell Omuz Press** (iki altıgen dumbbell ile overhead press, omuz vurgulu) | **65** |
| `bench` | Düz Sehpada **Halterli Flat Bench Press** (düz bar, göğüs + triseps vurgulu) | **64** |
| `curl` | Ayakta **Çift Dumbbell Biceps Curl** (iki dumbbell, biseps + ön kol vurgulu) | **64** |
| `row` | Ayakta **Öne Eğilerek Halterli Row** (düz bar, sırt + lat + arka omuz vurgulu) | **57** |
| `crunch` | Yerde Sırtüstü **Vücut Ağırlığı Crunch** (dizler bükülü, eller baş arkasında, karın vurgulu) | **53** |
| `pushup` | Yerde **Standart Şınav** (eller omuz genişliğinde, göğüs + ön omuz + triseps vurgulu) | **22** |
| `lunge` | Ayakta **Çift Dumbbell Lunge (Hamle)** (iki altıgen dumbbell yanda, ön bacak + kalça vurgulu) | **20** |
| `fly` | Düz Sehpada **Çift Dumbbell Fly** (düz sehpa, göğüs + ön omuz vurgulu) | **19** |
| `calf` | Blok Üstünde **Ayakta Ağırlıksız Calf Raise** (ağırlıksız, baldır vurgulu) | **12** |
| `pullup` | Yatay Barda **Üstten Tutuşlu Barfiks (Pull-Up)** (sırt + lat vurgulu) | **11** |
| `plank` | Yerde **Ön Kol Plank** (`-0`: diz üstü başlangıç, `-1`: tam ön kol plank, karın vurgulu) | **9** |
| `shrug` | Ayakta **Çift Dumbbell Shrug (Omuz Silkme)** (iki altıgen dumbbell yanda, üst trapez vurgulu) | **8** |
| `legcurl` | Makinede **Yüzüstü Yatarak Leg Curl** (lying leg curl makinesi, arka bacak + baldır vurgulu) | **7** |
| `latraise` | Ayakta **Çift Dumbbell Lateral Raise** (iki altıgen dumbbell, yan omuz vurgulu) | **6** |
| `pushdown` | Üst Kabloda **İp (Rope) ile Triceps Pushdown** (yüksek makara + ip aparatı, triseps vurgulu) | **6** |
| `dips` | **Paralel Bar Dips** (paralel bar üzerinde, göğüs + triseps + ön omuz vurgulu) | **5** |
| **TOPLAM** | **19 Sprite** | **694** |

### 1.2. Kova C — Hiç Hareket Görseli Olmayan 50 Egzersiz (Yalnızca 3D Kas Gövdesi)

Kova C'deki **50** egzersizin tamamında `e.im === 0` ve `Ex3D.moveKey(e) === null` durumundadır. `tp` ve bölge dağılımı:
- **`tp` dağılımı:** `raise` (**25**), `tricep` (**22**), `glute` (**2**), `overheadext` (**1**).
- **Bölge dağılımı:** Triseps (**23**), Omuz (**16**), Baldır (**3**), Trapez (**2**), Kalça (**2**), Arka bacak (**2**), Sırt (**1**), Karın (**1**).

**Kova C Örnekleri (50 egzersizden seçmeler):**
1. `kboverhead` — *Kettlebell baş üstü triceps* (`r=Triseps`, `tp=overheadext`, `im=0`)
2. `fd_board_press` — *Board Press* (`r=Triseps`, `tp=tricep`, `im=0`)
3. `fd_body_up` — *Body-Up* (`r=Triseps`, `tp=tricep`, `im=0`)
4. `fd_close_grip_ez_bar_press` — *Close-Grip EZ-Bar Press* (`r=Triseps`, `tp=tricep`, `im=0`)
5. `fd_jm_press` — *JM Press* (`r=Triseps`, `tp=tricep`, `im=0`)
6. `fd_dumbbell_one_arm_triceps_ext` — *Dumbbell One-Arm Triceps Extension* (`r=Triseps`, `tp=tricep`, `im=0`)
7. `fd_incline_barbell_triceps_exte` — *Incline Barbell Triceps Extension* (`r=Triseps`, `tp=tricep`, `im=0`)
8. `fd_kneeling_cable_triceps_exten` — *Kneeling Cable Triceps Extension* (`r=Triseps`, `tp=tricep`, `im=0`)
9. `fd_barbell_incline_shoulder_rai` — *Barbell Incline Shoulder Raise* (`r=Omuz`, `tp=raise`, `im=0`)
10. `fd_dumbbell_lying_rear_lateral_` — *Dumbbell Lying Rear Lateral Raise* (`r=Omuz`, `tp=raise`, `im=0`)
11. `fd_front_incline_dumbbell_raise` — *Front Incline Dumbbell Raise* (`r=Omuz`, `tp=raise`, `im=0`)
12. `fd_donkey_calf_raises` — *Donkey Calf Raises* (`r=Baldır`, `tp=raise`, `im=0`)
13. `fd_calf_machine_shoulder_shrug` — *Calf-Machine Shoulder Shrug* (`r=Trapez`, `tp=raise`, `im=0`)
14. `fd_floor_glute_ham_raise` — *Floor Glute-Ham Raise* (`r=Arka bacak`, `tp=raise`, `im=0`)
15. `fd_downward_facing_balance` — *Downward Facing Balance* (`r=Kalça`, `tp=glute`, `im=0`)
16. `fd_leg_lift` — *Leg Lift* (`r=Kalça`, `tp=glute`, `im=0`)

---

## 2. Görsel-Egzersiz Doğruluk Denetimi (KRİTİK — P0)

`ex3d.js` satır 8'deki yorum satırı şu iddiada bulunur:
> `/* Strict 1-to-1 movement sprites under www/ex3d/mv/<key>-{0,1}.webp (never show a mismatched exercise image) */`

Programatik ve görsel doğrulama bu iddianın **tam tersini** kanıtlamaktadır. Kova A'daki **694** egzersizin tamamı, ilgili 3D sprite'ın fiilen tasvir ettiği hareket/ekipman/duruşla tek tek karşılaştırılmıştır:

### 2.1. Sprite Bazlı Doğruluk Tablosu (694 Egzersiz)

| Sprite | Toplam | Tam Uyumlu | Toplam Uyumsuz | Uyumsuzluk % | Ekipman Farklı | Açı/Pozisyon Farklı | Ağır / İlgisiz Hareket |
|---|---:|---:|---:|---:|---:|---:|---:|
| `squat` | 92 | 15 | **77** | %84 | 12 | 11 | **54** |
| `stretch` | 90 | 3 | **87** | %97 | 0 | 6 | **81** |
| `hinge` | 84 | 12 | **72** | %86 | 8 | 7 | **57** |
| `ohp` | 65 | 3 | **62** | %95 | 30 | 10 | **22** |
| `bench` | 64 | 4 | **60** | %94 | 29 | 6 | **25** |
| `curl` | 64 | 2 | **62** | %97 | 23 | 23 | **16** |
| `row` | 57 | 2 | **55** | %96 | 25 | 0 | **30** |
| `crunch` | 53 | 1 | **52** | %98 | 0 | 12 | **40** |
| `pushup` | 22 | 1 | **21** | %95 | 0 | 21 | 0 |
| `lunge` | 20 | 2 | **18** | %90 | 11 | 2 | **5** |
| `fly` | 19 | 1 | **18** | %95 | 0 | 3 | **15** |
| `calf` | 12 | 1 | **11** | %92 | 5 | 0 | **6** |
| `pullup` | 11 | 1 | **10** | %91 | 1 | 4 | **5** |
| `plank` | 9 | 1 | **8** | %89 | 0 | 0 | **8** |
| `shrug` | 8 | 1 | **7** | %88 | 5 | 0 | **2** |
| `legcurl` | 7 | 1 | **6** | %86 | 0 | 0 | **6** |
| `latraise` | 6 | 1 | **5** | %83 | 2 | 0 | **3** |
| `pushdown` | 6 | 2 | **4** | %67 | 3 | 0 | **1** |
| `dips` | 5 | 3 | **2** | %40 | 2 | 0 | 0 |
| **TOPLAM** | **694** | **57 (%8,2)** | **637 (%91,8)** | **%91,8** | **156** | **105** | **376** |

> [!CAUTION]
> **Saklanan Gerçek Fotoğraflar:** Uyumsuz **637** egzersizin **188'inde** (`e.im === 2`) disk üzerinde doğru `free-exercise-db` fotoğrafları halihazırda mevcuttur. Bunların **78'i** ağır/absürt kategoride olmasına rağmen `exui.js:93` (`!has3dMv`) nedeniyle kullanıcıya doğru fotoğraf yerine yanlış 3D sprite gösterilmektedir.

### 2.2. Detaylı Kırılım: `squat` (92 Egzersiz — Render: Halterli Back Squat)

`squat` sprite'ı ayakta çift bacak **Barbell Back Squat** göstermesine rağmen, kendisine bağlı 92 egzersizin kırılımı şöyledir:
- **Halterli Back Squat ailesi:** 27 (bunların 15'i tam uyumlu standart/derin/kutu/zincirli back squat; geri kalanı özel varyasyon)
- **Pliyometrik / Sıçrama / Koşu (`jumpsquat`, `longjump`, `rocketjump`, `thruster`, `fd_depth_jump_leap`, `fd_lateral_box_jump`, `fd_carioca_quick_step` vb.):** **18**
- **Strongman / Kızak / Ağırlık Taşıma (`fd_atlas_stones`, `fd_backward_drag`, `fd_bear_crawl_sled_drags`, `fd_conan_s_wheel`, `fd_tire_flip`, `fd_keg_load`, `fd_rickshaw_carry` vb.):** **11**
- **Tek Bacak / Split / Pistol / Diz Üstü (`fd_kettlebell_pistol_squat`, `fd_one_leg_barbell_squat`, `fd_single_leg_high_box_squat`, `fd_kneeling_squat` vb.):** **9**
- **Ön / Baş Üstü / Zercher / Frankenstein Squat (`frontsquat`, `ohsquat`, `fd_frankenstein_squat` vb.):** **7**
- **Makine / Hack / Sandalye (`hacksquat`, `bbhacksquat`, `chairsquat` vb.):** **6**
- **Dumbbell / Plie (`dbsquat`, `pliesquat` vb.):** **5**
- **Tamamen İlgisiz Üst Vücut / Boyun / Bilek Hareketleri:** **4**
  - `fd_lying_face_down_plate_neck_r` (*Lying Face Down Plate Neck Resistance* — Boyun)
  - `fd_lying_face_up_plate_neck_res` (*Lying Face Up Plate Neck Resistance* — Boyun)
  - `fd_standing_olympic_plate_hand_` (*Standing Olympic Plate Hand Squeeze* — Ön kol)
  - `fd_wrist_rotations_with_straigh` (*Wrist Rotations with Straight Bar* — Ön kol)
  *(Ayrıca `fd_dumbbell_lying_pronation` ve `fd_dumbbell_lying_supination` da `tp: "squat"` almıştır!)*
- **Kettlebell / Goblet (`goblet` vb.):** **3**
- **Vücut Ağırlığı (`bwsquat`):** **1**
- **Smith Machine (`smithsquat`):** **1**

### 2.3. Detaylı Kırılım: `bench` (64 Egzersiz — Render: Düz Halter Bench Press)

`bench` sprite'ı **Flat Barbell Bench Press** göstermesine rağmen 64 egzersizin kırılımı:
- **Tamamen İlgisiz Hareketler (Bench Press bile değil):** **16** (toplam ağır uyumsuz floor press dahil **25**)
  - *Naif anahtar kelime eşleşmesi ("bench" kelimesi geçtiği için!)*:
    - `fd_palms_down_wrist_curl_over_a` (*Palms-Down Wrist Curl Over A Bench* — Ön kol)
    - `fd_palms_up_barbell_wrist_curl_` (*Palms-Up Barbell Wrist Curl Over A Bench* — Ön kol)
    - `fd_lying_high_bench_barbell_cur` (*Lying High Bench Barbell Curl* — Biseps)
    - `fd_straight_bar_bench_mid_rows` (*Straight Bar Bench Mid Rows* — Sırt)
    - `fd_barbell_rollout_from_bench` (*Barbell Rollout from Bench* — Karın)
    - `fd_bench_sprint` (*Bench Sprint* — Ön bacak / Pliyometrik)
  - *Diğer ilgisizler:* `pullover`, `bbpullover`, `fd_around_the_worlds`, `fd_cross_over_with_bands`, `fd_svend_press`, `fd_medicine_ball_chest_pass`, `fd_chest_push_*` (4 adet), `fd_one_arm_flat_bench_dumbbell_` (Fly).
- **Dumbbell Press (`dbbench`, `decdb`, `dbbenchn`, `dbbench1` vb.):** **11**
- **Yerde Press / Lastik / Zincir (`floorpress`, `bandbench`, `fd_floor_press`, `fd_chain_press` vb.):** **8**
- **Smith Machine (`smithbench` vb.):** **4**
- **Dar / Ters Tutuş / Guillotine (`closebench`, `fd_reverse_triceps_bench_press`, `fd_neck_press` vb.):** **4**
- **Kablo (`cablepress` vb.):** **3**
- **Decline / Ters Eğimli (`decbench` vb.):** **3**
- **Makine / Kaldıraç (`machbench`, `levchest` vb.):** **3**
- **Incline / Eğimli:** **2**
- **Düz Halter Bench Press:** **10** (4'ü tam uyumlu)

### 2.4. En Ağır Kök Neden ve Diğer Sprite'lardaki En Kötü İhlaller

`ex-real873.js` oluşturulurken yapılan otomatik `tp` sınıflandırması, **kelime sınırı olmadan alt-dize (substring) eşleşmesi** ve aşırı geniş fallback kuralları kullanmıştır:
1. **`"row"` alt-dizesi faciası (`row` sprite'ı — 57 egzersiz, 30 ağır uyumsuz):**
   - `p-row-ler` → `fd_prowler_sprint` (*Prowler Sprint*, kızak koşusu) **Eğilerek Halter Row** gösterir.
   - `th-row` → `fd_backward_medicine_ball_throw`, `fd_catch_and_overhead_throw`, `fd_medicine_ball_scoop_throw` (sağlık topu fırlatma) **Eğilerek Halter Row** gösterir.
   - `fd_muscle_up`, `fd_kipping_muscle_up`, `fd_weighted_pull_ups`, `fd_gironda_sternum_chins`, `fd_side_to_side_chins` (barfiks/muscle-up) **Eğilerek Halter Row** gösterir.
   - `fd_lying_close_grip_bar_curl_on` (biseps curl) ve `fd_exercise_ball_pull_in` (karın) **Eğilerek Halter Row** gösterir.
2. **`"stretch"` torba sprite'ı (`stretch` — 90 egzersiz, 81 ağır uyumsuz, %97 hata):**
   - 3D sprite yalnızca **ayakta öne eğilerek arka bacak esnetme** gösterir. Buna rağmen tüm **SMR / Foam Roller** masajları (`fd_calves_smr`, `fd_brachialis_smr`, `fd_anterior_tibialis_smr`), **göğüs/omuz/boyun/ön bacak/kasık esnetmeleri**, **oturarak/yatarak esnetmeler** (`childpose`, `kneeacross`, `kneechest`, `fd_all_fours_quad_stretch`, `fd_ankle_circles`, `fd_chest_stretch_on_stability_b`) bu tek sprite'ı gösterir.
3. **`curl` (64 egzersiz, 16 ağır uyumsuz):** Tüm dik çekişler (`dbupright`, `bandupright`, `smithupright`), omuz rotasyonları (`extrot`, `cableintrot`) ve bilek curl'leri (`wristcurl`, `wristrev`, `wristcurlbar`, `cablewrist` + 6 adet `fd_*_wrist_curl`) **Ayakta Dumbbell Biceps Curl** gösterir.
4. **`ohp` (65 egzersiz, 22 ağır uyumsuz):** `handstand` (*Amudiye şınav*, `im=2`!), `kbhalo`, `cleanpress`, `cleanjerk`, `fd_car_drivers`, `fd_crucifix`, `fd_overhead_slam`, `fd_sled_overhead_backward_walk`, `fd_external_rotation_with_band/cable` **Ayakta Dumbbell OHP** gösterir.
5. **`hinge` (84 egzersiz, 57 ağır uyumsuz):** `fd_box_jump_multiple_response`, `fd_box_skip`, `fd_hurdle_hops`, `fd_front_cone_hops_or_hurdle_ho`, `fd_power_stairs`, `fd_linear_acceleration_wall_dri`, `kbswing`, `goodmorning`, `pullthrough`, `clean` **Halterli Deadlift** gösterir.
6. **`crunch` (53 egzersiz, 40 ağır uyumsuz):** `fd_bent_press` (kettlebell), `fd_cable_judo_flip`, `fd_wind_sprints`, `fd_spider_crawl`, `fd_gorilla_chin_crunch`, `fd_suspended_fallout`, `cablecrunch`, `abcrunchmach`, `ballcrunch` **Yerde Klasik Crunch** gösterir.
7. **`plank` (9 egzersiz, 8 ağır uyumsuz):** `catstretch` (*Kedi esnemesi*), `inchworm` (*Tırtıl*), `abroller` (*Karın tekerleği*), `rollout`, `fd_heavy_bag_thrust`, `fd_side_bridge` **Ön Kol Plank** gösterir.
8. **`legcurl` (7 egzersiz, 6 ağır uyumsuz):** `kickbackglute` (*Kalça geri tekme*, `im=2`), `cablekick` (`im=2`), `bandhipext` (`im=2`), `ballcurl` (`im=2`), `seatedcurl` (`im=2`), `standcurl` (`im=2`) **Yüzüstü Leg Curl Makinesi** gösterir (ve hepsinin gerçek fotoğrafı gizlenir!).
9. **`fly` (19 egzersiz, 15 ağır uyumsuz):** `butterfly` (Pec Deck), `crossover`, `lowcross`, `cablefly`, `chestsqueeze`, `dynchest` (*Dinamik göğüs esnetme*) **Düz Sehpa Dumbbell Fly** gösterir.
10. **`calf` (12 egzersiz, 6 ağır uyumsuz):** `fd_balance_board`, `seatedcalf`, `presscalf` (*Leg press'te calf*) **Ayakta Ağırlıksız Calf Raise** gösterir.
11. **`shrug` (8 egzersiz, 2 ağır uyumsuz):** `platepinch` (*Plaka tutma*, `im=2`) ve `shouldercircles` (*Omuz daireleri*, `im=2`) **Dumbbell Shrug** gösterir.

---

## 3. Dosya ve Medya Bütünlüğü Denetimi

Tüm disk kontrolleri `www/ex/` ve `www/ex3d/` dizinlerinde eksiksiz yapılmıştır:

| Kontrol Kalemi | Beklenen | Bulunan | Eksik / Bozuk | Durum |
|---|---:|---:|---:|---|
| `e.im > 0` olan egzersizlerin `0.webp` ve (`im > 1` ise) `1.webp` dosyaları | **358** egzersiz / **716** dosya | **716** dosya | **0** | **GEÇTİ** |
| `Ex3D.MOVES` hedeflerinin `-0.webp` ve `-1.webp` dosyaları (19 benzersiz sprite) | **38** dosya | **38** dosya | **0** (0 byte: 0) | **GEÇTİ** |
| 3D Anatomik Gövde (`ex3d/body-front.webp`, `ex3d/body-back.webp`) | **2** dosya | **2** dosya | **0** | **GEÇTİ** |
| `www/ex/` altında yetim (EXDB'de olmayan) klasörler | 0 | 0 (toplam 360 klasör) | 0 | **GEÇTİ** |
| `e.im === 0` olup diskte klasörü bulunanlar | 0 | **2** (`kbhalo`, `kboverhead`) | İçi boş (`[]`) | **UYARI (P2)** |
| Kütüphane liste küçük resmi (`FigTpl[e.tp]`) kapsamı (`exui.js:22`) | **877** egzersiz | **746** egzersiz | **131 boş kutu** | **BAŞARISIZ (P1)** |

**Liste Küçük Resmi (`FigTpl`) Eksikliği Detayı:**  
`exui.js:22` satırında `exListHtml()` her satırda `exFig(e, false)` çağırır ve `FigTpl[e.tp]` boşsa `""` döndürür. `ex-real873.js` içinde kullanılan şu 4 `tp` değeri `figtpl.js` dosyasında hiç yoktur:
- `stretch`: **82** egzersiz (liste ikonu boş)
- `raise`: **25** egzersiz (liste ikonu boş)
- `tricep`: **22** egzersiz (liste ikonu boş)
- `glute`: **2** egzersiz (liste ikonu boş)

---

## 4. `Ex3D.defaultSide(pri)` ve `Ex3D.MUSCLES[pri]` Anatomik Vurgu Denetimi

877 egzersizin tamamı için `Ex3D.resolveMuscles(e)`, `Ex3D.defaultSide(pri)` ve `Ex3D.MUSCLES[pri]` kontrolleri çalıştırılmıştır:

- **Eksik `MUSCLES[pri]` anahtarı:** **0 / 877** (GEÇTİ)
- **Varsayılan yüzde (`defaultSide(pri)`) 0 elips veren egzersiz:** **0 / 877** (GEÇTİ — her egzersiz en az 1 parlayan birincil kas elipsi gösterir)
- **Eksik `MUSCLES[sec]` anahtarı:** **0 / 877** (GEÇTİ)

| Birincil Bölge (`pri`) | Egzersiz Sayısı | `defaultSide` | Ön Yüz Elips (`f`) | Arka Yüz Elips (`b`) | Değerlendirme |
|---|---:|:---:|---:|---:|---|
| Omuz | 127 | `f` | 2 | 2 | Ön/yan omuz için doğru; ancak arka omuz egzersizleri (`reardelt`, `facepull` vb.) ön yüzde açılır |
| Ön bacak | 122 | `f` | 2 | 0 | Doğru (ön yüz) |
| Karın | 94 | `f` | 3 | 0 | Doğru (ön yüz) |
| Göğüs | 85 | `f` | 2 | 0 | Doğru (ön yüz) |
| Arka bacak | 78 | `b` | 0 | 2 | Doğru (arka yüz) |
| Sırt | 75 | `b` | 0 | 3 | Doğru (arka yüz) |
| Triseps | 72 | `b` | 0 | 2 | Doğru (arka yüz) |
| Biseps | 53 | `f` | 2 | 0 | Doğru (ön yüz) |
| Baldır | 28 | `b` | 2 | 2 | Doğru (arka yüz) |
| Tüm vücut | 28 | `f` | 7 | 6 | Doğru (her iki yüzde tam vurgu) |
| Bel | 25 | `b` | 0 | 1 | Doğru (arka yüz) |
| Ön kol | 25 | `f` | 2 | 2 | Doğru (ön yüz) |
| Kalça | 24 | `b` | 0 | 2 | Doğru (arka yüz) |
| İç-dış bacak | 20 | `f` | 4 | 0 | Doğru (ön yüz) |
| Trapez | 13 | `b` | 2 | 1 | Doğru (arka yüz) |
| Boyun | 8 | `b` | 1 | 1 | Doğru (arka yüz) |

**Saptanan İkincil Kas Görünürlük Boşluğu (P2):**  
**91** egzersizde `sec` (ikincil kaslar) dizisi dolu olmasına rağmen, seçilen `defaultSide(pri)` yüzünde bu ikincil kasların **hiçbirinin** elipsi yoktur (örneğin `Ön bacak` varsayılan `f` yüzündedir, ancak `MuscleMap.SYNERGISTS["Ön bacak"] = ["Kalça", "Arka bacak"]` yalnızca `b` yüzünde tanımlıdır). Kullanıcı *Arka* düğmesine basmadıkça metinde listelenen ikincil kasları 3D modelde göremez.

---

## 5. Öncelikli İyileştirme Önerileri

1. **[P0] `Ex3D.moveKey(e)` için sıkı beyaz liste (whitelist) veya açık `e.mv` alanı:** `tp` (çubuk adam/dinlenme sınıflandırması) ile 3D CGI sprite seçimini birbirinden ayırın. 3D hareket animasyonu yalnızca görseli gerçekten eşleşen (~57) egzersizlerde veya açıkça doğrulanmış `mv` alanına sahip kayıtlarda açılmalıdır.
2. **[P0] `exui.js:93` fotoğraf gizleme kuralını düzeltin:** Bir egzersizin birebir uyumlu 3D sprite'ı yoksa (`!hasExact3dMv`), diskteki gerçek `free-exercise-db` fotoğrafları (`e.im > 0`) derhal gösterilmelidir. Bu tek değişiklik **188** egzersizi (78 ağır uyumsuz dahil) anında doğru görsele kavuşturur.
3. **[P1] `figtpl.js` eksik `tp` anahtarlarını tamamlayın:** `stretch`, `raise`, `tricep`, `glute` için mevcut `FigTpl` şablonlarına alias/eşleme ekleyerek kütüphane listesindeki **131** boş küçük resmi giderin.
4. **[P1] `ex-real873.js` `tp` atamalarını temizleyin:** `prowler` → `row`, `throw` → `row`, `wrist curl over a bench` → `bench`, `neck resistance` → `squat` gibi alt-dize kaynaklı hatalı `tp` değerlerini düzeltin (bu aynı zamanda `gym.js` dinlenme süresi `GREST_BIG` ve `excues.js` ipuçlarını da etkileyebilir).
5. **[P2] Boş disk klasörlerini temizleyin:** `www/ex/kbhalo/` ve `www/ex/kboverhead/` boş klasörlerini kaldırın ya da eksik fotoğrafları tamamlayın.
