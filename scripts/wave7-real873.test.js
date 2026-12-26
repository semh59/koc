"use strict";
/* Regression tests for NeoWell Wave 7 ex-real873.js data, tp, Turkish title, metadata and step fixes. */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { ok, finish } = require("./ok");

const root = path.join(__dirname, "..");
const read = p => fs.readFileSync(path.join(root, p), "utf8");

const ctx = { console };
vm.createContext(ctx);
for (const f of [
  "www/modules/gym/exlib.js",
  "www/modules/gym/musclemap.js",
  "www/modules/gym/ex-global.js",
  "www/modules/gym/ex-real873.js",
  "www/modules/gym/balance.js",
  "www/modules/gym/excues.js"
]) {
  vm.runInContext(read(f), ctx);
}

const { EXDB, EX_REAL873, EXCUE } = vm.runInContext("({EXDB, EX_REAL873, EXCUE})", ctx);
const items = EX_REAL873.items;
const byId = Object.fromEntries(items.map(e => [e.id, e]));

// 1. 511 record integrity & zero dup IDs & non-empty st
const uniqueIds = new Set(items.map(e => e.id));
const badSt = items.filter(e => !Array.isArray(e.st) || e.st.length === 0 || e.st.some(s => typeof s !== "string" || !s.trim()));
ok("ex-real873 preserves all 511 unique records (879 total EXDB) with valid st arrays",
  EX_REAL873.count === 511 && items.length === 511 && uniqueIds.size === 511 && EXDB.length === 879 && badSt.length === 0,
  { count: EX_REAL873.count, uniqueIds: uniqueIds.size, total: EXDB.length, badSt: badSt.map(x => x.id) });

// 2. Zero duplicate Turkish names across all 879 EXDB records
const nameCounts = new Map();
for (const e of EXDB) nameCounts.set(e.n, (nameCounts.get(e.n) || 0) + 1);
const dupTr = [...nameCounts.entries()].filter(([, c]) => c > 1);
ok("zero duplicate Turkish names across all 879 EXDB records", dupTr.length === 0, dupTr);

// 3. Zero TR===EN (except universal proper nouns if any)
const trEqEn = items.filter(e => e.n.trim().toLowerCase() === e.en.trim().toLowerCase()).map(e => `${e.id}: ${e.n}`);
ok("no untranslated TR=EN titles remain in ex-real873", trEqEn.length === 0, trEqEn);

// 4. Known broken Turkish titles are fixed
const badTrRe = /Elbows Sırt|Üzerinde-Your-Sırt|Against duvarda|Rear Yana açış|Chair Lower Sırt|Chair Upper Body|Lower Sırt-SMR|Middle Sırt Omuz|Upper Sırt-Leg|Over A Bench|Pelvic Tilt Into|Depth Sıçrama|Multiple Response|Single Response/i;
const badTrHits = items.filter(e => badTrRe.test(e.n)).map(e => `${e.id}: ${e.n}`);
ok("broken machine-translated Turkish titles are cleaned",
  badTrHits.length === 0 &&
  byId.fd_elbows_back.n === "Dirsekler geriye göğüs esnetme" &&
  byId.fd_on_your_back_quad_stretch.n === "Sırtüstü ön bacak esnetme" &&
  byId.fd_one_arm_against_wall.n === "Duvarda tek kol sırt esnetme",
  badTrHits);

// 5. All tp keys are valid (existing EXCUE + agreed Wave 7 keys)
const WAVE7_TP = new Set([
  "sled","neckres","pullover","uprightrow","wrist","pallof","carry","getup",
  "reardelt","extrot","mobility","plyo","olympic","invrow","airbike"
]);
const invalidTp = items.filter(e => !EXCUE[e.tp] && !WAVE7_TP.has(e.tp)).map(e => `${e.id}: ${e.tp}`);
ok("every ex-real873 tp key belongs to EXCUE or the 15 agreed Wave 7 keys", invalidTp.length === 0, invalidTp);

// 6. Critical tp fixes (sled, neckres, pullovers, plyo, reardelt, invrow, shrug, bench, bridge)
const sledItems = items.filter(e => e.id.startsWith("fd_sled_"));
ok("all 6 fd_sled_* records use tp==='sled' and q==='Salon'",
  sledItems.length === 6 && sledItems.every(e => e.tp === "sled" && e.q === "Salon"),
  sledItems.map(e => `${e.id}:${e.tp}/${e.q}`));

ok("plate neck resistance records use tp==='neckres'",
  byId.fd_lying_face_down_plate_neck_r.tp === "neckres" &&
  byId.fd_lying_face_up_plate_neck_res.tp === "neckres");

const expectedTp = {
  fd_pin_presses: "bench",
  fd_frog_hops: "plyo",
  fd_calf_machine_shoulder_shrug: "shrug",
  fd_reverse_flyes_with_external: "reardelt",
  fd_pelvic_tilt_into_bridge: "bridge",
  fd_lunge_sprint: "plyo",
  fd_lateral_cone_hops: "plyo",
  fd_incline_bench_pull: "invrow",
  fd_front_raise_and_pullover: "pullover",
  fd_incline_push_up_depth_jump: "plyo",
  fd_external_rotation_with_band: "extrot",
  fd_external_rotation_with_cable: "extrot",
  fd_internal_rotation_with_band: "extrot",
  fd_pallof_press_with_rotation: "pallof",
  fd_kettlebell_turkish_get_up_lu: "getup",
  fd_upright_barbell_row: "uprightrow",
  fd_upright_cable_row: "uprightrow",
  fd_palms_down_wrist_curl_over_a: "wrist",
  fd_palms_up_barbell_wrist_curl: "wrist",
  fd_hamstring_smr: "mobility",
  fd_calves_smr: "mobility",
  fd_power_clean: "olympic",
  fd_snatch: "olympic",
  fd_yoke_walk: "carry",
  fd_conan_s_wheel: "carry"
};
const wrongTp = Object.entries(expectedTp).filter(([id, tp]) => byId[id].tp !== tp).map(([id, tp]) => `${id}:${byId[id].tp}!=${tp}`);
ok("critical Wave 7 tp fixes are applied across all movement families", wrongTp.length === 0, wrongTp);

// 7. Metadata c/k/q/l fixes
ok("category, kind, equipment and level metadata fixes are accurate",
  byId.fd_side_bridge.k === "t" &&
  byId.fd_sit_squats.c === "g" && byId.fd_sit_squats.k === "b" &&
  byId.fd_stomach_vacuum.c === "g" && byId.fd_stomach_vacuum.k === "t" &&
  byId.fd_toe_touchers.c === "g" && byId.fd_toe_touchers.k === "b" &&
  byId.fd_weighted_jump_squat.c === "p" &&
  byId.fd_frog_hops.k === "b" &&
  byId.fd_bodyweight_mid_row.k === "b" &&
  byId.fd_rope_climb.k === "b" &&
  byId.fd_car_deadlift.q === "Salon" &&
  byId.fd_conan_s_wheel.q === "Salon" &&
  byId.fd_donkey_calf_raises.q === "Salon" &&
  byId.fd_crunch_legs_on_exercise_ball.q === "Ev tipi" &&
  byId.fd_decline_oblique_crunch.q === "Ev tipi" &&
  byId.fd_decline_reverse_crunch.q === "Ev tipi" &&
  byId.fd_standing_barbell_press_behin.l === "İleri" &&
  byId.fd_seated_barbell_military_pres.l === "İleri" &&
  byId.fd_bradford_rocky_presses.l === "Orta");

// 8. Zero truncated "starting position." / "Tips:" steps
const truncLeft = items.filter(e => {
  const last = (e.st[e.st.length - 1] || "").trim();
  return /\b(this is|this will be|that will be)\s+(your|the)\s+starting position\.?v?$/i.test(last) || /Tips:$/i.test(last);
}).map(e => `${e.id}: ${e.st[e.st.length - 1].slice(-50)}`);
ok("no ex-real873 instructions terminate at 'starting position.' or 'Tips:'", truncLeft.length === 0, truncLeft);

// 9. Zero known English typos or copy-paste artifacts
const typoRe = /\b(medine ball|kettlebll|ketttlebells|parner|foward|postion|guage|acclerate|zurcher|to much|you feet|if the inner|my leaning|should pressed|though the|two your shoulders|and thing bring|doing actually doing|exerise|your breathe|dumbell|Initate|throught|yourshoulder|This the|wont|as pictured)\b|position\.v|\. 3\b|come up\)\.|"T:|space \.|^\. Continue/i;
const typoHits = [];
for (const e of items) {
  for (const s of e.st) {
    const m = s.match(typoRe);
    if (m) typoHits.push(`${e.id}: ${m[0]}`);
  }
}
ok("zero known English typos, stray step numbers, or 'as pictured' artifacts remain",
  typoHits.length === 0 &&
  !byId.fd_external_rotation_with_cable.st.join(" ").includes("to the band") &&
  !byId.fd_seated_close_grip_concentrat.st.join(" ").includes("the dumbbells are at shoulder level"),
  typoHits);

// 10. Biomechanical sec/r fixes & partner notes
ok("biomechanical sec/r fixes and partner tags are applied",
  !byId.fd_dumbbell_raise.sec.includes("Biseps") &&
  !byId.fd_dumbbell_incline_shoulder_ra.sec.includes("Triseps") &&
  byId.fd_hurdle_hops.sec.includes("Ön bacak") &&
  byId.fd_overhead_stretch.r === "Omuz" &&
  byId.fd_chair_lower_back_stretch.r === "Bel" &&
  byId.fd_prone_manual_hamstring.n.includes("partnerli") &&
  byId.fd_overhead_triceps.n.includes("partnerli") &&
  byId.fd_seated_hamstring.n.includes("partnerli"));

finish();
