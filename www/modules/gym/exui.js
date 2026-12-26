"use strict";
/* Exercise library UI, stick-figure/photo detail sheet and the timed-set timer. Works with gym.js and the main-shell helpers. */
let gLQ="",gLReg="Tümü",gLCat="Tümü",gLEq="Tümü",gLN=40;
const EXCAT={g:"Güç",e:"Esneme",k:"Kardiyo",p:"Pliyometrik",d:"Denge"},EXKIND={w:"Ağırlık × tekrar",b:"Tekrar (vücut ağırlığı)",t:"Süreli tutuş",i:"Aralıklı (tur)",c:"Süre (dakika)"};

function exDef(e){
  const d=Object.assign({},FigTpl[e.tp]);if(!d.frames)return null;
  if(e.o)d.o=e.o;
  if(e.pr==="-")delete d.prop;
  else if(e.pr)d.prop={k:e.pr.split("@")[0],at:e.pr.split("@")[1]==="sh"?"shoulder":"wrist"};
  return d;
}
const exFig=(e,anim)=>{const d=exDef(e);return d?FigLib.svg(d,{anim,label:EX_GLOBAL.name(e)}):""};

/* ---- library screen ---- */
function exFiltered(){
  const q=tr(gLQ);
  return gExAll().filter(e=>(gLReg==="Tümü"||(e.r||e.g)===gLReg)&&(gLCat==="Tümü"||EXCAT[e.c]===gLCat)&&(gLEq==="Tümü"||e.q===gLEq)&&(!q||EX_GLOBAL.matches(e,q)));
}
function exListHtml(){
  const all=exFiltered(),list=all.slice(0,gLN);
  return (gLQ||exFilterN()?`<p class="hint flush">${T`${all.length} sonuç`}</p>`:"")+list.map(e=>`<button class="prow exrow" data-g="exinfo:${e.id}"><span class="exthumb" aria-hidden="true">${e.tp?exFig(e,false):""}</span><span class="grow"><b>${esc(EX_GLOBAL.name(e))}</b><span class="mut sm">${T(e.r||e.g)}${e.q?" · "+T(e.q):""}${e.l?" · "+exLv(e.l):""}</span></span><span class="plus">›</span></button>`).join("")
    +(all.length>list.length?`<button class="lnk" data-g="lmore">${T("Daha fazla göster")}</button>`:"")+(all.length?"":`<p class="hint">${T("Eşleşen egzersiz yok. Başka bir ad dene ya da filtreleri temizle.")}</p>`);
}
const exChips=(arr,cur,act)=>arr.map(x=>`<button class="chip" data-g="${act}:${x}" aria-pressed="${x===cur}">${T(x)}</button>`).join("");
/* A bare level ("başlangıç") reads ambiguously, so the word for level is added. */
const exLv=l=>l==="Başlangıç"?T("başlangıç seviyesi"):T`${T(l)} seviye`;
function viewExlib(){
  return `<div class="srch"><input class="in" id="glq" type="search" enterkeyhint="search" aria-label="${T("Egzersiz ara")}" placeholder="${T("Egzersiz ara")}" autocomplete="off" value="${esc(gLQ)}"><span id="glfb">${exFilterBtn()}</span></div>
  <div id="gllist" class="card exlist">${exListHtml()}</div>
  <p class="hint">${T("Egzersiz bilgileri genel bilgi amaçlıdır, kişisel antrenman ya da tıbbi tavsiye değildir. Fotoğraflar free-exercise-db (kamu malı) kaynaklıdır.")}</p>`;
}
const exFilterN=()=>[gLReg,gLCat,gLEq].filter(x=>x!=="Tümü").length;
const exFilterBtn=()=>{const n=exFilterN();return `<button class="btn ghost" data-g="lfilter" aria-label="${T("Filtre")}${n?T`, ${n} etkin`:""}">${T("Filtre")}${n?` <span class="badge num">${n}</span>`:""}</button>`};
/* [label, container id, action, options, current value] of the three filter chip groups. */
const exFilters=()=>[["Bölge","glreg","lreg",["Tümü",...EXREG],gLReg],["Tür","glcat","lcat",["Tümü",...Object.values(EXCAT)],gLCat],["Ekipman","gleq","leq",["Tümü",...GNEWQ],gLEq]];
function exFilterSheet(){
  openSheet(`<h3>${T("Filtre")}</h3>${exFilters().map(([lbl,id,act,arr,cur])=>`<div class="lbl">${T(lbl)}</div><div class="chips" id="${id}">${exChips(arr,cur,act)}</div>`).join("")}
  <button class="btn" data-g="closesheet" id="glok">${T`${exFiltered().length} sonucu göster`}</button><button class="lnk" data-g="lclear">${T("Filtreleri temizle")}</button>`);
}
const exRefreshChips=()=>{
  const fb=$("#glfb");if(fb)fb.innerHTML=exFilterBtn();const ok=$("#glok");if(ok)ok.textContent=T`${exFiltered().length} sonucu göster`;
  for(const [,id,act,arr,cur] of exFilters()){const el=$("#"+id);if(el)el.innerHTML=exChips(arr,cur,act)}
  const l=$("#gllist");if(l)l.innerHTML=exListHtml();
};

/* ---- detail sheet ---- */
function exHistLine(e){
  const h=gHistory(e.id).slice(0,3);if(!h.length)return "";
  const t=gTimed(e.id);
  return `<div class="my-2 mut sm">${T`Son: ${h.map(x=>`${fd(x.w.day)} ${t?T`${x.sets.map(s=>s.sec).join("/")} sn`:x.sets.map(s=>(s.kg?gW(s.kg)+"×":"")+s.reps+gRpeTx(s)).join(", ")}`).join(" · ")}`}</div>`;
}
/* Whole-history charts: one point per session, x axis proportional to the real date. Warm-up and unchecked sets are already excluded by gHistory. */
const EXMET={e:["Tahmini 1TM","kg"],t:["En ağır set","kg"],v:["Hacim","kg"]};
let exChM="e",exChI=null,exChId=null;
const exChRefresh=()=>{const b=$("#xch");if(b)b.innerHTML=exChartBody(exChId)};
function exSeries(id){
  return gHistory(id).reverse().map(h=>{
    const ws=gWork(h.sets),top=ws.reduce((a,s)=>(s.kg||0)>(a.kg||0)||((s.kg||0)===(a.kg||0)&&s.reps>a.reps)?s:a,ws[0]);
    return {d:h.w.day,x:Algo.dayNum(h.w.day),e:gBest(h.w,id),t:top.kg||0,r:top.reps,v:Algo.volume(h.sets)};
  });
}
function exChartSvg(pts,m,sel,tx){
  const W=340,H=150,pl=40,pr=10,pt=10,pb=24,vs=pts.map(p=>p[m]);
  let lo=Math.min(...vs),hi=Math.max(...vs);const pad=Math.max((hi-lo)*.1,hi*.02,1);lo=Math.max(0,lo-pad);hi+=pad;
  const x0=pts[0].x,x1=pts[pts.length-1].x,X=p=>pl+(W-pl-pr)*(x1>x0?(p.x-x0)/(x1-x0):.5),Y=v=>pt+(H-pt-pb)*(1-(v-lo)/(hi-lo));
  const grid=[0,1,2].map(t=>{const v=lo+(hi-lo)*t/2,y=Y(v);return `<line x1="${pl}" x2="${W-pr}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--line)"/><text x="${pl-6}" y="${(y+3.5).toFixed(1)}" text-anchor="end">${fint(Units.w(v))}</text>`}).join("");
  const line=pts.map((p,k)=>(k?"L":"M")+X(p).toFixed(1)+" "+Y(p[m]).toFixed(1)).join("");
  const hit=pts.map((p,k)=>{const a=k?(X(pts[k-1])+X(p))/2:pl,b=k<pts.length-1?(X(p)+X(pts[k+1]))/2:W-pr;
    return `<rect x="${a.toFixed(1)}" y="0" width="${(b-a).toFixed(1)}" height="${H}" fill="transparent" data-g="chp:${k}"/>`}).join("");
  const sp=pts[sel];
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${EXMET[m][0]} grafiği, ${pts.length} seans, ${tx[0]}, ${tx[tx.length-1]}. Tüm değerler grafiğin altındaki tabloda">${grid}<path d="${line}" fill="none" stroke="var(--exercise)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  ${pts.length<=40?pts.map(p=>`<circle cx="${X(p).toFixed(1)}" cy="${Y(p[m]).toFixed(1)}" r="2.6" fill="var(--exercise)"/>`).join(""):""}
  <circle cx="${X(sp).toFixed(1)}" cy="${Y(sp[m]).toFixed(1)}" r="5" fill="var(--card)" stroke="var(--exercise)" stroke-width="2.6"/>
  <text x="${pl}" y="${H-6}" text-anchor="start">${fd(pts[0].d)}</text><text x="${W-pr}" y="${H-6}" text-anchor="end">${fd(pts[pts.length-1].d)}</text>${hit}</svg>`;
}
function exChartBody(id){
  const pts=exSeries(id);if(!pts.length)return "";
  const m=exChM,sel=exChI!=null&&exChI<pts.length?exChI:pts.length-1,p=pts[sel];
  const vt=q=>m==="t"?`${gW(q.t)||0} ${Units.wu()} × ${q.r}`:`${fint(Units.w(q[m]))} ${Units.wu()}`,val=vt(p),tx=pts.map(q=>`${fd(q.d)} · ${vt(q)}`);
  const body=pts.length<2?`<p class="hint">Grafik için en az iki seans gerekir. Şimdilik tek seans var.</p>`:exChartSvg(pts,m,sel,tx)+ptsTable(tx);
  return `<div class="chips my-2">${Object.keys(EXMET).map(k=>`<button class="chip" data-g="chm:${k}" aria-pressed="${k===m}">${EXMET[k][0]}</button>`).join("")}</div>
  <div class="num" aria-live="polite"><b>${val}</b> <span class="mut sm">${fd(p.d)}, ${sel+1}/${pts.length}. seans</span></div>${body}`;
}
function exCharts(id){
  if(gKind(id)!=="w"||!gHistory(id).length)return "";
  exChM="e";exChI=null;exChId=id;
  return `<div id="xch">${exChartBody(id)}</div><p class="hint">${T("Tüm geçmiş. 1TM setten hesaplanan bir tahmindir (Epley). Grafiğe dokununca o seansın değeri görünür.")}</p>`;
}
/* Safe visual overrides for audited exercise photos without deleting binary assets or IDs:
   - platepinch: frame 0 shows floor pickup squat -> static frame 1 hold.
   - backextfloor, buttkick: new watermark-free studio frame 0 ready; frame 1 awaits image quota reset -> static frame 0.
   - remaining fig entries: partner/wrong-exercise/cropped/logo-heavy photos shown via FigLib SVG until replaced.
   (bike, revrow, quadstretch, hamcalfstretch, seatedhamstretch, pushuptri, sidequad, hipflexor, standhipflexor, shoulderstretch, tristretch, wgstretch, ballwoodchop, and ex3d/mv/* were replaced with verified matched watermark-free frames.) */
const EX_PHOTO_FIX={
  backextfloor:{mode:"static",frame:0},
  buttkick:{mode:"static",frame:0},
  buttkick1:{mode:"fig"},
  widepull:{mode:"fig"},
  stepupknee:{mode:"fig"},
  midback:{mode:"fig"},
  longjump:{mode:"fig"},
  plyopushup:{mode:"fig"},
  platepinch:{mode:"static",frame:1},
  flutter:{mode:"fig"},
  legpullin:{mode:"fig"},
  jumpsquat:{mode:"fig"},
  seatedglute:{mode:"fig"},
  overheadlat:{mode:"fig"},
  chairsquat:{mode:"fig"},
  cablelat:{mode:"fig"},
  sideleg:{mode:"fig"},
  thruster:{mode:"fig"},
  clean:{mode:"fig"},
  cleanjerk:{mode:"fig"},
  cleanpress:{mode:"fig"}
};
const EX_DUP_NOTES={
  pushupclose:["Gösterim standart şınav hareketidir; bu varyasyonda eller omuz genişliğinden daha dar konumlandırılır.","The visual shows a standard push-up; in this variation, place your hands narrower than shoulder width."],
  pushuptri:["İpucu: Eller elmas biçiminde göğüs altında yaklaştırılır; dirsekler gövdeye yakın iner (triseps odaklı).","Tip: Place your hands close in a diamond shape under your chest and keep elbows tucked (triceps focus)."],
  bbguillotine:["Uyarı: Giyotin bench press boyun ve omuz eklemine yüksek yük bindirir; hafif ağırlık ve güvenlik barı kullan.","Warning: Guillotine bench press stresses the neck and shoulders; use light weight with safety bars."],
  fd_neck_press:["Uyarı: Boyna indirilen bench press boyun ve omuz eklemine yüksek yük bindirir; hafif ağırlık ve güvenlik barı kullan.","Warning: Neck press heavily stresses the neck and shoulders; use light weight with safety bars."],
  fd_push_press_behind_the_neck:["Uyarı: Ense arkası itiş omuz eklemini ve boynu zorlar; hareket açıklığın kısıtlıysa önden press tercih et.","Warning: Behind-the-neck pressing strains shoulders and neck; use front pressing if mobility is limited."],
  fd_standing_barbell_press_behin:["Uyarı: Ense arkası itiş omuz eklemini ve boynu zorlar; hareket açıklığın kısıtlıysa önden press tercih et.","Warning: Behind-the-neck pressing strains shoulders and neck; use front pressing if mobility is limited."],
  fd_wide_grip_pulldown_behind_th:["Uyarı: Ense arkası çekiş omuz ve boyun eklemini zorlar; başı öne eğmeden kontrollü yap veya önden çek.","Warning: Behind-the-neck pulldown strains shoulders and neck; avoid jutting your head forward or pull to the front."],
  handstand:["Güvenlik: Duvar desteği kullan, düşme alanını boş tut; boyun basıncında dur.","Safety: Use wall support, keep the landing area clear, and stop on neck pressure."]
};
function exPhotoHtml(e){
  if(!e)return "";
  const fix=Object.prototype.hasOwnProperty.call(EX_PHOTO_FIX,e.id)?EX_PHOTO_FIX[e.id]:null;
  if(fix){
    if(fix.mode==="fig")return e.tp?`<span class="exfig" aria-hidden="true">${exFig(e,true)}</span>`:"";
    if(fix.mode==="static"&&e.im>0){
      const f=fix.frame<e.im?fix.frame:0;
      return `<span class="exph exph-static" aria-hidden="true"><img src="ex/${e.id}/${f}.webp" alt="" loading="lazy"></span>`;
    }
  }
  return e.im>0?`<span class="exph" aria-hidden="true"><img src="ex/${e.id}/0.webp" alt="" loading="lazy">${e.im>1?`<img class="b" src="ex/${e.id}/1.webp" alt="" loading="lazy">`:""}</span>`:"";
}
function exSheet(id){
  const e=gEx(id);
  const has3dMv=typeof Ex3D!=="undefined"&&!!Ex3D.moveKey(e);
  const photos=!has3dMv?exPhotoHtml(e):"";
  const lang=T.lang();
  const dupNote=EX_DUP_NOTES[e.id]?`<p class="hint">${esc(EX_DUP_NOTES[e.id][lang==="tr"?0:1])}</p>`:"";
  const rawSteps=lang==="tr"?(EXCUE[e.tp]||[]):lang==="en"?(Array.isArray(e.st)&&e.st.length?e.st:(EXCUE_EN[e.tp]||[])):(EXCUE_EN[e.tp]||[]);
  const cues=rawSteps.map(c=>`<li>${esc(c)}</li>`).join("");
  const canForm=typeof FormCheck!=="undefined"&&!!FormCheck.ruleFor(e);
  const w=gActive(),inW=w&&w.ex.some(x=>x.id===id);
  openSheet(`<h3>${esc(EX_GLOBAL.name(e))}</h3><div class="mut sm">${T(e.r||e.g)}${e.q?" · "+T(e.q):""}${e.l?" · "+exLv(e.l):""}${e.c?" · "+T(EXCAT[e.c]):""}</div>
  <div id="ex3d" class="my-2"></div>
  ${photos?`<div class="exvis">${photos}</div>`:""}
  ${dupNote}
  ${canForm?`<button type="button" class="btn ghost my-2" id="exformbtn">${T("Kamera ile form kontrolü (Beta)")}</button>`:""}
  ${cues?`<ul class="cues">${cues}</ul>`:""}
  <div class="mut sm">${T("Kayıt türü:")} ${T(EXKIND[e.k||"w"])}</div>${exHistLine(e)}${exCharts(id)}
  <div class="mt-3 btns"><button class="btn" data-g="exadd:${id}">${inW?T("Antrenmanda ekli"):T("Antrenmana ekle")}</button><button class="btn ghost" data-g="closesheet">${T("Kapat")}</button></div>`);
  if(typeof Ex3D!=="undefined")Ex3D.mount($("#ex3d"),e);
  const fb=$("#exformbtn");
  if(fb&&typeof FormCheckUI!=="undefined")fb.onclick=()=>FormCheckUI.open(e);
}
function gSheetHistSimple(exId,h){
  const ex=gEx(exId);
  openSheet(`<h3>${esc(EX_GLOBAL.name(ex))}</h3>${h.length?`<table><thead><tr><th>${T("Tarih")}</th><th>${T("Setler")}</th></tr></thead><tbody>${h.slice(0,gExHist).map(x=>`<tr><td>${fd(x.w.day)}</td><td class="num">${x.sets.map(s=>gSetLine(exId,s)).join(" · ")}</td></tr>`).join("")}</tbody></table>${h.length>gExHist?`<button class="lnk" data-g="hmore:${exId}">${T`Daha fazla göster (${h.length-gExHist})`}</button>`:""}`:`<p class="hint">${T("Bu egzersizle tamamladığın setler burada görünür.")}</p>`}<button class="btn" data-g="closesheet">${T("Kapat")}</button>`);
}
const exKindSec=(id,sec)=>gKind(id)==="c"?T`${Math.round(sec/60)} dk`:T`${sec} sn`;

/* ---- timed-set timer ---- */
/* Queued so that a quick ✓ followed by Skip cannot run its cancel before the previous schedule and leave the notification armed. */
let gLnQ=Promise.resolve();
const gLn=f=>gLnQ=gLnQ.then(()=>{const ln=plugin("LocalNotifications");return ln&&f(ln)}).catch(e=>console.warn("nw:gym-ln",e&&e.name||"err"));
const gNotify=(at,title,body,id=9001)=>gLn(async ln=>{await ln.cancel({notifications:[{id}]});await lnSchedule(ln,[{id,title,body,schedule:{at:new Date(at),allowWhileIdle:true},extra:{act:"open",tab:"gym"}}])});
const gNotifyCancel=(id=9001)=>gLn(ln=>ln.cancel({notifications:[{id}]}));
function gTimStop(){if(gTim){gTim=null;gNotifyCancel()}}
/* A set or exercise moved or was removed: the running set timer follows its own set and stops only when that set is gone. f(ei,si) returns the new position fields, or null to stop. */
function gTimMap(f){if(gTim){const r=f(gTim.ei,gTim.si);if(r)Object.assign(gTim,r);else gTimStop()}}
const gTimNotify=(t,name)=>gNotify(t.end,t.phase==="rest"?T("Sıradaki tur başlıyor"):T("⏱ Süre doldu"),name);
function gTimStart(ei,si){
  const w=gActive();if(!w)return;
  const x=w.ex[ei],s=x&&x.sets[si];if(!s)return;
  if(gTim&&gTim.ei===ei&&gTim.si===si&&gTim.phase==="work"){gTimStop();return render()}
  if(!(s.sec>0))return toast(T("Önce süreyi yaz"));
  gTimStop();gRestSet(0);
  gTim={ei,si,end:Date.now()+s.sec*1000,total:s.sec,phase:"work"};
  gTimNotify(gTim,gEx(x.id).n);
  render();exTick();
}
function gTimBar(){
  const t=gTim;
  if(!t)return `<div class="rest tim" id="gtim" hidden><div><span class="mut" id="gtl"></span><b class="num" id="gtv"></b></div><button data-g="tadd:-10">−10</button><button data-g="tadd:10">+10</button><button data-g="tstop">${T("Bitir")}</button></div>`;
  return `<div class="rest tim" id="gtim"><div><span class="mut" id="gtl">${exTimLabel()}</span><b class="num" id="gtv">${gClock(t.end-Date.now())}</b></div><button data-g="tadd:-10">−10</button><button data-g="tadd:10">+10</button><button data-g="tstop">${t.phase==="rest"?T("Atla"):T("Bitir")}</button></div>`;
}
function exTimLabel(){
  const t=gTim,w=gActive(),x=w&&w.ex[t.ei];
  return t.phase==="rest"?T("Dinlenme"):T`${x?gEx(x.id).n:""}, ${t.si+1}. set`;
}
function gTimDone(skip){
  const w=gActive(),t=gTim;gTim=null;
  if(!w||!t)return;
  const x=w.ex[t.ei],s=x&&x.sets[t.si];if(!s)return;
  if(!skip)gVib([300,120,300,120,300]);
  const kind=gKind(x.id);
  if(t.phase==="work"){
    s.done=true;save();
    const nx=x.sets[t.si+1];
    if(kind==="i"&&nx&&!nx.done&&nx.sec>0){
      gTim={ei:t.ei,si:t.si+1,end:Date.now()+20000,total:20,phase:"rest"};
      gTimNotify(gTim,gEx(x.id).n);
    }else{gNotifyCancel();gRestStart(w,t.ei)}
    toast(T`${gEx(x.id).n}: ${t.si+1}. set tamamlandı`);
  }else{
    const nx=x.sets[t.si];
    if(nx&&!nx.done&&nx.sec>0){gTim={ei:t.ei,si:t.si,end:Date.now()+nx.sec*1000,total:nx.sec,phase:"work"};gTimNotify(gTim,gEx(x.id).n)}
    else gNotifyCancel();
  }
  render();
}
function exTick(){
  // $ is defined in the main script; on a slow phone this interval can fire before it.
  const bar=document.getElementById("gtim");if(!bar)return;
  const t=gTim;
  if(!t){bar.hidden=true;return}
  if(tab!=="gym"||!gActive())return;
  const left=t.end-Date.now();
  if(left<=0)return gTimDone();
  bar.hidden=false;$("#gtl").textContent=exTimLabel();$("#gtv").textContent=gClock(left);
}
setInterval(exTick,1000);

/* ---- plates and warm-up ---- */
const exPlateIn=()=>({kg:num($("#pk").value),bar:num($("#pb").value)});
/* Upper bound: the Algo.plates loop is proportional to the target, so a huge number would freeze the page. */
const exPlateOk=({kg,bar})=>kg>0&&kg<=KG_MAX&&bar>=5&&bar<=50,EXPLATE_HINT="Hedef 1000 kg'a kadar, bar 5-50 kg olmalı";
function exPlateCalc(){
  const {kg,bar}=exPlateIn(),box=$("#pres");
  if(!exPlateOk({kg,bar})){box.innerHTML=`<p class="hint">${T(EXPLATE_HINT)}.</p>`;return}
  if(S.bar!==bar){S.bar=bar;save()}
  const p=Algo.plates(kg,bar,S.plates),wu=Algo.warmup(kg,bar,S.plates);
  box.innerHTML=`<div class="stat"><div class="k">${T("Bir tarafa")}</div><div class="v num">${p.side.join(" + ")||T("yalnız bar")} kg</div></div>
  ${p.made!==kg?`<p class="hint">${T`Tam yapılamıyor, en yakın: ${fkg(p.made)} kg`}</p>`:""}
  ${wu.length?`<div class="lbl">${T("Isınma")}</div><div class="num">${wu.map(x=>`${fkg(x.kg)} × ${x.reps}`).join(", ")}</div>`:""}`;
}
function exPlateSheet(ei){
  const x=gActive().ex[ei],sug=gSuggest(x.id),w=x.sets.find(s=>!s.w&&s.kg>0),kg=w?w.kg:sug?sug.kg:"";
  openSheet(`<h3>${esc(gEx(x.id).n)}</h3><div class="lbl">${T("Hedef ağırlık (kg)")}</div><input class="in num" id="pk" inputmode="decimal" value="${fkg(kg)}">
  <div class="lbl">${T("Bar (kg)")}</div><input class="in num" id="pb" inputmode="decimal" value="${fkg(S.bar)}"><div id="pres"></div>
  <div class="btns"><button class="btn" data-g="wadd:${ei}">${T("Isınmayı antrenmana ekle")}</button><button class="btn ghost" data-g="closesheet">${T("Kapat")}</button></div>`);
  $("#pk").oninput=$("#pb").oninput=exPlateCalc;exPlateCalc();
}
/* Moves of the same region and equipment (and kind) as a flagged move, not flagged themselves and not already in the workout. */
function exAlternatives(w,id,max=8){
  const e=gEx(id),have=new Set(w.ex.map(x=>x.id));
  return gExAll().filter(a=>a.id!==id&&a.r===e.r&&a.q===e.q&&gKind(a.id)===gKind(id)&&!have.has(a.id)&&!gFlagged(a.id)).slice(0,max);
}
function exAltSheet(ei){
  const w=gActive(),id=w.ex[ei].id,list=exAlternatives(w,id);
  openSheet(`<h3>${T`${esc(gEx(id).n)}: benzer egzersizler`}</h3>${list.length?`<div class="plist">${list.map(a=>`<button class="prow" data-g="exadd:${a.id}"><span class="grow"><b>${esc(a.n)}</b></span></button>`).join("")}</div>`:`<p class="mut">${T("Aynı bölge ve ekipmanda başka egzersiz bulunamadı.")}</p>`}
  <p class="hint">${T("Yalnız aynı bölgeyi çalıştıran egzersizlerin listesidir; ne olduğunu ya da ne yapman gerektiğini söylemez. Devam eden bir rahatsızlık için hekimine danış.")}</p><button class="btn ghost" data-g="closesheet">${T("Kapat")}</button>`);
}
const EXRANGES=["5-8","8-12","12-15"];
function exRangeSheet(ei){
  const id=gActive().ex[ei].id,c=Object.assign({lo:8,hi:12},S.exCfg[id]);
  openSheet(`<h3>${esc(gEx(id).n)}</h3><div class="lbl">Tekrar aralığı</div><div class="chips">${EXRANGES.map(r=>`<button class="chip" data-g="rngset:${ei}:${r}" aria-pressed="${r===c.lo+"-"+c.hi}">${r}</button>`).join("")}</div>
  <p class="hint">${T("Tüm setlerde üst tekrara ulaşınca öneri ağırlığı artırır.")}</p><button class="btn ghost" data-g="closesheet">${T("Kapat")}</button>`);
}
function exRangeSet(ei,r){
  const id=gActive().ex[ei].id,[lo,hi]=r.split("-").map(Number);
  gCfg(id,r==="8-12"?{lo:null,hi:null}:{lo,hi});
  save();closeSheet();render();toast(T`Tekrar aralığı ${r}`);
}
const EXRESTS=[0,30,45,60,75,90,120,150,180,240];
function exRestSheet(ei){
  const id=gActive().ex[ei].id,cur=S.exCfg[id]&&S.exCfg[id].rest,def=gRestDef(id);
  openSheet(`<h3>${esc(gEx(id).n)}</h3><div class="lbl">${T("Dinlenme süresi")}</div><div class="chips"><button class="chip" data-g="rstset:${ei}:d" aria-pressed="${cur==null}">${T`Varsayılan (${gRestTx(def)})`}</button>${EXRESTS.map(v=>`<button class="chip" data-g="rstset:${ei}:${v}" aria-pressed="${v===cur}">${gRestTx(v)}</button>`).join("")}</div>
  <p class="hint">${T("Set ✓ sonrası sayaç bu süreyle başlar, bitince ekran kapalıyken de bildirim gelir. Sayaçta ±15 ve Atla her zaman var.")}</p><button class="btn ghost" data-g="closesheet">${T("Kapat")}</button>`);
}
function exRestSet(ei,v){
  const id=gActive().ex[ei].id,sec=v==="d"?null:+v;
  if(sec!=null&&!EXRESTS.includes(sec))return;
  gCfg(id,{rest:sec});save();closeSheet();render();toast(T`Dinlenme ${gRestTx(gRestSec(id))}`);
}
function exWarmAdd(ei){
  const v=exPlateIn(),x=gActive().ex[ei];
  if(!exPlateOk(v))return toast(T(EXPLATE_HINT));
  // Adding again refreshes the pending warm-ups; completed ones stay and their weights are not added twice.
  const done=x.sets.filter(s=>s.w&&s.done),wu=Algo.warmup(v.kg,v.bar,S.plates).filter(t=>!done.some(s=>s.kg===t.kg));
  if(!wu.length)return toast(T(done.length?"Isınma setleri zaten tamamlandı":"Isınma için hedef barın üstünde olmalı"));
  x.sets=done.concat(wu.map(t=>({kg:t.kg,reps:t.reps,done:false,w:true}))).sort((a,b)=>a.kg-b.kg).concat(x.sets.filter(s=>!s.w));
  save();closeSheet();render();toast(T("Isınma setleri eklendi"));
}

/* ---- clicks (the actions gClick does not handle) ---- */
function exClick(a,p1,p2){
  const ei=+p1;
  switch(a){
    case "gdb":S.dbStep=+p1;save();return render();
    case "gpl":{
      const v=+p1,on=S.plates.includes(v);
      if(on&&S.plates.length===1)return toast("En az bir plaka kalmalı");
      S.plates=GPLATE_ALL.filter(x=>x===v?!on:S.plates.includes(x));save();return render();
    }
    case "lib":tab="exlib";return render();
    case "lfilter":return exFilterSheet();
    case "lclear":gLReg=gLCat=gLEq="Tümü";gLN=40;return exRefreshChips();
    case "lreg":gLReg=p1;gLN=40;return exRefreshChips();
    case "lcat":gLCat=p1;gLN=40;return exRefreshChips();
    case "leq":gLEq=p1;gLN=40;return exRefreshChips();
    case "lmore":gLN+=60;{const l=$("#gllist");if(l)l.innerHTML=exListHtml()}return;
    case "exinfo":return exSheet(p1);
    case "exadd":{
      let wk=gActive();
      if(!wk){gStart(null);wk=gActive()}
      if(!wk)return;
      if(wk.ex.some(x=>x.id===p1)){closeSheet();tab="gym";return render()}
      gAddEx(wk,p1);save();closeSheet();tab="gym";render();toast(T`${gEx(p1).n} antrenmana eklendi`);return;
    }
    case "chm":exChM=p1;exChI=null;return exChRefresh();
    case "chp":exChI=ei;return exChRefresh();
    case "plate":return exPlateSheet(ei);
    case "flag":{
      const id=gActive().ex[ei].id,was=gFlagged(id);
      gCfg(id,{flag:was?null:dayKey()});save();closeSheet();render();
      return toast(was?T("İşaret kaldırıldı"):T("İşaretlendi; 14 gün ağırlık artırma önerisi kapalı"));
    }
    case "alt":return exAltSheet(ei);
    case "rng":return exRangeSheet(ei);
    case "rngset":return exRangeSet(ei,p2);
    case "rst":return exRestSheet(ei);
    case "rstset":return exRestSet(ei,p2);
    case "wadd":return exWarmAdd(ei);
    case "tstart":return gTimStart(+p1,+p2);
    case "tstop":if(gTim)gTimDone(true);return;
    case "tadd":{
      if(!gTim)return;
      const x=gActive()?.ex[gTim.ei];
      gTim.end=Math.max(Date.now()+1000,gTim.end+p1*1000);gTimNotify(gTim,x?gEx(x.id).n:"");exTick();return;
    }
  }
}
