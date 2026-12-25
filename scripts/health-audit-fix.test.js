"use strict";
/* Regression tests for NeoWell Wave 1 health & clinical safety audit fixes (audit-health.md P0/P1). */
const {ok,finish}=require("./ok");
const {boot}=require("./html");
const LabLib=require("../www/modules/labs/lablib.js");
const VitalsLib=require("../www/modules/vitals/vitalslib.js");
const BleLib=require("../www/modules/vitals/blelib.js");
const PulseLib=require("../www/modules/pulse/pulselib.js");
const CycleLib=require("../www/modules/cycle/cyclelib.js");

/* --- 1. P0 LabLib.toNum & decimal-dot 3-digit lines --- */
{
  const tsh=LabLib.parseLine("TSH 1.250 uIU/mL 0.400 - 4.000");
  ok("P0-1: TSH decimal-dot 3-digit line parses without 1000x scaling",
    tsh&&tsh.k==="tsh"&&tsh.v===1.25&&tsh.u==="uIU/mL"&&tsh.lo===0.4&&tsh.hi===4&&!tsh.guess,tsh);
  const ft4=LabLib.parseLine("Serbest T4 1.250 ng/dL 0.80 - 1.80");
  ok("P0-1: FT4 with 2-digit decimal range treats 1.250 as 1.25",
    ft4&&ft4.k==="ft4"&&ft4.v===1.25&&ft4.lo===0.8&&ft4.hi===1.8,ft4);
  const thou=LabLib.parseLine("WBC 12.500 /mm3 4.000 - 10.000");
  ok("P0-1: thousands-separated line keeps 12.500 as 12500",
    thou&&thou.k==="wbc"&&thou.v===12500&&thou.lo===4000&&thou.hi===10000,thou);
  const ambig=LabLib.parseLine("TSH 1.250 uIU/mL");
  ok("P0-1: standalone ambiguous single-dot 3-digit value without range is flagged guess",
    ambig&&ambig.k==="tsh"&&ambig.guess===true,ambig);
  ok("P0-1: toNum explicit decDot handles 1.250 vs multi-dot vs default thousands",
    LabLib.toNum("1.250",true)===1.25&&LabLib.toNum("4.000",true)===4&&
    LabLib.toNum("12.034.567",true)===12034567&&LabLib.toNum("12.500")===12500&&
    LabLib.toNum("1.500")===1500);
}

/* --- 2. P1 LabLib parseDate, single-letter alias, SKIP, split unit --- */
{
  ok("P1-2: parseDate skips Doğum Tarihi and picks Onay Tarihi",
    LabLib.parseDate(["Doğum Tarihi: 01.05.1995","Onay Tarihi: 20.12.2026"],"2026-12-25")==="2026-12-20");
  ok("P1-2: parseDate prefers report/approval line over generic tarih line",
    LabLib.parseDate(["Tarih: 10.12.2026","Onay Tarihi: 12.12.2026"],"2026-12-25")==="2026-12-12");
  const kkol=LabLib.parseLine("K. Kolesterol 210 mg/dL 0 - 200");
  ok("P1-3: K. Kolesterol does not match potassium ('k' alias)",
    kkol&&kkol.k!=="potasyum"&&kkol.v===210&&kkol.lo===0&&kkol.hi===200,kkol);
  const kpot=LabLib.parseLine("K 4,2 mmol/L 3,5-5,1");
  ok("P1-3: standalone K still matches potassium",
    kpot&&kpot.k==="potasyum"&&kpot.v===4.2&&kpot.lo===3.5&&kpot.hi===5.1,kpot);
  const crp=LabLib.parseLine("CRP 1,2 mg/L < 5 (rapor)");
  ok("P1-3: SKIP does not drop known result containing (rapor)",
    crp&&crp.k==="crp"&&crp.v===1.2&&crp.u==="mg/L"&&crp.hi===5,crp);
  const ca=LabLib.parseLine("Kalsiyum 9,2 mg/dL 8,5-10,5 yaş 18-65");
  ok("P1-3: SKIP does not drop known result containing yaş",
    ca&&ca.k==="kalsiyum"&&ca.v===9.2&&ca.u==="mg/dL"&&ca.lo===8.5&&ca.hi===10.5,ca);
  const wbc=LabLib.parseLine("WBC 6,8 10^3 / µL 4,0 - 10,0");
  ok("P1-3: split unit '10^3 / µL' is preserved",
    wbc&&wbc.k==="wbc"&&wbc.v===6.8&&wbc.u==="10^3/µL"&&wbc.lo===4&&wbc.hi===10,wbc);
}

/* --- 3. P1 VitalsLib severe hypotension --- */
{
  const d="2026-06-01";
  ok("P1-4: severe hypotension triggers crisis and 'low' level",
    VitalsLib.crisis({k:"t",day:d,sys:50,dia:30},d)&&
    VitalsLib.level({k:"t",day:d,sys:50,dia:30},d)==="low"&&
    VitalsLib.level({k:"t",day:d,sys:69,dia:50},d)==="low"&&
    VitalsLib.level({k:"t",day:d,sys:90,dia:39},d)==="low");
  ok("P1-4: BP at hypotension boundary (70/40) is 'ask', not crisis",
    !VitalsLib.crisis({k:"t",day:d,sys:70,dia:40},d)&&
    VitalsLib.level({k:"t",day:d,sys:70,dia:40},d)==="ask");
  ok("P1-4: past severe hypotension does not trigger crisis",
    !VitalsLib.crisis({k:"t",day:"2026-05-31",sys:50,dia:30},d));
}

/* --- 4. P1 BleLib physiological validation --- */
{
  ok("P1-7: BleLib rejects sys <= dia (80/120)",
    BleLib.parseBloodPressure([0,80,0,120,0,90,0])===null);
  ok("P1-7: BleLib rejects negative BP (-10/-32)",
    BleLib.parseBloodPressure([0,0xF6,0x0F,0xE0,0x0F,0,0])===null);
  ok("P1-7: BleLib rejects out-of-range BP (1000/80)",
    BleLib.parseBloodPressure([0,100,0x10,80,0,90,0])===null);
  ok("P1-7: BleLib rejects out-of-range glucose (12000 mg/dL)",
    BleLib.parseGlucose([0x02,0,0,0,0,0,0,0,0,0,120,0xD0])===null);
  ok("P1-7: BleLib omits pulse outside [25,250] while keeping valid BP",
    (r=>r&&r.sys===120&&r.dia===80&&r.pulse===undefined)(BleLib.parseBloodPressure([0x04,120,0,80,0,0,0,22,0])));
}

/* --- 5. P1 PulseLib minimum FPS & saturation --- */
{
  const gen=(bpm,fps,sec,r0=200,g0=60,amp=3)=>{
    const out=[];const dt=1000/fps;
    for(let t=0;t<=sec*1000;t+=dt)out.push({t,r:r0+amp*Math.sin(2*Math.PI*(bpm/60)*(t/1000)),g:g0});
    return out;
  };
  const lowFps=PulseLib.analyze(gen(72,5,30));
  ok("P1-5: PulseLib rejects 5 fps recording",
    !lowFps.ok&&lowFps.reason==="fps"&&lowFps.dg.fps===5,lowFps);
  ok("P1-5: PulseLib.finger rejects saturated red channel (>=252)",
    !PulseLib.finger(253,50)&&PulseLib.finger(210,60));
  const sat=PulseLib.analyze(gen(72,30,30,253,50,1));
  ok("P1-5: PulseLib rejects saturated recording",
    !sat.ok&&sat.reason==="finger",sat);
}

/* --- 6. P1 CycleLib short cycle & overdue cycle --- */
{
  const sh=CycleLib.fertile({ok:true,mean:15,sd:0,from:"2026-04-16",to:"2026-04-20",irregular:false},"2026-04-01");
  ok("P1-6: CycleLib.fertile returns {irregular:true} for mean < 21",
    sh&&sh.irregular===true&&!sh.ov,sh);
  const late=CycleLib.fertile({ok:true,mean:28,sd:1,from:"2026-04-01",to:"2026-04-05",irregular:false},"2026-04-11");
  ok("P1-6: CycleLib.fertile returns null when overdue even by < 7 days",
    late===null,late);
}

/* --- 7. UI checks: medui lock note, medTodo row class, vAlert low BP & regional note, pulseui drop tolerance, cycleui dsym clamp & overdue render --- */
(async()=>{
  const w=await boot(),ev=s=>w.eval(s),q=s=>w.document.querySelector(s);

  // medui medLockLink clarifies shade + lock screen hiding when medShowName=true and lockDetail=false
  ev("S=structuredClone(DEF);S.settings.obDone=true;S.settings.noticeOk=true;S.settings.medOn=true;S.settings.medShowName=true;S.settings.lockDetail=false;S.settings.lockOn=false;tab='settings-modules';render()");
  ok("P1-1: medLockLink warns when medShowName is on while lockDetail is off",
    /bildirim çekmecesinde/.test(q("#view").textContent)&&!!q('#view [data-tab="settings-data"].lnk'));

  // medui medTodo row preserves .mrow contract (e2e/today.spec.js:127) with safe CSS wrapping (app.css)
  ev("S.meds=MedLib.cleanMeds([{id:1,n:'Parasetamol',t:['00:00'],on:true,s:calKey()}]);S.medLog=[];tab='today';render()");
  const appCss=require("fs").readFileSync(require("path").join(__dirname,"../www/app.css"),"utf8");
  ok("P1-1: medTodo dose row keeps .mrow contract with safe word-break/min-width CSS",
    !!q("#view .todo .mrow")&&/Parasetamol/.test(q("#view").textContent)&&
    /\.todo \.mrow>span\{[^}]*word-break:normal/.test(appCss)&&
    /\.mdose>\.grow\{[^}]*min-width:0;max-width:100%/.test(appCss));

  // vAlert handles severe hypotension and shows non-medical-device + regional note
  ev("S.vitals=[{id:1,day:dayKey(),time:'09:00',k:'t',sys:55,dia:35,session:'morning',sid:'a',i:1}];vAlert([S.vitals[0]],[S.vitals[0]])");
  ok("P1-4: vAlert displays low blood pressure heading and non-medical-device/regional note",
    q("#sheet").classList.contains("on")&&/Düşük tansiyon ölçümü/.test(q("#sheet").textContent)&&/tıbbi cihaz değildir/.test(q("#sheet").textContent));
  ev("closeSheet()");

  // pulseui keeps PL_DROP_MS tolerance constant
  ok("P1-5: pulseui defines brief finger-drop tolerance",ev("typeof PL_DROP_MS==='number'&&PL_DROP_MS>=300&&PL_DROP_MS<=1000"));

  // cycleui does not crash on overdue prediction (fertile returns null) and clamps future dsym day
  ev("S.settings.cycleOn=true;S.cycle=CycleLib.clean([{s:keyOff(-90)},{s:keyOff(-62)},{s:keyOff(-34)}],dayKey());S.cycleSym=[];cycDay=keyOff(5);tab='cycle';render()");
  ok("P1-6: cycleui renders overdue cycle cleanly without crashing when fertile() is null",
    /Tahmin aralığı/.test(q("#view").textContent));
  q('[data-cy="dsym:nausea"]').click();
  ok("P1-6: cycleui dsym clamps future cycDay to today",
    ev("S.cycleSym.length===1&&S.cycleSym[0].day===dayKey()"),ev("S.cycleSym"));

  finish();
})().catch(e=>{console.log("FAIL unexpected error",e);process.exit(1)});
