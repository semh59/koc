"use strict";
/* Hourly step buckets: any of the stored days can be inspected, with an accessible table. */
const {test,expect,state,entry,day,offscreen}=require("./fixtures");

test("hourly view shows 24 bars and switches between stored days",async({app,page})=>{
  const hours=Array.from({length:24},(_,i)=>[8,9,12,18].includes(i)?(i+1)*100:0);
  const old=Array.from({length:24},(_,i)=>[7,13].includes(i)?(i+1)*60:0);
  const seed=state({stepsOn:true,stepHours:{[day(-1)]:old,[day(0)]:hours}},{entries:[entry("steps",4321,"",{x:{ph:4321}})]});
  await app.open({seed});
  await app.go("steps");
  await page.click("text=Saatlik adımlar");
  const svg=page.locator('svg[aria-label*="saatlik adımları"]');
  await expect(svg).toHaveAttribute("viewBox","0 0 320 90");
  await expect(svg).toHaveAttribute("aria-label",/Bugün saatlik adımları/);
  await expect(svg.locator("rect")).toHaveCount(24);
  await expect(page.locator("#view")).toContainText("Tüm noktalar (24)");
  await expect(page.locator("#view")).toContainText("yürümediğini kanıtlamaz");
  expect(await offscreen(page,"#view")).toEqual([]);

  await page.click(`[data-hday="${day(-1)}"]`);
  await expect(svg).toHaveAttribute("aria-label",/Dün saatlik adımları/);
  await expect(svg.locator("rect")).toHaveCount(24);
  await expect(page.locator("#view")).toContainText("Dün · 2 saatte kayıt var");
  await expect(page.locator('[data-hday="' + day(-1) + '"]')).toHaveAttribute("aria-pressed","true");
  expect(await offscreen(page,"#view")).toEqual([]);
});
