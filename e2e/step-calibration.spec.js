"use strict";
/* The user's measured step length replaces the height estimate; the source panel makes the derivation visible. */
const {test,expect,state,entry}=require("./fixtures");

test("20-step measurement changes the distance estimate and is explained",async({app,page})=>{
  const seed=state({heightCm:178},{entries:[entry("steps",4321,"",{x:{ph:4321}})]});
  await app.open({seed});
  await app.go("steps");
  await expect(page.locator("#view")).toContainText("3,2 km");
  await expect(page.locator("#view")).toContainText("Sayım nereden geliyor?");
  await app.go("settings-profile");
  await page.click('[data-act="steplen"]');
  await expect(page.locator("#slsteps")).toHaveValue("20");
  await page.fill("#slmeters","10");
  await page.click('[data-go="steplen"]');
  await expect.poll(async()=>(await app.state()).settings.stepLengthCm).toBe(50);
  await app.go("steps");
  await expect(page.locator("#view")).toContainText("2,2 km");
  await page.click("text=Sayım nereden geliyor?");
  await expect(page.locator("#view")).toContainText("50 cm");
  await expect(page.locator("#view")).toContainText("Ölçtüğün uzunluk kullanılıyor");
});
