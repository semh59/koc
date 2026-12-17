"use strict";
/* Unit tests for FormCheck 3D biomechanical form analyzer, One-Euro Filter & auto-rep counter. */
const { ok, finish } = require("./ok");
const FormCheck = require("../www/modules/gym/formcheck.js");

const pt = (x, y, v = 0.95) => ({ x, y, v });
const pt3 = (x, y, z, v = 0.95) => ({ x, y, z, v });

ok("angle & angle3D: computes 2D and 3D 90/180 degree joint angles accurately",
  FormCheck.angle(pt(0, 0), pt(0, 1), pt(1, 1)) === 90 &&
  FormCheck.angle(pt(0, 0), pt(0, 1), pt(0, 2)) === 180 &&
  FormCheck.angle3D(pt3(0, 0, 0), pt3(0, 1, 0), pt3(0, 1, 1)) === 90);

ok("One-Euro Filter: damps high-frequency jitter smoothly",
  (() => {
    const f = FormCheck.makeOneEuro();
    const a = f(0.5, 1000);
    const b = f(0.58, 1050);
    return a === 0.5 && b > 0.5 && b < 0.57;
  })());

ok("checkFrame: detects too-close and well-framed postures",
  !FormCheck.checkFrame({ ls: pt(0.5, 0.01), lh: pt(0.5, 0.5), lk: pt(0.5, 0.75), la: pt(0.5, 0.99) }, true).ok &&
  FormCheck.checkFrame({ ls: pt(0.5, 0.15), lh: pt(0.5, 0.45), lk: pt(0.5, 0.65), la: pt(0.5, 0.85) }, true).ok);

ok("ruleFor: maps all 10 biomechanical families cleanly",
  FormCheck.ruleFor({ tp: "squat" }) === "squat" &&
  FormCheck.ruleFor({ tp: "pushup" }) === "pushup" &&
  FormCheck.ruleFor({ tp: "plank" }) === "plank" &&
  FormCheck.ruleFor({ tp: "lunge" }) === "lunge" &&
  FormCheck.ruleFor({ tp: "curl" }) === "curl" &&
  FormCheck.ruleFor({ tp: "ohp" }) === "ohp" &&
  FormCheck.ruleFor({ tp: "hinge" }) === "hinge" &&
  FormCheck.ruleFor({ tp: "latraise" }) === "latraise" &&
  FormCheck.ruleFor({ tp: "pullup" }) === "pullup" &&
  FormCheck.ruleFor({ tp: "row" }) === "row" &&
  FormCheck.ruleFor({ tp: "bench" }) === null);

// 1. Squat full rep cycle with 3D worldLandmarks + MIN_REP_MS anti-double-count
{
  const s = FormCheck.createSession("squat");
  const stand = { ls: pt3(0, -0.6, 0), lh: pt3(0, 0, 0), lk: pt3(0, 0.45, 0), la: pt3(0, 0.9, 0) };
  const deep  = { ls: pt3(0, -0.4, 0.1), lh: pt3(0, 0.2, 0.2), lk: pt3(0, 0.25, -0.2), la: pt3(0, 0.7, -0.2) };
  s.step(stand, 1000, stand);
  s.step(deep, 1400, deep);
  const mid = s.step(deep, 1800, deep);
  s.step(stand, 2200, stand);
  const done = s.step(stand, 2600, stand);
  ok("squat 3D: detects deep squat and increments rep count with quality score",
    mid.status === "ok" && done.reps === 1 && done.quality >= 85,
    { midAng: mid.angle, midSt: mid.status, reps: done.reps, quality: done.quality });
}

// 2. Push-up sag vs pike distinction + clean rep
{
  const s = FormCheck.createSession("pushup");
  const sag  = { ls: pt(0.2, 0.4), le: pt(0.2, 0.6), lw: pt(0.2, 0.8), lh: pt(0.5, 0.75), la: pt(0.85, 0.5) };
  const pike = { ls: pt(0.2, 0.5), le: pt(0.2, 0.7), lw: pt(0.2, 0.9), lh: pt(0.5, 0.2), la: pt(0.85, 0.55) };
  const rSag = s.step(sag, 1000);
  const rPike = s.step(pike, 1800);
  ok("pushup: distinguishes sagging hips vs piked hips",
    rSag.status === "warn" && rSag.cue.includes("Belini") && rPike.status === "warn" && rPike.cue.includes("indir"),
    { rSag: rSag.cue, rPike: rPike.cue });
}

// 3. Pull-up & Row rep counting
{
  const p = FormCheck.createSession("pullup");
  const hang = { ls: pt(0.5, 0.4), le: pt(0.5, 0.25), lw: pt(0.5, 0.1) };
  const top  = { ls: pt(0.5, 0.25), le: pt(0.35, 0.35), lw: pt(0.45, 0.15) };
  p.step(hang, 1000); p.step(top, 1800); const pDone = p.step(hang, 2600);
  ok("pullup/row: counts clean pull rep",
    pDone.reps === 1, { reps: pDone.reps });
}

finish();
