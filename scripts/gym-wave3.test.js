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

    // kbhalo & kboverhead now have clean studio 2-frame animations (Wave 14)
    ok("kbhalo and kboverhead have im=2 and do not match a broken moveKey",
      byId("kbhalo").im === 2 && byId("kboverhead").im === 2 &&
      Ex3D.moveKey(byId("kbhalo")) === null && Ex3D.moveKey(byId("kboverhead")) === null);

    // pushupclose & pushuptri preserved
    ok("pushupclose and pushuptri IDs are preserved in EXDB",
      !!byId("pushupclose") && !!byId("pushuptri"));

    // Ex3D plank verified 2-phase animation config
    ok("Ex3D keeps plank moveKey and enables verified 2-frame animation (plank-0 replaced)",
      Ex3D.moveKey(byId("plank")) === "plank" && !Ex3D.STATIC_MV.plank);
  }

  // 2. DOM / UI checks (exui.js & ex3d.js) in full booted app
  {
    const w = await boot();
    const ev = s => w.eval(s);
    const q = s => w.document.querySelector(s);

    // bike: replaced with matched 2-phase cycling photos (0.webp !== 1.webp)
    const bike0 = fs.readFileSync(path.join(root, "www/ex/bike/0.webp"));
    const bike1 = fs.readFileSync(path.join(root, "www/ex/bike/1.webp"));
    ev(`T.use('tr'); exSheet('bike')`);
    const bikeHtml = q("#sheet").innerHTML;
    ok("bike uses verified distinct 2-frame cycling photos and renders animated exph",
      !bike0.equals(bike1) && bikeHtml.includes("ex/bike/0.webp") && bikeHtml.includes("ex/bike/1.webp") && bikeHtml.includes('class="b"'),
      bikeHtml.slice(0, 260));

    // revrow: replaced with matched 2-phase barbell row photos (0.webp !== 1.webp)
    const rev0 = fs.readFileSync(path.join(root, "www/ex/revrow/0.webp"));
    const rev1 = fs.readFileSync(path.join(root, "www/ex/revrow/1.webp"));
    const revHtml = ev(`exPhotoHtml(gEx('revrow'))`);
    ok("revrow uses verified distinct 2-frame row photos with .b animation",
      !rev0.equals(rev1) && revHtml.includes("ex/revrow/0.webp") && revHtml.includes("ex/revrow/1.webp") && revHtml.includes('class="b"'),
      revHtml);

    // hamcalfstretch: verified matched 0.webp (start) and 1.webp (deep peak stretch, front heel grounded)
    const hcHtml = ev(`exPhotoHtml(gEx('hamcalfstretch'))`);
    ok("hamcalfstretch: exPhotoHtml renders matched two-frame animation (0.webp + 1.webp)",
      !hcHtml.includes("exph-static") && hcHtml.includes("ex/hamcalfstretch/0.webp") && hcHtml.includes("ex/hamcalfstretch/1.webp") && hcHtml.includes('class="b"'),
      hcHtml);

    // seatedhamstretch: verified matched 0.webp (start) and 1.webp (deeper forward hinge)
    const shPhoto = ev(`exPhotoHtml(gEx('seatedhamstretch'))`);
    ok("seatedhamstretch: exPhotoHtml renders matched two-frame animation (0.webp + 1.webp)",
      !shPhoto.includes("exph-static") && shPhoto.includes("ex/seatedhamstretch/0.webp") && shPhoto.includes("ex/seatedhamstretch/1.webp") && shPhoto.includes('class="b"'),
      shPhoto);
    ev(`T.use('tr'); exSheet('seatedhamstretch')`);
    const shHtml = q("#sheet").innerHTML;
    ok("seatedhamstretch detail sheet renders matched two-frame animation with .b frame",
      !shHtml.includes("exph-static") && shHtml.includes("ex/seatedhamstretch/0.webp") && shHtml.includes("ex/seatedhamstretch/1.webp"));

    // quadstretch: verified matched 0.webp (neutral side-lying start) and 1.webp (pulled stretch)
    ev(`T.use('tr'); exSheet('quadstretch')`);
    const qsHtml = q("#sheet").innerHTML;
    ok("quadstretch detail sheet renders matched two-frame animation (0.webp + 1.webp)",
      !qsHtml.includes("exph-static") && qsHtml.includes("ex/quadstretch/0.webp") && qsHtml.includes("ex/quadstretch/1.webp") && qsHtml.includes('class="b"'));

    // pushuptri: verified matched watermark-free diamond push-up pair (0.webp + 1.webp)
    const ptPhoto = ev(`exPhotoHtml(gEx('pushuptri'))`);
    ok("pushuptri exPhotoHtml renders matched watermark-free two-frame diamond push-up animation",
      !ptPhoto.includes("exph-static") && ptPhoto.includes("ex/pushuptri/0.webp") && ptPhoto.includes("ex/pushuptri/1.webp") && ptPhoto.includes('class="b"'));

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

    // plank: Ex3D now renders verified 2-phase plank animation (distinct plank-0.webp & plank-1.webp)
    const pl0 = fs.readFileSync(path.join(root, "www/ex3d/mv/plank-0.webp"));
    const pl1 = fs.readFileSync(path.join(root, "www/ex3d/mv/plank-1.webp"));
    ev(`T.use('tr'); exSheet('plank')`);
    const plHtml = q("#ex3d").innerHTML;
    ok("plank 3D viewer renders verified 2-phase animation with distinct plank-0 and plank-1",
      !pl0.equals(pl1) &&
      !plHtml.includes("ex3d-mv-static") &&
      plHtml.includes("ex3d/mv/plank-0.webp") &&
      plHtml.includes("ex3d/mv/plank-1.webp"),
      plHtml.slice(0, 320));

    // kbhalo & kboverhead: matched 2-frame studio animations (Wave 14)
    for (const id of ["kbhalo", "kboverhead"]) {
      const html = ev(`exPhotoHtml(gEx(${JSON.stringify(id)}))`);
      ok(`${id}: exPhotoHtml renders matched two-frame animation (0.webp + 1.webp)`,
        html.includes(`/${id}/0.webp`) && html.includes(`/${id}/1.webp`) && html.includes('class="b"'), html);
    }
  }

  finish();
})();
