"use strict";
/* Regression tests for NeoWell Wave 3 exercise catalog & visual quality fixes. */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { ok, finish } = require("./ok");
const { boot } = require("./html");

const root = path.join(__dirname, "..");
const read = p => fs.readFileSync(path.join(root, p), "utf8");

(async () => {
  // 1. Catalog / metadata checks (exlib + ex-global + ex-real873 + balance + ex3d)
  {
    const ctx = { console };
    vm.createContext(ctx);
    for (const f of [
      "www/modules/gym/exlib.js",
      "www/modules/gym/musclemap.js",
      "www/modules/gym/ex-global.js",
      "www/modules/gym/ex-real873.js",
      "www/modules/gym/balance.js",
      "www/modules/gym/ex3d.js"
    ]) {
      vm.runInContext(read(f), ctx);
    }
    const { EXDB, EX_GLOBAL, EX_REAL873, Ex3D } = vm.runInContext("({EXDB, EX_GLOBAL, EX_REAL873, Ex3D})", ctx);

    // ex-real873 count, IDs, missing st, cleaned TR titles, equipment, uniqueness
    const fdItems = EXDB.filter(e => e.id.startsWith("fd_"));
    const noSt = fdItems.filter(e => !Array.isArray(e.st) || e.st.length === 0);
    const nameCounts = new Map();
    for (const e of EXDB) nameCounts.set(e.n, (nameCounts.get(e.n) || 0) + 1);
    const dupTr = [...nameCounts.entries()].filter(([, c]) => c > 1);
    ok("ex-real873 keeps 511 records (879 total EXDB) with zero missing st arrays and zero duplicate TR names",
      EX_REAL873.count === 511 && EXDB.length === 879 && noSt.length === 0 && dupTr.length === 0,
      { count: EX_REAL873.count, total: EXDB.length, noSt: noSt.map(x => x.id), dupTr });

    const byId = id => EXDB.find(e => e.id === id);
    ok("ex-real873 missing st records (fd_iron_cross, fd_side_bridge, fd_side_jackknife) now have multi-step instructions",
      ["fd_iron_cross", "fd_side_bridge", "fd_side_jackknife"].every(id => byId(id).st.length >= 3));

    const badPatterns = /\bThe\b|\boff of\b|üzerinde The|ile The|ile Blocks|ile Bands|Omuz Omuz| - ile | - üzerinde /i;
    const leftoverBad = fdItems.filter(e => badPatterns.test(e.n) && e.n !== e.en);
    ok("ex-real873 broken mixed TR/EN machine translations are cleaned",
      leftoverBad.length === 0 &&
      byId("fd_ankle_on_the_knee").n === "Diz üstü ayak bileği esnetme" &&
      byId("fd_calf_machine_shoulder_shrug").n === "Baldır makinesinde omuz silkme" &&
      byId("fd_close_grip_push_up_off_of_a").q === "Ev tipi",
      leftoverBad.map(e => `${e.id}: ${e.n}`));

    // ex-global comment, EN completeness, bicep/tricep matching
    const exGlobalSrc = read("www/modules/gym/ex-global.js");
    ok("ex-global.js comment references 360-exercise library instead of stale 324",
      exGlobalSrc.includes("360-exercise library") && !exGlobalSrc.includes("324-exercise library"));

    const missingEn = EXDB.filter(e => !e.id.startsWith("fd_") && !EX_GLOBAL.EN[e.id]);
    const core13 = ["squat", "legpress", "rdl", "legcurl", "legext", "calf", "bench", "incdb", "tri", "lat", "pulldown", "curl", "crunch"];
    ok("EX_GLOBAL.EN covers all non-fd exercises including all 13 CORE_EX",
      missingEn.length === 0 && core13.every(id => !!EX_GLOBAL.EN[id]),
      missingEn.map(e => e.id));

    ok("EX_GLOBAL.matches('bicep') matches Turkish Biseps records and 'tricep' matches Triseps records",
      EX_GLOBAL.matches({ id: "bbcurl", n: "Halter curl", r: "Biseps", g: "Kol" }, "bicep") &&
      EX_GLOBAL.matches({ id: "bbcurl", n: "Halter curl", r: "Biseps", g: "Kol" }, "biceps") &&
      EX_GLOBAL.matches({ id: "bbcurl", n: "Halter curl", r: "Biseps", g: "Kol" }, "biseps") &&
      EX_GLOBAL.matches({ id: "tri", n: "Triceps pushdown", r: "Triseps", g: "İtiş" }, "tricep") &&
      EX_GLOBAL.matches({ id: "tri", n: "Triceps pushdown", r: "Triseps", g: "İtiş" }, "triseps"));

    // kbhalo & kboverhead zero broken refs
    ok("kbhalo and kboverhead keep im=0 and do not match a broken photo or moveKey",
      byId("kbhalo").im === 0 && byId("kboverhead").im === 0 &&
      Ex3D.moveKey(byId("kbhalo")) === null && Ex3D.moveKey(byId("kboverhead")) === null);

    // pushupclose & pushuptri preserved
    ok("pushupclose and pushuptri IDs are preserved in EXDB",
      !!byId("pushupclose") && !!byId("pushuptri"));

    // Ex3D plank static config
    ok("Ex3D keeps plank moveKey and marks plank as static frame 1",
      Ex3D.moveKey(byId("plank")) === "plank" && Ex3D.STATIC_MV.plank === 1);
  }

  // 2. DOM / UI checks (exui.js & ex3d.js) in full booted app
  {
    const w = await boot();
    const ev = s => w.eval(s);
    const q = s => w.document.querySelector(s);

    // bike: no ex/bike/*.webp, clean FigLib SVG + 3D body
    ev(`T.use('tr'); exSheet('bike')`);
    const bikeHtml = q("#sheet").innerHTML;
    ok("bike detail sheet hides broken saddle/helmet photos and shows FigLib + 3D body",
      !bikeHtml.includes("ex/bike/") && bikeHtml.includes("exfig") && bikeHtml.includes("ex3d-body"),
      bikeHtml.slice(0, 260));

    // frozen animations (hamcalfstretch, revrow, seatedhamstretch): static single frame 0, no .b flip
    for (const id of ["hamcalfstretch", "revrow", "seatedhamstretch"]) {
      const html = ev(`exPhotoHtml(gEx(${JSON.stringify(id)}))`);
      ok(`${id}: exPhotoHtml uses single static 0.webp frame (no flip animation)`,
        html.includes("exph-static") && html.includes(`ex/${id}/0.webp`) && !html.includes(`ex/${id}/1.webp`) && !html.includes('class="b"'),
        html);
    }
    ev(`T.use('tr'); exSheet('seatedhamstretch')`);
    const shHtml = q("#sheet").innerHTML;
    ok("seatedhamstretch detail sheet renders static single frame without .b animation",
      shHtml.includes("exph-static") && shHtml.includes("ex/seatedhamstretch/0.webp") && !shHtml.includes("ex/seatedhamstretch/1.webp"));

    // quadstretch: static frame 1 only (never hamstring frame 0)
    ev(`T.use('tr'); exSheet('quadstretch')`);
    const qsHtml = q("#sheet").innerHTML;
    ok("quadstretch detail sheet shows only its own 1.webp statically (never wrong 0.webp)",
      qsHtml.includes("exph-static") && qsHtml.includes("ex/quadstretch/1.webp") && !qsHtml.includes("ex/quadstretch/0.webp") && !qsHtml.includes('class="b"'));

    // pushupclose & pushuptri: clean fallback on duplicate photo + shared-pose note
    const ptPhoto = ev(`exPhotoHtml(gEx('pushuptri'))`);
    ok("pushuptri exPhotoHtml falls back to FigLib SVG instead of duplicate pushupclose photos",
      !ptPhoto.includes("ex/pushuptri/") && ptPhoto.includes("exfig") && ptPhoto.includes("<svg"));

    ev(`T.use('tr'); exSheet('pushupclose')`);
    const pcNoteTr = q("#sheet").textContent;
    ev(`T.use('tr'); exSheet('pushuptri')`);
    const ptNoteTr = q("#sheet").textContent;
    ev(`T.use('en'); exSheet('pushuptri')`);
    const ptNoteEn = q("#sheet").textContent;
    ok("pushupclose and pushuptri show localized variation notes in TR and EN without missing i18n keys",
      pcNoteTr.includes("dar konumlandırılır") &&
      ptNoteTr.includes("elmas biçiminde") &&
      ptNoteEn.includes("diamond shape") &&
      ev("T.missing().length") === 0,
      { missing: ev("T.missing()") });

    // plank: Ex3D shows only plank-1.webp statically (never knees-down plank-0.webp)
    ev(`T.use('tr'); exSheet('plank')`);
    const plHtml = q("#ex3d").innerHTML;
    ok("plank 3D viewer renders static plank-1.webp only (no plank-0.webp, no scrubber, no play button)",
      plHtml.includes("ex3d-mv-static") &&
      plHtml.includes("ex3d/mv/plank-1.webp") &&
      !plHtml.includes("ex3d/mv/plank-0.webp") &&
      !plHtml.includes("ex3d-rng") &&
      !plHtml.includes('data-e3="play"'),
      plHtml.slice(0, 320));

    // kbhalo & kboverhead: no broken <img> tags
    for (const id of ["kbhalo", "kboverhead"]) {
      const html = ev(`exPhotoHtml(gEx(${JSON.stringify(id)}))`);
      ok(`${id}: exPhotoHtml returns empty string (no broken image path)`, html === "", html);
    }
  }

  finish();
})();
