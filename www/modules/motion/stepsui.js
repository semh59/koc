"use strict";
/* Steps: phone sensor and Health Connect values per day, live counter, the steps report and manual step entries. */
const SC=()=>plugin("StepCounter");
/* stepsRead: until the first sensor read at startup finishes, yesterday's steps may not be written yet, so the "counting stopped" card must not show falsely. */
let stepToday=null,stepSnapAt=0,stepsRead=false,stepsErr="",stepsAt=0;
/* Optional source priority: with a watch that reports steps, the phone counter is intentionally ignored. A watch value of 0 is "not worn yet", not a measurement, so it falls back to the phone. */
const watchWins=()=>S.settings.stepSource==="watch"&&(hcNow()||0)>0;
/* Neutral, non-alarming status: a failed read is a missing measurement, not a failure of the user. */
const stepsStatus=()=>stepsErr&&!watchWins()?T("sensörden veri yok"):"";
const stepsFreshText=()=>{
  if(watchWins()&&hcAt)return T`Saat verisi ${pad(new Date(hcAt).getHours())}:${pad(new Date(hcAt).getMinutes())}`;
  if(stepsErr||!stepsAt)return T("Son veri yok");
  const d=new Date(stepsAt),m=S.settings.stepMoveAt,t=m>0?new Date(m):null;
  return T`Son veri ${pad(d.getHours())}:${pad(d.getMinutes())}`+(t?` · `+T`Son artış ${pad(t.getHours())}:${pad(t.getMinutes())}`:"");
};
/* When a day's steps drop to 0 the entry is deleted: a zero-step entry is invalid and would raise the "invalid entry dropped" warning on the next start. */
function stepZero(e){if(!(e.v>0))Log.remove(x=>x===e)}
/* One pass over the entries instead of a search per synced day (a year of history was thousands of scans). */
function stepIdx(){const m=new Map();for(const e of Log.where(x=>x.type==="steps"&&x.text!=="manual"))if(!m.has(e.day))m.set(e.day,e);return m}
function setSteps(day,v,idx){
  if(!(v>=0&&v<=200000)||day<S.settings.stepsFrom)return false; // steps the user deleted are not written back from the sensor history
  const e=idx?idx.get(day):Log.find(x=>x.type==="steps"&&x.day===day&&x.text!=="manual");
  if(e){const hc=e.hc||0,m=S.settings.stepSource==="watch"&&hc>0?hc:Math.max(v,hc);if(e.v===m&&(e.ph===v||!e.hc))return false;e.ph=v;e.v=m;stepZero(e)} // 0 is valid too: when the counter resets, an old inflated entry gets corrected
  else if(v>0)Log.put({day,time:"00:00",type:"steps",v,ph:v,text:""});
  else return false;
  return true;
}
/* Health Connect (watch) daily steps: by default the day's value is the larger of the phone's (ph) and the watch's (hc), never their sum. With watch priority the watch wins when it reports steps. When ph is missing (dropped as invalid by cleanEntries) v is the phone value. */
function setHc(day,v,idx){
  if(!(v>=0&&v<=200000)||day<S.settings.stepsFrom)return false;
  const e=idx?idx.get(day):Log.find(x=>x.type==="steps"&&x.day===day&&x.text!=="manual");
  if(e){
    const ph=e.ph!=null?e.ph:e.v,m=S.settings.stepSource==="watch"&&v>0?v:Math.max(ph,v);
    if(e.hc===v&&e.v===m)return false;
    e.ph=ph;e.hc=v;e.v=m;stepZero(e)
  }
  else if(v>0)Log.put({day,time:"00:00",type:"steps",v,ph:0,hc:v,text:""});
  else return false;
  return true;
}
/* Switching the source rewrites the stored day values from the kept ph/hc pair, so reports, history and widget agree with the choice. */
function stepsRecompute(){
  const watch=S.settings.stepSource==="watch";
  for(const e of Log.where(x=>x.type==="steps"&&x.text!=="manual")){
    const ph=e.ph!=null?e.ph:e.v,hc=e.hc||0,v=watch&&hc>0?hc:Math.max(ph,hc);
    if(!(v>0)){Log.remove(x=>x===e);continue}
    e.ph=ph;e.v=v;
  }
}
async function stepsSync(){
  hcSync();
  if(!S.settings.stepsOn||!SC())return;
  try{
    const r=await SC().read();stepsErr="";stepsAt=Date.now();let ch=!stepsRead;stepsRead=true;
    if(stepSnapAt!==(+r.snapAt||0)){stepSnapAt=+r.snapAt||0;ch=true}
    const idx=stepIdx(),prevPhone=stepsPhone(),hh=S.settings.stepHours;
    const putH=(day,a)=>{
      if(!dayOk(day)||!Array.isArray(a)||a.length!==24)return false;
      const v=a.map(n=>Math.max(0,Math.min(200000,Math.round(+n)||0)));
      if(JSON.stringify(hh[day])===JSON.stringify(v))return false;
      hh[day]=v;return true;
    };
    if(putH(calKey(),r.hours))ch=true;
    for(const day in (r.historyHours||{}))if(putH(day,r.historyHours[day]))ch=true;
    const hk=Object.keys(hh).sort().slice(-8);
    if(hk.length!==Object.keys(hh).length){S.settings.stepHours=Object.fromEntries(hk.map(k=>[k,hh[k]]));ch=true}
    for(const d in (r.history||{}))if(dayOk(d)&&setSteps(d,r.history[d],idx))ch=true;
    if(typeof r.steps==="number"){
      /* A fresh read is not proof the sensor is alive; only an increase in the phone counter is. */
      if(prevPhone==null||r.steps>prevPhone){const at=Date.now();if(S.settings.stepMoveAt!==at){S.settings.stepMoveAt=at;ch=true}}
      if(stepToday!==r.steps){stepToday=r.steps;ch=true}if(setSteps(calKey(),r.steps,stepIdx()))ch=true
    }
    if(ch){save();if((tab==="today"||tab==="steps")&&!$("#sheet").classList.contains("on")&&!viewBusy())render();else widgetPush()}
  }catch{stepsErr="sensor"}
}
/* Live steps while open: read at a short interval when visible; a new read does not start before the previous one (4 s if the sensor is unresponsive) is done. */
const STEP_POLL=3000;let stepBusy=false;
function stepsTick(){
  if(document.hidden||stepBusy||(tab!=="today"&&tab!=="steps"))return;
  stepBusy=true;return stepsSync().finally(()=>{stepBusy=false});
}
const daySteps=man=>Log.where(e=>e.type==="steps"&&e.day===dayKey()&&(e.text==="manual")===man).reduce((s,e)=>s+e.v,0);
const manualSteps=()=>daySteps(true);
/* Today's phone-sensor value only: watch and manual steps must not keep a stalled sensor looking alive. */
const stepsPhone=()=>{const e=Log.find(x=>x.type==="steps"&&x.day===calKey()&&x.text!=="manual");return e?(e.ph!=null?e.ph:e.v):null};
/* A stalled phone is irrelevant when the user chose the watch as the source. */
const stepsStallPhone=()=>watchWins()?0:stepsPhone();
/* The sensor counts per calendar day: between midnight and the app day start the finished day's total is added to the new count. */
const stepsShown=()=>{const hn=hcNow(),t=watchWins()?hn:Math.max(stepToday==null?-1:stepToday,hn==null?-1:hn),late=dayKey()!==calKey()?daySteps(false):0;return t<0&&!late?null:Math.max(t,0)+late+manualSteps()};
function sheetSteps(){openSheet(`<h3>${T("Adım ekle (elle)")}</h3><p class="flush hint">${T("Telefonu taşımadığın adımlar için. Sensör değerine eklenir.")}</p><input class="in num" id="fv" inputmode="numeric" placeholder="${T("Adım sayısı")}" autofocus>${dayOptions()}<button class="btn" data-go="steps">${T("Ekle")}</button>`)}
function goSteps(){
  const n=num($("#fv").value,true);
  if(!(n>=1&&n<=100000))return toast(T("Adımı 1 ile 100.000 arasında yaz"));
  const e=add("steps",n,"manual",fday());closeSheet();render();toast(T`${fint(n)} adım eklendi`,e.id);
}
function stepCard(cls="mini"){
  const g=S.settings.stepGoal,sh=stepsShown(),n=sh==null?null:Math.round(sh),ok=n!=null&&n>=g;
  if(S.settings.hideNums)return `<button class="rbtn" data-tab="steps" aria-label="${T("Adım raporunu aç")}">${ring(0,"var(--prim)","•••",T("Adım"),T("sayılar gizli"),"",cls)}</button>`;
  const rem=n==null?null:g-n,lri=s=>`\u2066${s}\u2069`;
  const centerHtml=n==null?"–":ok?"✓":`<bdi dir="ltr">${fint(rem)}</bdi> `;
  const subHtml=`<bdi dir="ltr">${n==null?"–":fint(n)} / ${fint(g)}</bdi>`;
  const ariaStatus=n==null?"":`: ${ok?T("hedef tamam"):T`${lri(fint(rem))} adım kaldı`}, ${lri(`${fint(n)} / ${fint(g)}`)}`;
  return `<button class="rbtn" data-tab="steps" aria-label="${T("Adım")}${ariaStatus}, ${T("raporu aç")}">${ring((n??0)/g,"var(--prim)",centerHtml,T("Adım"),subHtml,ok?T("Hedef tamam"):n==null?T("veri yok"):T("adım kaldı"),cls+(ok?" done":""))}</button>`;
}
let stepRange=14;
/* Step length: a measurement the user made beats the height-based estimate. Distance and energy stay labelled as estimates. */
const stepLen=()=>S.settings.stepLengthCm>0?S.settings.stepLengthCm:S.settings.heightCm*0.415;
function stepsDiag(){
  const st=S.settings,p=stepsPhone(),h=hcNow(),l=stepLen();
  const src=watchWins()?T("Saat (seçimin)"):p!=null&&h!=null?(h>p?T("Saat (büyük olan)"):T("Telefon (büyük olan)")):p!=null?T("Telefon"):h!=null?T("Saat"):T("Veri yok");
  const status=stepsFreshText()+(stepsStatus()?` · ${stepsStatus()}`:"");
  return `<details class="acc"><summary>${T("Sayım nereden geliyor?")}</summary><div class="card">
    <div class="row"><span>${T("Kaynak")}</span><b>${src}</b></div>
    <div class="row"><span>${T("Telefon")}</span><b class="num">${p==null?"–":fint(p)}</b></div>
    <div class="row"><span>${T("Saat")}</span><b class="num">${h==null?"–":fint(h)}</b></div>
    <div class="row"><span>${T("Son durum")}</span><b>${status}</b></div>
    <div class="row"><span>${T("Adım uzunluğu")}</span><b class="num">${l>0?Math.round(l)+" cm":"–"}</b></div>
    <p class="hint">${st.stepLengthCm>0?T("Ölçtüğün uzunluk kullanılıyor."):T("Boyuna göre tahmin edildi; Ayarlar > Profil'den 20 adımla ölçebilirsin.")} ${T("Cihazlar arası sayım farkı olabilir; bu bir tıbbi ölçüm değildir.")}</p></div></details>`;
}
let hourDay="";
function hourlyView(){
  const hs=S.settings.stepHours||{};
  const days=Object.keys(hs).filter(k=>dayOk(k)&&Array.isArray(hs[k])&&hs[k].length===24&&hs[k].every(n=>Number.isFinite(n))&&hs[k].some(n=>n>0)).sort().slice(-8);
  if(!days.length)return "";
  if(!days.includes(hourDay))hourDay=days.includes(calKey())?calKey():days[days.length-1];
  const a=hs[hourDay];
  const W=320,H=90,pl=8,gap=2,bw=(W-2*pl-gap*23)/24,max=Math.max(...a,1),Y=v=>H-16-(H-26)*(v/max);
  const bars=a.map((v,i)=>{const x=pl+i*(bw+gap),y=Y(v);return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(0,H-16-y).toFixed(1)}" rx="1" fill="var(--prim)" opacity="${v?1:.2}"/>`}).join("");
  const ticks=[0,6,12,18,23].map(i=>`<text x="${(pl+i*(bw+gap)+bw/2).toFixed(1)}" y="${H-3}" text-anchor="middle">${pad(i)}</text>`).join("");
  const tx=a.map((v,i)=>`${pad(i)}:00 · ${v?T`${fint(v)} adım`:"0"}`);
  const tip=esc(JSON.stringify(a.map((v,i)=>[+(pl+i*(bw+gap)+bw/2).toFixed(1),+Y(v).toFixed(1),tx[i]])));
  const dayLabel=k=>k===calKey()?T("Bugün"):k===keyOff(-1)?T("Dün"):fd(k);
  const picker=`<div class="seg tight" role="group" aria-label="${T("Saatlik adım günü")}">${days.slice().reverse().map(k=>`<button data-hday="${k}" aria-pressed="${k===hourDay}">${dayLabel(k)}</button>`).join("")}</div>`;
  return `<details class="acc" ${keepOpen("hourly")}><summary>${T("Saatlik adımlar")}</summary><div class="card"><div class="lbl">${T("Saatlere göre")}</div>${picker}<div class="mut sm">${T`${dayLabel(hourDay)} · ${a.filter(n=>n>0).length} saatte kayıt var`}</div>
    <svg class="w100 bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="${T`${dayLabel(hourDay)} saatlik adımları; ${a.filter(n=>n>0).length} saatte kayıt var. Tüm değerler tabloda.`}" data-tip="${tip}">${bars}${ticks}</svg>${ptsTable(tx)}
    <p class="hint">${T("Adımlar okunduğu saate yazılır. Telefon uzun süre okunmadıysa o aralığın adımları sonraki okumanın saatine geçer; boş saat yürümediğini kanıtlamaz. Saatten gelen adımlar ayrı kaynaktır. Son 8 gün saklanır.")}</p></div></details>`;
}
function viewSteps(){
  const st=S.settings,L=120,stepsOf=dayTotal("steps");
  const all=[];for(let i=L-1;i>=0;i--){const k=calOff(-i);all.push({k,v:stepsOf(k),d:addDays(-i,new Date())})}
  const N=stepRange||new Date().getDate(),days=all.slice(-N),vals=days.map(d=>d.v);
  const today=stepsShown()==null?all[L-1].v:stepsShown(),max=Math.max(st.stepGoal,...vals,1);
  const g=st.stepGoal,sr=Algo.stepStats(vals,g),s7=Algo.stepStats(all.slice(-7).map(d=>d.v),g),s30=Algo.stepStats(all.slice(-30).map(d=>d.v),g),sl=Algo.stepStats(all.map(d=>d.v),g);
  const best=sr.best>=0?days[sr.best]:null;
  const W=320,H=130,pl=12,gap=N>14?2:6,bw=Math.min(16,(W-2*pl-gap*(N-1))/N),step=N>1?(W-2*pl-bw)/(N-1):0,Y=v=>H-18-(H-30)*(v/max);
  const bars=days.map((d,i)=>{const x=N>1?pl+i*step:(W-bw)/2,y=Y(d.v),hit=d.v>=g,cx=(x+bw/2).toFixed(1);
    const lbl=N<=7?T.weekdayShort(d.d.getDay()):(i%7===0||i===N-1)&&(i===N-1||N-1-i>=4)?fd(d.k):"";
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(0,H-18-y).toFixed(1)}" rx="${bw>8?4:1.5}" fill="var(--prim)" opacity="${hit?1:.45}"/>${lbl?`<text x="${cx}" y="${H-5}" text-anchor="${N<=7?"middle":i===0?"start":i===N-1?"end":"middle"}">${lbl}</text>`:""}${hit&&N<=14?`<text x="${cx}" y="${(y-3).toFixed(1)}" text-anchor="middle" style="fill:var(--ink)">✓</text>`:""}`}).join("");
  const seg=`<div class="seg tight" role="group" aria-label="${T("Grafik aralığı")}">${[[7,T("7 gün")],[14,T("14 gün")],[30,T("30 gün")],[0,T("Bu ay")]].map(([n,l])=>`<button data-sr="${n}" aria-pressed="${stepRange===n}">${l}</button>`).join("")}</div>`;
  const tx=days.map(d=>`${fd(d.k)} · ${d.v?T`${fint(d.v)} adım`:T("kayıt yok")}`),tip=esc(JSON.stringify(days.map((d,i)=>[+((N>1?pl+i*step:(W-bw)/2)+bw/2).toFixed(1),+Y(d.v).toFixed(1),tx[i]])));
  const chartBody=sr.n?`<svg class="w100 bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="${T`Son ${N} günün adımları, günlük ortalama ${fint(sr.avg)}, hedef ${fint(g)}. Tüm değerler grafiğin altındaki tabloda`}" data-tip="${tip}">${bars}<line x1="0" x2="${W}" y1="${Y(g).toFixed(1)}" y2="${Y(g).toFixed(1)}" stroke="var(--kcal)" stroke-width="1.4" stroke-dasharray="4 3"/></svg><div class="mut sm">${T`Kesik çizgi hedef. ${N<=14?T("✓ ve koyu"):T("Koyu")} çubuk: hedefe ulaşılan gün.`}</div>${ptsTable(tx)}`:`<p class="hint">${T("Bu aralıkta adım kaydı yok.")}</p>`;
  const wAll=weights(),wd=Object.keys(wAll).sort(),kg=wd.length?Algo.trend(wAll)[wd[wd.length-1]]:null;
  const l=stepLen(),km=l>0?today*l/1e5:null;
  const extra=km!=null?`<div class="stat"><div class="k">${T("Yaklaşık mesafe")}</div><div class="v num">${fmt(km,1)} km</div></div>${kg!=null&&!st.hideNums?`<div class="stat"><div class="k">${T("Yaklaşık enerji")}</div><div class="v num">${Math.round(0.5*kg*km)} kcal</div></div>`:""}`:"";
  const rows=all.slice(-7).reverse().map(d=>`<div class="row"><span>${d.k===calKey()?T("Bugün"):T.weekdayShort(d.d.getDay())+" "+fd(d.k)}</span><b class="num">${d.v?fint(d.v):"–"}</b></div>`).join("");
  const man=Log.where(e=>e.type==="steps"&&e.text==="manual").sort((a,b)=>b.day.localeCompare(a.day)||b.id-a.id).map(e=>`<div class="prow"><button class="grow pbtn" data-edit="${e.id}" aria-label="${T`${fd(e.day)}, ${fint(e.v)} adım, düzenle`}"><span class="grow">${fd(e.day)}</span><b class="num">+${fint(e.v)}</b></button><button class="del" data-del="${e.id}" aria-label="${T("Kaydı sil")}">✕</button></div>`).join("");
  const manualCard=`<div class="card"><div class="lbl">${T("Elle eklenenler")}</div>${man||`<p class="hint">${T("Elle eklediğin adım yok.")}</p>`}<button class="lnk" data-act="stepsadd">${T("Adım ekle (elle)")}</button></div>`;
  /* With no steps at all: one sentence and starting a walk instead of a wall of counters and statistics. */
  if(!sl.n&&!today&&!S.walk)return `${emptyCard("steps",T("Henüz adım kaydı yok"),T("Telefonu yanında taşıdıkça adımların burada görünür."),`<button class="btn" data-w="start">${T("Yürüyüş başlat")}</button>`)}
  ${hcCard()}${motionCard()}
  ${manualCard}`;
  return `<div class="tc card">${ring(today/st.stepGoal,"var(--water)",fint(today),T("Bugün"),T`/ ${fint(st.stepGoal)} adım`,T("adım"))}</div>
  ${walkCard()}
  <div class="card"><div class="lbl">${T("Adım grafiği")}</div>${seg}${chartBody}</div>
  <div class="stats"><div class="stat"><div class="k">${T("7 gün ortalaması")}</div><div class="v num">${s7.n?fint(s7.avg):"–"}</div></div><div class="stat"><div class="k">${T("30 gün ortalaması")}</div><div class="v num">${s30.n?fint(s30.avg):"–"}</div></div>${st.hideNums?"":`<div class="stat"><div class="k">${T("En iyi gün")}</div><div class="v num">${best?fint(best.v):"–"}</div>${best?`<div class="mut sm">${fd(best.k)}</div>`:""}</div>`}${st.hideNums||st.hideStreak?"":`<div class="stat"><div class="k">${T("Hedef serisi")}</div><div class="v num">${T`${sl.streak} gün`}</div></div>`}<div class="stat"><div class="k">${T("Hedefe ulaşılan gün")}</div><div class="v num">${sr.hit} / ${N}</div></div>${extra}</div>
  ${motionCard()}
  <div class="card"><div class="lbl">${T("Günler")}</div>${rows}</div>
  ${hcCard()}
  ${manualCard}
  ${km==null?`<p class="hint">${T("Mesafe için Ayarlar > Profil'den boyunu ya da adım uzunluğunu gir.")}</p>`:""}
  ${stepsDiag()}
  ${hourlyView()}
  <details class="acc"><summary>${T("Hedef hakkında")}</summary><p class="m0 hint">${T("10.000 adım yaygın bir gelenektir. Gözlemsel çalışmalar 7.000 adım civarından itibaren sağlık faydası gösteriyor; bu bir tedavi önerisi değildir. Hedefini Ayarlar > Profil'den değiştirebilirsin.")}</p></details>
  <p class="hint">${T("Kaynak: telefonun adım sensörü")}${S.settings.hcOn?T(" ve izin verilmişse saatin"):""}${S.settings.stepSource==="watch"?T(". Seçimin saat önceliği: saatin veri verdiği gün telefon sayılmaz, vermediği gün telefona dönülür"):""}${T(". Yalnızca telefonu taşıdığın adımlar sayılır; yavaş yürüyüşte ve telefon taşınmadığında eksik olabilir. Mesafe ")}${st.stepLengthCm>0?T("ölçtüğün"):T("boydan tahmin edilen")}${T(" adım uzunluğuyla hesaplanır; enerji de tahmindir. ")}${stepsFreshText()}${stepsErr?` · ${stepsStatus()}`:""}. ${S.settings.moveKcalOn?T("Adımlar kalori hedefine eklenmez; Profil'deki ayar açık olduğundan yalnız kayıtlı antrenman ve hareketler eklenir."):T("Günlük kalori hedefine eklenmez: harcama tahmini zaten gerçek kilo değişimine dayanır.")} ${T("Ortalamalar yalnız adım kaydı olan günlerden hesaplanır.")}</p>`;
}
async function stepsOpen(){
  const p=SC();if(!p)return;
  try{
    const a=await p.isAvailable();
    if(!a.available)return toast(T("Bu telefonda adım sensörü yok"));
    const g=await p.requestAccess();
    if(!g.granted){S.settings.stepsAsked=true;save();render();return toast(T("Fiziksel aktivite izni verilmedi. Telefon ayarlarından açabilirsin"))}
    S.settings.stepsOn=true;S.settings.stepsAsked=true;save();await p.start();await stepsSync();render();toast(T("Adım sayar açık"));
  }catch{toast(T("Adım sayar açılamadı"))}
}
