"use strict";
/* Unit tests for FormCheck pure biomechanical form analyzer & auto-rep counter. */
const { ok, finish } = require("./ok");
const FormCheck = require("../www/modules/gym/formcheck.js");

const pt = (x, y, v = 0.95) => ({ x, y, v });

ok("angle: computes 90 and 180 degree joint angles accurately",
  FormCheck.angle(pt(0, 0), pt(0, 1), pt(1, 1)) === 90 &&
  FormCheck.angle(pt(0, 0), pt(0, 1), pt(0, 2)) === 180);

ok("ruleFor: maps all 8 biomechanical families cleanly",
  FormCheck.ruleFor({ tp: "squat" }) === "squat" &&
  FormCheck.ruleFor({ tp: "chairstand" }) === "squat" &&
  FormCheck.ruleFor({ tp: "pushup" }) === "pushup" &&
  FormCheck.ruleFor({ tp: "plank" }) === "plank" &&
  FormCheck.ruleFor({ tp: "curl" }) === "curl" &&
  FormCheck.ruleFor({ tp: "ohp" }) === "ohp" &&
  FormCheck.ruleFor({ tp: "hinge" }) === "hinge" &&
  FormCheck.ruleFor({ tp: "latraise" }) === "latraise" &&
  FormCheck.ruleFor({ tp: "bench" }) === null);

// 1. Squat full rep cycle (standing -> deep 90 deg -> standing)
{
  const s = FormCheck.createSession("squat");
  const stand = { ls: pt(0.5, 0.2), lh: pt(0.5, 0.5), lk: pt(0.5, 0.75), la: pt(0.5, 0.98) };
  const deep  = { ls: pt(0.45, 0.35), lh: pt(0.4, 0.65), lk: pt(0.6, 0.65), la: pt(0.55, 0.95) };
  s.step(stand, 1000);
  const mid = s.step(deep, 1500);
  const done = s.step(stand, 2200);
  ok("squat: detects deep squat and increments rep count on lockout",
    mid.status === "ok" && mid.angle <= 102 && done.reps === 1,
    { midAng: mid.angle, midSt: mid.status, reps: done.reps });
}

// 2. Push-up sagging hip warning + clean rep
{
  const s = FormCheck.createSession("pushup");
  const sag = { ls: pt(0.2, 0.4), le: pt(0.2, 0.6), lw: pt(0.2, 0.8), lh: pt(0.5, 0.75), la: pt(0.85, 0.5) };
  const rSag = s.step(sag, 1000);
  const top  = { ls: pt(0.2, 0.5), le: pt(0.2, 0.7), lw: pt(0.2, 0.9), lh: pt(0.5, 0.55), la: pt(0.85, 0.6) };
  const bot  = { ls: pt(0.2, 0.68), le: pt(0.32, 0.72), lw: pt(0.2, 0.88), lh: pt(0.5, 0.7), la: pt(0.85, 0.72) };
  s.step(top, 1200);
  s.step(bot, 1800);
  const done = s.step(top, 2400);
  ok("pushup: warns on sagging hips and counts clean rep",
    rSag.status === "warn" && done.reps === 1,
    { sagSt: rSag.status, reps: done.reps });
}

// 3. Plank isometric alignment timer
{
  const s = FormCheck.createSession("plank");
  const straight = { ls: pt(0.2, 0.5), lh: pt(0.5, 0.5), la: pt(0.8, 0.5) };
  const badHip   = { ls: pt(0.2, 0.5), lh: pt(0.5, 0.72), la: pt(0.8, 0.5) };
  s.step(straight, 1000);
  const good = s.step(straight, 2000);
  const warn = s.step(badHip, 2500);
  ok("plank: counts good hold seconds when aligned and warns on hip sag",
    good.status === "ok" && good.holdSec >= 0.9 && warn.status === "warn",
    { holdSec: good.holdSec, warnSt: warn.status });
}

// 4. Bicep curl rep + elbow swing warning
{
  const s = FormCheck.createSession("curl");
  const down = { ls: pt(0.5, 0.3), le: pt(0.5, 0.5), lw: pt(0.5, 0.7), lh: pt(0.5, 0.6) };
  const peak = { ls: pt(0.5, 0.3), le: pt(0.5, 0.5), lw: pt(0.55, 0.33), lh: pt(0.5, 0.6) };
  s.step(down, 1000);
  s.step(peak, 1500);
  const done = s.step(down, 2000);
  ok("curl: counts clean curl rep from bottom -> peak -> bottom",
    done.reps === 1, { reps: done.reps });
}

// 5. OHP + Hinge + Lateral Raise rep cycles
{
  const o = FormCheck.createSession("ohp");
  const oLow = { ls: pt(0.5, 0.4), le: pt(0.35, 0.48), lw: pt(0.35, 0.32) };
  const oTop = { ls: pt(0.5, 0.4), le: pt(0.5, 0.25), lw: pt(0.5, 0.08) };
  o.step(oLow, 1000); o.step(oTop, 1500); const oDone = o.step(oLow, 2000);

  const h = FormCheck.createSession("hinge");
  const hUp = { ls: pt(0.5, 0.2), lh: pt(0.5, 0.5), lk: pt(0.5, 0.8) };
  const hDn = { ls: pt(0.25, 0.48), lh: pt(0.55, 0.5), lk: pt(0.5, 0.8) };
  h.step(hUp, 1000); h.step(hDn, 1500); const hDone = h.step(hUp, 2000);

  const l = FormCheck.createSession("latraise");
  const lDn = { lh: pt(0.5, 0.6), ls: pt(0.5, 0.3), le: pt(0.52, 0.5) };
  const lUp = { lh: pt(0.5, 0.6), ls: pt(0.5, 0.3), le: pt(0.72, 0.3) };
  l.step(lDn, 1000); l.step(lUp, 1500); const lDone = l.step(lDn, 2000);

  ok("ohp, hinge, latraise: each counts a full controlled rep",
    oDone.reps === 1 && hDone.reps === 1 && lDone.reps === 1,
    { ohp: oDone.reps, hinge: hDone.reps, lat: lDone.reps });
}

finish();
