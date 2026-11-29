/* Hourly step buckets: native readings carry 24 counts per day; the report shows them with an honest gap note. */
const {ok,finish}=require("./ok");
const {boot,flush,clockAt}=require("./html");
const HOURS=Array.from({length:24},(_,i)=>[8,9,12,18].includes(i)?(i+1)*137:0);
const OLD=Array.from({length:24},(_,i)=>[7,13].includes(i)?(i+1)*61:0);
(async()=>{
  const C=clockAt("2026-11-28T15:30:00");(0,eval)(C);
  const w=await boot(x=>{
    x.eval(C);
    x.Capacitor={isNativePlatform:()=>true,Plugins:{
      StepCounter:{isAvailable:async()=>({available:true}),requestAccess:async()=>({granted:true}),start:async()=>({}),read:async()=>({steps:4321,snapAt:111,history:{},hours:HOURS,historyHours:{"2026-11-27":HOURS,"2026-11-26":OLD}})},
      Health:{status:async()=>({available:false}),steps:async()=>({days:{}})}
    }};
  });
  const ev=s=>w.eval(s),q=s=>w.document.querySelector(s),txt=()=>q("#view").textContent;
  ok("cleanSettings keeps 24 valid integers per day and rejects malformed or excess days",
    ev("cleanSettings({stepHours:{'2026-11-27':Array(24).fill(7)}}).stepHours['2026-11-27'].length")===24&&
    ev("Object.keys(cleanSettings({stepHours:{'2026-11-27':[1,2]}}).stepHours).length")===0&&
    ev("Object.keys(cleanSettings({stepHours:Object.fromEntries(Array.from({length:10},(_,i)=>['2026-11-'+String(i+1).padStart(2,'0'),Array(24).fill(1)]))}).stepHours).length")===8);

  ev("S=structuredClone(DEF);S.settings.obDone=true;S.settings.noticeOk=true;S.settings.stepsOn=true;S.settings.stepHours={};tab='steps'");
  await ev("stepsSync()");await flush();
  const saved=JSON.parse(ev("JSON.stringify(S.settings.stepHours[calKey()])"));
  ok("a native read stores today's hourly buckets",Array.isArray(saved)&&saved.length===24&&saved[8]===1233,saved?.slice(8,10));
  ok("finished days' buckets are stored too",JSON.parse(ev("JSON.stringify(S.settings.stepHours['2026-11-27'])"))[18]===2603);
  ev("render()");
  ok("the report offers an hourly view",/Saatlik adımlar/.test(txt()));
  const svg=q('svg[aria-label^="Bugün saatlik"]');
  ok("the hourly chart has 24 bars and a text alternative",!!svg&&svg.querySelectorAll("rect").length===24&&/Tüm değerler tabloda/.test(svg.getAttribute("aria-label")),svg?.querySelectorAll("rect").length);
  ok("the gap note does not call an empty hour 'no walking'",/sonraki okumanın saatine geçer/.test(txt())&&!/hiç yürümedin/.test(txt()));
  ev(`chartTip(document.querySelector('svg[aria-label^="Bugün saatlik"]'),0)`);
  ok("touching an hourly bar shows a value bubble",!!q('svg[aria-label^="Bugün saatlik"] .tip'));
  ok("a day picker offers the stored days",w.document.querySelectorAll("[data-hday]").length===3&&!!q('[data-hday="2026-11-27"]'));
  ev("OPEN.add('hourly')"); // jsdom does not fire the native toggle event on a summary click
  q('[data-hday="2026-11-27"]').click();
  ok("choosing another day redraws the chart and keeps the panel open",ev("hourDay")==="2026-11-27"&&/Dün saatlik adımları/.test(q('svg[aria-label*="saatlik adımları"]').getAttribute("aria-label"))&&q('details[data-keep="hourly"]').hasAttribute("open"));
  ok("the chosen day's buckets are shown, not today's",JSON.parse(ev(`JSON.stringify(S.settings.stepHours[hourDay])`))[8]===1233&&q('svg[aria-label*="saatlik adımları"]').querySelectorAll("rect").length===24);
  q('[data-hday="2026-11-26"]').click();
  ok("an older day works too",ev("hourDay")==="2026-11-26"&&JSON.parse(ev(`JSON.stringify(S.settings.stepHours[hourDay])`))[13]===854);
  finish();
})().catch(e=>{console.error(e);process.exit(1)});
