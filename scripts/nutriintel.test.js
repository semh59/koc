"use strict";
/* Unit tests for NutriIntel 6-Pillar On-Device Nutrition Intelligence Engine. */
const { ok, finish } = require("./ok");
const NutriIntel = require("../www/modules/nutrition/nutriintel.js");
const { FOODS } = require("../www/modules/nutrition/foods.js");

// Pillar 1: Satiety & energy duration
{
  const high = NutriIntel.satiety({ k: 420, p: 42, c: 28, f: 14, fb: 8 });
  const low  = NutriIntel.satiety({ k: 380, p: 4, c: 76, f: 6, fb: 1 });
  ok("Pillar 1 (satiety): high-protein/fiber meal outscores refined-carb meal",
    high.score >= 75 && high.band === "high" && high.hours >= 4 &&
    low.score < 55 && low.hours < high.hours,
    { high, low });
}

// Pillar 2: Cross-module intelligence
{
  const tips = NutriIntel.crossModuleAdvice({ gymSets: 14, sleepHours: 5.2, fasting: true, goalPro: 130, eatenPro: 60 });
  ok("Pillar 2 (cross-module): surfaces gym, sleep, and fasting nutrition advice together",
    tips.some(t => t.kind === "gym" && t.extraPro === 20) &&
    tips.some(t => t.kind === "sleep") &&
    tips.some(t => t.kind === "fast"),
    tips.map(t => t.kind));
}

// Pillar 3: Adaptive TDEE + weekend leak + water retention separator
{
  const foodLog = [];
  const weightLog = [];
  // 14 days: weekdays 1700 kcal, weekends 2350 kcal; weight drops 80.0 -> 79.0 (-0.5 kg/wk => realTdee ~2400)
  for (let i = 0; i < 14; i++) {
    const d = new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10);
    const dow = new Date(d + "T12:00:00Z").getUTCDay();
    const isWe = dow === 0 || dow === 6;
    foodLog.push({ type: "food", day: d, v: isWe ? 2350 : 1700, c: isWe ? 280 : 140 });
    if (i % 2 === 0) weightLog.push({ type: "weight", day: d, v: +(80 - i * 0.08).toFixed(2) });
  }
  const td = NutriIntel.adaptiveTdee({ foodLog, weightLog, day: "2026-12-14", sex: "m", goalMode: "lose" });
  ok("Pillar 3a (adaptive TDEE & weekend leak): calculates real TDEE and flags +650 kcal weekend leak",
    td.realTdee >= 2200 && td.realTdee <= 2700 && td.confidence === "high" &&
    td.weekendLeak && td.weekendLeak.diff === 650,
    td);

  // Add sudden +0.8 kg spike after heavy gym day
  const wr = NutriIntel.waterRetentionCheck({
    foodLog,
    weightLog: [...weightLog, { type: "weight", day: "2026-12-15", v: 79.9 }],
    recentHeavyGym: true
  });
  ok("Pillar 3b (water retention): distinguishes sudden post-workout spike from fat gain",
    wr.likely === true && wr.spikeKg >= 0.5, wr);
}

// Pillar 4: Pantry + Remaining Macro Meal Synthesizer against real 949 FOODS
{
  const m = NutriIntel.synthesizeMeal({
    pantryNames: ["Izgara tavuk göğsü", "Pirinç pilavı", "Süzme yoğurt (az yağlı)"],
    remKcal: 550,
    remPro: 48,
    foods: FOODS
  });
  ok("Pillar 4 (pantry synthesizer): builds exact-gram meal matching remaining kcal & protein",
    m && m.items.length === 3 && m.totP >= 35 && m.totK >= 350 && m.totK <= 750 && m.satiety.score >= 70,
    m);
}

// Pillar 5: Time-of-day smart recents + hand portions
{
  const log = [
    { type: "food", day: "2026-12-16", time: "08:15", text: "Yulaf lapası", v: 260, meal: "b" },
    { type: "food", day: "2026-12-15", time: "08:30", text: "Yulaf lapası", v: 260, meal: "b" },
    { type: "food", day: "2026-12-16", time: "20:00", text: "Izgara tavuk", v: 320, meal: "d" }
  ];
  const morning = NutriIntel.smartRecents(log, 8, "2026-12-17");
  ok("Pillar 5 (smart recents & hand portions): ranks morning foods for 08:00 and exposes 6 hand portions",
    morning.length === 1 && morning[0].text === "Yulaf lapası" && NutriIntel.HAND_PORTIONS.length === 6,
    morning);
}

// Pillar 6: Quality Score + Weekly Calorie Bank
{
  const log = [
    { type: "food", day: "2026-12-14", v: 2200, p: 110, c: 220, f: 70, meal: "b" },
    { type: "food", day: "2026-12-15", v: 1850, p: 45, c: 80, f: 25, meal: "b" },
    { type: "food", day: "2026-12-15", v: 0, p: 45, c: 40, f: 15, meal: "d" }
  ];
  const qb = NutriIntel.qualityAndBank({ foodLog: log, day: "2026-12-15", dailyGoalKcal: 2000, dailyGoalPro: 100 });
  ok("Pillar 6 (quality & weekly bank): scores nutrition quality and computes weekly flexible calorie bank",
    qb.qualityScore >= 65 && qb.weeklyBank.weekBudget === 14000 && qb.weeklyBank.weekEaten === 4050 && qb.weeklyBank.balancedDaily > 1500,
    qb);
}

finish();
