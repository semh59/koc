"use strict";
/* Regression suite covering all 10 P0 + critical P1 findings from docs/audits/remaining-modules-2026/01..04. */
const { ok, finish } = require("./ok");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const read = p => fs.readFileSync(path.join(root, p), "utf8");

const MedLib = require("../www/modules/meds/medlib.js");
const HealthReport = require("../www/modules/data/healthreport.js");
const LabLib = require("../www/modules/labs/lablib.js");
const CycleLib = require("../www/modules/cycle/cyclelib.js");
const HabitLib = require("../www/modules/habits/habitlib.js");
const ShareCard = require("../www/modules/insights/sharecard.js");
const ArchiveLib = require("../www/modules/data/archivelib.js");

/* --- 1. Meds, Alarms & Ramadan --- */
{
  // P0-2: Early alarm fire (3s before 08:00 and 3s before 00:00) must resolve to the upcoming dose's day, not yesterday
  const tEarlyMorning = new Date(2026, 11, 19, 7, 59, 57).getTime();
  const tEarlyMidnight = new Date(2026, 11, 18, 23, 59, 57).getTime();
  ok("MedLib.dayForTap handles 5s early alarm fire without losing dose to yesterday",
    MedLib.dayForTap("08:00", tEarlyMorning) === "2026-12-19" &&
    MedLib.dayForTap("00:00", tEarlyMidnight) === "2026-12-19",
    { m: MedLib.dayForTap("08:00", tEarlyMorning), mid: MedLib.dayForTap("00:00", tEarlyMidnight) });

  // P0-1: medui.js escapes m.n in medRows aria-label and medAtSheet innerHTML
  const medui = read("www/modules/meds/medui.js");
  ok("medui.js escapes medication name in medRows aria-label and medAtSheet",
    medui.includes('aria-label="${esc(r?.at?T`${m.n}') &&
    medui.includes('${esc(T`${m.n}, ${slot} dozu, ${fd(day)}`)}'));

  // P1-4 (updated in Wave 1B): ramadanui.js uses a single UTC+3 day key ramToday() for ramSkip and all Ramadan state
  const ramui = read("www/modules/habits/ramadanui.js");
  ok("ramadanui.js writes ramSkip using ramToday() (UTC+3)", ramui.includes('st.ramSkip=a==="skip"?ramToday():""'));
}

/* --- 2. HealthReport, Labs, Vitals & Cycle --- */
{
  // P0-3, P0-4, P0-5: HealthReport reads real Vitals {k:"t",sys,dia}/{k:"s",g} & Meds {st:"t"} and respects hideNums
  const sum = HealthReport.summarize({
    day: "2026-12-19",
    log: [
      { type: "weight", day: "2026-12-01", v: 82 },
      { type: "weight", day: "2026-12-19", v: 80.5 },
      { type: "food", day: "2026-12-18", v: 1900, p: 110 }
    ],
    bp: [{ k: "t", day: "2026-12-18", sys: 122, dia: 78 }],
    glucose: [{ k: "s", day: "2026-12-18", g: 98 }],
    medLog: [{ day: "2026-12-18", st: "t" }, { day: "2026-12-19", st: "s" }],
    hideNums: true
  });
  ok("HealthReport summarizes real Vitals (sys/dia/g), Meds (st:'t'), and carries hideNums",
    sum.bp && sum.bp.sys === 122 && sum.bp.dia === 78 &&
    sum.glucose && sum.glucose.avg === 98 && sum.glucose.tir === 100 &&
    sum.medAdherence && sum.medAdherence.taken === 1 && sum.medAdherence.pct === 50 &&
    sum.hideNums === true, sum);

  const hrSrc = read("www/modules/data/healthreport.js");
  ok("healthreport.js uses Vitals.all(), Meds.log(), shareFile() and real Algo.PAGE.c tokens",
    hrSrc.includes("Vitals.all()") && hrSrc.includes("Meds.log()") &&
    hrSrc.includes("shareFile(") && !hrSrc.includes("Vitals.bp(") && !hrSrc.includes("pal.line"));

  // P1: LabLib Unicode <=/>= and English date labels
  const parsed = LabLib.parseLines(["Collection Date: 15.12.2026", "Glukoz  92  mg/dL  ≤ 100"], "2026-12-19");
  ok("LabLib parses English Collection Date and Unicode <= reference range",
    parsed.date === "2026-12-15" && parsed.rows.length === 1 && parsed.rows[0].hi === 100, parsed);

  // P1: LabUI preserves vs/ls/hs on redraw (+ Satir)
  const labui = read("www/modules/labs/labui.js");
  ok("labui.js preserves r.vs, r.ls, r.hs when re-rendering rows",
    labui.includes("r.vs!=null?r.vs:") && labui.includes("r.ls!=null?r.ls:") && labui.includes("r.hs!=null?r.hs:"));

  // P1: CycleLib.fertile returns null when significantly overdue (>= 7 days past predicted window)
  const p = { ok: true, mean: 28, sd: 1, n: 3, from: "2026-10-01", to: "2026-10-05", irregular: false };
  ok("CycleLib.fertile returns null when period is overdue by >= 7 days",
    CycleLib.fertile(p, "2026-12-10") === null, CycleLib.fertile(p, "2026-12-10"));
}

/* --- 3. Steps, ShareCard, WeeklyUI & Habits --- */
{
  // P0-6: stepsui.js keeps NEWEST 8 days (.slice(-8)), not oldest (.slice(0,8))
  const stepsui = read("www/modules/motion/stepsui.js");
  ok("stepsui.js keeps newest 8 days of stepHours with .slice(-8)",
    stepsui.includes("Object.keys(hh).sort().slice(-8)") && !stepsui.includes("Object.keys(hh).sort().slice(0,8)"));

  // P0-7: ShareCard counts mineral/water drinks and uses valid Algo.PAGE.c tokens
  const sc = ShareCard.summary([
    { type: "water", day: "2026-12-19", v: 1500, dr: "water" },
    { type: "water", day: "2026-12-19", v: 1000, dr: "mineral" }
  ], [], { waterMl: 2500 }, "2026-12-19");
  const scSrc = read("www/modules/insights/sharecard.js");
  ok("ShareCard counts dr:'water'/'mineral' and avoids undefined P.soft/P.line",
    sc.waterDays === 1 && !scSrc.includes("P.soft") && !scSrc.includes("P.line"), sc);

  // P1: HabitLib.cleanHabits avoids ID collisions
  const ch = HabitLib.cleanHabits([{ id: "h2", n: "A" }, { id: "h2", n: "B" }]);
  ok("HabitLib.cleanHabits resolves duplicate IDs without collision",
    ch.length === 2 && ch[0].id !== ch[1].id, ch);
}

/* --- 4. Billing, ArchiveLib, Wipe & Restore --- */
{
  // P0-8 & P0-9: BillingPlugin.java handles offline query failure & null SUBS offer
  const bp = read("assets/android/BillingPlugin.java");
  ok("BillingPlugin.java sets available=false on query failure and guards null SUBS offer",
    bp.includes('if (!ok1 || !ok2)') && bp.includes('out.put("reason", "no_offer")'));

  // P1: ArchiveLib strips foodVoiceConsent* from unencrypted archive
  const arch = JSON.parse(ArchiveLib.build({
    settings: { kcal: 2000, foodVoiceConsent: true, foodVoiceConsentAt: "2026-12-19", foodVoiceConsentVersion: 1 }
  }, "2026-12-19").json);
  ok("ArchiveLib strips foodVoiceConsent* settings",
    !("foodVoiceConsent" in arch.settings) && !("foodVoiceConsentAt" in arch.settings) && !("foodVoiceConsentVersion" in arch.settings),
    arch.settings);

  // P1: Wipe calls KV().resetKey() & T.use(); Restore calls T.use()
  const act = read("www/main/07-actions.js");
  const sh = read("www/main/04-sheets.js");
  ok("Wipe resets KeyVault + language and Restore updates language/RTL",
    act.includes("KV()?.resetKey?.()") && act.includes("T.use(S.settings.lang)") &&
    sh.includes("T.use(S.settings.lang)"));
}

finish();
