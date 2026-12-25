"use strict";
/* Wave 4 regression suite: no empty catches in core/kernel scripts, safe error-name-only console.warn,
   XSS escaping in barcodeMiss/sheetPortion/Ex3D.mount, and localized OffLib.parse() why messages. */
const fs = require("fs");
const path = require("path");
const { ok, finish } = require("./ok");
const { boot, flush } = require("./html");

const ROOT = path.join(__dirname, "..");
const TARGETS = [
  "www/main/01-core.js",
  "www/main/03-screens.js",
  "www/main/04-sheets.js",
  "www/main/05-permissions.js",
  "www/main/05-notifications.js",
  "www/main/06-events.js",
  "www/kernel/ls.js",
  "www/kernel/netlog.js",
  "www/kernel/share.js",
  "www/kernel/storelib.js"
];

const emptyCatchRe = /catch\s*(\([^)]*\))?\s*\{\s*\}|\.catch\(\s*\(\s*\)\s*=>\s*\{\s*\}\s*\)/g;
const leftovers = [];
for (const rel of TARGETS) {
  const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
  const hits = src.match(emptyCatchRe);
  if (hits) leftovers.push({ file: rel, count: hits.length });
}
ok("zero empty catch {} or .catch(()=>{}) handlers remain in core/kernel target files",
  leftovers.length === 0, leftovers);

// Ensure warnings in target files never log raw error objects, messages, passwords, or tokens
const badWarn = [];
for (const rel of TARGETS) {
  const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
  for (const m of src.matchAll(/console\.warn\(([^)]*)\)/g)) {
    const args = m[1];
    if (args.includes("nw:") && (/\.message\b/.test(args) || /password|token|secret|key/i.test(args.replace(/"[^"]*"/g, "")))) {
      badWarn.push({ file: rel, args });
    }
  }
}
ok("nw:* console.warn calls log only context and error name, never raw messages or secrets",
  badWarn.length === 0, badWarn);

(async () => {
  const warns = [];
  const origWarn = console.warn;
  const w = await boot(win => {
    win.localStorage.setItem("nw_state", JSON.stringify({ entries: [], settings: { obDone: true, noticeOk: true, age: 30 } }));
  });
  const ev = s => w.eval(s);
  const q = s => w.document.querySelector(s);

  // Runtime warning check: lsSet / lsDel / NetLog / foodVoiceStop emit nw:* warnings with error name only
  const origConsoleWarn = w.console.warn;
  w.console.warn = (...a) => warns.push(a.join(" "));
  ev(`
    const origSet = Storage.prototype.setItem;
    const origDel = Storage.prototype.removeItem;
    Storage.prototype.setItem = () => { const err = new Error("SECRET_HEALTH_VALUE"); err.name = "QuotaExceededError"; throw err; };
    Storage.prototype.removeItem = () => { const err = new Error("SECRET_TOKEN"); err.name = "SecurityError"; throw err; };
    try { lsSet("nw_test", "x"); lsDel("nw_test"); NetLog.clear(); }
    finally { Storage.prototype.setItem = origSet; Storage.prototype.removeItem = origDel; }
    foodVoiceCleanup = () => { throw new TypeError("SECRET_MIC_DATA"); };
    foodVoiceStop();
  `);
  w.console.warn = origConsoleWarn;
  console.warn = origWarn;

  ok("lsSet, lsDel, NetLog.clear and foodVoiceStop warn with nw:* tags and error name only",
    warns.some(s => s.includes("nw:ls-set") && s.includes("QuotaExceededError")) &&
    warns.some(s => s.includes("nw:ls-del") && s.includes("SecurityError")) &&
    warns.some(s => s.includes("nw:netlog-clear") && s.includes("SecurityError")) &&
    warns.some(s => s.includes("nw:voice-cleanup") && s.includes("TypeError")) &&
    warns.every(s => !/SECRET_/.test(s)),
    warns);

  // Defense-in-depth: barcodeMiss escapes HTML tags
  ev(`barcodeMiss("8690526010113", "<img src=x onerror=alert(1)>bad")`);
  const bm = q("#fown .banner");
  ok("barcodeMiss escapes HTML in msg (no injected <img> element)",
    bm && !bm.querySelector("img") && bm.textContent.includes("<img src=x onerror=alert(1)>bad"),
    bm && bm.innerHTML);

  // Defense-in-depth: sheetPortion escapes hint and v
  ev(`sheetPortion(0, { n: "Test", k: 100, p: 10, c: 10, f: 2, u: [["100 g", 100]], my: true, hint: "<svg onload=alert(1)>H", v: "<b>V</b>" })`);
  const sh = q("#sheet");
  ok("sheetPortion escapes curFood.hint and curFood.v",
    sh && !sh.querySelector("svg[onload]") && sh.textContent.includes("<svg onload=alert(1)>H") && sh.textContent.includes("<b>V</b>"));

  // Defense-in-depth: Ex3D.mount escapes primary and secondary muscle names
  const host = w.document.createElement("div");
  w.document.body.appendChild(host);
  w.__ex3dHost = host;
  ev(`Ex3D.mount(window.__ex3dHost, { r: "<img src=x onerror=alert(1)>", sec: ["<script>alert(1)</script>"] })`);
  ok("Ex3D.mount escapes primary and secondary muscle region strings",
    !host.querySelector("img[onerror]") && !host.querySelector("script") &&
    host.textContent.includes("<img src=x onerror=alert(1)>") &&
    host.textContent.includes("<script>alert(1)</script>"),
    host.innerHTML);
  host.remove();

  // Localized OffLib.parse() why message in barcodeFind (no Turkish leak across languages)
  Object.defineProperty(w.navigator, "onLine", { value: true, configurable: true });
  w.fetch = async () => ({
    ok: true,
    json: async () => ({
      status: 1,
      product: {
        code: "8690526010113",
        product_name: "Bad Kcal",
        nutriments: { "energy-kcal_100g": 4400, proteins_100g: 10, carbohydrates_100g: 20, fat_100g: 5 }
      }
    })
  });
  for (const [lang, expected] of [
    ["tr", "Kalori değeri makul değil. Etiketteki değerleri elle yaz."],
    ["en", "The calorie value is not reasonable. Type the values from the label by hand."],
    ["de", "Der Kalorienwert ist nicht plausibel. Gib die Werte vom Etikett manuell ein."],
    ["es", "El valor de calorías no es razonable. Escribe manualmente los valores de la etiqueta."],
    ["fr", "La valeur calorique n'est pas plausible. Saisissez à la main les valeurs de l'étiquette."],
    ["pt", "O valor de calorias não é razoável. Digite manualmente os valores do rótulo."],
    ["ar", "قيمة السعرات غير منطقية. أدخل القيم من الملصق يدويًا."]
  ]) {
    ev(`T.use(${JSON.stringify(lang)}); sheetFood();`);
    await ev(`barcodeFind("8690526010113")`);
    await flush();
    const txt = q("#fown .banner")?.textContent?.trim() || "";
    ok(`barcodeFind translates OffLib why message in ${lang}`,
      txt === expected && ev("T.missing()").length === 0,
      { txt, missing: ev("T.missing()") });
  }

  finish();
})();
