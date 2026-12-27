"use strict";
/* Wave 7 verification: ensures all 22 swapped exercise frame pairs exist, have valid WebP headers, distinct frames, expected post-swap hashes, and no leftover temp files. */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { ok, finish } = require("./ok");

const ROOT = path.join(__dirname, "..");
const EX_DIR = path.join(ROOT, "www", "ex");

// Exact post-swap SHA-256 prefixes (first 12 hex chars) recorded after visual verification and swap.
const SWAPPED = {
  bbohp: ["4d2c463d3a3c", "91bb163d05f9"],
  butterfly: ["dd59fe14b9e4", "fbe116783216"],
  cablerevcrunch: ["0bedcb8bd42d", "eef15dd35489"],
  cabletri1: ["5f0f5d7e3b58", "32d0f80eae33"],
  closedbpress: ["d1615212d2ab", "5b7d3f8f33fa"],
  dbbenchn: ["cfa495247ec2", "abc5facfa11e"],
  dbfly: ["7e735dd18b9d", "3b015559a64c"],
  dboverhead: ["169737b56363", "8be9ba178b30"],
  dboverhead1: ["36ab6a1fb3c6", "100456752080"],
  dbstepup: ["1b04ac275e18", "b53ea9a5695f"],
  dbupright: ["957d80018f2a", "f36eae632f26"],
  dbupright1: ["5fab10ce9b24", "04ccd0d5d2db"],
  paralleldip: ["925be14d3c06", "8cb5d9c7fed3"],
  plyopushup: ["6625f12b34f0", "d1f0477c62fb"], // Batch 4-5 clean studio renders (0=bottom, 1=airborne)
  pushup1: ["229470a87972", "732a9cf180f1"],
  pushupinc: ["a341425b98a3", "f79cab57548d"],
  rdl: ["71469e7169d5", "a9d6ab64f78c"],
  smithsquat: ["7903d8578c31", "b0364464a355"],
  stiffdl: ["362ff6cc728c", "d4850e73e0ba"],
  vbarpull: ["ca8ceb4815e9", "11e946b016ef"],
  vbarpulldown: ["dab57c8888b8", "7efbc0161557"],
  wristroller: ["8e5616a85e9d", "226e702ba1eb"],
};

function isValidWebp(buf) {
  return buf.length >= 12
    && buf.toString("ascii", 0, 4) === "RIFF"
    && buf.toString("ascii", 8, 12) === "WEBP";
}

function sha256(buf) {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

for (const [id, [exp0, exp1]] of Object.entries(SWAPPED)) {
  const dir = path.join(EX_DIR, id);
  const f0 = path.join(dir, "0.webp");
  const f1 = path.join(dir, "1.webp");
  const hasBoth = fs.existsSync(f0) && fs.existsSync(f1);
  ok(`wave7 ${id}: 0.webp and 1.webp exist`, hasBoth);
  if (!hasBoth) continue;

  const b0 = fs.readFileSync(f0);
  const b1 = fs.readFileSync(f1);
  ok(`wave7 ${id}: valid WebP headers`, isValidWebp(b0) && isValidWebp(b1), { len0: b0.length, len1: b1.length });

  const h0 = sha256(b0);
  const h1 = sha256(b1);
  ok(`wave7 ${id}: frames have distinct SHA-256`, h0 !== h1, { h0: h0.slice(0, 12), h1: h1.slice(0, 12) });
  ok(`wave7 ${id}: post-swap SHA-256 order matches`, h0.startsWith(exp0) && h1.startsWith(exp1), {
    got: [h0.slice(0, 12), h1.slice(0, 12)],
    exp: [exp0, exp1],
  });

  const leftover = fs.readdirSync(dir).filter(n => n.endsWith(".tmp"));
  ok(`wave7 ${id}: no leftover .tmp files`, leftover.length === 0, leftover);
}

const allTmp = [];
for (const entry of fs.readdirSync(EX_DIR, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  for (const name of fs.readdirSync(path.join(EX_DIR, entry.name))) {
    if (name.endsWith(".tmp")) allTmp.push(`${entry.name}/${name}`);
  }
}
ok("wave7: no leftover .tmp files anywhere under www/ex/", allTmp.length === 0, allTmp);

finish();
