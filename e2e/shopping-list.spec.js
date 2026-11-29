"use strict";
/* Weekly menu → shopping list: raw ingredient grams, copyable and shareable. */
const {test,expect,state,offscreen}=require("./fixtures");

test("the shopping list totals ingredients and copies as text",async({app,page})=>{
  await app.open({seed:state({kcal:2000})});
  await page.click('.act[data-act="food"]');
  await page.click('[data-mn="open"]');
  await page.click('[data-mn="shop"]');
  await expect(page.locator("#sheet")).toContainText("Alışveriş listesi");
  const rows=page.locator("[data-sh]");
  expect(await rows.count()).toBeGreaterThanOrEqual(8);
  expect(await offscreen(page,"#sheet")).toEqual([]);
  await page.evaluate(()=>{window.__txt="";Object.defineProperty(navigator,"clipboard",{value:{writeText:async t=>{window.__txt=t}},configurable:true})});
  await page.click('[data-mn="copyshop"]');
  await expect.poll(()=>page.evaluate(()=>window.__txt)).toContain("NeoWell haftalık alışveriş listesi");
  await page.click('[data-mn="share"]');
  await expect(page.locator("#sheet")).toContainText("Alışveriş listesi");

  expect(await page.locator("#sheet .lbl").count()).toBeGreaterThanOrEqual(2);
  await page.locator("[data-sh]").first().check();
  expect((await app.state()).settings.shopChecked.length).toBe(1);
  await page.reload();
  await page.click('.act[data-act="food"]');
  await page.click('[data-mn="open"]');
  await page.click('[data-mn="shop"]');
  await expect(page.locator("[data-sh]").first()).toBeChecked();
  await page.click('[data-mn="clearshop"]');
  expect((await app.state()).settings.shopChecked.length).toBe(0);
  await expect(page.locator("[data-sh]").first()).not.toBeChecked();
});
