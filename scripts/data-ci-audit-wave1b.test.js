"use strict";
/* Wave 1B regression tests: store-listing.md, healthreport.js, historyui.js, backuplib.js, privacyui.js, billingui.js, and apk.yml. */
const fs = require("fs");
const path = require("path");
const { ok, finish } = require("./ok");
const { boot, flush } = require("./html");
const BackupLib = require("../www/modules/data/backuplib.js");
const HealthReport = require("../www/modules/data/healthreport.js");

const root = path.join(__dirname, "..");

/* 1. docs/store-listing.md */
const md = fs.readFileSync(path.join(root, "docs/store-listing.md"), "utf8");
const titleRe = /^\*\*(?:Uygulama adı|App name|Nombre|App-Name|Nom de l'application|Nome|اسم التطبيق) \((\d+)\/30\)\s*:?\*\*\s*:?\s*(.+)$/gm;
const titles = [];
let tm;
while ((tm = titleRe.exec(md))) titles.push({ label: +tm[1], actual: [...tm[2].trim()].length, text: tm[2].trim() });
ok("store-listing: all 7 titles exist, match their labels, and are <= 30 chars",
  titles.length === 7 && titles.every(t => t.actual <= 30 && t.actual === t.label), titles);

const mdLines = md.split(/\r?\n/);
const shorts = [];
for (let i = 0; i < mdLines.length; i++) {
  const sm = mdLines[i].match(/\((\d+)\/80\)/);
  if (sm) {
    const txt = (mdLines[i + 1] || "").trim();
    shorts.push({ label: +sm[1], actual: [...txt].length, text: txt });
  }
}
ok("store-listing: all 7 short descriptions match their labels and are <= 80 chars",
  shorts.length === 7 && shorts.every(s => s.actual <= 80 && s.actual === s.label), shorts);

const bannedMeta = /\b(free|no ads|ad-free|ücretsiz|reklamsız|best|#1)\b/i;
ok("store-listing: titles and short descriptions respect Play metadata rule",
  [...titles, ...shorts].every(x => !bannedMeta.test(x.text)));

ok("store-listing: updated counts and key features appear in all 7 language sections",
  ["949", "879", "23", "7", "3D", "PPG", "CSV/JSON/FHIR"].every(tok => md.includes(tok)) &&
  (md.match(/949/g) || []).length >= 8 &&
  (md.match(/879/g) || []).length >= 8 &&
  (md.match(/23/g) || []).length >= 8);

/* 2. backuplib.js */
ok("backuplib: pwCheck trims whitespace and rejects sequential or null passwords",
  ["  12345678", "  12345678  ", "  1234567890", "  password  ", "  123password", "123456789a", "987654321a", "abcdefghij", null, undefined].every(p => BackupLib.pwCheck(p) !== "") &&
  BackupLib.pwCheck("mavi bulut 7") === "" &&
  BackupLib.pwCheck("kedi-masa-1905") === "");

(async () => {
  const env = await BackupLib.encrypt({ ok: 1 }, "mavi bulut 7");
  ok("backuplib: wellFormed accepts valid v1 envelope and rejects missing/bad neowell, enc, or iter",
    BackupLib.wellFormed(env) &&
    !BackupLib.wellFormed({ ...env, neowell: 0 }) &&
    !BackupLib.wellFormed({ ...env, neowell: 2 }) &&
    !BackupLib.wellFormed({ ...env, enc: "other" }) &&
    !BackupLib.wellFormed({ ...env, iter: 100000.5 }) &&
    !BackupLib.wellFormed({ ...env, iter: 50000 }) &&
    !BackupLib.wellFormed({ ...env, salt: "a" }));

  const rej = async (e, msg) => BackupLib.decrypt(e, "mavi bulut 7").then(() => false, err => err && err.message === msg);
  ok("backuplib: decrypt rejects non-v1 neowell and non-integer iter",
    await rej({ ...env, neowell: 2 }, "version") &&
    await rej({ ...env, neowell: 0 }, "format") &&
    await rej({ ...env, neowell: "1" }, "format") &&
    await rej({ ...env, neowell: undefined }, "format") &&
    await rej({ ...env, iter: 100000.5 }, "format") &&
    await rej({ ...env, iter: "600000" }, "format"));

  ok("backuplib: sharedFile preserves image/png MIME type",
    BackupLib.sharedFile({ file: { name: "neowell-30d-2026-12-25.png", mime: "image/png", utf8: false, data: "iVBORw0KGgo=" } }).mime === "image/png");

  /* 3. healthreport.js */
  const s = HealthReport.summarize({
    day: "2026-12-17",
    glucose: [
      { day: "2026-12-14", g: 98 },
      { day: "2026-12-15", g: 195 },
      { day: "2026-12-16", g: 105 },
      { day: "2026-12-16", g: 112 }
    ]
  });
  ok("healthreport: summarize provides descriptive min/max and preserves API tir",
    s.glucose.min === 98 && s.glucose.max === 195 && s.glucose.tir === 75, s.glucose);

  /* 4. .github/workflows/apk.yml */
  const yml = fs.readFileSync(path.join(root, ".github/workflows/apk.yml"), "utf8");
  const checkouts = yml.match(/- uses: actions\/checkout@[^\n]+/g) || [];
  const persists = yml.match(/persist-credentials:\s*false/g) || [];
  ok("apk.yml: all 4 checkout steps disable persist-credentials",
    checkouts.length === 4 && persists.length === 4, { checkouts: checkouts.length, persists: persists.length });

  const releaseBlock = yml.slice(yml.indexOf("\n  release:"));
  ok("apk.yml: release job verifies build-artifact-sha256.txt",
    /sha256sum -c build-artifact-sha256\.txt/.test(releaseBlock));

  /* 5. billingui.js static check (no empty catch blocks) */
  const billingSrc = fs.readFileSync(path.join(root, "www/modules/billing/billingui.js"), "utf8");
  ok("billingui: contains no empty catch blocks",
    !/catch\s*(\([^)]*\))?\s*\{\s*\}/.test(billingSrc));

  /* 6. DOM integration tests: healthreport, historyui, privacyui, billingui */
  const w = await boot();
  const ev = code => w.eval(code);
  const q = sel => w.document.querySelector(sel);

  /* healthreport open() & renderCanvas() & sealOut routing */
  ev(`S=structuredClone(DEF);S.settings.obDone=true;S.settings.sealOut=true;S.vitals=[{id:1,day:dayKey(),time:"08:00",k:"s",g:100,ctx:"acl"},{id:2,day:dayKey(),time:"12:00",k:"s",g:200,ctx:"tok"}];`);
  ev(`window.__hrTexts=[];const origCv=document.createElement.bind(document);window.__hrOrigCv=origCv;
      document.createElement=t=>{const el=origCv(t);if(t==="canvas"){el.getContext=()=>({fillRect(){},strokeRect(){},fillText(x){window.__hrTexts.push(String(x))}});el.toDataURL=()=>"data:image/png;base64,iVBORw0KGgo="}return el};
      window.__hrPlain=0;window.__hrSealed=null;
      const origSF=shareFile,origSS=shareFileSealed;window.__origSF=origSF;window.__origSS=origSS;
      shareFile=()=>{window.__hrPlain++;return Promise.resolve(true)};
      shareFileSealed=(n,t,m,d,u)=>{window.__hrSealed={n,t,m,u};return Promise.resolve(true)};
      HealthReport.open();`);
  const hrHtml = q("#sheet").textContent;
  ok("healthreport: open() omits TIR threshold and shows descriptive min-max",
    !/TIR/.test(hrHtml) && /100/.test(hrHtml) && /200/.test(hrHtml) && /Kan şekeri/.test(hrHtml), hrHtml);
  q("#hrshare").click();
  await flush();
  const hrTexts = ev("window.__hrTexts.join(' | ')");
  const hrPlain = ev("window.__hrPlain");
  const hrSealed = ev("window.__hrSealed");
  ok("healthreport: PNG omits TIR threshold and routes share through shareOut (sealOut=true uses shareFileSealed with image/png)",
    !/TIR/.test(hrTexts) && /100/.test(hrTexts) && /200/.test(hrTexts) &&
    hrPlain === 0 && hrSealed && hrSealed.m === "image/png" && hrSealed.u === false, { hrTexts, hrPlain, hrSealed });
  ev(`document.createElement=window.__hrOrigCv;shareFile=window.__origSF;shareFileSealed=window.__origSS;closeSheet();`);

  /* historyui: hgTxt(esc) order & hgExport formula sanitization, BOM, sealOut */
  ev(`S=structuredClone(DEF);S.settings.obDone=true;S.settings.hideNums=true;
      S.entries=[{id:1,day:dayKey(),time:"09:00",type:"food",v:300,text:"Ali'nin 100'lük =SUM(A1) <img src=x>"}];
      hg={seg:"search",ym:null,q:"ali",focus:null,type:"",from:"",to:""};tab="history";render();`);
  const resHtml = q("#hgres").innerHTML;
  const resTxt = q("#hgres").textContent;
  ok("historyui: hideNums masks numbers without corrupting escaped apostrophes or XSS",
    !/&#•••;/.test(resHtml) && !/&#•••;/.test(resTxt) && /Ali'nin •••'lük/.test(resTxt) && !q("#hgres img"), { resHtml, resTxt });

  ev(`S.entries=[
        {id:1,day:dayKey(),time:"09:00",type:"note",v:null,text:"=cmd|' /C calc'!A0"},
        {id:2,day:dayKey(),time:"09:01",type:"note",v:null,text:"  +1+1 cmd"},
        {id:3,day:dayKey(),time:"09:02",type:"note",v:null,text:"@SUM(1+1) cmd"},
        {id:4,day:dayKey(),time:"09:03",type:"note",v:null,text:"-2+3 cmd"},
        {id:5,day:dayKey(),time:"09:04",type:"note",v:null,text:"\\tcmd"},
        {id:6,day:dayKey(),time:"09:05",type:"note",v:null,text:"\\rcmd"}
      ];
      hg.q="cmd";window.__hgOut=null;window.__hgSealed=null;
      S.settings.sealOut=false;
      shareFile=(n,t,m,d,u)=>{window.__hgOut={n,t,m,d,u};return Promise.resolve(true)};
      shareFileSealed=(n,t,m,d,u)=>{window.__hgSealed={n,t,m,d,u};return Promise.resolve(true)};
      hgExport();`);
  const hgOut = ev("window.__hgOut");
  ok("historyui: hgExport routes through shareOut with BOM, text/csv, and formula prefix sanitization",
    hgOut && hgOut.m === "text/csv" && hgOut.u === true && hgOut.d.startsWith("\uFEFF") &&
    hgOut.d.includes("'=cmd") &&
    hgOut.d.includes("'  +1+1 cmd") &&
    hgOut.d.includes("'@SUM(1+1) cmd") &&
    hgOut.d.includes("'-2+3 cmd") &&
    hgOut.d.includes("'\tcmd") &&
    hgOut.d.includes("'\rcmd"), hgOut);
  ev(`window.__hgOut=null;window.__hgSealed=null;S.settings.sealOut=true;hgExport();`);
  ok("historyui: hgExport seals CSV when sealOut=true",
    ev("window.__hgOut===null&&!!window.__hgSealed&&window.__hgSealed.m==='text/csv'"));
  ev(`shareFile=window.__origSF;shareFileSealed=window.__origSS;`);

  /* privacyui: pvDeleteDo calls cacheClean only on success */
  ev(`window.__cc=0;window.cacheClean=async()=>{window.__cc++};`);
  ev(`pvDeleteDo("Notlar",()=>false);`);
  await flush();
  const ccFalse = ev("window.__cc");
  ev(`pvDeleteDo("Notlar",()=>true);`);
  await flush();
  const ccTrue = ev("window.__cc");
  ok("privacyui: pvDeleteDo calls cacheClean after deletion succeeds",
    ccFalse === 0 && ccTrue === 1, { ccFalse, ccTrue });

  /* billingui: empty products list does not stick; invalid SKU never shows success toast; sync resets timestamp on error */
  ev(`S=structuredClone(DEF);S.settings.obDone=true;S.settings.plusSku="";
      pbItems=null;pbBusy=false;pbLastSync=0;window.__pCalls=0;window.__warns=[];
      const ow=console.warn;console.warn=(...a)=>window.__warns.push(a.join(" "));window.__ow=ow;
      window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>"android",Plugins:{PlayBilling:{
        status:async()=>{throw new Error("net")},
        products:async()=>{window.__pCalls++;return {available:true,items:window.__pCalls===1?[]:[{sku:"neowell_plus_yearly",type:"subs",price:"$19.99"}]}},
        purchase:async()=>({ok:true,sku:"evil_sku"})
      }}};`);
  await ev(`billingSync(true)`);
  ok("billingui: billingSync logs warning and resets pbLastSync on error",
    ev("pbLastSync") === 0 && ev("window.__warns.some(x=>x.includes('billingSync'))"));
  await ev(`billingOpen()`);
  ok("billingui: empty Play items list is not cached permanently",
    ev("pbItems") === null);
  await ev(`billingOpen()`);
  ok("billingui: subsequent billingOpen retries and loads items",
    ev("Array.isArray(pbItems)&&pbItems.length===1&&window.__pCalls===2"));
  await ev(`billingBuy("evil_sku","subs")`);
  ok("billingui: invalid SKU does not activate Plus or show success toast",
    ev("S.settings.plusSku") === "" &&
    !/etkinleştirildi|activated/i.test(q("#tmsg").textContent) &&
    ev("window.__warns.some(x=>x.includes('invalid sku'))"), q("#tmsg").textContent);
  ev(`console.warn=window.__ow;`);

  finish();
})();
