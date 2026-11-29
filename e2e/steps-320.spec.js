"use strict";
/* The narrowest supported phone. The step chart uses a fixed 320-unit viewBox with sparse date labels here. */
const {test,expect,state,entry,offscreen}=require("./fixtures");

test.describe("step chart at 320 px",()=>{
  test.use({viewport:{width:320,height:640}});
  const seed=()=>{
    const entries=[];
    for(let i=29;i>=1;i--)entries.push(entry("steps",3000+((i*1373)%5000),"",{d:-i}));
    return state({stepsOn:true,stepGoal:8000},{entries});
  };
  const bars=page=>page.locator('svg.bars[data-tip] rect');

  test("30-day chart fits the screen, labels stay inside, and the range selector works",async({app,page})=>{
    await app.open({seed:seed(),native:{steps:4321}});
    await app.go("steps");
    const svg=page.locator('svg.bars[data-tip]');
    await expect(svg).toHaveAttribute("viewBox","0 0 320 130");
    await expect(bars(page)).toHaveCount(14); // default range
    await page.click('[data-sr="30"]');
    await expect(bars(page)).toHaveCount(30);
    const box=await page.evaluate(()=>({w:innerWidth,doc:document.documentElement.scrollWidth}));
    expect(box.doc,"no horizontal overflow at 320 px").toBeLessThanOrEqual(box.w+1);
    expect(await offscreen(page,"#view"),"interactive elements inside the viewport").toEqual([]);
    const labels=await page.evaluate(()=>[...document.querySelectorAll("svg.bars text")].map(t=>{const r=t.getBoundingClientRect();return {s:t.textContent,l:Math.round(r.left),r:Math.round(r.right)}}));
    expect(labels.length,"some date labels are shown").toBeGreaterThan(0);
    for(const l of labels){expect(l.l,"date label starts inside the screen").toBeGreaterThanOrEqual(-1);expect(l.r,"date label ends inside the screen").toBeLessThanOrEqual(321)}

    for(const [sel,count] of [[7,7],[30,30],[0,6]]){ // 6 Ekim: "Bu ay" has six days
      await page.click(`[data-sr="${sel}"]`);
      await expect(bars(page)).toHaveCount(count);
      expect(await offscreen(page,"#view")).toEqual([]);
    }
  });

  test("touching the chart opens a value bubble that is not clipped",async({app,page})=>{
    await app.open({seed:seed(),native:{steps:4321}});
    await app.go("steps");
    await page.evaluate(()=>{window.Capacitor.Plugins.StepCounter.read=async()=>({steps:4321,snapAt:111,history:{}})});
    const svg=page.locator('svg.bars[data-tip]');
    await svg.scrollIntoViewIfNeeded();
    await page.evaluate(()=>window.scrollBy(0,100)); // the fixed bottom nav covers the lower edge of the viewport
    const r=await svg.boundingBox();
    await page.mouse.click(r.x+r.width/2,r.y+r.height/2);
    /* Read in the same turn: the live counter repaints the screen every few seconds and would drop the bubble. */
    const tip=await page.evaluate(()=>{
      const t=document.querySelector("svg.bars .tip"),r=document.querySelector("svg.bars").getBoundingClientRect(),b=t?.querySelector("rect").getBoundingClientRect();
      return t?{text:t.querySelector("text").textContent,l:b.left,r:b.right,sl:r.left,sr:r.right}:null;
    });
    expect(tip,"touch opens a value bubble").not.toBeNull();
    expect(tip.text,"bubble carries a value").toMatch(/\d/);
    expect(tip.l,"bubble starts inside the chart").toBeGreaterThanOrEqual(tip.sl-1);
    expect(tip.r,"bubble ends inside the chart").toBeLessThanOrEqual(tip.sr+1);
    await page.mouse.click(5,5);
    await expect(svg.locator(".tip")).toHaveCount(0);
  });
});
