"use strict";
/* Privacy-first shareable weekly progress card (zero PII: no weight, no medications, no vitals).
   Renders a 1080x1080 PNG using Algo.PAGE.c tokens and shares via shareFile(). */
const ShareCard=(()=>{
  const shiftDay=(k,n)=>{const d=new Date(+k.slice(0,4),+k.slice(5,7)-1,+k.slice(8,10)+n);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
  function summary(entries,workouts,settings,todayKey){
    const keys=[];
    for(let i=6;i>=0;i--)keys.push(shiftDay(todayKey,-i));
    const set=new Set(keys),allDays=new Set();
    const waterByDay=new Map(),logDays=new Set();
    for(const e of entries||[]){
      if(!e||!e.day)continue;
      allDays.add(e.day);
      if(!set.has(e.day))continue;
      logDays.add(e.day);
      if(e.type==="water"&&(!e.dr||e.dr==="water"||e.dr==="mineral"))waterByDay.set(e.day,(waterByDay.get(e.day)||0)+(+e.v||0));
    }
    const goalMl=(settings&&settings.waterMl)||2500;
    let waterDays=0;
    for(const v of waterByDay.values())if(v>=goalMl)waterDays++;
    const woCount=(workouts||[]).filter(w=>w&&w.t1!=null&&set.has(w.day)).length;
    let streak=0;
    for(let i=0;i<365;i++){if(allDays.has(shiftDay(todayKey,-i)))streak++;else break}
    return {streak,workouts:woCount,waterDays,activeDays:logDays.size};
  }

  /* Zero-PII workout summary for transparent PNG overlay (sets, tonnage, duration, exercise count — never body weight or PII). */
  function workoutSummary(w){
    if(!w||!Array.isArray(w.ex))return {name:"Workout",sets:0,volumeKg:0,min:0,exercises:0};
    let sets=0,vol=0;
    for(const ex of w.ex){
      for(const s of ex.sets||[]){
        if(s.done===false||s.w)continue;
        sets++;
        if(s.kg>0&&s.reps>0)vol+=s.kg*s.reps;
      }
    }
    const min=w.t0&&w.t1&&w.t1>w.t0?Math.max(1,Math.round((w.t1-w.t0)/6e4)):0;
    return {name:String(w.name||"Workout").slice(0,40),sets,volumeKg:Math.round(vol),min,exercises:w.ex.length};
  }

  /* Renders square (1080x1080), 9:16 vertical Stories (1080x1920), or transparent workout overlay PNG. */
  function renderCanvas(stats,labels,format="square"){
    const c=document.createElement("canvas");
    const isStory=format==="story",isWorkout=format==="workout";
    const rtl=!!(labels&&labels.rtl)||(typeof document!=="undefined"&&document.documentElement&&document.documentElement.dir==="rtl")||(typeof T!=="undefined"&&typeof T.isRtl==="function"&&T.isRtl());
    c.width=1080;c.height=isStory?1920:1080;
    const g=c.getContext("2d"),P=Algo.PAGE.c;
    if(!g)return c;
    const st=stats||{},lb=labels||{};
    g.direction=rtl?"rtl":"ltr";
    g.textAlign=rtl?"right":"left";
    if(isWorkout){
      // Transparent background for Instagram/TikTok photo overlay (Hevy/Strava style), using Algo.PAGE.c tokens only
      const x1=rtl?976:104,x2=rtl?560:520;
      g.clearRect(0,0,1080,1080);
      g.save();g.globalAlpha=0.78;g.fillStyle=P.ink;g.fillRect(60,640,960,360);g.restore();
      g.fillStyle=P.bg;
      g.font="700 48px system-ui,sans-serif";g.fillText(st.name||"NeoWell",x1,720,872);
      g.font="700 68px system-ui,sans-serif";
      g.fillText(`${st.volumeKg||0} kg`,x1,824,400);
      g.fillText(`${st.sets||0} ${lb.sets||"set"}`,x2,824,400);
      g.save();g.globalAlpha=0.88;g.font="500 32px system-ui,sans-serif";g.fillStyle=P.bg;
      g.fillText(`${st.exercises||0} ${lb.exercises||"ex"} · ${st.min||0} min · NeoWell`,x1,918,872);
      g.restore();
      return c;
    }
    const hx=rtl?1008:72;
    g.fillStyle=P.bg;g.fillRect(0,0,c.width,c.height);
    g.fillStyle=P.prim;g.fillRect(0,0,1080,isStory?340:220);
    g.fillStyle=P.bg;
    g.font="700 64px system-ui,sans-serif";g.fillText("NeoWell",hx,isStory?168:118,936);
    g.font="500 34px system-ui,sans-serif";g.fillText(lb.title||"",hx,isStory?236:174,936);
    const cards=[
      [lb.streak||"",String(st.streak??0),lb.days||""],
      [lb.workouts||"",String(st.workouts??0),lb.thisWeek||""],
      [lb.water||"",`${st.waterDays??0}/7`,lb.goalDays||""],
      [lb.active||"",`${st.activeDays??0}/7`,lb.loggedDays||""]
    ];
    const topY=isStory?440:280,rowH=isStory?380:300,cardH=isStory?330:260;
    cards.forEach(([lbl,val,sub],i)=>{
      const col=rtl?1-(i%2):i%2,row=Math.floor(i/2),x=72+col*484,y=topY+row*rowH,w=452,h=cardH,tx=rtl?x+w-36:x+36;
      g.fillStyle=P.band||P.bg;g.fillRect(x,y,w,h);
      g.strokeStyle=P.frame||P.rule||P.mut;g.lineWidth=3;g.strokeRect(x,y,w,h);
      g.fillStyle=P.mut;g.font="600 28px system-ui,sans-serif";g.fillText(lbl,tx,y+64,380);
      g.fillStyle=P.ink;g.font="700 88px system-ui,sans-serif";g.fillText(val,tx,y+(isStory?194:164),380);
      g.fillStyle=P.mut;g.font="500 26px system-ui,sans-serif";g.fillText(sub,tx,y+(isStory?264:218),380);
    });
    g.fillStyle=P.mut;g.font="500 28px system-ui,sans-serif";
    g.fillText(lb.footer||"",hx,isStory?1780:990,936);
    return c;
  }

  async function share(format="square"){
    const stats=summary(Log.all(),Gym.workouts(),S.settings,dayKey());
    const labels={
      title:T("Haftalık ilerleme özeti"),
      streak:T("Günlük seri"),
      days:T("gün"),
      workouts:T("Antrenman"),
      thisWeek:T("son 7 gün"),
      water:T("Su hedefi"),
      goalDays:T("hedef tamam"),
      active:T("Aktif gün"),
      loggedDays:T("kayıtlı gün"),
      footer:T("NeoWell · Hesapsız, reklamsız, veriler telefonda")
    };
    const canvas=renderCanvas(stats,labels,format);
    const b64=canvas.toDataURL("image/png").split(",")[1];
    return shareFile(format==="story"?"neowell-story.png":"neowell-progress.png",T("İlerleme kartı paylaş"),"image/png",b64,false);
  }

  /* Monthly "NeoWell Wrapped" summary (zero PII: no body weight, no meds, no vitals, no lab results). */
  function monthlyWrapped(entries,workouts,settings,yearMonth){
    const ym=String(yearMonth||"").slice(0,7);
    const active=new Set(),waterByDay=new Map();
    for(const e of entries||[]){
      if(!e||!e.day||!e.day.startsWith(ym))continue;
      active.add(e.day);
      if(e.type==="water"&&(!e.dr||e.dr==="water"||e.dr==="mineral"))waterByDay.set(e.day,(waterByDay.get(e.day)||0)+(+e.v||0));
    }
    const goalMl=(settings&&settings.waterMl)||2500;
    let waterDays=0;for(const v of waterByDay.values())if(v>=goalMl)waterDays++;
    let woCount=0,totalVolumeKg=0,totalSets=0;
    for(const w of workouts||[]){
      if(!w||!w.t1||!w.day||!w.day.startsWith(ym))continue;
      woCount++;
      const ws=workoutSummary(w);
      totalVolumeKg+=ws.volumeKg;totalSets+=ws.sets;
    }
    return {month:ym,activeDays:active.size,workouts:woCount,totalVolumeKg,totalSets,waterDays};
  }

  return {summary,workoutSummary,monthlyWrapped,renderCanvas,share};
})();

if(typeof document!=="undefined"){
  document.addEventListener("click",ev=>{
    const el=ev.target.closest("[data-sc]");if(!el)return;
    const act=el.dataset.sc;
    if(act==="share")ShareCard.share("square");
    else if(act==="story")ShareCard.share("story");
  });
}
if(typeof module!=="undefined")module.exports=ShareCard;
