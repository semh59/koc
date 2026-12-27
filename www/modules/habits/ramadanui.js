"use strict";
/* Ramadan mode: the Today card (countdown to iftar or sahur), the Settings row, the place (GPS or a province list) and the comparison with the Diyanet table. The clock logic is in ramadanlib.js.
   The times are calculated on the phone from the place; the place stays on the phone. "Doğrula" (user tap only) downloads the table of the nearest provincial centre
   (ezanvakti.emushaf.net, only that district number is sent) and the card says whether the calculation agreed with it. Medication times and the water goal change only when the user approves a suggestion
   (the meds screen applies and undoes the shift). The mode is closed by the same risk brake as fasting. */
const RAM_LS="nw_ram",RAM_API="https://ezanvakti.emushaf.net/";
let ramCache,ramBusy=false;
const ramGet=()=>{
  if(ramCache===undefined){try{ramCache=RamadanLib.clean(JSON.parse(lsGet(RAM_LS)))}catch{ramCache=null}}
  return ramCache;
};
const ramSrc=()=>S.settings.ramLat?RamadanLib.source({lat:S.settings.ramLat,lon:S.settings.ramLon},ramGet(),Date.now()):null;
/* Single UTC+3 day key for all Ramadan state (skip, countdown, table expiry, reminders), independent of dayStart or phone timezone. */
const ramToday=()=>RamadanLib.tr(Date.now()).day;
/* "Bugün tutmuyorum": that one day has no times, so nothing shifts, nothing is suggested and no reminder is set for it. */
const ramSkipped=day=>S.settings.ramSkip===day;
/* [imsak, iftar] of a day while the mode is on and the brake is open, else null. */
function ramDay(day){const src=S.settings.ramOn&&!risk().block&&!ramSkipped(day)?ramSrc():null;return src?src.get(day):null}
/* RamadanLib.now for today while the mode is on; kind "iftar" means the daytime fast is running. */
const ramNow=()=>{const src=S.settings.ramOn&&!risk().block&&!ramSkipped(ramToday())?ramSrc():null;return src&&RamadanLib.now(src.get,Date.now())};
/* A daytime reminder time t on a day: water in the fast moves after iftar (all of it moves with the spread switch), the motion reminder waits for iftar (kind "water" with k, or "move"). */
function ramShift(day,t,kind,k){const d=ramDay(day);return d?RamadanLib.shift(d,kind,t,k,S.settings.ramWater):t}
/* Epoch ms of today's imsak and iftar while the mode runs: the widget works the countdown out itself, also when the app stays closed. */
const ramFastWindow=()=>{const n=ramNow();if(!n)return null;const day=ramToday();return [RamadanLib.dayAt(day,n.imsak),RamadanLib.dayAt(day,n.iftar)]};
const ramAge=at=>{const d=Math.floor((Date.now()-at)/864e5);return d<1?"bugün":`${d} gün önce`};
const ramPerHour=n=>Math.round(S.settings.waterMl/(RamadanLib.nightMin([n.imsak,n.iftar])/60)/10)*10;
const ramFastNote=()=>ramNow()?.kind==="iftar"?`<p class="hint">${T("Oruçluyken baş dönmesi olursa bırak, hekimine danış.")}</p>`:"";
function ramWaterNote(){
  const n=ramNow();if(!n)return "";
  const t=[n.kind==="iftar"?"Oruç saatinde su içilmiyor.":"",S.settings.ramWater?`Su planın iftar ile sahur arası: saatte yaklaşık ${ramPerHour(n)} ml; su hatırlatmaları da akşama alındı.`:""].filter(Boolean);
  return t.length?`<p class="pt-2 hint">${t.join(" ")}</p>`:"";
}
const ramPlace=(lat,lon)=>{
  const st=S.settings,i=RamadanLib.nearest(lat,lon).i;
  st.ramLat=Math.round(lat*100)/100;st.ramLon=Math.round(lon*100)/100;st.ramName=RamadanLib.CITIES[i][0];
  save();render();scheduleReminders().then(setNotif);
};
/* Compares the calculation with the table of the nearest provincial centre. Only on the user's own tap: the app sends nothing by itself. */
async function ramVerify(){
  const st=S.settings;
  if(!st.ramOn||!st.ramLat||ramBusy||risk().block)return;
  ramBusy=true;render();
  try{
    const i=RamadanLib.nearest(st.ramLat,st.ramLon).i,r=await NetLog.fetch("ram",RAM_API+"vakitler/"+RamadanLib.CITIES[i][3]);
    if(!r.ok)throw new Error("http");
    const v=RamadanLib.verify(i,RamadanLib.parse(await r.json()),Date.now());
    if(!v)throw new Error("empty");
    ramCache=v;lsSet(RAM_LS,JSON.stringify(v));
    scheduleReminders().then(setNotif);
  }catch{const at=ramSrc()?.at;toast("Doğrulanamadı, internete bağlanınca tekrar dene"+(at?`. Son doğrulama ${ramAge(at)}.`:""))}
  finally{ramBusy=false;render()}
}
function ramLocate(){
  if(!navigator.geolocation)return toast("Konum bu cihazda alınamıyor; listeden il seç");
  toast("Konum alınıyor…");
  navigator.geolocation.getCurrentPosition(
    p=>{
      const {latitude:la,longitude:lo}=p.coords;
      if(!RamadanLib.inTurkey(la,lo))return toast("Konumun Türkiye dışında görünüyor; listeden il seç");
      ramPlace(la,lo);ramVerify();
    },
    e=>toast(e?.code===1?"Konum izni verilmedi; telefon ayarlarından aç ya da listeden il seç":"Konum şu an alınamadı; biraz sonra tekrar dene ya da listeden il seç"),
    {enableHighAccuracy:false,timeout:20000,maximumAge:36e5});
}
/* Reminder list for scheduleReminders: [] unless the mode and the matching switches are on and the brake is open. */
function ramReminders(now,lead,days){
  const st=S.settings,src=ramSrc();
  if(!st.ramOn||!src||risk().block||!(st.ramSahur||st.ramIftar))return [];
  const calcFrom=src.mode==="calc"?"0000-00-00":src.mode==="table"?RamadanLib.addDay(src.end,1):undefined;
  return RamadanLib.reminders(day=>ramSkipped(day)?null:src.get(day),{sahur:st.ramSahur,iftar:st.ramIftar},now,lead,days,calcFrom);
}
const ramBtn=(a,t)=>`<button class="chip" data-ram="${a}">${t}</button>`;
function ramadanTodo(){
  const st=S.settings;if(!st.ramOn)return [];
  const r=risk(),hard=r.hard.length,ic=Icons.svg("fast");
  if(r.block)return [`<div class="row"><span>${ic} ${T("Ramazan modu")}<small class="mut sm">${esc((hard?r.hard:r.soft).join(". "))}. ${T(hard?"Oruç önerilmez, hekimine danış; saatler gösterilmiyor.":"Oruç öncesi hekimine danış.")}</small></span>${hard?"":`<button class="chip" data-act="riskok">${T("Hekimime danıştım")}</button>`}</div>`];
  const rows=[],today=ramToday(),src=ramSrc(),n=src&&RamadanLib.now(src.get,Date.now()),skip=ramSkipped(today);
  if(skip)return [`<div class="row"><span>${ic} ${T("Bugün oruç tutmuyorsun")}<small class="mut sm">${T("Bugün için saat kaydırma ve öneri yok. Yarın kendiliğinden geri gelir.")}</small></span>${ramBtn("unskip",T("Geri al"))}</div>`];
  if(!src)rows.push(`<div class="row"><span>${ic} ${T("Ramazan modu")}<small class="mut sm">${T("Önce yerini belirle")}</small></span>${ramBtn("gps",T("Konumumu kullan"))}</div>`);
  else if(!n)rows.push(`<div class="row"><span>${ic} Ramazan modu<small class="mut sm">Bu yer için saat hesaplanamadı</small></span>${ramBtn("place","İl seç")}</div>`);
  else{
    const left=src.end?Algo.dayNum(src.end)-Algo.dayNum(today):0,age=src.at?` · son doğrulama ${ramAge(src.at)}`:"";
    const note={verified:`Diyanet tablosuyla doğrulandı (fark en çok ${src.max} dk)${age}`,
      table:(left<0?"Diyanet tablosu bitti; saatler hesaplandı, resmî takvimle karşılaştır":left<=3?`Diyanet tablosu ${left?left+" gün sonra":"bugün"} bitiyor, sonrası hesaplanır; yenilemek için Doğrula'ya dokun`:"Hesap tablodan saptı; il merkezinin Diyanet tablosu gösteriliyor")+age,
      calc:`Hesaplandı, internetle doğrulanmadı${age}`}[src.mode];
    rows.push(`<div class="row"><span>${ic} <b class="num">${n.text}</b><small class="mut sm num">${n.kind==="night"?"":`İmsak ${n.imsak} · İftar ${n.iftar} · `}${esc(st.ramName)} civarı · ${note}, yaklaşık</small>${n.long?`<small class="mut sm">Gündüz bu yıl uzun; hekimine danış.</small>`:""}</span>${src.mode==="verified"?"":ramBtn("verify",ramBusy?"…":"Doğrula")}</div>`);
    rows.push(`<div class="row"><span>${ic} Bugün oruç tutmuyor musun?<small class="mut sm">Bugün saat kaydırma ve önerileri atlarım.</small></span>${ramBtn("skip","Bugün tutmuyorum")}</div>`);
    if(!st.ramSahur&&!st.ramIftar&&!st.ramRemNo)rows.push(`<div class="row"><span>${Icons.svg("bell")} Sahur ve iftar hatırlatması<small class="mut sm">Sahurdan 45 dk, iftardan 5 dk önce haber vereyim mi?</small></span>${ramBtn("rem","Aç")}${ramBtn("remno","Gerek yok")}</div>`);
  }
  if(src&&n&&!st.ramWater)rows.push(`<div class="row"><span>${Icons.svg("water")} Su hedefini iftar ile sahur arasına yay<small class="mut sm">Hedefin (${fmt(st.waterMl/1000,1)} L) aynı kalır; iftardan sahura saatte yaklaşık ${ramPerHour(n)} ml yeter.</small></span>${ramBtn("water","Yay")}</div>`);
  if(st.ramFrom&&(RamadanLib.bayram(st.ramFrom,Date.now())||Algo.dayNum(today)-Algo.dayNum(st.ramFrom)>=31))rows.push(`<div class="row"><span>Ramazan bitmiş olabilir<small class="mut sm">Takvim hesabına göre bayram başlamış olabilir; resmî takvimle bir gün fark çıkabilir. Bitince modu kapat; ilaç saatlerini kaydırdıysan eski saatlere dönmeyi önereceğim.</small></span><button class="chip" data-ram="off">Modu kapat</button></div>`);
  return rows;
}
function ramadanSettingsHtml(){
  const st=S.settings,hard=risk().hard.length;
  const extra=`<button class="btn ghost" data-ram="gps">${T("Konumumu kullan")}</button><button class="btn ghost" data-ram="place">${st.ramName?T`${esc(st.ramName)} civarı · il seç`:T("İl seç")}</button>
    ${st.ramLat?`<button class="btn ghost" data-ram="forget">${T("Konumu sil")}</button>`:""}
    ${swRow('data-ram="water"',st.ramWater,T("Su hedefini iftar ile sahur arasına yay (hedef aynı kalır)"))}
    ${swRow('data-ram="sahur"',st.ramSahur,T("Sahur hatırlat (imsaktan 45 dk önce)"))}${swRow('data-ram="iftar"',st.ramIftar,T("İftar hatırlat (5 dk önce)"))}
    <p class="hint">${T("İlaç saatlerini hekimine sormadan değiştirme. NeoWell oruç tutmayı önermez; tutan kişi için saat bilgisi verir.")}</p>`;
  return modRow('data-ram="toggle"',st.ramOn,T("Ramazan modu"),hard?T("Sana uygun olmayabilir; kapalı."):T("İmsak ve iftar saatlerini gösterir."),"hlpram",
    T("Saatleri telefonda, bulunduğun yerden hesaplar; konumun telefonda kalır ve yalnız sen dokununca alınır (yaklaşık 1 km'ye yuvarlanır). Doğrula'ya dokunursan en yakın il merkezinin Diyanet tablosu internetten alınır ve hesapla karşılaştırılır; yalnız o ilçenin numarası gider. Yaklaşık bilgidir, resmî takvimle karşılaştır. Ramazan'ın başlangıcını ve bitişini sen açıp kapatırsın."),extra);
}
function ramInfo(){
  openSheet(`<h3>${T("Ramazan modu")}</h3><div class="banner"><b>${T("Oruç herkes için uygun değildir.")}</b><p>${T("Hamilelik, emzirme, diyabet, ilaç kullanımı, yeme düzeni sorunu ya da düşük kilo varsa önce hekimine danış. Baş dönmesi, halsizlik ya da çarpıntı olursa orucu bırak ve hekimine danış. İlaç saatlerini hekimine sormadan değiştirme.")}</p></div>
  <p class="hint">${T("NeoWell oruç tutmayı önermez; tutan kişi için saat bilgisi verir.")} ${T(MED_NOTE)}</p>${swRow('id="ric"',false,T("Okudum; bu durumlar bende yok ya da hekimime danıştım"))}<button class="btn" data-ram="infook">${T("Ramazan modunu aç")}</button>`);
}
function ramToggle(){
  const st=S.settings;
  if(st.ramOn){st.ramOn=false;st.ramFrom="";st.ramWater=false;st.ramMedsNo=false;save();render();scheduleReminders().then(setNotif);return}
  if(risk().hard.length)return toast(T("Bu mod senin için kapalı; oruç önerilmez, hekimine danış"));
  if(!st.fastInfoOk)return ramInfo();
  ramOpen();
}
function ramOpen(){
  const st=S.settings;st.ramOn=true;st.ramFrom=ramToday();st.ramWater=false;st.ramMedsNo=false;st.ramRemNo=false;st.ramSkip="";st.ramMedsRef={};save();render();
  if(!st.ramLat)ramLocate();
}
function ramPickIl(){
  openSheet(`<h3>${T("Hangi ildesin?")}</h3><input class="in" id="ramq" type="search" aria-label="${T("İl ara")}" placeholder="${T("İl ara")}" autocomplete="off" autofocus>
  <div id="ramlist" class="plist">${RamadanLib.CITIES.map((c,i)=>`<button class="prow" data-ram="il:${i}"><span class="grow"><b>${esc(c[0])}</b></span></button>`).join("")}</div>
  <button class="mt-2 btn ghost" data-ram="close">${T("Vazgeç")}</button>`);
}
document.addEventListener("input",ev=>{
  if(ev.target.id!=="ramq")return;
  const q=ev.target.value.toLocaleLowerCase("tr");
  document.querySelectorAll("#ramlist .prow").forEach(b=>{b.hidden=!b.textContent.toLocaleLowerCase("tr").includes(q)});
});
document.addEventListener("click",ev=>{
  const el=ev.target.closest("[data-ram]");if(!el)return;
  const [a,arg]=el.dataset.ram.split(":"),st=S.settings;
  if(a==="toggle")ramToggle();
  else if(a==="infook"){if(!$("#ric").checked)return toast("Önce kutuyu işaretle");st.fastInfoOk=true;closeSheet();ramOpen()}
  else if(a==="gps")ramLocate();
  else if(a==="place")ramPickIl();
  else if(a==="il"){const c=RamadanLib.CITIES[+arg];if(c){closeSheet();ramPlace(c[1],c[2])}}
  else if(a==="verify")ramVerify();
  else if(a==="forget"){st.ramLat=0;st.ramLon=0;st.ramName="";lsDel(RAM_LS);ramCache=null;save();render();scheduleReminders().then(setNotif)}
  else if(a==="off")ramToggle();
  else if(a==="water"){st.ramWater=!st.ramWater;save();render();scheduleReminders().then(setNotif)}
  else if(a==="rem"){st.ramSahur=true;st.ramIftar=true;save();render();scheduleReminders().then(setNotif);toast("Sahur ve iftar hatırlatması açık")}
  else if(a==="remno"){st.ramRemNo=true;save();render()}
  else if(a==="skip"||a==="unskip"){st.ramSkip=a==="skip"?ramToday():"";save();render();scheduleReminders().then(setNotif)}
  else if(a==="sahur"||a==="iftar"){st[a==="sahur"?"ramSahur":"ramIftar"]=!st[a==="sahur"?"ramSahur":"ramIftar"];save();render();scheduleReminders().then(setNotif)}
  else if(a==="close")closeSheet();
});
