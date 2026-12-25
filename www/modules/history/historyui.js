"use strict";
/* History: month calendar, monthly summary, search and the day screen. The data comes from HistoryLib; adding and deleting records use the same flows as the Today screen. */
let hg={seg:"cal",ym:null,q:"",focus:null,type:"",from:"",to:""};
const HG_TYPES=[["","Hepsi"],["food","Yemek"],["exercise","Spor"],["wo","Antrenman"],["move","Hareket"],["note","Not"],["weight","Kilo"],["water","Su"],["sleep","Uyku"],["vitals","Tansiyon, şeker"],["mood","Ruh hali"],["lab","Tahlil"]];
const hgDay=k=>T.weekday(new Date(+k.slice(0,4),+k.slice(5,7)-1,+k.slice(8,10)).getDay());
const hgIndex=()=>HistoryLib.index(S,d=>dayAt(d.getTime())); // one pass, a few ms for 3 years of data
const HG_ICON={food:"Yemek",water:"Su",exercise:"Spor",weight:"Kilo"};
const hgMon=ym=>`${T.monthName(+ym.slice(5,7)-1)} ${ym.slice(0,4)}`;
const hgDaysAgo=k=>Algo.dayNum(dayKey())-Algo.dayNum(k);
/* hideNums covers History and Day as well, like Today and Trend. Search text embeds numbers (kcal, ml, kg), so mask those too. */
const hgNum=v=>S.settings.hideNums&&v!=null?"•••":v==null?"–":v;
const hgTxt=v=>S.settings.hideNums?String(v==null?"":v).replace(/\d+(?:[.,]\d+)?/g,"•••"):v;
function hgExport(){
  const q=hg.q.trim();
  if(foldTr(q).trim().length<HistoryLib.MIN_QUERY)return toast(T`Aramak için en az ${HistoryLib.MIN_QUERY} harf yaz`);
  const r=HistoryLib.search(S,q,0,w=>gNames(w,50),hg);
  if(!r.total)return toast(T("Paylaşılacak kayıt yok"));
  const head=[T("gün"),T("saat"),T("tür"),T("açıklama"),T("ayrıntı")];
  const body=r.items.map(x=>[x.day,x.time||"",x.kind,x.text||"",x.sub||""]);
  const safe=v=>{let s=String(v==null?"":v);if(/^\s*[=+\-@\t\r]/.test(s))s="'"+s;return s};
  const cell=v=>`"${safe(v).replace(/"/g,'""')}"`;
  const csv=typeof CsvLib!=="undefined"&&CsvLib.csv
    ?CsvLib.csv(head,body.map(row=>row.map(safe)),typeof pvIntl!=="undefined"?pvIntl:false)
    :"\uFEFF"+[head,...body].map(row=>row.map(cell).join(",")).join("\r\n");
  const out=typeof shareOut==="function"?(n,t,m,d,u)=>shareOut(false,n,t,m,d,u):shareFile;
  out(`neowell-arama-${dayKey()}.csv`,T("Geçmiş arama sonuçları"),"text/csv",csv,true);
}

function hgCal(idx){
  const today=dayKey(),ym=hg.ym||today.slice(0,7),y=+ym.slice(0,4),m=+ym.slice(5,7);
  const sp=HistoryLib.span(idx),y0=Math.min(+(sp.first||today).slice(0,4),+today.slice(0,4),y),y1=+today.slice(0,4);
  const grid=calGrid(ym,hgMon(ym),(k,d)=>{
    const mk=HistoryLib.marks(idx.get(k));
    const names=mk.main.map(x=>T(HG_ICON[x]).toLocaleLowerCase(T.locale())).concat(mk.other?[T("diğer kayıtlar")]:[]);
    const lbl=T`${d} ${T.monthName(m-1)}, ${hgDay(k)}${k===today?T(", bugün"):""}: ${names.length?names.join(", "):T("kayıt yok")}`;
    return `<button class="cyd hgd${k===today?" cyn":""}${names.length?"":" hge"}" data-hg="day:${k}" aria-label="${lbl}"${k>today?" disabled":""}><span class="hgn" aria-hidden="true">${d}</span><span class="hgm" aria-hidden="true">${mk.main.map(x=>`<span class="hgk ${x}">${Icons.svg(x)}</span>`).join("")}${mk.other?`<i class="hgo"></i>`:""}</span></button>`;
  });
  const yo=Array.from({length:y1-y0+1},(_,i)=>y1-i).map(v=>`<option value="${v}"${v===y?" selected":""}>${v}</option>`).join("");
  const mo=Array.from({length:12},(_,i)=>`<option value="${i+1}"${i+1===m?" selected":""}>${T.monthName(i)}</option>`).join("");
  const cur=ym===today.slice(0,7);
  return `<div class="card hgcal"><div class="cyh"><button class="chip" data-hg="mon:-1" aria-label="${T("Önceki ay")}">‹</button>
    <span class="hgsel"><select class="in" id="hgm" aria-label="${T("Ay")}">${mo}</select><select class="in" id="hgy" aria-label="${T("Yıl")}">${yo}</select></span>
    <button class="chip" data-hg="mon:1" aria-label="${T("Sonraki ay")}"${cur?" disabled":""}>›</button></div>
    ${grid}
    <div class="legend">${Object.entries(HG_ICON).map(([k,v])=>`<span>${Icons.svg(k)} ${T(v)}</span>`).join("")}<span><i class="hgo"></i> ${T("Diğer")}</span></div>
    ${cur?"":`<button class="lnk" data-hg="now">${T("Bu aya dön")}</button>`}</div>`;
}
function hgMonthCard(idx,ym){
  const s=HistoryLib.month(idx,ym),st=[];
  const t=(k,v)=>`<div class="stat"><div class="k">${k}</div><div class="v num">${v}</div></div>`;
  if(!s.days)return `<div class="card"><p class="mut sm">${T`${hgMon(ym)}: kayıt yok.`}</p></div>`;
  st.push(t(T("Kayıt günü"),hgNum(s.days)),t(T("Ort. kalori"),hgNum(s.kcalAvg!=null?fint(s.kcalAvg):null)),t(T("Ort. su"),hgNum(s.waterAvg!=null?fmt(s.waterAvg/1000,1)+" L":null)),t(T("Spor"),hgNum(T`${Math.round(s.exercise)} dk`+(s.wo?T`, ${s.wo} antr.`:""))),t(T("Ort. adım"),hgNum(s.stepsAvg!=null?fint(s.stepsAvg):null)),
    t(T("Kilo"),hgNum(s.weightN===2?`${dw(s.weightFirst)} → ${dw(s.weightLast)} ${wlab()}`:s.weightN===1?`${dw(s.weightLast)} ${wlab()}`:null)));
  const NL={kcal:T("kalori"),water:T("su"),steps:T("adım")},nm=HistoryLib.normal(idx,ym);
  const odd=Object.entries(nm).flatMap(([k,b])=>[b.low.length?T`${NL[k]}: ${b.low.length} gün düşük`:"",b.high.length?T`${NL[k]}: ${b.high.length} gün yüksek`:""]).filter(Boolean);
  return `<div class="card"><div class="lbl">${hgMon(ym)}</div><div class="stats hgs">${st.join("")}</div><p class="hint">${T("Ortalamalar yalnız o veriyi girdiğin günler üzerinden; kalori için 800 kcal üstü kayıtlı günler.")}</p>${odd.length?`<p class="hint">${T`Kendi ortancandan belirgin farklı günler (son 8 hafta): ${odd.join("; ")}. Yalnız bir karşılaştırmadır.`}</p>`:""}</div>`;
}
function hgMonths(idx){
  const ms=HistoryLib.months(idx);
  if(!ms.length)return emptyCard("trend",T("Henüz kayıt yok"),T("Kayıt ekledikçe aylar burada listelenir."));
  let y="";
  return ms.map(s=>{
    const h=s.ym.slice(0,4)!==y?`<div class="lbl">${s.ym.slice(0,4)}</div>`:"";y=s.ym.slice(0,4);
    const bits=hgTxt([T`${s.days} gün`,s.kcalAvg!=null?T`${fint(s.kcalAvg)} kcal ort.`:"",s.exercise?T`${Math.round(s.exercise)} dk spor`:"",s.weightN===2?`${dw(s.weightFirst)} → ${dw(s.weightLast)} ${wlab()}`:""].filter(Boolean).join(" · "));
    return `${h}<button class="rrow" data-hg="ym:${s.ym}"><span class="grow tx"><b>${T.monthName(+s.ym.slice(5,7)-1)}</b><span class="mut sm num">${bits}</span></span></button>`;
  }).join("");
}
function hgResults(){
  const q=hg.q.trim();
  if(foldTr(q).trim().length<HistoryLib.MIN_QUERY)return `<p class="hint">${T`En az ${HistoryLib.MIN_QUERY} harf yaz. Yemek, spor, antrenman, hareket, not, kilo, su, uyku, tansiyon ve şeker notu, ruh hali notu ve tahlil adlarında arar.`}</p>`;
  if(hg.from&&hg.to&&hg.from>hg.to)return `<p class="ferr" role="alert">${T("Başlangıç günü, bitiş gününden sonra olamaz. Tarihleri düzelt.")}</p>`;
  const r=HistoryLib.search(S,q,HistoryLib.SEARCH_MAX,w=>gNames(w,50),hg);
  if(!r.total)return emptyCard("note","",T`"${esc(q)}" için kayıt bulunamadı.`);
  return `<p class="hint" role="status">${T`${r.total} kayıt, ${r.days} günde${r.total>r.items.length?T` (ilk ${r.items.length} gösteriliyor)`:""}.`}</p>`+r.items.map(x=>`<button class="rrow" data-hg="day:${x.day}"><span class="num mut">${fd(x.day)}</span><span class="grow tx"><b>${esc(hgTxt(x.text||x.kind))}</b><span class="mut sm">${T(x.kind)}${x.sub?` · ${esc(hgTxt(x.sub))}`:""}</span></span></button>`).join("")+`<button class="lnk" data-hg="export">${T`Tüm sonuçları dışa aktar (${r.total})`}</button>`;
}
function viewHistory(){
  const seg=`<div class="seg" role="group" aria-label="${T("Geçmiş görünümü")}">${[["cal","Takvim"],["months","Aylar"],["search","Ara"]].map(([k,l])=>`<button data-hg="seg:${k}" aria-pressed="${hg.seg===k}">${T(l)}</button>`).join("")}</div>`;
  const ym=hg.ym||dayKey().slice(0,7),idx=hg.seg==="search"?null:hgIndex();
  const body=hg.seg==="cal"?hgCal(idx)+hgMonthCard(idx,ym):hg.seg==="months"?`<div class="card">${hgMonths(idx)}</div>`:
    `<div class="card"><label class="lbl" for="hgq">${T("Ara")}</label><input class="in" id="hgq" type="search" enterkeyhint="search" placeholder="${T("Örn. tavuk, yürüyüş, baş ağrısı")}" value="${esc(hg.q)}" autocomplete="off">
    <div class="chips my-1" role="group" aria-label="${T("Kayıt türü")}">${HG_TYPES.map(([k,l])=>`<button class="chip" data-hg="type:${k}" aria-pressed="${hg.type===k}">${T(l)}</button>`).join("")}</div>
    <div class="inl"><label class="lbl" for="hgfrom">${T("Başlangıç günü")}</label><input class="in" type="date" id="hgfrom" value="${hg.from}" max="${dayKey()}"><label class="lbl" for="hgto">${T("Bitiş günü")}</label><input class="in" type="date" id="hgto" value="${hg.to}" max="${dayKey()}"></div>
    <div id="hgres">${hgResults()}</div></div>`;
  return `${seg}${body}<p class="hint">${T("Veriler bu telefonda durur. Kayıtların hiçbiri otomatik silinmez.")}</p>`;
}

/* ---- Day screen ---- */
function hgOther(k){ // the data modules produce the rows (Data.dayRows, Data.dayWork)
  return {rows:Data.dayRows.slice().sort((a,b)=>a[0]-b[0]).map(([,f])=>f(k)).join(""),wo:Data.dayWork.map(f=>f(k)).join("")};
}
function viewDay(){
  const k=keyOff(-logOff),today=logOff===0;
  const {items,log}=dayLogHtml(k),oth=hgOther(k),late=today?lateRow():"";
  const dl=LogLib.dayLog(items),kcal=dl.groups.reduce((s,g)=>s+g.kcal,0);
  const name=`${today?T("Bugün")+", ":logOff===1?T("Dün")+", ":""}${fd(k)}, ${hgDay(k)}`;
  const addBar=`<div class="qa"><button class="chip" data-hg="add:food">${Icons.svg("food")} ${T("Yemek")}</button><button class="chip" data-hg="add:water">${Icons.svg("water")} +${S.settings.glass} ml</button><button class="chip" data-hg="add:weight">${Icons.svg("weight")} ${T("Kilo")}</button><button class="chip" data-hg="add:exercise">${Icons.svg("exercise")} ${T("Spor")}</button><button class="chip" data-hg="add:note">${Icons.svg("note")} ${T("Not")}</button></div>`;
  const empty=!items.length&&!oth.rows&&!oth.wo;
  const tiles=!empty?`<div class="stats hgs"><div class="stat"><div class="k">${T("Kalori")}</div><div class="v num">${hgNum(fint(kcal))}</div></div><div class="stat"><div class="k">${T("Su")}</div><div class="v num">${hgNum(dl.waterTotal<1000?Math.round(dl.waterTotal)+" ml":fmt(dl.waterTotal/1000,1)+" L")}</div></div><div class="stat"><div class="k">${T("Spor")}</div><div class="v num">${hgNum(Math.round(sum("exercise",k,k))+" "+T("dk"))}</div></div></div>`:"";
  const FOC={kcal:[T("Kalori"),k=>sum("food",k,k),"var(--kcal)",kcalGoal(k),"kcal",Math.round],water:[T("Su"),k=>sum("water",k,k),"var(--water)",S.settings.waterMl,"L",x=>fmt(x/1000,1)],exercise:[T("Spor"),k=>sum("exercise",k,k),"var(--exercise)",sportDay(),T("dk"),Math.round]}[hg.focus];
  const focus=FOC?`<div class="card">${miniBars(14,FOC[1],FOC[2],FOC[3],T`${FOC[0]} · son 14 gün`,FOC[4],FOC[5],S.settings.hideNums)}<button class="lnk" data-tab="history">${T("Tüm geçmiş ve takvim")}</button></div>`:"";
  return `${focus}<div class="card">${dayNav("lo",name,today)}${tiles}${addBar}</div>
    ${late?`<div class="card todo">${late}</div>`:""}${empty?emptyCard("note",T("Bu güne ait kayıt yok"),T("Yukarıdan ekleyebilirsin; unuttuğun bir günü de tamamlayabilirsin.")):`<div class="card">${log}${items.some(e=>e.type==="food")?`<button class="lnk" data-act="cp:day">${T("Bu günü başka güne kopyala")}</button><button class="lnk" data-act="tplnew">${T("Bu günün yemeklerinden şablon yap")}</button>`:""}</div>`}
    ${oth.wo?`<h2>${T("Antrenman")}</h2><div class="card">${oth.wo}</div>`:""}${oth.rows?`<h2>${T("Diğer kayıtlar")}</h2><div class="card">${oth.rows}</div>`:""}
    <button class="lnk" data-tab="history">${T("Takvime dön")}</button>`;
}

/* The day screen goes back to the oldest record day (at least yesterday). */
const hgOldest=()=>{const f=HistoryLib.span(hgIndex()).first;return Math.max(1,f?hgDaysAgo(f):0)};
function hgGoDay(k){hg.focus=null;logOff=Math.max(0,hgDaysAgo(k));hg.ym=k.slice(0,7);tab="day";render();window.scrollTo(0,0)}
document.addEventListener("click",ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-hg]");if(!b||b.disabled)return;
  const [a,p]=b.dataset.hg.split(/:(.*)/s);
  if(a==="seg"){hg.seg=p;render();return}
  if(a==="type"){hg.type=p;render();return}
  if(a==="focus"){hg.focus=p;logOff=0;if(tab==="today")via={t:"day",p:"today"};tab="day";render();window.scrollTo(0,0);return}
  if(a==="mon"){const n=ymShift(hg.ym||dayKey().slice(0,7),+p);if(n<=dayKey().slice(0,7)){hg.ym=n;render()}return}
  if(a==="now"){hg.ym=dayKey().slice(0,7);render();return}
  if(a==="ym"){hg.ym=p;hg.seg="cal";render();window.scrollTo(0,0);return}
  if(a==="day"){hgGoDay(p);return}
  if(a==="export"){hgExport();return}
  if(a==="add"){
    if(p==="food")sheetFood();else if(p==="weight")sheetWeight();else if(p==="exercise")sheetExercise();else if(p==="note")sheetNote();
    else if(p==="water"){const k=keyOff(-logOff);add("water",S.settings.glass,"",k);render();toast(T`+${S.settings.glass} ml eklendi: ${fd(k)}`)}
  }
});
document.addEventListener("change",ev=>{
  const t=ev.target;
  if(t.id==="hgfrom"||t.id==="hgto"){hg[t.id.slice(2)]=t.value;$("#hgres").innerHTML=hgResults();return}
  if(t.id!=="hgm"&&t.id!=="hgy")return;
  const n=`${+$("#hgy").value}-${pad(+$("#hgm").value)}`,c=dayKey().slice(0,7);
  hg.ym=n>c?c:n;render();
});
document.addEventListener("input",ev=>{
  if(ev.target.id!=="hgq")return;
  hg.q=ev.target.value;const r=$("#hgres");if(r)r.innerHTML=hgResults();
});
