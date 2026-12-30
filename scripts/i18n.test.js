/* Localization: Turkish source fallback, placeholders and reordering, plural forms, catalog parity, and no untranslated text on the converted screens (Today, More, Settings, About). */
const {ok,finish}=require("./ok");
const {boot,listJs,read,flush}=require("./html");
(async()=>{
  const w=await boot();
  const ev=s=>w.eval(s);
  ok("the default language is Turkish and an unknown source text is returned unchanged",ev("T.lang()")==="tr"&&ev("T('Bugün')")==="Bugün"&&ev("document.documentElement.lang")==="tr");
  ok("the date stays the same in Turkish and is written the English way",ev("T.fdate('2026-10-02')")==="2 Eki"&&ev("T.fdate('2025-10-02',true)")==="2 Eki 2025"&&ev("(T.use('en'),T.fdate('2026-10-02'))")==="Oct 2"&&ev("T.fdate('2025-10-02',true)")==="Oct 2, 2025"&&ev("T.weekday(2)")==="Tuesday");
  ev("T.use('en')");
  ok("English is applied to the static shell (nav label) and the html lang",ev("T('Bugün')")==="Today"&&w.document.querySelector('nav [data-tab="today"] [data-i18n]').textContent==="Today"&&ev("document.documentElement.lang")==="en");
  const cat=ev("T.catalog('en')"),ph=s=>[...String(s).matchAll(/\{(\d+)\}/g)].map(m=>m[1]).sort().join(",");
  const bad=Object.entries(cat).filter(([k,v])=>!v.trim()||v.split("|").some(f=>!f.trim()||ph(k)!==ph(f))).map(([k])=>k);
  ok("every English entry is non-empty, keeps the same placeholders in every form and has two plural forms when it uses one",Object.keys(cat).length>0&&bad.length===0,bad);
  const src=[...listJs().filter(f=>f!=="kernel/i18n-en.js"),"index.html"].map(f=>read(f).replace(/\\"/g,'"').replace(/\s+/g," ")).join(" ");
  const dead=Object.keys(cat).filter(k=>{
    if(k.includes("<b class"))return false; // markup built from an icon call and a number
    const re=new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g,m=>"\\"+m).replace(/\\\{\d+\\\}/g,"[\\s\\S]*?"));
    return !re.test(src);
  });
  ok("every English entry is used by a source file (no stale keys)",dead.length===0,dead);
  ev("T.add('en',{'X {0}, Y {1}':'Y {1}, X {0}','{0} şey':'{0} thing|{0} things'})");
  ok("a translation can reorder the values of a tagged template",ev("T`X ${'a'}, Y ${'b'}`")==="Y b, X a");
  ok("a plural translation picks the form by the numeric value",ev("T`${1} şey`")==="1 thing"&&ev("T`${0} şey`")==="0 things"&&ev("T`${5} şey`")==="5 things");
  ev("T('çevrilmemiş metin')");
  ok("an untranslated text stays Turkish and is reported by missing()",ev("T.missing()").includes("çevrilmemiş metin")&&ev("T('çevrilmemiş metin')")==="çevrilmemiş metin");
  ev("T.use('en');S.settings.obDone=false;tab='today';render()");
  ok("onboarding shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev(`document.querySelector('[data-ob="next"]').click()`);
  ok("onboarding form shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev(`document.getElementById("obcm").value="178";document.getElementById("obkg").value="84";document.getElementById("obage").value="35";document.querySelector('[data-ob="next"]').click()`);
  if(!ev(`!!document.getElementById("obtarget")`))throw new Error("the target summary did not open");
  ok("onboarding summary shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev("Object.assign(ob,obFresh());render();T.use('en')");
  for(const t of ["more","settings","settings-about"])ev(`tab=${JSON.stringify(t)};render()`);
  ok("More, Settings and About show no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  /* Corrupt-state recovery view. */
  ev(`globalThis.__rec=recovery;T.use('en');recovery=true;render()`);
  if(!ev(`!!document.querySelector('[data-act="recexp"]')`))throw new Error("the corrupt-records view did not render");
  ok("the corrupt-records view shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the corrupt-records view shows English text",ev(`document.querySelector("#view").textContent`).includes("Your records could not be read")&&ev(`document.querySelector("#view").textContent`).includes("Export raw data")&&ev("T.missing()").length===0,ev(`document.querySelector("#view").textContent`));
  ev(`recovery=globalThis.__rec;delete globalThis.__rec;T.use('en');render()`);
  /* Pulse: open the real More-tab row with one saved measurement. */
  ev(`globalThis.__plE=S.pulse;globalThis.__plOb=S.settings.obDone;S.pulse=[{id:1,day:dayKey(),time:"10:00",bpm:72}];S.settings.obDone=true;T.use('en');tab='more';render();document.querySelector('[data-pl="open"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.querySelector('[data-pl]')`))throw new Error("the pulse sheet did not open");
  ok("the pulse sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the pulse sheet shows English text",ev(`document.querySelector("#sheet").textContent`).includes("Your camera measurements")&&ev(`document.querySelector("#sheet").textContent`).includes("not a medical device")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  /* Pulse progress and result sheets, driven through the real render functions. */
  ev(`globalThis.__plBpm=plBpm;T.use('en');plScreen('',0)`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("plmsg")`))throw new Error("the pulse progress sheet did not open");
  ok("the pulse progress sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the pulse progress sheet shows the English countdown",ev(`document.getElementById("plmsg").textContent`)==="30 s"&&ev("T.missing()").length===0,ev(`document.getElementById("plmsg").textContent`));
  ev(`T.use('en');plResult({ok:true,bpm:72})`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("plbpm")`))throw new Error("the pulse result sheet did not open");
  ok("the pulse result sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the pulse result sheet shows English labels",ev(`document.querySelector("#sheet").textContent`).includes("beats / min")&&ev(`document.querySelector("#sheet").textContent`).includes("Measure again")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`T.use('en');plResult({ok:false,reason:'finger',dg:null})`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.querySelector('[data-pl="start"]')`))throw new Error("the pulse error sheet did not open");
  ok("the pulse error sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the pulse error sheet shows English text",ev(`document.querySelector("#sheet").textContent`).includes("Your finger did not cover")&&ev(`document.querySelector("#sheet").textContent`).includes("No number was recorded")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();plBpm=globalThis.__plBpm;delete globalThis.__plBpm;S.pulse=globalThis.__plE;S.settings.obDone=globalThis.__plOb;delete globalThis.__plE;delete globalThis.__plOb;T.use('en')`);
  ev("T.use('en');tab='settings-reminders';render()");
  ok("Settings > Reminders shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev("T.use('en');tab='settings-profile';render()");
  ok("Settings > Profile shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  /* Step length: opened through the real Profile link; only validation is exercised so no setting is changed. */
  ev(`globalThis.__slOb=S.settings.obDone;T.use('en');S.settings.obDone=true;tab='settings-profile';render();document.querySelector('[data-act="steplen"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("slmeters")`))throw new Error("the step length sheet did not open");
  ok("the step length sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the step length sheet shows English text",ev(`document.querySelector("#sheet").textContent`).includes("Measure your step length")&&ev(`document.querySelector("#sheet").textContent`).includes("Distance (metres)")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`document.getElementById("slsteps").value="5";document.querySelector('[data-go="steplen"]').click()`);
  ok("the step length validation is English",ev(`document.querySelector("#tmsg").textContent`)==="Enter a step count between 10 and 200"&&ev("T.missing()").length===0,ev(`document.querySelector("#tmsg").textContent`));
  ev(`closeSheet();S.settings.obDone=globalThis.__slOb;delete globalThis.__slOb;T.use('en')`);
  /* Health notes: opened from the real Profile button. */
  ev(`globalThis.__hnOb=S.settings.obDone;T.use('en');S.settings.obDone=true;tab='settings-profile';render();document.querySelector('[data-act="health"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("hn")`))throw new Error("the health notes sheet did not open");
  ok("the health notes sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the health notes sheet shows English text",ev(`document.querySelector("#sheet").textContent`).includes("What the safety brake needs to know")&&ev(`document.querySelector("#sheet").textContent`).includes("Illnesses, medications and other notes")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();S.settings.obDone=globalThis.__hnOb;delete globalThis.__hnOb;T.use('en')`);
  ev("T.use('en');tab='settings-data';render()");
  ok("Settings > Data shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev(`globalThis.__pvOb=S.settings.obDone;T.use('en');S.settings.obDone=true;tab='settings-data';render();document.querySelector('[data-pv="open"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")`))throw new Error("the privacy sheet did not open");
  ok("the privacy sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev("closeSheet();S.settings.obDone=globalThis.__pvOb;delete globalThis.__pvOb");
  ev("T.use('en');tab='settings-modules';render()");
  ok("Settings > Modules shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  /* Permissions: the browser branch has no settings screen, so open the real sheet directly. */
  ev(`T.use('en');pmSheet()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")`))throw new Error("the permissions sheet did not open");
  ok("the permissions sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the permissions sheet shows English text",ev(`document.querySelector("#sheet").textContent`).includes("Permissions are shown only in the app on the phone.")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev("closeSheet();T.use('en')");
  /* Xiaomi one-time settings and the manual settings path: fake only the phone's DeviceHelp plugin. */
  ev(`T.use('en');sheetOem()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.querySelector('[data-act="oem1"]')`))throw new Error("the Xiaomi settings sheet did not open");
  ok("the Xiaomi settings sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the Xiaomi settings sheet shows English text",ev(`document.querySelector("#sheet").textContent`).includes("Lock it in recent apps")&&ev(`document.querySelector("#sheet").textContent`).includes("Autostart: enable NeoWell")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`globalThis.__capDh=window.Capacitor;window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>"android",Plugins:{DeviceHelp:{openAutostart:async()=>({opened:"details"})}}};T.use('en');closeSheet();openDH('openAutostart')`);
  await flush();
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.querySelector('[data-pm="close"]')`))throw new Error("the manual settings sheet did not open");
  ok("the manual settings sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the manual settings sheet shows English path",ev(`document.querySelector("#sheet").textContent`).includes("Open the setting yourself")&&ev(`document.querySelector("#sheet").textContent`).includes("Autostart > enable NeoWell")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();window.Capacitor=globalThis.__capDh;delete globalThis.__capDh;T.use('en')`);
  /* Notification test: fake only the phone notification plugin, then check the diagnostic text. */
  ev(`globalThis.__capN=window.Capacitor;window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>"android",Plugins:{LocalNotifications:{checkPermissions:async()=>({display:"denied"}),checkExactNotificationSetting:async()=>({exact_alarm:"denied"}),getPending:async()=>({notifications:[]})}}};T.use('en');notifTest()`);
  await flush();
  ok("the notification test diagnostic is English",ev("notifDiag").includes("Notification permission: off")&&ev("notifDiag").includes("Exact alarm: off")&&ev("T.missing()").length===0,ev("notifDiag"));
  ev(`window.Capacitor=globalThis.__capN;delete globalThis.__capN;T.use('en')`);
  /* App lock screen: fake only the phone biometric prompt. */
  ev(`globalThis.__capL=window.Capacitor;window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>"android",Plugins:{AppLock:{authenticate:async()=>({ok:false,cancelled:true}),status:async()=>({secure:true}),setSecure:async()=>({})}}};T.use('en');lockShow()`);
  await flush();
  if(!ev(`!document.getElementById("lock").hidden`))throw new Error("the app lock screen did not open");
  ok("the app lock screen shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the app lock screen shows English text",ev(`document.getElementById("lock").textContent`).includes("NeoWell is locked")&&ev(`document.getElementById("lock").textContent`).includes("Authenticate to unlock")&&ev("T.missing()").length===0,ev(`document.getElementById("lock").textContent`));
  ev(`lockOpen();window.Capacitor=globalThis.__capL;delete globalThis.__capL;T.use('en')`);
  /* Medication notify-close-one: open through the real Settings > Modules button, check the validation message, then restore the number without saving. */
  ev(`globalThis.__near=S.settings.medNear;globalThis.__nearOn=S.settings.medOn;globalThis.__nearOb=S.settings.obDone;S.settings.medNear="";S.settings.medOn=true;T.use('en');S.settings.obDone=true;tab='settings-modules';render();document.querySelector('[data-md="near"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")`))throw new Error("the medication notify-close-one sheet did not open");
  ok("the medication notify-close-one sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev(`document.getElementById("mdnear").value="123";document.querySelector('[data-md="nearsave"]').click()`);
  ok("the medication notify-close-one validation is English",ev(`document.getElementById("mdnearerr").textContent`)==="The number must be 7-15 digits and may start with +."&&ev("T.missing()").length===0,ev(`document.getElementById("mdnearerr").textContent`));
  ev(`closeSheet();S.settings.medNear=globalThis.__near;S.settings.medOn=globalThis.__nearOn;S.settings.obDone=globalThis.__nearOb;delete globalThis.__near;delete globalThis.__nearOn;delete globalThis.__nearOb;T.use('en')`);
  ev("T.use('en');tab='meds';render()");
  ok("Meds shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  /* Taken-time edit: seed one taken dose, open its real chip, then check validation and restore everything. */
  ev(`globalThis.__mds=S.meds;globalThis.__mlg=S.medLog;globalThis.__mOn=S.settings.medOn;globalThis.__mOb=S.settings.obDone;
    S.meds=[{id:1,n:"Test ilaç",t:["08:00"],on:true,s:dayKey()}];S.medLog=[{id:1,m:1,day:dayKey(),slot:"08:00",st:"t",at:"08:30"}];
    S.settings.medOn=true;S.settings.obDone=true;T.use('en');tab='meds';render()`);
  ok("Meds with a taken dose shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev(`T.use('en');document.querySelector('[data-md="at:1:08:00:'+dayKey()+'"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("mat")`))throw new Error("the taken-time sheet did not open");
  ok("the taken-time sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the taken-time sheet shows English labels",ev(`document.querySelector("#sheet").textContent`).includes("Edit the time taken")&&ev(`document.querySelector("#sheet").textContent`).includes("Time taken")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`document.getElementById("mat").value="";document.querySelector('[data-md^="atsave:"]').click()`);
  ok("the taken-time validation is English",ev(`document.getElementById("matw").textContent`)==="Enter a time, e.g. 08:30"&&ev("T.missing()").length===0,ev(`document.getElementById("matw").textContent`));
  ev(`closeSheet();S.meds=globalThis.__mds;S.medLog=globalThis.__mlg;S.settings.medOn=globalThis.__mOn;S.settings.obDone=globalThis.__mOb;delete globalThis.__mds;delete globalThis.__mlg;delete globalThis.__mOn;delete globalThis.__mOb;T.use('en');render()`);
  /* Alarm records: fake only the phone's alarm-log plugin, with no detected problems. */
  ev(`globalThis.__capW=window.Capacitor;window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>"android",Plugins:{MedWake:{log:async()=>({items:[{a:"SET",n:1,t:1},{a:"WAKE",t:2}],state:{},sdk:34})}}};T.use('en');medWakeLog()`);
  await flush();
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("wlog")`))throw new Error("the alarm records sheet did not open");
  ok("the alarm records sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the alarm records sheet shows English labels",ev(`document.querySelector("#sheet").textContent`).includes("Alarm logs")&&ev(`document.querySelector("#sheet").textContent`).includes("Recent records")&&ev(`document.querySelector("#sheet").textContent`).includes("Clear records")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();window.Capacitor=globalThis.__capW;delete globalThis.__capW;T.use('en')`);
  ev("T.use('en');S.settings.obDone=true;tab='meds';render();document.querySelector('[data-md=\"new\"]').click()");
  ok("the medication add sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev("medClose();S.settings.obDone=false");
  ev("T.use('en');tab='steps';render()");
  ok("Steps shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev(`S.settings.stepHours={[dayKey()]:Array.from({length:24},(_,i)=>i===9?500:0)};S.entries.push({id:9,day:dayKey(),time:"11:00",type:"steps",v:5000,text:"manual"});S.nextId=10`);
  ev("T.use('en');tab='steps';render()");
  ok("Steps with records shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  /* Manual step entry: open through the real stepsadd action, then save a value. */
  ev(`globalThis.__stEnt=S.entries.slice();globalThis.__stNid=S.nextId;globalThis.__stOb=S.settings.obDone;T.use('en');S.settings.obDone=true;tab='steps';render();document.querySelector('[data-act="stepsadd"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")`))throw new Error("the manual step entry sheet did not open");
  ok("the manual step entry sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev(`document.getElementById("fv").value="500";document.querySelector('[data-go="steps"]').click()`);
  ok("the manual step entry saves with an English success toast",ev(`document.querySelector("#tmsg").textContent`)==="500 steps added",ev(`document.querySelector("#tmsg").textContent`));
  ev(`S.entries=globalThis.__stEnt;S.nextId=globalThis.__stNid;S.settings.obDone=globalThis.__stOb;closeSheet();save();delete globalThis.__stEnt;delete globalThis.__stNid;delete globalThis.__stOb;T.use('en')`);
  /* Manual walk: set a stopped outing, open the record sheet through its real button, check the chips and validation. */
  ev(`globalThis.__walk=S.walk;globalThis.__walkKind=wKind;const __wb=new Date();__wb.setHours(12,0,0,0);S.walk={t0:+__wb-15*60000,t1:+__wb-5*60000,s0:1000,s1:1300};wKind='w';T.use('en');tab='steps';render()`);
  if(!ev(`!!document.querySelector('[data-w="sheet"]')`))throw new Error("the stopped walk card did not render");
  ok("the stopped walk card shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev(`document.querySelector('[data-w="sheet"]').click()`);
  await flush();
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("wmin")`))throw new Error("the walk record sheet did not open");
  ok("the walk record sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the walk record sheet shows English labels and preview",ev(`document.querySelector("#sheet").textContent`).includes("Duration (minutes)")&&ev(`document.querySelector("#sheet").textContent`).includes("Discard")&&ev(`document.getElementById("wprev").textContent`).includes("steps")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`T.use('en');document.querySelector('[data-w="k:r"]').click()`);
  ok("the walk kind switch keeps the sheet English",ev(`document.querySelector("#sheet h3").textContent`)==="Run record"&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet h3").textContent`));
  ev(`document.getElementById("wmin").value="0";document.querySelector('[data-w="save"]').click()`);
  ok("the walk duration validation is English",ev(`document.querySelector("#tmsg").textContent`)==="Enter the duration in minutes, between 1 and 600"&&ev("T.missing()").length===0,ev(`document.querySelector("#tmsg").textContent`));
  ev(`closeSheet();S.walk=globalThis.__walk;wKind=globalThis.__walkKind;delete globalThis.__walk;delete globalThis.__walkKind;T.use('en');save();render()`);
  /* Walk location disclosure: opened through its real render function. */
  ev(`T.use('en');motionDisclose()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.querySelector('[data-mo="nogps"]')`))throw new Error("the walk location sheet did not open");
  ok("the walk location sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the walk location sheet shows English text",ev(`document.querySelector("#sheet").textContent`).includes("Location during walks")&&ev(`document.querySelector("#sheet").textContent`).includes("Continue without location")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev("closeSheet();T.use('en')");
  /* Health Connect card: a fake Health plugin on a native platform, then the card states. */
  ev(`window.__hcStatus={available:true,granted:true,sleep:true,hr:true};window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>"android",Plugins:{Health:{status:async()=>window.__hcStatus,steps:async()=>({days:{}}),daily:async()=>({}),request:async()=>({}),manage:async()=>({})}}};
    globalThis.__hcOn=S.settings.hcOn;globalThis.__hcInfo=hcInfo;globalThis.__hcAsked=hcAsked;globalThis.__hcAt=hcAt;S.settings.hcOn=true`);
  for(const [name,status,state] of [
    ["the Health Connect card",`{available:true,granted:true,sleep:true,hr:true}`,"hcToday=null;hcDay=''"],
    ["the Health Connect today value",`{available:true,granted:true,sleep:true,hr:true}`,"hcDay=calKey();hcToday=4321"],
    ["the Health Connect permission card",`{available:true,granted:false,sleep:false,hr:false}`,"hcToday=null;hcDay=''"],
    ["the Health Connect unavailable card",`{available:false,granted:false}`,"hcToday=null;hcDay=''"]
  ]){
    ev(`window.__hcStatus=${status};hcInfo=null;hcAsked=false;hcAt=Date.now();${state};T.use('en');tab='steps';render()`);
    await new Promise(r=>setTimeout(r,20));
    if(!ev(`[...document.querySelectorAll('.card .lbl')].some(e=>e.textContent==='Saatten veri'||e.textContent==='Watch data')`))throw new Error(`${name} did not render`);
    ok(`${name} shows no untranslated text in English`,ev("T.missing()").length===0,ev("T.missing()"));
  }
  ev(`delete window.Capacitor;delete window.__hcStatus;S.settings.hcOn=globalThis.__hcOn;hcInfo=globalThis.__hcInfo;hcAsked=globalThis.__hcAsked;hcAt=globalThis.__hcAt;delete globalThis.__hcOn;delete globalThis.__hcInfo;delete globalThis.__hcAsked;delete globalThis.__hcAt;T.use('en')`);
  ev("S.entries=S.entries.filter(e=>e.type!=='steps')");
  ev("T.use('en');tab='labs';render()");
  ok("Labs shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev(`globalThis.__obWas=S.settings.obDone;T.use('en');S.settings.obDone=true;tab='labs';render();document.querySelector('[data-lab="add"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")`))throw new Error("the lab entry sheet did not open");
  ok("the lab entry sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev("closeSheet();S.settings.obDone=globalThis.__obWas;delete globalThis.__obWas;labRows=[];labDate='';labManual=false");
  /* Lab PDF sheets: fake only the external PDF reader, then drive the real labRead flow. */
  ev(`window.__labPdfLib={};globalThis.__le=LabLib.extract;LabLib.extract=async()=>({need:"password",wrong:true})`);
  ev(`T.use('en');labRead(new Uint8Array([1,2,3]))`);
  await flush();
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("labpw")`))throw new Error("the protected PDF sheet did not open");
  ok("the protected PDF sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the protected PDF sheet shows English text",ev(`document.querySelector("#sheet").textContent`).includes("Protected PDF")&&ev(`document.querySelector("#sheet").textContent`).includes("Wrong password.")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();LabLib.extract=async()=>({scanned:true});T.use('en');labRead(new Uint8Array([1,2,3]))`);
  await flush();
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.querySelector('[data-lab="add"]')`))throw new Error("the scanned PDF sheet did not open");
  ok("the scanned PDF sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the scanned PDF sheet shows English text",ev(`document.querySelector("#sheet").textContent`).includes("No text found")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();LabLib.extract=async()=>({lines:[]});T.use('en');labRead(new Uint8Array([1,2,3]))`);
  await flush();
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.querySelector('[data-lab="add"]')`))throw new Error("the no-result PDF sheet did not open");
  ok("the no-result PDF sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the no-result PDF sheet shows English text",ev(`document.querySelector("#sheet").textContent`).includes("No results found")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();labKeep=null;LabLib.extract=globalThis.__le;delete window.__labPdfLib;delete globalThis.__le;T.use('en')`);
  ev(`S.vitals=[{id:1,day:dayKey(),time:"09:00",k:"t",sys:120,dia:80,pulse:70,session:"morning",sid:1,i:1}]`);
  ev("T.use('en');tab='bp';render()");
  ok("Blood pressure with a reading shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  /* Doctor limits: open through the real BP link and check the validation message. */
  ev(`globalThis.__limOb=S.settings.obDone;globalThis.__limBp=S.settings.bpOn;T.use('en');S.settings.obDone=true;S.settings.bpOn=true;tab='settings-modules';render()`);
  ev(`document.querySelector('[data-vt="limits"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("vlsys")`))throw new Error("the doctor limits sheet did not open");
  ok("the doctor limits sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the doctor limits sheet shows English labels",ev(`document.querySelector("#sheet").textContent`).includes("Upper systolic limit")&&ev(`document.querySelector("#sheet").textContent`).includes("Upper glucose limit")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`document.getElementById("vlsys").value="9999";document.querySelector('[data-vt="savelimits"]').click()`);
  ok("the doctor limits validation is English",ev(`document.getElementById("vwarn").textContent`).includes("is not valid")&&ev("T.missing()").length===0,ev(`document.getElementById("vwarn").textContent`));
  ev(`closeSheet();S.settings.obDone=globalThis.__limOb;S.settings.bpOn=globalThis.__limBp;delete globalThis.__limOb;delete globalThis.__limBp;T.use('en')`);
  /* Edit one reading: opened from the real BP row. */
  ev(`globalThis.__veOn=S.settings.bpOn;globalThis.__veOb=S.settings.obDone;T.use('en');S.settings.bpOn=true;S.settings.obDone=true;tab='bp';render()`);
  ev(`document.querySelector('[data-vt="edit:1"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("vday")`))throw new Error("the vitals edit sheet did not open");
  ok("the vitals edit sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the vitals edit sheet shows English labels",ev(`document.querySelector("#sheet").textContent`).includes("Edit blood pressure")&&ev(`document.querySelector("#sheet").textContent`).includes("Session")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();S.settings.bpOn=globalThis.__veOn;S.settings.obDone=globalThis.__veOb;delete globalThis.__veOn;delete globalThis.__veOb;T.use('en')`);
  ev("S.vitals=[]");
  ev(`globalThis.__obWas=S.settings.obDone;T.use('en');S.settings.obDone=true;tab='bp';render();document.querySelector('[data-vt="addbp"]').click()`);
  ok("the blood pressure entry sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev("closeSheet();S.settings.obDone=globalThis.__obWas;delete globalThis.__obWas");
  ev("T.use('en');tab='glucose';render()");
  ok("Blood sugar shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev(`globalThis.__obWas=S.settings.obDone;T.use('en');S.settings.obDone=true;tab='glucose';render();document.querySelector('[data-vt="addbs"]').click()`);
  ok("the glucose entry sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev("closeSheet();S.settings.obDone=globalThis.__obWas;delete globalThis.__obWas");
  for(const [name,tabName,row] of [
    ["blood pressure","bp",`{id:1,day:dayKey(),time:"09:00",k:"t",sys:185,dia:125,pulse:80,session:"morning",sid:"a",i:1}`],
    ["high blood sugar","glucose",`{id:2,day:dayKey(),time:"08:00",k:"s",g:450,ctx:"fasting"}`],
    ["low blood sugar","glucose",`{id:3,day:dayKey(),time:"08:00",k:"s",g:45,ctx:"fasting"}`]
  ]){
    ev(`globalThis.__obWas=S.settings.obDone;S.settings.obDone=true;S.vitals=[${row}];T.use('en');tab=${JSON.stringify(tabName)};render()`);
    ev("vAlert([S.vitals[0]],[S.vitals[0]])");
    ok(`the ${name} emergency box is visible and shows no untranslated text in English`,ev("document.querySelector('#sheet').classList.contains('on')")&&ev("T.missing()").length===0,ev("T.missing()"));
    ev("closeSheet();S.vitals=[];S.settings.obDone=globalThis.__obWas;delete globalThis.__obWas");
  }
  ev("T.use('en');tab='cycle';render()");
  ok("Cycle shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev(`S.settings.cycleOn=true;S.cycle=[{id:1,s:keyOff(-62),e:keyOff(-57)},{id:2,s:keyOff(-33),e:keyOff(-28)},{id:3,s:keyOff(-4),e:keyOff(0)}];S.cycleSym=[]`);
  ev("T.use('en');tab='cycle';render()");
  ok("Cycle with recorded periods shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev("S.settings.cycleOn=false;S.cycle=[]");
  ev(`globalThis.__obWas=S.settings.obDone;T.use('en');S.settings.obDone=true;S.settings.cycleOn=true;tab='cycle';render();document.querySelector('[data-cy="add"]').click()`);
  ok("the cycle add sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev("closeSheet();S.settings.obDone=globalThis.__obWas;delete globalThis.__obWas;S.settings.cycleOn=false");
  ev("T.use('en');tab='day';logOff=0;render()");
  ok("Day shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev(`globalThis.__ent=S.entries;globalThis.__nid=S.nextId;globalThis.__obWas=S.settings.obDone;S.entries=[{id:101,day:dayKey(),time:"08:00",type:"food",v:420,text:"Menemen",p:20,c:30,f:15,fb:5,sg:4,na:300}];S.nextId=102;T.use('en');S.settings.obDone=true;tab='day';logOff=0;render();document.querySelector('[data-edit]').click();if(!document.querySelector('#sheet').classList.contains('on'))throw new Error('the entry edit sheet did not open')`);
  ok("the entry edit sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev("closeSheet();S.entries=globalThis.__ent;S.nextId=globalThis.__nid;S.settings.obDone=globalThis.__obWas;delete globalThis.__ent;delete globalThis.__nid;delete globalThis.__obWas");
  ev("T.use('en');tab='exlib';render()");
  ok("Exercise library shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev(`S.settings.obDone=true;S.settings.heightCm=178;S.settings.age=35;S.settings.sex="m";S.settings.kcal=2200;S.settings.goalKg=78;S.settings.waterMl=2000;S.settings.sportWeek=150;S.settings.stepsAsked=true;S.settings.lastBackup=dayKey();
    S.entries=[{id:1,day:dayKey(),time:"09:00",type:"weight",v:82.4,text:""},{id:2,day:dayKey(),time:"08:00",type:"food",v:420,text:"Menemen",p:20,c:30,f:15,fb:5,sg:4,na:300},{id:3,day:dayKey(),time:"10:00",type:"water",v:250,text:""},{id:4,day:dayKey(),time:"07:30",type:"exercise",v:30,text:"Yürüyüş"}];S.nextId=5`);
  ev("T.use('en');tab='today';render()");
  ok("Today shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  /* Goal explanation: opened from the real Today detail link. */
  ev(`T.use('en');document.querySelector('[data-act="goalhow"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")`))throw new Error("the goal explanation sheet did not open");
  ok("the goal explanation sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the goal explanation sheet shows English text",ev(`document.querySelector("#sheet").textContent`).includes("You set the goal")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev("closeSheet();T.use('en')");
  ev(`globalThis.__hbSleep=S.sleep;globalThis.__hbMood=S.mood;globalThis.__hbOb=S.settings.obDone;
    S.sleep=[{day:dayKey(),min:450,q:4},{day:keyOff(-1),min:390,q:2},{day:keyOff(-2),min:420},{day:keyOff(-3),min:480,q:5},{day:keyOff(-4),min:360,q:1},{day:keyOff(-5),min:400,q:3},{day:keyOff(-6),min:410,q:2},{day:keyOff(-7),min:430,q:4}];
    S.mood=[{day:dayKey(),v:3,t:"Yoğun bir gündü"},{day:keyOff(-1),v:5},{day:keyOff(-2),v:1,t:"Yorgun"},{day:keyOff(-3),v:4},{day:keyOff(-4),v:2},{day:keyOff(-5),v:3},{day:keyOff(-6),v:5},{day:keyOff(-7),v:1}];
    T.use('en');S.settings.obDone=true;tab='today';render()`);
  ev(`document.querySelector('[data-hb="sleep"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")`))throw new Error("the sleep sheet did not open");
  ok("the sleep sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev("closeSheet();T.use('en')");
  ev(`document.querySelector('[data-hb="mood"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")`))throw new Error("the mood sheet did not open");
  ok("the mood sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev("closeSheet();T.use('en');S.sleep=S.sleep.map((x,i)=>i===0?{...x,src:'hc'}:x);tab='more';render()");
  ev(`document.querySelector('[data-hb="more"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")`))throw new Error("the sleep and mood summary sheet did not open");
  ok("the sleep and mood summary sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev("closeSheet();S.sleep=globalThis.__hbSleep;S.mood=globalThis.__hbMood;S.settings.obDone=globalThis.__hbOb;delete globalThis.__hbSleep;delete globalThis.__hbMood;delete globalThis.__hbOb;T.use('en')");
  ev(`globalThis.__fs={on:S.settings.fastOn,info:S.settings.fastInfoOk,ed:S.settings.fastEdOk,t0:S.fast.t0};
    S.settings.fastOn=false;S.settings.fastInfoOk=false;S.settings.fastEdOk=false;S.fast.t0=0;
    T.use('en');tab='settings-modules';render();document.querySelector('[data-hb="fasttoggle"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")`))throw new Error("the fasting info sheet did not open");
  ok("the fasting info sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev(`closeSheet();Object.assign(S.settings,{fastOn:globalThis.__fs.on,fastInfoOk:globalThis.__fs.info,fastEdOk:globalThis.__fs.ed});S.fast.t0=globalThis.__fs.t0;delete globalThis.__fs;render()`);
  /* Ramadan info: the first-use consent sheet through the real module toggle, with the risk gate cleared. */
  ev(`globalThis.__ram={on:S.settings.ramOn,info:S.settings.fastInfoOk,from:S.settings.ramFrom};S.settings.ramOn=false;S.settings.fastInfoOk=false;T.use('en');tab='settings-modules';render();document.querySelector('[data-ram="toggle"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.querySelector('[data-ram="infook"]')`))throw new Error("the Ramadan info sheet did not open");
  ok("the Ramadan info sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the Ramadan info sheet shows English text",ev(`document.querySelector("#sheet").textContent`).includes("Fasting is not suitable for everyone.")&&ev(`document.querySelector("#sheet").textContent`).includes("Turn on Ramadan mode")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();Object.assign(S.settings,{ramOn:globalThis.__ram.on,fastInfoOk:globalThis.__ram.info,ramFrom:globalThis.__ram.from});delete globalThis.__ram;T.use('en');render()`);
  for(const [name,code] of [["calendar","hg.seg='cal';hg.ym=null"],["months","hg.seg='months'"],["search","hg.seg='search';hg.q='yürüyüş'"]]){
    ev(`T.use('en');tab='history';${code};render()`);
    ok(`History ${name} shows no untranslated text in English`,ev("T.missing()").length===0,ev("T.missing()"));
  }
  /* Copy a day: open the history day view from the calendar, then its real copy link. */
  ev(`globalThis.__cpE=S.entries;globalThis.__cpHg=Object.assign({},hg);S.entries=[{id:201,day:dayKey(),time:"08:00",type:"food",v:420,text:"Menemen",p:20,c:30,f:15,fb:5,sg:4,na:300}];
    T.use('en');tab='history';hg.seg='cal';hg.ym=null;render();document.querySelector('[data-hg="day:'+dayKey()+'"]').click()`);
  ev(`T.use('en');document.querySelector('[data-act="cp:day"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.querySelector('[data-go="cp"]')`))throw new Error("the copy-day sheet did not open");
  ok("the copy-day sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the copy-day sheet shows English text",ev(`document.querySelector("#sheet").textContent`).includes("Copy the day")&&ev(`document.querySelector("#sheet").textContent`).includes("Choose the target day")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();T.use('en');document.querySelector('[data-act="tplnew"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("tpn")`))throw new Error("the meal template sheet did not open");
  ok("the meal template sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the meal template sheet shows English text",ev(`document.querySelector("#sheet").textContent`).includes("Meal template")&&ev(`document.querySelector("#sheet").textContent`).includes("Meals to include in the template")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();S.entries=globalThis.__cpE;hg=globalThis.__cpHg;delete globalThis.__cpE;delete globalThis.__cpHg;T.use('en')`);
  ev("T.use('en');tab='gym';render()");
  ok("Gym shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  /* Template editor: open through the real new-template button, check the empty hint and name validation. */
  ev(`globalThis.__gte=gTe;T.use('en');document.querySelector('[data-g="tedit:"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("gten")`))throw new Error("the template editor did not open");
  ok("the template editor shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the template editor shows English labels",ev(`document.querySelector("#sheet").textContent`).includes("New template")&&ev(`document.querySelector("#sheet").textContent`).includes("Start by adding an exercise.")&&ev(`document.querySelector("#sheet").textContent`).includes("+ Add exercise")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`document.querySelector('[data-g="tesave"]').click()`);
  ok("the template editor validation is English",ev(`document.querySelector("#tmsg").textContent`)==="Give the template a name"&&ev("T.missing()").length===0,ev(`document.querySelector("#tmsg").textContent`));
  ev(`closeSheet();gTe=globalThis.__gte;delete globalThis.__gte;T.use('en')`);
  /* Ready-made program: open through the real program row and check the program, day and note text. */
  ev(`globalThis.__pgD=gPgD;globalThis.__pgF=Object.assign({},gPgF);T.use('en');tab='gym';render();document.querySelector('[data-g="pg:home3"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.querySelector('[data-g="pgadd:home3"]')`))throw new Error("the ready-made program sheet did not open");
  ok("the ready-made program sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the ready-made program sheet shows English text",ev(`document.querySelector("#sheet").textContent`).includes("Full body at home, no equipment")&&ev(`document.querySelector("#sheet").textContent`).includes("Day A")&&ev(`document.querySelector("#sheet").textContent`).includes("Start guided")&&ev(`document.querySelector("#sheet").textContent`).includes("Add to my templates")&&ev(`document.querySelector("#sheet").textContent`).includes("general information")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();gPgD=globalThis.__pgD;gPgF=globalThis.__pgF;delete globalThis.__pgD;delete globalThis.__pgF;T.use('en')`);
  /* Guided workout picker: open through the real gym home row. */
  ev(`T.use('en');tab='gym';render();document.querySelector('[data-g="gdpick"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.querySelector('[data-g="gdgo:f:warmup5"]')`))throw new Error("the guided workout picker did not open");
  ok("the guided workout picker shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the guided workout picker shows English text",ev(`document.querySelector("#sheet").textContent`).includes("5 min warm-up")&&ev(`document.querySelector("#sheet").textContent`).includes("Step by step: animation")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();T.use('en')`);
  /* Template preview: open a saved template from the real gym home row. */
  ev(`globalThis.__tpT=S.templates.slice();S.templates=[{id:1,name:"Test template",ex:["bench"],tg:{bench:{sets:3,reps:8}}}];T.use('en');tab='gym';render();document.querySelector('[data-g="start:1"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.querySelector('[data-g="startgo:1"]')`))throw new Error("the template preview did not open");
  ok("the template preview shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the template preview shows English text",ev(`document.querySelector("#sheet").textContent`).includes("3 sets")&&ev(`document.querySelector("#sheet").textContent`).includes("Start guided")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();S.templates=globalThis.__tpT;delete globalThis.__tpT;T.use('en')`);
  /* Past-day START sheet: open through the real gym home button with no active workout, check the future-day validation, then restore all state. */
  ev(`globalThis.__gdW=S.workouts.slice();globalThis.__gdT=S.templates.slice();globalThis.__gdGid=S.gid;globalThis.__gdTab=tab;
     T.use('en');tab='gym';render();document.querySelector('[data-g="startday"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("gdday")`))throw new Error("the gym past-day sheet did not open");
  ok("the gym past-day sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev(`document.getElementById("gdday").value=keyOff(1);document.querySelector('[data-g="startdaygo"]').click()`);
  ok("the gym past-day validation is English",ev(`document.getElementById("gdderr").textContent`)==="Choose a valid day; future days are not allowed"&&ev("T.missing()").length===0,ev(`document.getElementById("gdderr").textContent`));
  ev(`closeSheet();S.workouts=globalThis.__gdW;S.templates=globalThis.__gdT;S.gid=globalThis.__gdGid;tab=globalThis.__gdTab;delete globalThis.__gdW;delete globalThis.__gdT;delete globalThis.__gdGid;delete globalThis.__gdTab;T.use('en')`);
  ev(`globalThis.__gw=S.workouts;globalThis.__ggid=S.gid;globalThis.__grpe=S.settings.rpeOn;globalThis.__gwe=S.entries;globalThis.__gwn=S.nextId;
    S.workouts=[{id:2,day:keyOff(-4),t0:Date.now()-4*864e5,t1:Date.now()-4*864e5+3e6,name:"B",tpl:null,ex:[{id:"bench",note:"",sets:[{kg:40,reps:8,done:true}]}]},
      {id:1,day:keyOff(-2),t0:Date.now()-2*864e5,t1:Date.now()-2*864e5+3e6,name:"A",tpl:null,ex:[{id:"bench",note:"",sets:[{kg:50,reps:8,done:true},{kg:50,reps:8,done:true},{kg:50,reps:8,done:true}]}]}];
    Log.put({type:'exercise',wid:1,kcal:320,day:keyOff(-2),v:30});
    S.gid=3;S.settings.rpeOn=true;restEnd=0;restTx="";tab='gym';render()`);
  ev(`T.use('en');document.querySelector('[data-g="sum:1"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")`))throw new Error("the gym workout summary sheet did not open");
  ok("the gym workout summary sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the gym workout summary sheet shows English labels",ev(`document.querySelector("#sheet").textContent`).includes("Exercises")&&ev(`document.querySelector("#sheet .sumv small").textContent`).includes("volume"),ev(`document.querySelector("#sheet").textContent`));
  ok("the gym workout summary record branch is English",ev(`document.querySelector("#sheet").textContent`).includes("new record")&&ev(`document.querySelector("#sheet").textContent`).includes("Estimated 1RM")&&ev(`document.querySelector("#sheet").textContent`).includes("previous")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ok("the gym workout summary calorie estimate is English",ev(`document.querySelector("#sheet").textContent`).includes("Estimated ~320 kcal (excluding rest, an estimate)")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`T.use('en');document.querySelector('[data-g="wedit:1"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("gwn")`))throw new Error("the gym workout edit sheet did not open");
  ok("the gym workout edit sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the gym workout edit sheet shows English labels",ev(`document.querySelector("#sheet").textContent`).includes("Edit workout")&&ev(`document.querySelector("#sheet").textContent`).includes("Add exercise")&&ev(`document.querySelector("#sheet").textContent`).includes("Remove"),ev(`document.querySelector("#sheet").textContent`));
  ev(`document.getElementById("gwn").value="";document.querySelector('[data-g="wsave:1"]').click()`);
  ok("the gym workout edit validation is English",ev(`document.getElementById("gwerr").textContent`)==="Give the workout a name"&&ev("T.missing()").length===0,ev(`document.getElementById("gwerr").textContent`));
  ev(`closeSheet();gWe=null;T.use('en')`);
  /* Save-as-template: reopen the real summary row, then its save button, and check the name validation. */
  ev(`T.use('en');document.querySelector('[data-g="sum:1"]').click();document.querySelector('[data-g="savetpl:1"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("gtn")`))throw new Error("the save-as-template sheet did not open");
  ok("the save-as-template sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev(`document.getElementById("gtn").value="";document.querySelector('[data-g="savetplgo:1"]').click()`);
  ok("the save-as-template validation is English",ev(`document.getElementById("gterr").textContent`)==="Give the template a name"&&ev("T.missing()").length===0,ev(`document.getElementById("gterr").textContent`));
  ev(`closeSheet();T.use('en')`);
  ev(`closeSheet();S.entries=globalThis.__gwe;S.nextId=globalThis.__gwn;delete globalThis.__gwe;delete globalThis.__gwn;T.use('en')`);
  ev(`document.querySelector('[data-g="start:"]').click()`);
  if(!ev("!!gActive()")||!ev(`!!document.querySelector('[data-g="finish"]')`))throw new Error("the live workout screen did not open");
  ev(`gAddEx(gActive(),'bench');gAddEx(gActive(),'plank');save();render()`);
  ev(`document.querySelector('[data-g="done:0:0"]').click()`);
  ok("the live workout screen shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  /* Set type: opened from the real set-options button on the live workout screen. */
  ev(`T.use('en');document.querySelector('[data-g="stype:0:0"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.querySelector('[data-g="styn:0:0"]')`))throw new Error("the set type sheet did not open");
  ok("the set type sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the set type sheet shows English labels",ev(`document.querySelector("#sheet").textContent`).includes("Set 1 type")&&ev(`document.querySelector("#sheet").textContent`).includes("Working set")&&ev(`document.querySelector("#sheet").textContent`).includes("Delete set")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();T.use('en')`);
  /* Exercise history: the weighted bench sheet and the bodyweight plank sheet, both opened from the real exercise buttons. */
  ev(`T.use('en');document.querySelector('[data-g="hist:bench"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.querySelector("#sheet table")`))throw new Error("the weighted exercise history sheet did not open");
  ok("the weighted exercise history sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the weighted exercise history sheet shows English labels",ev(`document.querySelector("#sheet").textContent`).includes("Best set")&&ev(`document.querySelector("#sheet").textContent`).includes("Date")&&ev(`document.querySelector("#sheet").textContent`).includes("Volume"),ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();T.use('en');document.querySelector('[data-g="hist:plank"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")`))throw new Error("the simple exercise history sheet did not open");
  ok("the simple exercise history sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the simple exercise history sheet shows the English empty hint",ev(`document.querySelector("#sheet").textContent`).includes("Sets you finish for this exercise appear here."),ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();T.use('en')`);
  ev(`document.querySelector('[data-g="menu:0"]').click()`);
  ok("the exercise menu of the live workout shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  /* Rep range, rest and alternatives: all opened through the real exercise menu; the flag is restored afterwards. */
  ev(`globalThis.__excfg=Object.assign({},S.exCfg);T.use('en');document.querySelector('[data-g="rng:0"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.querySelector('[data-g^="rngset:"]')`))throw new Error("the rep-range sheet did not open");
  ok("the rep-range sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the rep-range sheet shows the English hint",ev(`document.querySelector("#sheet").textContent`).includes("When you reach the top reps on every set")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();T.use('en');document.querySelector('[data-g="menu:0"]').click();document.querySelector('[data-g="rst:0"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.querySelector('[data-g^="rstset:"]')`))throw new Error("the rest sheet did not open");
  ok("the rest sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the rest sheet shows the English default chip",ev(`document.querySelector("#sheet").textContent`).includes("Default (")&&ev(`document.querySelector("#sheet").textContent`).includes("After a ✓ set")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();T.use('en');document.querySelector('[data-g="menu:0"]').click();document.querySelector('[data-g="flag:0"]').click()`);
  ev(`T.use('en');document.querySelector('[data-g="menu:0"]').click();document.querySelector('[data-g="alt:0"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&document.querySelector("#sheet h3").textContent.includes("similar exercises")`))throw new Error("the alternatives sheet did not open");
  ok("the alternatives sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the alternatives sheet shows the English hint",ev(`document.querySelector("#sheet").textContent`).includes("This only lists exercises")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();S.exCfg=globalThis.__excfg;delete globalThis.__excfg;T.use('en');save();render()`);
  /* Plate calculator: open through the real exercise menu, then check the live result and restore the bar. */
  ev(`globalThis.__plBar=S.bar;closeSheet();T.use('en');document.querySelector('[data-g="menu:0"]').click();document.querySelector('[data-g="plate:0"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("pk")&&!!document.getElementById("pb")`))throw new Error("the gym plate calculator sheet did not open");
  ok("the gym plate calculator sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev(`T.use('en');document.getElementById("pk").value="100";document.getElementById("pb").value="20";document.getElementById("pk").oninput()`);
  ok("the plate calculator result is English",ev(`document.getElementById("pres").textContent`).includes("Per side")&&ev(`document.getElementById("pres").textContent`).includes("Warm-up")&&ev("T.missing()").length===0,ev(`document.getElementById("pres").textContent`));
  ev(`T.use('en');document.getElementById("pk").value="101";document.getElementById("pb").oninput()`);
  ok("the plate calculator nearest-weight hint is English",ev(`document.getElementById("pres").textContent`).includes("Cannot make that exactly, closest: 100 kg")&&ev("T.missing()").length===0,ev(`document.getElementById("pres").textContent`));
  ev(`T.use('en');document.getElementById("pk").value="20";document.getElementById("pk").oninput()`);
  ok("the plate calculator bar-only result is English",ev(`document.getElementById("pres").textContent`).includes("bar only kg")&&ev("T.missing()").length===0,ev(`document.getElementById("pres").textContent`));
  ev(`T.use('en');document.getElementById("pk").value="0";document.getElementById("pk").oninput()`);
  ok("the plate calculator validation hint is English",ev(`document.getElementById("pres").textContent`)==="Target up to 1000 kg, bar must be 5-50 kg."&&ev("T.missing()").length===0,ev(`document.getElementById("pres").textContent`));
  ev(`closeSheet();S.bar=globalThis.__plBar;delete globalThis.__plBar;T.use('en');save()`);
  ev(`closeSheet();document.querySelector('[data-g="pick"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")`))throw new Error("the exercise picker did not open");
  ok("the exercise picker shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  /* Finish confirmations: unchecked sets, then a workout left over from an earlier day. */
  ev(`closeSheet();T.use('en');document.querySelector('[data-g="finish"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.querySelector('[data-g="finall"]')`))throw new Error("the finish confirmation did not open");
  ok("the finish confirmation shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the finish confirmation shows English text",ev(`document.querySelector("#sheet").textContent`).includes("Finish the workout?")&&ev(`document.querySelector("#sheet").textContent`).includes("Count them, finish")&&ev(`document.querySelector("#sheet").textContent`).includes("Drop unchecked, finish")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();globalThis.__wT0=gActive().t0;gActive().t0=Date.now()-2*864e5;T.use('en');document.querySelector('[data-g="finish"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("gsd")`))throw new Error("the stale-workout confirmation did not open");
  ok("the stale-workout confirmation shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the stale-workout confirmation shows English text",ev(`document.querySelector("#sheet").textContent`).includes("How long did the workout last?")&&ev(`document.querySelector("#sheet").textContent`).includes("Duration")&&ev(`document.querySelector("#sheet").textContent`).includes("never finished")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();gActive().t0=globalThis.__wT0;delete globalThis.__wT0;T.use('en')`);
  ev(`closeSheet();gClick('cancel')`);
  ev(`S.workouts=globalThis.__gw;S.gid=globalThis.__ggid;S.settings.rpeOn=globalThis.__grpe;delete globalThis.__gw;delete globalThis.__ggid;delete globalThis.__grpe;gTim=null;restEnd=0;restTx="";tab='gym';save();render()`);
  ev("T.use('en');tab='trend';render()");
  ok("Trend shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev(`globalThis.__obWas=S.settings.obDone;T.use('en');S.settings.obDone=true;tab='trend';tSec='weight';render();document.querySelector('[data-pv="export"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")`))throw new Error("the export sheet did not open");
  ok("the export sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev("closeSheet();S.settings.obDone=globalThis.__obWas;delete globalThis.__obWas");
  /* Doctor report: open the export sheet with BP enabled, then its period picker. */
  ev(`globalThis.__pdfOn=S.settings.bpOn;T.use('en');S.settings.bpOn=true;tab='settings-data';render();document.querySelector('[data-pv="export"]').click();document.querySelector('[data-vt="pdfmenu:t"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.querySelector('[data-vt="pdf:t:7"]')`))throw new Error("the doctor report period sheet did not open");
  ok("the doctor report period sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the doctor report period sheet shows English text",ev(`document.querySelector("#sheet").textContent`).includes("Doctor summary")&&ev(`document.querySelector("#sheet").textContent`).includes("Last 7 days")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();S.settings.bpOn=globalThis.__pdfOn;delete globalThis.__pdfOn;T.use('en')`);
  /* Doctor PDF: open through the real export-sheet row. */
  ev(`T.use('en');tab='settings-data';render();document.querySelector('[data-pv="export"]').click();document.querySelector('[data-doc="open"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("dq0")`))throw new Error("the doctor PDF sheet did not open");
  ok("the doctor PDF sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the doctor PDF sheet shows English text",ev(`document.querySelector("#sheet").textContent`).includes("Questions you want to ask your doctor")&&ev(`document.querySelector("#sheet").textContent`).includes("Prepare PDF")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();docSt=null;T.use('en')`);
  /* Progress photos: add sheet and comparison sheet with two seeded photos. */
  ev(`T.use('en');sheetPhoto()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("phkg")`))throw new Error("the progress photo add sheet did not open");
  ok("the progress photo add sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the progress photo add sheet shows English text",ev(`document.querySelector("#sheet").textContent`).includes("The photo is shrunk")&&ev(`document.querySelector("#sheet").textContent`).includes("Choose from the gallery")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();globalThis.__phL=phList;globalThis.__phUrl=phUrl;phUrl=async()=>"";phList=[{id:"a",day:dayKey(),thumb:"x"},{id:"b",day:keyOff(-1),thumb:"y"}];T.use('en');sheetPhotoCmp("a")`);
  await flush();
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("phgap")`))throw new Error("the progress photo comparison sheet did not open");
  ok("the progress photo comparison sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the progress photo comparison sheet shows English labels",ev(`document.querySelector("#sheet").textContent`).includes("Before")&&ev(`document.querySelector("#sheet").textContent`).includes("After")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();phList=globalThis.__phL;phUrl=globalThis.__phUrl;delete globalThis.__phL;delete globalThis.__phUrl;T.use('en')`);
  /* Workout import: feed a Strong-format CSV to the real parser and check the preview sheet. */
  ev(`T.use('en');impText("date,workoutname,exercisename,setorder,weightkg,reps\\n2026-12-10,A,Bench,1,50,8","gym.csv")`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.querySelector('[data-imp="go"]')`))throw new Error("the workout import preview did not open");
  ok("the workout import preview shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the workout import preview shows English text",ev(`document.querySelector("#sheet").textContent`).includes("Import workout history")&&ev(`document.querySelector("#sheet").textContent`).includes("Confirm and import")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev("closeSheet();impSt=null;T.use('en')");
  /* Drive backup: open through the real Data button and check the encrypted-password sheet. */
  ev(`T.use('en');tab='settings-data';render();document.querySelector('[data-act="drive"]').click()`);
  await flush();
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("bkp1")`))throw new Error("the Drive backup sheet did not open");
  ok("the Drive backup sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the Drive backup sheet shows English text",ev(`document.querySelector("#sheet").textContent`).includes("Encrypt and send")&&ev(`document.querySelector("#sheet").textContent`).includes("No account needs to be linked")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev("closeSheet();T.use('en')");
  /* Automatic backup setup: fake only the phone's Keystore, then check the sheet and password validation. */
  ev(`globalThis.__capAb=window.Capacitor;window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>"android",Plugins:{KeyVault:{encrypt:async()=>({data:"x"}),decrypt:async()=>({text:"pw"})}}};T.use('en');abSetup()`);
  await flush();
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("abp1")`))throw new Error("the automatic backup sheet did not open");
  ok("the automatic backup sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the automatic backup sheet shows English text",ev(`document.querySelector("#sheet").textContent`).includes("Choose folder and enable")&&ev(`document.querySelector("#sheet").textContent`).includes("If you change phones")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`document.getElementById("abp1").value="123";document.getElementById("abp2").value="123";document.querySelector('[data-ab="pick"]').click()`);
  ok("the automatic backup validation is English",ev(`document.getElementById("abw").textContent`)==="Password must be at least 10 characters"&&ev("T.missing()").length===0,ev(`document.getElementById("abw").textContent`));
  ev(`closeSheet();window.Capacitor=globalThis.__capAb;delete globalThis.__capAb;T.use('en')`);
  /* Password-sealed share: the real prompt and its password validation. */
  ev(`T.use('en');askSharePw()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("shp1")`))throw new Error("the password-sealed share sheet did not open");
  ok("the password-sealed share sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the password-sealed share sheet shows English text",ev(`document.querySelector("#sheet").textContent`).includes("Encrypt and share")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`document.querySelector('[data-shp="ok"]').click()`);
  ok("the password-sealed share validation is English",ev(`document.getElementById("shw").textContent`)==="Password must be at least 10 characters"&&ev("T.missing()").length===0,ev(`document.getElementById("shw").textContent`));
  ev("closeSheet();T.use('en')");
  /* Encrypted shared file: open through the real Data row and check its validation paths. */
  ev(`T.use('en');tab='settings-data';render();document.querySelector('[data-sl="open"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("slf")`))throw new Error("the encrypted file sheet did not open");
  ok("the encrypted file sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the encrypted file sheet shows English labels",ev(`document.querySelector("#sheet").textContent`).includes("Encrypted file")&&ev(`document.querySelector("#sheet").textContent`).includes("Choose the file you encrypted")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`document.querySelector('[data-sl="go"]').click()`);
  ok("the encrypted file validation is English",ev(`document.getElementById("slw").textContent`)==="Choose the encrypted file first"&&ev("T.missing()").length===0,ev(`document.getElementById("slw").textContent`));
  ev("closeSheet();T.use('en')");
  /* CSV import: click the real Data row, hand a CSV file to the chooser, then check the preview. */
  ev(`T.use('en');tab='settings-data';render();document.querySelector('[data-ci="open"]').click()`);
  ev(`(()=>{const i=document.querySelector('input[type=file][accept*="csv"]');if(!i)throw new Error('the CSV file input did not open');Object.defineProperty(i,'files',{configurable:true,value:[{name:'olcum.csv',size:30,text:async()=>'tarih;kilo\\n'+dayKey()+';80'}]});i.dispatchEvent(new Event('change'))})()`);
  await flush();
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.querySelector('[data-ci="go"]')`))throw new Error("the CSV import preview did not open");
  ok("the CSV import preview shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the CSV import preview shows English labels",ev(`document.querySelector("#sheet").textContent`).includes("Add records from a table")&&ev(`document.querySelector("#sheet").textContent`).includes("Confirm and add")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev("closeSheet();T.use('en')");
  ev("T.use('en');tab='trend';tSec='weight';render();document.querySelector('[data-ms=\"open\"]').click();if(!document.querySelector('#sheet').classList.contains('on'))throw new Error('the measurement sheet did not open')");
  ok("the measurement sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev("closeSheet();msel='waist';mEditDay=''");
  for(const [name,code] of [["weight","sheetWeight()"],["water","sheetWater()"],["sport","sheetExercise()"],["food","S.entries=[{id:2,day:dayKey(),time:'08:00',type:'food',v:420,text:'Menemen'}];sheetFood();foodListHtml('elma');sheetPortion(0);sheetMissing();repeatYesterday();barcodeRead();barcodeFind('123');barcodeMiss('12345678','Deneme');barcodeFail('12345678','Deneme')"],["note","sheetNote();goNote()"]]){
    ev(`T.use('en');${code}`);
    ok(`the ${name} sheet shows no untranslated text in English`,ev("T.missing()").length===0,ev("T.missing()"));
  }
  ev("T.use('en');sheetFood();document.querySelector('[data-rp=\"new\"]').click()");
  if(!ev("document.querySelector('#sheet').classList.contains('on')"))throw new Error("the recipe editor did not open");
  ok("the recipe editor shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev("closeSheet();recipeDraft=null;recipeHits=[]");
  ev("T.use('en');exSheet('squat')");
  ok("the exercise info sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev("S.entries=[]");
  ev("T.use('en');sheetFood();document.querySelector('[data-qk=\"open\"]').click()");
  ev("document.getElementById('qkt').value='2 dilim ekmek, 50 dilim ekmek, 3 yemek kaşığı pilav, xyzqq';document.querySelector('[data-qk=\"prep\"]').click()");
  ok("the quick text entry shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev("closeSheet();qkSt=null");
  ev("globalThis.__mnKcal=S.settings.kcal;globalThis.__mnPlan=S.settings.menuPlan;S.settings.kcal=2000;S.settings.menuPlan=null");
  ev("T.use('en');sheetFood();document.querySelector('[data-mn=\"open\"]').click();if(!document.querySelector('#sheet').classList.contains('on'))throw new Error('the weekly menu sheet did not open')");
  ok("the weekly menu sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev("closeSheet();S.settings.kcal=globalThis.__mnKcal;S.settings.menuPlan=globalThis.__mnPlan;delete globalThis.__mnKcal;delete globalThis.__mnPlan");
  ev(`globalThis.__fv={c:S.settings.foodVoiceConsent,v:S.settings.foodVoiceConsentVersion,at:S.settings.foodVoiceConsentAt};S.settings.foodVoiceConsent=false;S.settings.foodVoiceConsentVersion=0;S.settings.foodVoiceConsentAt="";T.use('en');sheetFood();document.querySelector('[data-fvoice="start"]').click()`);
  if(!ev(`!!document.querySelector('[data-fvoice="consent"]')`))throw new Error("the food voice consent sheet did not open");
  ok("the food voice consent sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev("closeSheet();Object.assign(S.settings,{foodVoiceConsent:globalThis.__fv.c,foodVoiceConsentVersion:globalThis.__fv.v,foodVoiceConsentAt:globalThis.__fv.at});delete globalThis.__fv");
  /* Photo text reading: fake only the phone OCR plugin, then open the real choose sheet and label review. */
  ev(`globalThis.__capOld=window.Capacitor;window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>"android",Plugins:{Ocr:{recognize:async()=>({})}}};T.use('en');sheetFood();document.querySelector('[data-ocr="choose:label"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.querySelector('[data-ocr="cam:label"]')`))throw new Error("the photo text choose sheet did not open");
  ok("the photo text choose sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the photo text choose sheet shows English text",ev(`document.querySelector("#sheet").textContent`).includes("Take a photo")&&ev(`document.querySelector("#sheet").textContent`).includes("Choose from the gallery")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`globalThis.__oi=ocrImage;globalThis.__ol=LabLib.ocrToLines;ocrImage=async()=>"x";LabLib.ocrToLines=()=>["Kalori 100"];T.use('en');ocrRun('label',{size:10})`);
  await flush();
  if(!ev(`document.querySelector("#sheet").classList.contains("on")&&!!document.getElementById("en")`))throw new Error("the label review sheet did not open");
  ok("the label review sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the label review sheet shows English text",ev(`document.querySelector("#sheet").textContent`).includes("Read from the label")&&ev(`document.querySelector("#sheet").textContent`).includes("Save and add")&&!ev(`document.querySelector("#sheet").textContent`).includes("karbonhidrat")&&ev("T.missing()").length===0,ev(`document.querySelector("#sheet").textContent`));
  ev(`closeSheet();ocrImage=globalThis.__oi;LabLib.ocrToLines=globalThis.__ol;window.Capacitor=globalThis.__capOld;delete globalThis.__oi;delete globalThis.__ol;delete globalThis.__capOld;T.use('en')`);
  /* Drink entry: open through the real Today chip, save a drink type that does not count toward the water goal, then put the state back. */
  ev(`globalThis.__dkEnt=S.entries.slice();globalThis.__dkNid=S.nextId;globalThis.__dkOb=S.settings.obDone;globalThis.__dkTab=tab;
    T.use('en');S.settings.obDone=true;tab='today';render();document.querySelector('[data-dk="open"]').click()`);
  if(!ev(`document.querySelector("#sheet").classList.contains("on")`))throw new Error("the drink entry sheet did not open");
  ok("the drink entry sheet shows no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ev(`document.querySelector('[data-dr="tea"]').click();document.getElementById("fv").value="200";document.querySelector('[data-dk="go"]').click()`);
  ok("the drink entry saves with an English not-counted toast",ev(`document.querySelector("#tmsg").textContent`)==="Tea 200 ml saved, not counted toward the water goal; ~40 mg caffeine",ev(`document.querySelector("#tmsg").textContent`));
  ev(`S.entries=globalThis.__dkEnt;S.nextId=globalThis.__dkNid;S.settings.obDone=globalThis.__dkOb;tab=globalThis.__dkTab;closeSheet();save();delete globalThis.__dkEnt;delete globalThis.__dkNid;delete globalThis.__dkOb;delete globalThis.__dkTab;T.use('en')`);
  ok("the language setting is kept only with a known value",ev("cleanSettings({lang:'en'}).lang")==="en"&&ev("cleanSettings({lang:'xx'}).lang")==="tr"&&ev("DEF.settings.lang")==="tr");
  finish();
})();
