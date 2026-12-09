"use strict";
const {test,expect,state}=require("./fixtures");

test("English is chosen in Settings, covers the shell, More, Settings and About, and survives a reload",async({app,page})=>{
  await app.open({seed:state()});
  await app.tab("more");
  await page.click('[data-tab="settings"]');
  await page.click('[data-lang="en"]');
  await expect(page.locator("#ttl")).toHaveText("Settings");
  await expect(page.locator('nav [data-tab="today"] [data-i18n]')).toHaveText("Today");
  await expect(app.view).toContainText("Appearance and accessibility");
  await expect(app.view).toContainText("Large text and buttons");
  await app.tab("more");
  await expect(app.view).toContainText("Health tracking");
  await expect(app.view).toContainText("History and calendar");
  await page.click('[data-tab="settings"]');
  await page.click('[data-tab="settings-about"]');
  await expect(app.view).toContainText("Food data sources and licences");
  await expect(app.view).toContainText("Your new source of wellbeing");
  const missing=await page.evaluate(()=>T.missing());
  expect(missing,"text shown without an English translation").toEqual([]);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang","en");
  await expect(page.locator('nav [data-tab="today"] [data-i18n]')).toHaveText("Today");
  await app.tab("more");
  await page.click('[data-tab="settings"]');
  await expect(page.locator('[data-lang="en"]')).toHaveAttribute("aria-pressed","true");
});
