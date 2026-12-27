"use strict";
/* Regression tests for NeoWell Wave 1 gym audit fixes (P0-1, P1-1..P1-6, P2-2, P2-9). */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { ok, finish } = require("./ok");

const root = path.join(__dirname, "..");
const read = p => fs.readFileSync(path.join(root, p), "utf8");

const FigLib = require("../www/modules/gym/figlib.js");
const FigTpl = require("../www/modules/gym/figtpl.js");
const FormCheck = require("../www/modules/gym/formcheck.js");
const CardioLib = require("../www/modules/gym/cardiolib.js");

const pt = (x, y, v = 0.95) => ({ x, y, v });

// 1. P0-1 & P1-3: gym.js missing inc default (kg & lb) + gRestRefresh on empty workout
{
  const gymSrc = read("www/modules/gym/gym.js");
  const ctx = {
    console, Date, Math, Number, Object, Array, Set, Map, JSON, String, Infinity, isNaN,
    T: s => Array.isArray(s) ? s.reduce((a, b, i) => a + b + (arguments[i + 1] ?? ""), "") : s,
    Units: { w: x => x, wIn: x => x, wu: () => "kg" },
    Algo: {
      dayNum: () => 100,
      nextTarget: (ws, cfg) => ({ kg: ws[0].kg + cfg.inc, reps: ws[0].reps, why: "ok" }),
      plates: (kg) => ({ made: kg, side: [] }),
      roundTo: (v, s) => Math.round(v / s) * s
    },
    EXDB: [{ id: "fd_no_inc", n: "No Inc Lift", g: "Bacak", r: "Arka bacak", k: "w" }],
    S: { customEx: [], workouts: [], templates: [], exCfg: {}, plates: [25, 20, 15, 10, 5, 2.5, 1.25], bar: 20, dbStep: 0, settings: {} },
    gNotify: () => {},
    gNotifyCancel: () => {},
    save: () => {},
    dayKey: () => "2026-12-25",
    gClock: ms => String(ms),
    fint: x => String(Math.round(x)),
    num: s => parseFloat(String(s).replace(",", ".")),
    document: { addEventListener: () => {} },
    setInterval: () => 0,
    clearInterval: () => {}
  };
  vm.createContext(ctx);
  // Load real ex-real873.js into context to verify actual fd_ records
  vm.runInContext(read("www/modules/gym/exlib.js"), ctx);
  vm.runInContext(read("www/modules/gym/ex-global.js"), ctx);
  vm.runInContext(read("www/modules/gym/ex-real873.js"), ctx);
  vm.runInContext(gymSrc, ctx);
  // Template tag helper with proper interpolation
  ctx.T = (s, ...v) => Array.isArray(s) ? s.reduce((a, b, i) => a + b + (v[i] ?? ""), "") : s;

  const sample = vm.runInContext(`EXDB.find(e => e.k === "w" && e.id.startsWith("fd_"))`, ctx);
  const incKg = vm.runInContext(`gInc(${JSON.stringify(sample.id)})`, ctx);
  const stepLb = vm.runInContext(`gLbStep(gEx(${JSON.stringify(sample.id)}).inc)`, ctx);
  ok("P0-1: gInc and gLbStep default safely to finite positive step when inc is missing",
    Number.isFinite(incKg) && incKg > 0 && Number.isFinite(stepLb) && stepLb > 0,
    { id: sample.id, incKg, stepLb });

  // Simulate deleting the last exercise while rest timer is running
  const restSafe = vm.runInContext(`(() => {
    const w = { id: 1, day: "2026-12-25", t0: 1000, t1: null, ex: [] };
    restEnd = Date.now() + 60000;
    restTx = "test";
    gRestRefresh(w);
    return { restEnd, restTx, grp: gGrp(w, 0) };
  })()`, ctx);
  ok("P1-3: gRestRefresh clears timer cleanly without TypeError when workout has 0 exercises",
    restSafe.restEnd === 0 && restSafe.restTx === "" && restSafe.grp === null, restSafe);

  // Verify kgp/kgm calculation never produces NaN for missing-inc record in kg and lb modes
  const kgLbOk = vm.runInContext(`(() => {
    const w = { id: 2, day: "2026-12-25", t0: 1000, t1: null, ex: [{ id: ${JSON.stringify(sample.id)}, sets: [{ kg: 20, reps: 8, done: false }] }] };
    const r2 = v => Math.round(v * 100) / 100;
    const calc = (u) => {
      Units.wu = () => u;
      Units.w = x => u === "lb" ? x * 2.20462 : x;
      Units.wIn = x => u === "lb" ? x / 2.20462 : x;
      const x = w.ex[0], s = x.sets[0];
      const inc = gInc(x.id), step = Units.wu() === "lb" ? gLbStep(inc) : inc, cur = Number.isFinite(+s.kg) ? +s.kg : 0;
      const nxt = Math.min(KG_MAX, Units.wIn(Math.max(0, r2(r2(Units.w(cur)) + step))));
      return Number.isFinite(nxt) && nxt > cur;
    };
    return calc("kg") && calc("lb");
  })()`, ctx);
  ok("P0-1: +/- step computation produces finite increased weight in both kg and lb modes", kgLbOk);
}

// 2. P1-1 & P1-2: XSS escaping in exui.js exAltSheet and figlib.js aria-label
{
  const exuiSrc = read("www/modules/gym/exui.js");
  ok("P1-1: exAltSheet escapes exercise name with esc()",
    exuiSrc.includes("<h3>${T`${esc(EX_GLOBAL.name(gEx(id)))}: benzer egzersizler`}</h3>") &&
    exuiSrc.includes("<b>${esc(EX_GLOBAL.name(a))}</b>"));

  const evilSvg = FigLib.svg(FigTpl.squat, { anim: false, label: 'x" onload="alert(1)<tag>' });
  ok("P1-2: FigLib.svg escapes quotes and angle brackets in aria-label",
    !evilSvg.includes('" onload="') && evilSvg.includes("&quot;") && evilSvg.includes("&lt;tag&gt;"),
    evilSvg.slice(0, 120));
}

// 3. P1-4 & P1-5: FormCheck One-Euro NaN safety, ts=0, deduplicated faultsInRep, pushup/ohp/latraise
{
  const f = FormCheck.makeOneEuro();
  const r0 = f(0.5, 0);
  const r1 = f(NaN, 100);
  const r2 = f(0.5, 200);
  ok("P1-4: One-Euro filter recovers cleanly from NaN landmark values",
    r0 === 0.5 && Number.isFinite(r1) && Number.isFinite(r2) && r2 === 0.5, { r0, r1, r2 });

  const s0 = FormCheck.createSession("plank");
  const p = { ls: pt(0.2, 0.5), lh: pt(0.5, 0.5), la: pt(0.8, 0.5) };
  const st0 = s0.step(p, 0);
  ok("P1-4: FormCheck step honors ts=0 instead of falling back to Date.now()",
    st0.lastTs === 0, { lastTs: st0.lastTs });

  // Deduplicated faultsInRep: 10 frames leaning forward during squat = 1 fault (quality 85, not 55)
  const sq = FormCheck.createSession("squat");
  const stand = { ls: pt(0.5, 0.1), lh: pt(0.5, 0.5), lk: pt(0.5, 0.72), la: pt(0.5, 0.95) };
  const leanDeep = { ls: pt(0.95, 0.45), lh: pt(0.45, 0.55), lk: pt(0.55, 0.58), la: pt(0.55, 0.95) };
  sq.step(stand, 1000);
  for (let i = 0; i < 10; i++) sq.step(leanDeep, 1200 + i * 100);
  const sqDone = sq.step(stand, 2500);
  ok("P1-5: faultsInRep deduplicates repeated frames of the same fault (quality 85, not 55)",
    sqDone.reps === 1 && sqDone.quality === 85, { reps: sqDone.reps, quality: sqDone.quality });

  // Push-up counts rep even with slight hip sag (still warns)
  const pu = FormCheck.createSession("pushup");
  const puTop = { ls: pt(0.2, 0.4), le: pt(0.2, 0.6), lw: pt(0.2, 0.8), lh: pt(0.5, 0.62), la: pt(0.85, 0.5) };
  const puBot = { ls: pt(0.2, 0.4), le: pt(0.4, 0.5), lw: pt(0.2, 0.6), lh: pt(0.5, 0.62), la: pt(0.85, 0.5) };
  pu.step(puTop, 1000);
  const puWarn = pu.step(puBot, 1400);
  const puEnd = pu.step(puTop, 2200);
  ok("P1-5: pushup warns on hip sag without blocking elbow rep counting",
    puWarn.status === "warn" && puEnd.reps === 1 && puEnd.quality === 85,
    { warn: puWarn.status, reps: puEnd.reps, quality: puEnd.quality });

  // OHP rejects stray overhead frame without starting down; counts full ROM rep
  const ohp = FormCheck.createSession("ohp");
  const ohpLow = { ls: pt(0.5, 0.5), le: pt(0.65, 0.5), lw: pt(0.65, 0.35) };
  const ohpHigh = { ls: pt(0.5, 0.5), le: pt(0.5, 0.3), lw: pt(0.5, 0.1) };
  ohp.step(ohpHigh, 1000); // starting high must not arm fake peak
  ohp.step(ohpLow, 1400);
  const fakeCheck = ohp.step(ohpLow, 1800);
  ohp.step(ohpHigh, 2200);
  ohp.step(ohpHigh, 2600);
  ohp.step(ohpLow, 3000);
  const realRep = ohp.step(ohpLow, 3400);
  ok("P1-5: ohp requires bottom-to-top-to-bottom hysteresis",
    fakeCheck.reps === 0 && realRep.reps === 1,
    { fake: fakeCheck.reps, real: realRep.reps });

  // Latraise rejects starting high; counts full ROM rep
  const lr = FormCheck.createSession("latraise");
  const lrLow = { lh: pt(0.5, 0.8), ls: pt(0.5, 0.4), le: pt(0.55, 0.6) };
  const lrHigh = { lh: pt(0.5, 0.8), ls: pt(0.5, 0.4), le: pt(0.8, 0.4) };
  lr.step(lrHigh, 1000);
  lr.step(lrLow, 1400);
  const lrFake = lr.step(lrLow, 1800);
  lr.step(lrHigh, 2200);
  lr.step(lrHigh, 2600);
  lr.step(lrLow, 3000);
  const lrReal = lr.step(lrLow, 3400);
  ok("P1-5: latraise requires bottom-to-top-to-bottom hysteresis",
    lrFake.reps === 0 && lrReal.reps === 1,
    { fake: lrFake.reps, real: lrReal.reps });
}

// 4. P1-6: Ex3D.moveKey rejects mismatched exercises and preserves genuine matches
{
  const ctx = { console };
  vm.createContext(ctx);
  vm.runInContext(read("www/modules/gym/exlib.js"), ctx);
  vm.runInContext(read("www/modules/gym/ex-global.js"), ctx);
  vm.runInContext(read("www/modules/gym/ex-real873.js"), ctx);
  vm.runInContext(read("www/modules/gym/ex3d.js"), ctx);
  const { EXDB, Ex3D } = vm.runInContext("({EXDB, Ex3D})", ctx);

  const mustBeNull = [
    "toetouch", "fd_box_skip", "fd_weighted_pull_ups", "fd_rope_climb", "fd_gironda_sternum_chins",
    "fd_car_drivers", "fd_reverse_flyes", "fd_stride_jump_crossover", "pullover",
    "fd_pushups_close_and_wide_hand", "calfstretch", "wallcalf", "kickbackglute",
    "shouldercircles", "platepinch", "fd_wind_sprints", "fd_cocoons", "plyopushup",
    "kbswing", "clean", "cleanjerk", "pushpress", "fd_board_press", "fd_isometric_wipers"
  ];
  const badHits = mustBeNull.filter(id => {
    const e = EXDB.find(x => x.id === id);
    return e && Ex3D.moveKey(e) != null;
  });
  const mustMatch = ["squat", "bench", "rdl", "deadlift", "row", "ohp", "curl", "crunch", "hamstretch", "pushup", "pullup", "dblunge", "dbfly", "calf", "plank", "shrug", "legcurl"];
  const missingGood = mustMatch.filter(id => {
    const e = EXDB.find(x => x.id === id);
    return !e || Ex3D.moveKey(e) == null;
  });
  ok("P1-6: Ex3D.moveKey rejects mismatched exercises and keeps genuine demos",
    badHits.length === 0 && missingGood.length === 0,
    { badHits, missingGood });
}

// 5. P2-2 & P2-9: guideui.js stray </span> removed & CardioLib.met safe guard
{
  const guideSrc = read("www/modules/gym/guideui.js");
  const rowLine = guideSrc.split(/\r?\n/).find(l => l.includes('data-gdkg="${x.ex}"')) || "";
  const opens = (rowLine.match(/<span\b/g) || []).length;
  const closes = (rowLine.match(/<\/span>/g) || []).length;
  ok("P2-2: guideui.js summary row has balanced <span> tags (no extra </span>)",
    rowLine.length > 0 && opens === closes, { opens, closes });

  ok("P2-9: CardioLib.met returns 0 for unknown cardio kind instead of throwing TypeError",
    CardioLib.met("bad", 5) === 0 && CardioLib.met("run", 10) > 8);
}

finish();
