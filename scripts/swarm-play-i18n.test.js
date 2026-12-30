"use strict";
/* Play Policy, ASO 7-language store listing, release checklist, and 7-language i18n integrity & plural/placeholder regression suite. */
const fs = require("fs");
const path = require("path");
const { ok, finish } = require("./ok");
const { boot, listJs, read, flush } = require("./html");

const ROOT = path.join(__dirname, "..");
const readRoot = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");
const norm = s => String(s).replace(/\s+/g, " ").trim();
const ph = s => [...String(s).matchAll(/\{(\d+)\}/g)].map(m => m[1]).sort().join(",");
const tags = s => [...String(s).matchAll(/<\/?[a-zA-Z0-9]+(?:\s+[^>]*)?>/g)].map(m => m[0]).sort().join("");

(async () => {
  /* 1. Static 7-language catalog parity, strict zero-stale-key check (excluding BOTH i18n-en.js and i18n-global.js), placeholders, HTML tags & plurals */
  const w = await boot(win => {
    win.Capacitor = {
      isNativePlatform: () => true,
      getPlatform: () => "android",
      Plugins: {
        KeyVault: { encrypt: async () => ({ data: "enc" }), decrypt: async () => ({ text: "mavi-bulut-1905" }) },
        BackupFolder: { status: async () => ({ name: "Backups" }), pick: async () => ({ name: "Backups" }), clear: async () => ({}) },
        Ocr: { recognize: async () => ({ lines: [] }) }
      }
    };
  });
  const ev = code => w.eval(code);

  const langs = ["en", "es", "de", "fr", "pt", "ar"];
  const cats = Object.fromEntries(langs.map(l => [l, ev(`T.catalog(${JSON.stringify(l)})`)]));
  const enKeys = Object.keys(cats.en);

  ok("all 6 target catalogs (en/es/de/fr/pt/ar) have identical key sets (>2700 keys)",
    enKeys.length > 2700 &&
    langs.every(l => {
      const ks = Object.keys(cats[l]);
      return ks.length === enKeys.length && enKeys.every(k => Object.prototype.hasOwnProperty.call(cats[l], k));
    }),
    langs.map(l => [l, Object.keys(cats[l]).length]));

  const strictSrc = [...listJs().filter(f => f !== "kernel/i18n-en.js" && f !== "kernel/i18n-global.js"), "index.html"]
    .map(f => read(f).replace(/\\"/g, '"').replace(/\s+/g, " "))
    .join(" ");
  const strictDead = enKeys.filter(k => {
    if (k.includes("<b class")) return false;
    const re = new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g, m => "\\" + m).replace(/\\\{\d+\\\}/g, "[\\s\\S]*?"));
    return !re.test(strictSrc);
  });
  ok("zero stale keys exist even when both i18n-en.js and i18n-global.js are excluded",
    strictDead.length === 0, strictDead);

  const badEntries = [];
  for (const k of enKeys) {
    const kp = ph(k), kt = tags(k), enPipe = cats.en[k].includes("|");
    for (const l of langs) {
      const v = cats[l][k];
      if (typeof v !== "string" || !v.trim()) { badEntries.push({ l, k, err: "empty" }); continue; }
      const parts = v.split("|");
      if (parts.length > 2) badEntries.push({ l, k, err: "gt2_pipes" });
      if ((parts.length === 2) !== enPipe) badEntries.push({ l, k, err: "pipe_parity" });
      if (parts.length === 2 && !/\{\d+\}/.test(k)) badEntries.push({ l, k, err: "pipe_no_placeholder" });
      for (const f of parts) {
        if (!f.trim()) badEntries.push({ l, k, err: "empty_form" });
        if (ph(f) !== kp) badEntries.push({ l, k, err: "placeholder_mismatch", kp, fp: ph(f) });
        if (tags(f) !== kt) badEntries.push({ l, k, err: "tag_mismatch", kt, ft: tags(f) });
      }
    }
  }
  ok("every translation across 6 target languages preserves placeholders, HTML tags, and 2-form plural parity",
    badEntries.length === 0, badEntries.slice(0, 10));

  /* 2. Plural (one|many) and newly completed UI/import/emergency/backup/nutrition keys across all 6 target languages */
  ev("T.use('en')");
  ok("plural fix: '{0} kayıt eklendi' uses singular for 1 and plural for 0/5 in English",
    ev("T`${1} kayıt eklendi`") === "1 record added" &&
    ev("T`${0} kayıt eklendi`") === "0 records added" &&
    ev("T`${5} kayıt eklendi`") === "5 records added");

  ev("T.use('ar')");
  ok("plural fix: Arabic distinguishes singular (1) vs plural (3) for supersets, drop sets, doses, and readings",
    ev("T`${1} süperset`") !== ev("T`${3} süperset`") &&
    ev("T`${1} drop set`") !== ev("T`${3} drop set`") &&
    ev("T`${1} doz`") !== ev("T`${3} doz`") &&
    ev("T`, ${1} ölçüm`") !== ev("T`, ${3} ölçüm`"));

  const runtimeLeaks = [];
  for (const lang of langs) {
    ev(`
      S = structuredClone(DEF);
      S.settings.obDone = true;
      S.settings.noticeOk = true;
      S.settings.bpOn = true;
      S.settings.medOn = true;
      T.use(${JSON.stringify(lang)});
    `);

    // 2a. Drive backup sheet (without & with remembered Keystore password)
    ev(`lsDel("nw_bkpw_enc");`);
    await ev(`sheetDrive()`);
    await flush();
    ev(`closeSheet(); lsSet("nw_bkpw_enc", "enc");`);
    await ev(`sheetDrive()`);
    await flush();
    ev(`closeSheet(); lsDel("nw_bkpw_enc");`);

    // 2b. Ready recipe label & NutriUI when hideNums=true
    ev(`S.settings.hideNums = true; sheetFood(); closeSheet();`);
    ev(`NutriUI.openHub("pantry"); closeSheet(); NutriUI.openHub("tdee"); closeSheet(); S.settings.hideNums = false;`);

    // 2c. OCR label review with unreadable serving weight
    ev(`labelReview({ basis: "serving", servingG: 0, food: { k: 200, p: 10, c: 20, f: 5 } }); closeSheet();`);

    // 2d. Blood pressure 2-reading session (", {0} ölçüm") and low-BP emergency alert (no double comma)
    ev(`
      S.vitals = [
        { id: 1, day: dayKey(), time: "09:00", k: "t", sys: 122, dia: 78, pulse: 70, session: "morning", sid: "s1", i: 1 },
        { id: 2, day: dayKey(), time: "09:02", k: "t", sys: 118, dia: 76, pulse: 69, session: "morning", sid: "s1", i: 2 }
      ];
      tab = "bp"; render();
      vAlert([{ id: 99, day: dayKey(), time: "09:05", k: "t", sys: 65, dia: 42, session: "morning", sid: "s2", i: 1 }], [{ id: 99 }]);
    `);
    const alertText = ev(`document.querySelector("#sheet").textContent`);
    if (alertText.includes(",,")) runtimeLeaks.push({ lang, kind: "double_comma", alertText });
    ev(`closeSheet(); S.vitals = [];`);

    // 2e. Workout CSV import exceeding ImportLib.MAX_NEW (100) -> "{0}..{1}{2}." placeholder key & ImportLib user errors
    ev(`
      const rows = ["date,workoutname,exercisename,setorder,weightkg,reps"];
      for (let i = 0; i < 106; i++) rows.push("2026-12-10,A,UniqueCustomEx_" + i + ",1,50,8");
      impText(rows.join("\\n"), "gym.csv");
      closeSheet(); impSt = null;
      impText("bad\\0binary", "bad.csv");
      impText('"unclosed', "bad2.csv");
    `);

    // 2f. Sealed file fallback & medication alarm view strings
    ev(`T("Dosya"); T("Zamanı gelen dozlar:"); T("İlaç saatin geldi."); T\`\${2} doz\`;`);

    const miss = ev("T.missing()");
    if (miss.length) runtimeLeaks.push({ lang, missing: miss });
  }
  ok("newly audited backup, OCR, recipe, NutriUI, low-BP emergency, alarm, and CSV import flows produce 0 missing keys in all 6 languages",
    runtimeLeaks.length === 0, runtimeLeaks);

  /* 3. docs/store-listing.md: Google Play 2026 Metadata, Health Policy & 7-language ASO parity */
  const storeMd = readRoot("docs/store-listing.md");
  const sections = storeMd.split(/^## /m).slice(1).map(s => {
    const nl = s.indexOf("\n");
    return { name: s.slice(0, nl).trim(), body: s.slice(nl + 1) };
  });
  ok("store-listing.md contains all 7 localized store sections",
    sections.length === 7, sections.map(s => s.name));

  const bannedMeta = /\b(free|no ads|ad-free|ücretsiz|reklamsız|best|#1|en iyi|gratis|sin anuncios|mejor|kostenlos|werbefrei|beste|gratuit|sans pub|meilleur|grátis|sem anúncios|melhor)\b|مجاني|بدون إعلانات|الأفضل/i;
  const emojiRe = /[\p{Extended_Pictographic}]/u;
  const allCapsWordRe = /\b[A-ZÇĞİÖŞÜÄÖÜÉÈÊÀÂÇÃÕÍÓÚ]{4,}\b/;
  const metaViolations = [];

  for (const sec of sections) {
    const tm = sec.body.match(/^\*\*(?:Uygulama adı|App name|Nombre|App-Name|Nom de l'application|Nome|اسم التطبيق) \((\d+)\/30\)\s*:?\*\*\s*:?\s*(.+)$/m);
    const lines = sec.body.split(/\r?\n/);
    let sm = null, shortTxt = "";
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(/\((\d+)\/80\)/);
      if (m) { sm = m; shortTxt = (lines[i + 1] || "").trim(); break; }
    }
    if (!tm || !sm) { metaViolations.push({ sec: sec.name, err: "missing_title_or_short" }); continue; }
    const tTxt = tm[2].trim(), tLen = [...tTxt].length, sLen = [...shortTxt].length;
    if (tLen > 30 || tLen !== +tm[1]) metaViolations.push({ sec: sec.name, err: "title_len", label: +tm[1], tLen, tTxt });
    if (sLen > 80 || sLen !== +sm[1]) metaViolations.push({ sec: sec.name, err: "short_len", label: +sm[1], sLen, shortTxt });
    for (const [field, txt] of [["title", tTxt], ["short", shortTxt]]) {
      if (bannedMeta.test(txt)) metaViolations.push({ sec: sec.name, field, err: "banned_word", txt });
      if (emojiRe.test(txt)) metaViolations.push({ sec: sec.name, field, err: "emoji", txt });
      if (allCapsWordRe.test(txt)) metaViolations.push({ sec: sec.name, field, err: "all_caps", txt });
    }
  }
  ok("store-listing.md titles (<=30) and short descriptions (<=80) obey Play 2026 metadata policy (no Free/No Ads/Best/#1/emoji/ALL CAPS)",
    metaViolations.length === 0, metaViolations);

  const bannedMedical = /(iyileştirir|teşhis|garanti|kilo verdirir|yağ yakar|klinik olarak kanıtlanmış|\bcures?\b|\bheals?\b|\bguarantees?\b|\bguaranteed\b|clinically proven|\bcura\b|\bgarantiza\b|\bheilt\b|\bgarantiert\b|\bguérit\b|\bgarantit\b|\bgarante\b|يشفي|مضمون|يضمن)/i;
  ok("store-listing.md contains zero banned medical or weight-loss guarantee claims anywhere",
    !bannedMedical.test(storeMd), (storeMd.match(bannedMedical) || [])[0]);

  const parityGaps = [];
  for (const sec of sections) {
    for (const tok of ["949", "879", "23", "19", "7", "PPG", "RAM", "Health Connect", "Strong", "Hevy", "FHIR", "Google Play"]) {
      if (!sec.body.includes(tok)) parityGaps.push({ sec: sec.name, missing: tok });
    }
  }
  ok("store-listing.md maintains 100% numeric and feature parity across all 7 languages (949, 879, 23, 19, 7, PPG, RAM, Health Connect, Strong/Hevy, FHIR, Play)",
    parityGaps.length === 0, parityGaps);

  /* 4. docs/play-release-checklist.md: single-glance Turkish developer release checklist completeness */
  const checklist = readRoot("docs/play-release-checklist.md");
  const requiredChecklistTokens = [
    "Play App Signing",
    "89:A6:ED:7D:72:F2:75:25:FC:74:A3:52:3F:99:86:8E:89:0B:5A:3F:0C:70:DE:2A:84:5E:A5:42:62:F1:43:EE",
    "PLAY_LICENSE_KEY",
    "RELEASE_KEYSTORE_B64",
    "RELEASE_KEYSTORE_PASSWORD",
    "RELEASE_KEY_ALIAS",
    "RELEASE_KEY_PASSWORD",
    "privacy-policy.md",
    "13 yer tutucu",
    "HTTPS",
    "PDF",
    "12",
    "14 gün",
    "Health Connect",
    "READ_STEPS",
    "READ_SLEEP",
    "READ_HEART_RATE",
    "FOREGROUND_SERVICE_LOCATION",
    "MotionGpsService",
    "USE_FULL_SCREEN_INTENT",
    "B planı",
    "Data Safety",
    "API 31",
    "Xiaomi"
  ];
  const missingChecklist = requiredChecklistTokens.filter(tok => !checklist.includes(tok));
  ok("docs/play-release-checklist.md covers all mandatory Play Console, CI secret, legal, permission video/fallback, Data Safety, and device QA items",
    checklist.length > 5000 && missingChecklist.length === 0, missingChecklist);

  finish();
})();
