"use strict";
/* Wave 3 regression tests: In-App Review bridge wiring, ethical Plus value proposition, privacy-policy PosePlugin disclosure & intact legal placeholders, and doc count sync. */
const fs = require("fs");
const path = require("path");
const { ok, finish } = require("./ok");
const { boot, flush } = require("./html");
const ReviewLib = require("../www/modules/insights/reviewlib.js");
const BillingLib = require("../www/modules/billing/billinglib.js");

const root = path.join(__dirname, "..");
const read = rel => fs.readFileSync(path.join(root, rel), "utf8");

(async () => {
  /* 1. ReviewLib bridge & crisis detection */
  ok("ReviewLib: hasRecentCrisis catches BP and glucose crisis inside 14-day window and ignores older/normal readings",
    ReviewLib.hasRecentCrisis([{ day: "2026-12-20", k: "t", sys: 185, dia: 90 }], "2026-12-25") &&
    ReviewLib.hasRecentCrisis([{ day: "2026-12-20", k: "s", g: 45 }], "2026-12-25") &&
    !ReviewLib.hasRecentCrisis([{ day: "2026-12-01", k: "t", sys: 200, dia: 130 }], "2026-12-25") &&
    !ReviewLib.hasRecentCrisis([{ day: "2026-12-24", k: "t", sys: 120, dia: 80 }], "2026-12-25"));

  let called = 0, stored = 0;
  const nonNative = await ReviewLib.maybePrompt(
    { activeDays: 10, streak: 10, workouts: 5, hadCrisis: false },
    { isNative: false, plugin: { request: async () => { called++; return { ok: true }; } }, nowMs: 1e12 }
  );
  ok("ReviewLib: maybePrompt is a strict no-op outside native Android",
    nonNative.prompted === false && nonNative.reason === "non_native" && called === 0);

  const ineligible = await ReviewLib.maybePrompt(
    { activeDays: 10, streak: 10, workouts: 5, hadCrisis: true },
    { isNative: true, plugin: { request: async () => { called++; return { ok: true }; } }, nowMs: 1e12 }
  );
  ok("ReviewLib: maybePrompt blocks prompt after recent crisis",
    ineligible.prompted === false && ineligible.reason === "ineligible" && called === 0);

  const nowMs = Date.UTC(2026, 11, 25, 12, 0);
  const prompted = await ReviewLib.maybePrompt(
    { activeDays: 10, streak: 7, workouts: 3, hadCrisis: false },
    {
      isNative: true,
      plugin: { request: async () => { called++; return { ok: true }; } },
      nowMs,
      getLastPromptMs: () => stored,
      setLastPromptMs: ms => { stored = ms; }
    }
  );
  ok("ReviewLib: maybePrompt calls Review.request() once and persists cooldown timestamp",
    prompted.prompted === true && prompted.reason === "ok" && called === 1 && stored === nowMs);

  const cooled = await ReviewLib.maybePrompt(
    { activeDays: 30, streak: 14, workouts: 10, hadCrisis: false },
    {
      isNative: true,
      plugin: { request: async () => { called++; return { ok: true }; } },
      nowMs: nowMs + 10 * 864e5,
      getLastPromptMs: () => stored,
      setLastPromptMs: ms => { stored = ms; }
    }
  );
  ok("ReviewLib: maybePrompt respects 90-day cooldown",
    cooled.prompted === false && cooled.reason === "ineligible" && called === 1);

  const origWarn = console.warn;
  const warns = [];
  console.warn = (...a) => warns.push(a.join(" "));
  const errRes = await ReviewLib.maybePrompt(
    { activeDays: 30, streak: 14, workouts: 10, hadCrisis: false },
    { isNative: true, plugin: { request: async () => { throw new Error("boom"); } }, nowMs: nowMs + 95 * 864e5, getLastPromptMs: () => stored }
  );
  console.warn = origWarn;
  ok("ReviewLib: maybePrompt catches plugin errors safely with console.warn (no empty catch)",
    errRes.prompted === false && errRes.reason === "error" && warns.some(w => w.includes("reviewPrompt")));

  const actionsSrc = read("www/main/07-actions.js");
  const reviewSrc = read("www/modules/insights/reviewlib.js");
  ok("07-actions.js wires reviewMilestone() at positive water goal milestone and clears cooldown key on reset",
    actionsSrc.includes("reviewMilestone()") &&
    actionsSrc.includes('plugin("Review")') &&
    actionsSrc.includes("ReviewLib.STORAGE_KEY") &&
    !/catch\s*(\([^)]*\))?\s*\{\s*\}/.test(reviewSrc));

  /* 2. BillingLib & billingui ethical value proposition */
  ok("BillingLib exports FREE_CORE and PLUS_PERKS aligned with PLUS_ONLY",
    Array.isArray(BillingLib.FREE_CORE) && BillingLib.FREE_CORE.length >= 6 &&
    Array.isArray(BillingLib.PLUS_PERKS) && BillingLib.PLUS_PERKS.every(p => BillingLib.PLUS_ONLY.has(p.feat)));

  const billingSrc = read("www/modules/billing/billingui.js");
  ok("billingui: contains no empty catch blocks",
    !/catch\s*(\([^)]*\))?\s*\{\s*\}/.test(billingSrc));

  const w = await boot();
  const ev = s => w.eval(s);
  ev(`S.settings.obDone=true;T.use('en');billingDraw()`);
  await flush();
  const sheetText = ev(`document.querySelector('#sheet').textContent`);
  ok("billingui: renders transparent free core and supporter extras list in English with zero missing keys",
    sheetText.includes("Food and water entries") &&
    sheetText.includes("Sport and workouts") &&
    sheetText.includes("Habits") &&
    sheetText.includes("PDF reports") &&
    ev(`T.missing()`).length === 0, ev(`T.missing()`));

  /* 3. Docs: privacy-policy PosePlugin disclosure + intact placeholders + updated counts */
  const pp = read("docs/privacy-policy.md");
  ok("privacy-policy: preserves all 9 [DOLDURULACAK and 3 [TO BE FILLED placeholders",
    (pp.match(/\[DOLDURULACAK/g) || []).length === 9 &&
    (pp.match(/\[TO BE FILLED/g) || []).length === 3);
  ok("privacy-policy: discloses optional PosePlugin HTTPS model download and RAM-only frames in TR and EN",
    pp.includes("pose_landmarker_lite.task") &&
    pp.includes("storage.googleapis.com") &&
    pp.includes("PosePlugin") &&
    pp.includes("NetLog") &&
    pp.includes("device RAM"));

  for (const doc of ["docs/todo.md", "docs/findings.md", "docs/kalan-isler.md"]) {
    const txt = read(doc);
    ok(`${doc}: reflects current counts (949, 879, 23, 19, 31)`,
      txt.includes("949") && txt.includes("879") && txt.includes("23") && txt.includes("19") && txt.includes("31"));
  }

  finish();
})().catch(e => { console.error(e); process.exit(1); });
