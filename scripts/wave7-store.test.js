"use strict";
/* Wave 7 store asset contract test: checks all 8 store/*.png files exist, match exact Play Store dimensions,
   are opaque RGB (no alpha channel / no tRNS chunk), and validates the store/generate.js seed data fixes. */
const fs = require("fs");
const path = require("path");
const { ok, finish } = require("./ok");
const Algo = require("../www/kernel/algo.js");

const ROOT = path.join(__dirname, "..");
const STORE = path.join(ROOT, "store");
const PNG_SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

const EXPECTED = [
  ["icon-512.png", 512, 512],
  ["feature-1024x500.png", 1024, 500],
  ["screen-1-today.png", 1080, 1920],
  ["screen-2-food.png", 1080, 1920],
  ["screen-3-gym.png", 1080, 1920],
  ["screen-4-trend.png", 1080, 1920],
  ["screen-5-meds.png", 1080, 1920],
  ["screen-6-add-food.png", 1080, 1920]
];

function parsePng(buf) {
  if (buf.length < 33 || !buf.subarray(0, 8).equals(PNG_SIG)) return null;
  const ihdrLen = buf.readUInt32BE(8);
  const ihdrType = buf.toString("ascii", 12, 16);
  if (ihdrType !== "IHDR" || ihdrLen !== 13) return null;
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  const bitDepth = buf[24];
  const colorType = buf[25];
  let hasTrns = false;
  let off = 8;
  while (off + 8 <= buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString("ascii", off + 4, off + 8);
    if (type === "tRNS") hasTrns = true;
    if (type === "IEND") break;
    off += 12 + len;
  }
  return { width, height, bitDepth, colorType, hasTrns };
}

for (const [name, expW, expH] of EXPECTED) {
  const full = path.join(STORE, name);
  const exists = fs.existsSync(full);
  ok(`store/${name} exists`, exists, full);
  if (!exists) continue;
  const buf = fs.readFileSync(full);
  const info = parsePng(buf);
  ok(`store/${name} is valid PNG with exact ${expW}x${expH} dimensions`,
    !!info && info.width === expW && info.height === expH,
    info);
  ok(`store/${name} is opaque RGB (colorType=2, no alpha, no tRNS)`,
    !!info && info.colorType === 2 && !info.hasTrns,
    info);
}

const genSrc = fs.readFileSync(path.join(STORE, "generate.js"), "utf8");
const waterMatches = [...genSrc.matchAll(/entry\("water",\s*(\d+)/g)].map(m => Number(m[1]));
const waterTotal = waterMatches.reduce((s, v) => s + v, 0);
ok("generate.js water entries sum to exact multiple of 100 ml (no dual rounding drift)",
  waterTotal === 800 && (2500 - waterTotal) === 1700,
  { waterMatches, waterTotal });

ok("generate.js screen-3-gym does not use flaky waitForTimeout(300)",
  !genSrc.includes("waitForTimeout(300)"),
  "found waitForTimeout(300)");

ok("generate.js formats 4-digit kcal with Turkish dot separator",
  genSrc.includes("formatKcalThousands"),
  "missing formatKcalThousands");

const wLine = genSrc.match(/const weights = .*;/);
ok("generate.js defines weights series", !!wLine, "weights line not found");
if (wLine) {
  const day = n => {
    const d = new Date("2026-10-06T10:30:00+03:00");
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  };
  const fn = new Function("entry", `${wLine[0]} return weights;`);
  const entries = fn((type, v, _t, opts) => ({ type, v, d: opts.d }));
  const wMap = {};
  for (const e of entries) wMap[day(e.d)] = e.v;
  const ge = Algo.goalEta(wMap, 78, day(0));
  ok("generate.js weights yield concrete ETA range (no 'kestirilemiyor')",
    Array.isArray(ge.range) && ge.range.length === 2 && ge.range[0] > 0 && !Algo.fastLoss(wMap),
    { slope: ge.slope, weeks: ge.weeks, range: ge.range, fastLoss: Algo.fastLoss(wMap) });
}

finish();
