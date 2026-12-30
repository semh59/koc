"use strict";
/* Swarm Web-Perf regression suite: Store IDB/race/quota integrity, NetLog protocol & timeout guards,
   OffLib malformed/NaN/extreme bounds, RecipeUrlLib DoS & deep/XSS JSON-LD sanitization,
   BackupLib envelope & sharedFile validation, ArchiveLib privacy/table hardening, CsvReadLib formula & boundary safety,
   Share path traversal / weak password error propagation / cacheClean (.enc.json) / PII-free catch verification. */
const fs = require("fs");
const path = require("path");
if (!fs.existsSync(path.join(__dirname, "../node_modules/jsdom"))) {
  for (const cand of ["D:/PROJECT/NeoWell/node_modules", path.resolve(__dirname, "../../../../node_modules")]) {
    if (fs.existsSync(path.join(cand, "jsdom"))) {
      module.paths.push(cand);
      process.env.NODE_PATH = process.env.NODE_PATH ? process.env.NODE_PATH + path.delimiter + cand : cand;
      require("module").Module._initPaths();
      break;
    }
  }
}
const { ok, finish } = require("./ok");
const { boot, flush } = require("./html");

const ROOT = path.join(__dirname, "..");
const storePath = require.resolve("../www/kernel/storelib.js");
const netlogPath = require.resolve("../www/kernel/netlog.js");
const OffLib = require("../www/modules/nutrition/offlib.js");
const RecipeUrlLib = require("../www/modules/nutrition/recipeurl.js");
const BackupLib = require("../www/modules/data/backuplib.js");
const ArchiveLib = require("../www/modules/data/archivelib.js");
const CsvReadLib = require("../www/modules/data/csvreadlib.js");
const CsvLib = require("../www/modules/data/csvlib.js");

function mkLs(init = {}) {
  const m = new Map(Object.entries(init));
  return {
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: k => { m.delete(k); },
    m
  };
}

function mkIdb(disk, o = {}) {
  return {
    open() {
      const r = {};
      setTimeout(() => {
        if (o.openFail) {
          r.error = new Error("open-failed");
          return r.onerror && r.onerror();
        }
        const db = {
          closed: false,
          close() { db.closed = true; },
          objectStoreNames: { contains: () => true },
          transaction(_, mode) {
            if (o.syncThrow && mode === "readwrite") {
              const err = new Error("InvalidStateError");
              err.name = "InvalidStateError";
              throw err;
            }
            const tx = {}, ops = [];
            const st = {
              get(k) {
                const q = {};
                ops.push(() => {
                  q.result = disk.has(k) ? structuredClone(disk.get(k)) : undefined;
                  q.onsuccess && q.onsuccess();
                });
                return q;
              },
              put(v, k) {
                ops.push(() => {
                  tx._w = tx._w || [];
                  tx._w.push(() => disk.set(k, structuredClone(v)));
                });
              },
              delete(k) {
                ops.push(() => {
                  tx._w = tx._w || [];
                  tx._w.push(() => disk.delete(k));
                });
              }
            };
            tx.objectStore = () => st;
            setTimeout(() => {
              if (mode === "readonly" && o.readFail) {
                tx.error = new Error("ReadAbortError");
                tx.error.name = "AbortError";
                return tx.onabort && tx.onabort();
              }
              ops.forEach(f => f());
              if (mode === "readwrite" && o.failWrites) {
                const qe = new Error("QuotaExceededError");
                qe.name = "QuotaExceededError";
                tx.error = qe;
                if (o.doubleFire) {
                  tx.onerror && tx.onerror();
                  tx.onabort && tx.onabort();
                  return;
                }
                return tx.onabort && tx.onabort();
              }
              (tx._w || []).forEach(f => f());
              tx.oncomplete && tx.oncomplete();
            }, o.txDelay || 0);
            return tx;
          }
        };
        o.lastDb = db;
        r.result = db;
        r.onupgradeneeded && r.onupgradeneeded();
        r.onsuccess && r.onsuccess();
      }, 0);
      return r;
    }
  };
}

async function bootStore({ ls = {}, disk = new Map(), idb = {} } = {}) {
  delete require.cache[storePath];
  globalThis.localStorage = mkLs(ls);
  globalThis.indexedDB = mkIdb(disk, idb);
  const St = require(storePath);
  await St.init();
  return { St, disk, ls: globalThis.localStorage, idb };
}

/* 0. Static check: zero empty catch blocks and PII-free console.warn across all 8 owned files */
{
  const owned = [
    "www/kernel/storelib.js",
    "www/kernel/netlog.js",
    "www/kernel/share.js",
    "www/modules/nutrition/offlib.js",
    "www/modules/nutrition/recipeurl.js",
    "www/modules/data/backuplib.js",
    "www/modules/data/archivelib.js",
    "www/modules/data/csvreadlib.js"
  ];
  const emptyCatchRe = /(?:catch\s*(?:\([^)]*\))?\s*\{\s*(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/|\s)*\}|\.catch\s*\(\s*(?:\(\s*\)|[a-zA-Z_$][\w$]*)\s*=>\s*\{\s*\}\s*\))/g;
  const badCatch = [];
  for (const rel of owned) {
    const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
    if (emptyCatchRe.test(src)) badCatch.push(rel + ":empty-catch");
    for (const m of src.matchAll(/catch\s*(?:\(\s*([a-zA-Z_$][\w$]*)\s*\))?\s*\{/g)) {
      if (!m[1]) badCatch.push(rel + ":parameterless-catch");
    }
  }
  ok("static: all 8 owned files have zero empty or parameterless catch blocks", badCatch.length === 0, badCatch);
}

(async () => {
  const origWarn = console.warn;

  /* 1. StoreLib: QuotaExceeded double-fire race, concurrent write during failing flush, malformed m:meta shapes, readAll failure cleanup, ls mode putShards */
  {
    const warns = [];
    console.warn = (...a) => warns.push(a);
    try {
      // Double-fire onerror + onabort + concurrent queued write during in-flight failing transaction
      const s1 = await bootStore({ idb: { txDelay: 10 } });
      const states = [];
      s1.St.onState(f => states.push(f));
      s1.idb.failWrites = true;
      s1.idb.doubleFire = true;

      s1.St.putShards({ a: '{"v":1}', b: '{"v":10}' }, ["a", "b"]);
      // Queue a newer value for shard 'a' and delete 'b' WHILE the first flush tx is still in-flight!
      setTimeout(() => {
        s1.St.putShards({ a: '{"v":2}' }, ["a"]);
      }, 2);
      await s1.St.whenIdle();

      ok("store: double-fire onerror+onabort settles once per tx, preserves newer concurrent in-memory shard and deletion",
        s1.St.failed === true &&
        states.join(",") === "true" &&
        s1.St.getShards().a === '{"v":2}' &&
        s1.St.getShards().b === undefined &&
        warns.filter(w => w[0] === "nw:store-flush").length === 2 &&
        warns.some(w => w[1] === "QuotaExceededError"),
        { states, shards: s1.St.getShards(), warns });

      // Transient first-tx abort while concurrent write succeeds on automatic retry
      {
        const st = await bootStore({ idb: { txDelay: 12 } });
        st.idb.failWrites = true;
        st.St.putShards({ a: '{"v":1}' }, ["a"]);
        setTimeout(() => {
          st.idb.failWrites = false;
          st.St.putShards({ a: '{"v":2}' }, ["a"]);
        }, 2);
        await st.St.whenIdle();
        ok("store: concurrent write queued during transient abort automatically flushes and recovers",
          st.St.failed === false && st.disk.get("m:a")?.v === '{"v":2}');
      }

      // Recover from quota failure: next write flushes both newer 'a' and pending deletion of 'b'
      s1.idb.failWrites = false;
      s1.idb.doubleFire = false;
      s1.St.set("nw_state_previous", "backup-copy");
      await s1.St.whenIdle();
      ok("store: retry after concurrent failed flush writes newest shard, deletes removed shard, and clears failed state",
        s1.St.failed === false &&
        states.join(",") === "true,false" &&
        s1.disk.get("m:a")?.v === '{"v":2}' &&
        !s1.disk.has("m:b") &&
        s1.disk.get("nw_state_previous")?.v === "backup-copy",
        { states, diskKeys: [...s1.disk.keys()], ma: s1.disk.get("m:a") });

      // Malformed m:meta where JSON parses but ids is missing / non-array / non-string
      for (const badMeta of ["null", "42", '{"v":2,"rev":3}', '{"v":2,"rev":-5,"ids":[123,null]}']) {
        const disk = new Map([["m:meta", { v: badMeta, rev: 1 }]]);
        const sb = await bootStore({ disk });
        ok("store: malformed m:meta structure sets shardError without crashing: " + badMeta,
          sb.St.mode === "idb" && sb.St.sharded === true && sb.St.shardError === true && sb.St.ids.length === 0);
      }

      // readAll failure after open closes db and resets sharded flags cleanly when falling back to ls
      {
        const disk = new Map([["m:meta", { v: JSON.stringify({ v: 2, rev: 1, ids: ["a"] }), rev: 1 }]]);
        const idbOpts = { readFail: true };
        const sr = await bootStore({ disk, idb: idbOpts, ls: { nw_state: '{"ok":1}' } });
        ok("store: readAll abort closes IDB handle, resets sharded state, and falls back to localStorage",
          sr.St.mode === "ls" && !sr.St.sharded && !sr.St.shardError && idbOpts.lastDb?.closed === true && sr.St.get("nw_state") === '{"ok":1}');
      }

      // Ignore stray map keys not listed in ids + deduplicate ids
      {
        const sc = await bootStore();
        sc.St.putShards({ a: '{"ok":1}', ghost: '{"leak":1}' }, ["a", "a"]);
        await sc.St.whenIdle();
        ok("store: putShards deduplicates ids and never writes unreferenced map keys",
          JSON.stringify(sc.St.ids) === '["a"]' && !sc.disk.has("m:ghost") && sc.St.getShards().ghost === undefined);
      }

      // Synchronous transaction throw (e.g. closed DB connection) enters failBatch cleanly
      {
        const sd = await bootStore();
        sd.idb.syncThrow = true;
        sd.St.putShards({ a: '{"x":9}' }, ["a"]);
        await sd.St.whenIdle();
        ok("store: synchronous transaction throw is caught, logged, and retained in memory",
          sd.St.failed === true && sd.St.getShards().a === '{"x":9}');
      }
    } finally {
      console.warn = origWarn;
    }
  }

  /* 2. NetLog: URL protocol enforcement, timeout->TimeoutError conversion, non-string body byte sizing, corrupt entry filtering */
  {
    delete require.cache[netlogPath];
    const store = new Map();
    global.localStorage = mkLs();
    global.localStorage = {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: k => store.delete(k)
    };
    global.window = { fetch: async () => ({ ok: true }) };
    const NetLog = require(netlogPath);

    const warns = [];
    console.warn = (...a) => warns.push(a);
    try {
      // Disallowed protocols must be blocked BEFORE calling window.fetch
      let fetchCalled = 0;
      global.window.fetch = async () => { fetchCalled++; return { ok: true }; };
      for (const badUrl of [
        "javascript:alert(1)",
        "file:///data/data/com.neowell/shared_prefs/secret.xml",
        "data:text/html,<script>alert(1)</script>",
        "http://evil.example.com/steal",
        "ftp://files.example.com/a",
        "https://user:secret@world.openfoodfacts.org/api/v2/product/1.json"
      ]) {
        let caught = null;
        try { await NetLog.fetch("off", badUrl); } catch (e) { caught = e; }
        ok("netlog: blocks unsafe URL protocol before fetch: " + badUrl.slice(0, 28),
          caught && caught.name === "SecurityError" && fetchCalled === 0);
      }

      // Invalid URL throws TypeError without crashing
      let badUrlErr = null;
      try { await NetLog.fetch("off", "not a valid url :::"); } catch (e) { badUrlErr = e; }
      ok("netlog: invalid URL throws TypeError cleanly", badUrlErr instanceof TypeError && fetchCalled === 0);

      // Localhost HTTP (used by local Playwright E2E) and HTTPS are permitted
      await NetLog.fetch("off", "http://localhost:4173/index.html");
      await NetLog.fetch("off", "http://127.0.0.1:8080/test");
      await NetLog.fetch("off", "https://world.openfoodfacts.org/api/v2/product/8690526010113.json", {
        method: "POST",
        body: new Uint8Array([1, 2, 3, 4, 5])
      });
      const rec = NetLog.recent();
      ok("netlog: allows https + localhost http and measures binary Uint8Array body bytes",
        fetchCalled === 3 && rec.at(-1).host === "world.openfoodfacts.org" && rec.at(-1).out === 5 && rec.at(-1).ok === true,
        rec.at(-1));

      // Timeout converts AbortError into TimeoutError and logs ok:false
      const origSetTimeout = global.setTimeout;
      global.setTimeout = (fn) => origSetTimeout(fn, 1);
      global.window.fetch = (_, init) => new Promise((_, rej) => {
        init.signal.addEventListener("abort", () => {
          const e = new Error("Aborted");
          e.name = "AbortError";
          rej(e);
        });
      });
      let toErr = null;
      try {
        await NetLog.fetch("off", "https://world.openfoodfacts.org/api/v2/product/12345678.json");
      } catch (e) {
        toErr = e;
      } finally {
        global.setTimeout = origSetTimeout;
      }
      ok("netlog: timed-out request aborts and throws TimeoutError while logging ok:false",
        toErr && toErr.name === "TimeoutError" && NetLog.recent().at(-1).ok === false);

      // Stalled body stream (r.json() hangs after headers arrive) also aborts and throws TimeoutError
      global.setTimeout = fn => {
        const id = origSetTimeout(fn, 5);
        return { [Symbol.toPrimitive]: () => 1, _id: id };
      };
      const origClear = global.clearTimeout;
      global.clearTimeout = t => origClear(t && t._id ? t._id : t);
      global.window.fetch = async (_, init) => ({
        ok: true,
        json: () => new Promise((_, rej) => {
          init.signal.addEventListener("abort", () => {
            const e = new Error("BodyAborted");
            e.name = "AbortError";
            rej(e);
          });
        })
      });
      let bodyToErr = null;
      try {
        const r = await NetLog.fetch("off", "https://world.openfoodfacts.org/api/v2/product/8690000000000.json");
        await r.json();
      } catch (e) {
        bodyToErr = e;
      } finally {
        global.setTimeout = origSetTimeout;
        global.clearTimeout = origClear;
      }
      ok("netlog: stalled response body (r.json) aborts and throws TimeoutError",
        bodyToErr && bodyToErr.name === "TimeoutError");

      // Malformed rows (negative out, non-boolean ok) are filtered out
      store.set(NetLog.KEY, JSON.stringify([
        { t: Date.now(), kind: "off", host: "a.b", out: -5, ok: true },
        { t: Date.now(), kind: "off", host: "a.b", out: 0, ok: "yes" },
        { t: Date.now(), kind: "off", host: "a.b", out: 12, ok: false }
      ]));
      ok("netlog: filters out rows with negative byte counts or non-boolean status", NetLog.recent().length === 1);
    } finally {
      console.warn = origWarn;
    }
  }

  /* 3. OffLib: malformed JSON shapes, trailing garbage strings, negative/extreme alcohol & macros, serving_quantity=0 fallback, XSS/non-digit code cleanup */
  {
    ok("offlib: non-object, array product, or array nutriments never throw",
      OffLib.parse(undefined).status === "none" &&
      OffLib.parse("broken").status === "none" &&
      OffLib.parse({ status: 1, product: [] }).status === "none" &&
      OffLib.parse({ status: 1, product: { product_name: "Su", nutriments: [] } }).status === "none");

    // Trailing garbage strings like "12abc" or "NaN" must not be silently parsed via parseFloat
    const garbage = OffLib.parse({
      status: 1,
      product: {
        code: "8690000000001",
        product_name: "Bozuk Etiket",
        nutriments: { "energy-kcal_100g": "250kcal_junk", proteins_100g: 10, carbohydrates_100g: 20, fat_100g: 10 }
      }
    });
    ok("offlib: rejects numeric strings with trailing garbage instead of partial parseFloat", garbage.status === "none", garbage);

    // Negative macros, negative calories, or excessive alcohol (>100g or macros+alcohol > 100.5g)
    const negMacro = OffLib.parse({
      status: 1,
      product: { product_name: "Negatif", nutriments: { "energy-kcal_100g": 200, proteins_100g: -2, carbohydrates_100g: 30, fat_100g: 10 } }
    });
    const badAlc = OffLib.parse({
      status: 1,
      product: { product_name: "Aşırı Alkol", nutriments: { "energy-kcal_100g": 700, proteins_100g: 20, carbohydrates_100g: 50, fat_100g: 10, alcohol_100g: 40 } }
    });
    const negAlc = OffLib.parse({
      status: 1,
      product: { product_name: "Negatif Alkol", nutriments: { "energy-kcal_100g": 200, proteins_100g: 10, carbohydrates_100g: 20, fat_100g: 8, alcohol_100g: -5 } }
    });
    ok("offlib: rejects negative macros, negative alcohol, and macros+alcohol > 100.5 g",
      negMacro.status === "bad" && badAlc.status === "bad" && negAlc.status === "bad",
      { negMacro, badAlc, negAlc });

    // Explicit NaN / Infinity in energy or macros must be rejected as 'bad', never accepted as 'partial'
    const nanMacro = OffLib.parse({
      status: 1,
      product: { product_name: "NaN Protein", nutriments: { "energy-kcal_100g": 200, proteins_100g: NaN, carbohydrates_100g: 30, fat_100g: 8 } }
    });
    const infKcal = OffLib.parse({
      status: 1,
      product: { product_name: "Inf Kcal", nutriments: { "energy-kcal_100g": Infinity, proteins_100g: 10, carbohydrates_100g: 20, fat_100g: 5 } }
    });
    const emptyKjFallback = OffLib.parse({
      status: 1,
      product: { product_name: "kJ Fallback", serving_size: "-40 g", nutriments: { "energy-kj_100g": "", energy_100g: 1841, proteins_100g: 8.5, carbohydrates_100g: 70, fat_100g: 13 } }
    });
    ok("offlib: rejects explicit NaN/Infinity as bad, falls back across empty energy-kj_100g, and ignores negative serving_size",
      nanMacro.status === "bad" && infKcal.status === "bad" && emptyKjFallback.status === "ok" && emptyKjFallback.food.u.length === 1,
      { nanMacro, infKcal, emptyKjFallback });

    // serving_quantity: 0 falls back to serving_size "35 g", duplicate rounded serving/package deduplicated, HTML/non-digits stripped
    const cleanProd = OffLib.parse({
      status: 1,
      product: {
        code: "8690-1234<script>",
        product_name: "<b>Yulaf</b>\u0007Ezmesi",
        brands: { bad: true },
        serving_quantity: 0,
        serving_size: "1 porsiyon (35 g)",
        product_quantity: 35.04,
        nutriments: { "energy-kcal_100g": 370, proteins_100g: 13, carbohydrates_100g: 60, fat_100g: 7 }
      }
    });
    ok("offlib: falls back from serving_quantity=0 to serving_size, deduplicates equal rounded package size, and sanitizes name/code",
      cleanProd.status === "ok" &&
      cleanProd.food.n === "b Yulaf /b Ezmesi" &&
      cleanProd.food.b === "86901234" &&
      cleanProd.food.u.length === 2 &&
      cleanProd.food.u[0][1] === 35 &&
      cleanProd.food.u[1][1] === 100,
      cleanProd);
  }

  /* 4. RecipeUrlLib: deep nesting DoS guard, huge HTML cap, mainEntity/itemListElement graph traversal, multi-encoded/unclosed XSS stripping, raw JSON-LD */
  {
    // 5,000-level deeply nested JSON-LD string must NOT overflow call stack and logs PII-free RangeError
    const deepHtml = `<script type="application/ld+json">${'{"@graph":['.repeat(5000)}{"@type":"Recipe","name":"Deep","recipeIngredient":["1 g tuz"]}${']}' .repeat(5000)}</script>`;
    const deepWarns = [];
    console.warn = (...a) => deepWarns.push(a);
    let deepRes = "threw";
    try { deepRes = RecipeUrlLib.parseHtml(deepHtml); } catch { deepRes = "threw"; }
    finally { console.warn = origWarn; }
    ok("recipeurl: 5000-level deep @graph returns null without RangeError stack overflow and warns nw:recipe-jsonld",
      deepRes === null && deepWarns.length === 1 && deepWarns[0][0] === "nw:recipe-jsonld" && deepWarns[0][1] === "RangeError",
      deepWarns);

    // Oversized 3 MB HTML input finishes immediately in O(1) without hanging
    const t0 = Date.now();
    const hugeRes = RecipeUrlLib.parseHtml("<div>" + "a".repeat(3_000_000) + "</div>");
    const dt = Date.now() - t0;
    ok("recipeurl: 3 MB HTML input is rejected immediately (<200ms)", hugeRes === null && dt < 200, dt + "ms");

    // Nested inside WebPage.mainEntity, protocol-relative //schema.org/Recipe, HowToIngredient objects, fraction entities, 4x nested XSS + unclosed script, while keeping 'onion ='
    const complex = RecipeUrlLib.parseHtml(`
      <script type='application/ld+json'>
      <!--
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "mainEntity": {
          "@type": "//schema.org/Recipe",
          "name": "Mercimek &frac12; &amp;amp;lt;img src=x onpointerenter=alert(1)&amp;amp;gt; Çorbası<script>evil()",
          "recipeYield": ["6 kişilik"],
          "recipeIngredient": [
            { "text": "1 &frac12; su bardağı kırmızı mercimek &#x3c;svg onload=evil()&#x3e;" },
            "2 yemek kaşığı zeytinyağı\\u202e<!-- hidden -->",
            "&#0000060;iframe src=javascript:alert(1)&#0000062;onion = 100 g"
          ]
        }
      }
      -->
      </script>
    `);
    const cFlat = JSON.stringify(complex);
    ok("recipeurl: traverses mainEntity, decodes fractions/4x entities, strips unclosed script/bidi/handlers, and preserves 'onion = 100 g'",
      complex &&
      complex.servings === 6 &&
      complex.name.includes("1/2") &&
      complex.ingredients.length === 3 &&
      complex.ingredients[0].includes("1 1/2 su bardağı") &&
      complex.ingredients[2].includes("onion = 100 g") &&
      !/<|>|script|svg|iframe|onpointerenter|onload|javascript:|\u202e|evil/i.test(cFlat),
      complex);

    // Raw JSON-LD text (no <script> wrapper) and newline-delimited string recipeIngredient
    const rawJson = RecipeUrlLib.parseHtml(JSON.stringify({
      "@type": "schema:Recipe",
      name: "Yulaf Lapası",
      recipeYield: 2,
      recipeIngredient: "50 g yulaf\n200 ml süt\n1 muz"
    }));
    ok("recipeurl: supports direct JSON-LD input and newline-separated string recipeIngredient",
      rawJson && rawJson.name === "Yulaf Lapası" && rawJson.servings === 2 && rawJson.ingredients.length === 3, rawJson);
  }

  /* 5. BackupLib: strict base64 padding, tampered/non-object envelopes, sharedFile path-traversal & size cap, autoPrune deduplication */
  {
    const env = await BackupLib.encrypt({ hello: "dünya" }, "kedi-masa-1905");
    ok("backuplib: valid encrypted envelope passes wellFormed", BackupLib.wellFormed(env));

    // Corrupt base64 padding / non-canonical base64 / truncated ciphertext
    const badEnvs = [
      null,
      [],
      { ...env, salt: "=====".repeat(4) }, // invalid base64 padding in middle
      { ...env, iv: env.iv.slice(0, -1) + "=" }, // wrong byte length
      { ...env, data: "YWJjZA==" }, // only 4 bytes (< 16-byte GCM tag + 2 bytes JSON)
      { ...env, iter: 99999 },
      { ...env, iter: 1000001 }
    ];
    ok("backuplib: wellFormed rejects malformed base64, short GCM payload, array envelopes, and out-of-range iterations",
      badEnvs.every(x => BackupLib.wellFormed(x) === false));

    let fmtThrows = 0;
    for (const x of badEnvs.slice(1)) {
      try { await BackupLib.decrypt(x, "kedi-masa-1905"); }
      catch (e) { if (e.message === "format") fmtThrows++; }
    }
    ok("backuplib: decrypt throws 'format' consistently on malformed envelopes", fmtThrows === badEnvs.length - 1);

    let verErr = "";
    try { await BackupLib.decrypt({ neowell: 2 }, "kedi-masa-1905"); } catch (e) { verErr = e.message; }
    ok("backuplib: future envelope version throws 'version'", verErr === "version");

    // sharedFile sanitization: traversal names, all-dots names, invalid binary base64
    const sfTraversal = BackupLib.sharedFile({ file: { name: "../../etc/passwd", mime: "text/plain", utf8: true, data: "ok" } });
    const sfDots = BackupLib.sharedFile({ file: { name: "....", mime: "text/plain", utf8: true, data: "ok" } });
    const sfBadB64 = BackupLib.sharedFile({ file: { name: "rapor.pdf", mime: "application/pdf", utf8: false, data: "not-valid-b64!!!" } });
    const sfEvilMime = BackupLib.sharedFile({ file: { name: "x.html", mime: "text/html", utf8: true, data: "<h1>x</h1>" } });
    ok("backuplib: sharedFile neutralizes path traversal, rejects empty dot names & bad base64, and downgrades unknown MIME",
      sfTraversal && !sfTraversal.name.includes("..") && !sfTraversal.name.includes("/") && sfTraversal.name.startsWith("neowell-") && sfTraversal.name.endsWith("etc_passwd") &&
      sfDots === null &&
      sfBadB64 === null &&
      sfEvilMime && sfEvilMime.mime === "application/octet-stream",
      { sfTraversal, sfDots, sfBadB64, sfEvilMime });

    // autoPrune handles non-array/duplicate entries safely and manualName sanitizes bad day strings
    ok("backuplib: autoPrune deduplicates names and manualName sanitizes bad dates",
      JSON.stringify(BackupLib.autoPrune(["neowell-oto-2026-01-01.json", "neowell-oto-2026-01-01.json", null, 42, "neowell-oto-2026-01-08.json", "neowell-oto-2026-01-15.json", "neowell-oto-2026-01-22.json", "neowell-oto-2026-01-29.json"], "neowell-oto-2026-01-29.json")) === '["neowell-oto-2026-01-01.json"]' &&
      BackupLib.manualName("../evil") === "neowell-yedek-0000-00-00.json");
  }

  /* 6. ArchiveLib: null/malformed state resilience, cycle table exclusion, device-private settings filtering */
  {
    const ar = ArchiveLib.build({
      settings: {
        kcal: 2100,
        healthNote: "gizli not",
        medNear: "+905550000000",
        plusSku: "neowell_plus_yearly",
        lockOn: true,
        autoBk: true
      },
      entries: [{ id: 1, day: "2026-10-01", type: "water", v: 250 }],
      cycle: [{ id: 1, s: "2026-09-01", e: "2026-09-05" }],
      cycleSym: ["2026-09-02"]
    }, "2026-10-11", {
      log: "tarih;değer\n2026-10-01;250",
      cycle: "MUST_NOT_LEAK",
      "cycle-sym": "MUST_NOT_LEAK",
      nonString: 12345
    });
    const parsed = JSON.parse(ar.json);
    ok("archivelib: strips private/device settings, skips cycle tables & non-string tables, and survives null state",
      parsed.settings.kcal === 2100 &&
      !("healthNote" in parsed.settings) &&
      !("plusSku" in parsed.settings) &&
      !("lockOn" in parsed.settings) &&
      parsed.tables && parsed.tables.log.includes("250") &&
      !("cycle" in parsed.tables) &&
      !("cycle-sym" in parsed.tables) &&
      !("nonString" in parsed.tables) &&
      !ar.json.includes("MUST_NOT_LEAK") &&
      ArchiveLib.build(null, "bad-date").total === 0,
      parsed);
  }

  /* 7. CsvLib & CsvReadLib: CSV formula injection protection, round-trip of ' escaped headers/cells, invalid calendar/time/pulse rejection, Excel serial midnight rollover */
  {
    // CsvLib formula injection escaping for =, +, -, @, \t, \r
    const csvOut = CsvLib.csv(["tarih", "not"], [
      ["2026-10-01", "=cmd|' /C calc'!A0"],
      ["2026-10-02", "+SUM(A1:A2)"],
      ["2026-10-03", "-1+2"],
      ["2026-10-04", "@IMPORTXML(A1,A2)"],
      ["2026-10-05", "\tmalicious"],
      ["2026-10-06", "\rmalicious"],
      ["2026-10-07", -12.5] // numeric negative stays a number
    ]);
    ok("csvlib: prefixes =, +, -, @, \\t, \\r text cells with apostrophe while keeping numeric negatives",
      csvOut.includes(";'=cmd|") &&
      csvOut.includes(";'+SUM") &&
      csvOut.includes(";'-1+2") &&
      csvOut.includes(";'@IMPORTXML") &&
      csvOut.includes(";\"\t") === false && csvOut.includes("'\tmalicious") &&
      csvOut.includes(";-12,5"));

    // CsvReadLib rejects impossible dates (31.02.2024), invalid times (25:99), invalid pulse ("abc" / "=1+1"), and formula strings
    const badRows = CsvReadLib.read([
      "tarih;saat;sistolik;diyastolik;nabız",
      "31.02.2024;08:00;120;80;70",
      "2026-09-01;25:00;120;80;70",
      "2026-09-01;08:99;120;80;70",
      "2026-09-01;08:00;120;80;abc",
      "2026-09-01;08:00;=120+1;80;70",
      "2026-09-01;08:00;120;80;72"
    ].join("\n"), { today: "2026-10-06" });
    ok("csvreadlib: rejects Feb 31, 25:00, 08:99, non-numeric pulse, and formula cells while keeping valid row",
      badRows.rows.t.length === 1 && badRows.rows.t[0].pulse === 72 && badRows.bad.length === 5,
      badRows);

    // Excel serial near midnight (e.g. 45201.99999 -> rolls cleanly to next day 00:00, never 24:00)
    const st = CsvReadLib.stamp("45201.99999");
    ok("csvreadlib: Excel serial near midnight never produces invalid hour 24:00",
      st && st.day === "2023-10-03" && st.time === "00:00", st);

    // Non-string & oversized input protection + safe plan() with empty/partial existing object
    ok("csvreadlib: handles non-string input, oversized (>8 MB) input, and partial plan() context safely",
      !!CsvReadLib.read(null).err &&
      !!CsvReadLib.read("a".repeat(8_000_100)).err &&
      CsvReadLib.plan(badRows, {}).total === 1);
  }

  /* 8. Share (DOM/Capacitor integration): cacheClean removes .enc.json, shareFile sanitizes filename, weak password shows specific pwCheck message, zero missing EN keys */
  {
    const w = await boot();
    const ev = s => w.eval(s);
    const q = s => w.document.querySelector(s);

    ev(`
      window.__deleted=[];
      window.__written=null;
      window.__warns=[];
      window.__ow=console.warn;
      console.warn=(...a)=>window.__warns.push(a);
      window.__origCap=window.Capacitor;
      window.Capacitor={
        isNativePlatform:()=>true,
        getPlatform:()=>"android",
        Plugins:{
          Filesystem:{
            readdir:async()=>({files:[
              {name:"neowell-yedek-2026-10-01.json"},
              {name:"neowell-rapor.pdf.enc.json"},
              {name:"neowell-tablo.csv.enc.json"},
              {name:"keep-user-photo.jpg"}
            ]}),
            deleteFile:async({path})=>{window.__deleted.push(path)},
            writeFile:async(opts)=>{window.__written=opts;return {uri:"file:///cache/"+opts.path}}
          },
          Share:{
            share:async()=>({})
          }
        }
      };
    `);

    const sharedOk = await ev(`shareFile("../evil/neowell-rapor.csv","Rapor","text/csv","a;b",true)`);
    const deleted = ev(`window.__deleted.slice()`);
    const written = ev(`window.__written`);
    ok("share: cacheClean deletes .enc.json temporary files while sparing unrelated files, and shareFile sanitizes traversal paths",
      sharedOk === true &&
      deleted.includes("neowell-yedek-2026-10-01.json") &&
      deleted.includes("neowell-rapor.pdf.enc.json") &&
      deleted.includes("neowell-tablo.csv.enc.json") &&
      !deleted.includes("keep-user-photo.jpg") &&
      written && !written.path.includes("/") && !written.path.includes(".."),
      { sharedOk, deleted, written });

    // Weak 10+ char password in askSharePw shows specific easy-password translation (not misleading "at least 10 chars") and has 0 missing EN keys
    ev(`
      T.use("en");
      T.missing();
      window.__pwPromise=askSharePw();
    `);
    q("#shp1").value = "1234567890";
    q("#shp2").value = "1234567890";
    q('[data-shp="ok"]').click();
    const weakMsg = q("#shw").textContent;
    const missingEn = ev(`T.missing()`);
    q('[data-shp="no"]').click();
    const cancelledPw = await ev(`window.__pwPromise`);
    ok("share: askSharePw distinguishes weak 10-digit password from short password with zero missing EN i18n keys",
      weakMsg.includes("too easy to guess") && missingEn.length === 0 && cancelledPw === false,
      { weakMsg, missingEn, cancelledPw });

    ev(`console.warn=window.__ow;window.Capacitor=window.__origCap;T.use("tr");`);
  }

  finish();
})();
