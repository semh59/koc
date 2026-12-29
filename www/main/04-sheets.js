/* ---------- sheets and dialogs ---------- */
/* While a top layer (sheet or guide) is open the background is inert: Tab, touch and the screen reader do not reach behind it. */
const topLayer=()=>$("#alarm")&&!$("#alarm").hidden?$("#alarm"):!$("#cfm").hidden?$("#cfm"):$("#sheet").classList.contains("on")?$("#sheet"):$("#guide").hidden?null:$("#guide");
function trap(){const o=topLayer();for(const e of document.body.children)if(e.tagName!=="SCRIPT")e.inert=!!o&&e!==o&&!e.matches("#scrim,#toast")}
/* sheetEnd: called when a sheet that waits for a choice closes or is replaced by another sheet (a closed preview then counts as Cancel). */
let sheetFrom=null,sheetEnd=null;
const sheetDone=ok=>{const e=sheetEnd;sheetEnd=null;if(e)e(ok)};
function stopSheetMedia(){
  if(typeof FormCheckUI!=="undefined"&&typeof FormCheckUI.stop==="function"){
    try{FormCheckUI.stop()}catch(e){console.warn("FormCheckUI.stop:",e)}
  }
  if(typeof Ex3D!=="undefined"&&typeof Ex3D.stop==="function"){
    try{Ex3D.stop()}catch(e){console.warn("Ex3D.stop:",e)}
  }
}
function openSheet(html){
  if(typeof foodVoiceStop==="function")foodVoiceStop();
  stopSheetMedia();
  Units.reset();sheetDone(false);$("#toast").classList.remove("on");const s=$("#sheet");
  if(!s.classList.contains("on"))sheetFrom=document.activeElement;
  s.innerHTML=`<div class="grab"></div><button class="shx" data-shx aria-label="${T("Pencereyi kapat")}">${Icons.svg("x")}</button>${html}`;
  const h=s.querySelector("h3");
  if(h){h.id="sht";h.tabIndex=-1;s.setAttribute("aria-labelledby","sht")}else{s.removeAttribute("aria-labelledby");s.setAttribute("aria-label",T("Pencere"))}
  s.classList.add("on");$("#scrim").classList.add("on");trap();
  const f=s.querySelector("[autofocus]");if(f)setTimeout(()=>{const a=document.activeElement;if(f.isConnected&&!(a&&a!==f&&s.contains(a)&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))f.focus()},220);else(h||s).focus({preventScroll:true});
}
function closeSheet(){
  Units.reset();plStop();sheetDone(false);setPendingBarcode("");
  if(typeof foodVoiceStop==="function")foodVoiceStop();
  stopSheetMedia();
  const s=$("#sheet"),was=s.classList.contains("on"),f=sheetFrom;
  s.classList.remove("on");$("#scrim").classList.remove("on");s.innerHTML="";sheetFrom=null;trap();
  if(was&&f&&f.isConnected)f.focus({preventScroll:true});
}
/* Translates a raw Turkish source key only when it exists in the active (or English fallback) catalog, so already-translated strings never pollute T.missing(). */
const trText=s=>{
  if(typeof s!=="string"||!s||typeof T!=="function"||typeof T.lang!=="function"||T.lang()==="tr")return s;
  const k=s.replace(/\s+/g," ").trim(),lang=T.lang();
  const c=typeof T.catalog==="function"?T.catalog(lang):null;
  if(c&&Object.prototype.hasOwnProperty.call(c,k))return T(k);
  const en=lang!=="en"&&typeof T.catalog==="function"?T.catalog("en"):null;
  if(en&&Object.prototype.hasOwnProperty.call(en,k))return T(k);
  return s;
};
/* Confirmation dialog (instead of the browser's native one): Promise<boolean>, focus on Cancel, Escape and the back key cancel.
   In tests, window.__confirmAuto or a non-native window.confirm stub opens no dialog; the answer is given synchronously
   (the .then callback runs in the same step) and the stub receives the plain text. */
let cfmDone=null;
function confirmSheet({title,body="",ok="Tamam",no="Vazgeç",danger=false}){
  const tt=trText(title),tb=trText(body),msg=tb||tt,c=window.confirm;
  const auto=window.__confirmAuto||(typeof c==="function"&&!/\[native code\]/.test(Function.prototype.toString.call(c))&&c);
  if(auto){const v=!!auto(msg);return {then:f=>Promise.resolve(f?f(v):v)}}
  if(cfmDone)cfmDone(false);
  const d=$("#cfm"),from=document.activeElement;
  $("#cfmt").textContent=tt;$("#cfmb").textContent=tb;$("#cfmb").hidden=!tb;
  const y=d.querySelector('[data-cf="1"]'),n=d.querySelector('[data-cf="0"]');
  y.textContent=trText(ok);y.className=danger?"btn danger":"btn";n.textContent=trText(no);
  d.hidden=false;trap();n.focus();
  return new Promise(res=>{cfmDone=v=>{cfmDone=null;d.hidden=true;trap();if(from&&from.isConnected)from.focus({preventScroll:true});res(v)}});
}
/* Recent undoable actions, newest last: each "Geri al" tap takes back one, so a double tap on "+250 ml" is undone twice. */
/* A deleted entry stays undoable longer: a deletion is the one undo a slow or shaky hand needs time for. */
const UNDO_KEEP=10,UNDO_MS=10000,DEL_UNDO_MS=30000,TOAST_MS=6000,undoStack=[];
let toastSeq=0;
/* A second tap right after an undo is the same finger, not a decision: the chained undo wakes up after this pause. */
const UNDO_GAP=1200;
function toastShow(msg,undoable,del){
  $("#tmsg").textContent=msg;$("#tundo").hidden=!undoable;$("#tundo").disabled=false;toastSeq++;
  $("#toast").classList.add("on");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("#toast").classList.remove("on"),undoable?(del?DEL_UNDO_MS:UNDO_MS):TOAST_MS);
}
/* del: the undo of a deletion (DEL_UNDO_MS). */
function toast(msg,undo,del){
  let out=trText(msg);
  /* While saving fails, a following message such as "+250 ml" must not cover the error. */
  if(saveFail&&msg!==SAVE_FAIL)out=trText(SAVE_FAIL)+" "+out;
  if(undo!=null){undoStack.push({undo,msg:out,t:Date.now()});if(undoStack.length>UNDO_KEEP)undoStack.shift()}
  toastShow(out,undo!=null,del);
}
function undoLast(){
  const e=undoStack.pop();if(!e)return;
  const n=toastSeq,u=e.undo;
  if(typeof u==="function")u();else{const was=Log.find(x=>x.id===u);Log.remove(x=>x.id===u);save();render();if(was&&was.type==="water")scheduleReminders().then(setNotif)}
  if(toastSeq!==n)return;
  const next=undoStack[undoStack.length-1];
  if(next&&Date.now()-next.t<60000){toastShow(T`Geri alındı. Bir önceki: ${next.msg}`,true);const b=$("#tundo");b.disabled=true;setTimeout(()=>{if(toastSeq===n+1)b.disabled=false},UNDO_GAP)}else{undoStack.length=0;$("#toast").classList.remove("on")}
}
/* `sel` is the day an open record belongs to; on the Day screen an older day is preselected for new records. */
function dayOptions(inl,sel=tab==="day"&&logOff>0?keyOff(-logOff):""){
  const ks=Array.from({length:7},(_,i)=>dayKey(addDays(-i)));
  let o=ks.map((k,i)=>`<option value="${k}"${k===sel?" selected":""}>${i==0?T("Bugün"):i==1?T("Dün"):T.weekday(addDays(-i).getDay())+" "+fd(k)}</option>`).join("");
  if(sel&&!ks.includes(sel))o=`<option value="${sel}" selected>${fd(sel)}</option>`+o;
  const f=`<label class="lbl" for="fday">${T("Gün")}</label><select class="in" id="fday">${o}</select>`,b=!sel||sel===dayKey()?`<details class="acc"><summary>${T("Bugün")}</summary>${f}</details>`:f;
  return inl?`<div class="inl">${b}</div>`:b;
}
const fday=()=>($("#fday")||{}).value||dayKey();
/* The error stays right under the field, in place of what the toast would hide. */
const ferr=(id,msg)=>{$("#"+id).textContent=msg};
/* Inline error: the container is a live region, the field is marked invalid and takes focus. */
const fieldBad=(errId,inputId,msg)=>{ferr(errId,msg);const f=$("#"+inputId);if(f){f.setAttribute("aria-invalid","true");f.focus({preventScroll:true})}};
/* Day/month navigator: data-<attr>="1" back, "-1" forward; forward is disabled when there is none. */
const dayNav=(attr,label,last)=>`<div class="dnav"><button data-${attr}="1" aria-label="${T("Önceki gün")}">${Icons.svg("back")}</button><h2 aria-live="polite">${label}</h2><button data-${attr}="-1" aria-label="${T("Sonraki gün")}"${last?" disabled":""}>${Icons.svg("chev")}</button></div>`;
/* A collapsible section stays open across redraws: <details ${keepOpen(name)}>. toggle does not bubble, so it is listened for in the capture phase. */
const OPEN=new Set(),keepOpen=k=>`data-keep="${k}"${OPEN.has(k)?" open":""}`;
document.addEventListener("toggle",e=>{const k=e.target.dataset&&e.target.dataset.keep;if(k)e.target.open?OPEN.add(k):OPEN.delete(k)},true);
/* Empty state: icon, title, one sentence, at most one action. */
const emptyCard=(ic,title,text,btn="")=>`<div class="card empty">${Icons.svg(ic)}${title?`<b>${title}</b>`:""}<p class="mut sm">${text}</p>${btn}</div>`;

let weightOk=null;
function sheetWeight(){
  const m=weights(),ds=Object.keys(m).sort(),last=ds.length?dw(m[ds[ds.length-1]]):"";
  /* The last weigh-in comes prefilled; it is selected on focus and on the first tap so the typed number is not appended to the old one. */
  weightOk=null;openSheet(`<h3>${T("Kilo ekle")}</h3><div class="lbl"><span id="kul">${T`Kilo (${wlab()})`}</span> <button class="chip" data-tu="w" data-for="fv" data-lbl="kul" aria-label="${T("Birimi bu kayıt için değiştir")}">kg ⇄ lb</button></div><div class="kstep"><button class="chip" data-kd="-1" aria-label="${T`0,1 ${wlab()} azalt`}">−0,1</button><input class="in num" id="fv" inputmode="decimal" placeholder="${wlab()==="lb"?"185,4":"84,3"}" value="${last}" aria-describedby="kerr" autocomplete="off" autofocus onfocus="this.select()" onclick="if(!this.dataset.s){this.dataset.s=1;this.select()}"><button class="chip" data-kd="1" aria-label="${T`0,1 ${wlab()} artır`}">+0,1</button></div><div class="ferr" id="kerr" role="alert"></div>${dayOptions()}<div id="kwarn" role="alert"></div><button class="btn" data-go="weight">${T("Kaydet")}</button>`);
}
function weightStep(d){const f=$("#fv"),v=num(f.value),k=Units.wIn(v);if(k>=20&&k<=400)f.value=fmt(Math.round(v*10+d)/10)}
function goWeight(){
  const raw=$("#fv").value,v=unitVal($("#fv"),Units.wIn);
  $("#fv").removeAttribute("aria-invalid");
  /* If the selection is lost on the phone, "85" typed after "86,0" becomes 86.085; a scale gives at most 2 decimals. */
  if(!(v>=20&&v<=400)||/[.,]\d{3}/.test(raw))return fieldBad("kerr","fv",T`Kiloyu ${wlab()} olarak yaz, örneğin ${wlab()==="lb"?"185,4":"84,3"}`);
  const day=fday(),m=weights(),ds=Object.keys(m).filter(k=>k<day).sort(),prev=ds.length?m[ds[ds.length-1]]:null;
  /* A jump against a weigh-in older than two weeks is not a typo signal. */
  const fresh=prev!=null&&Algo.dayNum(day)-Algo.dayNum(ds[ds.length-1])<=14;
  const lb=prev==null&&wlab()==="kg"&&Algo.lbSuspect(v,S.settings.heightCm);
  if((lb||fresh&&Math.round(Math.abs(v-prev)*10)>=30)&&weightOk!==v){weightOk=v;$("#kerr").textContent="";$("#kwarn").innerHTML=`<div class="banner"><b>${lb?T`${fmt(v)} kg çok yüksek görünüyor`:T`${dwS(v-prev)} ${wlab()} fark var`}</b><p>${lb?T`Libre (lb) yazmış olabilirsin: ${fmt(v)} lb ≈ ${fmt(v*0.45359237)} kg. Doğruysa devam et.`:T`Son tartın ${dw(prev)} ${wlab()} idi. Yanlış yazmış olabilir misin?`}</p><button class="btn" data-go="weight">${T("Yine de kaydet")}</button></div>`;return}
  const e=add("weight",v,"",day);closeSheet();render();
  const hide=S.settings.hideNums;
  let msg=hide?T("Tartı kaydedildi"):T`${dw(v)} ${wlab()} kaydedildi`;
  if(prev!=null&&!hide)msg+=T`, öncekine göre ${dwS(v-prev)} ${wlab()}`;
  if(fastLossNow(weights()))msg+=T`. Kilon haftada %1'den hızlı düşüyor; hekimine danış`;
  toast(msg,e.id);
}
/* Yesterday's entry carries its own meal; favourites and templates have none, so the selected chip applies. */
function addFoods(items,day,msg,undo){
  const ids=items.map(s=>{const e=copyNutr(s,add("food",s.v,s.text,day));if(s.lo!=null){e.lo=s.lo;e.hi=s.hi}e.meal=LogLib.mealKey(s.meal)||(s.time?LogLib.mealOf(s):fmeal());return e.id});save();closeSheet();render();
  const kc=Math.round(items.reduce((a,s)=>a+(s.v||0),0));
  toast(kc>0&&!S.settings.hideNums?`${msg}, ${kc} kcal`:msg,()=>{Log.remove(e=>ids.includes(e.id));if(undo)undo();save();render()});
}
function repeatYesterday(){
  const src=of("food",keyOff(-1));
  if(!src.length)return toast(T("Dün kayıtlı yemek yok"));
  addFoods(src,dayKey(),T`Dünkü ${src.length} yemek bugüne eklendi`);
}
function favHtml(){
  recList=LogLib.recents(Log.all(),dayKey());
  const fk=new Set(Nutrition.fav().map(f=>LogLib.key(f.text)));
  const row=(x,i,a,b,star,lab)=>`<div class="prow"><button class="grow pbtn" data-${a}="${i}"><span class="grow"><b>${esc(x.text)}</b><span class="mut sm">${x.v!=null?Math.round(x.v)+" kcal":T("kalori yok")}</span></span><span class="aic" aria-hidden="true">${Icons.svg("plus")}</span></button><button class="plus" data-${b}="${i}" aria-label="${lab}" title="${lab}"${star==="★"&&b==="fva"?" disabled":""}>${star}</button></div>`;
  const tp=Nutrition.tpl().length?`<div class="lbl">${T("Şablonlar")}</div><div class="chips">${Nutrition.tpl().map((t,i)=>`<span class="chip tchip"><button data-tp="${i}">${esc(t.n)} · ${t.items.length}</button><button class="del" data-tpd="${i}" aria-label="${T("Şablonu sil")}">✕</button></span>`).join("")}</div>`:"";
  return recipeListHtml()+tp+(Nutrition.fav().length?`<div class="lbl">${T("Sık kullanılanlar")}</div>${Nutrition.fav().map((x,i)=>row(x,i,"fv","fvd","★",T("Sık kullanılanlardan çıkar"))).join("")}`:"")+(recList.length?`<div class="lbl">${T("Son yediklerin")}</div>${Nutrition.fav().length?"":`<div class="p0 hint">${T("☆ ile sık kullanılanlara ekle, + ile bugüne ekle.")}</div>`}${recList.map((x,i)=>row(x,i,"rc","fva",fk.has(LogLib.key(x.text))?"★":"☆",fk.has(LogLib.key(x.text))?T("Sık kullanılanlarda"):T("Sık kullanılanlara ekle"))).join("")}`:"");
}
const mealChips=()=>{const d=LogLib.mealOf({time:`${pad(new Date().getHours())}:00`});return `<div class="lbl" id="fmll">${T("Öğün")}</div><div class="chips" id="fml" role="group" aria-labelledby="fmll">${LogLib.MEALS.map(([k,n])=>`<button class="chip" data-ml="${k}" aria-pressed="${k===d}">${T(n)}</button>`).join("")}</div>`};
const fmeal=()=>{const b=document.querySelector("#fml [aria-pressed=true]");return b?b.dataset.ml:undefined};
const ownOpen=()=>{$("#fown").hidden=false;const b=$("[data-act=\"own\"]");if(b)b.remove()};
let foodVoiceCleanup=null,foodVoiceRecognizer=null;
const foodVoiceSearchAtOk=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(s)&&Number.isFinite(Date.parse(s))&&Date.parse(s)<=Date.now()+60000;
const foodVoiceAllowed=()=>S.settings.foodVoiceConsent===true&&S.settings.foodVoiceConsentVersion===1&&foodVoiceSearchAtOk(S.settings.foodVoiceConsentAt);
function foodVoiceStop(){const c=foodVoiceCleanup;foodVoiceCleanup=null;try{c?.()}catch(e){console.warn("nw:voice-cleanup",e?.name||"err")}const r=foodVoiceRecognizer;foodVoiceRecognizer=null;try{r?.abort?.()}catch(e){console.warn("nw:voice-abort",e?.name||"err")}try{plugin("Speech")?.stopListening?.()}catch(e){console.warn("nw:voice-stop",e?.name||"err")}}
function foodVoiceSetStatus(text){const e=$("#food-voice-status");if(e)e.textContent=text}
function foodVoiceHandleTranscript(text){const q=String(text||"").trim();if(!q)return foodVoiceSetStatus(T("Bir yemek adı duyamadım. Yazıyla aramayı sürdürebilirsin."));const input=$("#fq");if(!input)return;input.value=q;foodAskQ=q;$("#flist").innerHTML=foodListHtml(q);foodVoiceSetStatus(T`Arama hazır: “${q}”. Listeden yemeği seç.`);input.focus()}
function foodVoiceConsent(){openSheet(`<h3>${T("Sesle yemek ara")}</h3><p class="hint">${T("Mikrofon yalnızca bu ekrandaki yerel yemek aramasını doldurur. Ham ses NeoWell'e kaydedilmez; telefonun konuşma tanıma hizmeti sesi çevrimiçi işleyebilir.")}</p><p>${T("İzin vermezsen arama alanına yazarak devam edebilirsin.")}</p><div class="bgrid"><button class="btn" data-fvoice="consent">${T("Mikrofonu kullan")}</button><button class="btn ghost" data-fvoice="cancel">${T("Vazgeç")}</button></div>`)}
function foodVoiceStart(){if(!foodVoiceAllowed())return foodVoiceConsent();foodVoiceStop();const existing=$("#fq");if(existing){let status=$("#food-voice-status");if(!status){status=document.createElement("p");status.id="food-voice-status";status.className="card";status.setAttribute("aria-live","polite");existing.parentNode.insertBefore(status,existing.nextSibling)}status.textContent=T("Dinliyorum…")}else openSheet(`<h3>${T("Sesle yemek ara")}</h3><p class="hint">${T("Bir yemek adı söyle. Sonuçlar yalnız bu telefondaki yemek listesinde aranır.")}</p><p id="food-voice-status" class="card" aria-live="polite">${T("Dinliyorum…")}</p><div class="bgrid"><button class="btn ghost" data-fvoice="stop">${T("Durdur")}</button></div>`);const sp=plugin("Speech");if(sp?.listen){const cleanup=()=>{sp.removeAllListeners?.("result");sp.removeAllListeners?.("error");foodVoiceCleanup=null};foodVoiceCleanup=cleanup;const onResult=ev=>{if(foodVoiceCleanup!==cleanup)return;cleanup();foodVoiceStop();foodVoiceHandleTranscript(ev?.text||"")};const onError=()=>{if(foodVoiceCleanup!==cleanup)return;cleanup();foodVoiceStop();foodVoiceSetStatus(T("Mikrofon açılamadı. Bu pencere açık; yazarak arayabilirsin."));toast(T("Sesli arama kullanılamadı; yazıyla devam edebilirsin"))};sp.addListener?.("result",onResult);sp.addListener?.("error",onError);sp.listen({lang:T.locale()}).then(r=>{if(r?.started===false)onError()}).catch(onError);return}const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(SR)try{const rec=new SR();foodVoiceRecognizer=rec;rec.lang=T.locale();rec.interimResults=false;rec.onresult=ev=>{if(foodVoiceRecognizer!==rec)return;foodVoiceRecognizer=null;foodVoiceHandleTranscript(ev.results?.[0]?.[0]?.transcript||"")};rec.onerror=()=>{if(foodVoiceRecognizer!==rec)return;foodVoiceRecognizer=null;foodVoiceSetStatus(T("Mikrofon açılamadı. Bu pencere açık; yazarak arayabilirsin."));toast(T("Sesli arama kullanılamadı; yazıyla devam edebilirsin"))};rec.onend=()=>{if(foodVoiceRecognizer===rec)foodVoiceRecognizer=null};rec.start();return}catch{foodVoiceRecognizer=null}foodVoiceSetStatus(T("Bu cihazda sesli arama yok. Yazarak ara."))}
function foodVoiceAccept(){Object.assign(S.settings,{foodVoiceConsent:true,foodVoiceConsentVersion:1,foodVoiceConsentAt:new Date().toISOString()});save();sheetFood();foodVoiceStart()}
function sheetFood(){
  const dn=of("food",keyOff(-1)).length;
  openSheet(`<h3>${T("Yemek ekle")}</h3><div class="srch food-search"><input class="in" id="fq" type="search" enterkeyhint="search" aria-label="${T("Besin ara")}" placeholder="${T("Besin ara: mercimek çorbası, simit…")}" autocomplete="off"><button class="btn ghost food-mic" data-fvoice="start" aria-label="${T("Yemek aramak için mikrofonu aç")}" title="${T("Yemek aramak için mikrofonu aç")}">${Icons.svg("mic")}<span>${T("Mikrofon")}</span></button></div><div id="flist" class="plist"></div>${typeof NutriUI!=="undefined"?NutriUI.quickStripHtml():""}${mealChips()}${dayOptions(true)}<div class="qrow">${dn?`<button class="btn ghost" data-act="yesterday">${T`↺ Dünkünü tekrarla (${dn})`}</button>`:""}<button class="btn ghost" data-act="own">${T("Kendin yaz")}</button>${quickBtn()}${typeof NutriUI!=="undefined"?`<button type="button" class="btn ghost" id="nihub">${T("Akıllı Beslenme")}</button>`:""}${isNative()&&BS()?`<button class="btn ghost" data-act="barcode">${Icons.svg("camera")} ${T("Barkod okut")}</button>`:""}${ocrBtn("label",Icons.svg("tag")+" "+T("Etiket oku"))}</div>
  <div id="fown" hidden><input class="in" id="ft" aria-label="${T("Yemeğin adı")}" placeholder="${T("Ne yedin?")}" autocomplete="off"><input class="in num" id="fv" aria-label="${T("Kalori, isteğe bağlı")}" inputmode="numeric" placeholder="${T("Kalori (isteğe bağlı)")}"><div class="ferr" id="yerr" role="alert"></div><button class="btn" data-go="food">${T("Kaydet")}</button><button class="mt-2 btn ghost" data-rp="new">${T("Tarif oluştur")}</button></div><div id="frl" class="plist">${favHtml()}</div>`);if(typeof NutriUI!=="undefined")NutriUI.wireFoodSheet();
}
function sheetWater(){
  const L=Log.where(e=>e.type==="water"&&e.day===keyOff(-logOff));
  if(!L.length)return closeSheet();
  const sh=$("#sheet"),y=sh.classList.contains("on")?sh.scrollTop:0;
  openSheet(`<h3>${T("Su kayıtları")}</h3>${L.map(e=>`<div class="prow"><button class="tx grow" data-edit="${e.id}" aria-label="${e.time}, ${e.v} ml, ${T("düzenle")}"><b class="num">${e.time}</b></button><span class="num">${e.v} ml${e.dr?` · ${T(drinkName(e.dr))}`:""}</span><button class="del" data-del="${e.id}" aria-label="${T("Kaydı sil")}">✕</button></div>`).join("")}`);
  sh.scrollTop=y;
}
/* Copy a meal (scope = meal key) or the whole day to another day; each food keeps its own meal on a day copy. */
let cpScope="";
function sheetCopy(scope){
  const src=Log.where(e=>e.type==="food"&&e.day===keyOff(-logOff)&&(scope==="day"||LogLib.mealOf(e)===scope));
  if(!src.length)return toast(T("Kopyalanacak yemek yok"));
  cpScope=scope;
  const chips=scope==="day"?"":`<div class="lbl" id="fmll">${T("Hangi öğüne")}</div><div class="chips" id="fml" role="group" aria-labelledby="fmll">${LogLib.MEALS.map(([k,n])=>`<button class="chip" data-ml="${k}" aria-pressed="${k===scope}">${T(n)}</button>`).join("")}</div>`;
  openSheet(`<h3>${T(scope==="day"?"Günü kopyala":"Öğünü kopyala")}</h3><p class="hint">${T`${src.length} yemek, ${Math.round(src.reduce((a,e)=>a+(e.v||0),0))} kcal. Hedef gün seç.`}</p>${chips}${dayOptions(false,logOff?dayKey():keyOff(-1))}<button class="btn" data-go="cp">${T("Kopyala")}</button>`);
}
async function goCopy(){
  const from=keyOff(-logOff),to=fday(),m=fmeal();
  const src=Log.where(e=>e.type==="food"&&e.day===from&&(cpScope==="day"||LogLib.mealOf(e)===cpScope));
  if(to===from&&(cpScope==="day"||m===cpScope)&&!await confirmSheet({title:T("Aynı güne kopyalansın mı?"),body:T("Bu yemekler zaten bu günde kayıtlı; kopyalarsan iki kez sayılır."),ok:T("Yine de kopyala")}))return;
  addFoods(src.map(e=>({...e,meal:cpScope==="day"?LogLib.mealOf(e):m})),to,to===dayKey()?T`${src.length} yemek bugüne kopyalandı`:T`${src.length} yemek ${fd(to)} gününe kopyalandı`);
}
/* Tap on a meal: the calories and macros it carries, what is missing, and fields to complete the macros. */
const MACRO_IDS=[["p","epr"],["c","ech"],["f","efa"]],MACRO_LBL={p:"Protein (g)",c:"Karbonhidrat (g)",f:"Yağ (g)"};
const foodDetail=e=>{
  const miss=MACRO_IDS.filter(([k])=>e[k]==null).map(([k])=>T(NLBL[k]));
  return `${e.v>0?`<div class="my-2">${nutrBlock({k:e.v,lo:e.lo,hi:e.hi,p:e.p,c:e.c,f:e.f,fb:e.fb,sg:e.sg,na:e.na})}</div>`:""}${miss.length?`<p class="m0 mut sm">${T`Eksik besin verisi: ${miss.join(", ")}.`}</p>`:""}
  <details class="acc" ${miss.length?"open":""}><summary>${T("Besin değerleri (g)")}</summary>${MACRO_IDS.map(([k,id])=>`<label class="lbl" for="${id}">${T(MACRO_LBL[k])}</label><input class="in num" id="${id}" inputmode="decimal" value="${e[k]!=null?fmt(e[k],e[k]%1?1:0):""}" aria-describedby="eerr" autocomplete="off">`).join("")}</details>`;
};
function sheetMissing(){
  const L=Log.where(e=>e.type==="food"&&e.day===keyOff(-logOff)&&MACRO_IDS.some(([k])=>e[k]==null));
  if(!L.length)return closeSheet();
  openSheet(`<h3>${T("Eksik besin verisi")}</h3><p class="hint">${T("Birine dokun, protein, karbonhidrat ve yağı yazıp kaydet.")}</p>${L.map(e=>`<div class="prow"><button class="grow pbtn" data-edit="${e.id}"><span class="grow"><b>${esc(e.text||T("Öğün"))}</b><span class="mut sm">${T`Eksik: ${MACRO_IDS.filter(([k])=>e[k]==null).map(([k])=>NLBL[k]).join(", ")}`}</span></span><span class="aic" aria-hidden="true">›</span></button></div>`).join("")}`);
}
/* One edit sheet for a log entry: value, name or note, day and time, and the meal for food. */
let editId=0;
function sheetEntry(id){
  const e=Log.find(x=>x.id===id);if(!e||e.type==="steps"&&e.text!=="manual")return;
  const t=e.type,v=e.v==null?"":t==="weight"?dw(e.v):fmt(e.v,e.v%1?1:0);
  const val={weight:T`Kilo (${wlab()})`,water:T("Miktar (ml)"),exercise:T("Süre (dakika)"),food:T("Kalori (kcal, isteğe bağlı)"),steps:T("Adım sayısı")}[t];
  const name={food:T("Yemeğin adı"),exercise:T("Tür")}[t];
  editId=id;
  openSheet(`<h3>${T("Kaydı düzenle")}</h3>${val?`<label class="lbl" for="ev">${val}</label><input class="in num" id="ev" inputmode="${t==="weight"?"decimal":"numeric"}" value="${v}" aria-describedby="eerr" autocomplete="off">`:""}
  ${name?`<label class="lbl" for="et">${name}</label><input class="in" id="et" value="${esc(e.text)}" aria-describedby="eerr" autocomplete="off">`:""}${t==="note"?`<label class="lbl" for="et">${T("Not")}</label><textarea class="in" id="et" aria-describedby="eerr">${esc(e.text)}</textarea>`:""}
  ${t==="food"?foodDetail(e):""}${t==="food"?`<div class="lbl" id="fmll">${T("Öğün")}</div><div class="chips" id="fml" role="group" aria-labelledby="fmll">${LogLib.MEALS.map(([k,n])=>`<button class="chip" data-ml="${k}" aria-pressed="${k===LogLib.mealOf(e)}">${T(n)}</button>`).join("")}</div>`:""}
  <label class="lbl" for="eday">${T("Gün")}</label><input class="in" type="date" id="eday" value="${e.day}" max="${dayKey()}" aria-describedby="eerr">
  <label class="lbl" for="etime">${T("Saat (ss:dd)")}</label><input class="in" type="time" id="etime" value="${e.time||""}" aria-describedby="eerr">
  <div class="ferr" id="eerr" role="alert"></div><button class="btn" data-go="entry">${T("Kaydet")}</button>`);
}
async function goEntry(){
  const e=Log.find(x=>x.id===editId);if(!e)return closeSheet();
  const t=e.type,raw=($("#ev")||{value:""}).value.trim(),text=$("#et")?$("#et").value.trim():e.text,day=$("#eday").value,time=$("#etime").value,next={...e,day,time,text};
  for(const id of ["ev","et","eday","etime","epr","ech","efa"])$("#"+id)?.removeAttribute("aria-invalid");
  /* WAI 3.3.1/3.3.3: the message is a live region, linked to every field, and the first invalid field takes focus. */
  const bad=(m,id)=>{ferr("eerr",m);const f=id&&$("#"+id);if(f){f.setAttribute("aria-invalid","true");f.focus({preventScroll:true})}return};
  const same=!!$("#ev")&&$("#ev").value===$("#ev").defaultValue;
  if(!/^\d{4}-\d\d-\d\d$/.test(day)||day>dayKey())return bad(T("Geçerli bir gün seç, gelecek günler olmaz"),"eday");
  if(!/^\d\d:\d\d$/.test(time))return bad(T("Saati yaz, örneğin 08:30"),"etime");
  if(t==="weight"){
    const kg=same?e.v:Units.wIn(num(raw));
    if(!(kg>=20&&kg<=400)||(!same&&/[.,]\d{3}/.test(raw)))return bad(T`Kiloyu ${wlab()} olarak yaz, örneğin ${wlab()==="lb"?"185,4":"84,3"}`,"ev");
    if(day!==e.day&&of("weight",day).length&&!await confirmSheet({title:T("Bu günde başka kilo var"),body:T`${fd(day)} gününde bir tartı kaydı var. İki kayıttan saati geç olan o günün kilosu sayılır.`,ok:T("Taşı")}))return;
    next.v=kg;
  }else if(t==="water"||t==="exercise"||t==="steps"){
    const n=same?e.v:num(raw,true),max=t==="water"?5000:t==="steps"?1e5:600;
    if(!(n>0&&n<=max))return bad(t==="water"?T("Miktarı ml olarak yaz (1-5000), örneğin 250"):t==="steps"?T("Adımı 1 ile 100.000 arasında yaz"):T("Süreyi dakika olarak yaz (1-600), örneğin 40"),"ev");
    next.v=n;
  }else if(t==="food"){
    const kc=same?e.v??NaN:num(raw,true);
    if(raw&&isNaN(kc))return bad(T("Kaloriyi tam sayı olarak yaz, örneğin 250"),"ev");
    if(!text&&isNaN(kc))return bad(T("Yemeğin adını ya da kalorisini yaz"),"et");
    if(!isNaN(kc)&&kc>20000)return bad(T("Kalori çok yüksek görünüyor, kontrol et"),"ev");
    next.v=isNaN(kc)?null:kc;next.meal=fmeal();
    for(const [k,id] of MACRO_IDS){
      const r=$("#"+id).value.trim(),g=num(r);
      if(!r)delete next[k];
      else if(!(g>=0&&g<=LogLib.MAX[k]))return bad(T`${NLBL[k][0].toUpperCase()+NLBL[k].slice(1)} değerini gram olarak yaz, örneğin 12`,id);
      else next[k]=g;
    }
    if(next.v!==e.v){delete next.lo;delete next.hi}
  }else if(t==="note"&&!text)return bad(T("Önce notunu yaz"),"et");
  if(t==="exercise"){
    if(day!==dayKey())next.bt=true;else delete next.bt;
    if(e.kcal!=null){const kc=Algo.netKcal(EXERCISE_MET[text],motionKg(),next.v);if(kc)next.kcal=kc;else delete next.kcal}
  }
  Log.swap(e,next);
  if(!commit(()=>Log.swap(next,e)))return;
  closeSheet();render();
  toast(T("Kayıt güncellendi"),()=>{if(Log.swap(next,e)&&commit(()=>Log.swap(e,next)))render()});
}
let tplSrc=[];
function sheetTpl(){
  tplSrc=of("food",keyOff(-logOff));
  openSheet(`<h3>${T("Öğün şablonu")}</h3><div class="lbl">${T("Şablona girecek yemekler")}</div>${tplSrc.map((e,i)=>`<label class="prow"><span><b>${esc(e.text||T("Öğün"))}</b><span class="mut sm">${e.v?Math.round(e.v)+" kcal":""}</span></span><input type="checkbox" id="tc${i}" checked></label>`).join("")}<input class="in" id="tpn" placeholder="${T("Şablon adı, örneğin Kahvaltım")}" maxlength="40" autocomplete="off" autofocus><button class="btn" data-go="tpl">${T("Kaydet")}</button>`);
}
function goTpl(){
  const items=tplSrc.filter((_,i)=>$("#tc"+i).checked).map(e=>copyNutr(e,{text:e.text||"Öğün",v:e.v})),n=$("#tpn").value.trim();
  if(!items.length)return toast(T("En az bir yemek seç"));
  if(!n)return toast(T("Şablona bir ad yaz"));
  if(items.length>15)return toast(T("Bir şablonda en fazla 15 yemek olur"));
  if(Nutrition.tpl().length>=20)return toast(T("En fazla 20 şablon"));
  Nutrition.addTpl({id:Math.max(0,...Nutrition.tpl().map(t=>t.id))+1,n,items});save();closeSheet();toast(T`"${n}" şablonu kaydedildi`);
}
let curFood=null,curPor=0,foodAskQ="";
const allFoods=()=>Nutrition.my().map(m=>Object.assign({n:m.n,k:m.k,u:m.u||[["1 porsiyon",100]],portion:m.portion===true,my:true,b:m.b,src:m.src},...NUTR.map(k=>({[k]:m[k]==null?null:m[k]})))).concat(Nutrition.recipes().map(LogLib.recipeFood),FOODS);
const foodListHtml=q=>{
  const L=allFoods();
  return foodSearch(q,8,L).map(i=>{const f=L[i],dn=FOOD_GLOBAL.name(f);return `<div class="prow"><button class="grow pbtn" data-food="${i}"><span class="grow"><b>${esc(dn)}</b><span class="mut sm">${f.rec?T`Tarifim, 1 porsiyon: ${Math.round(f.k*f.u[0][1]/100)} kcal`:f.o?T`Öğün, ${esc(f.u[0][0])}: ${Math.round(f.k*f.u[0][1]/100)} kcal`:f.my?(f.u.length>1||f.u[0][1]!==100?T`Benim ürünüm, 100 g: ${f.k} kcal`:T`Benim besinim, 1 porsiyon: ${f.k} kcal`):T`100 g: ${f.k} kcal, protein ${fmt(f.p,0)} g`}</span></span></button><button class="plus aic" data-fadd="${i}" aria-label="${esc(T`${dn}, ilk porsiyonla ekle`)}" title="${T("İlk porsiyonla ekle")}">${Icons.svg("plus")}</button></div>`}).join("");
};
function sheetPortion(i,food){
  curFood=food||allFoods()[i];curPor=0;
  openSheet(`<h3>${esc(FOOD_GLOBAL.name(curFood))}</h3><div class="lbl">${T("Porsiyon")}</div><div class="chips" id="fpc">${curFood.u.map((u,j)=>`<button class="chip" data-fp="${j}" aria-pressed="${j===0}">${esc(u[0])}</button>`).join("")}</div>
  <label class="lbl" for="fqty">${T("Kaç porsiyon")}</label><input class="in num" id="fqty" inputmode="decimal" value="1" autocomplete="off"><div class="ferr" id="berr" role="alert"></div>
  <div class="my-2"><div class="lbl">${T("Tahmini değer")}</div><div id="fprev" aria-live="polite"></div></div>
  <details class="acc mb-2"><summary>${T("Kaynak ve hesap")}</summary><p class="m0 mut sm">${curFood.hint?esc(curFood.hint):(curFood.src==="off"?T("Kaynak: Open Food Facts (topluluk verisi, ODbL)."):curFood.my?T("Senin girdiğin tahmin."):curFood.o?T("Öğün: bileşenlerin USDA ve tarif değerlerinden hesaplandı; porsiyon boyutu ve yağ miktarı yere göre değişir."):curFood.s?T("Kaynak: USDA FoodData Central. Pişirme ve markaya göre değişebilir."):T("Tahmini değer. Tarife ve markaya göre belirgin değişir."))}${curFood.v?" "+esc(curFood.v):""}${curFood.lo!=null?T(RNOTE):""}</p></details>${mealChips()}${dayOptions()}<button class="btn" data-go="nutrition">${T("Ekle")}</button>${curFood.rec?`<button class="lnk" data-rp="edit:${curFood.rec}">${T("Tarifi düzenle")}</button>`:""}${curFood.my&&!curFood.hint?`<button class="lnk dng" data-go="mydel">${T("Bu besini listemden sil")}</button>`:""}`);
  foodPreview();
}
/* Nutrition value block (food detail and recipe): big calories, a protein/carbohydrate/fat grid, the rest as a small line. A missing value is not written. */
const nutrBlock=x=>`<div class="nkc"><b class="num">${Math.round(x.k)}</b> kcal</div>${x.lo!=null?`<p class="m0 mut sm num">${T`Aralık ~${Math.round(x.lo)}-${Math.round(x.hi)} kcal; ortalama kaydedilir`}</p>`:""}${(m=>m.length?`<div class="ngrid">${m.map(k=>`<div><b class="num">${fmt(x[k])} g</b><span>${T(NLBL[k])}</span></div>`).join("")}</div>`:"")(["p","c","f"].filter(k=>x[k]!=null))}${(m=>m.length?`<p class="m0 mut sm num">${m.map(k=>`${T(NLBL[k])} ${fmt(x[k])} ${NUNIT(k)}`).join(" · ")}</p>`:"")(["fb","sg","na"].filter(k=>x[k]!=null))}`;
const RNOTE=" Aralık, tarif farkını (yağ, hamur) yansıtan bir tahmindir, ölçüm değildir. Ekle düğmesi ortalamayı kaydeder.";
function foodCalc(f=curFood,por=curPor,q=num($("#fqty").value)){
  const g=f.u[por][1]*(q>0&&q<=20?q:0),r=x=>x==null?null:x*g/100;
  return Object.assign({q,g,k:r(f.k),lo:r(f.lo),hi:r(f.hi)},...NUTR.map(k=>({[k]:r(f[k])})));
}
/* The + on a result row: one portion of the first unit, no detail sheet; the day and meal come from the open sheet. */
function quickFood(i){
  const f=allFoods()[i];if(!f)return;
  const dn=FOOD_GLOBAL.name(f),x=foodCalc(f,0,1),s={v:Math.round(x.k),text:`${dn}, ${f.u[0][0]}`};
  for(const k of NUTR)if(x[k]!=null)s[k]=Math.round(x[k]*10)/10;
  if(x.lo!=null){s.lo=Math.round(x.lo);s.hi=Math.round(x.hi)}
  addFoods([s],fday(),T`${dn} eklendi`);
}
function foodPreview(){
  const x=foodCalc();
  if(x.g)$("#fprev").innerHTML=nutrBlock(x);else $("#fprev").textContent=T("Miktarı 0,1 ile 20 arasında yaz");
}
const BS=()=>plugin("BarcodeScanner");
async function barcodeRead(){
  const bs=BS();if(!bs)return toast(T("Barkod okuma yalnızca telefondaki uygulamada çalışır"));
  try{
    const a=await bs.isGoogleBarcodeScannerModuleAvailable().catch(()=>({available:true}));
    if(!a.available){toast(T("Barkod modülü indiriliyor, bir dakika sonra tekrar dene"));return bs.installGoogleBarcodeScannerModule()}
    const r=await bs.scan({formats:["EAN_13","EAN_8","UPC_A","UPC_E"]}),b=r.barcodes&&r.barcodes[0];
    if(b&&b.rawValue)await barcodeFind(b.rawValue);
  }catch(e){if(!/cancel/i.test(e&&e.message||""))toast(T("Barkod okunamadı. Işığı ve mesafeyi kontrol edip tekrar dene"))}
}
/* Barcode not resolved: the own-food form opens with the reason and the next step written in it, not in a toast that fades. */
function barcodeMiss(code,msg){
  sheetFood();ownOpen();setPendingBarcode(code);
  $("#fown").insertAdjacentHTML("afterbegin",`<div class="banner" role="status"><p>${esc(msg)}</p></div>`);
}
/* Network failure: the form opens like for a missing product and the two ways forward are buttons, not a fading toast. */
function barcodeFail(code,why){
  barcodeMiss(code,T`${why} Ürünün adını ve kalorisini şimdi elle yazabilirsin; bağlanınca tekrar okutabilirsin.`);
  $("#fown .banner").insertAdjacentHTML("beforeend",`<div class="btns"><button class="btn ghost" data-bc="manual">${T("Elle yaz")}</button><button class="btn ghost" data-bc="later">${T("Sonra dene")}</button></div>`);
}
document.addEventListener("click",ev=>{
  const b=ev.target.closest?.("[data-bc]");if(!b)return;
  if(b.dataset.bc==="later")closeSheet();else $("#ft").focus();
});
async function barcodeFind(raw){
  const code=String(raw).replace(/\D/g,"");
  if(code.length<8||code.length>14)return toast(T("Bu bir ürün barkodu değil"));
  const li=allFoods().findIndex(f=>f.b===code);
  if(li>=0)return sheetPortion(li);
  if(navigator.onLine===false)return barcodeFail(code,T("İnternete ulaşılamadı, barkod aranamadı: telefon çevrimdışı görünüyor."));
  toast(T("Ürün aranıyor…"));
  let j;
  try{
    const r=await NetLog.fetch("off",`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=${OffLib.FIELDS}`,{headers:{"User-Agent":"NeoWell/1.0 (kisisel kullanim)"}});
    j=await r.json();
  }catch(e){return barcodeFail(code,e?.name==="TimeoutError"?T("Barkod araması 10 saniyede cevap vermedi."):T("İnternete ulaşılamadı, barkod aranamadı."))}
  const x=OffLib.parse(j);
  if(x.status==="none"||x.status==="bad"){
    return barcodeMiss(x.status==="none"?code:"",x.status==="none"?T("Ürün bulunamadı, bu barkod Open Food Facts'te yok.")+(plugin("Ocr")?T(" Paketin arkasındaki besin tablosunu \"Etiket oku\" ile fotoğraflarsan ürünü kaydederim; sonraki okutmada kendiliğinden gelir."):T(" Ürünün adını ve kalorisini elle yazabilirsin.")):T`${trText(x.why)}. Etiketteki değerleri elle yaz.`);
  }
  const food=Object.assign({},x.food,{src:"off"});
  if(x.status==="ok"&&Nutrition.putMy(food)){save();return sheetPortion(Nutrition.my().findIndex(m=>m.b===code))}
  const why=x.status==="ok"?T("Besin listen dolu (en çok 2000) olduğu için listene kaydedilmedi."):T("Bazı besin değerleri eksik olduğu için listene kaydedilmedi.");
  sheetPortion(0,Object.assign(food,{my:true,hint:T("Kaynak: Open Food Facts.")+" "+why}));
}
function goMyDelete(){
  Nutrition.setMy(Nutrition.my().filter(m=>tr(m.n)!==tr(curFood.n)));save();closeSheet();render();toast(T("Besin listenden silindi"));
}
function goNutrition(){
  const x=foodCalc();if(!x.g)return ferr("berr",T("Miktarı 0,1 ile 20 arasında yaz"));
  const label=curFood.u[curPor][0],text=`${FOOD_GLOBAL.name(curFood)}, ${x.q===1?"":fmt(x.q,x.q%1?1:0)+" × "}${label}`;
  const e=add("food",Math.round(x.k),text,fday());e.meal=fmeal();
  for(const k of NUTR)if(x[k]!=null)e[k]=Math.round(x[k]*10)/10;
  if(x.lo!=null){e.lo=Math.round(x.lo);e.hi=Math.round(x.hi)}
  save();
  closeSheet();render();
  foodToast(e);
}
/* The saved-meal toast gives the day's total against the target only when the target is shown at all: not under a hard risk flag or with numbers hidden, and with the entry's own day. */
function foodToast(e){
  const top=sum("food",e.day,e.day),g=kcalGoal(e.day);
  toast(g>0&&top&&kcalCount()&&!S.settings.hideNums?T`Kaydedildi. ${e.day===dayKey()?T("Bugün"):fd(e.day)} ${Math.round(top)} / ${g} kcal`:T("Yemek kaydedildi"),e.id);
}
function goFood(){
  const text=$("#ft").value.trim(),kc=num($("#fv").value,true);
  if($("#fv").value.trim()&&isNaN(kc))return ferr("yerr",T("Kaloriyi tam sayı olarak yaz, örneğin 250"));
  if(!text&&isNaN(kc))return ferr("yerr",T("Yemeğin adını ya da kalorisini yaz"));
  if(!isNaN(kc)&&kc>20000)return ferr("yerr",T("Kalori çok yüksek görünüyor, kontrol et"));
  const e=add("food",isNaN(kc)?null:kc,text,fday());e.meal=fmeal();
  if(pendingBarcode&&text&&!isNaN(kc))Nutrition.addMy(text,kc,null,pendingBarcode);
  save();closeSheet();render();
  foodToast(e);
}
const EXERCISE=["Yürüyüş","Koşu","Ağırlık","Bisiklet","Yüzme","Yoga","Diğer"];
const EXERCISE_MET={Yürüyüş:3.5,Koşu:8.3,Ağırlık:5,Bisiklet:6.8,Yüzme:6,Yoga:2.5,Diğer:4};
function sheetExercise(){
  const {exLast,exMin}=S.settings,last=EXERCISE.includes(exLast)?exLast:EXERCISE[0];
  openSheet(`<h3>${T("Spor ekle")}</h3><div class="lbl" id="spl">${T("Tür")}</div><div class="chips" id="sp" role="group" aria-labelledby="spl">${EXERCISE.map(s=>`<button class="chip" data-sp="${s}" aria-pressed="${s===last}">${T(s)}</button>`).join("")}</div>
  <label class="lbl" for="fv">${T("Süre (dakika)")}</label><input class="in num" id="fv" inputmode="numeric" placeholder="${T("Örneğin 40")}" value="${exMin||""}" aria-describedby="serr" onfocus="this.select()" autocomplete="off" autofocus><div class="ferr" id="serr" role="alert"></div>${dayOptions()}<button class="btn" data-go="exercise">${T("Kaydet")}</button>`);
}
function goExercise(){
  const dk=num($("#fv").value,true);
  $("#fv").removeAttribute("aria-invalid");
  if(!(dk>0&&dk<=600))return fieldBad("serr","fv",T("Süreyi dakika olarak yaz (1-600), örneğin 40"));
  const pr=document.querySelector("#sp [aria-pressed=true]"),name=pr?pr.dataset.sp:"Antrenman";
  const e=add("exercise",dk,name,fday()),kc=Algo.netKcal(EXERCISE_MET[name],motionKg(),dk);if(kc)e.kcal=kc;
  Object.assign(S.settings,{exLast:name,exMin:dk});save();closeSheet();render();
  const w=sum("exercise",keyOff(-6),dayKey());
  toast(T`${name} ${Math.round(dk)} dk kaydedildi. Hafta: ${Math.round(w)} / ${S.settings.sportWeek} dk`,e.id);
}
function sheetNote(){openSheet(`<h3>${T("Not ekle")}</h3><textarea class="in" id="fv" placeholder="${T("Bugün nasıl hissediyorsun?")}" autofocus></textarea>${dayOptions()}<button class="btn" data-go="note">${T("Kaydet")}</button>`)}
function goNote(){const t=$("#fv").value.trim();if(!t)return toast(T("Önce notunu yaz"));const e=add("note",null,t,fday());closeSheet();render();toast(T("Not kaydedildi"),e.id)}

function sheetBackup(){
  openSheet(`<h3>${T("Yedek al")}</h3><p class="m0 mb-3 mut sm">${T(BK_PHOTOS)} ${T("Yedek her zaman şifrelenir.")} ${bkLast()}.</p>
  <label class="lbl" for="bkpw">${T`Yedek parolası (en az ${BackupLib.MINPW} karakter). Parolayı unutursan yedeğini kimse açamaz, kurtarma yolu yoktur. Parolayı güvenli bir yere yaz.`}</label>
  <input class="in" id="bkpw" type="password" autocomplete="new-password" placeholder="${T("Parola")}"><input class="in" id="bkpw2" type="password" autocomplete="new-password" placeholder="${T("Parolayı tekrar yaz")}" aria-label="${T("Parolayı tekrar yaz")}">
  <div class="lbl">${T("Kopyala'ya basınca yedek metni burada çıkar.")}</div><textarea class="in" id="bk" spellcheck="false" readonly></textarea>
  <div class="hint" id="bkw" role="alert"></div>
  <div class="two"><button class="btn ghost" data-go="copy">${T("Kopyala")}</button><button class="btn" data-go="${isNative()?"share":"download"}">${isNative()?T("Dosya olarak paylaş"):T("Dosya indir")}</button></div>
  <button class="mt-2 btn ghost" data-obr="open">${T("Yedekten geri yükle")}</button>`);
}
function markBackup(soft){S.settings.lastBackup=dayKey();save(soft)}
async function backupText(){
  const {pw,bad}=bkNewPw("bkpw","bkpw2");
  if(bad){const w=$("#bkw");if(w)w.textContent=bad;toast(bad);return null}
  return backupJson(pw);
}
/* Share sheet on the phone, file download in a browser. */
async function exportBackup(){
  const txt=await backupText();
  if(txt&&await shareFile(BackupLib.manualName(dayKey()),"NeoWell yedeği","application/json",txt,true)){markBackup();toast(isNative()?BK_SENT:T("Yedek dosyası indirildi. Güvenli bir yere kopyala ve yeni telefonda Geri yükle > Yalnız denetle ile sına"))}
}
/* Decrypts and validates a backup without touching the app state; null (after a toast) when it cannot be used. */
async function openBackup(text,pw){
  const bad=m=>{toast(m);return null};
  let r;try{r=JSON.parse(text)}catch{return bad(T("Yedek metni okunamadı"))}
  if(!(r&&(r.enc||r.neowell>1)))return bad(T("Yalnız parolalı yedek geri yüklenir"));
  if(!pw)return bad(T("Şifreli yedek: önce parolayı yaz"));
  if(!(r.neowell>1)&&!BackupLib.wellFormed(r))return bad(T("Yedek biçimi tanınmıyor. Dosya bozuk ya da başka bir uygulamadan olabilir"));
  let at="",app="",shared=false;
  try{const p=await BackupLib.decrypt(r,pw);shared=!!p.file;r=p.S;at=/^\d{4}-\d{2}-\d{2}$/.test(p.at)?p.at:"";app=typeof p.app==="string"?p.app.slice(0,20):""}
  catch(e){return bad(e.message==="version"?T("Bu yedek NeoWell'in daha yeni bir sürümüyle alınmış. Önce uygulamayı güncelle"):e.message==="format"?T("Yedek biçimi tanınmıyor. Dosya bozuk ya da başka bir uygulamadan olabilir"):T("Parola yanlış ya da yedek bozuk"))}
  if(!r||!Array.isArray(r.entries))return bad(shared?T("Bu paylaşılan bir dosya, yedek değil. Ayarlar > Veri ve yedek > Şifreli dosyayı aç ile aç"):T("Bu bir NeoWell yedeği değil"));
  const b=buildState(r);
  if(!b.S.entries.length&&r.entries.length)return bad(T("Yedekte geçerli kayıt yok"));
  return {b,at,app};
}
const backupCounts=s=>[[s.entries,"kayıt"],[s.workouts,"antrenman"],[s.meds,"ilaç"],[s.vitals,"ölçüm"]].filter(([a])=>a.length).map(([a,n])=>`${fint(a.length)} ${n}`).join(", ");
/* "Yalnız denetle": proves the file and password work and shows what is inside, loads nothing. */
async function checkBackup(text,pw){
  const o=await openBackup(text,pw);if(!o)return;
  const days=o.b.S.entries.map(e=>e.day).sort(),last=days[days.length-1];
  const cnt=backupCounts(o.b.S)||T("kayıt yok"),lastTxt=last?T`; son kayıt ${fd(last)}`:"";
  toast(T`Parola doğru. Yedekte ${cnt}${lastTxt}. Hiçbir şey yüklenmedi.`);
}
/* Returns whether the backup was loaded. */
async function goRestore(text=$("#bk").value,pw=$("#bkpw").value){
  const o=await openBackup(text,pw);if(!o)return;
  const {b,at,app}=o,drop=b.drop,out=b.S.entries,hasData=Log.all().length>0||Gym.workouts().length>0||Meds.count()>0,fresh=obNeeded();
  const pj=JSON.stringify(S),canCopy=otherBytes+JSON.stringify(b.S).length*2+pj.length*2<=STORE_WARN;
  const rCnt=backupCounts(b.S)||T("0 kayıt"),rDrop=drop?T`; ${drop} geçersiz kayıt atlanacak`:"",rAt=at?fd(at):T("bilinmiyor"),rApp=app?T`, sürüm ${app}`:"";
  const rCur=hasData?T` Bu telefondaki ${backupCounts(S)||T("veriler")} değişecek.`:"",rNoCopy=canCopy||!hasData?"":T(" Depolama dolu olduğundan eski verin için güvenlik kopyası ALINAMAYACAK; geri dönüş olmaz, önce yedek al.");
  if(!await confirmSheet({title:T("Yedek yüklensin mi?"),ok:T("Yükle"),danger:true,body:T`Yedekten ${rCnt} yüklenecek${rDrop}. Yedek tarihi: ${rAt}${rApp}.${rCur} ${T(BK_PHOTOS)}${rNoCopy} Devam edilsin mi?`}))return;
  /* The safety copy is taken before anything is overwritten; if the new data then does not fit, save() drops the copy and retries. */
  const copyIn=hasData&&canCopy&&Store.set("nw_state_previous",pj),prevS=S;
  S=b.S;
  const lostRecents=S.settings.hideRecents===true&&!prevS.settings.hideRecents;
  /* The automatic backup folder and Play purchase belong to this phone; the backup must not change them. */
  Object.assign(S.settings,Object.fromEntries(["noticeOk","hideRecents","plusSku"].map(k=>[k,prevS.settings[k]])),{lastBackup:dayKey(),autoBk:prevS.settings.autoBk,lastAutoBk:prevS.settings.lastAutoBk});
  /* A brake on this phone stays and a backup brings its own, but a sign lifted on this phone or in the backup is not brought back by the other. */
  {const a=S.settings,p=prevS.settings,off=[...new Set((a.riskOff+","+p.riskOff).split(",").filter(Boolean))],on=k=>!off.includes(k);
    /* The side whose pregnancy flag changed last decides it, so a sign set on this phone after the backup is not dropped. */
    const newer=a.pregAt===p.pregAt?null:a.pregAt>p.pregAt?a:p,pg=newer&&{on:newer.pregnant,off:newer.riskOff.split(",").includes("preg")},at=a.pregAt>p.pregAt?a.pregAt:p.pregAt;
    Object.assign(a,{riskOff:off.join(","),edFlag:a.edFlag||p.edFlag,pregnant:(a.pregnant||p.pregnant)&&on("preg"),nursing:(a.nursing||p.nursing)&&on("nurs"),pregAt:at});
    if(pg){a.pregnant=pg.on;a.riskOff=off.filter(k=>k!=="preg"||pg.off).join(",")}}
  
  if(!save()){S=prevS;saveFail=false;if(copyIn)Store.del("nw_state_previous");return toast(T("Yedek yüklenemedi, depolama dolu. Mevcut verinin yedeğini al, sonra eski kayıtları sil"))}
  let miss=false;
  const copy=copyIn&&Store.get("nw_state_previous")!=null;
  if(!copy)Store.del("nw_state_previous");
  S.settings.copyAt=copy?dayKey():"";S.settings.keyMiss=miss;
  if(fresh)S.settings.obDone=S.settings.noticeOk=true;
  otherBytes=lsOther();
  save(true);
  if(typeof T!=="undefined"&&T.use){const lp=T.ensure&&T.ensure(S.settings.lang);if(lp)lp.then(()=>{T.use(S.settings.lang);render()});else T.use(S.settings.lang);}
  logOff=0;closeSheet();render();scheduleReminders().then(setNotif);
  const ps=prevS.settings;
  toast((drop?T`Yedek yüklendi, ${drop} geçersiz kayıt atlandı`:T("Yedek yüklendi"))+(b.lost.length?`; okunamayan alanlar varsayılana döndü (${b.lost.join(", ")})`:"")+(copy||!hasData?"":". Eski verin için güvenlik kopyası alınamadı (depolama dolu); yedek al")+(lostRecents?". Son uygulamalarda gizleme bu telefonda kapalı kaldı; Ayarlar > Veri ve yedek'ten aç":"")+(S.settings.ramOn&&S.settings.ramLat&&!ramGet()?". Ramazan vakit doğrulaması yedekte yoktur; Ramazan ayarından Doğrula'ya dokun":""));
  return true;
}

