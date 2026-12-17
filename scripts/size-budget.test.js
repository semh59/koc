"use strict";
/* Automated asset size budget gate: prevents accidental APK/AAB bloat in CI before release. */
const fs = require("fs"), path = require("path");
const { ok, finish } = require("./ok");

const ROOT = path.join(__dirname, "..");
function dirBytes(dir) {
  let total = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    total += e.isDirectory() ? dirBytes(p) : fs.statSync(p).size;
  }
  return total;
}

const wwwBytes = dirBytes(path.join(ROOT, "www"));
const foodsBytes = fs.statSync(path.join(ROOT, "www/modules/nutrition/foods.js")).size;
const exImgBytes = dirBytes(path.join(ROOT, "www/ex"));
const cssBytes = fs.statSync(path.join(ROOT, "www/app.css")).size;

ok("size budget: total www/ uncompressed stays under 13 MB", wwwBytes < 13 * 1024 * 1024, Math.round(wwwBytes / 1024) + " KB");
ok("size budget: foods.js stays under 300 KB", foodsBytes < 300 * 1024, Math.round(foodsBytes / 1024) + " KB");
ok("size budget: www/ex/ exercise WebP bundle stays under 10 MB", exImgBytes < 10 * 1024 * 1024, Math.round(exImgBytes / 1024) + " KB");
ok("size budget: app.css stays under 80 KB", cssBytes < 80 * 1024, Math.round(cssBytes / 1024) + " KB");
finish();
