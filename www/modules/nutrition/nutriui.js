"use strict";
/* Smart Nutrition Hub UI (NutriUI): connects NutriIntel's 6 pillars to NeoWell's food sheet & log. */
const NutriUI=(()=>{
  const _t=s=>typeof T==="function"?T(s):s;
  let tab="pantry";
  const picked=new Set(["Haşlanmış yumurta","Süzme yoğurt (az yağlı)","Yulaf (çiğ)"]);

  function ctxData(){
    const day=typeof dayKey==="function"?dayKey():new Date().toISOString().slice(0,10);
    const allLog=typeof Log!=="undefined"?Log.all():[];
    const foodLog=allLog.filter(e=>e.type==="food");
    const weightLog=allLog.filter(e=>e.type==="weight");
    const goalK=(typeof S!=="undefined"&&S.goals&&S.goals.kcal)||2000;
    const goalP=(typeof S!=="undefined"&&S.goals&&S.goals.pro)||100;
    const todayFoods=foodLog.filter(e=>e.day===day);
    const eatenK=Math.round(todayFoods.reduce((a,e)=>a+(+e.v||0),0));
    const eatenP=Math.round(todayFoods.reduce((a,e)=>a+(+e.p||0),0));
    const gymToday=(typeof S!=="undefined"&&S.gym&&Array.isArray(S.gym.log))?S.gym.log.filter(w=>w.day===day):[];
    const gymSets=gymToday.reduce((a,w)=>a+(w.ex||[]).reduce((b,x)=>b+(x.sets||[]).filter(s=>s.ok).length,0),0);
    const sleepRec=allLog.find(e=>e.type==="sleep"&&e.day===day);
    const sleepHours=sleepRec?(+sleepRec.v||0):0;
    const fasting=typeof Habits!=="undefined"&&!!((Habits.fasting&&Habits.fasting())||(Habits.fast&&Habits.fast().t0));
    const sex=(typeof S!=="undefined"&&S.profile&&S.profile.sex)||"";
    const goalMode=(typeof S!=="undefined"&&S.profile&&S.profile.wGoal&&S.profile.w&&S.profile.wGoal<S.profile.w)?"lose":"maintain";
    return {day,foodLog,weightLog,goalK,goalP,eatenK,eatenP,remK:Math.max(150,goalK-eatenK),remP:Math.max(15,goalP-eatenP),gymSets,sleepHours,fasting,sex,goalMode};
  }

  /* Compact time-of-day 1-tap strip injected into sheetFood() */
  function quickStripHtml(){
    if(typeof NutriIntel==="undefined"||typeof Log==="undefined")return "";
    const recs=NutriIntel.smartRecents(Log.all(),new Date().getHours(),dayKey(),4);
    if(!recs.length)return "";
    return `<div class="lbl">${_t("Bu saatte sık yediklerin")}</div><div class="chips">${recs.map((r,i)=>`<button type="button" class="chip" data-ni-rec="${i}">${esc(r.text)}${r.v?` · ${Math.round(r.v)}`:""}</button>`).join("")}</div>`;
  }

  function wireFoodSheet(){
    const recs=NutriIntel.smartRecents(Log.all(),new Date().getHours(),dayKey(),4);
    document.querySelectorAll("[data-ni-rec]").forEach(b=>{
      b.onclick=()=>{
        const r=recs[+b.dataset.niRec];if(!r)return;
        addFoods([r],dayKey(),r.text);
      };
    });
    const hubBtn=$("#nihub");
    if(hubBtn)hubBtn.onclick=()=>openHub();
  }

  function renderBody(){
    const d=ctxData();
    const list=typeof FOODS!=="undefined"?FOODS:[];
    if(tab==="pantry"){
      const meal=NutriIntel.synthesizeMeal({pantryNames:[...picked],remKcal:d.remK,remPro:d.remP,foods:list});
      return `<p class="hint flush">${_t("Evdeki malzemelere dokun — kalan bütçene göre tam gramajlı öğün hesaplayalım.")}</p>
        <div class="mut sm my-2">${_t("Kalan bütçe")}: <b>${d.remK} kcal</b> · <b>${d.remP} g P</b></div>
        <div class="chips my-2">${NutriIntel.PANTRY_PRESETS.map(n=>`<button type="button" class="chip" data-ni-p="${esc(n)}" aria-pressed="${picked.has(n)}">${esc(n)}</button>`).join("")}</div>
        ${meal?`<div class="card ni-card">
          <div class="ni-top"><b>${meal.totK} kcal · ${meal.totP} g P</b><span class="badge num">%${meal.matchPct}</span></div>
          <div class="mut sm">${_t("Tokluk")}: <b>${meal.satiety.score}/100</b> (~${meal.satiety.hours} ${_t("saat")}) · ${_t(meal.satiety.tip)}</div>
          <ul class="cues">${meal.items.map(x=>`<li><b>${esc(x.n)}</b> — ${x.g} g (${x.k} kcal · ${x.p} g P)</li>`).join("")}</ul>
          <button type="button" class="btn mt-2" id="niadd">${_t("Bu öğünü bugüne ekle")}</button>
        </div>`:`<p class="hint">${_t("En az bir malzeme seç.")}</p>`}`;
    }

    if(tab==="bank"){
      const qb=NutriIntel.qualityAndBank({foodLog:d.foodLog,day:d.day,dailyGoalKcal:d.goalK,dailyGoalPro:d.goalP});
      const tips=NutriIntel.crossModuleAdvice({gymSets:d.gymSets,sleepHours:d.sleepHours,fasting:d.fasting,goalPro:d.goalP,eatenPro:d.eatenP});
      return `<div class="card ni-card">
        <div class="ni-top"><b>${_t("Beslenme Kalitesi")}</b><span class="badge num">${qb.qualityScore}/100</span></div>
        <div class="mut sm">${qb.totK>0?`${_t("Tokluk")}: ${qb.satiety.score}/100 (~${qb.satiety.hours} ${_t("saat")}) · ${_t("Proteinli öğün")}: ${qb.mealsWithPro}`:_t("Bugün yemek eklediğinde kalite skoru hesaplanır.")}</div>
      </div>
      <div class="card ni-card">
        <div class="ni-top"><b>${_t("Haftalık Kalori Bankası")}</b><span class="num">${qb.weeklyBank.weekRem} kcal</span></div>
        <div class="mut sm">${_t("Kalan günler için dengeli günlük hedef")}: <b>${qb.weeklyBank.balancedDaily} kcal</b> (${qb.weeklyBank.daysLeft} ${_t("gün")})</div>
      </div>
      ${tips.map(t=>`<div class="card ni-card"><b>${_t(t.title)}</b><div class="mut sm">${_t(t.body)}</div></div>`).join("")}`;
    }

    if(tab==="tdee"){
      const td=NutriIntel.adaptiveTdee({foodLog:d.foodLog,weightLog:d.weightLog,day:d.day,sex:d.sex,goalMode:d.goalMode});
      const wr=NutriIntel.waterRetentionCheck({foodLog:d.foodLog,weightLog:d.weightLog,recentHeavyGym:d.gymSets>=8});
      return `<div class="card ni-card">
        <div class="ni-top"><b>${_t("Gerçek Harcama (Adaptif TDEE)")}</b><span class="badge num">${td.realTdee?td.realTdee+" kcal":_t("Veri toplanıyor")}</span></div>
        <div class="mut sm">${td.realTdee?`${_t("Ortalama alım")}: ${td.avgKcal} kcal · ${_t("Haftalık kilo hızı")}: ${td.weeklyKgDelta>0?"+":""}${td.weeklyKgDelta} kg`:`${_t("En az 7 gün yemek ve 3 tartı kaydı gerekir")} (${td.loggedDays}/7, ${td.weighIns}/3).`}</div>
      </div>
      ${td.weekendLeak?`<div class="card ni-card"><b>${_t("Hafta sonu farkı tespit edildi")}</b><div class="mut sm">${_t("Hafta içi")}: ${td.weekendLeak.wkAvg} kcal · ${_t("Hafta sonu")}: ${td.weekendLeak.weAvg} kcal (+${td.weekendLeak.diff} kcal)</div></div>`:""}
      ${wr.likely?`<div class="card ni-card"><b>${_t("Geçici su tutulumu olasılığı")} (+${wr.spikeKg} kg)</b><div class="mut sm">${_t(wr.reason)}</div></div>`:""}
      <p class="hint">${_t("Genel beslenme istatistiğidir; tıbbi tavsiye değildir.")}</p>`;
    }

    // Hand portions tab
    return `<p class="hint flush">${_t("Mutfak terazisi olmadan hızlı porsiyon ekle:")}</p>
      ${NutriIntel.HAND_PORTIONS.map((h,i)=>`<button type="button" class="prow" data-ni-h="${i}"><span class="grow"><b>${_t(h.label)} (~${h.g} g)</b><span class="mut sm">${_t(h.sub)} · ${esc(h.hint)}</span></span><span class="plus">+</span></button>`).join("")}`;
  }

  function openHub(initialTab){
    if(initialTab)tab=initialTab;
    openSheet(`<h3>${_t("Akıllı Beslenme")}</h3>
      <div class="chips my-2" id="nitabs">
        <button type="button" class="chip" data-nit="pantry" aria-pressed="${tab==="pantry"}">${_t("Evde Ne Var?")}</button>
        <button type="button" class="chip" data-nit="bank" aria-pressed="${tab==="bank"}">${_t("Kalite & Banka")}</button>
        <button type="button" class="chip" data-nit="tdee" aria-pressed="${tab==="tdee"}">${_t("Gerçek TDEE")}</button>
        <button type="button" class="chip" data-nit="hand" aria-pressed="${tab==="hand"}">${_t("El Porsiyonu")}</button>
      </div>
      <div id="nibody">${renderBody()}</div>
      <button type="button" class="btn ghost mt-3" data-g="closesheet" id="niclose">${_t("Kapat")}</button>`);
    wireHub();
  }

  function wireHub(){
    const tabs=$("#nitabs"),body=$("#nibody"),cl=$("#niclose");
    if(cl)cl.onclick=()=>closeSheet();
    if(tabs)tabs.onclick=ev=>{
      const b=ev.target.closest("[data-nit]");if(!b)return;
      tab=b.dataset.nit;
      tabs.querySelectorAll("[data-nit]").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.nit===tab)));
      if(body){body.innerHTML=renderBody();wireBody()}
    };
    wireBody();
  }

  function wireBody(){
    const body=$("#nibody");if(!body)return;
    body.querySelectorAll("[data-ni-p]").forEach(b=>{
      b.onclick=()=>{
        const n=b.dataset.niP;
        if(picked.has(n))picked.delete(n);else picked.add(n);
        body.innerHTML=renderBody();wireBody();
      };
    });
    const addBtn=$("#niadd");
    if(addBtn)addBtn.onclick=()=>{
      const d=ctxData();
      const meal=NutriIntel.synthesizeMeal({pantryNames:[...picked],remKcal:d.remK,remPro:d.remP,foods:typeof FOODS!=="undefined"?FOODS:[]});
      if(!meal)return;
      const items=meal.items.map(x=>({text:`${x.n} (${x.g} g)`,v:x.k,p:x.p,c:x.c,f:x.f}));
      addFoods(items,d.day,_t("Akıllı öğün eklendi"));
    };
    body.querySelectorAll("[data-ni-h]").forEach(b=>{
      b.onclick=()=>{
        const h=NutriIntel.HAND_PORTIONS[+b.dataset.niH];if(!h)return;
        const f=(typeof FOODS!=="undefined"?FOODS:[]).find(x=>x.n===h.hint);
        if(!f)return;
        const m=h.g/100;
        addFoods([{text:`${f.n} (${_t(h.label)}, ${h.g} g)`,v:Math.round(f.k*m),p:Math.round(f.p*m*10)/10,c:Math.round(f.c*m*10)/10,f:Math.round(f.f*m*10)/10}],dayKey(),f.n);
      };
    });
  }

  return {quickStripHtml,wireFoodSheet,openHub};
})();
if(typeof module!=="undefined")module.exports=NutriUI;
