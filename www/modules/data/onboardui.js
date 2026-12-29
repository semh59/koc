"use strict";
/* First run: welcome (step -1) and one form (step 0) that shows the target in place before it is saved. Inputs are written to the existing profile and settings fields; the draft lives only in memory. */
/* Fixed start-up notice: shown on the welcome screen and, for an existing install, once in a sheet until acknowledged. */
const NOTICE="NeoWell bir tıbbi cihaz değildir ve hekim yerine geçmez. Acil bir durumda 112'yi ara.";
const noticeGate=()=>{if(!S.settings.noticeOk)openSheet(`<h3>${T("Önemli uyarı")}</h3><div class="banner"><p>${T(NOTICE)}</p></div><button class="btn" data-notice>${T("Anladım")}</button>`)};
/* The one restore page, opened from the welcome screen and from Settings: a file or pasted backup text, the password, and a check that loads nothing. */
async function sheetObRestore(){
  const keep=!!KV()&&true&&await bkRemembered()==null;
  openSheet(`<h3>${T("Yedekten geri yükle")}</h3><p class="mut">${T("Daha önce aldığın NeoWell yedek dosyasını seç (ya da Kopyala ile aldığın metni yapıştır) ve yedek parolanı yaz.")}</p>
  <label class="lbl" for="obf">${T("Yedek dosyası")}</label><input class="in" type="file" id="obf" accept=".json,application/json,text/plain">
  <label class="lbl" for="obt">${T("Ya da yedek metni")}</label><textarea class="in" id="obt" spellcheck="false"></textarea>
  <label class="lbl" for="obpw">${T("Yedek parolası")}</label><input class="in" type="password" id="obpw" autocomplete="off">
  ${keep?swRow('id="obrem"',true,T("Parolayı bu telefonda sakla; Drive ve otomatik yedek aynı parolayla çalışır")):""}
  <button class="btn" data-obr="go">${T("Geri yükle")}</button><button class="mt-2 btn ghost" data-obr="check">${T("Yalnız denetle (hiçbir şey yüklenmez)")}</button>
  <p class="hint">${T("Parolayı unuttuysan yedek açılamaz.")} ${helpBtn("obh",T("Geri yükleme"))}</p>${helpBox("obh",`${T(BK_PHOTOS)} ${T("Otomatik yedek bu telefonda yeniden ayarlanır.")}`)}`);
}
async function obRestoreGo(btn){
  const f=$("#obf").files[0];let text;
  if(f){
    if(bkTooBig(f))return;
    try{text=await f.text()}catch{return toast(T("Dosya okunamadı"))}
  }else text=$("#obt").value.trim();
  if(!text)return toast(T("Önce yedek dosyasını seç ya da yedek metnini yapıştır"));
  const pw=$("#obpw").value,keep=$("#obrem")?.checked,label=btn.textContent;
  btn.disabled=true;btn.textContent=T("Açılıyor…");
  try{
    if(btn.dataset.obr==="check")await checkBackup(text,pw);
    else if(await goRestore(text,pw)&&keep)await bkRemember(pw);
  }finally{if(btn.isConnected){btn.disabled=false;btn.textContent=label}}
}
document.addEventListener("click",ev=>{const r=ev.target.closest("[data-obr]");if(r)r.dataset.obr==="open"?sheetObRestore():obRestoreGo(r)});
document.addEventListener("click",ev=>{if(ev.target.closest("[data-notice]")){S.settings.noticeOk=true;save();closeSheet()}});
const obFresh=()=>({step:-1,kg:"",cm:"",age:"",sex:"",dir:"keep",goal:"",pg:false,nu:false,ed:false,hn:false,lk:false,shown:"",err:"",bad:"",minor:false,kgOk:"",job:"",walk:"",redo:false});
const ob=obFresh();
const OB_MODS=[["med","İlaç hatırlatıcı","meds"],["fast","Oruç takibi","fast"],["steps","Adım sayar","steps"],["bp","Tansiyon","heart"],["bs","Şeker","water"]];
const OB_DIRS=[["lose","Kilo ver"],["keep","Koru"],["gain","Kilo al"]];
/* Never shown to an existing user: skipped when the flag, a profile, a record, a chat or a medication exists. */
const obNeeded=()=>{const s=S.settings;return ob.redo||!s.obDone&&!s.heightCm&&!s.age&&!s.goalKg&&!s.kcal&&!Log.all().length&&!Meds.count()};

function obRead(){
  for(const k of ["cm","kg","age","goal"]){const f=$("#ob"+k);if(f)ob[k]=f.value.trim()}
  for(const k of ["pg","nu","ed","hn","lk"]){const h=$("#ob"+k);if(h)ob[k]=h.checked}
}
/* Validated numbers or an error; the error is written under the field and the field gets aria-invalid. */
function obParse(){
  const o={};
  for(const [k,lbl,lo,hi,int] of [["cm","Boy",...RANGES.heightCm],["kg","Kilo",20,400,false],["age","Yaş",...RANGES.age]]){
    const v=num(ob[k],int);
    if(k==="age"&&v>0&&v<18)return {minor:true};
    if(isNaN(v)||v<lo||v>hi)return {err:int?T`${T(lbl)} ${lo} ile ${hi} arasında tam sayı olmalı`:T`${T(lbl)} ${lo} ile ${hi} arasında olmalı`,bad:k};
    o[k]=v;
  }
  o.goal=0;
  if(ob.dir!=="keep"){
    const g=num(ob.goal,false),lose=ob.dir==="lose";
    if(isNaN(g)||g<20||g>400)return {err:T("Hedef kilo 20 ile 400 arasında olmalı"),bad:"goal"};
    if(lose?g>=o.kg:g<=o.kg)return {err:lose?T("Hedef kilo şimdiki kilodan düşük olmalı"):T("Hedef kilo şimdiki kilodan yüksek olmalı"),bad:"goal"};
    const why=Algo.goalWhy(g,o.cm,o.kg);if(why)return {err:why,bad:"goal"};
    o.goal=g;
  }
  return o;
}
/* Pregnancy, nursing and eating-disorder answers are their own flags; the doctor/medication answer is written into the health note (a soft brake). */
const OB_HN="İlk kurulumda işaretlendi: hekim kontrolü ya da düzenli ilaç";
const obSig=()=>JSON.stringify([ob.cm,ob.kg,ob.age,ob.sex,ob.dir,ob.dir==="keep"?"":ob.goal,ob.job,ob.walk,ob.pg,ob.nu,ob.ed,ob.hn]);
const obNote=()=>[S.settings.healthNote,ob.hn&&OB_HN].filter(Boolean).join(". ").slice(0,500);
/* From the triage when both questions are answered, otherwise from the current setting. */
const obAct=()=>ob.job!==""&&ob.walk!==""?Algo.actFromTriage(+ob.job,+ob.walk):S.settings.act;
function obPlan(p){
  const q={kg:p.kg,cm:p.cm,age:p.age,sex:ob.sex},r0=riskInput(p.kg),inp={...r0,age:p.age,sex:ob.sex,cm:p.cm,goalKg:p.goal,healthNote:obNote(),pregnant:ob.pg||r0.pregnant,nursing:ob.nu||r0.nursing,edFlag:ob.ed||r0.edFlag};
  const t=Algo.suggestTarget({...inp,tdee:Algo.formulaTdee({...q,act:obAct()}),bmr:Algo.bmrMifflin(q)});
  return {kcal:t.kcal,note:t.note,protein:Algo.protein(inp).range,risk:Algo.riskFlags(inp)};
}
function obView(){
  const bad=k=>ob.bad===k?` aria-invalid="true" aria-describedby="oberr"`:"";
  const err=`<div class="ferr" id="oberr" role="alert">${esc(ob.err)}</div>`;
  /* The error text sits right under the faulty field, inside the card. */
  const fld=(k,lbl,val,small,mode,hint,noErr)=>`<div class="field"><label for="ob${k}">${lbl}${small?`<small>${small}</small>`:""}</label><input id="ob${k}" type="text" inputmode="${mode}"${hint?` enterkeyhint="${hint}"`:""} value="${esc(val)}" autocomplete="off"${bad(k)}></div>${!noErr&&ob.bad===k?err:""}`;
  const seg=(attr,opts,sel)=>`<div class="seg2" role="group">${opts.map(([v,l])=>`<button data-ob="${attr}:${v}" aria-pressed="${sel===v}">${T(l)}</button>`).join("")}</div>`;
  if(ob.step<0&&!ob.minor)return `<div class="about"><img src="logo.svg" alt="" width="96" height="96"><h2 class="m0">${T("NeoWell'e hoş geldin")}</h2><p class="tc mut m0">${T("Yemek, su, hareket ve sağlık ölçümlerini tek yerde tut; hedefini sana göre hesaplayalım.")}</p></div>
  <div class="chips mt-2 mb-2" role="group" aria-label="${T("Dil")}">${T.LANGS.map(([v,l])=>`<button class="chip" data-lang="${v}" aria-pressed="${S.settings.lang===v}">${l}</button>`).join("")}</div>
  <p class="tc hint">${T("Verilerin yalnızca bu telefonda durur.")}</p><div class="banner"><p>${T(NOTICE)}</p></div><div class="card">${swRow("data-comfy",S.settings.comfy,T("Yazıyı büyüt?"),T("Yazılar ve düğmeler büyür. Sonra Ayarlar'dan değiştirirsin."))}</div><button class="btn" data-ob="next">${T("Başla")}</button><button class="mt-2 btn ghost" data-obr="open">${T("Yedeğim var")}</button><button class="mt-2 lnk" data-ob="skip">${T("Şimdilik geç")}</button>`;
  /* Under 18: setup does not continue and the draft is gone; there is no skip or back, only correcting the age. */
  if(ob.minor)return `<h2>${T("NeoWell 18 yaş ve üzeri için")}</h2><div class="card"><p>${T("Büyüme çağında kalori ve kilo hedefleri farklıdır; bu uygulama onları hesaplamaz.")}</p><p>${T("Beslenme, kilo ya da spor konusunda bir yetişkinle ve hekiminle ya da diyetisyeninle konuş.")}</p><p class="hint">${T("Girdiğin bilgiler kaydedilmedi.")}</p></div><button class="btn ghost" data-ob="fixage">${T("Yaşımı yanlış girdim")}</button>`;
  const p=ob.shown===obSig()?obParse():null,ok=p&&!p.err&&!p.minor,pl=ok?obPlan(p):null;
  const rate=pl?pl.note==="Kilo verme"?T("Yavaş ve güvenli kilo verme hızına göre"):pl.note==="Kilo alma"?T("Yavaş kilo alma hızına göre"):T("Kilonu koruma düzeyine göre"):"";
  const target=ok?`<div class="card" id="obtarget"><h2 class="m0">${T("Günlük hedefin")}</h2><div class="lbl">${T("Kalori")}</div><div class="pc sumv num">${fint(pl.kcal)} <small>kcal</small></div>
    <div class="lbl">${T("Protein")}</div><div class="t-h1 b7 num">${pl.protein?`${pl.protein[0]}–${pl.protein[1]} <small class="mut">g</small>`:T("Hekiminle belirle")}</div><p class="p0 hint">${T(Algo.PROTEIN_NOTE)}</p>
    <p class="hint">${T("Verilerin yalnızca telefonunda durur.")} ${T(MED_NOTE)} <button class="wa ib lnk" data-pv="open">${T("Gizlilik ve veri")}</button></p>
    ${pl.risk.block?riskBox(pl.risk,T("Kalori açığı önermiyorum"))+(p.goal>p.kg?"":`<p class="hint">${T("Yukarıdaki değer kilonu koruma düzeyidir.")}</p>`):`<p class="hint">${T`${rate} hesaplandı. Kayıt girdikçe gerçek verine göre güncellenir. Tahmindir, tıbbi tavsiye değildir.`}</p>`}${energyHowAcc({kg:p.kg,cm:p.cm,age:p.age,sex:ob.sex,act:obAct()})}</div>`:"";
  const body=`<h2>${T("Seni tanıyalım")}</h2><p class="m0 mb-2 hint">${T("Günlük kalori ve protein hedefini buna göre hesaplarız.")}</p><div class="card">
    <div class="ob3">${fld("cm",T("Boy (cm)"),ob.cm,"","numeric","next",true)}${fld("kg",T("Kilo (kg)"),ob.kg,"","decimal","next",true)}${fld("age",T("Yaş"),ob.age,"","numeric","done",true)}</div>${["cm","kg","age"].includes(ob.bad)?err:""}
    <div class="mt-3 lbl">${T("Cinsiyet (isteğe bağlı)")}</div>${seg("sex",[["m","Erkek"],["f","Kadın"],["","Belirtmem"]],ob.sex)}
    <div class="mt-3 lbl">${T("Hedefin")}</div>${seg("dir",OB_DIRS,ob.dir)}
    ${ob.dir!=="keep"?fld("goal",T("Hedef kilo (kg)"),ob.goal,"","decimal","done"):""}
    <div class="mt-3 lbl">${T("Gününü nasıl geçiriyorsun?")}</div>${seg("job",[["0","Oturarak"],["1","Ayakta"],["2","Fiziksel iş"]],ob.job)}
    <div class="mt-3 lbl">${T("Günlük yürüyüşün")}</div>${seg("walk",[["0","5 bin adımdan az"],["1","5-9 bin"],["2","10 bin+"]],ob.walk)}
    <p class="hint">${T("Planlı antrenmanı sayma, onu ayrıca kaydedersin. Kalori hedefin buna göre başlar; birkaç hafta kayıttan sonra gerçek harcamandan düzelir.")}</p>${ob.bad?"":err}</div>
    <div class="card"><details class="acc"${ob.pg||ob.nu||ob.ed||ob.hn?" open":""}><summary>${T("Sağlık notu ekle")}</summary><p class="hint flush">${T("Önerilerin sana göre ihtiyatlı olması için. Hamilelik, yeme bozukluğu geçmişi, hekim kontrolü ya da ilaç varsa işaretle.")}</p>
    ${swRow('id="obpg"',ob.pg,T("Hamileyim"))}${swRow('id="obnu"',ob.nu,T("Emziriyorum"))}${swRow('id="obed"',ob.ed,T("Yeme bozukluğu geçmişim var"))}${swRow('id="obhn"',ob.hn,T("Hekim kontrolündeyim ya da düzenli ilaç kullanıyorum"))}</details></div>
    ${AL()?`<div class="card">${swRow('id="oblk"',ob.lk,T("Uygulama kilidi açılsın mı?"),T("Uygulamayı açarken telefonun ekran kilidi (parmak izi, yüz, PIN, desen) sorulur. Sonra Ayarlar'dan değiştirirsin."))}</div>`:""}${target}`;
  return `<div class="ta-r"><button class="lnk wa" data-ob="skip">${T("Şimdilik geç")}</button></div>${body}
  <button class="btn" data-ob="next">${ok?T("Başla"):T("Devam")}</button>`;
}
function obDone(){Object.assign(ob,obFresh());S.settings.obDone=S.settings.noticeOk=true;S.settings.obAt=dayKey();tab="today";logOff=0;save();render();window.scrollTo(0,0)}
function obFinish(){
  const p=obParse();if(p.err)return;
  const st=S.settings,pl=obPlan(p),lock=ob.lk;
  if(ob.job!==""&&ob.walk!=="")st.act=obAct();
  Object.assign(st,{heightCm:p.cm,age:p.age,sex:ob.sex,goalKg:p.goal});
  if(pl.kcal>=RANGES.kcal[0]&&pl.kcal<=RANGES.kcal[1])st.kcal=pl.kcal;
  if(ob.pg)setRisk("preg");if(ob.nu)setRisk("nurs");if(ob.ed)setRisk("ed");
  if(ob.hn){st.healthNote=obNote()}
  st.obSkipped=false;st.obNudge=true;
  add("weight",p.kg);
  obDone();scheduleReminders().then(setNotif);
  if(lock)lockEnable().then(e=>{if(e)toast(e);else render()});
}
document.addEventListener("click",ev=>{
  const el=ev.target.closest("[data-ob]");if(!el)return;
  const [a,v]=el.dataset.ob.split(":");
  obRead();
  if(a==="fixage"){Object.assign(ob,obFresh(),{step:0});return render()}
  if(ob.minor)return;
  if(a==="skip"){
    if(ob.redo){Object.assign(ob,obFresh());return render()}
    S.settings.obSkipped=true;obDone();scheduleReminders().then(setNotif);return;
  }
  if(ob.step<0){ob.step=0;render();const f=$("#obcm");if(f)f.focus();return}
  if(a==="sex"||a==="dir"||a==="job"||a==="walk"){ob[a]=v;ob.err=ob.bad="";return render()}
  const p=obParse();
  if(p.minor){Object.assign(ob,obFresh(),{minor:true});return render()}
  ob.err=p.err||"";ob.bad=p.bad||"";
  if(p.err){render();const f=$("#ob"+p.bad);if(f)f.focus();return}
  if(Algo.lbSuspect(p.kg,p.cm)&&ob.kgOk!==ob.kg){ob.kgOk=ob.kg;ob.err=T`${fmt(p.kg)} kg çok yüksek görünüyor. Libre (lb) yazmış olabilirsin: ${fmt(p.kg)} lb ≈ ${fmt(p.kg*0.45359237)} kg. Doğruysa Devam'a bir kez daha dokun.`;ob.bad="kg";render();$("#obkg").focus();return}
  if(ob.shown!==obSig()){ob.shown=obSig();render();$("#obtarget")?.scrollIntoView({block:"nearest"});return}
  obFinish();
});
Act.on("obmods",()=>openSheet(`<h3>${T("Hangilerini takip edelim?")}</h3><p class="hint flush">${T("Kapalı olanlar ekranında görünmez. İstediğini sonra Ayarlar'dan açarsın.")}</p>
  <div class="chips" id="omc">${OB_MODS.map(([k,l,ic])=>`<button class="chip" data-om="${k}" aria-pressed="false">${Icons.svg(ic)} ${T(l)}</button>`).join("")}</div><button class="mt-3 btn" data-om="save">${T("Kaydet")}</button>`));
Act.on("obmodsno",()=>{S.settings.modAsked=true;save();render()});
document.addEventListener("click",ev=>{
  const b=ev.target.closest("[data-om]");if(!b)return;
  if(b.dataset.om!=="save")return b.setAttribute("aria-pressed",String(b.getAttribute("aria-pressed")!=="true"));
  const on=[...document.querySelectorAll("#omc [aria-pressed=true]")].map(c=>c.dataset.om),st=S.settings;
  for(const [k,f] of [["med","medOn"],["fast","fastOn"],["bp","bpOn"],["bs","bsOn"]])if(on.includes(k))st[f]=true;
  if(on.includes("steps"))st.stepsAsked=false;
  st.modAsked=true;save();closeSheet();render();scheduleReminders().then(setNotif);
});
Act.on("obredo",()=>{Object.assign(ob,obFresh(),{step:0,redo:true});render();window.scrollTo(0,0)});
document.addEventListener("keydown",ev=>{
  if(ev.key==="Enter"&&ev.target.closest("#view")&&ev.target.id.startsWith("ob")&&ev.target.tagName==="INPUT"){
    if(ev.target.id==="obcm"){const n=$("#obkg");if(n){ev.preventDefault();return n.focus()}}
    if(ev.target.id==="obkg"){const n=$("#obage");if(n){ev.preventDefault();return n.focus()}}
    const b=$('[data-ob="next"]');if(b)b.click();
  }
});
