"use strict";
/* Fast timer, sleep and mood records. */
const MOODS=["😞","😕","😐","🙂","😄"],MOODN=["Çok kötü","Kötü","Orta","İyi","Çok iyi"];
const HB_SHOWN=7,FAST_REMINDER=11,LONG_PLAN=18;
const hbDur=m=>T`${Math.floor(m/60)} sa ${m%60} dk`;
const hbDec=n=>String(n).replace(".",T.locale()==="en-US"?".":",");
const hbRow=(txt,act,sub="",edit="")=>{const t=`<span class="grow">${txt}${sub?`<small class="db mut ell">${sub}</small>`:""}</span>`;return `<div class="${edit?"prow":"row"}">${edit?`<button class="grow pbtn" data-hb="${edit}">${t}</button>`:t}<button class="del" data-hb="${act}" aria-label="${T("Kaydı sil")}">${Icons.svg("x")}</button></div>`};
/* History: the newest HB_SHOWN records are open, the rest fold away. */
const hbHist=rows=>rows.length?`<h4 class="grp">${T("Geçmiş")}</h4>${rows.slice(0,HB_SHOWN).join("")}${rows.length>HB_SHOWN?`<details class="acc"><summary>${T`Daha fazla göster (${rows.length-HB_SHOWN})`}</summary>${rows.slice(HB_SHOWN).join("")}</details>`:""}`:"";
let hbMood=0;
/* Sleep, mood and fast changes (deletes and re-entry for the same day included) are undone with one "Geri al". */
function hbSet(key,val,msg){
  const prev=S[key],apply=v=>{const was=S[key];S[key]=v;if(!commit(()=>{S[key]=was}))return false;render();if(key==="fast")scheduleReminders().then(setNotif);return true};
  if(apply(val))toast(msg,()=>apply(prev));
}
/* Sleep and mood: two equal one-line tiles with today's value inside; with large text they stack in one column. */
function habitRow(){
  const t=dayKey(),sl=S.sleep.find(x=>x.day===t),mo=S.mood.find(x=>x.day===t);
  const tile=(a,ic,name,val)=>`<button class="hbt" data-hb="${a}">${Icons.svg(ic)}<span class="grow"><b>${name}</b> <span class="mut num">${val}</span></span></button>`;
  return `<div class="bgrid mb-3">${tile("sleep","moon",T("Uyku"),sl?hbDur(sl.min):T("Ekle"))}${tile("mood","smile",T("Ruh hali"),mo?T(MOODN[mo.v-1]):T("Ekle"))}</div>`;
}
/* Today row: shows the running fast or the start button when fasting is on; plan and history are in Settings. Brake: a hard risk flag blocks starting (a running fast can still be ended),
   a soft one only after "Hekimime danıştım". */
function fastTodo(){
  const f=S.fast,st=S.settings;if(!st.fastOn)return [];
  const s=HabitLib.fastState(f,Date.now()),r=risk(),hard=r.hard.length;
  const warn=r.block?`<small class="mut sm">${esc((hard?r.hard:r.soft).join(". "))}. ${hard?T("Oruç önerilmez, hekimine danış."):T("Oruç öncesi hekimine danış.")}</small>`:"";
  return [s?`<div class="row"><span>${Icons.svg("fast")} ${T("Oruç")} ${f.plan}:${24-f.plan} · <b class="num">${hbDur(s.elapsed)}</b> ${T("geçti")}<small class="mut sm num">${s.done?T("Hedef doldu"):T`${hbDur(s.left)} kaldı`} · ${T(s.phase.label)}</small>${warn}</span><button class="chip" data-hb="fastend">${T("Orucu bitir")}</button></div>`
    :`<div class="row"><span>${Icons.svg("fast")} ${T("Oruç")} ${f.plan}:${24-f.plan}${warn||`<small class="mut sm">${T("Plan Ayarlar > Modüller'de değişir")}</small>`}</span>${hard?"":r.block?`<button class="chip" data-act="riskok">${T("Hekimime danıştım")}</button>`:`<button class="chip" data-hb="fastgo">${T("Orucu başlat")}</button>`}</div>`];
}
function fastInfo(){
  openSheet(`<h3>${T("Oruç zamanlayıcısı")}</h3><div class="banner"><b>${T("Aralıklı oruç herkes için uygun değildir.")}</b><p>${T("Şu durumlarda yapma ya da önce hekimine danış: Hamilelik ya da emzirme, 18 yaş altı, yeme bozukluğu geçmişi, diyabet, insülin ya da şeker düşüren ilaç kullanımı, düşük kilo. Baş dönmesi, halsizlik ya da çarpıntı olursa orucu bitir ve hekimine danış.")}</p></div>
  <p class="hint">${T(MED_NOTE)}</p>${swRow('id="fic"',false,T("Okudum; bu durumlar bende yok ya da hekimime danıştım"))}
  <div class="lbl" id="edq">${T("Yeme bozukluğu geçmişin ya da yemeyi kısıtlama eğilimin var mı?")}</div>
  <button class="btn" data-hb="fastinfo">${T("Hayır, oruç zamanlayıcısını aç")}</button>
  <p class="hint mt-2">${T("\"Evet ya da emin değilim\" yeme düzeniyle ilgili işareti açar; oruç ve kalori açığı önerileri kapanır.")}</p><button class="btn ghost" data-hb="fastedyes">${T("Evet ya da emin değilim")}</button>`);
}
function fastGo(){
  const st=S.settings;
  if(risk().block)return render();
  if(!st.fastInfoOk||!st.fastEdOk)return fastInfo();
  if(S.fast.plan>=LONG_PLAN&&!st.fastLongOk){
    confirmSheet({title:"Uzun oruç başlatılsın mı?",body:`${S.fast.plan} saatlik oruç uzun bir plandır. Hekiminle konuştuysan devam et. Başlatılsın mı?`,ok:"Başlat"}).then(ok=>{if(ok){st.fastLongOk=true;fastGo()}});
    return;
  }
  fastSet(Date.now(),"Oruç başladı");
}
function fastSettingsHtml(){
  const f=S.fast,on=S.settings.fastOn,last=f.log.slice(-HB_SHOWN).reverse().map(x=>hbRow(`${fd(dayAt(x.t1))} ${hbDur(Math.round((x.t1-x.t0)/6e4))}`,"fdel:"+x.t0)).join("");
  return modRow('data-hb="fasttoggle"',on,T("Oruç zamanlayıcısı"),T("Aralıklı oruç süreni tutar."),"hlpfs",T("Planı burada seçersin; orucu Bugün ekranından başlatıp bitirirsin. İlk açılışta kimlerin oruç tutmaması gerektiği gösterilir. Uzun planlar sağlık işaretinde kapanır."),
    `<div class="lbl">${T("Plan (oruç:yeme saati)")}</div><div class="chiprow">${HabitLib.PLANS.map(p=>`<button class="chip" data-hb="plan:${p}" aria-pressed="${f.plan===p}"${p>=LONG_PLAN&&risk().hard.length?" disabled":""}>${p}:${24-p}</button>`).join("")}</div>`)
  +(last?`<div class="mt-2 mut sm">${T("Son oruçlar")}</div>${last}`:"");
}
function fastToggle(){
  const st=S.settings;
  if(S.fast.t0)return toast("Önce orucu bitir");
  if(!st.fastOn&&!(st.fastInfoOk&&st.fastEdOk))return fastInfo();
  st.fastOn=!st.fastOn;
  if(!st.fastOn){const rem=(st.reminders||[]).find(r=>r.id===FAST_REMINDER);if(rem)rem.on=false}
  save();render();scheduleReminders().then(setNotif);
}
function fastSet(t0,msg){
  S.fast.t0=t0;save();render();scheduleReminders().then(setNotif);toast(msg);
}
function fastEnd(){
  const r=HabitLib.endFast(S.fast,Date.now());
  hbSet("fast",r.fast,r.min<1?"Oruç 1 dakikadan kısa, geçmişe yazılmadı":r.capped?"Oruç bitti: 72 saatten uzun sürdüğü için 72 saat olarak kaydedildi":`Oruç bitti: ${hbDur(r.min)}`);
}
setInterval(()=>{if(S.fast.t0&&tab==="today"&&!document.hidden&&!$("#sheet").classList.contains("on"))render()},6e4);
let hbFrom="";
function sheetSleep(day){
  const x=S.sleep.find(s=>s.day===day);hbFrom=day||"";
  openSheet(`<h3>${T("Uyku")}</h3>${dayOptions(false,day).replace(">"+T("Gün")+"<",">"+T("Kalkış günü")+"<")}
  <label class="lbl" for="hbb">${T("Yattığın saat")}</label><input class="in" type="time" id="hbb">
  <label class="lbl" for="hbw">${T("Kalktığın saat")}</label><input class="in" type="time" id="hbw">
  <label class="lbl" for="hbh">${T("Ya da toplam süre (saat)")}</label><input class="in num" id="hbh" inputmode="decimal" placeholder="${T("örn. 7,5")}" value="${x?hbDec(Math.round(x.min/6)/10):""}" autocomplete="off">
  <label class="lbl" for="hbq">${T("Uyku kalitesi (isteğe bağlı)")}</label><select class="in" id="hbq"><option value="">${T("Seçilmedi")}</option>${MOODN.map((l,i)=>`<option value="${i+1}"${x&&x.q===i+1?" selected":""}>${i+1} · ${T(l)}</option>`).join("")}</select>
  <div class="ferr" id="hberr" role="alert"></div><button class="btn" data-hb="sleepgo">${T("Kaydet")}</button>${hbHist(S.sleep.slice().reverse().map(x=>hbRow(`<b class="num">${hbDur(x.min)}</b>`,"sdel:"+x.day,`${fd(x.day)}${x.q?` · ${T`Kalite: ${T(MOODN[x.q-1]).toLowerCase()}`}`:""}`,"sedit:"+x.day)))}`);
}
/* More tab entry: weekly summary of the newest 7 sleep and mood records with the Health Connect source marked, and shortcuts to add either. */
function sheetSleepMood(){
  const sl=S.sleep.slice(-7),mo=S.mood.slice(-7),avg=a=>a.reduce((t,x)=>t+x,0)/a.length;
  const sq=sl.filter(x=>x.q);
  const sum=sl.length?`<div class="row"><span class="grow">${T`Son ${sl.length} gecenin ortalaması`}<small class="db mut">${sq.length?T`Ortalama kalite: ${T(MOODN[Math.round(avg(sq.map(x=>x.q)))-1]).toLowerCase()}`:T("Kalite girilmedi")}</small></span><b class="num">${hbDur(Math.round(avg(sl.map(x=>x.min))))}</b></div>`:`<p class="mut">${T("Henüz uyku kaydı yok. Saatten alabilir ya da elle ekleyebilirsin.")}</p>`;
  const nights=sl.slice().reverse().map(x=>`<div class="prow"><button class="grow pbtn" data-hb="sedit:${x.day}"><span class="grow">${fd(x.day)}${x.src==="hc"?`<small class="db mut">${T("Saatten (Health Connect)")}</small>`:x.q?`<small class="db mut">${T`Kalite: ${T(MOODN[x.q-1]).toLowerCase()}`}</small>`:""}</span><b class="num">${hbDur(x.min)}</b></button></div>`).join("");
  const moods=mo.length?`<h4 class="grp">${T("Ruh hali")}</h4>${mo.slice().reverse().map(x=>`<div class="prow"><button class="grow pbtn" data-hb="medit:${x.day}"><span class="grow"><span aria-hidden="true">${MOODS[x.v-1]}</span> ${T(MOODN[x.v-1])}<small class="db mut ell">${fd(x.day)}${x.t?" · "+esc(x.t):""}</small></span></button></div>`).join("")}`:"";
  const t=dayKey(),hs=Array.isArray(S.habits)?S.habits:[];
  const hlist=hs.map(h=>{
    const done=h.done.includes(t),st=HabitLib.habitStreak(h,t);
    return `<div class="prow"><button class="grow pbtn" data-hb="htog:${esc(h.id)}" aria-pressed="${done}"><span class="grow"><b>${done?"✓ ":""}${esc(h.n)}</b>${st?`<small class="db mut num">${T`${st} gün seri`}</small>`:""}</span></button><button class="del" data-hb="hdel:${esc(h.id)}" aria-label="${T("Kaydı sil")}">${Icons.svg("x")}</button></div>`;
  }).join("");
  const hbox=`<h4 class="grp">${T("Alışkanlıklar")}</h4>${hlist||`<p class="mut sm">${T("Kendi günlük alışkanlığını ekle ve tek dokunuşla takip et.")}</p>`}<div class="row mt-2"><input class="in grow" id="hbadd" maxlength="50" placeholder="${T("örn. 10 dk esneme")}" autocomplete="off"><button class="chip" data-hb="hadd">${T("Ekle")}</button></div>`;
  openSheet(`<h3>${T("Uyku ve ruh hali")}</h3>${sum}${nights?`<h4 class="grp">${T("Geceler")}</h4>${nights}`:""}${moods}<div class="bgrid mb-3 mt-2"><button class="btn" data-hb="sleep">${T("Uyku ekle")}</button><button class="btn" data-hb="mood">${T("Ruh hali ekle")}</button></div>${hbox}`);
}
function sleepSave(){
  const b=$("#hbb").value,w=$("#hbw").value,h=num($("#hbh").value);
  const was=S.sleep.find(x=>x.day===hbFrom),hh=$("#hbh");
  const min=b&&w?HabitLib.sleepMin(b,w):was&&hh.value===hh.defaultValue?was.min:isNaN(h)?null:Math.round(h*60);
  if(!(min>=HabitLib.SLEEP_LIM[0]&&min<=HabitLib.SLEEP_LIM[1]))return ferr("hberr",T`Süreyi kontrol et: ${HabitLib.SLEEP_LIM[0]/60} ile ${HabitLib.SLEEP_LIM[1]/60} saat arası olmalı`);
  const day=fday(),old=S.sleep.some(x=>x.day===day),q=+$("#hbq").value;
  closeSheet();hbSet("sleep",HabitLib.cleanSleep(S.sleep.filter(x=>x.day!==day&&x.day!==hbFrom).concat({day,min,q})),old?T`Uyku güncellendi: ${hbDur(min)}`:T`Uyku kaydedildi: ${hbDur(min)}`);
}
/* A face is picked, the note is optional, saving is with "Kaydet". If the chosen day already has a record, the face and note come filled in (a note can be added later). */
function moodFill(){
  const mo=S.mood.find(x=>x.day===fday()),n=$("#hbn");hbMood=mo?mo.v:0;
  document.querySelectorAll('[data-hb^="mood:"]').forEach(b=>b.setAttribute("aria-pressed",+b.dataset.hb.slice(5)===hbMood));
  if(n)n.value=mo&&mo.t||"";
}
function sheetMood(day){
  hbFrom=day||"";
  openSheet(`<h3>${T("Ruh halin")}</h3>${dayOptions(false,day)}<div class="lbl" id="hbml">${T("Nasıl hissediyorsun?")}</div><div class="moods" role="group" aria-labelledby="hbml">${MOODS.map((e,i)=>`<button class="chip" data-hb="mood:${i+1}" aria-pressed="false"><span class="t-h2" aria-hidden="true">${e}</span><small>${T(MOODN[i])}</small></button>`).join("")}</div>
  <label class="lbl" for="hbn">${T("Kısa not (isteğe bağlı)")}</label><input class="in" id="hbn" maxlength="${HabitLib.NOTE_MAX}" placeholder="${T("örn. Yoğun bir gündü")}" autocomplete="off">
  <div class="ferr" id="hberr" role="alert"></div><button class="btn" data-hb="moodgo">${T("Kaydet")}</button>${hbHist(S.mood.slice().reverse().map(x=>hbRow(`<span aria-hidden="true">${MOODS[x.v-1]}</span> ${T(MOODN[x.v-1])}`,"mdel:"+x.day,fd(x.day)+(x.t?" · "+esc(x.t):""),"medit:"+x.day)))}`);
  moodFill();
}
function moodSave(v){
  if(!v)return ferr("hberr",T("Önce nasıl hissettiğini seç"));
  const day=fday(),old=S.mood.some(x=>x.day===day),t=$("#hbn").value;
  closeSheet();hbSet("mood",HabitLib.cleanMood(S.mood.filter(x=>x.day!==day&&x.day!==hbFrom).concat({day,v,t})),T(old?"Ruh hali güncellendi":"Ruh hali kaydedildi"));
}
document.addEventListener("click",ev=>{
  const el=ev.target.closest("[data-hb]");if(!el)return;
  const a=el.dataset.hb;
  if(a==="more")sheetSleepMood();
  else if(a==="sleep")sheetSleep();
  else if(a.startsWith("sedit:"))sheetSleep(a.slice(6));
  else if(a.startsWith("medit:"))sheetMood(a.slice(6));
  else if(a==="fasttoggle")fastToggle();
  else if(a.startsWith("plan:")){S.fast.plan=+a.slice(5);save();render()}
  else if(a==="fastgo")fastGo();
  else if(a==="fastinfo"){if(!$("#fic").checked)return toast("Önce kutuyu işaretle");Object.assign(S.settings,{fastInfoOk:true,fastEdOk:true,fastOn:true});save();closeSheet();render();scheduleReminders().then(setNotif)}
  else if(a==="fastedyes"){setRisk("ed");S.settings.fastEdOk=false;save();closeSheet();render();scheduleReminders().then(setNotif);toast("Oruç ve kalori açığı önerilerini kapattım. Hekimine ya da diyetisyenine danış")}
  else if(a==="fastend")fastEnd();
  else if(a==="sleepgo")sleepSave();
  else if(a==="mood")sheetMood();
  else if(a.startsWith("mood:")){hbMood=+a.slice(5);document.querySelectorAll('[data-hb^="mood:"]').forEach(b=>b.setAttribute("aria-pressed",b===el))}
  else if(a==="moodgo")moodSave(hbMood);
  else if(a.startsWith("sdel:")){closeSheet();hbSet("sleep",S.sleep.filter(x=>x.day!==a.slice(5)),T("Uyku kaydı silindi"))}
  else if(a.startsWith("mdel:")){closeSheet();hbSet("mood",S.mood.filter(x=>x.day!==a.slice(5)),T("Ruh hali kaydı silindi"))}
  else if(a.startsWith("fdel:"))hbSet("fast",{...S.fast,log:S.fast.log.filter(x=>x.t0!==+a.slice(5))},"Oruç kaydı silindi");
  else if(a==="hadd"){
    const inp=$("#hbadd"),name=inp?inp.value.trim():"";if(!name)return toast(T("Alışkanlık adını yaz"));
    const cur=Array.isArray(S.habits)?S.habits:[];
    if(cur.length>=HabitLib.MAX_HABITS)return toast(T`En çok ${HabitLib.MAX_HABITS} alışkanlık eklenebilir`);
    S.habits=HabitLib.cleanHabits(cur.concat({id:"h"+Date.now().toString(36),n:name,freq:7,done:[]}));
    save();render();sheetSleepMood();
  }
  else if(a.startsWith("htog:")){
    S.habits=HabitLib.toggleHabit(S.habits||[],a.slice(5),dayKey());
    save();render();sheetSleepMood();
  }
  else if(a.startsWith("hdel:")){
    S.habits=(S.habits||[]).filter(h=>h.id!==a.slice(5));
    save();render();sheetSleepMood();
  }
});
document.addEventListener("change",ev=>{if(ev.target.id==="fday"&&$("#hbn"))moodFill()});
