"use strict";
const { test, expect, state, entry } = require("./fixtures");

test("Arabic RTL sets dir=rtl, keeps Today/Gym/More/Settings overflow-free, and renders Arabic EXCUE_GL cues", async ({ app, page }) => {
  await app.open({ seed: state({ lang: "ar" }, { entries: [entry("weight", 82.4), entry("water", 500)] }) });
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  for (const tabName of ["today", "gym", "more", "settings"]) {
    if (tabName === "settings") {
      await app.tab("more");
      await page.click('[data-tab="settings"]');
    } else {
      await app.tab(tabName);
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `horizontal overflow in Arabic RTL on ${tabName}`).toBeLessThanOrEqual(1);
  }
  await page.evaluate(() => exSheet("squat"));
  await expect(page.locator("#sheet .cues")).toBeVisible();
  const cueText = await page.locator("#sheet .cues").innerText();
  expect(cueText, "Arabic exercise cues expected from EXCUE_GL").toMatch(/[\u0600-\u06FF]/);
  expect(cueText).not.toContain("Ayaklar");
  const missing = await page.evaluate(() => T.missing());
  expect(missing, "missing Arabic keys on Today/Gym/More/Settings/exSheet").toEqual([]);
});
