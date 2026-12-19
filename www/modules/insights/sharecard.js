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
    c.width=1080;c.height=isStory?1920:1080;
    const g=c.getContext("2d"),P=Algo.PAGE.c;
    if(!g)return c;
    if(isWorkout){
      // Transparent background for Instagram/TikTok photo overlay (Hevy/Strava style)
      g.clearRect(0,0,1080,1080);
      g.fillStyle="rgba(16,24,20,0.72)";g.fillRect(60,640,960,360);
      g.fillStyle="#ffffff";
      g.font="700 48px system-ui,sans-serif";g.fillText(stats.name||"NeoWell",104,720);
      g.font="700 68px system-ui,sans-serif";
      g.fillText(`${stats.volumeKg||0} kg`,104,824);
      g.fillText(`${stats.sets||0} ${labels.sets||"set"}`,520,824);
      g.font="500 32px system-ui,sans-serif";g.fillStyle="rgba(255,255,255,0.85)";
      g.fillText(`${stats.exercises||0} ${labels.exercises||"ex"} · ${stats.min||0} min · NeoWell`,104,918);
      return c;
    }
    g.fillStyle=P.bg;g.fillRect(0,0,c.width,c.height);
    g.fillStyle=P.prim;g.fillRect(0,0,1080,isStory?340:220);
    g.fillStyle=P.bg;
    g.font="700 64px system-ui,sans-serif";g.fillText("NeoWell",72,isStory?168:118);
    g.font="500 34px system-ui,sans-serif";g.fillText(labels.title,72,isStory?236:174);
    const cards=[
      [labels.streak,String(stats.streak),labels.days],
      [labels.workouts,String(stats.workouts),labels.thisWeek],
      [labels.water,`${stats.waterDays}/7`,labels.goalDays],
      [labels.active,`${stats.activeDays}/7`,labels.loggedDays]
    ];
    const topY=isStory?440:280,rowH=isStory?380:300,cardH=isStory?330:260;
    cards.forEach(([lbl,val,sub],i)=>{
      const col=i%2,row=Math.floor(i/2),x=72+col*484,y=topY+row*rowH,w=452,h=cardH;
      g.fillStyle=P.band||P.bg;g.fillRect(x,y,w,h);
      g.strokeStyle=P.frame||P.rule||P.mut;g.lineWidth=3;g.strokeRect(x,y,w,h);
      g.fillStyle=P.mut;g.font="600 28px system-ui,sans-serif";g.fillText(lbl,x+36,y+64);
      g.fillStyle=P.ink;g.font="700 88px system-ui,sans-serif";g.fillText(val,x+36,y+(isStory?194:164));
      g.fillStyle=P.mut;g.font="500 26px system-ui,sans-serif";g.fillText(sub,x+36,y+(isStory?264:218));
    });
    g.fillStyle=P.mut;g.font="500 28px system-ui,sans-serif";
    g.fillText(labels.footer,72,isStory?1780:990);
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
