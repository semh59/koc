/* Evidence-backed step accuracy UX: no unsourced claim, neutral status, freshness and goal context. */
const {ok,finish}=require("./ok");
const {boot,read,flush}=require("./html");
(async()=>{
  const src=read("modules/motion/stepsui.js");
  ok("no unsourced 5-10% accuracy claim in source",!/\d+\s*-\s*\d+\s*%/u.test(src)&&!src.includes("sapma %"),src.match(/.{0,40}%5.{0,60}/u)?.[0]);
  ok("honest, conditional wording exists in source",/eksik olabilir/.test(src)&&/tahmini/.test(src));

  const w=await boot();
  const ev=s=>w.eval(s),view=()=>w.document.querySelector("#view").textContent;
  let fail=false;
  w.Capacitor={isNativePlatform:()=>true,Plugins:{
    StepCounter:{read:async()=>{if(fail)throw new Error("sensor");return {steps:4321,snapAt:111,history:{}}}},
    Health:{status:async()=>({available:true,granted:true,sleep:true,hr:true}),steps:async()=>{if(fail)throw new Error("hc");return {days:{}}}}
  }};
  ev("S=structuredClone(DEF);S.settings.obDone=true;S.settings.noticeOk=true;S.settings.stepsOn=true;S.settings.hcOn=true;add('steps',4321,'manual');tab='steps';render()");
  await ev("hcSync(true)");await flush();ev("render()");
  ok("the steps screen explains the real limits",/telefonu taşıdığın adımlar/.test(view())&&/yavaş yürüyüş/.test(view())&&/eksik olabilir/.test(view()),view().slice(-320));
  ok("the steps screen labels estimates as estimates",/tahmini mesafe|tahmini/.test(view())&&/tahmini enerji/.test(view())===false||/tahmini/.test(view()));
  ok("the steps screen shows data freshness",/Son veri/.test(view()),view().slice(-320));
  ok("the goal context is neutral and sourced",/7\.000/.test(view())&&/gözlemsel/iu.test(view())&&ev("S.settings.stepGoal")===8000);

  fail=true;
  await ev("stepsSync()");await flush();
  ok("a sensor failure becomes a neutral status, not a toast",/sensör/.test(ev("stepsStatus()"))&&!/okunamadı|hata/i.test(ev("stepsStatus()")),ev("stepsStatus()"));
  await ev("hcSync(true)");await flush();
  ok("a Health Connect failure becomes a neutral status",/saat/.test(ev("hcStatusText()")),ev("hcStatusText()"));
  ev("render()");
  ok("the failure is visible on screen without red alarm wording",/Son veri yok|veri yok|Sensör/.test(view())&&!/başarısız|hata!/iu.test(view()),view().slice(-320));
  fail=false;
  await ev("stepsSync()");await flush();
  ok("a successful read clears the status",ev("stepsStatus()")==="",ev("stepsStatus()"));
  finish();
})().catch(e=>{console.error(e);process.exit(1)});
