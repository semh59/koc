"use strict";
/* Pure on-device Nutrition Intelligence Engine (zero DOM, zero cloud, zero medical claims).
   6 Pillars:
   1. Satiety & Energy Duration Forecast (protein + fiber + fat vs refined carb density)
   2. Cross-Module Nutrition Intelligence (Gym sets + Sleep hours + Fasting state)
   3. Adaptive Real TDEE, Weekend Calorie Leak & Water-Retention Separator
   4. Pantry + Remaining Macro Meal Synthesizer ("Evde Ne Var + Kalan Makrom Ne?")
   5. Time-of-Day Smart Meal Memory + No-Scale Hand Portion Guide
   6. Daily Nutrition Quality Score (0-100) + Weekly Flexible Calorie Bank */
const NutriIntel=(()=>{
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const round1=v=>Math.round(v*10)/10;

  /* ---- 1. Satiety & Energy Forecast ---- */
  function satiety(item){
    const k=Math.max(1,+(item&&(item.k!=null?item.k:item.v))||0);
    const p=Math.max(0,+(item&&item.p)||0);
    const c=Math.max(0,+(item&&item.c)||0);
    const f=Math.max(0,+(item&&item.f)||0);
    const fb=Math.max(0,+(item&&item.fb)||0);
    const proPct=(p*4)/k;
    const carbPct=(c*4)/k;
    const fatPct=(f*9)/k;
    const fibPer100=(fb/k)*100;
    let raw=42 + Math.min(36,proPct*95) + Math.min(20,fibPer100*6.5) + Math.min(10,fatPct*25) - Math.max(0,(carbPct-0.55)*45);
    if(k<80)raw=Math.min(raw,55);
    const score=Math.round(clamp(raw,15,99));
    const hours=round1(clamp(1.2+(score/100)*3.8+(k>=400?0.4:0),1.5,5.5));
    const band=score>=75?"high":score>=50?"mid":"low";
    const tip=band==="high"?"Yüksek protein ve denge — uzun süre tok tutar"
      :band==="mid"?"Orta tokluk — yanına sebze ya da yoğurt eklersen süre uzar"
      :"Hızlı acıkma riski — yanına yumurta, yoğurt ya da 1 avuç badem ekle";
    return {score,hours,band,tip};
  }

  /* ---- 2. Cross-Module Nutrition Intelligence ---- */
  function crossModuleAdvice(opts){
    const o=opts||{};
    const tips=[];
    const sets=+(o.gymSets)||0;
    const sleepH=+(o.sleepHours)||0;
    const fasting=!!o.fasting;
    const remPro=Math.max(0,Math.round((o.goalPro||0)-(o.eatenPro||0)));
    if(sets>=8){
      tips.push({kind:"gym",title:"Antrenman günü",body:"Kas onarımı için protein ve dengeli karbonhidratı önceliklendir",extraPro:20});
    }
    if(sleepH>0&&sleepH<6){
      tips.push({kind:"sleep",title:"Kısa uyku koruması",body:"Az uyunan günlerde tatlı isteği artar — yüksek proteinli öğün ve ekstra su seç"});
    }
    if(fasting){
      tips.push({kind:"fast",title:"Oruç penceresi",body:"Açılışta önce su ve protein, son öğünde uzun tokluklu lif ve protein seç"});
    }
    if(!tips.length&&remPro>=30){
      tips.push({kind:"pro",title:"Protein odağı",body:"Günün kalanında protein ağırlıklı bir öğün tokluğu ve kas korumasını destekler"});
    }
    return tips;
  }

  /* ---- 3. Adaptive Real TDEE + Weekend Leak + Water Retention ---- */
  function dayNum(d){
    if(!d||typeof d!=="string")return 0;
    const t=Date.parse(d+"T12:00:00Z");
    return Number.isFinite(t)?Math.floor(t/86400000):0;
  }

  function adaptiveTdee(opts){
    const o=opts||{};
    const foodLog=Array.isArray(o.foodLog)?o.foodLog:[];
    const weightLog=Array.isArray(o.weightLog)?o.weightLog:[];
    const todayN=dayNum(o.day)||Math.floor(Date.now()/86400000);
    const byDay={};
    for(const e of foodLog){
      if(!e||e.type!=="food"||!e.day)continue;
      const dn=dayNum(e.day);
      if(dn<todayN-27||dn>todayN)continue;
      byDay[e.day]=(byDay[e.day]||0)+(+(e.v)||0);
    }
    const validDays=Object.entries(byDay).filter(([,k])=>k>=800);
    let wkSum=0,wkN=0,weSum=0,weN=0;
    for(const [d,k] of validDays){
      const dow=new Date(d+"T12:00:00Z").getUTCDay();
      if(dow===0||dow===6){weSum+=k;weN++}else{wkSum+=k;wkN++}
    }
    const avgKcal=validDays.length?Math.round(validDays.reduce((a,[,k])=>a+k,0)/validDays.length):0;
    const wkAvg=wkN?Math.round(wkSum/wkN):0;
    const weAvg=weN?Math.round(weSum/weN):0;
    const weekendLeak=wkN>=3&&weN>=2&&(weAvg-wkAvg)>=300?{diff:weAvg-wkAvg,wkAvg,weAvg}:null;

    // Deduplicate weigh-ins per calendar day (keep latest entry by time/id/order) so same-day entries cannot inflate confidence or delta.
    const wByDay=new Map();
    for(const w of weightLog){
      if(!w||w.type!=="weight"||!(w.v>20)||!w.day)continue;
      const dn=dayNum(w.day);
      if(dn<todayN-27||dn>todayN)continue;
      const prev=wByDay.get(w.day);
      if(!prev||String(w.time||"")>String(prev.time||"")||(String(w.time||"")===String(prev.time||"")&&(+w.id||0)>=(+prev.id||0))){
        wByDay.set(w.day,w);
      }
    }
    const ws=[...wByDay.values()].sort((a,b)=>dayNum(a.day)-dayNum(b.day));
    let realTdee=null,weeklyKgDelta=null,confidence="low";
    const rawSpan=ws.length>=2?dayNum(ws[ws.length-1].day)-dayNum(ws[0].day):0;
    if(validDays.length>=7&&ws.length>=3&&rawSpan>=7){
      const span=rawSpan;
      const firstAvg=ws.length>=4?(ws[0].v+ws[1].v)/2:ws[0].v;
      const lastAvg=ws.length>=4?(ws[ws.length-1].v+ws[ws.length-2].v)/2:ws[ws.length-1].v;
      const kgDiff=lastAvg-firstAvg;
      weeklyKgDelta=round1((kgDiff/span)*7);
      const dailyBalance=Math.round((kgDiff*7700)/span);
      realTdee=Math.round(clamp(avgKcal-dailyBalance,1200,4500));
      confidence=validDays.length>=12&&ws.length>=5?"high":"mid";
    }
    const floor=o.sex==="f"?1200:1500;
    const suggestedGoal=realTdee&&o.goalMode==="lose"?Math.max(floor,realTdee-400)
      :realTdee&&o.goalMode==="gain"?realTdee+250:realTdee;
    return {realTdee,avgKcal,weeklyKgDelta,confidence,loggedDays:validDays.length,weighIns:ws.length,weekendLeak,suggestedGoal};
  }

  function waterRetentionCheck(opts){
    const o=opts||{};
    const ws=(o.weightLog||[]).filter(w=>w&&w.type==="weight"&&w.v>20).sort((a,b)=>dayNum(a.day)-dayNum(b.day));
    if(ws.length<3)return {likely:false,spikeKg:0};
    const latest=ws[ws.length-1];
    const prev=ws.slice(-5,-1);
    const prevAvg=prev.reduce((a,x)=>a+x.v,0)/prev.length;
    const spikeKg=round1(latest.v-prevAvg);
    if(spikeKg<0.45)return {likely:false,spikeKg};
    const latestN=dayNum(latest.day);
    const recentCarbs=(o.foodLog||[]).filter(e=>e&&e.type==="food"&&dayNum(e.day)>=latestN-2&&dayNum(e.day)<=latestN).reduce((a,e)=>a+(+e.c||0),0);
    const highCarb=recentCarbs>=450;
    const heavyGym=!!o.recentHeavyGym;
    if(highCarb||heavyGym){
      return {
        likely:true,
        spikeKg,
        reason:heavyGym?"Ağır antrenman sonrası kas içi geçici su tutulumu olasılığı yüksek"
          :"Yüksek karbonhidrat kaynaklı geçici glikojen ve su tutulumu olasılığı yüksek"
      };
    }
    return {likely:false,spikeKg};
  }

  /* ---- 4. Pantry + Remaining Macro Meal Synthesizer ---- */
  const PANTRY_PRESETS=[
    "Haşlanmış yumurta","Izgara tavuk göğsü","Süzme yoğurt (az yağlı)","Yulaf (çiğ)",
    "Ton balığı (taze, pişmiş)","Lor peyniri","Pirinç pilavı","Bulgur pilavı",
    "Avokado","Muz","Badem (kavrulmuş)","Kırmızı mercimek (çiğ)"
  ];

  function synthesizeMeal(opts){
    const o=opts||{};
    const foods=Array.isArray(o.foods)?o.foods:[];
    const names=Array.isArray(o.pantryNames)?o.pantryNames:[];
    const remKcal=clamp(+(o.remKcal)||450,150,1400);
    const remPro=clamp(+(o.remPro)||30,10,120);
    const matched=[];
    for(const nm of names){
      const low=String(nm).toLowerCase();
      const f=foods.find(x=>x.n.toLowerCase()===low)||foods.find(x=>x.n.toLowerCase().includes(low));
      if(f&&!matched.includes(f))matched.push(f);
    }
    if(!matched.length)return null;

    // Sort highest protein-per-kcal first so protein budget is met cleanly
    const sorted=matched.slice().sort((a,b)=>(b.p/Math.max(1,b.k))-(a.p/Math.max(1,a.k)));
    const items=[];
    let leftK=remKcal,leftP=remPro;
    for(let i=0;i<sorted.length;i++){
      if(i>0&&leftK<35)break;
      const f=sorted[i];
      const shareK=i===sorted.length-1?leftK:leftK/(sorted.length-i);
      let g=f.k>0?(shareK/f.k)*100:100;
      if(i===0&&f.p>=10&&leftP>0){
        const gForPro=(leftP*0.65/f.p)*100;
        g=(g+gForPro)/2;
      }
      // Keep realistic per-ingredient serving bounds (e.g. nuts/oil capped, staples 20-260g)
      const capG=f.k>=500?40:f.k>=320?90:260;
      g=Math.max(20,Math.min(capG,Math.round(g/10)*10));
      const mult=g/100;
      const k=Math.round(f.k*mult),p=round1(f.p*mult),c=round1(f.c*mult),fat=round1(f.f*mult);
      const fb=round1((+f.fb||0)*mult),sg=round1((+f.sg||0)*mult),na=Math.round((+f.na||0)*mult);
      items.push({n:f.n,g,k,p,c,f:fat,fb,sg,na});
      leftK=Math.max(0,leftK-k);
      leftP=Math.max(0,leftP-p);
    }
    const totK=items.reduce((a,x)=>a+x.k,0);
    const totP=round1(items.reduce((a,x)=>a+x.p,0));
    const totC=round1(items.reduce((a,x)=>a+x.c,0));
    const totF=round1(items.reduce((a,x)=>a+x.f,0));
    const totFb=round1(items.reduce((a,x)=>a+(+x.fb||0),0));
    const kcalErr=Math.abs(totK-remKcal)/Math.max(1,remKcal);
    const proErr=Math.abs(totP-remPro)/Math.max(1,remPro);
    const matchPct=Math.round(clamp(100-(kcalErr*55+proErr*45),40,99));
    const sat=satiety({k:totK,p:totP,c:totC,f:totF,fb:totFb});
    return {items,totK,totP,totC,totF,totFb,matchPct,satiety:sat};
  }

  /* ---- 5. Time-of-Day Smart Meal Memory + Hand Portions ---- */
  const HAND_PORTIONS=[
    {id:"palm",label:"Avuç içi",sub:"Et / tavuk / balık",g:120,hint:"Izgara tavuk göğsü"},
    {id:"fist",label:"1 Yumruk",sub:"Pilav / makarna / sebze",g:150,hint:"Pirinç pilavı"},
    {id:"cup",label:"1 Kase",sub:"Yoğurt / çorba / yulaf",g:200,hint:"Yoğurt (yarım yağlı)"},
    {id:"handful",label:"Kapalı avuç",sub:"Kuruyemiş / kuru meyve",g:30,hint:"Badem (kavrulmuş)"},
    {id:"thumb",label:"Başparmak / 1 YK",sub:"Zeytinyağı / fıstık ezmesi",g:12,hint:"Zeytinyağı"},
    {id:"slice",label:"1 Dilim",sub:"Ekmek / peynir",g:30,hint:"Beyaz peynir"}
  ];

  const MEAL_MAP={b:"breakfast",l:"lunch",d:"dinner",s:"snack",breakfast:"breakfast",lunch:"lunch",dinner:"dinner",snack:"snack"};
  function slotOf(hour){
    if(hour>=5&&hour<11)return "breakfast";
    if(hour>=11&&hour<16)return "lunch";
    if(hour>=16&&hour<22)return "dinner";
    return "snack";
  }

  function smartRecents(foodLog,hour,todayDay,max=5){
    const slot=slotOf(hour);
    const todayN=dayNum(todayDay)||Math.floor(Date.now()/86400000);
    const map=new Map();
    for(const e of (foodLog||[])){
      if(!e||e.type!=="food"||!e.text||!e.day)continue;
      const dn=dayNum(e.day);
      if(dn<todayN-14||dn>todayN)continue;
      const eh=e.time?parseInt(e.time.slice(0,2),10):12;
      const eslot=MEAL_MAP[e.meal]||slotOf(Number.isFinite(eh)?eh:12);
      if(eslot!==slot)continue;
      const key=e.text.trim().toLowerCase();
      const prev=map.get(key)||{text:e.text,v:e.v,p:e.p,c:e.c,f:e.f,fb:e.fb,sg:e.sg,na:e.na,meal:slot,cnt:0,last:0};
      prev.cnt++;
      if(dn>=prev.last){prev.last=dn;prev.v=e.v;prev.p=e.p;prev.c=e.c;prev.f=e.f;prev.fb=e.fb;prev.sg=e.sg;prev.na=e.na}
      map.set(key,prev);
    }
    return [...map.values()].sort((a,b)=>b.cnt-a.cnt||b.last-a.last).slice(0,max);
  }

  /* ---- 6. Daily Quality Score + Weekly Flexible Calorie Bank ---- */
  function qualityAndBank(opts){
    const o=opts||{};
    const foodLog=Array.isArray(o.foodLog)?o.foodLog:[];
    const day=o.day;
    const goalK=Math.max(1200,+(o.dailyGoalKcal)||2000);
    const goalP=Math.max(40,+(o.dailyGoalPro)||100);
    const todayItems=foodLog.filter(e=>e&&e.type==="food"&&e.day===day);
    const totK=todayItems.reduce((a,e)=>a+(+e.v||0),0);
    const totP=todayItems.reduce((a,e)=>a+(+e.p||0),0);
    const totC=todayItems.reduce((a,e)=>a+(+e.c||0),0);
    const totF=todayItems.reduce((a,e)=>a+(+e.f||0),0);
    const totFb=todayItems.reduce((a,e)=>a+(+e.fb||0),0);

    // Protein distribution across distinct meals (bonus if spread across 2-4 meals)
    const mealsWithPro=new Set(todayItems.filter(e=>(+e.p||0)>=12).map(e=>e.meal||"o")).size;
    const proScore=clamp((totP/goalP)*40,0,40);
    const distScore=Math.min(20,mealsWithPro*7);
    const calDiff=Math.abs(totK-goalK)/goalK;
    const calScore=totK>0?clamp(25-calDiff*40,0,25):0;
    const sat=totK>0?satiety({k:totK,p:totP,c:totC,f:totF,fb:totFb}):{score:0,hours:0,band:"low",tip:""};
    const satScore=Math.round((sat.score/100)*15);
    const qualityScore=totK>0?Math.round(clamp(proScore+distScore+calScore+satScore,10,100)):0;

    // Weekly Calorie Bank (Mon..Sun of current week; unlogged past days count as neutral goalK so Sunday doesn't explode)
    const dObj=new Date((day||new Date().toISOString().slice(0,10))+"T12:00:00Z");
    const dow=(dObj.getUTCDay()+6)%7; // 0=Mon..6=Sun
    const todayN=dayNum(day);
    const weekStartN=todayN-dow;
    const byWeekDay={};
    let weekEaten=0;
    for(const e of foodLog){
      if(!e||e.type!=="food"||!e.day)continue;
      const dn=dayNum(e.day);
      if(dn>=weekStartN&&dn<=todayN){
        const k=+e.v||0;
        weekEaten+=k;
        byWeekDay[dn]=(byWeekDay[dn]||0)+k;
      }
    }
    let effectiveEaten=byWeekDay[todayN]||0;
    for(let dN=weekStartN;dN<todayN;dN++){
      effectiveEaten+=byWeekDay[dN]>0?byWeekDay[dN]:goalK;
    }
    const weekBudget=goalK*7;
    const weekRem=Math.max(0,Math.round(weekBudget-effectiveEaten));
    const daysLeft=Math.max(1,7-dow);
    const rawDaily=Math.round(weekRem/daysLeft);
    const balancedDaily=Math.round(clamp(rawDaily,Math.max(1200,Math.round(goalK*0.75)),Math.round(goalK*1.25)));
    return {
      qualityScore,
      satiety:sat,
      mealsWithPro,
      totK:Math.round(totK),
      totP:round1(totP),
      weeklyBank:{weekBudget,weekEaten:Math.round(weekEaten),weekRem,daysLeft,balancedDaily}
    };
  }

  return {
    PANTRY_PRESETS,HAND_PORTIONS,
    satiety,crossModuleAdvice,adaptiveTdee,waterRetentionCheck,synthesizeMeal,smartRecents,qualityAndBank
  };
})();
if(typeof module!=="undefined")module.exports=NutriIntel;
