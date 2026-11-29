/* Step length calibration and source diagnostics: distance is an estimate, the user's measurement wins, and the source is visible. */
const {ok,finish}=require("./ok");
const {boot,flush,read}=require("./html"),fs=require("fs");
(async()=>{
  const w=await boot(),ev=s=>w.eval(s),q=s=>w.document.querySelector(s),txt=()=>q("#view").textContent;
  ok("step length defaults to height-based estimate and rejects bad values",ev("cleanSettings({}).stepLengthCm")===0&&ev("cleanSettings({stepLengthCm:72}).stepLengthCm")===72&&ev("cleanSettings({stepLengthCm:20}).stepLengthCm")===0&&ev("cleanSettings({stepLengthCm:'x'}).stepLengthCm")===0);
  ev("S=structuredClone(DEF);S.settings.heightCm=178;S.settings.stepLengthCm=0");
  const auto=ev("stepLen()");
  ok("height-based step length is the existing 0.415 ratio",Math.abs(auto-178*0.415)<0.001,auto);
  ev("S.settings.stepLengthCm=72");
  ok("a measured step length wins",ev("stepLen()")===72);

  const src=read("main/07-actions.js");
  ok("the measuring sheet computes cm from steps and metres and stays in range",/const cm=Math\.round\(m\/n\*10000\)\/100/.test(src)&&/cm>=30&&cm<=120/.test(src));
  ok("the native day limit covers ultra-distance events",/MAX_DAY = 100000/.test(fs.readFileSync("assets/android/StepMath.java","utf8")));

  ev(`S=structuredClone(DEF);S.settings.obDone=true;S.settings.noticeOk=true;S.settings.heightCm=178;S.settings.stepLengthCm=0;S.entries.push({id:S.nextId++,day:calKey(),time:"09:00",type:"steps",v:4321,ph:4321,text:""});tab='steps';render()`);
  ok("the report shows an estimated distance from the height-based length",/Yaklaşık mesafe/.test(txt())&&/3,2 km/.test(txt()),txt().match(/Yaklaşık mesafe.{0,30}/s)?.[0]);
  ok("the diagnostics panel exposes the source and both readings",/Sayım nereden geliyor\?/.test(txt())&&/Telefon/.test(txt())&&/Adım uzunluğu/.test(txt())&&/tıbbi ölçüm değildir/.test(txt()));
  ev("S.settings.stepLengthCm=65;render()");
  ok("the measured length changes the distance and is named in the panel",/2,8 km/.test(txt())&&/65 cm/.test(txt())&&/Ölçtüğün uzunluk kullanılıyor/.test(txt()));

  ev("S.settings.stepLengthCm=73;tab='settings-profile';render()");
  ok("the profile offers the measuring action",!!q('[data-act="steplen"]'));
  q('[data-act="steplen"]').click();
  ok("the sheet asks for steps and metres",!!q("#slsteps")&&!!q("#slmeters")&&q("#slsteps").value==="20");
  q("#slmeters").value="abc";q('[data-go="steplen"]').click();
  ok("an unreadable distance is rejected",q("#toast").textContent.includes("Mesafeyi")&&ev("S.settings.stepLengthCm")===73,q("#toast").textContent);
  q("#slmeters").value="14,5";q('[data-go="steplen"]').click();
  ok("20 steps / 14.5 m saves 73 cm and closes the sheet",ev("S.settings.stepLengthCm")===73&&!q("#sheet").classList.contains("on"),ev("S.settings.stepLengthCm"));
  q('[data-act="steplen"]').click();q("#slmeters").value="5";q('[data-go="steplen"]').click();
  ok("an implausible measurement is rejected",ev("S.settings.stepLengthCm")===73&&/30-120/.test(q("#toast").textContent),q("#toast").textContent);
  await flush();
  finish();
})().catch(e=>{console.error(e);process.exit(1)});
