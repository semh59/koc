"use strict";
/* Ready recipes: one tap from the food sheet to a calculated portion, recorded like any other food. */
const {test,expect,state,offscreen}=require("./fixtures");

test("a ready Turkish recipe is added with computed macros",async({app,page})=>{
  await app.open({seed:state()});
  await page.click('.act[data-act="food"]');
  await expect(page.locator("#sheet")).toContainText("Hazır tarifler");
  await expect(page.locator('[data-rp="radd:-1"]')).toContainText("Mercimek çorbası");
  expect(await offscreen(page,"#sheet")).toEqual([]);
  await page.click('[data-rp="radd:-1"]');
  await expect(page.locator("#sheet h3")).toHaveText("Mercimek çorbası");
  const kcal=Number((await page.locator("#fprev .nkc b").textContent()).replace(/\./g,""));
  expect(kcal).toBeGreaterThan(80);
  await page.click('[data-go="nutrition"]');
  await expect(app.toast).toContainText("kcal");
  await expect(page.locator("#view")).toContainText("Mercimek çorbası");
  const e=(await app.state()).entries.find(x=>x.type==="food");
  expect(e.v).toBe(kcal);
  expect(e.p).toBeGreaterThan(0);
  await app.toast.locator("..").locator("#tundo").click();
  expect((await app.state()).entries.some(x=>x.type==="food")).toBe(false);
});
