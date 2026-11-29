/* Optional step source priority: default keeps the larger of phone and watch; "watch" ignores the phone on days the watch reports steps. */
const {ok,finish}=require("./ok");
const {boot,flush}=require("./html");
(async()=>{
  const w=await boot();
  const ev=s=>w.eval(s),d=ev("calKey()");
  ok("default keeps the old max() rule; bad values are rejected",ev("cleanSettings({}).stepSource")==="max"&&ev("cleanSettings({stepSource:'x'}).stepSource")==="max"&&ev("cleanSettings({stepSource:'watch'}).stepSource")==="watch");

  ev(`S=structuredClone(DEF);S.settings.hcOn=true;setSteps("${d}",100);setHc("${d}",500)`);
  ok("default: the larger source wins and both values are kept",ev(`S.entries[0].v`)===500&&ev(`S.entries[0].ph`)===100&&ev(`S.entries[0].hc`)===500);
  ev(`S.settings.stepSource='watch';stepsRecompute()`);
  ok("switching to watch priority rewrites the day from ph/hc",ev(`S.entries[0].v`)===500&&ev(`S.entries[0].ph`)===100);
  ev(`setSteps("${d}",900)`);
  ok("with watch priority the phone can no longer raise a day that has watch data",ev(`S.entries[0].v`)===500&&ev(`S.entries[0].ph`)===900);
  ev(`setHc("${d}",200)`);
  ok("a lower watch value still corrects the day",ev(`S.entries[0].v`)===200);
  ev(`setHc("${d}",0)`);
  ok("a watch value of zero is missing data, not a wipe of the phone steps",ev(`S.entries[0].v`)===900&&ev(`S.entries[0].ph`)===900&&ev(`S.entries[0].hc`)===0);
  ev(`S.settings.stepSource='max';stepsRecompute()`);
  ok("switching back restores the larger value",ev(`S.entries[0].v`)===900);

  ev(`S.entries=[];S.entries.push({id:S.nextId++,day:"${d}",time:"00:00",type:"steps",v:300,text:""});setHc("${d}",100)`);
  ok("an old record without ph is understood as a phone record",ev(`S.entries[0].ph`)===300&&ev(`S.entries[0].v`)===300);
  ev(`S.settings.stepSource='watch';stepsRecompute()`);
  ok("old backups migrate to watch priority without losing ph",ev(`S.entries[0].v`)===100&&ev(`S.entries[0].ph`)===300);

  ev(`stepToday=900;hcToday=400;hcDay=calKey()`);
  ok("today's display: watch wins when chosen",ev(`stepsShown()`)===400);
  ev(`hcToday=0`);
  ok("a watch value of zero means no watch data, so the phone is used",ev(`stepsShown()`)===900);
  ev(`hcToday=null`);
  ok("no watch data falls back to the phone",ev(`stepsShown()`)===900);
  ev(`hcToday=400;hcDay=calKey();hcAt=Date.now();stepsErr='sensor';S.settings.stepMoveAt=Date.now()`);
  ok("a phone read failure is not shown when the watch is the chosen source",ev(`stepsStatus()`)===""&&/Saat verisi/.test(ev(`stepsFreshText()`)));
  ok("a stalled phone cannot raise the warning when the watch is the source",ev(`stepsStallPhone()`)===0);
  ev(`S.settings.stepSource='max';stepToday=null;hcToday=null;stepsErr=''`);
  ok("default still reports the larger source and phone stalls",ev(`stepsShown()`)===null&&ev(`stepsPhone()`)===300);

  const s=await boot();
  const ev2=code=>s.eval(code),q=x=>s.document.querySelector(x);
  ev2(`S=structuredClone(DEF);S.settings.obDone=true;S.settings.noticeOk=true;S.settings.hcOn=true;S.settings.stepSource='watch';S.entries.push({id:S.nextId++,day:"${d}",time:"00:00",type:"steps",v:900,ph:900,hc:200,text:""});tab='settings-profile';render()`);
  ok("the source choice is offered only when watch reading is on",!!q('[data-stsrc="watch"]')&&!!q('[data-stsrc="max"]')&&q('[data-stsrc="watch"]').getAttribute("aria-pressed")==="true");
  q('[data-stsrc="max"]').click();
  ok("clicking persists the choice and recomputes old days",ev2(`S.settings.stepSource`)==="max"&&ev2(`S.entries[0].v`)===900);
  ev2(`render()`);
  q('[data-stsrc="watch"]').click();
  ok("choosing watch priority drops the phone value from the day",ev2(`S.settings.stepSource`)==="watch"&&ev2(`S.entries[0].v`)===200&&ev2(`S.entries[0].ph`)===900);
  ev2(`tab='settings-profile';S.settings.hcOn=false;render()`);
  ok("the choice is hidden with no watch",!q('[data-stsrc="watch"]'));
  await flush();
  finish();
})().catch(e=>{console.error(e);process.exit(1)});
