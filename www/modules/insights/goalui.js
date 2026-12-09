"use strict";
/* Weekly calorie-target suggestion on the Trend screen: never applied automatically; "Şimdi değil" silences it for 7 days (goalSugAt). */
function goalSug(){
  const st=S.settings,w=weights(),ks=Object.keys(w).sort();
  if(!(st.kcal>0)||!ks.length)return null;
  const trendKg=Algo.trend(w)[ks[ks.length-1]]||0,intake=Log.byDay("food");
  const p={kg:trendKg,cm:st.heightCm,age:st.age,sex:st.sex,act:st.act},ready=st.heightCm>0&&st.age>0;
  const tdee=ready?Algo.adaptiveTdee({weights:w,intake,profile:p}).tdee:0,bmr=ready?Algo.bmrMifflin(p):0;
  return GoalLib.suggest({w,kcal:st.kcal,tdee,bmr,ri:riskInput(trendKg),intake,today:dayKey(),at:st.goalSugAt});
}
function goalCard(mask=false){
  const g=goalSug();if(!g)return "";
  const why=mask?T("Sayılar gizli. Hedef önerisini görmek için Trend'de \"Sayıları göster\"e dokun."):T`Kilon haftada ${fmtS(g.slope,2)} kg değişiyor, hedef hızın ${fmtS(g.rate,2)} kg. Günlük hedefi ${S.settings.kcal} kcal yerine ${g.kcal} kcal (${g.delta>0?"+":"−"}${Math.abs(g.delta)}) yapmayı öneriyorum. Sen onaylamadan değişmez.`;
  return `<div class="card gsug"><h3 class="m0">${T("Kalori hedefini ayarlayalım mı?")}</h3><p class="hint">${why}</p>
  <div class="two"><button class="btn" data-gs="ok">${T("Uygula")}</button><button class="btn ghost" data-gs="no">${T("Şimdi değil")}</button></div></div>`;
}
document.addEventListener("click",ev=>{
  const b=ev.target.closest("[data-gs]");if(!b)return;
  const g=goalSug();if(!g)return render();
  if(b.dataset.gs==="ok"){const why=kcalWhy(g.kcal);if(why)return toast(why);S.settings.kcal=g.kcal}
  S.settings.goalSugAt=dayKey();save();render();
  toast(b.dataset.gs==="ok"?T`Kalori hedefi ${g.kcal} kcal oldu`:T("Bir hafta sonra tekrar bakarım"));
});
