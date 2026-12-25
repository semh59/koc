"use strict";
/* Medication reminder screens. It gives no dose advice and checks no interactions: it only reminds the user's own schedule and records taken/skipped. */
let medDraft=null;
const medNowHM=()=>MedLib.hm(new Date());
const medResched=()=>scheduleReminders().then(setNotif);
const medNum=x=>x==null?"":String(x).replace(".",",");
const medClose=()=>{closeSheet();medDraft=null};
const MED_FED=MedLib.FED_TEXT;
const MED_BACK=90;
let medDay="";
const medViewDay=()=>medDay&&medDay<calKey()?medDay:calKey();
const medMins=hm=>+hm.slice(0,2)*60+ +hm.slice(3,5);
/* A dose whose time has come is "Saati geldi" for 30 minutes, then "Gecikti" (Today and the Meds screen). */
const medDue=(slot,now)=>medMins(slot)>medMins(now)?"Yaklaşıyor":medMins(now)-medMins(slot)<30?"Saati geldi":"Gecikti";

/* ---- Settings ---- */
const MED_NAME_LABEL="Tüm ilaçlarda ad görünsün; kilit ekranında görünmesi için 'Kilit ekranında ayrıntı' da açık olmalı";
const medLockLink=()=>{
  const s=S.settings;
  if(s.lockOn)return `<p class="hint">${T("Uygulama kilidi açıkken ilaç adı kilit ekranında hiç görünmez.")}${s.medShowName?` ${T("Bildirim çekmecesinde de gizli tutulur.")}`:""}</p>`;
  if(s.lockDetail)return "";
  return `<p class="hint">${s.medShowName?`${T("Ayrıntı kapalıyken ilaç adı bildirim çekmecesinde ve kilit ekranında gizli kalır.")} `:""}<button class="lnk" data-tab="settings-data">${T("Kilit ekranında ayrıntı ayarı")}</button></p>`;
};
function medSettingsHtml(){
  const st=S.settings;
  return modRow('data-md="toggle"',st.medOn,T("İlaç hatırlatıcı"),T("Saati gelince bildirim, tek dokunuşla kayıt."),"hlpmd",T("İlaçlarını ve saatlerini gir, zamanı gelince bildirim al. Bildirimdeki 'Aldım' düğmesiyle uygulamayı açmadan kaydet. Uygulama doz önermez ve ilaç etkileşimlerini denetlemez: doktorunun ve eczacının söylediği gibi kullan."),
    `${swRow('data-md="shown"',st.medShowName,T(MED_NAME_LABEL))}${medLockLink()}<button class="btn ghost" data-md="near">${Icons.svg("heart")} ${T(st.medNear?`Yakınım: ${esc(st.medNear)} · değiştir`:`Yakınıma haber ver: numara ekle`)}</button><button class="btn ghost" data-tab="meds">${Icons.svg("meds")} ${T("İlaçlarımı düzenle")}</button>${isNative()?`<details class="acc mt-2"><summary>${T("Bildirim sorun giderme")}</summary><p class="m0 hint">${T("Kilitli ekran testinde düğmeye bas, telefonu kilitle ve ekranı kapat. 15 saniye sonra ekran yanıp ilaç ekranı açılmalı. Açılmazsa telefon ayarlarından uygulamaya kilit ekranında gösterme ve tam ekran bildirim izni ver.")}</p><div class="btns"><button class="btn ghost" data-md="locktest">${T("Kilitli ekran testi")}</button><button class="btn ghost" data-md="realtest">${T("Gerçek doz testi (1 dk)")}</button><button class="btn ghost" data-md="wakelog">${T("Alarm kayıtları")}</button></div></details>`:""}`);
}
/* "Yakınıma haber ver": the messaging app opens with the number and a short text (no medicine name); the person presses send. The number stays on the phone. */
const MED_NEAR_TEXT="Merhaba, ilaç saatimi kaçırmış olabilirim. Müsait olunca beni arar mısın?";
function medNearSheet(){
  const v=S.settings.medNear;
  openSheet(`<h3>${T("Yakınıma haber ver")}</h3><p class="mut sm">${T("Geciken bir dozda Bugün'de 'Yakınıma haber ver' düğmesi çıkar. Mesaj uygulaması numara ve kısa bir metinle açılır, göndermek sana kalır. Mesajda ilaç adı yazmaz. Numara yalnız bu telefonda durur.")}</p>
  <input class="in" id="mdnear" type="tel" inputmode="tel" placeholder="${T("Örn. +905551112233")}" aria-label="${T("Yakınının telefon numarası")}" value="${esc(v)}"><div id="mdnearerr" class="ferr" role="alert"></div>
  <div class="btns"><button class="btn" data-md="nearsave">${T("Kaydet")}</button>${v?`<button class="btn ghost" data-md="nearclear">${T("Numarayı sil")}</button>`:""}<button class="btn ghost" data-md="nearclose">${T("Vazgeç")}</button></div>`);
}
function medNearSave(){
  const v=$("#mdnear").value.replace(/[\s()-]/g,"");
  if(!/^\+?\d{7,15}$/.test(v))return medWarn(T("Numara 7-15 rakam olmalı, başında + olabilir."),"#mdnear","mdnearerr");
  medNearSet(v,T("Kaydedildi"));
}
function medNearSet(v,msg){
  const prev=S.settings.medNear;S.settings.medNear=v;
  if(!commit(()=>{S.settings.medNear=prev}))return;
  closeSheet();render();toast(msg);
}
function medNearSend(){
  const p=DH();if(!p||!p.sms)return toast(T("Mesaj yalnızca telefondaki uygulamada açılır"));
  p.sms({to:S.settings.medNear,body:T(MED_NEAR_TEXT)}).then(r=>{if(r.opened==="none")toast(T("Mesaj uygulaması açılamadı"))},()=>toast(T("Mesaj uygulaması açılamadı")));
}
function medToggle(){
  const st=S.settings;st.medOn=!st.medOn;
  if(!commit(()=>{st.medOn=!st.medOn}))return;
  render();medResched();if(!st.medOn&&typeof alarmSnoozeCancel==="function")alarmSnoozeCancel();
  if(!st.medOn)return toast(T("Kapatıldı. İlaç kayıtların durur, bildirimler kesildi"),()=>{st.medOn=true;if(commit(()=>{st.medOn=false})){render();medResched()}});
  toast(S.meds.length?T("İlaç hatırlatıcı açık"):T("İlaç hatırlatıcı açık. İlacını ekle"));
  if(!S.meds.length)medOpen(0);
}

/* Real dose test: the medication notification (same channel, no buttons, no name) and the screen alarm are set for the same ms; dose log and stock are untouched. */
const MED_TEST_NID=7149;let medWakeText="",medTestAt=0;
async function medRealTest(){
  const w=MW(),ln=LN();if(!w||!ln)return toast(T("Yalnızca telefondaki uygulamada çalışır"));
  const at=Date.now()+60000;
  try{
    await lnSchedule(ln,[{id:MED_TEST_NID,title:MedLib.TITLE,body:"Test",schedule:{at:new Date(at),allowWhileIdle:true},channelId:"nw_med",ongoing:true,autoCancel:true}]);
    await w.test({at});
    medTestAt=at;toast(T("1 dakika sonra test alarmı çalacak: telefonu kilitle, ekranı kapat ve bekle"));
  }catch(e){toast(T("Test kurulamadı"))}
}
/* Alarm log: the last 20 alarm/setup entries and likely problems; Copy shares them for support. */
async function medWakeLog(){
  const w=MW();if(!w)return toast(T("Yalnızca telefondaki uygulamada çalışır"));
  let r;try{r=await w.log()}catch(e){return toast(T("Kayıtlar okunamadı"))}
  const items=r.items||[],st=r.state||{},issues=MedLib.wakeIssues(st,items),lines=items.map(MedLib.wakeLine).reverse();
  medWakeText=[T`NeoWell alarm kaydı (Android ${r.sdk||"?"})`,...issues.map(i=>"Sorun: "+i.t),MedLib.wakeLine(st),...lines].join("\n");
  openSheet(`<h3>${T("Alarm kayıtları")}</h3>
  <div class="lbl">${T("Olası sorunlar")}</div>${issues.length?issues.map(i=>`<div class="row"><span class="grow sm">${esc(i.t)}</span>${i.to?`<button class="chip" data-md="wset:${i.to}:${i.id||""}">${T("Ayarı aç")}</button>`:""}</div>`).join(""):`<p class="m0 mut sm">${T("Görünür bir sorun yok.")}</p>`}
  <div class="lbl">${T("Son kayıtlar (yeniden eskiye)")}</div><div id="wlog">${lines.length?lines.map(l=>`<div class="pv-1 sm">${esc(l)}</div>`).join(""):`<p class="m0 mut sm">${T("Kayıt yok.")}</p>`}</div>
  <p class="hint">${T("Kayıt yalnız bu telefonda tutulur, ilaç adı içermez.")}</p>
  <div class="btns"><button class="btn" data-md="wcopy">${T("Kopyala")}</button><button class="btn ghost" data-md="wclear">${T("Kayıtları temizle")}</button><button class="btn ghost" data-md="close">${T("Kapat")}</button></div>`);
}

/* ---- Today's doses (Today card and the Meds screen) ---- */
/* Doses of the same minute whose time has come (or comes within 30 min): the first row offers one button for all of them; the others stay one by one, nothing is marked unseen. */
function medAllBtn(day,rec){
  const n=new Map(),done=new Set(),now=medNowHM();
  if(day===calKey())for(const {m,slot} of MedLib.dosesOn(S.meds,day))if(medMins(slot)<=medMins(now)+30&&!rec(m.id,day,slot))n.set(slot,(n.get(slot)||0)+1);
  return slot=>n.get(slot)>1&&!done.has(slot)&&done.add(slot)?`<button class="chip" data-md="takeall:${slot}" aria-label="${T`Hepsini aldım: ${slot}, ${n.get(slot)} ilaç`}">${T("Hepsini aldım")}</button>`:"";
}
function medRows(day=calKey()){
  const isToday=day===calKey(),doses=MedLib.dosesOn(S.meds,day);
  if(!doses.length)return isToday&&medPrnRows().length?"":`<p class="m0 mut sm">${isToday?T("Bugün için ilaç yok."):T`${fd(day)} için ilaç yok.`}</p>`;
  const rec=MedLib.logIndex(S.medLog,day),now=medNowHM(),sfx=isToday?"":":"+day,all=medAllBtn(day,rec),dn=isToday?"":`, ${T.weekdayShort(new Date(day+"T12:00").getDay())} ${fd(day)}`;
  return doses.map(({m,slot}) => {
    const r=rec(m.id,day,slot),st=r?.st,tag=`${m.id}:${slot}`,wh=`, ${slot}${dn}`;
    const late=!st&&(isToday?slot<=now&&medDue(slot,now):"İşaretlenmedi");
    const undo=`<button class="chip" data-md="clear:${tag}${sfx}" aria-label="${esc(m.n)}${wh}: ${T("kaydı geri al")}">${Icons.svg("undo")} ${T("Geri al")}</button>`;
    const tail=st==="t"?`<button class="chip num" data-md="at:${tag}:${day}" aria-label="${esc(r?.at?T`${m.n}: alındı ${r.at}, saati değiştir`:T`${m.n}${wh}: alındı, saat ekle`)}">✓ ${r.at||T("saat ekle")}</button>${undo}`
      :st==="s"?`<span class="mut">${T("Atlandı")}</span><button class="b7 chip" data-md="take:${tag}${sfx}" aria-label="${T(isToday?"Şimdi aldım":"Aldım")}: ${esc(m.n)}${wh}">${T(isToday?"Şimdi aldım":"Aldım")}</button>${undo}`
      :`<button class="chip go" data-md="take:${tag}${sfx}" aria-label="${T("Aldım")}: ${esc(m.n)}${wh}">${Icons.svg("check")} ${T("Aldım")}</button><button class="chip skip" data-md="skip:${tag}${sfx}" aria-label="${T("Atla")}: ${esc(m.n)}${wh}">${T("Atla")}</button>${all(slot)}`;
    const sub=[esc(MedLib.doseText(m,slot,day)),m.fed?T(MED_FED[m.fed]):""].filter(Boolean).join(" · ");
    return `<div class="wrap row mdose"><b class="num tm">${slot}</b><span class="grow"><b>${esc(m.n)}</b>${sub||late?`<small class="sub">${sub}${late?` <span class="tag">${T(late)}</span>`:""}</small>`:""}</span><span class="mda">${tail}</span></div>`;
  }).join("");
}
/* As-needed medications (no time, no reminder): one "Şimdi aldım" and the last record, on Today and on the Meds screen's today. */
function medPrnRows(){
  const t=calKey();
  return S.meds.filter(m=>m.prn&&m.on&&!(m.e&&m.e<t)).map(m=>{
    const x=MedLib.lastTaken(S.medLog,m.id),d=x&&(x.ad||x.day),when=x?(d===t?T`son: ${x.at}`:d===MedLib.addDay(t,-1)?T`son: dün ${x.at}`:T`son: ${fd(d)} ${x.at}`):T("henüz kayıt yok");
    return `<div class="row"><span class="grow"><b>${esc(m.n)}</b><small class="sub">${[T("Gerektiğinde"),esc(m.d||""),when].filter(Boolean).join(" · ")}</small></span><button class="chip go" data-md="prn:${m.id}" aria-label="${T("Şimdi aldım")}: ${esc(m.n)}">${Icons.svg("check")} ${T("Şimdi aldım")}</button></div>`;
  });
}
function medPrn(id,force){
  const m=S.meds.find(x=>x.id===id);if(!m)return;
  const r=!force&&MedLib.prnRecent(S.medLog,m,Date.now());
  if(r)return confirmSheet({title:T("Yine de kaydedilsin mi?"),body:MedLib.recentText(r,m.n),ok:T("Evet, kaydet"),no:T("Hayır, kaydetme")}).then(yes=>yes?medPrn(id,true):toast(T("Kaydedilmedi")));
  const t=medNowHM(),day=calKey(),res=MedLib.mark(S,id,day,t,"t",t,day);
  if(!res||!commit(res.undo))return;
  render();medResched();medUndoToast(T`${m.n} alındı olarak kaydedildi, saat ${t}`,res);
}
/* One line for the Today card, to today on the Meds screen (yesterday may have been opened before): the next dose that has not come yet and how many of today's are marked. */
function medInfo(){
  const t=calKey(),now=medNowHM(),ds=MedLib.dosesOn(S.meds,t);
  if(!ds.length)return "";
  const st=ds.map(({m,slot})=>MedLib.statusOf(S.medLog,m.id,t,slot)),taken=st.filter(x=>x==="t").length,skipped=st.filter(x=>x==="s").length;
  const up=ds.filter((d,i)=>!st[i]&&d.slot>now),nx=up.filter(d=>d.slot===up[0]?.slot);
  const ratio=`<bdi dir="ltr">${taken}/${ds.length}</bdi>`;
  const cnt=skipped?T`İlaç: bugün ${ratio} alındı, ${skipped} atlandı`:T`İlaç: bugün ${ratio} alındı`;
  const go='data-tab="meds" data-md="dtoday"';
  const slotBdi=nx.length?`<bdi dir="ltr">${nx[0].slot}</bdi>`:"",nextNames=esc(nx.map(d=>d.m.n).join(", "));
  return nx.length?navRow(go,"meds",T`Sıradaki: ${slotBdi} ${nextNames}`,cnt):navRow(go,"meds",cnt,"");
}
/* Today's to-do: doses whose time has come and that are neither taken nor skipped, one row each; yesterday's unmarked doses ("Dün işaretlenmedi", marked with that day), one line to that day of the Meds screen when there are several; the next dose one line. A marked dose is undone from the toast or the Meds screen. */
function medTodo(){
  if(!S.settings.medOn)return [];
  /* A test nobody confirms tells nothing: after it should have rung, Today asks, and "Hayır" opens the settings that usually block it. */
  const test=medTestAt&&Date.now()>=medTestAt+1000?[`<div class="row"><span>${Icons.svg("bell")} ${T("Test alarmı çaldı mı?")}</span><div class="acts"><button class="chip" data-md="testyes">${T("Evet")}</button><button class="chip" data-md="testno">${T("Hayır")}</button></div></div>`]:[];
  if(!S.meds.length)return test.length?test:S.settings.medNudgeOff?[]:[`<div class="row"><span>${Icons.svg("meds")} ${T("Henüz ilaç eklenmemiş")}</span><div class="acts"><button class="chip" data-md="new">${Icons.svg("plus")} ${T("Ekle")}</button><button class="chip" data-act="mednono">${T("Şimdi değil")}</button></div></div>`];
  const t=calKey(),now=medNowHM(),y=MedLib.addDay(t,-1),rec=MedLib.logIndex(S.medLog,y);
  /* Once, before the limit trims the oldest days: the CSV keeps them outside the app. */
  const full=S.medLog.length>=MedLib.WARNLOG&&!S.settings.medLogWarn?[`<div class="row"><span>${Icons.svg("meds")} ${T("Eski ilaç kayıtları silinecek, CSV al")}<small class="sub">${T`Kayıt ${MedLib.MAXLOG.toLocaleString(T.locale())} satırı geçince en eski günler silinir.`}</small></span><div class="acts"><button class="chip" data-pv="export" data-md="logok">${T("CSV al")}</button><button class="chip" data-md="logok">${T("Tamam")}</button></div></div>`]:[];
  const ram=medRamTodo(),paused=S.meds.filter(m=>!m.on&&m.ou&&m.ou<=t).map(m=>`<div class="row"><span class="grow">${esc(m.n)}<small class="db mut sm">${T("Ara verme süresi doldu")}</small></span><button class="b7 chip" data-md="resume:${m.id}" aria-label="${T`Tekrar aç: ${esc(m.n)}`}">${T("Tekrar aç")}</button></div>`);
  let near=0;
  const night=S.settings.dayStart>0&&new Date().getHours()<S.settings.dayStart; // before the day start, last evening's unmarked dose is still "late", not "yesterday's"
  const allT=medAllBtn(t,rec);
  const row=(day,{m,slot},tag,sfx)=>`<div class="row"><span><b class="num tm"><bdi dir="ltr">${slot}</bdi></b> <b>${esc(m.n)}</b><small class="sub">${[esc(MedLib.doseText(m,slot,day)),m.fed?T(MED_FED[m.fed]):"",T(tag)].filter(Boolean).join(" · ")}</small></span><div class="acts"><button class="chip go" data-md="take:${m.id}:${slot}${sfx}" aria-label="${T("Aldım")}: ${esc(m.n)}, ${slot}${day===t?"":`, ${T("dün")}`}">${Icons.svg("check")} ${T("Aldım")}</button><button class="chip skip" data-md="skip:${m.id}:${slot}${sfx}" aria-label="${T("Atla")}: ${esc(m.n)}, ${slot}${day===t?"":`, ${T("dün")}`}">${T("Atla")}</button>${day===t&&S.settings.medNear&&tag==="Gecikti"&&!near++?`<button class="chip" data-md="nearsend">${T("Yakınıma haber ver")}</button>`:""}</div></div>`;
  const due=MedLib.dosesOn(S.meds,t).filter(({m,slot})=>medMins(slot)<=medMins(now)&&!rec(m.id,t,slot)),yd=MedLib.dosesOn(S.meds,y).filter(({m,slot})=>!rec(m.id,y,slot));
  /* "Hepsini aldım" is a row of its own under the doses of its minute, so it is not taken for one dose's button. */
  const allRow=slot=>{const b=allT(slot);return b&&`<div class="row mrow"><span class="mut">${T`Saat ${slot}, ${due.filter(d=>d.slot===slot).length} ilaç`}</span>${b}</div>`};
  /* Before the day start last evening's doses are still late: rows, never the summary line. */
  const yRows=night||yd.length<2?yd.map(x=>row(y,x,night?"Gecikti":"Dün işaretlenmedi",":"+y)):[navRow(`data-tab="meds" data-md="dday:${y}"`,"meds",T`Dün ${yd.length} doz işaretlenmedi`,T("Gözden geçir"))];
  return test.concat(full,ram,paused,due.flatMap((x,i)=>[row(t,x,medDue(x.slot,now),""),due[i+1]?.slot===x.slot?"":allRow(x.slot)]),yRows,medPrnRows(),medInfo()).filter(Boolean);
}

/* ---- Ramadan: moving the times inside the daytime fast ---- */
/* Only on the user's approval; settings.ramMeds keeps {medId: {from: to}} so each medication goes back to its old times alone. */
const medRamDone=m=>{const r=S.settings.ramMeds[m.id];return r&&Object.values(r).some(t=>m.t.includes(t))?r:null};
/* Still shifted from an earlier Ramadan: the mode was opened again (which forgets the anchors) and the shift was never taken back or recalculated. */
const medRamStale=m=>S.settings.ramOn&&medRamDone(m)&&!S.settings.ramMedsRef[m.id];
function medRamPlan(){
  const st=S.settings,d=st.ramMedsNo?null:Habits.dayTimes(calKey());
  return d?S.meds.filter(m=>m.on&&!medRamDone(m)).map(m=>{const map=RamadanLib.medMap(m.t,d);return {m,map,left:m.t.filter(t=>RamadanLib.inFast(t,d)&&!map[t]),im:d[0]}}).filter(x=>Object.keys(x.map).length||x.left.length):[];
}
/* Minutes the imsak has moved since the times were shifted; the shift is anchored to that day's imsak. */
function medRamDrift(m){
  const ref=S.settings.ramMedsRef[m.id],d=S.settings.ramOn&&medRamDone(m)&&Habits.dayTimes(calKey());
  return ref&&d?RamadanLib.mins(d[0])-RamadanLib.mins(ref):0;
}
const RAM_DRIFT=15;
const medRamBack=()=>S.settings.ramOn?[]:S.meds.filter(medRamDone);
const medRamPair=map=>Object.entries(map).map(([a,b])=>`${a} → ${b}`).join(", ");
function medRamTodo(){
  const k=medRamPlan().filter(x=>Object.keys(x.map).length).length,b=medRamBack().length,old=S.meds.some(medRamStale);
  const t=b?T("Ramazan bitti; ilaç saatlerini eski saatlerine döndürelim mi?"):old?T("Geçen Ramazan'dan kalan kaydırılmış ilaç saatlerin var; eski saatlerine dönelim mi?"):k?T("İlaç saatlerini sahur ya da iftara kaydırmak ister misin?"):"";
  return t?[`<div class="row"><span>${Icons.svg("meds")} ${t}<small class="mut sm">${T("Sen onaylamadan hiçbir saat değişmez.")}</small></span><button class="chip" data-tab="meds">${T("İncele")}</button></div>`]:[];
}
function medRamCard(){
  const plan=medRamPlan(),back=S.settings.ramOn?S.meds.filter(medRamDone):medRamBack();
  const fresh=m=>medRamStale(m)?" Geçen Ramazan'dan kalmış; bugünün imsağına göre yeniden hesaplayabilir ya da eski saatlere dönebilirsin.":"";
  if(!plan.length&&!back.length)return "";
  const row=(m,t,btn)=>`<div class="row wrap"><span class="grow"><b>${esc(m.n)}</b><small class="sub num">${t}</small></span>${btn}</div>`;
  return `<div class="card"><div class="lbl">${S.settings.ramOn?T("Ramazan ve ilaç saatleri"):T("Ramazan bitti")}</div>
  ${plan.map(({m,map,left})=>row(m,(Object.keys(map).length?medRamPair(map):"")+(left.length?`${Object.keys(map).length?". ":""}${left.join(", ")} için boş saat bulunamadı, o doz kaydırılmadı; hekimine danış`:""),Object.keys(map).length?`<button class="chip" data-md="ramgo:${m.id}" aria-label="${T("Saatleri kaydır")}: ${esc(m.n)}">${T("Saatleri kaydır")}</button>`:"")).join("")}
  ${back.map(m=>{const dr=medRamDrift(m),old=medRamStale(m),late=Math.abs(dr)>=RAM_DRIFT;return row(m,"Kaydırıldı: "+medRamPair(S.settings.ramMeds[m.id])+(old?"."+fresh(m):"")+(late?`. İmsak artık yaklaşık ${Math.abs(dr)} dk daha ${dr<0?"erken":"geç"}; saatleri bugünün imsağına göre yeniden hesaplayabilirsin`:""),`${late||old?`<button class="chip" data-md="ramredo:${m.id}" aria-label="${T("Yeniden hesapla")}: ${esc(m.n)}">${T("Yeniden hesapla")}</button>`:""}<button class="chip" data-md="ramback:${m.id}" aria-label="${T("Eski saatlere dön")}: ${esc(m.n)}">${T("Eski saatlere dön")}</button>`)}).join("")}
  <p class="hint">${T("İlaç saatlerini hekimine sormadan değiştirme. Kaydırma yalnız senin onayınla yapılır; her ilaç ayrı geri alınır.")}</p>${plan.length?`<button class="lnk" data-md="ramno">${T("Gerek yok")}</button>`:""}</div>`;
}
/* Moves a medication's times by {from: to}: the same revise/since bookkeeping as an edit, so past days keep the old schedule. */
function medRetime(m,map,undo){
  const today=calKey(),t=[...new Set(m.t.map(x=>map[x]||x))].sort(),q={};
  for(const [x,v] of Object.entries(m.q||{}))q[map[x]||x]??=v;
  const log=S.medLog,o={...m,t,q};
  if(!Object.keys(q).length)delete o.q;
  const ts=MedLib.sinceFor(m.t,t,m.ts,today,medNowHM());
  const taken=new Set(log.filter(r=>r.m===m.id&&r.day===today&&map[r.slot]).map(r=>map[r.slot]));
  delete o.ts;if(ts||taken.size)o.ts={...ts,...Object.fromEntries([...taken].map(s=>[s,today]))};
  MedLib.revise(m,o,today);
  const before=S.meds.slice();
  S.meds=MedLib.cleanMeds(S.meds.map(x=>x.id===m.id?o:x));
  S.medLog=MedLib.cleanLog(log.map(r=>r.m===m.id&&r.day===today&&map[r.slot]?{...r,slot:map[r.slot]}:r),S.meds);
  return commit(()=>{S.meds=before;S.medLog=log;undo()});
}
function medRamGo(id){
  const p=medRamPlan().find(x=>x.m.id===id);if(!p)return;
  confirmSheet({title:T`${p.m.n} saatleri kaydırılsın mı?`,body:`${medRamPair(p.map)}. İlaç saatini hekimine danışmadan değiştirme; danıştıysan kaydır. İstediğin zaman eski saatlere dönebilirsin.`,ok:T("Kaydır")}).then(ok=>{
    const m=S.meds.find(x=>x.id===id);if(!ok||!m)return;
    const prev=S.settings.ramMeds,prevRef=S.settings.ramMedsRef;
    S.settings.ramMeds={...prev,[id]:p.map};S.settings.ramMedsRef={...prevRef,[id]:p.im};
    if(!medRetime(m,p.map,()=>{S.settings.ramMeds=prev;S.settings.ramMedsRef=prevRef}))return;
    render();medResched();toast(T`${m.n}: saatler kaydırıldı`,()=>medRamUndo(id));
  });
}
function medRamUndo(id){
  const m=S.meds.find(x=>x.id===id),rec=S.settings.ramMeds[id];if(!m||!rec)return;
  const inv=Object.fromEntries(Object.entries(rec).filter(([,b])=>m.t.includes(b)).map(([a,b])=>[b,a]));
  const prev=S.settings.ramMeds,{[id]:_,...rest}=prev,prevRef=S.settings.ramMedsRef,{[id]:__,...restRef}=prevRef;
  S.settings.ramMeds=rest;S.settings.ramMedsRef=restRef;
  if(Object.keys(inv).length&&!medRetime(m,inv,()=>{S.settings.ramMeds=prev;S.settings.ramMedsRef=prevRef}))return;
  if(!Object.keys(inv).length)save();
  const n=Object.keys(rec).length,k=Object.keys(inv).length;
  render();medResched();toast(k===n?T`${m.n}: eski saatlere döndü`:k?`${m.n}: ${k} saat eski yerine döndü, ${n-k} saat sen değiştirdiğin için aynı kaldı`:`${m.n}: saatleri sen değiştirdiğin için eski saatlere dönülecek bir şey kalmadı`);
}

/* Moves the shifted times to today's imsak and iftar in one step: current time -> its original -> its new target. */
function medRamRedo(id){
  const m=S.meds.find(x=>x.id===id),rec=S.settings.ramMeds[id],d=Habits.dayTimes(calKey());if(!m||!rec||!d)return;
  const inv=Object.fromEntries(Object.entries(rec).map(([a,b])=>[b,a])),orig=m.t.map(x=>inv[x]||x),map=RamadanLib.medMap(orig,d);
  const total=Object.fromEntries(m.t.map((c,i)=>[c,map[orig[i]]||orig[i]]));
  if(!Object.keys(map).length)return medRamUndo(id);
  const prev=S.settings.ramMeds,prevRef=S.settings.ramMedsRef;
  S.settings.ramMeds={...prev,[id]:map};S.settings.ramMedsRef={...prevRef,[id]:d[0]};
  if(!medRetime(m,total,()=>{S.settings.ramMeds=prev;S.settings.ramMedsRef=prevRef}))return;
  render();medResched();toast(T`${m.n}: saatler bugünün imsağına göre yeniden hesaplandı`,()=>medRamUndo(id));
}

/* ---- Meds screen ---- */
function medWhen(m){
  const t=calKey(),next=m.iv&&Array.from({length:m.iv},(_,i)=>MedLib.addDay(t,i)).find(x=>MedLib.dosesOn([m],x).length);
  const days=m.prn?`gerektiğinde${m.gap?`, en az ${m.gap} saat arayla`:""}`:m.iv?`her ${m.iv} günde bir${next?`, sıradaki: ${next===t?"bugün":fd(next)}`:""}`:m.w?m.w.map(d=>WEEKDAYS_SHORT[d]).join(", "):"her gün";
  const course=m.e?`, ${fd(m.e)} ${m.e<t?"tarihinde bitti":"tarihine kadar"}`:"";
  return `${m.prn?"":m.t.join(", ")+" · "}${days}${course}${m.fed?" · "+T(MED_FED[m.fed]).toLowerCase():""}${!m.on&&m.ou?`, ara verildi, ${fd(m.ou)} günü sana sorarım`:""}`;
}
function viewMeds(){
  const t=calKey(),nowT=medNowHM(),per=MedLib.adherenceDays(S.meds,S.medLog,calOff(-29),t,t,nowT),last7=per.slice(-7);
  const a7=MedLib.sumAdherence(last7),a30=MedLib.sumAdherence(per);
  const pct=a=>a.pct==null?"–":"%"+a.pct,cnt=a=>a.total?T`${a.total} dozdan ${a.taken} alındı`:T("doz yok");
  const low=S.meds.filter(m=>MedLib.stockLow(m,t,S.medLog)).map(m=>`<div class="row"><span class="grow"><b>${esc(m.n)}</b><small class="sub">${m.k?T`Yaklaşık ${MedLib.stockDays(m)} günlük stok kaldı, tahmini bitiş ${fd(MedLib.addDay(t,MedLib.stockDays(m)))}. Yenisini almayı unutma.`:T("Stok bitti, yenisini al.")}</small></span>${m.kb?`<button class="chip" data-md="boxadd:${m.id}" aria-label="${T`Kutu ekle: ${esc(m.n)}`}">${Icons.svg("plus")} ${T("Kutu ekle")}</button>`:`<button class="chip" data-md="edit:${m.id}" aria-label="${T`Stoğu güncelle: ${esc(m.n)}`}">${T("Stoğu güncelle")}</button>`}</div>`).join("");
  const day=medViewDay(),isT=day===t;
  /* One dot per day: ✓ all taken, – unmarked (not red), ! pending today, • some skipped; colour alone carries no meaning, the line under the dots says it. A tap shows that day's doses. */
  const days=last7.map((a,i)=>{
    const c=a.missed?["miss","–",T("işaretlenmedi")]:a.late?["late","!",T("bekliyor")]:a.total&&a.taken===a.total?["ok","✓",T("hepsi alındı")]:a.total?["part","•",T("bazıları atlandı")]:["none","",T("doz yok")];
    const wd=T.weekdayShort(addDays(i-6,new Date()).getDay());
    return {on:a.total||a.late,h:`<button class="dd" data-md="dday:${a.day}" aria-label="${wd} ${fd(a.day)}: ${c[2]}"${a.day===day?' aria-current="date"':""}><i class="${c[0]}" aria-hidden="true">${c[1]}</i><small aria-hidden="true">${wd}</small></button>`};
  });
  const dots=days.some(d=>d.on),list=S.meds.map(m=>`<div class="row"><span class="grow"><b>${esc(m.n)}</b>${m.d?` <small class="mut">${esc(m.d)}</small>`:""}${m.on?"":` <small class="mut">${T("(kapalı)")}</small>`}${m.e&&m.e<t?` <small class="mut">${T("(bitti)")}</small>`:""}<small class="sub">${esc(medWhen(m))}${(a=>a.total?T` · son 30 gün %${a.pct}`:"")(MedLib.adherence([m],S.medLog,calOff(-29),t,t,nowT))}${m.k!=null?T` · Stok: ${medNum(m.k)} adet${MedLib.stockDays(m)!=null?T`, yaklaşık ${MedLib.stockDays(m)} gün`:""}`:""}</small></span><button class="chip" data-md="edit:${m.id}" aria-label="${T`Düzenle: ${esc(m.n)}`}">${T("Düzenle")}</button></div>`).join("");
  return `${S.settings.medOn?"":`<div class="card"><div class="row"><span class="grow"><b>${T("Hatırlatıcı kapalı")}</b><small class="sub">${T("İlaç bildirimi gelmez, Bugün'de doz satırı çıkmaz.")}</small></span><button class="chip" data-md="toggle">${T("Aç")}</button></div></div>`}${S.meds.length?`<div class="card" id="mdoses"><div class="lhead"><div class="lbl">${T("Dozlar")}</div><button class="chip" data-md="new">${Icons.svg("plus")} ${T("İlaç ekle")}</button></div><div class="dnav"><button data-md="dprev" aria-label="${T("Önceki gün")}">${Icons.svg("back")}</button><h2 aria-live="polite">${isT?T("Bugün"):T.weekdayShort(new Date(day+"T12:00").getDay())+" "+fd(day)}</h2><button data-md="dnext" aria-label="${T("Sonraki gün")}"${isT?" disabled":""}>${Icons.svg("chev")}</button></div>${isT?"":`<p class="tc m0"><button class="chip" data-md="dtoday">${T("Bugüne dön")}</button></p>`}${medRows(day)}${isT?medPrnRows().join(""):""}</div>`:""}
  ${medRamCard()}
  ${low?`<div class="card"><div class="lbl">${T("Stok")}</div>${low}</div>`:""}
  ${a30.total||dots?`<div class="card"><div class="lbl">${T("Uyum")}</div>${a30.total?`<div class="stats"><div class="stat"><div class="k">${T("Son 7 gün")}</div><div class="v num">${pct(a7)}</div><div class="mut sm">${cnt(a7)}</div></div><div class="stat"><div class="k">${T("Son 30 gün")}</div><div class="v num">${pct(a30)}</div><div class="mut sm">${cnt(a30)}</div></div></div><p class="hint">${T("Uyum: alınan / (alınan + atlanan + işaretlenmeyen). Bugün saati gelip bekleyenler sayılmaz.")}</p>`:""}${dots?`<div class="dd7" role="group" aria-label="${T("Son 7 gün")}">${days.map(d=>d.h).join("")}</div><p class="hint">${T("✓ hepsi alındı · – işaretlenmedi · ! bekliyor · • bazıları atlandı")}</p>`:""}</div>`:""}
  ${list?`<div class="card"><div class="lbl">${T("İlaçlarım")}</div>${list}</div>`:emptyCard("meds",T("Henüz ilaç eklenmemiş"),T("İlk ilacını ekle; zamanı gelince hatırlatırım."),`<button class="btn" data-md="new">${Icons.svg("plus")} ${T("İlaç ekle")}</button>`)}
  <p class="hint">${T("Uygulama doz önermez, ilaç etkileşimlerini denetlemez, tıbbi yorum yapmaz. Kayıt yalnızca senin hatırlatıcın ve günlüğündür. İlaçlarını doktorunun ve eczacının söylediği gibi kullan.")}</p>`;
}

/* ---- Add / edit a medication ---- */
function medCollect(){
  if(!medDraft)return;
  const g=id=>{const e=document.getElementById(id);return e?e.value:""};
  const d=medDraft;
  d.n=g("mn");d.d=g("md");d.mc=g("mc");d.k=g("mk");d.p=g("mp");d.iv=g("miv");d.ia=g("mia");d.sd=g("msd");d.kb=g("mkb");d.gap=g("mgap");
  if(d.id)d.ou=g("mou");
  d.t=d.t.map((_,i)=>g("mt"+i));
  d.q=d.q.map((_,i)=>({d:g("mq"+i),p:g("mpa"+i)}));
  if(d.id)d.e=g("me");
  for(const [k,id] of [["on","mon"],["bp","mbp"],["sh","mshow"],["more","mmore"]]){const e=document.getElementById(id);if(e)d[k]=id==="mmore"?e.open:e.checked}
}
/* Only name, dose and times are needed; the rest waits in "Daha fazla seçenek". Fields stay in the DOM when hidden, so medCollect reads every one of them. */
const MED_FQ=[["d","Her gün"],["w","Belirli günler"],["n","Her N günde"],["p","Gerektiğinde"]];
const medMore=m=>!!(m.fed||m.e||m.k!=null||m.p||m.kb||m.sd||m.bp||m.q&&Object.keys(m.q).length);
function medRender(){
  /* Every choice redraws the sheet; the focus goes back to the control that was used. */
  const d=medDraft,hid=on=>on?"":" hidden",a=document.activeElement,k=a?.closest?.("#sheet")&&(a.dataset.md?`[data-md="${a.dataset.md}"]`:a.id&&"#"+a.id);
  openSheet(`<h3>${d.id?T("İlacı düzenle"):T("İlaç ekle")}</h3>
  <label class="lbl" for="mn">${T("İlaç adı")}</label><input class="in" id="mn" maxlength="${MedLib.NAME_MAX}" value="${esc(d.n)}" autocomplete="off">
  <label class="lbl" for="md">${T("Doz (isteğe bağlı)")}</label><input class="in" id="md" placeholder="${T("örn. 1 tablet, 10 mg")}" maxlength="30" value="${esc(d.d)}" autocomplete="off">
  <div${hid(d.fq!=="p")}><div class="lbl">${T`Saatler (günde en çok ${MedLib.MAXT})`}</div>
  ${d.t.map((v,i)=>`<div class="dl"><input class="grow in" type="time" id="mt${i}" value="${esc(v)}" aria-label="${T`${i+1}. saat`}">${d.t.length>1?`<button class="del" data-md="rmtime:${i}" aria-label="${T`${i+1}. saati kaldır`}">${Icons.svg("x")}</button>`:""}</div>`).join("")}
  ${d.t.length<MedLib.MAXT?`<button class="mb-3 chip" data-md="addtime">${Icons.svg("plus")} ${T("Saat ekle")}</button>`:""}</div>
  <div class="lbl" id="mfql">${T("Sıklık")}</div><div class="chips" role="group" aria-labelledby="mfql">${MED_FQ.map(([k,t])=>`<button class="chip" data-md="fq:${k}" aria-pressed="${d.fq===k}">${T(t)}</button>`).join("")}</div>
  <div${hid(d.fq==="w")}><div class="chips days" role="group" aria-label="${T("Günler")}">${[1,2,3,4,5,6,0].map(w=>`<button class="chip" data-md="wd:${w}" aria-pressed="${d.w.includes(w)}">${T.weekdayShort(w)}</button>`).join("")}</div></div>
  <div${hid(d.fq==="n")}><label class="lbl" for="miv">${T("Her kaç günde bir?")}</label><input class="in num" id="miv" inputmode="numeric" placeholder="${T("örn. 2")}" value="${esc(d.iv)}">
  <label class="lbl" for="mia">${T("İlk doz günü")}</label><input class="in" type="date" id="mia" value="${esc(d.ia||calKey())}" max="${calKey()}"></div>
  <div${hid(d.fq==="p")}><label class="lbl" for="mgap">${T("En az kaç saat arayla? (isteğe bağlı)")}</label><input class="in num" id="mgap" inputmode="numeric" placeholder="${T("örn. 6")}" value="${esc(d.gap)}">
  <p class="hint">${T("Saati yok, bildirim gelmez, uyuma girmez. Bu süre dolmadan yeniden kaydedersen önce sorarım (yazmazsan 1 saat). Süreyi sen yazarsın, uygulama önermez.")}</p></div>
  ${swRow('id="mshow"',!!d.sh,T(MED_NAME_LABEL))}${medLockLink()}
  ${d.id?`${swRow('id="mon"',d.on,T("Hatırlatma açık"))}<label class="lbl" for="mou">${T("Ara verme bitiş günü (o gün sana sorarım)")}</label><input class="in" type="date" id="mou" value="${esc(d.ou)}" min="${calKey()}">`:""}
  <div class="ferr" id="mwarn" role="alert"></div>
  <button class="mb-3 btn" data-md="save">${T("Kaydet")}</button>
  <details class="acc" id="mmore"${d.more?" open":""}><summary>${T("Daha fazla seçenek")}</summary>
  <div${hid(d.fq!=="p")}><div class="lbl">${T("Saate göre doz (isteğe bağlı)")}</div>
  ${d.t.map((v,i)=>`<div class="g2"><label class="labf"><span>${T`${i+1}. saatin dozu`}</span><input class="in" id="mq${i}" maxlength="30" placeholder="${esc(d.d)}" value="${esc(d.q[i].d)}" autocomplete="off"></label><label class="labf"><span>${T`${i+1}. saatte kaç tane?`}</span><input class="in num" id="mpa${i}" inputmode="decimal" value="${esc(d.q[i].p)}"></label></div>`).join("")}</div>
  <div class="lbl" id="mfedl">${T("Yemekle birlikte mi? (isteğe bağlı)")}</div><div class="chips" role="group" aria-labelledby="mfedl">${MedLib.FED.map(k=>`<button class="chip" data-md="fed:${k}" aria-pressed="${d.fed===k}">${T(MED_FED[k])}</button>`).join("")}</div>
  ${d.id?`<label class="lbl" for="me">${T("Kullanım bitiş günü (boş bırakırsan sürekli)")}</label><input class="in" type="date" id="me" value="${esc(d.e||"")}">`:`<label class="lbl" for="mc">${T("Kaç gün kullanılacak? (boş bırakırsan sürekli)")}</label><input class="in num" id="mc" inputmode="numeric" placeholder="${T("örn. 7")}" value="${esc(d.mc)}">`}
  <div class="lbl">${T("Stok takibi (isteğe bağlı)")}</div>
  <div class="g2"><label class="labf"><span>${T("Elinde kaç tane var?")}</span><input class="in num" id="mk" inputmode="decimal" placeholder="${T("örn. 30")}" value="${esc(d.k)}"></label><label class="labf"><span>${T("Her seferde kaç tane?")}</span><input class="in num" id="mp" inputmode="decimal" placeholder="${T("örn. 1")}" value="${esc(d.p)}">${d.k&&!d.p?`<small class="mut sm">${T("Boşsa her dozda 1 adet sayılır")}</small>`:""}</label></div>
  <div class="g2"><label class="labf"><span>${T("Bir kutuda kaç tane var?")}</span><input class="in num" id="mkb" inputmode="decimal" placeholder="${T("örn. 30")}" value="${esc(d.kb)}"></label><label class="labf"><span>${T`Kaç gün kala haber vereyim? (yazmazsan ${MedLib.STOCK_DAYS})`}</span><input class="in num" id="msd" inputmode="numeric" placeholder="${MedLib.STOCK_DAYS}" value="${esc(d.sd)}"></label></div>
  <button class="mb-3 chip" data-md="box">${Icons.svg("plus")} ${T("Kutu ekle")}</button>
  ${swRow('id="mbp"',!!d.bp,T("Tansiyon ilacı (ölçümlerde son dozdan beri geçen süre yazsın)"))}</details>
  <div class="btns">${d.id?`<button class="btn ghost" data-md="dup">${T("Aynı ilaçtan bir tane daha")}</button><button class="btn danger" data-md="del">${T("Sil")}</button>`:""}<button class="btn ghost" data-md="close">${T("Vazgeç")}</button></div>`);
  const f=k&&document.querySelector("#sheet "+k);if(f)f.focus();
}
/* The message stands under the form and the field it is about gets the focus, opened out of the fold first (a closed details cannot take focus). */
function medWarn(m,sel,box="mwarn"){
  const e=document.getElementById(box);if(!e)return;e.textContent=m;
  for(const x of document.querySelectorAll("#sheet [aria-invalid]")){x.removeAttribute("aria-invalid");x.removeAttribute("aria-describedby")}
  const f=sel&&document.querySelector("#sheet "+sel);if(!f)return;
  const dt=f.closest("details");if(dt)dt.open=true;
  f.setAttribute("aria-invalid","true");f.setAttribute("aria-describedby",box);f.focus();f.scrollIntoView?.({block:"center"});
}
const ALL_DAYS=[0,1,2,3,4,5,6],MED_FULL=`En çok ${MedLib.MAXM} ilaç eklenebilir. Biten ilaçları silebilirsin.`;
function medOpen(id){
  const m=id?S.meds.find(x=>x.id===id):null;
  if(!m&&S.meds.length>=MedLib.MAXM)return toast(MED_FULL);
  const sh=S.settings.medShowName===true,t=m?.t.length?m.t:["08:00"];
  medDraft=m?{id:m.id,n:m.n,d:m.d||"",t:t.slice(),gap:m.gap?String(m.gap):"",q:t.map(s=>({d:m.q?.[s]?.d||"",p:medNum(m.q?.[s]?.p)})),w:m.w?m.w.slice():ALL_DAYS.slice(),on:m.on,mc:"",k:medNum(m.k),p:medNum(m.p),s:m.s,e:m.e,e0:m.e,ts:m.ts,bp:!!m.bp,t0:m.t.slice(),iv:m.iv?String(m.iv):"",ia:m.ia,fed:m.fed||"",sd:m.sd?String(m.sd):"",kb:medNum(m.kb),ou:m.ou||"",sh,fq:m.prn?"p":m.iv?"n":m.w&&m.w.length<7?"w":"d",more:medMore(m)}
    :{id:0,n:"",d:"",t:["08:00"],gap:"",q:[{d:"",p:""}],w:ALL_DAYS.slice(),on:true,mc:"",k:"",p:"",t0:[],iv:"",fed:"",sd:"",kb:"",ou:"",sh,fq:"d",more:false};
  medRender();medDraft.o0=medSnap();
}
const medSnap=()=>{medCollect();const {o0,more,...x}=medDraft;return JSON.stringify(x)};
/* A changed sheet closed by the scrim or ✕ asks first: the core's check compares fields with their defaults, which every redraw resets. */
document.addEventListener("click",ev=>{
  if(!medDraft||!document.querySelector("#sheet.on #mn")||!ev.target.closest?.("#scrim,[data-shx]")||medSnap()===medDraft.o0)return;
  ev.stopPropagation();
  confirmSheet({title:T("Vazgeçilsin mi?"),body:T("Değişiklikler kaydedilmez."),ok:T("Kapat"),no:T("Düzenlemeye dön"),danger:true}).then(ok=>{if(ok)medClose()});
},true);
function medSave(force){
  medCollect();const d=medDraft,warn=medWarn;
  if(!d.id&&S.meds.length>=MedLib.MAXM)return warn(MED_FULL);
  if(!d.n.trim())return warn(T("İlacın adını yaz"),"#mn");
  const prn=d.fq==="p",times=prn?[]:[...new Set(d.t.filter(timeOk))];
  if(!prn&&!times.length||!prn&&times.length!==d.t.filter(x=>x!=="").length)return warn(T("Saatleri doldur (boş ya da yinelenen saat var)"),"#mt"+Math.max(0,d.t.findIndex((x,i)=>x!==""&&(!timeOk(x)||d.t.indexOf(x)<i))));
  if(!prn&&!d.w.length)return warn(T("En az bir gün seç"),'[data-md="wd:1"]');
  if(d.fq==="n"&&!d.iv.trim())return warn(T("Kaç günde bir alınacağını yaz"),"#miv");
  const k=LabLib.optNum(d.k),p=LabLib.optNum(d.p),c=LabLib.optNum(d.mc),iv=LabLib.optNum(d.iv),sd=LabLib.optNum(d.sd),kb=LabLib.optNum(d.kb),gap=prn?LabLib.optNum(d.gap):null;
  if(prn&&d.gap.trim()!==""&&(gap==null||!Number.isInteger(gap)||gap<1||gap>48))return warn(T("Aralık 1 ile 48 saat arasında bir tam sayı olmalı"),"#mgap");
  const sb=d.k.trim()!==""&&(k==null||k<0||k>99999)?"#mk":d.p.trim()!==""&&(p==null||p<=0||p>100)?"#mp":d.kb.trim()!==""&&(kb==null||kb<=0||kb>99999)?"#mkb":"";
  if(sb)return warn(T("Stok ve adetler sayı olmalı"),sb);
  if(d.mc.trim()!==""&&(c==null||!Number.isInteger(c)||c<1||c>365))return warn(T("Gün sayısı 1 ile 365 arasında bir tam sayı olmalı"),"#mc");
  if(d.iv.trim()!==""&&(iv==null||!Number.isInteger(iv)||iv<2||iv>60))return warn(T("Aralık 2 ile 60 arasında bir tam sayı olmalı"),"#miv");
  if(d.sd.trim()!==""&&(sd==null||!Number.isInteger(sd)||sd<1||sd>90))return warn(T("Stok uyarısı 1 ile 90 arasında bir gün sayısı olmalı"),"#msd");
  const today=calKey(),q={};
  if(iv&&d.ia>today)return warn(T("İlk doz günü bugünden sonra olamaz"),"#mia");
  for(let i=0;!prn&&i<d.t.length;i++){
    const a=d.q[i],pa=LabLib.optNum(a.p);
    if(a.p.trim()!==""&&(pa==null||pa<=0||pa>100))return warn(T("Saatteki adet 0'dan büyük bir sayı olmalı"),"#mpa"+i);
    if(timeOk(d.t[i])&&(a.d.trim()||pa!=null))q[d.t[i]]={...(a.d.trim()&&{d:a.d.trim()}),...(pa!=null&&{p:pa})};
  }
  if(!d.on&&d.ou&&d.ou<=today)return warn(T("Ara verme bitiş günü bugünden sonra olmalı"),"#mou");
  if(d.e&&d.e!==d.e0&&d.e<today)return warn(T("Bitiş günü bugünden önce olamaz"),"#me");
  const same=d.n.trim().toLocaleLowerCase("tr");
  if(!force&&!d.id&&!d.cp&&S.meds.some(m=>m.n.toLocaleLowerCase("tr")===same))return confirmSheet({title:T`${d.n.trim()} zaten var. Yine de eklensin mi?`,ok:T("Ekle")}).then(ok=>{if(ok)medSave(true)});
  const o={id:d.id,n:d.n.trim(),d:d.d.trim(),t:times,q,w:d.w.length===7||iv||prn?undefined:d.w.slice().sort(),...(prn&&{prn,...(gap&&{gap})}),on:d.on!==false,...(d.bp?{bp:true}:{}),...(d.fed?{fed:d.fed}:{}),...(sd?{sd}:{}),...(kb?{kb}:{}),...(!d.on&&d.ou?{ou:d.ou}:{})};
  if(iv){o.iv=iv;o.ia=d.ia||today}
  if(k!=null)o.k=k;if(p!=null)o.p=p;
  if(c!=null){o.s=today;o.e=MedLib.addDay(o.s,c-1)}else{if(d.s||!d.id)o.s=d.s||today;if(d.e)o.e=d.e}
  const ts=MedLib.sinceFor(d.t0,times,d.ts,today,medNowHM());if(ts)o.ts=ts;
  const was=S.meds.find(m=>m.id===o.id),gone=d.t0.filter(s=>!times.includes(s)),added=times.filter(s=>!d.t0.includes(s));
  gone.forEach((s,i)=>{if(added[i]&&S.medLog.some(r=>r.m===o.id&&r.day===today&&r.slot===s))o.ts={...o.ts,[added[i]]:MedLib.addDay(today,1)}});
  MedLib.revise(was,o,today);
  const dropped=was?MedLib.keepToday(was,o,today):[],todayNew=added.filter(s=>o.ts?.[s]!==MedLib.addDay(today,1));
  const before=S.meds.slice(),shown=S.settings.medShowName;
  if(!o.id)o.id=MedLib.freeId(new Set(S.meds.map(m=>m.id)));
  S.meds=MedLib.cleanMeds(S.meds.filter(m=>m.id!==o.id).concat([o]).sort((a,b)=>a.id-b.id));
  S.medLog=MedLib.cleanLog(S.medLog,S.meds);
  S.settings.medShowName=d.sh===true;
  if(!commit(()=>{S.meds=before;S.settings.medShowName=shown}))return;
  medClose();render();medResched();
  const undo=()=>{const cur=[S.meds,S.settings.medShowName];[S.meds,S.settings.medShowName]=[before,shown];if(commit(()=>{[S.meds,S.settings.medShowName]=cur})){render();medResched()}};
  const pl=(a,one,many)=>a.length>1?many:one;
  toast(dropped.length?`İlaç kaydedildi. Eski ${dropped.join(", ")} ${pl(dropped,"saati","saatleri")} bugün de çalar, yarından kalkar.${added.length?` Yeni ${pl(added,"saat","saatler")} ${todayNew.length?"bugün":"yarın"} başlar.`:""}`:T("İlaç kaydedildi"),was?undo:undefined);
}
function medBoxAdd(id){
  const m=S.meds.find(x=>x.id===id);if(!m||!m.kb)return;
  const prev=m.k;m.k=Math.min(99999,Math.round(((m.k||0)+m.kb)*100)/100);
  if(!commit(()=>{m.k=prev}))return;
  render();medResched();toast(T`${m.n}: kutu eklendi`,()=>{const cur=m.k;m.k=prev;if(commit(()=>{m.k=cur})){render();medResched()}});
}
function medResume(id){
  const m=S.meds.find(x=>x.id===id);if(!m)return;
  const before=S.meds.slice(),o={...m,on:true};delete o.ou;
  MedLib.revise(m,o,calKey());
  S.meds=MedLib.cleanMeds(S.meds.map(x=>x.id===id?o:x));
  if(!commit(()=>{S.meds=before}))return;
  render();medResched();toast(T`${m.n} tekrar açıldı`,()=>{const cur=S.meds;S.meds=before;if(commit(()=>{S.meds=cur})){render();medResched()}});
}
const medUndoToast=(msg,res)=>toast(msg,()=>{const sn=Meds.snapshot();res.undo();if(commit(()=>Meds.rollback(sn))){render();medResched()}});
function medMark(mid,slot,st,force,day=calKey()){
  const isToday=day===calKey();
  /* A dose tapped on Today (also yesterday's unmarked one) was taken now; on the Meds screen's past-day list the user sets the time. */
  const live=isToday||tab==="today";
  if(st==="t"&&!force&&live){
    const r=MedLib.recentTaken(S.medLog,mid,day,slot,Date.now());
    if(r){confirmSheet({title:T("Yine de kaydedilsin mi?"),body:MedLib.recentText(r,S.meds.find(x=>x.id===mid)?.n),ok:T("Evet, kaydet"),no:T("Hayır, kaydetme")}).then(yes=>yes?medMark(mid,slot,st,true,day):toast(T(MedLib.NOT_SAVED)));return}
  }
  const at=st==="t"&&live?medNowHM():undefined,res=MedLib.mark(S,mid,day,slot,st,at,calKey());
  if(!res)return;
  if(!commit(res.undo))return;
  render();medResched();if(isToday&&(st==="t"||st==="s")&&typeof alarmSnoozeCancel==="function")alarmSnoozeCancel();
  const m=S.meds.find(x=>x.id===mid);
  if(st==="t"&&!live)medAtSheet(mid,slot,day);
  medUndoToast(st==="t"?(isToday||!at?T`${m.n} alındı olarak kaydedildi`:`${m.n} alındı olarak kaydedildi, saat ${at}. Başka saatse İlaçlar ekranında düzelt`):st==="s"?T`${m.n} atlandı`:T("Kayıt geri alındı"),res);
}
function medTakeAll(slot,force){
  const t=calKey(),ds=MedLib.dosesOn(S.meds,t).filter(d=>d.slot===slot&&!MedLib.statusOf(S.medLog,d.m.id,t,slot));
  if(ds.length<2)return;
  if(!force){
    const [d,r]=ds.map(d=>[d,MedLib.recentTaken(S.medLog,d.m.id,t,slot,Date.now())]).find(x=>x[1])||[];
    if(r){confirmSheet({title:T("Yine de kaydedilsin mi?"),body:MedLib.recentText(r,d.m.n),ok:T("Evet, kaydet"),no:T("Hayır, kaydetme")}).then(yes=>yes?medTakeAll(slot,true):toast(T(MedLib.NOT_SAVED)));return}
  }
  const at=medNowHM(),rs=ds.map(d=>MedLib.mark(S,d.m.id,t,slot,"t",at,t)).filter(Boolean);
  if(!rs.length)return;
  const undo=()=>rs.slice().reverse().forEach(x=>x.undo());
  if(!commit(undo))return;
  render();medResched();if(typeof alarmSnoozeCancel==="function")alarmSnoozeCancel();
  medUndoToast(T`${rs.length} ilaç alındı olarak kaydedildi`,{undo});
}
function medAtSheet(mid,slot,day){
  const r=S.medLog.find(x=>x.m===mid&&x.day===day&&x.slot===slot&&x.st==="t"),m=S.meds.find(x=>x.id===mid);
  if(!r||!m)return;
  openSheet(`<h3>${T("Alınan saati düzenle")}</h3><p class="mut sm">${esc(T`${m.n}, ${slot} dozu, ${fd(day)}`)}</p>
  <label class="lbl" for="mat">${T("Alınan saat")}</label><input class="in" type="time" id="mat" value="${r.at||slot}"><div class="ferr" id="matw" role="alert"></div>
  <div class="btns"><button class="btn" data-md="atsave:${mid}:${slot}:${day}">${T("Kaydet")}</button><button class="btn ghost" data-md="close">${T("Vazgeç")}</button></div>`);
}
function medAtSave(mid,slot,day){
  const v=document.getElementById("mat").value;
  if(!timeOk(v)){document.getElementById("matw").textContent=T("Saati yaz, örneğin 08:30");return}
  const res=MedLib.mark(S,mid,day,slot,"t",v);
  if(!res||!commit(res.undo))return;
  closeSheet();render();medResched();medUndoToast(T("Alınan saat güncellendi"),res);
}

/* Taken/skipped taps from the notification buttons (quickui.js calls this). Returns the taken and skipped names, the taps that fit no dose,
   the double-dose notes (the same guard as the buttons, against the tap moment) and one undo for all of them. */
function medIngest(items){
  const took=[],skip=[],dbl=[],undo=[];let miss=0;
  for(const i of items){
    /* Checked against that day's doses: a time moved today still rings today (keepToday), and its tap must not be dropped. */
    const m=S.meds.find(x=>x.id===i.m),day=timeOk(i.s)&&MedLib.dayForTap(i.s,i.t);
    if(!m||!day||!MedLib.dosesOn(S.meds,day).some(d=>d.m.id===m.id&&d.slot===i.s)){miss++;continue}
    if(MedLib.statusOf(S.medLog,m.id,day,i.s))continue;
    const r=!i.k&&MedLib.recentTaken(S.medLog,m.id,day,i.s,i.t),res=MedLib.mark(S,m.id,day,i.s,i.k?"s":"t",MedLib.hm(new Date(i.t)),MedLib.key(new Date(i.t)));
    if(!res)continue;
    undo.push(res);(i.k?skip:took).push(`${m.n} (${i.s})`);
    if(r)dbl.push(MedLib.recentText(r,m.n));
  }
  return {n:undo.length,took,skip,miss,dbl,undo:()=>undo.slice().reverse().forEach(r=>r.undo())};
}

/* A tap on another dose button right after a marking is the same finger landing on the row that moved up under it, not a decision. */
const MED_TAP_GAP=700;
window.medTapAt=0;
window.medTapKey="";
document.addEventListener("click",ev=>{
  const el=ev.target.closest("[data-md]");if(!el)return;
  const [a,...r]=el.dataset.md.split(":");
  if(["take","skip","takeall","at","prn"].includes(a)){
    const t=Date.now();if(t-window.medTapAt<MED_TAP_GAP&&el.dataset.md!==window.medTapKey)return;
    if(a!=="at"){window.medTapAt=t;window.medTapKey=el.dataset.md}
  }
  if(a==="toggle")medToggle();
  else if(a==="near")medNearSheet();
  else if(a==="nearsave")medNearSave();
  else if(a==="nearclear")medNearSet("",T("Numara silindi"));
  else if(a==="nearclose")closeSheet();
  else if(a==="nearsend")medNearSend();
  else if(a==="locktest"){const w=MW();if(!w)return toast(T("Yalnızca telefondaki uygulamada çalışır"));w.test().then(()=>toast(T("15 saniye sonra alarm çalacak: telefonu kilitle"))).catch(()=>toast(T("Test kurulamadı")))}
  else if(a==="realtest")medRealTest();
  else if(a==="testyes"||a==="testno"){medTestAt=0;render();if(a==="testyes")toast(T("İlaç alarmın çalışıyor"));else if(oemXiaomi())sheetOem();else pmRefresh().then(pmSheet)}
  else if(a==="wakelog")medWakeLog();
  else if(a==="wset"){if(r[0]==="autostart")openDH("openAutostart");else MW()?.settings({to:r[0],id:r[1]}).catch(()=>toast(T("Ayar ekranı açılamadı")))}
  else if(a==="wcopy")(navigator.clipboard?navigator.clipboard.writeText(medWakeText):Promise.reject()).then(()=>toast(T("Kayıt panoya kopyalandı")),()=>{const s=getSelection(),g=document.createRange(),b=document.getElementById("wlog");if(b){g.selectNodeContents(b);s.removeAllRanges();s.addRange(g)}toast(T("Kopyalanamadı: metni seçtim, uzun basıp kopyala"))});
  else if(a==="wclear")MW()?.clearLog().then(medWakeLog,()=>toast(T("Temizlenemedi")));
  else if(a==="shown"){S.settings.medShowName=el.checked;save();render();medResched()}
  else if(a==="ramgo")medRamGo(+r[0]);
  else if(a==="ramback")medRamUndo(+r[0]);
  else if(a==="ramredo")medRamRedo(+r[0]);
  else if(a==="logok"){S.settings.medLogWarn=true;save();render()}
  else if(a==="ramno"){S.settings.ramMedsNo=true;save();render()}
  else if(a==="new")medOpen(0);
  else if(a==="edit")medOpen(+r[0]);
  else if(a==="close")medClose();
  else if(a==="save")medSave();
  else if(a==="del"){
    const id=medDraft?.id,m=S.meds.find(x=>x.id===id);if(!m)return;
    confirmSheet({title:T`${m.n} silinsin mi?`,body:T`${m.n} ve kayıtları silinecek. Geçmişi korumak için düzenlemede 'Hatırlatma açık'ı kapatabilirsin.`,ok:T("Sil"),danger:true}).then(ok=>{
      if(!ok)return;
      /* The Ramadan shift records go too: freeId hands this number to the next new medication. */
      const st=S.settings,dl=S.medLog.filter(x=>x.m===id),keep=()=>[S.meds,S.medLog,st.ramMeds,st.ramMedsRef],put=v=>{[S.meds,S.medLog,st.ramMeds,st.ramMedsRef]=v},was=keep();
      const {[id]:r0,...ram}=st.ramMeds,{[id]:f0,...ref}=st.ramMedsRef;
      const meds=S.meds.filter(x=>x.id!==id);put([meds,MedLib.cleanLog(S.medLog,meds),ram,ref]);
      if(!commit(()=>put(was)))return;
      medClose();render();medResched();
      toast(T("İlaç silindi"),()=>{
        if(S.meds.some(x=>x.id===id))return toast(T("Geri alınamadı: bu ilacın yerine yeni bir ilaç eklendi"));
        const cur=keep(),meds=MedLib.cleanMeds(S.meds.concat([m]).sort((a,b)=>a.id-b.id));
        put([meds,MedLib.cleanLog(S.medLog.concat(dl),meds),r0?{...st.ramMeds,[id]:r0}:st.ramMeds,f0?{...st.ramMedsRef,[id]:f0}:st.ramMedsRef]);
        if(commit(()=>put(cur))){render();medResched()}
      },true);
    });
  }
  else if(a==="addtime"){medCollect();if(medDraft.t.length<MedLib.MAXT){medDraft.t.push("");medDraft.q.push({d:"",p:""});medRender();document.getElementById("mt"+(medDraft.t.length-1)).focus()}}
  else if(a==="rmtime"){medCollect();medDraft.t.splice(+r[0],1);medDraft.q.splice(+r[0],1);medRender();if(document.activeElement?.id==="sht")document.getElementById("mt"+Math.min(+r[0],medDraft.t.length-1)).focus()}
  else if(a==="fq"){medCollect();const d=medDraft;d.fq=r[0];if(r[0]!=="n")d.iv="";if(r[0]==="d")d.w=ALL_DAYS.slice();medRender()}
  else if(a==="wd"){const w=+r[0],i=medDraft.w.indexOf(w);if(i>=0)medDraft.w.splice(i,1);else medDraft.w.push(w);el.setAttribute("aria-pressed",String(i<0))}
  else if(a==="takeall")medTakeAll(r[0]+":"+r[1]);
  else if(a==="take")medMark(+r[0],r[1]+":"+r[2],"t",false,r[3]);
  else if(a==="skip")medMark(+r[0],r[1]+":"+r[2],"s",false,r[3]);
  else if(a==="clear")medMark(+r[0],r[1]+":"+r[2],null,false,r[3]);
  else if(a==="at")medAtSheet(+r[0],r[1]+":"+r[2],r[3]);
  else if(a==="atsave")medAtSave(+r[0],r[1]+":"+r[2],r[3]);
  else if(a==="resume")medResume(+r[0]);
  else if(a==="prn")medPrn(+r[0]);
  else if(a==="boxadd")medBoxAdd(+r[0]);
  else if(a==="box"){
    medCollect();const kb=LabLib.optNum(medDraft.kb);
    if(!(kb>0&&kb<=99999))return medWarn(T("Önce bir kutuda kaç tane olduğunu yaz"),"#mkb");
    medDraft.k=medNum(Math.min(99999,Math.round(((LabLib.optNum(medDraft.k)||0)+kb)*100)/100));medRender();
  }
  else if(a==="fed"){medCollect();medDraft.fed=medDraft.fed===r[0]?"":r[0];medRender()}
  else if(a==="dup"){if(S.meds.length>=MedLib.MAXM)return medWarn(MED_FULL);medCollect();Object.assign(medDraft,{id:0,k:"",mc:"",s:undefined,e:undefined,ts:undefined,t0:[],ia:undefined,ou:"",on:true,cp:true});medRender()}
  else if(a==="dprev"){const d=MedLib.addDay(medViewDay(),-1);if(d<calOff(-MED_BACK))return toast(T("Daha eski güne gidilemez"));medDay=d;render()}
  else if(a==="dnext"){const d=MedLib.addDay(medViewDay(),1);medDay=d<calKey()?d:"";render()}
  else if(a==="dtoday"){medDay="";render()}
  else if(a==="dday"){medDay=r[0]<calKey()?r[0]:"";render();document.getElementById("mdoses")?.scrollIntoView?.({block:"start"})}
});
/* render() rewrites the view: after a tap the focus stays on the same button, or the one now in its place, instead of falling back to the top. */
let medFocus=null;
document.addEventListener("click",ev=>{const el=ev.target.closest?.("#view [data-md]");medFocus=el&&{k:el.dataset.md,i:[...document.querySelectorAll("#view [data-md]")].indexOf(el),el}},true);
document.addEventListener("click",()=>{
  const f=medFocus;medFocus=null;
  if(!f||f.el.isConnected||document.activeElement&&document.activeElement!==document.body)return;
  const all=[...document.querySelectorAll("#view [data-md]")].filter(b=>!b.disabled);
  (all.find(b=>b.dataset.md===f.k)||all[Math.min(f.i,all.length-1)])?.focus({preventScroll:true});
});
