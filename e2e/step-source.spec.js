"use strict";
/* Watch priority is opt-in: the old max() rule stays the default and switching rewrites stored days from ph/hc. */
const {test,expect,state,entry}=require("./fixtures");

test("step source choice is opt-in and recomputes past days",async({app,page})=>{
  const seed=state({hcOn:true,stepsOn:true,stepSource:"max"},{entries:[entry("steps",900,"",{x:{ph:900,hc:200}})]});
  await app.open({seed});
  await app.go("settings-profile");
  const watch=page.locator('[data-stsrc="watch"]'),max=page.locator('[data-stsrc="max"]');
  await expect(max).toHaveAttribute("aria-pressed","true");
  await watch.click();
  await expect(watch).toHaveAttribute("aria-pressed","true");
  await expect.poll(async()=>(await app.state()).settings.stepSource).toBe("watch");
  const s=await app.state(),e=s.entries.find(x=>x.type==="steps");
  expect(e.v,"the watch value is kept even when smaller").toBe(200);
  expect(e.ph,"the phone value is kept for switching back").toBe(900);
  await max.click();
  await expect.poll(async()=>(await app.state()).entries.find(x=>x.type==="steps").v).toBe(900);
});
