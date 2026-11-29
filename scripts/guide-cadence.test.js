/* Guided interval walk: neutral step-rate context from the phone counter, never a score. */
const {ok,finish}=require("./ok");
const {boot,flush}=require("./html");
const L=require("../www/modules/gym/guidelib.js");
ok("cadence: a long phase gives steps per minute; a short or negative sample is not shown",L.cadence(300,180000)===100&&L.cadence(60,60000)===60&&L.cadence(300,10000)===null&&L.cadence(-5,180000)===null&&L.cadence(NaN,180000)===null);
(async()=>{
  const w=await boot(x=>{
    x.Capacitor={isNativePlatform:()=>true,Plugins:{
      StepCounter:{isAvailable:async()=>({available:true}),requestAccess:async()=>({granted:true}),start:async()=>({}),read:async()=>({steps:5000,snapAt:111,history:{},hours:[],historyHours:{}})},
      Health:{status:async()=>({available:false}),steps:async()=>({days:{}})},
      Speech:{speak:async()=>{},stop:async()=>{}},DeviceHelp:{keepAwake:async()=>{},info:async()=>({manufacturer:"Test"})}
    }};
  });
  const ev=s=>w.eval(s),q=s=>w.document.querySelector(s),gt=()=>q("#guide").textContent;
  ev("S=structuredClone(DEF);S.settings.obDone=true;S.settings.stepsOn=true;gdStart('f:iwt30')");
  await ev("stepsSync()");await flush();
  ev("GuideLib.finish(gd.st,Date.now());gdEnter()");
  ok("a walk phase starts a cadence sample",ev("!!gd.cadPrev&&gd.st.ph[gd.st.i].ex")==="fastwalk");
  ev("stepToday=5300;gd.cadPrev.at=Date.now()-180000;gdCadEnter(Date.now());gdRender()");
  ok("the walk shows a neutral step rate",ev("gd.cad")===100&&/Hızlı yürüyüş: ~100 adım\/dk/.test(q("#gdcad").textContent)&&/tahmini, iyi\/kötü değerlendirmesi değil/.test(q("#gdcad").textContent),q("#gdcad").textContent);
  ev("gdFinish(true)");
  ok("the rate is also in the summary, still without a verdict",/Son hızlı faz: ~100 adım\/dk/.test(gt())&&!/iyi performans|çok yavaş|çok hızlı/.test(gt()));
  ev("clearInterval(gdTick.iv);gd=null;S.settings.stepsOn=true;gdStart('f:tabata4')");
  await ev("stepsSync()");await flush();
  ev("stepToday=5600;gd.cadPrev={at:Date.now()-180000,v:5000};gdCadEnter(Date.now());gdRender()");
  ok("non-walk flows never show a step rate",ev("gd.cad")===null&&q("#gdcad").hidden===true);
  ev("clearInterval(gdTick.iv);gd=null");
  finish();
})().catch(e=>{console.error(e);process.exit(1)});
