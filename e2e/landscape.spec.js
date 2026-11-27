"use strict";
const {test,expect,state,offscreen}=require("./fixtures");

/* Landscape: the page does not scroll sideways and no interactive element leaves the screen. */
const noOverflow=async(page,what)=>{
  const o=await page.evaluate(()=>({sw:document.documentElement.scrollWidth,bw:document.body.scrollWidth,w:innerWidth}));
  expect(o.sw,what+": page scrolls sideways").toBeLessThanOrEqual(o.w);expect(o.bw,what+": body overflows").toBeLessThanOrEqual(o.w);
  expect(await offscreen(page),what+": element off screen").toEqual([]);
};
const rotate=async page=>{const v=page.viewportSize();await page.setViewportSize({width:v.height,height:v.width})};

test.describe("Landscape (rotating from portrait)",()=>{
  test("Today and Gym: no shift or overflow after rotating, nor after rotating back",async({app,page})=>{
    await app.open({seed:state()});
    await noOverflow(page,"portrait Today");
    await rotate(page);
    expect(await page.evaluate(()=>innerWidth>innerHeight)).toBe(true);
    await noOverflow(page,"landscape Today");
    await app.tab("gym");await noOverflow(page,"landscape Gym");
    await rotate(page);
    await noOverflow(page,"portrait Gym");
    await app.tab("today");await noOverflow(page,"portrait Today (after rotating back)");
  });
});
