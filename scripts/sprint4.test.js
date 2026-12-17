"use strict";
/* Sprint 4 verification suite: fuzzy search, Net Carbs, RecipeUrlLib JSON-LD, Muscle Recovery %, BLE GATT IEEE-11073 decoders, Glucose TIR %, Monthly Wrapped, and Qada fast tracker. */
const { ok, finish } = require("./ok");
const { FOODS } = require("../www/modules/nutrition/foods.js");
global.FOODS = FOODS;
const FG = require("../www/modules/nutrition/food-global.js");
const RUrl = require("../www/modules/nutrition/recipeurl.js");
const MM = require("../www/modules/gym/musclemap.js");
const Ble = require("../www/modules/vitals/blelib.js");
const Vitals = require("../www/modules/vitals/vitalslib.js");
const ShareCard = require("../www/modules/insights/sharecard.js");
const Ram = require("../www/modules/habits/ramadanlib.js");

/* 1. Fuzzy search & Net Carbs */
ok("fuzzySearch handles 1-char typos offline (chiken, biryni, banan)",
  FG.fuzzySearch("chiken", FOODS, 5).length > 0 &&
  FG.fuzzySearch("biryni", FOODS, 5).length > 0 &&
  FG.fuzzySearch("banan", FOODS, 5).length > 0);
ok("netCarbs subtracts dietary fibre cleanly and never goes negative",
  FG.netCarbs({ c: 25, fb: 4.5 }) === 20.5 &&
  FG.netCarbs({ c: 5, fb: 8 }) === 0 &&
  FG.netCarbs({ c: 12 }) === 12);

/* 2. schema.org/Recipe JSON-LD URL parser */
const html = `<html><head><script type="application/ld+json">{"@context":"https://schema.org","@type":"Recipe","name":"Protein Pancakes","recipeYield":"2 servings","recipeIngredient":["100 g rolled oats","2 eggs","1 banana"]}</script></head></html>`;
const parsed = RUrl.parseHtml(html);
ok("RecipeUrlLib extracts name, servings and ingredients from schema.org JSON-LD",
  parsed && parsed.name === "Protein Pancakes" && parsed.servings === 2 && parsed.ingredients.length === 3, parsed);

/* 3. Muscle Recovery % & 0.5x secondary muscle weighting */
const NOW = Date.UTC(2026, 11, 17, 12, 0);
const ws = [{ t1: NOW - 12 * 36e5, ex: [{ id: "bp", sets: [{ kg: 80, reps: 8, done: true }, { kg: 80, reps: 8, done: true }, { kg: 80, reps: 8, done: true }, { kg: 80, reps: 8, done: true }] }] }];
const wSets = MM.weightedSets(ws, () => "Göğüs", NOW - 7 * 864e5, NOW);
const rec = MM.recovery(ws, () => "Göğüs", NOW);
ok("MuscleMap credits 1.0x primary (Göğüs) and 0.5x synergist (Triseps, Omuz) and computes 72h recovery %",
  wSets["Göğüs"] === 4 && wSets["Triseps"] === 2 && wSets["Omuz"] === 2 &&
  rec["Göğüs"] < 70 && rec["Triseps"] > rec["Göğüs"] && rec["Triseps"] < 100 && rec["Baldır"] === 100, { wSets, rec });

/* 4. Bluetooth LE GATT standard profile decoders (IEEE-11073) */
const bp = Ble.parseBloodPressure([0x04, 120, 0, 80, 0, 93, 0, 68, 0]);
ok("BleLib decodes 0x2A35 Blood Pressure + Pulse (120/80 mmHg, 68 bpm)",
  bp && bp.sys === 120 && bp.dia === 80 && bp.pulse === 68, bp);
const wt = Ble.parseWeight([0x00, 0xA0, 0x3A]); // 15008 * 0.005 = 75.04 -> 75.0 kg
ok("BleLib decodes 0x2A9D Weight Scale in kg", wt && wt.kg === 75, wt);
const hr = Ble.parseHeartRate([0x00, 72]);
ok("BleLib decodes 0x2A37 Heart Rate in bpm", hr && hr.bpm === 72, hr);
// Glucose: 0x02 (conc present, kg/L), 9 bytes header, SFLOAT 95 * 10^-5 kg/L = 95 mg/dL (exponent -5 = 0xB, mantissa 95 = 0x05F -> 0xB05F)
const glu = Ble.parseGlucose([0x02, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0x5F, 0xB0]);
ok("BleLib decodes 0x2A18 Blood Glucose in mg/dL", glu && glu.mgdl === 95, glu);

/* 5. Neutral Glucose Time-in-Range % */
const tir = Vitals.timeInRange([{ k: "s", g: 65 }, { k: "s", g: 95 }, { k: "s", g: 120 }, { k: "s", g: 195 }], 70, 180);
ok("VitalsLib.timeInRange computes neutral below/in/above percentages",
  tir && tir.n === 4 && tir.belowPct === 25 && tir.inRangePct === 50 && tir.abovePct === 25, tir);

/* 6. Monthly Wrapped (Zero-PII) & Qada (Kaza) Fast Tracker */
const wrap = ShareCard.monthlyWrapped(
  [{ day: "2026-11-01", type: "water", v: 2600 }, { day: "2026-11-02", type: "weight", v: 78.5 }],
  [{ day: "2026-11-01", t0: 1000, t1: 1000 + 30 * 60000, ex: [{ id: "sq", sets: [{ kg: 100, reps: 5, done: true }] }] }],
  { waterMl: 2500 },
  "2026-11"
);
ok("ShareCard.monthlyWrapped aggregates monthly activity with zero PII",
  wrap.month === "2026-11" && wrap.activeDays === 2 && wrap.workouts === 1 && wrap.totalVolumeKg === 500 && wrap.waterDays === 1 && !("weight" in wrap), wrap);

const qada = Ram.qadaSummary([{ st: "missed" }, { st: "missed" }, { st: "missed" }, { st: "made" }]);
ok("RamadanLib.qadaSummary tracks missed, made-up and remaining days",
  qada.missed === 3 && qada.madeUp === 1 && qada.remaining === 2, qada);

finish();
