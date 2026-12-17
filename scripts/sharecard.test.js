"use strict";
/* Global readiness tests: multi-language engine (RTL, fallback to English, locale detection), global food search aliases, and zero-PII progress share card. */
const { ok, finish } = require("./ok");
const { boot } = require("./html");

(async () => {
  const w = await boot();
  const ev = s => w.eval(s);

  /* Global i18n: locale detection, 7 languages, RTL for Arabic, English fallback for untranslated keys. */
  ok("T.detectLocale maps global browser locales to supported languages and defaults unknown locales to English",
    ev("T.detectLocale('tr-TR')") === "tr" &&
    ev("T.detectLocale('en-GB')") === "en" &&
    ev("T.detectLocale('es-MX')") === "es" &&
    ev("T.detectLocale('de-AT')") === "de" &&
    ev("T.detectLocale('fr-CA')") === "fr" &&
    ev("T.detectLocale('pt-BR')") === "pt" &&
    ev("T.detectLocale('ar-EG')") === "ar" &&
    ev("T.detectLocale('ja-JP')") === "en");

  ev("T.use('ar')");
  ok("Arabic sets dir=rtl, lang=ar, translates core nav and falls back to English (not Turkish) for deep keys",
    ev("document.documentElement.dir") === "rtl" &&
    ev("document.documentElement.lang") === "ar" &&
    ev("T('Bugün')") === "اليوم" &&
    ev("(() => { const k = Object.keys(T.catalog('en')).find(x => !T.catalog('ar')[x] && !x.includes('{') && !T.catalog('en')[x].includes('|')); return !!k && T(k) === T.catalog('en')[k]; })()"));

  ev("T.use('es')");
  ok("Spanish sets dir=ltr, translates core labels and formats dates cleanly",
    ev("document.documentElement.dir") === "ltr" &&
    ev("T('Bugün')") === "Hoy" &&
    ev("T.fdate('2026-10-02')") === "2 Oct");

  /* Global offline food search */
  ev("T.use('en')");
  ok("global English food queries find core foods offline and display English names",
    ev("foodSearch('banana').length > 0") &&
    ev("foodSearch('olive oil').length > 0") &&
    ev("foodSearch('grilled salmon').length > 0") &&
    ev("FOOD_GLOBAL.name(FOODS[foodSearch('banana')[0]])") === "Banana");

  /* Zero-PII progress share card */
  const s = ev(`ShareCard.summary([
    {day:'2026-10-06',type:'water',v:2500},
    {day:'2026-10-05',type:'water',v:1500},
    {day:'2026-10-05',type:'water',v:1000},
    {day:'2026-10-06',type:'weight',v:82.5}
  ],[
    {id:1,day:'2026-10-06',t0:1,t1:2,name:'Push'}
  ],{waterMl:2500},'2026-10-06')`);
  ok("ShareCard.summary computes streak, workouts, water goal days and active days with zero PII",
    s.streak === 2 && s.workouts === 1 && s.waterDays === 2 && s.activeDays === 2 && !("weight" in s));
  const ws = ev(`ShareCard.workoutSummary({name:'Push Day',t0:1000,t1:1000+45*60000,ex:[{id:'bp',sets:[{kg:60,reps:10,w:true,done:true},{kg:80,reps:8,done:true},{kg:80,reps:8,done:true}]}]})`);
  ok("ShareCard v2 computes zero-PII workout summary (excluding warmups) and supports 9:16 story canvas",
    ws.sets === 2 && ws.volumeKg === 1280 && ws.min === 45 && ws.exercises === 1 &&
    ev(`ShareCard.renderCanvas({streak:7,workouts:3,waterDays:6,activeDays:7},{title:'t',streak:'s',days:'d',workouts:'w',thisWeek:'tw',water:'wa',goalDays:'g',active:'a',loggedDays:'l',footer:'f'},'story').height`) === 1920, ws);

  ev("S.settings.obDone=true;T.use('en');tab='trend';render()");
  ok("Trend shows the Share progress card row with no untranslated English text",
    ev("document.querySelector('[data-sc=\"share\"]').textContent").includes("Share progress card") &&
    ev("T.missing()").length === 0, ev("T.missing()"));

  /* Global safety brake (English medical keywords + English negations) */
  ok("safety brake triggers hard block on English pregnancy, nursing and eating disorder notes, and respects English negations",
    ev("Algo.riskFlags({age:30,cm:170,kg:75,healthNote:'I am pregnant'}).pregnant") === true &&
    ev("Algo.riskFlags({age:30,cm:170,kg:75,healthNote:'not pregnant'}).pregnant") === false &&
    ev("Algo.riskFlags({age:30,cm:170,kg:75,healthNote:'breastfeeding'}).nursing") === true &&
    ev("Algo.riskFlags({age:30,cm:170,kg:75,healthNote:'history of eating disorder'}).ed") === true &&
    ev("Algo.riskFlags({age:30,cm:170,kg:75,healthNote:'chronic kidney disease'}).kidney") === true &&
    ev("Algo.riskFlags({age:30,cm:170,kg:75,healthNote:'no kidney disease'}).kidney") === false);

  /* Global nutrition label OCR (US FDA & German/EU) */
  const fda = ev(`LabelLib.parse(["Calories 240","Total Fat 8g","Saturated Fat 2g","Total Carbohydrate 30g","Dietary Fiber 4g","Total Sugars 6g","Protein 12g","Sodium 320mg"]).food`);
  ok("LabelLib parses US FDA Nutrition Facts labels accurately",
    fda.k === 240 && fda.f === 8 && fda.c === 30 && fda.fb === 4 && fda.sg === 6 && fda.p === 12 && fda.na === 320, fda);
  const de = ev(`LabelLib.parse(["Brennwert 310 kcal","Fett 10 g","Kohlenhydrate 40 g","davon Zucker 5 g","Eiweiss 15 g","Salz 1,0 g"]).food`);
  ok("LabelLib parses German/EU nutrition labels accurately",
    de.k === 310 && de.f === 10 && de.c === 40 && de.sg === 5 && de.p === 15 && de.na === 400, de);

  /* Global English exercise search & names */
  ev("T.use('en')");
  ok("EX_GLOBAL finds and displays Turkish-named exercises in English",
    ev("EX_GLOBAL.name(EXDB.find(e=>e.id==='pushup'))") === "Push-up" &&
    ev("EX_GLOBAL.name(EXDB.find(e=>e.id==='pullup'))") === "Pull-up" &&
    ev("EX_GLOBAL.matches(EXDB.find(e=>e.id==='climber'),'mountain climber')") === true &&
    ev("EX_GLOBAL.matches(EXDB.find(e=>e.id==='hammer'),'hammer curl')") === true);

  /* Localized Guided Workout TTS prompts */
  ok("GuideLib speaks English prompts when language is non-Turkish",
    ev("GuideLib.say('go')") === "3, 2, 1, go" &&
    ev("GuideLib.say('rest')") === "Rest" &&
    ev("GuideLib.say('end')") === "Done. Great job" &&
    ev("GuideLib.say('pause')") === "Paused");

  finish();
})();
