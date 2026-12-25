"use strict";
/* Wave 3 regression suite: catalog uniqueness & parity, Arabic RTL Today meds/steps BiDi, no Turkish leaks in medui/04-sheets, and isEmulator safety guards. */
const fs = require("fs");
const path = require("path");
const { ok, finish } = require("./ok");
const { boot } = require("./html");

const root = path.join(__dirname, "..");
const read = p => fs.readFileSync(path.join(root, p), "utf8");

function checkUniqueEn(src) {
  const keys = new Map(), dups = [];
  const re = /"((?:\\.|[^"\\])*)"\s*:\s*"((?:\\.|[^"\\])*)"/g;
  let m;
  while ((m = re.exec(src))) {
    const k = JSON.parse('"' + m[1] + '"').replace(/\s+/g, " ").trim();
    if (keys.has(k)) dups.push(k);
    keys.set(k, JSON.parse('"' + m[2] + '"'));
  }
  const empty = [...keys.entries()].filter(([, v]) => !v.trim()).map(([k]) => k);
  return { count: keys.size, dups, empty, keys };
}

function checkUniqueGlobal(src) {
  const keys = new Map(), dups = [], bad = [];
  const re = /^"((?:\\.|[^"\\])*)"\s*:\s*(\[.*\]),?\s*$/gm;
  let m;
  while ((m = re.exec(src))) {
    const k = JSON.parse('"' + m[1] + '"').replace(/\s+/g, " ").trim();
    if (keys.has(k)) dups.push(k);
    const arr = JSON.parse(m[2]);
    if (arr.length !== 5 || arr.some(v => typeof v !== "string" || !v.trim())) bad.push(k);
    keys.set(k, arr);
  }
  return { count: keys.size, dups, bad, keys };
}

const ph = s => [...String(s).matchAll(/\{(\d+)\}/g)].map(m => m[1]).sort().join(",");

(async () => {
  const enAudit = checkUniqueEn(read("www/kernel/i18n-en.js"));
  const glAudit = checkUniqueGlobal(read("www/kernel/i18n-global.js"));
  ok("i18n-en.js has 0 duplicate keys and 0 empty values",
    enAudit.count > 2400 && enAudit.dups.length === 0 && enAudit.empty.length === 0,
    { dups: enAudit.dups, empty: enAudit.empty });
  ok("i18n-global.js has 0 duplicate keys and 0 empty/incomplete 5-language rows",
    glAudit.count > 2400 && glAudit.dups.length === 0 && glAudit.bad.length === 0,
    { dups: glAudit.dups, bad: glAudit.bad });

  const badPh = [];
  for (const [k, arr] of glAudit.keys.entries()) {
    const kp = ph(k);
    if (arr.some(v => v.split("|").some(f => ph(f) !== kp))) badPh.push(k);
  }
  ok("every i18n-global.js translation keeps matching {n} placeholders in all 5 languages",
    badPh.length === 0, badPh.slice(0, 10));

  const w = await boot(win => {
    win.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: {} };
  });
  const ev = s => w.eval(s);
  const q = s => w.document.querySelector(s);

  // 1. Arabic RTL Today with upcoming med, due med, and steps ring
  ev(`
    S = structuredClone(DEF);
    S.settings.obDone = true;
    S.settings.noticeOk = true;
    S.settings.lang = 'ar';
    S.settings.medOn = true;
    S.settings.stepsOn = true;
    S.settings.stepGoal = 8000;
    S.settings.kcal = 2200;
    S.settings.waterMl = 2500;
    S.settings.sportWeek = 150;
    S.settings.lastBackup = dayKey();
    stepToday = 6240;
    S.meds = [
      { id: 1, n: 'Vitamin D', t: ['23:59'], on: true, s: dayKey() },
      { id: 2, n: 'Magnezyum', t: ['00:00'], on: true, s: dayKey() }
    ];
    S.medLog = [];
    S.entries = [
      { id: 1, day: dayKey(), time: '08:00', type: 'food', v: 640, text: 'Menemen' },
      { id: 2, day: dayKey(), time: '10:00', type: 'water', v: 750, text: '' },
      { id: 3, day: dayKey(), time: '07:30', type: 'exercise', v: 15, text: 'Yürüyüş' }
    ];
    S.nextId = 4;
    T.use('ar');
    tab = 'today';
    render();
  `);

  const todoText = q(".todo")?.textContent || "";
  const todoHtml = q(".todo")?.innerHTML || "";
  ok("Arabic Today has zero missing translation keys", ev("T.missing()").length === 0, ev("T.missing()"));
  ok("Arabic Today medication card has no Turkish leaks (Sıradaki/İlaç: bugün/Aldım/Atla)",
    !/Sıradaki:|İlaç: bugün|alındı|atlandı|Aldım|Atla|Gecikti|Saati geldi/.test(todoText) &&
    todoText.includes("التالي:") && todoText.includes("الأدوية:"), todoText);
  ok("Arabic Today medInfo isolates slot and taken/total ratio in <bdi dir=\"ltr\">",
    todoHtml.includes('<bdi dir="ltr">23:59</bdi>') && todoHtml.includes('<bdi dir="ltr">0/2</bdi>'), todoHtml);

  const stepBtn = q('[data-tab="steps"]');
  const stepHtml = stepBtn?.innerHTML || "";
  const stepText = stepBtn?.textContent || "";
  const stepAria = stepBtn?.getAttribute("aria-label") || "";
  ok("Arabic stepCard isolates numbers in <bdi dir=\"ltr\"> and keeps space before Arabic unit",
    stepHtml.includes('<bdi dir="ltr">1.760</bdi> <small>خطوة متبقية</small>') &&
    stepHtml.includes('<bdi dir="ltr">6.240 / 8.000</bdi>') &&
    stepText.includes("1.760 خطوة متبقية"), { stepHtml, stepText });
  ok("Arabic stepCard aria-label uses Unicode LRI/PDI isolates and no raw HTML tags",
    stepAria.includes("\u20661.760\u2069") && stepAria.includes("\u20666.240 / 8.000\u2069") &&
    !/<bdi/i.test(stepAria), stepAria);

  // 2. Empty meds nudge + test alarm prompt in Arabic
  ev("S.meds = []; S.settings.medNudgeOff = false; medTestAt = 0; T.use('ar'); render()");
  const emptyTodo = q(".todo")?.textContent || "";
  ok("Arabic empty-med nudge translates all buttons and copy with zero missing keys",
    !/Henüz ilaç|Ekle|Şimdi değil/.test(emptyTodo) && ev("T.missing()").length === 0, emptyTodo);

  ev("medTestAt = Date.now() - 5000; T.use('ar'); render()");
  const testTodo = q(".todo")?.textContent || "";
  ok("Arabic test-alarm prompt translates question and Evet/Hayır with zero missing keys",
    !/Test alarmı|Evet|Hayır/.test(testTodo) && testTodo.includes("نعم") && testTodo.includes("لا") &&
    ev("T.missing()").length === 0, testTodo);

  // 3. 7-language sanity for Wave 3 keys on Today medInfo + 04-sheets openBackup + dayNav
  for (const lang of ["en", "es", "de", "fr", "pt", "ar"]) {
    ev(`S.meds=[{id:1,n:'D',t:['23:59'],on:true,s:dayKey()}];medTestAt=0;T.use('${lang}');render()`);
    const m = ev("T.missing()");
    ok(`Today (${lang}) renders medication summary with zero missing keys`, m.length === 0, m);
  }
  ev("T.use('ar')");
  await ev("openBackup('not-json','')");
  ok("04-sheets openBackup error toast translates to Arabic with zero missing keys",
    q("#tmsg").textContent !== "Yedek metni okunamadı" && ev("T.missing()").length === 0, q("#tmsg").textContent);
  const dn = ev("dayNav('d','اليوم',false)");
  ok("04-sheets dayNav aria-labels translate to Arabic",
    !/Önceki gün|Sonraki gün/.test(dn) && ev("T.missing()").length === 0, dn);

  // 4. isEmulator() safety guards: never auto-skip on redo or browser
  ev("S = structuredClone(DEF); delete globalThis.__NW_SMOKE; ob.redo = true; S.settings.obDone = false; render()");
  ok("render() does not auto-skip onboarding when ob.redo is true", ev("ob.redo === true && !S.settings.obDone"));
  ev("S = structuredClone(DEF); ob.redo = false; globalThis.__NW_SMOKE = true; S.settings.obDone = false; render()");
  ok("explicit __NW_SMOKE flag enables CI auto-skip", ev("S.settings.obDone === true && S.settings.obSkipped === true"));
  ev("delete globalThis.__NW_SMOKE");

  finish();
})();
