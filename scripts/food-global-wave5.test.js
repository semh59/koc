"use strict";
/* Wave 5 regression test: 100% ES/DE/FR/PT/AR coverage across all FOODS, parity, UTF-8 integrity, name() and matches(). */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { ok, finish } = require("./ok");

const ROOT = path.join(__dirname, "..");
const read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
const LANGS = ["es", "de", "fr", "pt", "ar"];

// 1. Standalone load check (without FOODS in global scope)
const fgStandalone = require("../www/modules/nutrition/food-global.js");
ok("standalone FOOD_GLOBAL exposes I18N for all 5 languages",
  fgStandalone && fgStandalone.I18N && LANGS.every(l => fgStandalone.I18N[l] && Object.keys(fgStandalone.I18N[l]).length > 0));

// 2. Clean VM load matching browser order (foods.js -> food-global.js)
let activeLang = "tr";
const ctx = {
  console, Math, Date, Number, String, Array, Object, Set, Map, RegExp, JSON,
  parseInt, parseFloat, isNaN,
  T: { lang: () => activeLang }
};
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(read("www/kernel/common.js"), ctx, { filename: "common.js" });
vm.runInContext(read("www/modules/nutrition/foods.js"), ctx, { filename: "foods.js" });
vm.runInContext(read("www/modules/nutrition/food-global.js"), ctx, { filename: "food-global.js" });
const { FOODS, foodSearch, FOOD_GLOBAL } = vm.runInContext("({FOODS, foodSearch, FOOD_GLOBAL})", ctx);

const foodNames = FOODS.map(f => f.n);
ok("FOODS has unique names and expected size (>= 900)",
  foodNames.length >= 900 && new Set(foodNames).size === foodNames.length,
  { count: foodNames.length, unique: new Set(foodNames).size });

// 3. Exact 5-language parity and 100% FOODS coverage
const refKeys = Object.keys(FOOD_GLOBAL.I18N.es).sort();
const refSet = new Set(refKeys);
const parityOk = LANGS.every(l => {
  const keys = Object.keys(FOOD_GLOBAL.I18N[l]).sort();
  return keys.length === refKeys.length && keys.every((k, i) => k === refKeys[i]);
});
ok("all 5 languages (es/de/fr/pt/ar) have identical key sets", parityOk,
  Object.fromEntries(LANGS.map(l => [l, Object.keys(FOOD_GLOBAL.I18N[l]).length])));

const missingByLang = Object.fromEntries(LANGS.map(l => [l, foodNames.filter(n => !FOOD_GLOBAL.I18N[l][n]).length]));
const coverageOk = LANGS.every(l => {
  const cov = (foodNames.length - missingByLang[l]) / foodNames.length;
  return cov === 1 && refSet.size >= Math.ceil(foodNames.length * 0.99);
});
ok("100% of FOODS keys have entries in es, de, fr, pt, ar", coverageOk,
  { total: foodNames.length, missingByLang });

// 4. Value integrity: non-empty, no replacement/control chars, no leaked compression tokens, Arabic script present
const bad = [];
const leakedTok = /[~`^|]/;
for (const l of LANGS) {
  const dict = FOOD_GLOBAL.I18N[l];
  for (const k of refKeys) {
    const v = dict[k];
    if (typeof v !== "string" || !v.trim()) { bad.push([l, k, "empty"]); continue; }
    if (v.includes("\uFFFD") || /[\x00-\x1f]/.test(v)) { bad.push([l, k, "corrupt-utf8"]); continue; }
    if (leakedTok.test(v)) { bad.push([l, k, "leaked-token", v]); continue; }
    if (l === "ar" && !/[\u0600-\u06ff]/.test(v)) bad.push([l, k, "no-arabic", v]);
  }
}
ok("0 empty, corrupted UTF-8, leaked-token, or missing-Arabic entries across all 5 languages",
  bad.length === 0, bad.slice(0, 10));

// 5. LOCAL <-> I18N parity and Turkish specialty preservation
const localMismatch = foodNames.filter(k => {
  const row = FOOD_GLOBAL.LOCAL[k];
  return !Array.isArray(row) || row.length !== 5 || LANGS.some((l, i) => row[i] !== FOOD_GLOBAL.I18N[l][k]);
});
ok("FOOD_GLOBAL.LOCAL matches FOOD_GLOBAL.I18N for every food", localMismatch.length === 0, localMismatch.slice(0, 10));

const turkSpecials = ["Menemen", "Mantı (haşlanmış)", "Lahmacun", "İmam bayıldı", "Simit", "Baklava", "Künefe", "Ayran", "Kokoreç", "Tantuni"];
const specialOk = turkSpecials.every(n => {
  const f = FOODS.find(x => x.n === n);
  return f && LANGS.every(l => {
    const v = FOOD_GLOBAL.I18N[l][n];
    return typeof v === "string" && v.length >= 4;
  });
});
ok("Turkish specialty dishes have natural localized names in all 5 languages", specialOk,
  turkSpecials.map(n => [n, FOOD_GLOBAL.I18N.es[n], FOOD_GLOBAL.I18N.ar[n]]));

// 6. FOOD_GLOBAL.name() respects active language (tr, en, es, de, fr, pt, ar)
const sampleFood = FOODS.find(f => f.n === "İmam bayıldı");
const mantiFood = FOODS.find(f => f.n === "Mantı (haşlanmış)");
const namesByLang = {};
for (const l of ["tr", "en", ...LANGS]) {
  activeLang = l;
  namesByLang[l] = FOOD_GLOBAL.name(sampleFood);
}
ok("FOOD_GLOBAL.name() returns localized display names for all 7 languages",
  namesByLang.tr === "İmam bayıldı" &&
  namesByLang.en === FOOD_GLOBAL.EN["İmam bayıldı"] &&
  LANGS.every(l => namesByLang[l] === FOOD_GLOBAL.I18N[l]["İmam bayıldı"]) &&
  new Set(Object.values(namesByLang)).size >= 5,
  namesByLang);

// 7. FOOD_GLOBAL.matches() finds newly translated foods in all 5 languages
const matchCases = [
  [mantiFood, "raviolis turcs"],       // fr
  [mantiFood, "Teigtaschen"],          // de
  [mantiFood, "مانتي"],                 // ar
  [sampleFood, "berenjena"],           // es
  [sampleFood, "إمام بايلدي"],         // ar
  [FOODS.find(f => f.n === "Mercimek çorbası"), "Linsensuppe"],      // de
  [FOODS.find(f => f.n === "Zeytinyağlı yaprak sarma"), "Weinblätter"], // de
  [FOODS.find(f => f.n === "Künefe"), "كنافة"],                      // ar
  [FOODS.find(f => f.n === "Kuşkonmaz"), "Espárragos"],              // es
  [FOODS.find(f => f.n === "İzmir köfte"), "almôndegas"]             // pt
];
const failedMatches = matchCases.filter(([f, q]) => !f || !FOOD_GLOBAL.matches(f, q)).map(([f, q]) => [f && f.n, q]);
ok("FOOD_GLOBAL.matches() finds foods by es/de/fr/pt/ar queries", failedMatches.length === 0, failedMatches);

// 8. End-to-end foodSearch finds Wave 5 dishes in foreign languages
ok("foodSearch finds Wave 5 foods via ES/DE/FR/PT/AR terms",
  foodSearch("teigtaschen", 5).some(i => FOODS[i].n === "Mantı (haşlanmış)") &&
  foodSearch("كنافة", 5).some(i => FOODS[i].n === "Künefe") &&
  foodSearch("weizenmehl", 5).some(i => FOODS[i].n === "Buğday unu") &&
  foodSearch("charuto", 5).some(i => FOODS[i].n.includes("yaprak sarma")));

finish();
