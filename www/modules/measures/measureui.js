"use strict";
/* Body measures (waist, hip, chest, arm, thigh): add sheet and Trend card. */
let mAll=false,msel="waist";
const mLast=k=>{const a=S.measures.filter(m=>m.k===k);return a.length?a[a.length-1]:null};
/* Display labels are longer than the bare body-part names so they cannot collide with the muscle-region labels ("Bel" is the lower back there, the waist here). Stored values, ids and the CSV export keep MNAME. */
const MLABEL={waist:"Bel çevresi",hip:"Kalça çevresi",chest:"Göğüs çevresi",arm:"Kol çevresi",thigh:"Uyluk çevresi",fat:"Yağ oranı"},mName=k=>T(MLABEL[k]);
const mChips=id=>`<div class="chips" id="${id}">${Algo.MEASURES.map(k=>`<button class="chip" data-ms="k:${k}" aria-pressed="${k===msel}">${mName(k)}</button>`).join("")}</div>`;

/* `day` is the day of the record being edited; saving replaces that day's value, a changed day moves it. */
let mEditDay="";
function sheetMeasures(day=""){
  const l=day?S.measures.find(m=>m.day===day&&m.k===msel):mLast(msel);
  mEditDay=day;
  openSheet(`<h3>${T(day?"Ölçüyü düzenle":"Ölçü ekle")}</h3>${day?"":`<div class="lbl">${T("Bölge")}</div>${mChips("mk")}`}<label class="lbl" for="fv">${T(msel==="fat"?"Yağ oranı (%)":"Ölçü (cm)")}</label><input class="in num" id="fv" inputmode="decimal" placeholder="${T("örn. 86,5")}" value="${l?fmt(l.v):""}" autocomplete="off" autofocus onfocus="this.select()"><div class="ferr" id="merr" role="alert"></div>${dayOptions(false,day||undefined)}<button class="btn" data-ms="go">${T("Kaydet")}</button>`);
}
async function goMeasures(){
  const v=num($("#fv").value);
  const [lo,hi]=Algo.measureRange(msel);
  if(!(v>=lo&&v<=hi))return ferr("merr",msel==="fat"?T`Yağ oranını yüzde olarak yaz (${lo} ile ${hi} arası), örneğin 24,5`:T("Ölçüyü santimetre olarak yaz (20 ile 250 arası), örneğin 86,5"));
  const prev=S.measures;
  if(mEditDay&&fday()!==mEditDay&&prev.some(m=>m.day===fday()&&m.k===msel)&&!await confirmSheet({title:T("Bu günün ölçümü değişsin mi?"),body:T`${fd(fday())} gününde ${mName(msel)} ölçümü var. Devam edersen o gün bu değerle değişir.`,ok:"Değiştir"}))return;
  S.measures=Algo.cleanMeasures([...prev.filter(m=>!(m.day===mEditDay&&m.k===msel)),{day:fday(),k:msel,v}]);
  if(!commit(()=>{S.measures=prev}))return;
  closeSheet();render();
  toast(T`${mName(msel)} ${fmt(Math.round(v*10)/10)} ${MUNIT(msel)} kaydedildi`,()=>{S.measures=prev;save();render()});
}

function mChart(list){
  if(list.length<2)return `<p class="hint">${T("Grafik için aynı bölgeden en az iki ölçü gir.")}</p>`;
  const W=340,H=150,pl=36,pr=10,pt=10,pb=24,d0=Algo.dayNum(list[0].day),span=Math.max(1,Algo.dayNum(list[list.length-1].day)-d0);
  let lo=Math.min(...list.map(m=>m.v)),hi=Math.max(...list.map(m=>m.v));const pay=Math.max((hi-lo)*.15,1);lo-=pay;hi+=pay;
  const X=m=>pl+(W-pl-pr)*(Algo.dayNum(m.day)-d0)/span,Y=v=>pt+(H-pt-pb)*(1-(v-lo)/(hi-lo));
  let grid="";for(let t=0;t<=3;t++){const v=lo+(hi-lo)*t/3,y=Y(v);grid+=`<line x1="${pl}" x2="${W-pr}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--line)"/><text x="${pl-6}" y="${(y+3.5).toFixed(1)}" text-anchor="end">${fmt(v,0)}</text>`}
  const line=list.map((m,i)=>(i?"L":"M")+X(m).toFixed(1)+" "+Y(m.v).toFixed(1)).join(""),
    dots=list.map(m=>`<circle cx="${X(m).toFixed(1)}" cy="${Y(m.v).toFixed(1)}" r="3.5" fill="var(--prim)"/>`).join(""),
    tx=list.map(m=>`${fd(m.day)} · ${fmt(m.v)} ${MUNIT(msel)}`),tip=esc(JSON.stringify(list.map((m,i)=>[+X(m).toFixed(1),+Y(m.v).toFixed(1),tx[i]])));
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${T`${mName(msel)} ölçü grafiği, ${list.length} ölçüm, son değer ${fmt(list[list.length-1].v)} ${MUNIT(msel)}. Tüm değerler grafiğin altındaki tabloda`}" data-tip="${tip}">${grid}<path d="${line}" fill="none" stroke="var(--prim)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${dots}<text x="${pl}" y="${H-6}" text-anchor="start">${fd(list[0].day)}</text><text x="${W-pr}" y="${H-6}" text-anchor="end">${fd(list[list.length-1].day)}</text></svg>${ptsTable(tx)}`;
}
function measureCard(){
  const addBtn=`<button class="btn ghost" data-ms="open">${T("Ölçü ekle")}</button>`;
  if(!S.measures.length)return `<h2>${T("Vücut ölçüleri")}</h2>${emptyCard("weight",T("İlk ölçünü ekle"),T("Kilo sabit kalsa da bel, kalça, göğüs, kol, uyluk ölçülerin ve yağ oranın ilerlemeyi gösterebilir."),addBtn)}`;
  const list=S.measures.filter(m=>m.k===msel),l=list[list.length-1],f=list[0],w=mLast("waist"),cm=S.settings.heightCm;
  const stats=l?`<div class="stats"><div class="stat"><div class="k">${T("Son")}</div><div class="v num">${fmt(l.v)} ${MUNIT(msel)}</div></div>${list.length>1?`<div class="stat"><div class="k">${T`${fd(f.day)}'den beri`}</div><div class="v num">${fmtS(l.v-f.v)} ${MUNIT(msel)}</div></div>`:""}</div>`:"";
  const whtr=w&&cm>0?`<p class="pt-2 hint">${T("Bel/boy oranı:")} <b class="num">${fmt(Algo.whtr(w.v,cm),2)}</b> ${T`(bel ${fmt(w.v)} cm, boy ${cm} cm)`}. ${T("Genel bilgi: bel çevresinin boyun yarısından küçük olması sık anılan bir referanstır; tek başına bir şey söylemez, tanı ya da yorum değildir. Sağlık kararların için hekimine danış.")}</p>`:"";
  const rows=(mAll?list:list.slice(-5)).slice().reverse().map(m=>`<div class="prow"><button class="grow pbtn" data-ms="edit:${m.day}"><span class="grow">${fd(m.day)}</span><b class="num">${fmt(m.v)} ${MUNIT(msel)}</b></button><button class="del" data-ms="del:${m.day}" aria-label="${T`${fd(m.day)} ${mName(msel)} ölçüsünü sil`}">${Icons.svg("x")}</button></div>`).join("");
  return `<h2>${T("Vücut ölçüleri")}</h2><div class="card">${mChips("mt")}${list.length?mChart(list):`<p class="hint">${T`${mName(msel)} için ölçü yok.`}</p>`}${stats}${whtr}<div class="mt-2">${rows}</div>${list.length>5?`<button class="lnk" data-ms="all">${mAll?T("Son 5 ölçüyü göster"):T`Tümünü göster (${list.length})`}</button>`:""}${addBtn}</div>`;
}
document.addEventListener("click",ev=>{
  const el=ev.target.closest("[data-ms]");if(!el)return;
  const [a,p]=el.dataset.ms.split(":");
  if(a==="open")sheetMeasures();
  else if(a==="all"){mAll=!mAll;render()}
  else if(a==="edit")sheetMeasures(p);
  else if(a==="go")goMeasures();
  else if(a==="k"){
    msel=p;
    if($("#sheet").classList.contains("on")){document.querySelectorAll("#mk .chip").forEach(c=>c.setAttribute("aria-pressed",c===el));const l=mLast(p);$("#fv").value=l?fmt(l.v):"";$('label[for="fv"]').textContent=T(p==="fat"?"Yağ oranı (%)":"Ölçü (cm)")}
    else render();
  }else if(a==="del"){const prev=S.measures;S.measures=prev.filter(m=>!(m.day===p&&m.k===msel));save();render();toast(T("Ölçü silindi"),()=>{S.measures=prev;save();render()})}
});
