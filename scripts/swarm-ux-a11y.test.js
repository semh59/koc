"use strict";
/* UX, WCAG 2.1 AA Accessibility, Design-Token, RTL, Reduced-Motion, and Responsive Layout Verification Suite
   Covers www/app.css, www/modules/gym/ex3d.js, www/modules/gym/musclemap.js, and www/modules/insights/sharecard.js. */
const fs = require("fs");
const path = require("path");
const { ok, finish } = require("./ok");
const { boot, build } = require("./html");
const L = require("./chrome-lib");

const ROOT = path.join(__dirname, "..");
const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");

function relLum(hex) {
  const [r, g, b] = [1, 3, 5]
    .map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const la = relLum(a), lb = relLum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
function parseTokens(css, re) {
  return Object.fromEntries(
    [...((css.match(re) || [, ""])[1].matchAll(/--([\w-]+):\s*([^;]+);/g))].map(m => [m[1], m[2].trim()])
  );
}

(async () => {
  const css = read("www/app.css");
  const ex3dSrc = read("www/modules/gym/ex3d.js");
  const mmSrc = read("www/modules/gym/musclemap.js");
  const scSrc = read("www/modules/insights/sharecard.js");

  /* 1. Static CSS token, WCAG 2.1 AA/AAA contrast, focus-visible, RTL, and landscape checks */
  const light = parseTokens(css, /:root\{([^}]*)\}/);
  const darkSys = parseTokens(css, /prefers-color-scheme:dark\)\{\s*:root:not\(\[data-theme="light"\]\)\{([^}]*)\}/);
  const darkForced = parseTokens(css, /:root\[data-theme="dark"\]\{([^}]*)\}/);
  ok("dark theme token blocks remain 100% symmetric and suppress card shadow",
    JSON.stringify(darkSys) === JSON.stringify(darkForced) && darkSys["sh-1"] === "none");

  const textPairs = [
    ["ink", "bg", 4.5], ["ink", "card", 4.5], ["ink", "soft", 4.5], ["ink", "field", 4.5],
    ["mut", "bg", 4.5], ["mut", "card", 4.5], ["mut", "soft", 4.5], ["mut", "field", 4.5],
    ["prim", "bg", 4.5], ["prim", "card", 4.5], ["prim-ink", "prim-btn", 4.5],
    ["exercise-ink", "exercise", 4.5], ["water", "card", 4.5], ["kcal", "card", 4.5],
    ["warn", "card", 4.5], ["ok", "card", 4.5], ["info-ink", "info", 4.5],
    ["tfg", "tbg", 4.5], ["tact", "tbg", 4.5], ["ban-ink", "ban-bg", 4.5],
    ["inf-ink", "inf-bg", 4.5], ["forecast-ink", "forecast-bg", 4.5],
    ["ex3d-p", "card", 4.5], ["ex3d-s", "card", 4.5],
    ["fbd", "field", 3.0], ["fbd", "card", 3.0]
  ];
  const lowPairs = [];
  for (const [mode, tok] of [["light", light], ["dark", darkForced]]) {
    for (const [fg, bg, min] of textPairs) {
      const ratio = contrast(tok[fg], tok[bg]);
      if (ratio < min) lowPairs.push(`${mode}:${fg}/${bg}=${ratio.toFixed(2)}`);
    }
  }
  ok("all light and dark color token pairs meet WCAG 2.1 AA text (4.5:1) and UI border (3:1) contrast",
    lowPairs.length === 0 &&
    contrast(darkForced["card-bd"], darkForced.bg) >= 3 &&
    contrast("#3d4d54", light.card) >= 7 &&
    contrast("#b4c2c7", darkForced.card) >= 7,
    lowPairs);

  ok("3D movement slider accent (#4fc2a8) and focus-visible ring (#e2e8f0) meet >= 3:1 contrast on #0f172a stage in both themes",
    /\.ex3d-rng\{[^}]*min-width:var\(--hit\);min-height:var\(--hit\)[^}]*accent-color:#4fc2a8\}/.test(css) &&
    /\.ex3d-rng:focus-visible\{outline:2px solid #e2e8f0;outline-offset:2px\}/.test(css) &&
    contrast("#4fc2a8", "#0f172a") >= 8 &&
    contrast("#e2e8f0", "#0f172a") >= 13);

  ok("ex3d-body uses design motion tokens (--dur, --ease) and ex3d-tag is anchored at top to prevent 320px/200% overlap with bottom slider",
    /\.ex3d-body\{[^}]*transition:transform var\(--dur\) var\(--ease\)\}/.test(css) &&
    !/transition:transform 200ms ease/.test(css) &&
    /\.ex3d-tag\{position:absolute;top:8px;left:8px/.test(css));

  ok("form inputs keep visible 2px focus outline (forced-colors safe), and .seg/.srow.nx use inset box-shadow so :focus-visible is never clobbered",
    /input\.in:focus-visible[^}]*outline:2px solid var\(--prim\)/.test(css) &&
    !/input\.in:focus[^{]*\{outline:none/.test(css) &&
    /\.seg button\[aria-selected="true"\],\.seg button\[aria-pressed="true"\]\{[^}]*inset 0 0 0 1px var\(--card-bd\)\}/.test(css) &&
    /\.srow\.nx\{box-shadow:inset 0 0 0 2px/.test(css) &&
    /\.stepcard:focus-visible\{outline:2px solid var\(--prim\);outline-offset:2px\}/.test(css));

  ok("RTL stylesheet mirrors sheet close button, search/select icons, switch knob, navigation chevrons, cues list, superset border, and muscle-map legend",
    css.includes('[dir="rtl"] #sheet h3{padding-right:0;padding-left:var(--hit)}') &&
    css.includes('[dir="rtl"] .shx{right:auto;left:var(--sp-2)}') &&
    css.includes('[dir="rtl"] input.in[type=search]{padding-left:var(--sp-4);padding-right:42px;background-position:right 14px center}') &&
    css.includes('[dir="rtl"] select.in{padding-right:var(--sp-4);padding-left:40px;background-position:14px center}') &&
    css.includes('[dir="rtl"] .sw span::after{left:auto;right:3px}') &&
    css.includes('[dir="rtl"] .sw input:checked+span::after{transform:translateX(-20px)}') &&
    css.includes('[dir="rtl"] .cues{padding-left:0;padding-right:20px}') &&
    css.includes('[dir="rtl"] .card.ssg{border-left:0;border-right:4px solid var(--exercise)}') &&
    css.includes('[dir="rtl"] .mmleg i{margin-right:0;margin-left:4px}') &&
    /\[dir="rtl"\] \.dnav button \.i,\[dir="rtl"\] \.log \.vl \.i,\[dir="rtl"\] \.row>\.i:last-child\{transform:scaleX\(-1\)\}/.test(css) &&
    // Text chevrons are Bidi_Mirrored (auto-mirrored by the browser); flipping them again would point them the wrong way.
    !/\[dir="rtl"\][^{]*(span\.plus|\.cyh \.chip|\.rbtn\.dline>\.mut|\.stepcard \.scr span)[^{]*\{[^}]*scaleX\(-1\)/.test(css));

  ok("short landscape caps 3D/camera stage height after default 360px rule and data-comfy enlarges .ex3d-rng to 52px",
    /@media \(orientation:landscape\) and \(max-height:500px\)\{\.ex3d-body,\.ex3d-mv,\.fc-stage\{max-height:min\(180px,46vh\)\}\}/.test(css) &&
    css.indexOf("max-height:min(180px,46vh)") > css.lastIndexOf("max-height:360px") &&
    /:root\[data-comfy\] :is\([^)]*\.ex3d-rng\)\{min-height:52px\}/.test(css));

  /* 2. ShareCard zero-hex purity, RTL canvas layout, and overflow maxWidth clamping */
  ok("sharecard.js contains zero raw #hex or rgb/rgba color literals and uses only Algo.PAGE.c tokens",
    !/#[0-9a-fA-F]{3,8}\b/.test(scSrc) &&
    !/rgba?\s*\(/.test(scSrc) &&
    !ex3dSrc.match(/#[0-9a-fA-F]{3,8}\b/) &&
    !mmSrc.match(/#[0-9a-fA-F]{3,8}\b/));

  /* 3. Booted DOM & i18n checks for Ex3D, MuscleMap, and ShareCard */
  const w = await boot();
  const ev = s => w.eval(s);

  // Mock 2D canvas context inside booted window to verify ShareCard LTR vs RTL drawing coordinates & maxWidth
  const canvasAudit = ev(`(() => {
    const run = (lang) => {
      T.use(lang);
      const calls = [];
      const origCreate = document.createElement.bind(document);
      document.createElement = (tag) => {
        const el = origCreate(tag);
        if (tag === "canvas") {
          const st = { direction: "", textAlign: "", fillStyle: "", strokeStyle: "", globalAlpha: 1 };
          el.getContext = () => ({
            set direction(v) { st.direction = v; }, get direction() { return st.direction; },
            set textAlign(v) { st.textAlign = v; }, get textAlign() { return st.textAlign; },
            set fillStyle(v) { st.fillStyle = v; }, get fillStyle() { return st.fillStyle; },
            set strokeStyle(v) { st.strokeStyle = v; }, get strokeStyle() { return st.strokeStyle; },
            set globalAlpha(v) { st.globalAlpha = v; }, get globalAlpha() { return st.globalAlpha; },
            save() {}, restore() {}, clearRect() {}, fillRect() {}, strokeRect() {},
            fillText(txt, x, y, mw) { calls.push({ txt: String(txt), x, y, mw, dir: st.direction, align: st.textAlign, fill: st.fillStyle }); }
          });
        }
        return el;
      };
      try {
        const labels = { title: T("Haftalık ilerleme özeti"), streak: T("Günlük seri"), days: T("gün"), workouts: T("Antrenman"), thisWeek: T("son 7 gün"), water: T("Su hedefi"), goalDays: T("hedef tamam"), active: T("Aktif gün"), loggedDays: T("kayıtlı gün"), footer: T("NeoWell · Hesapsız, reklamsız, veriler telefonda") };
        ShareCard.renderCanvas({ streak: 14, workouts: 4, waterDays: 6, activeDays: 7 }, labels, "square");
        ShareCard.renderCanvas({ name: "Push", volumeKg: 3200, sets: 16, exercises: 5, min: 48 }, { sets: "set", exercises: "ex" }, "workout");
      } finally {
        document.createElement = origCreate;
      }
      return { calls, missing: T.missing() };
    };
    return { en: run("en"), ar: run("ar") };
  })()`);

  const allowedColors = new Set(Object.values(ev("Algo.PAGE.c")));
  ok("ShareCard.renderCanvas sets LTR/RTL direction, mirrors X coordinates & card columns for Arabic, clamps maxWidth on every fillText, and uses only Algo.PAGE.c colors",
    canvasAudit.en.missing.length === 0 &&
    canvasAudit.en.calls.every(c => c.dir === "ltr" && c.align === "left" && c.mw > 0 && allowedColors.has(c.fill)) &&
    canvasAudit.ar.calls.every(c => c.dir === "rtl" && c.align === "right" && c.mw > 0 && allowedColors.has(c.fill)) &&
    canvasAudit.en.calls[0].x === 72 &&
    canvasAudit.ar.calls[0].x === 1008 &&
    canvasAudit.en.calls[2].x === 108 && // card 0 left col (72 + 36)
    canvasAudit.ar.calls[2].x === 972);  // card 0 right col in RTL (72 + 484 + 452 - 36)

  // MuscleMap localization of tx() + ARIA group on .mmleg + XSS escaping on untrusted region keys
  await ev(`Promise.resolve(T.ensure("ar"))`);
  const mmCheck = ev(`(() => {
    T.use("en");
    const enChest = MuscleMap.tx("Göğüs", 12);
    const enZero = MuscleMap.tx("Sırt", 0);
    const enFull = MuscleMap.tx("Tüm vücut", 6);
    const enCustom = MuscleMap.tx("ÖzelBölge", 4);
    const enMiss = T.missing();

    T.use("ar");
    const arChest = MuscleMap.tx("Göğüs", 12);
    const html = MuscleMap.html({ "Göğüs": 12, '<img src=x onerror=alert(1)>"': 3 });
    const wrap = document.createElement("div");
    wrap.innerHTML = html;
    const nullSafe = MuscleMap.html(null);
    return {
      enChest, enZero, enFull, enCustom, enMiss, arChest,
      hasTurkishLeakEn: enChest.includes("Göğüs") || enZero.includes("Sırt") || enFull.includes("Tüm vücut"),
      hasTurkishLeakAr: arChest.includes("Göğüs"),
      legRole: wrap.querySelector(".mmleg")?.getAttribute("role"),
      injectedImg: !!wrap.querySelector("img[onerror]"),
      allButtonsTyped: [...wrap.querySelectorAll("button")].every(b => b.getAttribute("type") === "button"),
      nullSafe: nullSafe.includes("mmwrap")
    };
  })()`);
  ok("MuscleMap.tx translates region names in EN/AR without leaking Turkish keys or polluting T.missing(), and MuscleMap.html sets role=group & escapes untrusted keys",
    !mmCheck.hasTurkishLeakEn &&
    !mmCheck.hasTurkishLeakAr &&
    mmCheck.enChest.startsWith("Chest:") &&
    mmCheck.enFull.startsWith("Full body:") &&
    mmCheck.enMiss.length === 0 &&
    mmCheck.legRole === "group" &&
    !mmCheck.injectedImg &&
    mmCheck.allButtonsTyped &&
    mmCheck.nullSafe,
    mmCheck);

  // Ex3D reduced-motion compliance, Ex3D.stop() lifecycle on closeSheet(), decorative bullet aria-hidden, and keyboard focus retention
  const ex3dCheck = ev(`(() => {
    T.use("tr");
    let rafCount = 0, cancelCount = 0;
    const origRaf = window.requestAnimationFrame, origCaf = window.cancelAnimationFrame, origMM = window.matchMedia;
    window.requestAnimationFrame = () => { rafCount++; return rafCount; };
    window.cancelAnimationFrame = () => { cancelCount++; };
    try {
      // 1. Reduced motion ON -> starts paused, zero rAF, no 3D tilt listener
      window.matchMedia = q => ({ matches: q.includes("prefers-reduced-motion") });
      exSheet("squat");
      const playBtnRm = document.querySelector('#ex3dctl [data-e3="play"]');
      const pausedOnRm = playBtnRm?.getAttribute("aria-pressed") === "false" && rafCount === 0;
      document.querySelector('#ex3dctl [data-e3="body"]').click();
      const noTiltOnRm = document.querySelector("#ex3dstg").onpointermove === null;
      const bulletsHidden = [...document.querySelectorAll("#ex3d .ex3d-p, #ex3d .ex3d-s")].every(s => s.getAttribute("aria-hidden") === "true");
      closeSheet();

      // 2. Reduced motion OFF -> auto-plays, keyboard focus preserved across mode switches, closeSheet() invokes Ex3D.stop()
      window.matchMedia = () => ({ matches: false });
      exSheet("squat");
      const startedRaf = rafCount > 0;
      const bodyBtn = document.querySelector('#ex3dctl [data-e3="body"]');
      bodyBtn.focus();
      bodyBtn.click();
      const focusAfterBody = document.activeElement?.dataset?.e3;
      const backBtn = document.querySelector('#ex3dctl [data-e3="back"]');
      backBtn.focus();
      backBtn.click();
      const focusAfterBack = document.activeElement?.dataset?.e3;
      const mvBtn = document.querySelector('#ex3dctl [data-e3="mv"]');
      mvBtn.focus();
      mvBtn.click();
      const focusAfterMv = document.activeElement?.dataset?.e3;
      const cancelsBeforeClose = cancelCount;
      closeSheet();
      const stoppedOnClose = cancelCount > cancelsBeforeClose;

      return { pausedOnRm, noTiltOnRm, bulletsHidden, startedRaf, focusAfterBody, focusAfterBack, focusAfterMv, stoppedOnClose };
    } finally {
      window.requestAnimationFrame = origRaf;
      window.cancelAnimationFrame = origCaf;
      window.matchMedia = origMM;
    }
  })()`);
  ok("Ex3D honors prefers-reduced-motion, preserves keyboard focus across 3D mode switches, hides decorative bullets, and stops rAF via Ex3D.stop() on sheet close",
    ex3dCheck.pausedOnRm &&
    ex3dCheck.noTiltOnRm &&
    ex3dCheck.bulletsHidden &&
    ex3dCheck.startedRaf &&
    ex3dCheck.focusAfterBody === "front" &&
    ex3dCheck.focusAfterBack === "back" &&
    ex3dCheck.focusAfterMv === "mv" &&
    ex3dCheck.stoppedOnClose &&
    typeof ev("Ex3D.stop") === "function",
    ex3dCheck);

  /* 4. Real headless Chrome layout checks (320px Arabic RTL + comfy + 200% text, and 800x360 short landscape) */
  const bin = L.find();
  if (bin) {
    const tmpHtml = path.join(ROOT, "www/.ux-a11y-test.html");
    fs.writeFileSync(tmpHtml, build());
    const url = require("url").pathToFileURL(tmpHtml).href;
    const browser = await L.launch(bin);
    try {
      await browser.open(url, 320, 640);
      const rtl320 = await browser.eval(`(async () => {
        S = structuredClone(DEF);
        S.settings.obDone = true; S.settings.noticeOk = true; S.settings.lang = "ar"; S.settings.comfy = true;
        await T.ensure("ar"); T.use("ar"); render();
        // Apply 200% text scaling
        const m = v => v.replace(/([\\d.]+)px/, (_, x) => x * 2 + "px");
        const walk = rs => { for (const r of rs) { if (r.cssRules && !r.style) walk(r.cssRules); else if (r.style && /^[\\d.]+px$/.test(r.style.fontSize)) r.style.fontSize = m(r.style.fontSize); } };
        for (const s of document.styleSheets) walk(s.cssRules);
        const de = document.documentElement, cs = getComputedStyle(de), names = new Set();
        for (const s of document.styleSheets) for (const r of s.cssRules) if (r.style) for (const p of r.style) if (p.startsWith("--fs-")) names.add(p);
        for (const p of names) de.style.setProperty(p, m(cs.getPropertyValue(p).trim()));

        exSheet("squat");
        const shx = document.querySelector(".shx").getBoundingClientRect();
        const h3cs = getComputedStyle(document.querySelector("#sheet h3"));
        const h3PadL = parseFloat(h3cs.paddingLeft);
        const h3PadR = parseFloat(h3cs.paddingRight);
        const rng = document.querySelector(".ex3d-rng").getBoundingClientRect();
        const tag = document.querySelector(".ex3d-tag").getBoundingClientRect();
        const overlap = !(tag.bottom <= rng.top || rng.bottom <= tag.top || tag.right <= rng.left || rng.right <= tag.left);
        const exSw = document.documentElement.scrollWidth;

        sheetFood();
        const fqPadR = getComputedStyle(document.querySelector("#fq")).paddingRight;
        const fdayPadL = getComputedStyle(document.querySelector("#fday")).paddingLeft;
        const foodSw = document.documentElement.scrollWidth;
        closeSheet();

        return {
          shxLeft: Math.round(shx.left),
          h3PadL,
          h3PadR,
          rngH: Math.round(rng.height),
          rngW: Math.round(rng.width),
          overlap,
          fqPadR,
          fdayPadL,
          noOverflow: exSw <= 320 && foodSw <= 320
        };
      })()`);
      ok("Chrome 320x640 Arabic RTL + comfy + 200% text: 52px slider target, zero badge/slider overlap, mirrored close/search/select controls, zero overflow",
        rtl320.shxLeft <= 16 &&
        rtl320.h3PadL >= 48 &&
        rtl320.h3PadR === 0 &&
        rtl320.rngH >= 52 &&
        rtl320.rngW >= 52 &&
        !rtl320.overlap &&
        rtl320.fqPadR === "42px" &&
        rtl320.fdayPadL === "40px" &&
        rtl320.noOverflow,
        rtl320);

      await browser.open(url, 800, 360);
      await browser.eval(`S = structuredClone(DEF); S.settings.obDone = true; S.settings.noticeOk = true; render(); exSheet("squat"); 1`);
      await browser.waitFor("document.getAnimations().length === 0");
      const land800 = await browser.eval(`(() => {
        const mv = document.querySelector(".ex3d-mv").getBoundingClientRect();
        const ctl = document.querySelector("#ex3dctl").getBoundingClientRect();
        const rng = document.querySelector(".ex3d-rng").getBoundingClientRect();
        return {
          mvH: Math.round(mv.height),
          ctlVisible: ctl.top >= 0 && ctl.bottom <= innerHeight,
          rngH: Math.round(rng.height),
          sw: document.documentElement.scrollWidth
        };
      })()`);
      ok("Chrome 800x360 short landscape: 3D exercise stage caps height (<= 180px), keeps mode controls in view without scrolling, and preserves 48px slider target",
        land800.mvH <= 180 &&
        land800.ctlVisible &&
        land800.rngH >= 48 &&
        land800.sw <= 800,
        land800);
    } finally {
      browser.close();
      try { fs.unlinkSync(tmpHtml); } catch (e) { console.warn("nw:test-cleanup", e && e.name || "err"); }
    }
  }

  finish();
})().catch(e => {
  console.error(e);
  process.exit(1);
});
