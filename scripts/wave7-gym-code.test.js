"use strict";
/* Regression tests for Wave 7 gym library, cues, FormCheck, Ex3D, and EX_PHOTO_FIX updates. */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { ok, finish } = require("./ok");
const { boot } = require("./html");

const root = path.join(__dirname, "..");
const read = p => fs.readFileSync(path.join(root, p), "utf8");

(async () => {
  const ctx = { console };
  vm.createContext(ctx);
  for (const f of [
    "www/modules/gym/figtpl.js",
    "www/modules/gym/excues.js",
    "www/modules/gym/exlib.js",
    "www/modules/gym/musclemap.js",
    "www/modules/gym/ex-global.js",
    "www/modules/gym/ex-real873.js",
    "www/modules/gym/balance.js",
    "www/modules/gym/ex3d.js",
    "www/modules/gym/formcheck.js"
  ]) {
    vm.runInContext(read(f), ctx);
  }
  const { FigTpl, EXCUE, EXCUE_EN, EXDB, Ex3D, FormCheck } = vm.runInContext(
    "({FigTpl, EXCUE, EXCUE_EN, EXDB, Ex3D, FormCheck})",
    ctx
  );
  const byId = id => EXDB.find(e => e.id === id);

  // 1. Shared 15 new tp keys + 4 missing FigTpl aliases
  const newTps = [
    "sled", "neckres", "pullover", "uprightrow", "wrist", "pallof", "carry",
    "getup", "reardelt", "extrot", "mobility", "plyo", "olympic", "invrow", "airbike"
  ];
  const aliasTps = ["stretch", "raise", "tricep", "glute"];
  const missingFig = [...newTps, ...aliasTps].filter(k => !FigTpl[k] || !Array.isArray(FigTpl[k].frames));
  const missingTr = newTps.filter(k => !Array.isArray(EXCUE[k]) || EXCUE[k].length < 2);
  const missingEn = newTps.filter(k => !Array.isArray(EXCUE_EN[k]) || EXCUE_EN[k].length < 2);
  ok("All 15 new tp keys exist in FigTpl/EXCUE/EXCUE_EN and 4 missing EXCUE keys exist in FigTpl",
    missingFig.length === 0 && missingTr.length === 0 && missingEn.length === 0,
    { missingFig, missingTr, missingEn });

  const neckTr = EXCUE.neckres.join(" ").toLowerCase();
  const neckEn = EXCUE_EN.neckres.join(" ").toLowerCase();
  ok("neckres includes light weight / slow tempo / stop-on-pain safety warning in TR and EN",
    neckTr.includes("hafif") && neckTr.includes("yavaş") && neckTr.includes("dur") &&
    neckEn.includes("light") && neckEn.includes("slow") && neckEn.includes("stop"),
    { neckTr, neckEn });

  ok("EXCUE, EXCUE_EN, and FigTpl have exact key parity",
    Object.keys(EXCUE).every(k => !!FigTpl[k] && !!EXCUE_EN[k]) &&
    Object.keys(FigTpl).every(k => !!EXCUE[k]),
    {
      noFig: Object.keys(EXCUE).filter(k => !FigTpl[k]),
      noEn: Object.keys(EXCUE).filter(k => !EXCUE_EN[k]),
      noCue: Object.keys(FigTpl).filter(k => !EXCUE[k])
    });

  // 2. EXDB integrity & exlib.js fixes
  const names = new Map();
  for (const e of EXDB) names.set(e.n, (names.get(e.n) || 0) + 1);
  const dupTr = [...names.entries()].filter(([, c]) => c > 1);
  const missingTpl = EXDB.filter(e => !FigTpl[e.tp]).map(e => `${e.id}:${e.tp}`);
  ok("EXDB preserves 879 unique IDs, 0 duplicate TR names, and valid FigTpl[tp] for all records",
    EXDB.length === 879 && new Set(EXDB.map(e => e.id)).size === 879 && dupTr.length === 0 && missingTpl.length === 0,
    { len: EXDB.length, dupTr, missingTpl });

  const metaChecks = [
    ["jumpsquat", e => e.c === "p" && e.tp === "plyo"],
    ["ghr", e => e.tp === "legcurl"],
    ["revhyper", e => e.tp === "glute"],
    ["trapdl", e => e.q === "Salon"],
    ["sideleg", e => e.c === "g" && e.k === "b" && e.inc === 1],
    ["latbound", e => e.tp === "plyo"],
    ["plyopushup", e => e.l === "Orta" && e.tp === "plyo"],
    ["pushup1", e => e.l === "İleri"],
    ["dipschest", e => e.q === "Salon" && e.k === "b"],
    ["pullover", e => e.tp === "pullover"],
    ["chestsqueeze", e => e.c === "g" && e.tp === "mobility"],
    ["plateraise", e => e.pr === "-"],
    ["reardelt", e => e.tp === "reardelt"],
    ["cablerear", e => e.tp === "reardelt"],
    ["facepull", e => e.tp === "reardelt"],
    ["pullapart", e => e.tp === "reardelt"],
    ["bandupright", e => e.tp === "uprightrow"],
    ["dbupright", e => e.tp === "uprightrow"],
    ["dbupright1", e => e.tp === "uprightrow"],
    ["smithupright", e => e.tp === "uprightrow"],
    ["kbhalo", e => e.tp === "mobility" && e.im === 2],
    ["extrot", e => e.tp === "extrot"],
    ["pullup", e => e.inc === 1],
    ["straightarm", e => e.tp === "pullover"],
    ["invrow", e => e.tp === "invrow"],
    ["susprow", e => e.tp === "invrow" && e.k === "b"],
    ["backext", e => e.q === "Salon"],
    ["superman", e => e.c === "g"],
    ["lowtri", e => e.tp === "skull"],
    ["paralleldip", e => e.q === "Salon" && e.k === "b"],
    ["neckfb", e => e.tp === "neckres"],
    ["neckharness", e => e.tp === "neckres" && e.q === "Salon"],
    ["neckiso", e => e.tp === "neckres"],
    ["wristcurl", e => e.tp === "wrist"],
    ["wristrev", e => e.tp === "wrist"],
    ["wristcurlbar", e => e.tp === "wrist"],
    ["wristroller", e => e.tp === "wrist"],
    ["farmer", e => e.tp === "carry"],
    ["platepinch", e => e.tp === "carry"],
    ["crunch", e => e.inc === 1],
    ["scissor", e => e.c === "g"],
    ["pallof", e => e.tp === "pallof"],
    ["airbike", e => e.tp === "airbike"],
    ["battleropes", e => e.g === "Omuz" && e.c === "k"],
    ["getup", e => e.tp === "getup" && e.l === "İleri"],
    ["inchworm", e => e.tp === "mobility"],
    ["toetouch", e => e.tp === "hamstretch"],
    ["seatedglute", e => e.l === "Başlangıç" && e.tp === "stretch"],
    ["behindchest", e => e.l === "Başlangıç"],
    ["overheadlat", e => e.l === "Başlangıç"],
    ["quadstretch", e => e.l === "Başlangıç" && e.q === "Ağırlıksız"],
    ["shouldercircles", e => e.tp === "mobility"],
    ["dynchest", e => e.tp === "mobility"],
    ["tristretch", e => e.tp === "armstretch"],
    ["bistretch", e => e.tp === "armstretch"],
    ["catstretch", e => e.tp === "mobility"],
    ["lowerbackcurl", e => e.tp === "stretch"],
    ["bandbackfly", e => e.tp === "reardelt"],
    ["bbreardelt", e => e.tp === "reardelt"],
    ["bbpullover", e => e.tp === "pullover"],
    ["cableintrot", e => e.tp === "extrot"],
    ["cableroperear", e => e.tp === "reardelt"],
    ["cablewrist", e => e.tp === "wrist"],
    ["calfdbstep", e => e.q === "Salon"],
    ["clean", e => e.tp === "olympic" && e.l === "İleri"],
    ["cleanpull", e => e.tp === "olympic" && e.r === "Arka bacak"],
    ["cleanjerk", e => e.tp === "olympic" && e.r === "Tüm vücut"],
    ["bbguillotine", e => e.l === "İleri"],
    ["chairsquat", e => e.n.toLowerCase().includes("smith")],
    ["floorpress", e => e.n.toLowerCase().includes("kettlebell")],
    ["longrow1", e => e.n.toLowerCase().includes("çift")],
    ["incdb", e => e.n.startsWith("Eğimli")],
    ["widestiff", e => e.n.toLowerCase().includes("deadlift")],
    ["calf1", e => e.n.toLowerCase().includes("oturarak")]
  ];
  const badMeta = metaChecks.filter(([id, fn]) => !fn(byId(id))).map(([id]) => id);
  ok("All wave 7 exlib.js metadata corrections match audited reports", badMeta.length === 0, badMeta);

  // 3. FormCheck.ruleFor fixes
  ok("FormCheck enables chairstand despite r='Tüm vücut'",
    FormCheck.ruleFor(byId("chairstand")) === "squat",
    FormCheck.ruleFor(byId("chairstand")));

  const badFcCats = EXDB.filter(e => ["p", "k", "e"].includes(e.c) && FormCheck.ruleFor(e) !== null).map(e => e.id);
  const fcMustBeNull = [
    "climber", "stairs", "benchjump", "toetouch", "bandbackfly", "clean", "cleanjerk",
    "ghr", "revhyper", "kbswing", "jumpsquat", "plyopushup", "pulldown", "seatedrow1",
    "superman", "invrow", "hacksquat", "fd_skating", "fd_step_mill", "fd_car_drivers",
    "fd_isometric_wipers", "fd_body_tricep_press", "fd_weighted_pull_ups", "fd_shotgun_row",
    "fd_squat_with_plate_movers", "fd_one_leg_barbell_squat", "fd_gironda_sternum_chins",
    "fd_mixed_grip_chin", "fd_zercher_squats", "fd_reverse_plate_curls", "fd_bent_over_two_arm_long_bar_r"
  ];
  const badFcIds = fcMustBeNull.filter(id => FormCheck.ruleFor(byId(id)) !== null);
  const fcMustMatch = ["squat", "bwsquat", "pushup", "plank", "dblunge", "curl", "ohp", "rdl", "deadlift", "lat", "pullup", "row"];
  const missingFc = fcMustMatch.filter(id => FormCheck.ruleFor(byId(id)) === null);
  ok("FormCheck excludes plyo/cardio/stretch and all audited false positives while keeping core moves",
    badFcCats.length === 0 && badFcIds.length === 0 && missingFc.length === 0,
    { badFcCats, badFcIds, missingFc });

  // 4. Ex3D.moveKey fixes
  const mvMustBeNull = [
    "fd_shotgun_row", "fd_standing_rope_crunch", "fd_bodyweight_flyes", "lowtri", "calfdbstep",
    "levchest", "butterfly", "bandbench", "presscalf", "chairsquat", "longrow1", "scappull",
    "standcurl", "benchdips", "fd_weighted_bench_dip", "fd_bradford_rocky_presses",
    "fd_jefferson_squats", "fd_zercher_squats", "fd_reverse_plate_curls", "fd_one_arm_chin_up",
    "fd_rope_crunch", "fd_squat_with_plate_movers", "fd_straight_bar_bench_mid_rows",
    "fd_one_arm_long_bar_row", "fd_one_arm_overhead_kettlebell",
    "kbdl1", "pushup1", "dbohp1", "cabletri1", "bbshrugback",
    "fd_leg_up_hamstring_stretch", "fd_one_arm_kettlebell_military",
    "fd_one_arm_kettlebell_para_pres", "fd_one_arm_side_laterals",
    "fd_prone_manual_hamstring", "fd_standing_palm_in_one_arm_dum"
  ];
  const badMvIds = mvMustBeNull.filter(id => Ex3D.moveKey(byId(id)) !== null);
  const mvMustMatch = ["squat", "bench", "rdl", "deadlift", "row", "ohp", "curl", "crunch", "hamstretch", "pushup", "pullup", "dblunge", "dbfly", "calf", "plank", "shrug", "legcurl"];
  const missingMv = mvMustMatch.filter(id => Ex3D.moveKey(byId(id)) === null);
  ok("Ex3D.moveKey excludes remaining mismatched exercises and keeps genuine demos",
    badMvIds.length === 0 && missingMv.length === 0,
    { badMvIds, missingMv });

  // 5. exui.js EX_PHOTO_FIX, empty catch removal, safety notes
  const exuiSrc = read("www/modules/gym/exui.js");
  ok("exui.js has no empty .catch(()=>{}) block",
    !/\.catch\(\s*\(\s*\)\s*=>\s*\{\s*\}\s*\)/.test(exuiSrc));

  const w = await boot();
  const ev = s => w.eval(s);
  const fixKeys = ev(`Object.keys(EX_PHOTO_FIX)`);
  const stagedBatch14bIds = ["levshrug", "smithpress", "bandpullup"];
  const finalizedWave14Ids = [
    "kbhalo", "kboverhead", "pushupclose",
    "plank", "sidebendbar", "hamstretch", "pallof",
    "pushupwide", "cablesidebend", "smithcalf",
    "russiantwist", "splitsquat", "trapdl", "tbar"
  ];
  const badWave14 = finalizedWave14Ids.filter(id => {
    const html = ev(`exPhotoHtml(gEx(${JSON.stringify(id)}))`);
    return !html.includes(`/${id}/0.webp`) || !html.includes(`/${id}/1.webp`) || !html.includes('class="b"');
  });
  const badStaged = stagedBatch14bIds.filter(id => {
    const fix = ev(`EX_PHOTO_FIX[${JSON.stringify(id)}]`);
    const html = ev(`exPhotoHtml(gEx(${JSON.stringify(id)}))`);
    return !fix || fix.mode !== "static" || fix.frame !== 0 || !html.includes("exph-static") || !html.includes(`/${id}/0.webp`);
  });
  ok("EX_PHOTO_FIX holds only staged Wave 14 static frame-0s and 14 completed pairs render 2-frame animations",
    fixKeys.length === stagedBatch14bIds.length && badStaged.length === 0 && badWave14.length === 0,
    { fixKeys, badStaged, badWave14 });

  const gNoteTr = ev(`EX_DUP_NOTES.bbguillotine && EX_DUP_NOTES.bbguillotine[0]`);
  const gNoteEn = ev(`EX_DUP_NOTES.bbguillotine && EX_DUP_NOTES.bbguillotine[1]`);
  const riskNotes = ["bbguillotine", "fd_neck_press", "fd_push_press_behind_the_neck", "fd_standing_barbell_press_behin", "fd_wide_grip_pulldown_behind_th"];
  const missingRiskNotes = riskNotes.filter(id => !ev(`EX_DUP_NOTES[${JSON.stringify(id)}] && EX_DUP_NOTES[${JSON.stringify(id)}].length===2`));
  ok("EX_DUP_NOTES provides safety notes for bbguillotine and all 4 neck/behind-neck risks in TR and EN",
    typeof gNoteTr === "string" && gNoteTr.includes("boyun") && typeof gNoteEn === "string" && gNoteEn.includes("neck") && missingRiskNotes.length === 0,
    { gNoteTr, gNoteEn, missingRiskNotes });

  const excueGlBad = ev(`Object.keys(EXCUE).filter(k => {
    const tr = EXCUE[k];
    const g = EXCUE_GL[k];
    if (!Array.isArray(g) || g.length !== 5) return true;
    return ["es","de","fr","pt","ar"].some(l => {
      const list = exCueList(k, l);
      return list.length !== tr.length || list.some(s => !s.trim()) || list.join("||") === EXCUE_EN[k].join("||");
    });
  })`);
  ok("EXCUE_GL covers all 73 EXCUE keys in ES/DE/FR/PT/AR with exact sentence-count parity",
    excueGlBad.length === 0, excueGlBad);

  finish();
})();
