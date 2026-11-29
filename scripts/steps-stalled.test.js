/* A counter that stops mid-day: the top complaint about step apps. Warn neutrally, without treating "not carried" as a fault. */
const {ok,finish}=require("./ok");
const {boot,flush,clockAt}=require("./html");
const L=require("../www/modules/log/loglib.js");
const H=36e5,now=Date.parse("2026-11-28T15:30:00"),day={at:now-5*H,ph:2000,hour:15};
const night=[now-27*H,now,100,0];
ok("the nightly rules still fire",L.stalled(...night)&&L.stalled(0,now,0,1001));
ok("a mid-day stall warns after four hours without an increase",L.stalled(0,now,0,0,day)&&L.stalled(0,now,0,0,{...day,at:now-4*H,hour:14}));
ok("no warning before 14:00, before four hours, or on a stale timestamp",!L.stalled(0,now,0,0,{...day,hour:13})&&!L.stalled(0,now,0,0,{...day,at:now-4*H+1})&&!L.stalled(0,now,0,0,{...day,at:now-21*H}));
ok("watch-only or manual steps cannot keep a stalled phone sensor looking alive",!L.stalled(0,now,0,0,{...day,ph:0})&&!L.stalled(0,now,0,0,{...day,at:0}));

(async()=>{
  const C=clockAt("2026-11-28T15:30:00");(0,eval)(C);
  const w=await boot(x=>{
    x.Capacitor={isNativePlatform:()=>true,Plugins:{
      StepCounter:{read:async()=>({steps:2000,snapAt:0,history:{}})},
      Health:{status:async()=>({available:false}),steps:async()=>({days:{}})}
    }};
    x.eval(C);
  });
  const ev=s=>w.eval(s),todo=()=>w.document.querySelector(".todo")?.textContent||"";
  ev("S=structuredClone(DEF);S.settings.obDone=true;S.settings.noticeOk=true;S.settings.stepsOn=true;S.settings.stepWarnDay='';tab='today'");
  await ev("stepsSync()");await flush();
  ok("a first read records when the phone counter last increased",ev("S.settings.stepMoveAt>0&&stepsPhone()===2000")&&/Son artış/.test(ev("stepsFreshText()")),ev("stepsFreshText()"));
  ev("S.settings.stepMoveAt=Date.now()-5*3600000;render()");
  ok("the warning appears with neutral wording and both actions",/Adım sayımı durmuş olabilir/.test(todo())&&/Telefonu taşımıyorsan sorun yok/.test(todo())&&!!w.document.querySelector('[data-act="stepsfix"]')&&!!w.document.querySelector('[data-act="stepshide"]'),todo().slice(0,300));
  const at=ev("S.settings.stepMoveAt");
  await ev("stepsSync()");await flush();
  ok("rereading the same count does not reset the stall clock",ev("S.settings.stepMoveAt")===at);
  w.document.querySelector('[data-act="stepshide"]').click();
  ok("Bugün gizle hides it for the day",ev("S.settings.stepWarnDay")===ev("calKey()")&&!/Adım sayımı durmuş/.test(todo()));
  ev("S.settings.stepWarnDay='';Log.find(x=>x.type==='steps').ph=0;Log.find(x=>x.type==='steps').v=2000;render()");
  ok("watch steps alone do not trigger the phone-stall warning",!/Adım sayımı durmuş/.test(todo()),todo().slice(0,200));
  ok("a stale or future timestamp is rejected on load",ev("cleanSettings({stepMoveAt:Date.now()-86400000}).stepMoveAt")===0&&ev("cleanSettings({stepMoveAt:Date.now()+86400000}).stepMoveAt")===0&&ev(`cleanSettings({stepMoveAt:${at}}).stepMoveAt`)===at);
  finish();
})().catch(e=>{console.error(e);process.exit(1)});
