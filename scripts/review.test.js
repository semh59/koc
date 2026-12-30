"use strict";
const fs = require("fs"), path = require("path");
const { ok, finish } = require("./ok");
const ReviewLib = require("../www/modules/insights/reviewlib.js");

const NOW = Date.UTC(2026, 11, 17, 12, 0);
ok("does not prompt before 7 active days", !ReviewLib.shouldPrompt({ activeDays: 6, streak: 6, workouts: 5 }, NOW));
ok("does not prompt without a positive milestone", !ReviewLib.shouldPrompt({ activeDays: 10, streak: 2, workouts: 1 }, NOW));
ok("prompts after 7 active days with a 7-day streak", ReviewLib.shouldPrompt({ activeDays: 7, streak: 7, workouts: 0 }, NOW));
ok("prompts after 7 active days with 3+ workouts", ReviewLib.shouldPrompt({ activeDays: 10, streak: 1, workouts: 3 }, NOW));
ok("blocks prompt after a vitals crisis", !ReviewLib.shouldPrompt({ activeDays: 15, streak: 15, workouts: 8, hadCrisis: true }, NOW));
ok("respects 90-day cooldown", !ReviewLib.shouldPrompt({ activeDays: 20, streak: 10, workouts: 10, lastPromptMs: NOW - 89 * 864e5 }, NOW) &&
  ReviewLib.shouldPrompt({ activeDays: 120, streak: 10, workouts: 10, lastPromptMs: NOW - 91 * 864e5 }, NOW));
const gymSrc = fs.readFileSync(path.join(__dirname, "..", "www", "modules", "gym", "gym.js"), "utf8");
ok("gym workout completion invokes reviewMilestone()", /gSheetSummary\(w\.id\);[\s\S]{0,80}reviewMilestone\(\)/.test(gymSrc));
finish();
