"use strict";
/* Zero-login Google Play Billing (NeoWell Plus): SKU validation, product merge, purchase flow, restore, offline cache, and English localization. */
const { ok, finish } = require("./ok");
const { boot, flush } = require("./html");
const BillingLib = require("../www/modules/billing/billinglib.js");

ok("clean accepts known Play Store SKUs and rejects unknown or non-string values",
  BillingLib.clean("neowell_plus_lifetime") === "neowell_plus_lifetime" &&
  BillingLib.clean("neowell_plus_yearly") === "neowell_plus_yearly" &&
  BillingLib.clean("neowell_plus_monthly") === "neowell_plus_monthly" &&
  BillingLib.clean("unknown_sku") === "" &&
  BillingLib.clean(123) === "");

ok("isPlus reflects a valid cached SKU",
  !BillingLib.isPlus({ plusSku: "" }) &&
  BillingLib.isPlus({ plusSku: "neowell_plus_lifetime" }));
ok("Ethical Plus keeps all core features free and unlocks optional extras for Plus users",
  BillingLib.hasFeature({ plusSku: "" }, "barcode") &&
  BillingLib.hasFeature({ plusSku: "" }, "ocr") &&
  BillingLib.hasFeature({ plusSku: "" }, "meds") &&
  !BillingLib.hasFeature({ plusSku: "" }, "unlimited_habits") &&
  BillingLib.hasFeature({ plusSku: "neowell_plus_yearly" }, "unlimited_habits"));

const merged = BillingLib.mergeProducts([
  { sku: "neowell_plus_lifetime", price: "$9.99", priceMicros: 9990000, currency: "USD" },
  { sku: "neowell_plus_yearly", price: "$29.99", priceMicros: 29990000, currency: "USD", trialDays: 7 },
  { sku: "neowell_plus_monthly", price: "$4.99", priceMicros: 4990000, currency: "USD" },
  { sku: "invalid_sku", price: "$99.99" }
]);
ok("mergeProducts attaches localized Play prices, micros, trialDays and ignores unknown SKUs",
  merged.length === 3 && merged[0].price === "$9.99" && merged[1].price === "$29.99" && merged[1].trialDays === 7 && merged[2].price === "$4.99");
ok("savingsPct computes yearly discount vs 12 monthly payments",
  BillingLib.savingsPct(merged) === 50);

(async () => {
  const w = await boot();
  const ev = s => w.eval(s);

  ev(`S.settings.obDone=true;T.use('en');tab='settings';render()`);
  ok("Settings shows the NeoWell Plus row with no untranslated text in English",
    ev(`document.querySelector('[data-pb="open"]').textContent`).includes("NeoWell Plus") &&
    ev(`T.missing()`).length === 0, ev(`T.missing()`));

  ev(`document.querySelector('[data-pb="open"]').click()`);
  await flush();
  ok("the browser branch of NeoWell Plus sheet opens cleanly in English",
    ev(`document.querySelector('#sheet').classList.contains('on')`) &&
    ev(`document.querySelector('#sheet').textContent`).includes("Android app") &&
    ev(`T.missing()`).length === 0, ev(`T.missing()`));

  /* Fake native PlayBilling plugin: products, purchase, restore. */
  ev(`closeSheet();pbItems=null;window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>"android",Plugins:{PlayBilling:{
    status:async()=>({available:true,active:false,sku:""}),
    products:async()=>({available:true,items:[{sku:"neowell_plus_lifetime",type:"inapp",price:"$9.99"},{sku:"neowell_plus_yearly",type:"subs",price:"$4.99"}]}),
    purchase:async({sku})=>({ok:true,sku}),
    restore:async()=>({available:true,active:true,sku:"neowell_plus_yearly"}),
    openSubscriptions:async()=>({})
  }}};T.use('en');billingOpen()`);
  await flush();
  ok("the native PlayBilling sheet renders localized Play Store prices with zero login",
    ev(`document.querySelector('#sheet').textContent`).includes("$9.99") &&
    ev(`document.querySelector('#sheet').textContent`).includes("Restore purchase") &&
    ev(`T.missing()`).length === 0, ev(`T.missing()`));

  ev(`document.querySelector('[data-pb="buy:neowell_plus_lifetime:inapp"]').click()`);
  await flush();
  ok("purchasing via Play Billing activates NeoWell Plus locally without any account",
    ev(`S.settings.plusSku`) === "neowell_plus_lifetime" &&
    ev(`document.querySelector('#sheet').textContent`).includes("NeoWell Plus active"));

  ev(`S.settings.plusSku="";save();billingDraw();document.querySelector('[data-pb="restore"]').click()`);
  await flush();
  ok("restoring via Play Billing recovers the active subscription without any login",
    ev(`S.settings.plusSku`) === "neowell_plus_yearly" &&
    ev(`document.querySelector('#sheet').textContent`).includes("Manage in Google Play"));

  /* PENDING payment state (e.g., UPI/PIX/OXXO) must not unlock Plus prematurely and shows a translated pending message */
  ev(`S.settings.plusSku="";save();pbItems=[{sku:"neowell_plus_yearly",type:"subs",price:"$29.99",priceMicros:29990000,trialDays:7},{sku:"neowell_plus_monthly",type:"subs",price:"$4.99",priceMicros:4990000}];window.Capacitor.Plugins.PlayBilling.purchase=async({sku})=>({ok:false,pending:true,sku});billingDraw()`);
  await flush();
  ok("yearly plan displays trial and savings percentage in English with zero missing keys",
    ev(`document.querySelector('#sheet').textContent`).includes("7-day free trial") &&
    ev(`document.querySelector('#sheet').textContent`).includes("Save 50%") &&
    ev(`T.missing()`).length === 0, ev(`T.missing()`));
  ev(`document.querySelector('[data-pb="buy:neowell_plus_yearly:subs"]').click()`);
  await flush();
  ok("PENDING purchase keeps Plus locked until Play confirms and shows pending toast",
    ev(`S.settings.plusSku`) === "" &&
    ev(`document.querySelector('#toast').textContent`).includes("pending") &&
    ev(`T.missing()`).length === 0, ev(`T.missing()`));

  finish();
})();
