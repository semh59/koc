"use strict";
/* Wave 1B regression suite covering P0/P1 nutrition, habits, and log fixes from audit-nutrition.md & verification-report.md. */
const { ok, finish } = require("./ok");
const { boot, flush } = require("./html");

global.FOODS = require("../www/modules/nutrition/foods.js").FOODS;
global.LogLib = require("../www/modules/log/loglib.js");
global.Algo = require("../www/kernel/algo.js");
global.fmt = (x, d = 1) => Number(x).toFixed(d).replace(".", ",");

const MenuLib = require("../www/modules/nutrition/menulib.js");
const Ready = require("../www/modules/nutrition/recipelib.js");
const RamadanLib = require("../www/modules/habits/ramadanlib.js");
const NutriIntel = require("../www/modules/nutrition/nutriintel.js");
const LabelLib = require("../www/modules/nutrition/labellib.js");
const RecipeUrlLib = require("../www/modules/nutrition/recipeurl.js");

(async () => {
  /* 1. P0 MenuLib portion scaling: 2000-2800 kcal across unfiltered + diet filters */
  {
    const ready = Ready.readyRecipes();
    const bad = [];
    for (const diet of ["", "veg", "vegan", "hp"]) {
      for (const kcal of [2000, 2400, 2800]) {
        const p = MenuLib.plan(kcal, ready, 7, { diet });
        const ds = p.days.map((_, i) => MenuLib.dayKcal(p, ready, i));
        const outOfBand = ds.filter(v => Math.abs(v - kcal) / kcal > 0.12);
        if (outOfBand.length) bad.push({ diet: diet || "all", kcal, ds });
        // Shopping list must reflect scaled portions
        const s1 = MenuLib.shopping(p, ready, 1);
        const sUnscaled = MenuLib.shopping({ kcal: p.kcal, days: p.days, scales: p.days.map(r => r.map(() => 1)) }, ready.map(r => ({ id: r.id, n: r.n, s: r.s, items: r.items })), 1);
        const totScaled = s1.reduce((a, x) => a + x.g, 0);
        const totUnscaled = sUnscaled.reduce((a, x) => a + x.g, 0);
        if (!(totScaled > totUnscaled)) bad.push({ diet: diet || "all", kcal, shop: [totScaled, totUnscaled] });
      }
    }
    ok("P0 MenuLib.plan scales portions within ±12% for 2000-2800 kcal across all diets and scales shopping list",
      bad.length === 0, bad);
    // Clean reload without .scales still computes deterministic scaled totals via scalesForRow
    const p2 = MenuLib.plan(2400, ready, 7);
    const reloaded = { kcal: p2.kcal, days: p2.days };
    ok("P0 MenuLib.dayKcal stays consistent after cleanSettings strips .scales",
      p2.days.every((_, i) => MenuLib.dayKcal(reloaded, ready, i) === MenuLib.dayKcal(p2, ready, i)));
    // PDF respects hideNums
    const drawn = [];
    const ctx = { fillRect() {}, fillText(s) { drawn.push(String(s)); }, set fillStyle(v) {}, set font(v) {}, set textBaseline(v) {} };
    MenuLib.drawPage(ctx, p2, ready, { today: "2026-12-25", hideNums: true });
    ok("P1 MenuLib.drawPage hides calorie numbers when hideNums is true",
      !drawn.some(s => /kcal/i.test(s)), drawn.filter(s => /kcal/i.test(s)));
  }

  /* 2. P0 RamadanLib bayram(""), shift/medMap/reminders bounds, and summer timesGlobal */
  {
    let threw = false;
    let b1 = null, b2 = null, b3 = null;
    try {
      b1 = RamadanLib.bayram("", Date.now());
      b2 = RamadanLib.bayram("not-a-date", Date.now());
      b3 = RamadanLib.bayram("2027-02-20", NaN);
    } catch { threw = true; }
    ok("P0 RamadanLib.bayram returns false instead of throwing RangeError on empty/invalid inputs",
      !threw && b1 === false && b2 === false && b3 === false);

    const sh = RamadanLib.shift(["03:26", "20:59"], "water", "12:00", 3, false);
    const shUndef = RamadanLib.shift(["03:26", "20:59"], "water", "12:00", undefined, false);
    const shSpread = RamadanLib.shift(["03:26", "20:59"], "water", "12:00", 5, true);
    ok("P1 RamadanLib.shift never returns NaN:NaN for k >= 3 or undefined",
      /^\d\d:\d\d$/.test(sh) && /^\d\d:\d\d$/.test(shUndef) && /^\d\d:\d\d$/.test(shSpread),
      { sh, shUndef, shSpread });

    const mm = RamadanLib.medMap(["00:30", "01:00"], ["00:15", "21:00"]);
    ok("P1 RamadanLib.medMap wraps negative sahur offsets cleanly instead of '-1:-15'",
      mm["00:30"] === "23:45" && mm["01:00"] === "23:50", mm);

    const rem = RamadanLib.reminders(() => ["00:30", "21:00"], { sahur: true, iftar: true }, RamadanLib.dayAt("2026-06-01", "00:00") - 2 * 36e5, 0, 2);
    const sahurRem = rem.find(r => r.title === "Sahur");
    ok("P1 RamadanLib.reminders keeps sahur reminder across midnight when imsak < 00:45",
      sahurRem && sahurRem.at === RamadanLib.dayAt("2026-05-31", "23:45") && rem.some(r => r.title === "İftar"), rem);

    const summerNulls = RamadanLib.GLOBAL_CITIES.filter(c => !RamadanLib.timesGlobal("2026-06-21", c[1], c[2], c[3])).map(c => c[0]);
    ok("P1 RamadanLib.timesGlobal returns valid [imsak, iftar] on summer solstice for all GLOBAL_CITIES (incl. London, Berlin, Paris)",
      summerNulls.length === 0, summerNulls);
  }

  /* 3. P1 NutriIntel.adaptiveTdee deduplicates same-day weigh-ins */
  {
    const foodLog = Array.from({ length: 14 }, (_, i) => ({
      type: "food",
      day: new Date(Date.UTC(2026, 4, 1 + i)).toISOString().slice(0, 10),
      v: 2000
    }));
    const sameDayWeights = [
      { type: "weight", day: "2026-05-14", time: "08:00", id: 1, v: 80 },
      { type: "weight", day: "2026-05-14", time: "12:00", id: 2, v: 81 },
      { type: "weight", day: "2026-05-14", time: "18:00", id: 3, v: 82 }
    ];
    const td = NutriIntel.adaptiveTdee({ foodLog, weightLog: sameDayWeights, day: "2026-05-14", sex: "m", goalMode: "lose" });
    ok("P1 NutriIntel.adaptiveTdee deduplicates multiple same-day weigh-ins and requires >= 7 day span",
      td.realTdee === null && td.confidence === "low" && td.weighIns === 1 && td.suggestedGoal === null, td);
  }

  /* 4. P1 LabelLib negative values and servingG=0 boundary */
  {
    const neg = LabelLib.parse(["Enerji -50 kcal", "Protein −10 g", "Karbonhidrat 20 g", "Yağ 5 g"]);
    ok("P1 LabelLib.parse ignores negative nutrient values",
      neg.food.k === undefined && neg.food.p === undefined && neg.food.c === 20 && neg.food.f === 5, neg.food);

    const zeroSrv = LabelLib.parse(["Serving size 0 g", "Calories 150", "Fat 5g", "Protein 10g"]);
    ok("P1 LabelLib.parse handles serving size 0 g without division by zero",
      zeroSrv.basis === "serving" && zeroSrv.servingG === 0 && zeroSrv.food.k === 150, zeroSrv);
  }

  /* 5. P1 RecipeUrlLib entity-decode XSS sanitization */
  {
    const rec = RecipeUrlLib.parseHtml(`<script type="application/ld+json">{"@type":"Recipe","name":"&lt;img src=x onerror=alert(1)&gt;Soup","recipeYield":"2","recipeIngredient":["<b>200g</b> flour &lt;script&gt;alert(1)&lt;/script&gt;","1 cup &lt;img src=x onerror=1&gt;","javascript:alert(1) milk","&amp;lt;svg onload=alert(1)&amp;gt;salt","&#999999;pepper"]}</script>`);
    const flat = JSON.stringify(rec);
    ok("P1 RecipeUrlLib strips encoded XSS payloads, script bodies, handlers, schemes, and bad codepoints",
      rec && !/<|>|script|onerror|onload|javascript:/i.test(flat) && /200g flour/.test(rec.ingredients[0]) && !/䈿/.test(flat), rec);
  }

  /* 6-8. Browser UI checks: ocrui collision, ramadanui dayKey/calKey/UTC+3, hideNums in recipeui/quickui/nutriui */
  const w = await boot();
  const ev = s => w.eval(s);
  const q = s => w.document.querySelector(s);

  // 6. ocrui collision: barcoded "Süt" + unbarcoded label "Süt" opens the NEW unbarcoded label, never the old barcoded product
  ev(`
    S=structuredClone(DEF);S.settings.obDone=true;S.settings.noticeOk=true;
    S.myFoods=[{n:"Süt",k:60,p:3.2,c:4.8,f:3.2,u:[["100 g",100]],b:"8690001234567"}];
    tab='today';render();
    labelReview({food:{k:250,p:10,c:20,f:15},basis:"serving",servingG:0,servingUnit:"g"});
  `);
  ok("P1 ocrui labelReview warns when basis is serving and servingG is 0",
    /okunamadı/i.test(q("#ewarn").textContent) && /okunamadı/i.test(q("#sheet").textContent));
  ev(`document.getElementById("en").value="Süt";pendingBarcode="";labelSave();`);
  ok("P1 ocrui labelSave opens the newly saved unbarcoded label on name clash and keeps the barcoded product intact",
    ev("S.myFoods.length") === 2 &&
    ev("S.myFoods.some(x=>x.b==='8690001234567'&&x.k===60)") &&
    ev("S.myFoods.some(x=>!x.b&&x.k===250)") &&
    /Süt \(2\)/.test(q("#sheet h3").textContent),
    ev("JSON.stringify({hdr:document.querySelector('#sheet h3').textContent,my:S.myFoods})"));

  // 7. ramadanui dayStart=4 at 02:30 TR time uses single UTC+3 day key for skip & ramNow
  {
    const realNow = w.Date.now;
    const ms0230TR = Date.UTC(2026, 9, 6, 23, 30); // 2026-10-07 02:30 UTC+3
    w.Date.now = () => ms0230TR;
    ev(`
      S=structuredClone(DEF);S.settings.obDone=true;S.settings.noticeOk=true;
      S.settings.dayStart=4;S.settings.ramOn=true;S.settings.ramLat=39.93;S.settings.ramLon=32.86;S.settings.ramName="Ankara";
      S.settings.ramFrom=ramToday();S.settings.fastInfoOk=true;S.settings.riskClearedAt="2026-10-07";S.settings.ramSkip="";
      tab='today';render();
    `);
    const skipBtn = q('[data-ram="skip"]');
    if (skipBtn) skipBtn.click();
    await flush();
    const skippedDay = ev("S.settings.ramSkip");
    const trToday = ev("RamadanLib.tr(Date.now()).day");
    const rn = ev("ramNow()");
    const todo = ev("ramadanTodo().join(' ')");
    w.Date.now = realNow;
    ok("P1 ramadanui skip uses consistent UTC+3 day key even when dayStart=4 at 02:30 TR",
      skippedDay === trToday && rn === null && /Bugün oruç tutmuyorsun/.test(todo),
      { skippedDay, trToday, rn });
  }

  // 8. hideNums in recipeui, quickui, nutriui
  ev(`
    S=structuredClone(DEF);S.settings.obDone=true;S.settings.noticeOk=true;S.settings.hideNums=true;
    S.recipes=[{id:1,n:"Test Çorba",s:2,items:[{n:"Mercimek",g:100,k:120,p:9,c:20,f:1}]}];
    tab='today';render();
  `);
  const rList = ev("recipeListHtml()");
  ok("P1 recipeui hides kcal in ready and user recipe lists when hideNums is true",
    !/kcal/i.test(rList), rList);
  ev(`sheetRecipe(S.recipes[0]);`);
  ok("P1 recipeui hides kcal and macro numbers in recipe summary when hideNums is true",
    !/kcal/i.test(q("#rsum").textContent) && !/kcal/i.test(q("#rrows").textContent),
    q("#rsum").textContent);

  ev(`qkSt={text:"100 g tavuk",list:allFoods(),rows:QuickLib.parse("100 g tavuk",allFoods()),ack:new Set()};qkPreview();`);
  ok("P1 quickui hides kcal in preview and total when hideNums is true",
    !/kcal/i.test(q("#sheet").textContent), q("#sheet").textContent);

  ev(`NutriUI.openHub("pantry");`);
  const niTxt = q("#nibody").textContent;
  ok("P1 nutriui hides kcal, protein grams, match percent, and satiety score when hideNums is true",
    !/kcal|\bg P\b|%\d|\d+\/100/i.test(niTxt), niTxt);

  await flush();
  finish();
})().catch(e => { console.error(e); process.exit(1); });
