"use strict";
/* Regression suite covering every P0 & P1 finding from docs/audits/nutrition-2026/01..04. */
const { ok, finish } = require("./ok");
const vm = require("vm");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const read = p => fs.readFileSync(path.join(root, p), "utf8");

// Load nutrition stack in a clean VM matching browser load order
const ctx = { console, Math, Date, Number, String, Array, Object, Set, Map, RegExp, JSON, parseInt, parseFloat, isNaN, WeeklyLib: {} };
ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of [
  "www/kernel/algo.js",
  "www/kernel/common.js",
  "www/modules/log/loglib.js",
  "www/modules/nutrition/foods.js",
  "www/modules/nutrition/food-global.js",
  "www/modules/nutrition/quicklib.js",
  "www/modules/nutrition/recipelib.js",
  "www/modules/nutrition/menulib.js",
  "www/modules/nutrition/offlib.js",
  "www/modules/labs/lablib.js",
  "www/modules/nutrition/labellib.js",
  "www/modules/nutrition/recipeurl.js",
  "www/modules/nutrition/nutriintel.js"
]) {
  vm.runInContext(read(f), ctx, { filename: f });
}

const { FOODS, foodSearch, FOOD_GLOBAL, QuickLib, READY, readyRecipes, MenuLib, OffLib, LabelLib, RecipeUrlLib, NutriIntel, LogLib } = vm.runInContext("({FOODS, foodSearch, FOOD_GLOBAL, QuickLib, READY, readyRecipes, MenuLib, OffLib, LabelLib, RecipeUrlLib, NutriIntel, LogLib})", ctx);

/* --- 1. NutriIntel P0/P1 fixes --- */
{
  const realLog = [
    { type: "food", day: "2026-12-16", time: "08:15", text: "Yulaf", v: 300, p: 12, fb: 5, meal: "breakfast" },
    { type: "food", day: "2026-12-16", time: "19:30", text: "Somon", v: 450, p: 40, meal: "dinner" }
  ];
  const br = NutriIntel.smartRecents(realLog, 8, "2026-12-17");
  ok("NutriIntel smartRecents matches real LogLib.MEALS ('breakfast') keys",
    br.length === 1 && br[0].text === "Yulaf" && br[0].meal === "breakfast" && br[0].fb === 5, br);

  const meal = NutriIntel.synthesizeMeal({
    pantryNames: ["Izgara tavuk göğsü", "Pirinç pilavı", "Süzme yoğurt (az yağlı)"],
    remKcal: 550, remPro: 45, foods: FOODS
  });
  ok("NutriIntel synthesizeMeal matchPct is NOT stuck at 40% and propagates fiber",
    meal && meal.matchPct >= 75 && meal.items.every(x => typeof x.fb === "number"), meal);

  // Sunday with 0 Mon-Sat logs must NOT explode to 14,000 kcal
  const qbSun = NutriIntel.qualityAndBank({ foodLog: [], day: "2026-12-20", dailyGoalKcal: 2000, dailyGoalPro: 100 });
  ok("NutriIntel qualityAndBank on Sunday with empty week stays sane (<= 2500 kcal)",
    qbSun.weeklyBank.balancedDaily === 2000 && qbSun.weeklyBank.weekRem === 2000, qbSun.weeklyBank);

  // 3 weigh-ins must not double-count middle weight
  const w3 = [
    { type: "weight", day: "2026-12-01", v: 80.0 },
    { type: "weight", day: "2026-12-07", v: 79.5 },
    { type: "weight", day: "2026-12-14", v: 79.0 }
  ];
  const f14 = Array.from({ length: 14 }, (_, i) => ({
    type: "food", day: new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10), v: 2000
  }));
  const td3 = NutriIntel.adaptiveTdee({ foodLog: f14, weightLog: w3, day: "2026-12-14", sex: "m", goalMode: "lose" });
  ok("NutriIntel adaptiveTdee with 3 weigh-ins computes full -0.5 kg/wk delta",
    td3.weeklyKgDelta <= -0.5 && td3.realTdee >= 2500, td3);

  // waterRetentionCheck ignores food entries after latest.day
  const wr = NutriIntel.waterRetentionCheck({
    weightLog: [
      { type: "weight", day: "2026-12-01", v: 80.0 },
      { type: "weight", day: "2026-12-02", v: 80.0 },
      { type: "weight", day: "2026-12-03", v: 80.8 }
    ],
    foodLog: [{ type: "food", day: "2026-12-10", c: 900 }],
    recentHeavyGym: false
  });
  ok("NutriIntel waterRetentionCheck ignores future food logs beyond latest weigh-in",
    wr.likely === false, wr);
}

/* --- 2. QuickLib + 7-lang Search + FOOD_GLOBAL --- */
{
  const p1 = QuickLib.parse("150g tavuk", FOODS)[0];
  const p2 = QuickLib.parse("200 ml süt", FOODS)[0];
  const p3 = QuickLib.parse("1 orta patates", FOODS)[0];
  const p4 = QuickLib.parse("2 eggs", FOODS)[0];
  const p5 = QuickLib.parse("yarım avokado", FOODS)[0];
  const p6 = QuickLib.parse("2 yumurta 1 dilim ekmek", FOODS);
  const p7 = QuickLib.parse("2 huevos con pan", FOODS);
  ok("QuickLib parses attached units (150g), 200 ml milk, 1 orta patates, 2 eggs, yarim avokado, space/ES connectors",
    p1 && p1.grams === 150 && /tavuk/i.test(FOODS[p1.f].n) &&
    p2 && p2.grams === 200 && /süt/i.test(FOODS[p2.f].n) && !/çikolata/i.test(FOODS[p2.f].n) &&
    p3 && /patates/i.test(FOODS[p3.f].n) && !/hamburger/i.test(FOODS[p3.f].n) &&
    p4 && p4.q === 2 && /yumurta/i.test(FOODS[p4.f].n) && !/menemen/i.test(FOODS[p4.f].n) &&
    p5 && QuickLib.calc(FOODS[p5.f], p5, ["p"]).g === 100 &&
    p6.length === 2 && p7.length === 2,
    { p1: p1 && FOODS[p1.f].n, p2: p2 && FOODS[p2.f].n, p3: p3 && FOODS[p3.f].n, p4: p4 && FOODS[p4.f].n, avoG: p5 && QuickLib.calc(FOODS[p5.f], p5, ["p"]).g });

  const top = q => { const h = foodSearch(q, 1, FOODS); return h.length ? FOODS[h[0]].n : null; };
  ok("foodSearch Top-1 ranking: chicken, egg, hühnchen, huevo, oeuf hit core foods",
    /tavuk/i.test(top("chicken") || "") && !/butter/i.test(top("chicken") || "") &&
    /yumurta/i.test(top("egg") || "") &&
    /tavuk/i.test(top("hühnchen") || "") &&
    /yumurta/i.test(top("huevo") || "") &&
    /yumurta/i.test(top("oeuf") || ""),
    { chicken: top("chicken"), egg: top("egg"), huhnchen: top("hühnchen"), huevo: top("huevo"), oeuf: top("oeuf") });

  const foul = FOODS.find(f => /Foul medames/i.test(f.n));
  ok("Foul medames no longer has falafel Arabic alias", foul && !/فلافل/.test(foul.a || ""), foul && foul.a);

  const missingEn = FOODS.filter(f => !FOOD_GLOBAL.EN[f.n]).length;
  ok("FOOD_GLOBAL has 949/949 EN names and 5-lang I18N dictionary",
    missingEn === 0 && FOOD_GLOBAL.I18N && ["es", "de", "fr", "pt", "ar"].every(l => Object.keys(FOOD_GLOBAL.I18N[l] || {}).length >= 120),
    { missingEn });
}

/* --- 3. Weekly Menu, Vegan Recipes & Shopping Categories --- */
{
  const ready = readyRecipes(FOODS);
  const veganB = ready.filter(r => r.d && r.d.includes("vegan") && r.m && r.m.includes("b"));
  ok("Ready recipes include >= 3 vegan breakfasts", veganB.length >= 3, veganB.map(r => r.n));

  const mRecipes = ready.map(r => {
    const f = LogLib.recipeFood(r);
    return { id: r.id, n: r.n, k: Math.round(f.k * f.u[0][1] / 100), s: r.s, items: r.items, m: r.m, d: r.d };
  });
  const veganPlan = MenuLib.plan(1800, mRecipes, 7, { diet: "vegan" });
  const anyDupDay = veganPlan.days.some(row => new Set(row).size < row.length);
  ok("Vegan weekly menu has zero same-day duplicate meals", !anyDupDay, veganPlan.days);

  ok("MenuLib.kcalOf computes non-zero kcal even on raw readyRecipes (PDF fix)",
    MenuLib.kcalOf(ready[0].id, ready) > 50, MenuLib.kcalOf(ready[0].id, ready));

  ok("MenuLib.category fixes tuna, bread, salmon, olive oil, olives",
    MenuLib.category("Ton balığı (konserve, suda)") === "Et ve balık" &&
    MenuLib.category("Tam buğday ekmeği") === "Ekmek" &&
    MenuLib.category("Izgara somon") === "Et ve balık" &&
    MenuLib.category("Zeytinyağı") === "Yağ ve baharat" &&
    MenuLib.category("Zeytin") === "Sebze ve meyve");

  const s1 = MenuLib.shopping(veganPlan, ready, 1);
  const sFrac = MenuLib.shopping(veganPlan, ready, 1.5);
  ok("MenuLib.shopping ignores fractional people=1.5 (falls back to 1)",
    s1[0].g === sFrac[0].g, { s1: s1[0], sFrac: sFrac[0] });
}

/* --- 4. Multi-lang OCR, OFF & RecipeUrlLib --- */
{
  const de = LabelLib.parse(["Nährwerte pro 100 g", "Brennwert 1520 kJ / 362 kcal", "Fett 8,5 g", "Kohlenhydrate 58 g", "Eiweiß 11,8 g", "Salz 0,8 g"]);
  const fr = LabelLib.parse(["Valeurs nutritionnelles pour 100 g", "Énergie 1520 kJ / 362 kcal", "Matières grasses 8,5 g", "Glucides 58 g", "Protéines 9,8 g", "Sel 0,6 g"]);
  const es = LabelLib.parse(["Información nutricional por 100 g", "Valor energético 400 kcal", "Grasas 10 g", "Hidratos de carbono 65 g", "de los cuales azúcares 18 g", "Proteínas 10,5 g"]);
  ok("LabelLib parses German (Eiweiß), French (Énergie/Protéines), Spanish (Valor energético/Proteínas)",
    de.food.p === 11.8 && fr.food.k === 362 && fr.food.f === 8.5 && fr.food.p === 9.8 &&
    es.food.k === 400 && es.food.sg === 18 && es.food.p === 10.5,
    { de: de.food, fr: fr.food, es: es.food });

  const noisy = LabelLib.parse(["100 g için", "Enerji 35O kcal", "Yağ 10 g", "Karbonhidrat 55 g", "Protein 1O,5 g"]);
  const kjKcal = LabelLib.parse(["100 g", "Enerji (kJ / kcal) 1420 / 340", "Yağ 10 g", "Karbonhidrat 50 g", "Protein 12 g"]);
  const noGram = LabelLib.parse(["Nutrition Facts", "Serving size 1 cookie", "Calories 120", "Total Fat 6g", "Total Carbohydrate 15g", "Protein 2g"]);
  ok("LabelLib fixes O/0 OCR noise, kJ/kcal header order, and gramless serving basis",
    noisy.food.k === 350 && noisy.food.p === 10.5 &&
    kjKcal.food.k === 340 &&
    noGram.basis === "serving" && noGram.servingG === 0,
    { noisy: noisy.food, kjKcal: kjKcal.food, noGram });

  const offFiber = OffLib.parse({
    status: 1,
    product: {
      code: "12345678", product_name: "Oat Bran", serving_size: "40 g",
      nutriments: { "energy-kcal_100g": 246, proteins_100g: 17.3, carbohydrates_100g: 66.2, fiber_100g: 15.4, fat_100g: 7.0 }
    }
  });
  ok("OffLib parses serving_size fallback and accepts high-fiber Oat Bran",
    offFiber.status === "ok" && offFiber.food.u.some(u => u[1] === 40), offFiber);

  const rec = RecipeUrlLib.parseHtml(`<script type="application/ld+json; charset=utf-8">{"@type":"Recipe","name":"Mac &amp; Cheese &#39;Classic&#39;<img src=x onerror=alert(1)>","recipeYield":"4","recipeIngredient":["200 g pasta &amp; sauce"]}</script>`);
  ok("RecipeUrlLib parses charset=utf-8, decodes entities, and strips HTML tags",
    rec && rec.name === "Mac & Cheese 'Classic'" && rec.ingredients[0] === "200 g pasta & sauce", rec);
}

finish();
