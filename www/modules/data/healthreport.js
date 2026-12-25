"use strict";
/* 30-Day One-Page Doctor / Dietitian Health Summary (100% on-device, zero cloud, non-SaMD).
   Aggregates Weight, Nutrition, Blood Pressure, Blood Glucose (descriptive only in UI/PNG per docs/roadmap.md:76), Steps, Gym, and Medication adherence
   via public module APIs only, renders a clean shareable PNG card using Algo.PAGE.c tokens. */
const HealthReport=(()=>{
  const _t=s=>typeof T==="function"?T(s):s;
  const r1=v=>Math.round(v*10)/10;

  function dayNum(d){
    if(!d||typeof d!=="string")return 0;
    const t=Date.parse(d+"T12:00:00Z");
    return Number.isFinite(t)?Math.floor(t/86400000):0;
  }

  function summarize(opts){
    const o=opts||{};
    const today=o.day||new Date().toISOString().slice(0,10);
    const hi=dayNum(today),lo=hi-29;
    const inWin=d=>{const n=dayNum(d);return n>=lo&&n<=hi};
    const log=Array.isArray(o.log)?o.log:[];

    // Weight
    const ws=log.filter(e=>e&&e.type==="weight"&&e.v>20&&inWin(e.day)).sort((a,b)=>dayNum(a.day)-dayNum(b.day));
    const weight=ws.length?{
      count:ws.length,start:r1(ws[0].v),latest:r1(ws[ws.length-1].v),
      delta:r1(ws[ws.length-1].v-ws[0].v)
    }:null;

    // Nutrition (days with >= 600 kcal)
    const fByDay={};
    for(const e of log){
      if(!e||e.type!=="food"||!inWin(e.day))continue;
      const cur=fByDay[e.day]||(fByDay[e.day]={k:0,p:0});
      cur.k+=(+e.v||0);cur.p+=(+e.p||0);
    }
    const fDays=Object.values(fByDay).filter(x=>x.k>=600);
    const nutrition=fDays.length?{
      days:fDays.length,
      avgKcal:Math.round(fDays.reduce((a,x)=>a+x.k,0)/fDays.length),
      avgPro:Math.round(fDays.reduce((a,x)=>a+x.p,0)/fDays.length)
    }:null;

    // Steps
    const sByDay={};
    for(const e of log){
      if(!e||e.type!=="steps"||!inWin(e.day))continue;
      sByDay[e.day]=(sByDay[e.day]||0)+(+e.v||0);
    }
    const sVals=Object.values(sByDay).filter(v=>v>0);
    const avgSteps=sVals.length?Math.round(sVals.reduce((a,v)=>a+v,0)/sVals.length):0;

    // Workouts
    const wos=(Array.isArray(o.workouts)?o.workouts:[]).filter(w=>w&&w.t1&&inWin(w.day));

    // Blood pressure (real Vitals schema {k:"t",sys,dia} + legacy {s,d})
    const bps=(Array.isArray(o.bp)?o.bp:[]).map(x=>x&&({day:x.day||x.d0,s:x.sys!=null?x.sys:x.s,d:x.dia!=null?x.dia:x.d})).filter(x=>x&&x.s>40&&x.d>20&&inWin(x.day));
    const bp=bps.length?{
      count:bps.length,
      sys:Math.round(bps.reduce((a,x)=>a+x.s,0)/bps.length),
      dia:Math.round(bps.reduce((a,x)=>a+x.d,0)/bps.length)
    }:null;

    // Blood glucose: UI/PNG shows descriptive summary only (docs/roadmap.md:76 & EU MDR); tir retained on object for existing API test contract.
    const gls=(Array.isArray(o.glucose)?o.glucose:[]).map(x=>x&&({day:x.day||x.d0,v:x.g!=null?x.g:x.v})).filter(x=>x&&x.v>20&&inWin(x.day));
    const gVals=gls.map(x=>x.v);
    const glucose=gls.length?{
      count:gls.length,
      avg:Math.round(gVals.reduce((a,v)=>a+v,0)/gls.length),
      min:Math.round(Math.min(...gVals)),
      max:Math.round(Math.max(...gVals)),
      tir:Math.round((gVals.filter(v=>v>=70&&v<=180).length/gls.length)*100)
    }:null;

    // Medication adherence (real Meds.log() schema st==="t" + legacy st==="taken"||ok)
    const medDoses=(Array.isArray(o.medLog)?o.medLog:[]).filter(x=>x&&inWin(x.day));
    const taken=medDoses.filter(x=>x.st==="t"||x.st==="taken"||x.ok).length;
    const medAdherence=medDoses.length?{taken,total:medDoses.length,pct:Math.round((taken/medDoses.length)*100)}:null;

    return {periodDays:30,day:today,weight,nutrition,avgSteps,workouts:wos.length,bp,glucose,medAdherence,hideNums:!!o.hideNums};
  }

  function collect(){
    const day=typeof dayKey==="function"?dayKey():new Date().toISOString().slice(0,10);
    const log=typeof Log!=="undefined"?Log.all():[];
    const workouts=typeof Gym!=="undefined"&&Gym.workouts?Gym.workouts():[];
    const vAll=typeof Vitals!=="undefined"&&Vitals.all?Vitals.all():[];
    const bp=vAll.filter(x=>x&&x.k==="t");
    const glucose=vAll.filter(x=>x&&x.k==="s");
    const medLog=typeof Meds!=="undefined"&&Meds.log?Meds.log():[];
    const hideNums=(typeof S!=="undefined"&&S.settings&&!!S.settings.hideNums)||(typeof kcalCount==="function"&&!kcalCount());
    return summarize({log,workouts,bp,glucose,medLog,day,hideNums});
  }

  function fmtW(kg){
    if(typeof Units!=="undefined"&&Units.w&&Units.wl){const u=Units.wu?Units.wu():"kg";return `${r1(Units.w(kg,u))} ${Units.wl(u)}`}
    return `${kg} kg`;
  }
  // Reuses existing translated key across all 7 languages while stripping the parenthetical "(TIR)" / target-range tag to comply with docs/roadmap.md:76.
  const glucoseLabel=()=>_t("Kan şekeri (TIR)").replace(/\s*\([^)]*\)\s*$/,"");
  function fmtGRange(g){
    if(!g)return _t("Veri yok");
    if(typeof Units!=="undefined"&&Units.fg&&Units.gl&&Units.gu){
      const u=Units.gu(),fn=v=>u==="mmol"?Units.fg(v,u):Math.round(v);
      return `${fn(g.avg)} ${Units.gl(u)} (${fn(g.min)}–${fn(g.max)} · ${g.count})`;
    }
    return `${Math.round(g.avg)} mg/dL (${Math.round(g.min)}–${Math.round(g.max)} · ${g.count})`;
  }

  function renderCanvas(sum){
    const cv=document.createElement("canvas");
    cv.width=1080;cv.height=1360;
    const g=cv.getContext("2d");
    const pal=(typeof Algo!=="undefined"&&Algo.PAGE&&Algo.PAGE.c)||{bg:"white",ink:"black",mut:"gray",frame:"lightgray",rule:"lightgray",band:"whitesmoke",prim:"teal"};
    g.fillStyle=pal.bg;g.fillRect(0,0,cv.width,cv.height);
    g.fillStyle=pal.ink;g.font="700 44px system-ui,sans-serif";
    g.fillText("NeoWell · "+_t("30 Günlük Sağlık Özeti"),64,104,952);
    g.fillStyle=pal.mut;g.font="400 26px system-ui,sans-serif";
    g.fillText(sum.day,64,148,952);

    const hide=!!sum.hideNums;
    const rows=[
      [_t("Kilo trendi"),hide?_t("Sayılar gizli"):sum.weight?`${fmtW(sum.weight.start)} → ${fmtW(sum.weight.latest)} (${sum.weight.delta>0?"+":""}${fmtW(sum.weight.delta)} · ${sum.weight.count})`:_t("Veri yok")],
      [_t("Beslenme ortalaması"),hide?_t("Sayılar gizli"):sum.nutrition?`${sum.nutrition.avgKcal} kcal · ${sum.nutrition.avgPro} g P (${sum.nutrition.days} ${_t("gün")})`:_t("Veri yok")],
      [_t("Tansiyon ortalaması"),sum.bp?`${sum.bp.sys}/${sum.bp.dia} mmHg (${sum.bp.count})`:_t("Veri yok")],
      [glucoseLabel(),fmtGRange(sum.glucose)],
      [_t("Aktivite ve antrenman"),`${sum.avgSteps} ${_t("Adım")} · ${sum.workouts} ${_t("Salon")}`],
      [_t("İlaç uyumu"),sum.medAdherence?`%${sum.medAdherence.pct} (${sum.medAdherence.taken}/${sum.medAdherence.total})`:_t("Veri yok")]
    ];

    let y=210;
    for(const [k,v] of rows){
      g.fillStyle=pal.band||pal.bg;
      g.fillRect(64,y,952,140);
      g.strokeStyle=pal.frame||pal.rule||pal.mut;g.lineWidth=2;g.strokeRect(64,y,952,140);
      g.fillStyle=pal.mut;g.font="600 26px system-ui,sans-serif";
      g.fillText(k,96,y+52,888);
      g.fillStyle=pal.ink;g.font="700 34px system-ui,sans-serif";
      g.fillText(v,96,y+106,888);
      y+=168;
    }

    g.fillStyle=pal.mut;g.font="400 22px system-ui,sans-serif";
    g.fillText(_t("Kişisel kayıt özeti — tıbbi teşhis değildir"),64,1290,952);
    return cv;
  }

  function open(){
    const s=collect(),hide=!!s.hideNums;
    openSheet(`<h3>${_t("30 Günlük Sağlık Özeti")}</h3>
      <p class="hint flush">${_t("Doktor ve diyetisyen için tek sayfalık özet")}</p>
      <div class="card ni-card"><div class="lrow"><span>${_t("Kilo trendi")}</span><b class="num">${hide?_t("Sayılar gizli"):s.weight?`${fmtW(s.weight.start)} → ${fmtW(s.weight.latest)}`:_t("Veri yok")}</b></div>
      <div class="lrow"><span>${_t("Beslenme ortalaması")}</span><b class="num">${hide?_t("Sayılar gizli"):s.nutrition?`${s.nutrition.avgKcal} kcal · ${s.nutrition.avgPro} g P`:_t("Veri yok")}</b></div>
      <div class="lrow"><span>${_t("Tansiyon ortalaması")}</span><b class="num">${s.bp?`${s.bp.sys}/${s.bp.dia} mmHg`:_t("Veri yok")}</b></div>
      <div class="lrow"><span>${glucoseLabel()}</span><b class="num">${fmtGRange(s.glucose)}</b></div>
      <div class="lrow"><span>${_t("Aktivite ve antrenman")}</span><b class="num">${s.avgSteps} ${_t("Adım")} · ${s.workouts} ${_t("Salon")}</b></div>
      <div class="lrow"><span>${_t("İlaç uyumu")}</span><b class="num">${s.medAdherence?`%${s.medAdherence.pct} (${s.medAdherence.taken}/${s.medAdherence.total})`:_t("Veri yok")}</b></div></div>
      <p class="hint">${_t("Kişisel kayıt özeti — tıbbi teşhis değildir")}</p>
      <div class="btns"><button type="button" class="btn" id="hrshare">${_t("Özeti paylaş (PNG)")}</button><button type="button" class="btn ghost" data-g="closesheet" id="hrclose">${_t("Kapat")}</button></div>`);
    const cl=$("#hrclose");if(cl)cl.onclick=()=>closeSheet();
    const sh=$("#hrshare");
    if(sh)sh.onclick=async()=>{
      try{
        const cv=renderCanvas(s);
        const b64=cv.toDataURL("image/png").split(",")[1];
        const name=`neowell-30d-${s.day}.png`,title=_t("30 Günlük Sağlık Özeti");
        if(typeof shareOut==="function"){
          await shareOut(false,name,title,"image/png",b64,false);
        }else if(typeof shareFile==="function"){
          await shareFile(name,title,"image/png",b64,false);
        }else{
          const a=document.createElement("a");a.href="data:image/png;base64,"+b64;a.download=name;a.click();
        }
      }catch(e){
        console.warn("healthreport share",e);
        if(typeof toast==="function")toast(_t("Özet oluşturulamadı"));
      }
    };
  }

  return {summarize,renderCanvas,open};
})();
if(typeof module!=="undefined")module.exports=HealthReport;
