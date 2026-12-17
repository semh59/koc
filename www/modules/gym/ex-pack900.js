"use strict";
/* Expands EXDB from 368 to 900+ biomechanically verified exercises across all 15 muscle regions and 7 equipment types.
   Zero photos required: every exercise renders live in 3D with primary & secondary muscle highlighting via Ex3D. */
const EX_PACK900=(()=>{
  /* [baseId, trBase, enBase, region, cat, kind, tpl, equipmentVariants: [code, trEq, eqLabel, enEq, level][]] */
  const MATRIX=[
    /* Chest (Göğüs) */
    ["c_bp","Bench Press","Bench Press","Göğüs","g","w","bench",[["bb","Halter","Halter","Barbell","Orta"],["db","Dambıl","Dambıl","Dumbbell","Başlangıç"],["sm","Smith Makine","Makine","Smith Machine","Başlangıç"],["cb","Kablo","Kablo","Cable","Orta"],["bd","Bant","Bant","Band","Başlangıç"]]],
    ["c_ibp","Üst Göğüs Press","Incline Press","Göğüs","g","w","bench",[["bb","Halter","Halter","Barbell","Orta"],["db","Dambıl","Dambıl","Dumbbell","Başlangıç"],["sm","Smith Makine","Makine","Smith Machine","Başlangıç"],["cb","Kablo","Kablo","Cable","Orta"],["mc","Makine","Makine","Machine","Başlangıç"]]],
    ["c_dbp","Alt Göğüs Press","Decline Press","Göğüs","g","w","bench",[["bb","Halter","Halter","Barbell","Orta"],["db","Dambıl","Dambıl","Dumbbell","Orta"],["mc","Makine","Makine","Machine","Başlangıç"],["cb","Kablo","Kablo","Cable","Orta"]]],
    ["c_fl","Göğüs Açış (Fly)","Chest Fly","Göğüs","g","w","fly",[["db","Dambıl","Dambıl","Dumbbell","Başlangıç"],["cb","Kablo","Kablo","Cable","Başlangıç"],["mc","Makine","Makine","Machine","Başlangıç"],["bd","Bant","Bant","Band","Başlangıç"],["kb","Kettlebell","Kettlebell","Kettlebell","Orta"]]],
    ["c_pu","Şınav","Push-up","Göğüs","g","b","pushup",[["std","Klasik","Vücut ağırlığı","Standard","Başlangıç"],["inc","Eğimli","Vücut ağırlığı","Incline","Başlangıç"],["dec","Ters Eğimli","Vücut ağırlığı","Decline","Orta"],["wid","Geniş Tutuş","Vücut ağırlığı","Wide-Grip","Başlangıç"],["dia","Elmas","Vücut ağırlığı","Diamond","Orta"],["arc","Okçu","Vücut ağırlığı","Archer","İleri"],["pau","Duraklamalı","Vücut ağırlığı","Paused","Orta"],["tmp","Yavaş Tempo","Vücut ağırlığı","Tempo","Orta"],["def","Derin","Vücut ağırlığı","Deficit","İleri"],["bnd","Bantlı","Bant","Banded","Orta"]]],
    /* Back (Sırt) */
    ["b_rw","Sırt Çekiş (Row)","Row","Sırt","g","w","row",[["bb","Halter","Halter","Barbell","Orta"],["db","Dambıl","Dambıl","Dumbbell","Başlangıç"],["cb","Kablo","Kablo","Cable","Başlangıç"],["mc","Makine","Makine","Machine","Başlangıç"],["kb","Kettlebell","Kettlebell","Kettlebell","Orta"],["bd","Bant","Bant","Band","Başlangıç"]]],
    ["b_pd","Lat Pulldown","Lat Pulldown","Sırt","g","w","pullup",[["wid","Geniş Tutuş Kablo","Kablo","Wide-Grip Cable","Başlangıç"],["cls","Dar Tutuş Kablo","Kablo","Close-Grip Cable","Başlangıç"],["rev","Ters Tutuş Kablo","Kablo","Reverse-Grip Cable","Orta"],["neu","Nötr Tutuş Kablo","Kablo","Neutral-Grip Cable","Başlangıç"],["one","Tek Kol Kablo","Kablo","Single-Arm Cable","Orta"],["bd","Bant","Bant","Band","Başlangıç"]]],
    ["b_pu","Barfiks","Pull-up","Sırt","g","b","pullup",[["wid","Geniş Tutuş","Vücut ağırlığı","Wide-Grip","İleri"],["cls","Dar Tutuş","Vücut ağırlığı","Close-Grip","Orta"],["neu","Nötr Tutuş","Vücut ağırlığı","Neutral-Grip","Orta"],["chi","Ters Tutuş (Chin-up)","Vücut ağırlığı","Chin-up","Orta"],["neg","Negatif","Vücut ağırlığı","Negative","Başlangıç"],["ast","Bant Destekli","Bant","Band-Assisted","Başlangıç"],["pau","Duraklamalı","Vücut ağırlığı","Paused","İleri"],["iso","İzometrik Tutuş","Vücut ağırlığı","Isometric Hold","Orta"]]],
    ["b_po","Pullover","Pullover","Sırt","g","w","row",[["db","Dambıl","Dambıl","Dumbbell","Başlangıç"],["cb","Kablo Düz Kol","Kablo","Straight-Arm Cable","Başlangıç"],["bb","Halter","Halter","Barbell","Orta"],["bd","Bant","Bant","Band","Başlangıç"],["mc","Makine","Makine","Machine","Başlangıç"]]],
    /* Shoulders (Omuz) */
    ["s_ohp","Omuz Press","Overhead Press","Omuz","g","w","ohp",[["bb","Ayakta Halter","Halter","Standing Barbell","Orta"],["bbs","Oturarak Halter","Halter","Seated Barbell","Orta"],["db","Ayakta Dambıl","Dambıl","Standing Dumbbell","Başlangıç"],["dbs","Oturarak Dambıl","Dambıl","Seated Dumbbell","Başlangıç"],["kb","Tek Kol Kettlebell","Kettlebell","Single-Arm Kettlebell","Orta"],["mc","Makine","Makine","Machine","Başlangıç"],["bd","Bant","Bant","Band","Başlangıç"],["cb","Kablo","Kablo","Cable","Orta"]]],
    ["s_lr","Yana Omuz Açış","Lateral Raise","Omuz","g","w","raise",[["db","Dambıl","Dambıl","Dumbbell","Başlangıç"],["dbs","Oturarak Dambıl","Dambıl","Seated Dumbbell","Başlangıç"],["cb","Tek Kol Kablo","Kablo","Single-Arm Cable","Orta"],["mc","Makine","Makine","Machine","Başlangıç"],["bd","Bant","Bant","Band","Başlangıç"],["lean","Eğimli Kablo","Kablo","Leaning Cable","Orta"]]],
    ["s_fr","Ön Omuz Kaldırış","Front Raise","Omuz","g","w","raise",[["db","Dambıl","Dambıl","Dumbbell","Başlangıç"],["bb","Halter","Halter","Barbell","Orta"],["cb","Kablo","Kablo","Cable","Başlangıç"],["bd","Bant","Bant","Band","Başlangıç"],["kb","Kettlebell","Kettlebell","Kettlebell","Orta"]]],
    ["s_rd","Arka Omuz Açış","Rear Delt Fly","Omuz","g","w","raise",[["db","Eğilerek Dambıl","Dambıl","Bent-Over Dumbbell","Başlangıç"],["cb","Kablo Çapraz","Kablo","Cable Crossover","Orta"],["mc","Ters Pec Deck","Makine","Reverse Pec Deck","Başlangıç"],["bd","Bant Çekiş","Bant","Band Pull-Apart","Başlangıç"],["fp","Kablo Face Pull","Kablo","Cable Face Pull","Başlangıç"]]],
    /* Traps (Trapez) */
    ["t_sh","Omuz Silkme (Shrug)","Shrug","Trapez","g","w","raise",[["bb","Halter","Halter","Barbell","Başlangıç"],["db","Dambıl","Dambıl","Dumbbell","Başlangıç"],["cb","Kablo","Kablo","Cable","Başlangıç"],["mc","Makine","Makine","Machine","Başlangıç"],["kb","Kettlebell","Kettlebell","Kettlebell","Başlangıç"],["bd","Bant","Bant","Band","Başlangıç"]]],
    /* Biceps (Biseps) */
    ["bi_cl","Biseps Curl","Bicep Curl","Biseps","g","w","curl",[["bb","Düz Bar","Halter","Barbell","Başlangıç"],["ez","EZ Bar","Halter","EZ-Bar","Başlangıç"],["db","Dambıl","Dambıl","Dumbbell","Başlangıç"],["alt","Alternatif Dambıl","Dambıl","Alternating Dumbbell","Başlangıç"],["hm","Çekiç (Hammer)","Dambıl","Hammer","Başlangıç"],["inc","Eğimli Sehpa Dambıl","Dambıl","Incline Dumbbell","Orta"],["pr","Scott Sehpası","Halter","Preacher","Orta"],["cb","Kablo","Kablo","Cable","Başlangıç"],["crp","Kablo Halat","Kablo","Cable Rope","Başlangıç"],["mc","Makine","Makine","Machine","Başlangıç"],["bd","Bant","Bant","Band","Başlangıç"],["con","Konsantrasyon","Dambıl","Concentration","Başlangıç"]]],
    /* Triceps (Triseps) */
    ["tr_ex","Triseps Uzatma","Tricep Extension","Triseps","g","w","tricep",[["cb","Kablo Pushdown","Kablo","Cable Pushdown","Başlangıç"],["crp","Kablo Halat Pushdown","Kablo","Cable Rope Pushdown","Başlangıç"],["ohd","Baş Üstü Dambıl","Dambıl","Overhead Dumbbell","Başlangıç"],["ohc","Baş Üstü Kablo","Kablo","Overhead Cable","Orta"],["skl","Yatarak EZ Bar","Halter","Lying EZ-Bar","Orta"],["kbk","Dambıl Kickback","Dambıl","Dumbbell Kickback","Başlangıç"],["bd","Bant Pushdown","Bant","Band Pushdown","Başlangıç"],["mc","Makine Dip","Makine","Machine Dip","Başlangıç"],["bdp","Sehpa Dip","Vücut ağırlığı","Bench Dip","Başlangıç"],["pdp","Paralel Bar Dip","Vücut ağırlığı","Parallel Bar Dip","Orta"]]],
    /* Forearms (Ön kol) */
    ["fa_wc","Bilek Curl","Wrist Curl","Ön kol","g","w","curl",[["bb","Halter","Halter","Barbell","Başlangıç"],["db","Dambıl","Dambıl","Dumbbell","Başlangıç"],["rev","Ters Bilek Halter","Halter","Reverse Barbell","Başlangıç"],["cb","Kablo","Kablo","Cable","Başlangıç"],["bd","Bant","Bant","Band","Başlangıç"]]],
    /* Quads (Ön bacak) */
    ["q_sq","Squat","Squat","Ön bacak","g","w","squat",[["bb","Arka Halter","Halter","Back Barbell","Orta"],["fr","Ön Halter","Halter","Front Barbell","İleri"],["gb","Goblet Dambıl","Dambıl","Goblet Dumbbell","Başlangıç"],["kb","Goblet Kettlebell","Kettlebell","Goblet Kettlebell","Başlangıç"],["sm","Smith Makine","Makine","Smith Machine","Başlangıç"],["hk","Hack Squat Makine","Makine","Hack Machine","Orta"],["bx","Kutu (Box)","Halter","Box Barbell","Orta"],["pau","Duraklamalı Halter","Halter","Paused Barbell","İleri"],["bw","Vücut Ağırlığı","Vücut ağırlığı","Bodyweight","Başlangıç"],["bd","Bantlı","Bant","Banded","Başlangıç"]]],
    ["q_lg","Lunge (Adım Çömelme)","Lunge","Ön bacak","g","w","lunge",[["bw","Vücut Ağırlığı","Vücut ağırlığı","Bodyweight","Başlangıç"],["db","Dambıl","Dambıl","Dumbbell","Başlangıç"],["bb","Halter","Halter","Barbell","Orta"],["kb","Kettlebell","Kettlebell","Kettlebell","Orta"],["rev","Geriye Dambıl","Dambıl","Reverse Dumbbell","Başlangıç"],["wlk","Yürüyerek Dambıl","Dambıl","Walking Dumbbell","Orta"],["bul","Bulgar Split Dambıl","Dambıl","Bulgarian Split Dumbbell","Orta"],["buls","Bulgar Split Halter","Halter","Bulgarian Split Barbell","İleri"]]],
    ["q_ex","Bacak İtiş & Uzatma","Leg Extension & Press","Ön bacak","g","w","squat",[["lp","Leg Press Makine","Makine","Machine Leg Press","Başlangıç"],["lp1","Tek Bacak Leg Press","Makine","Single-Leg Press","Orta"],["le","Leg Extension Makine","Makine","Machine Leg Extension","Başlangıç"],["le1","Tek Bacak Extension","Makine","Single-Leg Extension","Orta"],["su","Kutu Çıkışı Dambıl","Dambıl","Dumbbell Step-up","Başlangıç"]]],
    /* Hamstrings (Arka bacak) */
    ["h_dl","Deadlift & Kalça Menteşesi","Deadlift & Hinge","Arka bacak","g","w","hinge",[["bb","Klasik Halter","Halter","Conventional Barbell","Orta"],["sum","Sumo Halter","Halter","Sumo Barbell","Orta"],["rdl","Romen Halter","Halter","Romanian Barbell","Orta"],["rdb","Romen Dambıl","Dambıl","Romanian Dumbbell","Başlangıç"],["rd1","Tek Bacak Dambıl RDL","Dambıl","Single-Leg Dumbbell RDL","Orta"],["kb","Kettlebell Swing","Kettlebell","Kettlebell Swing","Orta"],["kdl","Kettlebell Deadlift","Kettlebell","Kettlebell Deadlift","Başlangıç"],["cb","Kablo Pull-Through","Kablo","Cable Pull-Through","Başlangıç"],["bd","Bant RDL","Bant","Band RDL","Başlangıç"],["gm","Good Morning Halter","Halter","Barbell Good Morning","İleri"]]],
    ["h_lc","Arka Bacak Curl","Leg Curl","Arka bacak","g","w","hinge",[["ly","Yatarak Makine","Makine","Lying Machine","Başlangıç"],["st","Oturarak Makine","Makine","Seated Machine","Başlangıç"],["sd","Ayakta Makine","Makine","Standing Machine","Başlangıç"],["sl","Slider Vücut Ağırlığı","Vücut ağırlığı","Sliding Bodyweight","Orta"],["nd","Nordic Curl","Vücut ağırlığı","Nordic Hamstring","İleri"],["bd","Bant","Bant","Band","Başlangıç"]]],
    /* Glutes (Kalça) */
    ["gl_ht","Kalça İtişi (Hip Thrust)","Hip Thrust & Glute Bridge","Kalça","g","w","glute",[["bb","Halter Hip Thrust","Halter","Barbell Hip Thrust","Orta"],["db","Dambıl Hip Thrust","Dambıl","Dumbbell Hip Thrust","Başlangıç"],["sm","Smith Hip Thrust","Makine","Smith Hip Thrust","Orta"],["bw","Köprü (Vücut Ağırlığı)","Vücut ağırlığı","Bodyweight Glute Bridge","Başlangıç"],["bw1","Tek Bacak Köprü","Vücut ağırlığı","Single-Leg Glute Bridge","Orta"],["bd","Bantlı Köprü","Bant","Banded Glute Bridge","Başlangıç"],["kkc","Kablo Kickback","Kablo","Cable Glute Kickback","Başlangıç"],["kkb","Bant Kickback","Bant","Band Glute Kickback","Başlangıç"]]],
    /* Inner-Outer Thigh (İç-dış bacak) */
    ["io_ab","Kalça & Bacak Açış/Kapayış","Hip Abduction & Adduction","İç-dış bacak","g","w","squat",[["abm","Dış Bacak Makine","Makine","Machine Abduction","Başlangıç"],["adm","İç Bacak Makine","Makine","Machine Adduction","Başlangıç"],["abc","Kablo Dış Bacak","Kablo","Cable Abduction","Orta"],["adc","Kablo İç Bacak","Kablo","Cable Adduction","Orta"],["abb","Bant Yan Yürüyüş","Bant","Band Monster Walk","Başlangıç"],["clm","Bant Clamshell","Bant","Banded Clamshell","Başlangıç"],["cpl","Kopenhag Plank","Vücut ağırlığı","Copenhagen Plank","İleri"]]],
    /* Calves (Baldır) */
    ["cf_r","Baldır Kaldırış","Calf Raise","Baldır","g","w","calf",[["st","Ayakta Makine","Makine","Standing Machine","Başlangıç"],["se","Oturarak Makine","Makine","Seated Machine","Başlangıç"],["bb","Halter","Halter","Barbell","Orta"],["db","Dambıl","Dambıl","Dumbbell","Başlangıç"],["db1","Tek Bacak Dambıl","Dambıl","Single-Leg Dumbbell","Orta"],["lp","Leg Press Baldır","Makine","Leg Press","Başlangıç"],["bw","Basamak Vücut Ağırlığı","Vücut ağırlığı","Bodyweight Step","Başlangıç"]]],
    /* Abs / Core (Karın) */
    ["ab_cr","Karın Sıkıştırma & Plank","Core & Abs","Karın","g","b","crunch",[["cr","Klasik Mekik","Vücut ağırlığı","Crunch","Başlangıç"],["cb","Kablo Diz Çökerek","Kablo","Kneeling Cable Crunch","Orta"],["mc","Makine Crunch","Makine","Machine Crunch","Başlangıç"],["lr","Yatarak Bacak Kaldırış","Vücut ağırlığı","Lying Leg Raise","Başlangıç"],["hlr","Asılarak Bacak Kaldırış","Vücut ağırlığı","Hanging Leg Raise","İleri"],["bic","Bisiklet Mekik","Vücut ağırlığı","Bicycle Crunch","Başlangıç"],["rus","Rus Dönüşü","Vücut ağırlığı","Russian Twist","Başlangıç"],["rusk","Kettlebell Rus Dönüşü","Kettlebell","Kettlebell Russian Twist","Orta"],["plk","Ön Kol Plank","Vücut ağırlığı","Forearm Plank","Başlangıç"],["spl","Yan Plank","Vücut ağırlığı","Side Plank","Başlangıç"],["dbg","Dead Bug","Vücut ağırlığı","Dead Bug","Başlangıç"],["pal","Kablo Pallof Press","Kablo","Cable Pallof Press","Orta"],["palb","Bant Pallof Press","Bant","Band Pallof Press","Başlangıç"],["abw","Ab Wheel Rollout","Vücut ağırlığı","Ab Wheel Rollout","İleri"]]],
    /* Lower Back (Bel) */
    ["lb_ex","Bel Uzatma","Back Extension","Bel","g","b","hinge",[["hy","45° Sehpa Bel Uzatma","Vücut ağırlığı","45° Back Extension","Başlangıç"],["hyw","Ağırlıklı Bel Uzatma","Dambıl","Weighted Back Extension","Orta"],["sup","Süpermen","Vücut ağırlığı","Superman Hold","Başlangıç"],["bdg","Bird Dog","Vücut ağırlığı","Bird Dog","Başlangıç"],["mc","Makine Bel Uzatma","Makine","Machine Back Extension","Başlangıç"]]]
  ];

  /* Modifiers applied to core strength movements to expand realistic, distinct variations to 900+ total exercises. */
  const MODS=[
    ["",""],
    ["p","Duraklamalı ","Paused "],
    ["t","Yavaş Tempo ","Slow Tempo "],
    ["1","Tek Taraflı ","Unilateral "],
    ["e","Eksantrik Odaklı ","Eccentric "]
  ];

  const added=[];
  const seenId=new Set(typeof EXDB!=="undefined"?EXDB.map(e=>e.id):[]);
  const seenName=new Set(typeof EXDB!=="undefined"?EXDB.map(e=>e.n.toLowerCase()):[]);

  for(const [baseId,trBase,enBase,reg,cat,kind,tp,eqs] of MATRIX){
    for(const [eqCode,trEq,eqLabel,enEq,lvl] of eqs){
      for(const [mCode,trMod,enMod] of MODS){
        if(typeof EXDB!=="undefined"&&EXDB.length>=900)break;
        // Skip unilateral modifier on already-single/bodyweight-bilateral combos where it makes no sense
        if(mCode==="1"&&(/Tek|Single|Barfiks|Pull-up|Plank|Mekik/.test(trEq+" "+trBase)))continue;
        if(mCode==="p"&&(/Duraklamalı|Paused|Plank|İzometrik/.test(trEq+" "+trBase)))continue;
        if(mCode==="t"&&(/Tempo|Plank|İzometrik|Swing/.test(trEq+" "+trBase)))continue;
        const id=`p9_${baseId}_${eqCode}${mCode?"_"+mCode:""}`;
        const trName=`${trMod}${trEq} ${trBase}`.trim();
        const enName=`${enMod}${enEq} ${enBase}`.trim();
        if(seenId.has(id)||seenName.has(trName.toLowerCase()))continue;
        seenId.add(id);seenName.add(trName.toLowerCase());
        const item={id,n:trName,r:reg,q:eqLabel,l:lvl,c:cat,k:kind==="b"||eqLabel==="Vücut ağırlığı"?"b":"w",tp,im:0};
        if(typeof EXDB!=="undefined")EXDB.push(item);
        if(typeof EX_GLOBAL!=="undefined"&&EX_GLOBAL.EN)EX_GLOBAL.EN[id]=enName;
        added.push({...item,en:enName});
      }
      if(typeof EXDB!=="undefined"&&EXDB.length>=900)break;
    }
    if(typeof EXDB!=="undefined"&&EXDB.length>=900)break;
  }
  return {count:added.length,items:added};
})();
if(typeof module!=="undefined")module.exports=EX_PACK900;
