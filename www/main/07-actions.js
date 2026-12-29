/* ---------- data-act actions (registry: Act in kernel.js) ---------- */
const {on,onPre}=Act;
function reviewMilestone(){
  if(typeof ReviewLib==="undefined"||!isNative())return Promise.resolve({prompted:false,reason:"non_native"});
  const activeDays=new Set(Log.all().map(e=>e.day)).size;
  const hadCrisis=typeof Vitals!=="undefined"&&ReviewLib.hasRecentCrisis(Vitals.all(),dayKey());
  return ReviewLib.maybePrompt(
    {activeDays,streak:streak(),workouts:typeof Gym!=="undefined"?Gym.workouts().length:0,hadCrisis},
    {isNative:isNative(),plugin:plugin("Review"),getLastPromptMs:()=>Number(lsGet(ReviewLib.STORAGE_KEY))||0,setLastPromptMs:ms=>lsSet(ReviewLib.STORAGE_KEY,String(ms))}
  ).catch(e=>{console.warn("reviewMilestone",e);return {prompted:false,reason:"error"}});
}
on("water",()=>{
  const {glass,waterMl}=S.settings,e=add("water",glass);render();
  const t=dayKey(),top=sum("water",t,t),reached=top>=waterMl&&top-glass<waterMl;
  if(reached){scheduleReminders().then(setNotif);reviewMilestone();}
  toast(T`+${glass} ml, bugün ${Math.round(top)} / ${waterMl} ml`+(reached?T(". Günlük hedef tamam"):""),e.id);
});
on("weight",()=>sheetWeight());
on("goalhow",()=>openSheet(`<h3>${T("Hedefin nasıl hesaplandı?")}</h3>${Gym.goalHow()||`<p class="hint">${T("Hesabı göstermek için boy, yaş ve en az bir tartı gerekli.")}</p>`}<p class="hint">${T("Hedefi sen belirlersin; burası yalnız önerinin hesabıdır.")}</p>`));
on("yesterday",()=>repeatYesterday());
on("lateyest",()=>{
  const list=lateEntries(),y=keyOff(-1),t=dayKey();
  if(!list.length)return;
  list.forEach(e=>{e.day=y});
  if(!commit(()=>list.forEach(e=>{e.day=t})))return;
  render();toast(T`${list.length} kayıt dünkü güne taşındı`,()=>{list.forEach(e=>{e.day=t});save();render()});
});
on("lateok",()=>{const was=S.settings.lateOkDay;S.settings.lateOkDay=dayKey();save();render();toast("Bugüne ait sayıldı",()=>{S.settings.lateOkDay=was;save();render()})});
on("missmacro",()=>sheetMissing());
onPre("cp:",a=>sheetCopy(a.slice(3)));
on("own",()=>{ownOpen();$("#ft").focus()});
on("tplnew",()=>sheetTpl());
on("food",()=>sheetFood());
on("exercise",()=>sheetExercise());
on("note",()=>sheetNote());
on("backup",()=>sheetBackup());
on("recexp",()=>shareFile(`neowell-ham-kayit-${dayKey()}.json`,"Okunamayan kayıt","application/json",recovery.raw,true));
on("rectry",()=>{const s=load();if(recovery)return toast("Kayıt hâlâ okunamıyor");S=s;render();scheduleReminders().then(setNotif)});
on("recnew",()=>{
  const fresh=()=>{recovery=null;S=structuredClone(DEF);save();render();scheduleReminders().then(setNotif)};
  if(rawCopy(recovery.raw))fresh();
  else confirmSheet({title:"Boş başlansın mı?",body:"Ham kopya depolama dolu olduğu için saklanamıyor. Yedek almadıysan ya da dışa aktarmadıysan bu veri kaybolur. Yine de boş başlansın mı?",ok:"Boş başla",danger:true}).then(ok=>{if(ok&&recovery)fresh()});
});
const copyKey=(a,prefix)=>{const k=a.slice(prefix.length);return COPIES.some(([c])=>c===k)?k:null};
onPre("copy:",a=>{const k=copyKey(a,"copy:");if(k)shareFile(`neowell-kopya-${dayKey()}.json`,"Güvenlik kopyası","application/json",Store.get(k),true)});
on("copyseen",()=>{S.settings.copyAt="";save();render()});
onPre("copydel:",a=>{const k=copyKey(a,"copydel:");if(k){Store.del(k);otherBytes=lsOther();render()}});
on("databackup",()=>{tab="settings-data";render();sheetBackup()});
on("abfix",()=>{tab="settings-data";render()});
on("fullalarm",()=>exactAsk());
on("fullscreen",()=>{MW()?.fsiSettings().catch(()=>toast("Ayar ekranı açılamadı, telefon ayarlarında Tam ekran bildirimleri bul"))});
on("drive",()=>sheetDrive());
on("notiftest",()=>notifTest());
on("barcode",()=>barcodeRead());
on("stepsopen",()=>stepsOpen());
on("stepsadd",()=>sheetSteps());
on("steplen",()=>openSheet(`<h3>${T("Adım uzunluğunu ölç")}</h3><p class="flush hint">${T("Düz bir yerde saydığın adımlarla ölçtüğün mesafeyi yaz. Uzunluk yalnızca mesafe ve enerji tahmini için kullanılır; tıbbi ölçüm değildir.")}</p>
  <label class="lbl" for="slsteps">${T("Adım sayısı")}</label><input class="in num" id="slsteps" inputmode="numeric" value="20">
  <label class="lbl" for="slmeters">${T("Mesafe (metre)")}</label><input class="in num" id="slmeters" inputmode="decimal" placeholder="${T("Örn. 14,5")}" autofocus><button class="btn" data-go="steplen">${T("Kaydet")}</button>`));
function goStepLength(){
  const n=num($("#slsteps").value,true),m=num($("#slmeters").value);
  if(!(n>=10&&n<=200))return toast(T("Adım sayısını 10 ile 200 arasında yaz"));
  if(!(m>=1&&m<=500))return toast(T("Mesafeyi 1 ile 500 metre arasında yaz"));
  const cm=Math.round(m/n*10000)/100;
  if(!(cm>=30&&cm<=120))return toast(T("Bu ölçüm 30-120 cm aralığında değil; tekrar dene"));
  S.settings.stepLengthCm=Math.round(cm);save();closeSheet();render();toast(T`Adım uzunluğun ${Math.round(cm)} cm olarak kaydedildi`);
}
on("agego",()=>{tab="settings-profile";render();window.scrollTo(0,0)});
on("medsgo",()=>{tab="meds";render();window.scrollTo(0,0)});
on("walkgo",()=>{tab="steps";render();window.scrollTo(0,0)});
on("stepsno",()=>{S.settings.stepsAsked=true;save();render()});
on("mednono",()=>{S.settings.medNudgeOff=true;save();render()});
on("stepsoff",()=>{S.settings.stepsOn=false;save();motionStopAll();render();toast("Adım sayar kapatıldı. Eski adım kayıtların durur")});
on("bat",batFix);
on("oem1",()=>openDH("openAutostart"));
on("oem2",()=>openDH("openBattery"));
on("stepsfix",batFix);
on("stepshide",()=>{S.settings.stepWarnDay=calKey();save();render()});
on("profile",()=>{tab="settings-profile";render();window.scrollTo(0,0)});
on("health",()=>{
  const r=risk();
  openSheet(`<h3>${T("Sağlık notların")}</h3><div class="lbl">${T("Güvenlik frenin bilmesi gerekenler. Yalnız telefonda durur.")}</div>
  ${swRow('id="hpg"',r.pregnant,T("Hamileyim"))}${swRow('id="hnu"',r.nursing,T("Emziriyorum"))}
  ${r.ed?`<p class="hint">${T("Yeme düzeniyle ilgili bir işaret var: kalori açığı, oruç ve program önerileri kapalı. Bu işareti uygulamadan kaldıramazsın; hekimine ya da diyetisyenine danış.")}</p>`:swRow('id="hed"',false,T("Yeme bozukluğu geçmişim var"))}
  <label class="lbl" for="hn">${T("Hastalık, ilaç ve diğer notlar")}</label><textarea class="in" id="hn" maxlength="500">${esc(S.settings.healthNote)}</textarea><button class="btn" data-go="health">${T("Kaydet")}</button>`);
});
/* Hamilelik and emzirme are lifted only by the user's own confirmation; the eating-disorder sign is never lifted here. */
async function goHealth(){
  const st=S.settings,r=risk(),snap=structuredClone(st),note=$("#hn").value.trim().slice(0,500);
  const lifts=[["preg",r.pregnant,$("#hpg").checked,T("Artık hamile değil misin?")],["nurs",r.nursing,$("#hnu").checked,T("Artık emzirmiyor musun?")]];
  for(const [k,was,now,title] of lifts)if(was&&!now&&!await confirmSheet({title,body:T("Bu işaretle kapanan öneriler (kalori açığı, oruç, program, hatırlatmalar, döngü tahmini) yeniden açılır. Hâlâ başka bir durum varsa kutuyu açık bırak."),ok:T("Evet, kaldır")}))return;
  for(const [k,was,now] of lifts){if(now&&!was)setRisk(k);else if(was&&!now)liftRisk(k)}
  if($("#hed")?.checked)setRisk("ed");
  const old=st.healthNote,flags=st.pregnant+st.nursing;st.healthNote=note;
  if(!commit(()=>Object.assign(S.settings,snap)))return;
  closeSheet();render();
  if(flags===st.pregnant+st.nursing)toast(T("Kaydedildi"));
}
on("bksnooze",()=>{S.settings.bkSnoozeAt=dayKey();save();render()});
on("comfyon",()=>{S.settings.comfy=true;S.settings.comfyAsked=true;save();render()});
on("comfyno",()=>{S.settings.comfyAsked=true;save();render()});
on("riskok",()=>{confirmSheet({title:T("Hekimine danıştığını onayla"),body:T("Bu onayla sağlık notu, ilaç veya ölçüm kaynaklı yumuşak güvenlik frenleri 30 gün boyunca gevşetilir. Yalnız hekimine danıştıysan devam et."),ok:T("Onayla"),no:T("Vazgeç")}).then(ok=>{if(!ok)return;S.settings.riskClearedAt=dayKey();save();render();toast(T("Onaylandı, 30 gün geçerli"))})});
onPre("apply:",a=>{
  const raw=a.slice(6).trim(),v=Math.round(Number(raw)),[lo,hi]=RANGES.kcal;
  if(!raw||!Number.isFinite(v)||v<lo||v>hi)return toast(T`Kalori hedefi ${lo} ile ${hi} kcal arasında olmalı`);
  const why=kcalWhy(v);if(why)return toast(why);
  S.settings.kcal=v;save();render();toast(T`Kalori hedefi ${S.settings.kcal} kcal oldu`);
});
on("shownums",()=>{trendNums=!trendNums;render()});
on("recentson",()=>{S.settings.hideRecents=true;S.settings.recentsAsked=true;save();recentsSync();render()});
on("recentsno",()=>{S.settings.recentsAsked=true;save();render()});
on("keymissok",()=>{S.settings.keyMiss=false;save();render()});
on("reset",()=>{confirmSheet({title:"Tüm veriler silinsin mi?",body:`Tüm kayıtlar, güvenlik kopyası, kayıtlı yedek parolası silinecek. Paylaştığın dosyalar, Drive'a gönderdiklerin ve yedek klasöründeki dosyalar silinmez. Bu geri alınamaz. ${bkLast()}. Önce yedek al: Ayarlar > Veri ve yedek > Yedek al. Devam edilsin mi?`,ok:"Hepsini sil",danger:true}).then(ok=>{if(!ok)return;
  chain(S.settings.motionOn?motionStopAll():0,()=>chain(phClear(),photosOk=>chain(nativeWipe(["Motion","MedWake","Widget","QuickLog"]),nativeOk=>{
    if(!nativeOk)toast(NATIVE_FAIL);
    if(!photosOk||!nativeOk)return;
    BF()?.clear().catch(e=>console.warn("nw:bf-clear",e&&e.name||"err"));KV()?.resetKey?.().catch(e=>console.warn("nw:kv-reset",e&&e.name||"err"));if(typeof abName!=="undefined")abName="";if(typeof abErr!=="undefined")abErr="";cacheClean();["nw_state",...COPIES.map(([k])=>k)].forEach(k=>Store.del(k));[NetLog.KEY,BKPW_LS,RAM_LS,"nw_walkgps_no","nw_pdfok","nw_ocrok",ReviewLib.STORAGE_KEY].forEach(lsDel);ramCache=undefined;S=structuredClone(DEF);if(typeof T!=="undefined"&&T.use)T.use(S.settings.lang);save();recentsSync();logOff=0;render();scheduleReminders().then(setNotif);toast(T("Tüm veriler silindi"));
  })));
})});
