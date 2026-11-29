"use strict";
/* Weekly menu: a local seven-day plan from ready recipes, applied as three meals with one undo. */
const {test,expect,state,offscreen}=require("./fixtures");

test("the weekly menu adds a day of meals and can be edited",async({app,page})=>{
  await app.open({seed:state({kcal:2000})});
  await page.click('.act[data-act="food"]');
  await page.click('[data-mn="open"]');
  await expect(page.locator("#sheet")).toContainText("Haftalık menü");
  await expect(page.locator('[data-mn^="apply:"]')).toHaveCount(7);
  expect(await offscreen(page,"#sheet")).toEqual([]);
  const plan=(await app.state()).settings.menuPlan;
  expect(plan.days.length).toBe(7);
  await page.click('[data-mn="pdf"]');
  await expect(page.locator("#sheet")).toContainText("Haftalık menü");
  await page.click('[data-mn="apply:0"]');
  const food=(await app.state()).entries.filter(x=>x.type==="food");
  expect(food.length).toBe(3);
  expect(food.map(e=>e.meal)).toEqual(["breakfast","lunch","dinner"]);
  await expect(app.toast).toContainText("Menüden 3 öğün eklendi");
  await page.click("#tundo");
  expect((await app.state()).entries.some(x=>x.type==="food")).toBe(false);

  await page.click('.act[data-act="food"]');
  await page.click('[data-mn="open"]');
  const before=JSON.stringify((await app.state()).settings.menuPlan.days[1]);
  await page.click('[data-mn="swap:1"]');
  expect(JSON.stringify((await app.state()).settings.menuPlan.days[1])).not.toBe(before);
});
