"use strict";
/* Guided interval walk: step-rate feedback is neutral context from the phone counter. */
const {test,expect,state,offscreen}=require("./fixtures");

test("a guided walk shows steps per minute without judging the pace",async({app,page})=>{
  await app.open({seed:state({stepsOn:true}),native:{steps:5000}});
  await app.tab("gym");
  await page.click('[data-g="gdpick"]');
  await page.click('[data-g="gdgo:f:iwt30"]');
  await expect(page.locator("#guide")).toBeVisible();
  await page.evaluate(()=>{stepToday=5000;GuideLib.finish(gd.st,Date.now());gdEnter()});
  await page.evaluate(()=>{stepToday=5300;gd.cadPrev.at=Date.now()-180000;gdCadEnter(Date.now());gdRender()});
  const cad=page.locator("#gdcad");
  await expect(cad).toBeVisible();
  await expect(cad).toContainText("~100 adım/dk");
  await expect(cad).toContainText("iyi/kötü değerlendirmesi değil");
  expect(await offscreen(page,"#guide")).toEqual([]);
});
