"use strict";
const fs = require("fs"), path = require("path");
const { ok, finish } = require("./ok");
const { boot } = require("./html");

(async () => {
  const revJava = fs.readFileSync(path.join(__dirname, "..", "assets", "android", "ReviewPlugin.java"), "utf8");
  ok("ReviewPlugin checks isFinishing/isDestroyed before requestReviewFlow and launchReviewFlow",
    (revJava.match(/act\.isFinishing\(\)\s*\|\|\s*act\.isDestroyed\(\)/g) || []).length >= 2);

  const w = await boot(win => {
    win.localStorage.setItem("nw_state", JSON.stringify({ settings: { obDone: true, noticeOk: true, lang: "tr" } }));
  });

  let warned = 0;
  const origWarn = w.console.warn;
  w.console.warn = (...a) => { if (String(a[0]).startsWith("nw:")) warned++; };

  w.dispatchEvent(new w.ErrorEvent("error", { message: "boom", error: new Error("boom") }));
  ok("global error listener shows localized Turkish toast", w.document.querySelector("#tmsg").textContent === "Beklenmeyen bir hata oluştu. Tekrar dene.");
  ok("global error listener logs warning", warned >= 1);

  w.document.querySelector("#tmsg").textContent = "";
  const rejEv = new w.Event("unhandledrejection");
  rejEv.reason = new Error("async-boom");
  w.dispatchEvent(rejEv);
  ok("global error toast is throttled within 5s window", w.document.querySelector("#tmsg").textContent === "");
  ok("throttled rejection still logs warning", warned >= 2);

  w.console.warn = origWarn;
  finish();
})().catch(e => { console.error(e); process.exit(1); });
