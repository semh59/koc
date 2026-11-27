/* User chooses the big metric: calories (default) or steps — Today ring and widget focus. */
const {ok,finish}=require("./ok");
const {boot}=require("./html");
(async()=>{
  const sent=[];
  const w=await boot(x=>{x.Capacitor={isNativePlatform:()=>true,Plugins:{Widget:{update:async d=>{sent.push(d)}}}}});
  const ev=s=>w.eval(s),q=s=>w.document.querySelector(s),all=s=>[...w.document.querySelectorAll(s)];
  ok("default big metric is calories",ev("DEF.settings.todayBig")==="kcal");
  ok("cleanSettings keeps steps and rejects unknown values",ev("cleanSettings({todayBig:'steps'}).todayBig")==="steps"&&ev("cleanSettings({todayBig:'x'}).todayBig")==="kcal");
  ev("S=structuredClone(DEF);S.settings.obDone=true;S.settings.noticeOk=true;S.settings.kcal=2000;S.settings.stepsOn=true;add('steps',4321,'manual');tab='today';render()");
  ok("default: the big ring is calories and steps stay mini",q(".rings>.rbtn .rl").textContent==="Kalori"&&q(".rings>.rbtn .ring").classList.contains("main")&&q('[data-tab="steps"].rbtn .ring').classList.contains("mini"));
  ev("tab='settings';render()");
  ok("settings exposes a labelled calorie/steps choice",!!q('[data-bigr="kcal"]')&&!!q('[data-bigr="steps"]')&&q('[data-bigr="kcal"]').closest('[role="group"]').getAttribute("aria-labelledby")==="bigrl");
  q('[data-bigr="steps"]').click();
  ok("the choice is persisted",ev("S.settings.todayBig")==="steps");
  ev("tab='today';render()");
  ok("choosing steps swaps the big ring and makes calories small",q(".rings>.rbtn").dataset.tab==="steps"&&q(".rings>.rbtn .rl").textContent==="Adım"&&q(".rings>.rbtn .ring").classList.contains("main")&&all(".rmini .rl").some(e=>e.textContent==="Kalori"));
  sent.length=0;ev("widgetLast='';widgetPush()");
  ok("widget payload carries the steps focus",sent.length===1&&sent[0].focus==="steps",sent);
  ev("tab='settings';render()");q('[data-bigr="kcal"]').click();
  ev("tab='today';render()");sent.length=0;ev("widgetLast='';widgetPush()");
  ok("switching back restores the calorie focus",ev("S.settings.todayBig")==="kcal"&&q(".rings>.rbtn .rl").textContent==="Kalori"&&sent.length===1&&sent[0].focus==="kcal",sent);
  finish();
})().catch(e=>{console.error(e);process.exit(1)});
