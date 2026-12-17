"use strict";
/* Unit tests for 30-Day Doctor / Dietitian Health Summary (HealthReport). */
const { ok, finish } = require("./ok");
const HealthReport = require("../www/modules/data/healthreport.js");

const log = [
  { type: "weight", day: "2026-11-20", v: 82.4 },
  { type: "weight", day: "2026-12-15", v: 80.2 },
  { type: "weight", day: "2026-10-01", v: 90.0 }, // outside 30-day window
  { type: "food", day: "2026-12-14", v: 1900, p: 130 },
  { type: "food", day: "2026-12-15", v: 2100, p: 150 },
  { type: "food", day: "2026-12-16", v: 300, p: 10 }, // partial day ignored (<600 kcal)
  { type: "steps", day: "2026-12-14", v: 8000 },
  { type: "steps", day: "2026-12-15", v: 10000 }
];
const bp = [
  { day: "2026-12-14", s: 120, d: 80 },
  { day: "2026-12-15", s: 124, d: 82 }
];
const glucose = [
  { day: "2026-12-14", v: 98 },
  { day: "2026-12-15", v: 112 },
  { day: "2026-12-15", v: 195 },
  { day: "2026-12-16", v: 105 }
];
const workouts = [
  { day: "2026-12-10", t1: 12345 },
  { day: "2026-12-14", t1: 12346 },
  { day: "2026-12-16", t1: null } // unfinished workout excluded
];
const medLog = [
  { day: "2026-12-14", st: "taken" },
  { day: "2026-12-15", st: "taken" },
  { day: "2026-12-16", st: "skipped" }
];

const s = HealthReport.summarize({ log, bp, glucose, workouts, medLog, day: "2026-12-17" });

ok("HealthReport: aggregates 30-day weight delta excluding older records",
  s.weight && s.weight.start === 82.4 && s.weight.latest === 80.2 && s.weight.delta === -2.2, s.weight);

ok("HealthReport: computes nutrition average excluding partial <600 kcal days",
  s.nutrition && s.nutrition.days === 2 && s.nutrition.avgKcal === 2000 && s.nutrition.avgPro === 140, s.nutrition);

ok("HealthReport: computes average BP, Glucose TIR %, avg steps, completed workouts & med adherence",
  s.bp.sys === 122 && s.bp.dia === 81 &&
  s.glucose.tir === 75 && s.avgSteps === 9000 &&
  s.workouts === 2 && s.medAdherence.pct === 67, s);

finish();
