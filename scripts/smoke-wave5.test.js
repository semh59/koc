"use strict";
/* Wave 5 regression suite: no User-Agent emulator auto-skip in production onboarding/medical-notice/18+ gate, and smoke-lib.sh checks. */
const fs = require("fs");
const path = require("path");
const { ok, finish } = require("./ok");
const { boot } = require("./html");

const root = path.join(__dirname, "..");
const read = p => fs.readFileSync(path.join(root, p), "utf8");

(async () => {
  // 1. Static safety checks on www/main/03-screens.js and www/modules/data/onboardui.js
  const screens = read("www/main/03-screens.js");
  const onboard = read("www/modules/data/onboardui.js");
  ok("03-screens.js has no isEmulator or UA-based emulator checks",
    !/isEmulator|sdk_gphone|google_sdk|Android SDK|userAgent|\bemulator\b/i.test(screens));
  ok("03-screens.js gates CI smoke auto-skip only on explicit globalThis.__NW_SMOKE===true",
    /globalThis\.__NW_SMOKE\s*===\s*true\s*&&\s*obNeeded\(\)/.test(screens));
  ok("onboardui.js has no isEmulator or UA-based bypass",
    !/isEmulator|sdk_gphone|google_sdk|Android SDK|userAgent|\bemulator\b/i.test(onboard));

  // 2. Static checks on scripts/smoke-lib.sh
  const smokeLib = read("scripts/smoke-lib.sh");
  ok("smoke-lib.sh has no stale emulator auto-skip comment",
    !/auto-skipped on emulator/i.test(smokeLib));
  ok("smoke-lib.sh matches both Turkish and English skip buttons and scrolls when needed",
    smokeLib.includes("Şimdilik geç|Skip for now") &&
    smokeLib.includes("input swipe") &&
    smokeLib.includes("input keyevent 93") &&
    smokeLib.includes("input tap") &&
    smokeLib.includes("welcome_re") &&
    smokeLib.includes("wm size"));
  ok("app.css gives onboarding bottom safe-area clearance",
    read("www/app.css").includes("body.ob main{padding-bottom:calc(32px + var(--sab))}"));

  // 3. Runtime check: native Android emulator UA must NOT auto-skip onboarding or medical notice
  const emuUAs = [
    "Mozilla/5.0 (Linux; Android 14; sdk_gphone64_x86_64) AppleWebKit/537.36 Mobile Safari/537.36",
    "Mozilla/5.0 (Linux; Android 12; Android SDK built for x86_64) AppleWebKit/537.36 Mobile Safari/537.36",
    "Mozilla/5.0 (Linux; Android 11; google_sdk) AppleWebKit/537.36 Mobile Safari/537.36",
    "Mozilla/5.0 (Linux; Android 13; emulator) AppleWebKit/537.36 Mobile Safari/537.36"
  ];
  for (const ua of emuUAs) {
    const w = await boot(win => {
      Object.defineProperty(win.navigator, "userAgent", { value: ua, configurable: true });
      win.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: {} };
    });
    const ev = s => w.eval(s);
    const q = s => w.document.querySelector(s);
    ev("delete globalThis.__NW_SMOKE; S = structuredClone(DEF); Object.assign(ob, obFresh()); tab = 'today'; render()");
    ok(`emulator UA does not auto-skip onboarding/notice (${ua.match(/sdk_gphone64_x86_64|Android SDK|google_sdk|emulator/)[0]})`,
      ev("obNeeded() === true && !S.settings.obDone && !S.settings.obSkipped && !S.settings.noticeOk") &&
      w.document.body.classList.contains("ob") &&
      !!q('[data-ob="skip"]') &&
      (q("#view")?.textContent || "").includes("112"),
      { obNeeded: ev("obNeeded()"), settings: ev("({obDone:S.settings.obDone,obSkipped:S.settings.obSkipped,noticeOk:S.settings.noticeOk})") });
  }

  // 4. Runtime check: 18+ age gate and user skip tap flow work on native emulator UA
  {
    const w = await boot(win => {
      Object.defineProperty(win.navigator, "userAgent", {
        value: "Mozilla/5.0 (Linux; Android 14; sdk_gphone64_x86_64) AppleWebKit/537.36 Mobile Safari/537.36",
        configurable: true
      });
      win.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: {} };
    });
    const ev = s => w.eval(s);
    const q = s => w.document.querySelector(s);
    ev("delete globalThis.__NW_SMOKE; S = structuredClone(DEF); Object.assign(ob, obFresh()); tab = 'today'; render()");
    // Minor age gate
    q('[data-ob="next"]').click();
    q("#obcm").value = "165";
    q("#obkg").value = "55";
    q("#obage").value = "16";
    q('[data-ob="next"]').click();
    ok("18+ age gate blocks minor setup even under emulator UA",
      ev("ob.minor === true && !S.settings.obDone && !S.settings.noticeOk") &&
      (q("#view")?.textContent || "").includes("18"),
      { minor: ev("ob.minor"), obDone: ev("S.settings.obDone") });

    // Real user tapping skip on welcome screen
    ev("Object.assign(ob, obFresh()); render()");
    ok("welcome screen exposes skip button before user tap", !!q('[data-ob="skip"]'));
    q('[data-ob="skip"]').click();
    ok("tapping skip completes onboarding, acknowledges notice, and lands on Today",
      ev("S.settings.obDone === true && S.settings.obSkipped === true && S.settings.noticeOk === true && !obNeeded() && tab === 'today'") &&
      !w.document.body.classList.contains("ob") &&
      !q('[data-ob="skip"]'));
  }

  // 5. Runtime check: browser/Playwright context never auto-skips; explicit __NW_SMOKE===true still respects ob.redo
  {
    const w = await boot();
    const ev = s => w.eval(s);
    ev("delete globalThis.__NW_SMOKE; S = structuredClone(DEF); Object.assign(ob, obFresh()); tab = 'today'; render()");
    ok("browser/Playwright context never auto-skips onboarding or notice",
      ev("obNeeded() === true && !S.settings.obDone && !S.settings.noticeOk") &&
      w.document.body.classList.contains("ob"));
    ev("globalThis.__NW_SMOKE = true; ob.redo = true; S.settings.obDone = false; render()");
    ok("explicit __NW_SMOKE===true still does not skip when ob.redo is true",
      ev("ob.redo === true && !S.settings.obDone"));
    ev("ob.redo = false; render()");
    ok("explicit __NW_SMOKE===true skips only when explicitly opted in",
      ev("S.settings.obDone === true && S.settings.obSkipped === true && S.settings.noticeOk === true"));
    ev("delete globalThis.__NW_SMOKE");
  }

  finish();
})();
