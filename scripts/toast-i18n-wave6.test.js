"use strict";
/* Wave 6 regression suite: 100% 7-language coverage for all static toast("...") and confirmSheet(...) literals across www/, plus catalog uniqueness and exact parity. */
const fs = require("fs");
const path = require("path");
const { ok, finish } = require("./ok");
const { boot } = require("./html");

const ROOT = path.join(__dirname, "..");
const WWW = path.join(ROOT, "www");
const norm = s => String(s).replace(/\s+/g, " ").trim();

function walkSrc(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === "vendor") continue;
      out.push(...walkSrc(p));
    } else if (e.name.endsWith(".js") || e.name.endsWith(".html")) {
      const rel = path.relative(WWW, p).replace(/\\/g, "/");
      if (rel === "kernel/i18n-en.js" || rel === "kernel/i18n-global.js") continue;
      out.push(rel);
    }
  }
  return out;
}

function parseEn(src) {
  const map = new Map(), dups = [];
  const re = /"((?:\\.|[^"\\])*)"\s*:\s*"((?:\\.|[^"\\])*)"/g;
  let m;
  while ((m = re.exec(src))) {
    const k = norm(JSON.parse('"' + m[1] + '"'));
    const v = JSON.parse('"' + m[2] + '"');
    if (map.has(k)) dups.push(k);
    map.set(k, v);
  }
  const empty = [...map.entries()].filter(([, v]) => !String(v).trim()).map(([k]) => k);
  return { map, dups, empty };
}

function parseGl(src) {
  const map = new Map(), dups = [], bad = [];
  const re = /^"((?:\\.|[^"\\])*)"\s*:\s*(\[.*\]),?\s*$/gm;
  let m;
  while ((m = re.exec(src))) {
    const k = norm(JSON.parse('"' + m[1] + '"'));
    const arr = JSON.parse(m[2]);
    if (map.has(k)) dups.push(k);
    if (!Array.isArray(arr) || arr.length !== 5 || arr.some(v => typeof v !== "string" || !v.trim())) bad.push(k);
    map.set(k, arr);
  }
  return { map, dups, bad };
}

(async () => {
  const en = parseEn(fs.readFileSync(path.join(WWW, "kernel/i18n-en.js"), "utf8"));
  const gl = parseGl(fs.readFileSync(path.join(WWW, "kernel/i18n-global.js"), "utf8"));

  ok("i18n-en.js has 0 duplicate keys and 0 empty values",
    en.map.size > 2500 && en.dups.length === 0 && en.empty.length === 0,
    { count: en.map.size, dups: en.dups, empty: en.empty });
  ok("i18n-global.js has 0 duplicate keys and 0 empty/incomplete 5-lang rows",
    gl.map.size > 2500 && gl.dups.length === 0 && gl.bad.length === 0,
    { count: gl.map.size, dups: gl.dups, bad: gl.bad });

  const enOnly = [...en.map.keys()].filter(k => !gl.map.has(k));
  const glOnly = [...gl.map.keys()].filter(k => !en.map.has(k));
  ok("en and all 5 global languages have exact equal key count and identical key sets",
    en.map.size === gl.map.size && enOnly.length === 0 && glOnly.length === 0,
    { enCount: en.map.size, glCount: gl.map.size, enOnly, glOnly });

  // Scan all static literal toast("...") and confirmSheet({...}) calls under www/ (excluding vendor/)
  const files = walkSrc(WWW);
  const toastKeys = new Map();
  const cfmKeys = new Map();
  const reToast = /\btoast\(\s*(?:T\s*\(\s*)?"((?:\\.|[^"\\])*)"/g;
  const reCfmOpen = /\bconfirmSheet\(\s*\{/g;
  const reProp = /\b(?:title|body|ok|no)\s*:\s*(?:T\s*\(\s*)?"((?:\\.|[^"\\])*)"/g;

  for (const rel of files) {
    const src = fs.readFileSync(path.join(WWW, rel), "utf8");
    let m;
    reToast.lastIndex = 0;
    while ((m = reToast.exec(src))) {
      const k = norm(JSON.parse('"' + m[1] + '"'));
      if (!toastKeys.has(k)) toastKeys.set(k, rel);
    }
    reCfmOpen.lastIndex = 0;
    while ((m = reCfmOpen.exec(src))) {
      // Extract balanced {...} object literal
      let i = m.index + m[0].length - 1, d = 0, q = null;
      while (i < src.length) {
        const ch = src[i];
        if (q) {
          if (ch === "\\") { i += 2; continue; }
          if (ch === q) q = null;
        } else {
          if (ch === '"' || ch === "'" || ch === "`") q = ch;
          else if (ch === "{") d++;
          else if (ch === "}") { d--; if (d === 0) break; }
        }
        i++;
      }
      const obj = src.slice(m.index + m[0].length, i);
      let pm;
      reProp.lastIndex = 0;
      while ((pm = reProp.exec(obj))) {
        const k = norm(JSON.parse('"' + pm[1] + '"'));
        if (!cfmKeys.has(k)) cfmKeys.set(k, rel);
      }
    }
  }

  const missingToastEn = [...toastKeys.keys()].filter(k => !en.map.has(k));
  const missingToastGl = [...toastKeys.keys()].filter(k => !gl.map.has(k));
  ok("100% of static toast() literals (raw & T-wrapped) in www/ exist in i18n-en.js and all 5 global languages",
    toastKeys.size > 150 && missingToastEn.length === 0 && missingToastGl.length === 0,
    { total: toastKeys.size, missingToastEn, missingToastGl });

  const missingCfmEn = [...cfmKeys.keys()].filter(k => !en.map.has(k));
  const missingCfmGl = [...cfmKeys.keys()].filter(k => !gl.map.has(k));
  ok("100% of static confirmSheet() literals (raw & T-wrapped) in www/ exist in i18n-en.js and all 5 global languages",
    cfmKeys.size > 50 && missingCfmEn.length === 0 && missingCfmGl.length === 0,
    { total: cfmKeys.size, missingCfmEn, missingCfmGl });

  // Runtime check via booted app across all 6 non-Turkish languages
  const w = await boot();
  const langs = ["en", "es", "de", "fr", "pt", "ar"];
  const samples = [
    "Paylaşılamadı",
    "En fazla 20 favori",
    "Egzersiz silindi",
    "Bu egzersiz zaten ekli",
    "Set silindi",
    "Şablon silindi",
    "Antrenman silindi",
    "Ölçüm güncellendi",
    "Ölçüm silindi",
    "Sonuç silindi",
    "Hareket algılama açık"
  ];
  const counts = langs.map(l => [l, Object.keys(w.eval(`T.catalog(${JSON.stringify(l)})`)).length]);
  ok("runtime T.catalog() has identical key count across en/es/de/fr/pt/ar",
    counts.every(([, n]) => n === counts[0][1]), counts);

  const leaks = [];
  for (const l of langs) {
    w.eval(`T.use(${JSON.stringify(l)})`);
    for (const s of samples) {
      w.eval(`toast(${JSON.stringify(s)})`);
      const shown = w.document.querySelector("#tmsg").textContent;
      if (!shown || shown === s) leaks.push({ l, s, shown });
    }
    const m = w.eval("T.missing()");
    if (m.length) leaks.push({ l, missing: m });
  }
  ok("runtime toast() translates representative Wave 6 keys in all 6 languages with 0 missing()",
    leaks.length === 0, leaks);

  finish();
})();
