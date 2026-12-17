"use strict";
/* 30-Day One-Page Doctor / Dietitian Health Summary (100% on-device, zero cloud, non-SaMD).
   Aggregates Weight, Nutrition, Blood Pressure, Blood Glucose (TIR 70-180), Steps, Gym, and Medication adherence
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

    // Blood pressure
    const bps=(Array.isArray(o.bp)?o.bp:[]).filter(x=>x&&x.s>40&&x.d>20&&inWin(x.day||x.d0));
    const bp=bps.length?{
      count:bps.length,
      sys:Math.round(bps.reduce((a,x)=>a+x.s,0)/bps.length),
      dia:Math.round(bps.reduce((a,x)=>a+x.d,0)/bps.length)
    }:null;

    // Blood glucose + TIR (70-180 mg/dL)
    const gls=(Array.isArray(o.glucose)?o.glucose:[]).filter(x=>x&&x.v>20&&inWin(x.day||x.d0));
    const glucose=gls.length?{
      count:gls.length,
      avg:Math.round(gls.reduce((a,x)=>a+x.v,0)/gls.length),
      tir:Math.round((gls.filter(x=>x.v>=70&&x.v<=180).length/gls.length)*100)
    }:null;

    // Medication adherence
    const medDoses=(Array.isArray(o.medLog)?o.medLog:[]).filter(x=>x&&inWin(x.day));
    const taken=medDoses.filter(x=>x.st==="taken"||x.ok).length;
    const medAdherence=medDoses.length?{taken,total:medDoses.length,pct:Math.round((taken/medDoses.length)*100)}:null;

    return {periodDays:30,day:today,weight,nutrition,avgSteps,workouts:wos.length,bp,glucose,medAdherence};
  }

  function collect(){
    const day=typeof dayKey==="function"?dayKey():new Date().toISOString().slice(0,10);
    const log=typeof Log!=="undefined"?Log.all():[];
    const workouts=typeof Gym!=="undefined"&&Gym.workouts?Gym.workouts():[];
    const bp=typeof Vitals!=="undefined"&&Vitals.bp?Vitals.bp():[];
    const glucose=typeof Vitals!=="undefined"&&Vitals.bg?Vitals.bg():[];
    return summarize({log,workouts,bp,glucose,day});
  }

  function renderCanvas(sum){
    const cv=document.createElement("canvas");
    cv.width=1080;cv.height=1360;
    const g=cv.getContext("2d");
    const pal=(typeof Algo!=="undefined"&&Algo.PAGE&&Algo.PAGE.c)||{bg:"white",ink:"black",mut:"gray",line:"lightgray",pri:"teal",card:"whitesmoke"};
    g.fillStyle=pal.bg;g.fillRect(0,0,cv.width,cv.height);
    g.fillStyle=pal.ink;g.font="700 44px system-ui,sans-serif";
    g.fillText("NeoWell · "+_t("30 Günlük Sağlık Özeti"),64,104);
    g.fillStyle=pal.mut;g.font="400 26px system-ui,sans-serif";
    g.fillText(sum.day,64,148);

    const rows=[
      [_t("Kilo trendi"),sum.weight?`${sum.weight.start} → ${sum.weight.latest} kg (${sum.weight.delta>0?"+":""}${sum.weight.delta} kg · ${sum.weight.count})`:_t("Veri yok")],
      [_t("Beslenme ortalaması"),sum.nutrition?`${sum.nutrition.avgKcal} kcal · ${sum.nutrition.avgPro} g P (${sum.nutrition.days} ${_t("gün")})`:_t("Veri yok")],
      [_t("Tansiyon ortalaması"),sum.bp?`${sum.bp.sys}/${sum.bp.dia} mmHg (${sum.bp.count})`:_t("Veri yok")],
      [_t("Kan şekeri (TIR)"),sum.glucose?`${sum.glucose.avg} mg/dL · TIR %${sum.glucose.tir} (${sum.glucose.count})`:_t("Veri yok")],
      [_t("Aktivite ve antrenman"),`${sum.avgSteps} ${_t("Adım")} · ${sum.workouts} ${_t("Salon")}`],
      [_t("İlaç uyumu"),sum.medAdherence?`%${sum.medAdherence.pct} (${sum.medAdherence.taken}/${sum.medAdherence.total})`:_t("Veri yok")]
    ];

    let y=210;
    for(const [k,v] of rows){
      g.fillStyle=pal.card||pal.bg;
      g.fillRect(64,y,952,140);
      g.strokeStyle=pal.line;g.lineWidth=2;g.strokeRect(64,y,952,140);
      g.fillStyle=pal.mut;g.font="600 26px system-ui,sans-serif";
      g.fillText(k,96,y+52);
      g.fillStyle=pal.ink;g.font="700 34px system-ui,sans-serif";
      g.fillText(v,96,y+106);
      y+=168;
    }

    g.fillStyle=pal.mut;g.font="400 22px system-ui,sans-serif";
    g.fillText(_t("Kişisel kayıt özeti — tıbbi teşhis değildir"),64,1290);
    return cv;
  }

  function open(){
    const s=collect();
    openSheet(`<h3>${_t("30 Günlük Sağlık Özeti")}</h3>
      <p class="hint flush">${_t("Doktor ve diyetisyen için tek sayfalık özet")}</p>
      <div class="card ni-card"><div class="lrow"><span>${_t("Kilo trendi")}</span><b class="num">${s.weight?`${s.weight.start} → ${s.weight.latest} kg (${s.weight.delta>0?"+":""}${s.weight.delta})`:_t("Veri yok")}</b></div>
      <div class="lrow"><span>${_t("Beslenme ortalaması")}</span><b class="num">${s.nutrition?`${s.nutrition.avgKcal} kcal · ${s.nutrition.avgPro} g P`:_t("Veri yok")}</b></div>
      <div class="lrow"><span>${_t("Tansiyon ortalaması")}</span><b class="num">${s.bp?`${s.bp.sys}/${s.bp.dia} mmHg`:_t("Veri yok")}</b></div>
      <div class="lrow"><span>${_t("Kan şekeri (TIR)")}</span><b class="num">${s.glucose?`${s.glucose.avg} mg/dL · %${s.glucose.tir}`:_t("Veri yok")}</b></div>
      <div class="lrow"><span>${_t("Aktivite ve antrenman")}</span><b class="num">${s.avgSteps} ${_t("Adım")} · ${s.workouts} ${_t("Salon")}</b></div></div>
      <p class="hint">${_t("Kişisel kayıt özeti — tıbbi teşhis değildir")}</p>
      <div class="btns"><button type="button" class="btn" id="hrshare">${_t("Özeti paylaş (PNG)")}</button><button type="button" class="btn ghost" data-g="closesheet" id="hrclose">${_t("Kapat")}</button></div>`);
    const cl=$("#hrclose");if(cl)cl.onclick=()=>closeSheet();
    const sh=$("#hrshare");
    if(sh)sh.onclick=async()=>{
      try{
        const cv=renderCanvas(s);
        const url=cv.toDataURL("image/png");
        if(typeof ShareLib!=="undefined"&&ShareLib.sharePng){
          await ShareLib.sharePng(url,`neowell-30d-${s.day}.png`,_t("30 Günlük Sağlık Özeti"));
        }else{
          const a=document.createElement("a");a.href=url;a.download=`neowell-30d-${s.day}.png`;a.click();
        }
      }catch(_){
        if(typeof toast==="function")toast(_t("Özet oluşturulamadı"));
      }
    };
  }

  return {summarize,renderCanvas,open};
})();
if(typeof module!=="undefined")module.exports=HealthReport;
