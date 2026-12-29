"use strict";
const fs = require("fs"), path = require("path");
const { ok, finish } = require("./ok");
const T = require("../www/kernel/i18n.js");

const idx = fs.readFileSync(path.join(__dirname, "..", "www", "index.html"), "utf8");
ok("i18n-global.js (710 KB) is marked lazy in index.html", /<script type="text\/x-lazy" data-lazy="global" data-src="kernel\/i18n-global\.js"><\/script>/.test(idx));
ok("i18n-global.js is not loaded synchronously", !/<script src="kernel\/i18n-global\.js"><\/script>/.test(idx));
ok("i18n-en.js remains synchronous for instant EN fallback", /<script src="kernel\/i18n-en\.js"><\/script>/.test(idx));

ok("T.ensure('tr') returns null synchronously", T.ensure("tr") === null);
ok("T.ensure('en') returns null synchronously", T.ensure("en") === null);
ok("T.ensure('unknown') returns null synchronously", T.ensure("xx") === null);
const p = T.ensure("es");
ok("T.ensure('es') returns a Promise when global catalog is not yet loaded", p && typeof p.then === "function");
finish();
