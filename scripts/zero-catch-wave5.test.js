"use strict";
/* Wave 5 regression test: zero empty catch blocks across www/ (excluding vendor/) and safe backupui/pulselib/recipeurl warning handling. */
const fs = require("fs");
const path = require("path");
const { ok, finish } = require("./ok");
const { boot } = require("./html");
const RecipeUrlLib = require("../www/modules/nutrition/recipeurl.js");
const PulseLib = require("../www/modules/pulse/pulselib.js");

const ROOT = path.join(__dirname, "..");

function walkJs(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === "vendor") continue;
      out.push(...walkJs(p));
    } else if (e.name.endsWith(".js")) {
      out.push(p);
    }
  }
  return out;
}

const emptyCatchRe = /(?:catch\s*(?:\([^)]*\))?\s*\{\s*(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/|\s)*\}|\.catch\s*\(\s*(?:\(\s*\)|[a-zA-Z_$][\w$]*)\s*=>\s*\{\s*\}\s*\))/g;

const files = walkJs(path.join(ROOT, "www"));
const hits = [];
for (const f of files) {
  const src = fs.readFileSync(f, "utf8");
  let m;
  while ((m = emptyCatchRe.exec(src))) {
    const line = src.slice(0, m.index).split("\n").length;
    hits.push(`${path.relative(ROOT, f)}:${line} ${m[0]}`);
  }
}
ok("zero empty catch blocks across www/ (excluding vendor/)", files.length > 50 && hits.length === 0, hits);

const wave5Files = [
  "www/modules/data/backupui.js",
  "www/modules/data/lockui.js",
  "www/modules/gym/formcheckui.js",
  "www/modules/gym/gym.js",
  "www/modules/labs/labui.js",
  "www/modules/log/quickui.js",
  "www/modules/motion/motionui.js",
  "www/modules/nutrition/ocrui.js",
  "www/modules/nutrition/recipeurl.js",
  "www/modules/pulse/hcui.js",
  "www/modules/pulse/pulselib.js",
  "www/modules/pulse/pulseui.js"
];
const missingWarn = wave5Files.filter(f => {
  const src = fs.readFileSync(path.join(ROOT, f), "utf8");
  return !/console\.warn\("nw:[a-z0-9-]+",e\?\.name\|\|"err"\)/.test(src);
});
ok("all 12 wave5 files use PII-free console.warn(\"nw:<ctx>\", e?.name||\"err\")", missingWarn.length === 0, missingWarn);

(async () => {
  /* 1. recipeurl.js warns with error name only on malformed JSON-LD */
  const origWarn = console.warn;
  const rWarns = [];
  console.warn = (...a) => rWarns.push(a);
  let rRes;
  try {
    rRes = RecipeUrlLib.parseHtml('<script type="application/ld+json">{bad-secret-url</script>');
  } finally {
    console.warn = origWarn;
  }
  ok("recipeurl: malformed JSON-LD returns null and logs PII-free nw:recipe-jsonld",
    rRes === null &&
    rWarns.length === 1 &&
    rWarns[0][0] === "nw:recipe-jsonld" &&
    rWarns[0][1] === "SyntaxError" &&
    !JSON.stringify(rWarns).includes("secret-url"), rWarns);

  /* 2. pulselib.js warns with error name only across stop/enumerate/open failures */
  const pWarns = [];
  console.warn = (...a) => pWarns.push(a);
  let pRes;
  try {
    const mkErr = (name, msg) => { const e = new Error(msg); e.name = name; return e; };
    const mkTrack = (id, torch) => ({
      getCapabilities: () => ({ torch }),
      getSettings: () => ({ deviceId: id }),
      stop: () => { throw mkErr("InvalidStateError", "stop-secret-" + id); }
    });
    const mkStream = id => { const t = mkTrack(id, false); return { getVideoTracks: () => [t], getTracks: () => [t] }; };
    const md = {
      enumerateDevices: async () => { throw mkErr("NotReadableError", "enum-secret"); },
      getUserMedia: async () => mkStream("cam0")
    };
    const origSetTimeout = global.setTimeout;
    global.setTimeout = fn => origSetTimeout(fn, 0);
    try {
      pRes = await PulseLib.pickTorchCamera(md, {});
    } finally {
      global.setTimeout = origSetTimeout;
    }
    const md2 = {
      enumerateDevices: async () => [{ kind: "videoinput", deviceId: "cam-secret-1", label: "Back 2" }],
      getUserMedia: async c => {
        if (c.video && c.video.deviceId) throw mkErr("OverconstrainedError", "open-secret");
        return mkStream("cam0");
      }
    };
    global.setTimeout = fn => origSetTimeout(fn, 0);
    try {
      await PulseLib.pickTorchCamera(md2, {});
    } finally {
      global.setTimeout = origSetTimeout;
    }
  } finally {
    console.warn = origWarn;
  }
  const pTags = pWarns.map(x => x[0]);
  ok("pulselib: camera error paths log PII-free warnings",
    pRes && pRes.noTorch === true &&
    pTags.includes("nw:pulse-enum") &&
    pTags.includes("nw:pulse-track-stop") &&
    pTags.includes("nw:pulse-cam-open") &&
    !JSON.stringify(pWarns).includes("secret"), pWarns);

  /* 3. backupui.js: bkRemember/bkRemembered/bkSend/abOff/abBoot/abRun recovery */
  const w = await boot();
  const ev = s => w.eval(s);
  const q = sel => w.document.querySelector(sel);

  ev(`
    window.__warns=[];
    window.__ow=console.warn;
    console.warn=(...a)=>window.__warns.push(a);
    window.__toasts=[];
    window.__ot=toast;
    toast=m=>{window.__toasts.push(String(m));window.__ot(m)};
    window.__failKvEnc=true;
    window.__failKvDec=true;
    window.__failBfStatus=true;
    window.__failBfClear=true;
    window.__failBfWrite=true;
    window.__failBfRemove=true;
    window.__bfWrites=0;
    window.__mkErr=(n,m)=>{const e=new Error(m);e.name=n;return e};
    window.__origCap=window.Capacitor;
    window.Capacitor={
      isNativePlatform:()=>true,
      getPlatform:()=>"android",
      Plugins:{
        KeyVault:{
          encrypt:async()=>{if(window.__failKvEnc)throw window.__mkErr("SecurityError","pw-secret-123");return {data:"enc-pw"}},
          decrypt:async()=>{if(window.__failKvDec)throw window.__mkErr("InvalidAccessError","dec-secret-456");return {text:"mavi bulut 7"}}
        },
        BackupFolder:{
          status:async()=>{if(window.__failBfStatus)throw window.__mkErr("IOError","status-secret");return {name:"Yedekler"}},
          clear:async()=>{if(window.__failBfClear)throw window.__mkErr("IOError","clear-secret")},
          write:async()=>{window.__bfWrites++;if(window.__failBfWrite)throw window.__mkErr("QuotaError","write-secret");return {names:["neowell-oto-2026-12-25.json","neowell-oto-2026-12-18.json","neowell-oto-2026-12-11.json","neowell-oto-2026-12-04.json","neowell-oto-2026-01-01.json"]}},
          remove:async()=>{if(window.__failBfRemove)throw window.__mkErr("IOError","remove-secret")}
        }
      }
    };
    S=structuredClone(DEF);
    S.settings.obDone=true;
    S.settings.autoBk=true;
    S.settings.lastAutoBk="";
    lsSet(BKPW_LS,"cipher");
  `);

  const remRes = await ev(`bkRemember("mavi bulut 7")`);
  const remdRes = await ev(`bkRemembered()`);
  await ev(`abOff()`);
  ev(`S.settings.autoBk=true`);
  await ev(`abBoot()`);
  const errAfterFail = ev(`abErr`);
  const warnsAfterFail = ev(`window.__warns.slice()`);
  const toastsAfterFail = ev(`window.__toasts.slice()`);

  ok("backupui: bkRemember, bkRemembered, abOff, abBoot, abRun log PII-free warnings",
    remRes === false &&
    remdRes === null &&
    errAfterFail.length > 0 &&
    ["nw:bk-remember", "nw:bk-remembered", "nw:ab-clear", "nw:ab-status", "nw:ab-run"].every(tag => warnsAfterFail.some(x => x[0] === tag)) &&
    !JSON.stringify(warnsAfterFail).includes("secret") &&
    !JSON.stringify(warnsAfterFail).includes("mavi bulut"), { remRes, remdRes, errAfterFail, warnsAfterFail });

  /* Retry while still failing must not spam toast */
  await ev(`abRun()`);
  ok("backupui: repeated abRun failure does not spam duplicate toasts",
    ev(`window.__toasts.length`) === toastsAfterFail.length, ev(`window.__toasts`));

  /* Retry after issue is resolved clears abErr and removes alert from abHtml() */
  ev(`window.__failKvDec=false;window.__failBfWrite=false;window.__failBfRemove=true;window.__origEncrypt=BackupLib.encrypt;BackupLib.encrypt=async()=>({ok:1});`);
  await ev(`abRun()`);
  ok("backupui: successful abRun retry clears abErr, updates lastAutoBk, and logs prune warning",
    ev(`abErr`) === "" &&
    ev(`S.settings.lastAutoBk`) === ev(`dayKey()`) &&
    !ev(`abHtml()`).includes('role="alert"') &&
    ev(`window.__warns.some(x=>x[0]==="nw:ab-prune")`),
    { abErr: ev(`abErr`), lastAutoBk: ev(`S.settings.lastAutoBk`), warns: ev(`window.__warns`) });

  /* bkSend with remember=true and failing KeyVault warns user using existing translated strings */
  ev(`
    window.__toasts=[];
    lsDel(BKPW_LS);
    window.__origSF=shareFile;
    shareFile=async()=>true;
    T.use("en");
    T.missing();
    window.__failKvEnc=true;
    openSheet('<input id="bkp1" value="mavi bulut 7"><input id="bkp2" value="mavi bulut 7"><input type="checkbox" id="bkrem" checked>');
  `);
  await ev(`bkSend()`);
  const bkToast = ev(`window.__toasts[window.__toasts.length-1] || ""`);
  ok("backupui: bkSend warns when bkRemember fails and has zero missing EN keys",
    bkToast.includes("The password could not be stored on this phone") &&
    ev(`T.missing().length`) === 0, { bkToast, missing: ev(`T.missing()`) });

  ev(`BackupLib.encrypt=window.__origEncrypt;console.warn=window.__ow;toast=window.__ot;shareFile=window.__origSF;window.Capacitor=window.__origCap;closeSheet();`);
  finish();
})();
