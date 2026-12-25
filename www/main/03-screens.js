/* ---------- screens ---------- */
const isEmulator=()=>globalThis.__NW_SMOKE===true||(isNative()&&/sdk_gphone|Android SDK|emulator|google_sdk/i.test(navigator.userAgent));
/* Touch/drag: the nearest point's value in a bubble. data-tip: [[x,y,text]...] (viewBox units). */
function chartTip(svg,cx){
  const P=JSON.parse(svg.dataset.tip),[,,W]=svg.getAttribute("viewBox").split(" ").map(Number),r=svg.getBoundingClientRect(),x=(cx-r.left)*W/(r.width||W);
  const b=P.reduce((m,p)=>Math.abs(p[0]-x)<Math.abs(m[0]-x)?p:m);
  const w=b[2].length*6.6+14,bx=Math.min(Math.max(b[0]-w/2,2),W-w-2),by=b[1]>40?b[1]-34:b[1]+10;
  svg.querySelector(".tip")?.remove();
  svg.insertAdjacentHTML("beforeend",`<g class="tip" pointer-events="none"><circle cx="${b[0]}" cy="${b[1]}" r="5" fill="none" stroke="var(--ink)" stroke-width="2"/><rect x="${bx.toFixed(1)}" y="${by}" width="${w.toFixed(1)}" height="24" rx="6" fill="var(--card)" stroke="var(--mut)"/><text x="${(bx+7).toFixed(1)}" y="${by+16}">${esc(b[2])}</text></g>`);
}
for(const t of ["pointerdown","pointermove"])document.addEventListener(t,ev=>{
  const s=ev.target.closest&&ev.target.closest("svg[data-tip]");
  if(s&&(t==="pointerdown"||ev.buttons||ev.pointerType==="mouse"))chartTip(s,ev.clientX);
  else if(t==="pointerdown")document.querySelectorAll(".tip").forEach(n=>n.remove());
});
/* Entries of today made between 00:00 and 04:00 (after the day start), offered for "Dünkü güne taşı" until the day is over or the user says they belong to today. */
const lateEntries=()=>{const t=dayKey();return logOff===0&&S.settings.lateOkDay!==t&&(S.settings.dayStart||0)<4?Log.where(e=>e.day===t&&e.type!=="steps"&&e.time<"04:00"&&e.time>=`${pad(S.settings.dayStart||0)}:00`):[]};
const todoRow=(ic,b,sub,btns)=>`<div class="row"><span>${Icons.svg(ic)} ${b}<small class="mut sm">${sub}</small></span><div class="acts">${btns.map(([a,l])=>`<button class="chip" data-act="${a}" aria-label="${esc(b)}: ${l}">${l}</button>`).join("")}</div></div>`;
const lateRow=()=>{const n=lateEntries().length;return n?todoRow("clock",T`Gece yarısından sonra ${n} kayıt bugüne yazıldı`,T("Dünün devamıysa dünkü güne taşıyabilirsin."),[["lateyest",T("Dünkü güne taşı")],["lateok",T("Bugüne ait")]]):""};
/* One day's entry list for the Day screen: meal groups, water summary, other entries. */
function dayLogHtml(lk){
  const items=Log.where(e=>e.day===lk&&e.type!=="steps");
  const hn=S.settings.hideNums,vtxt=e=>hn?(e.type==="weight"||e.type==="food"&&e.v||e.type==="exercise"?"•••":""):e.type==="weight"?`${dw(e.v)} ${wlab()}`:e.type==="food"?(e.v?e.lo!=null?`~${Math.round(e.v)} kcal<small class="db mut sm">${e.lo}-${e.hi}</small>`:`${Math.round(e.v)} kcal`:""):e.type==="exercise"?`${Math.round(e.v)} ${T("dk")}`:"";
  const ttx=e=>e.type==="weight"?T("Tartı"):esc(e.text||(e.type==="food"?T("Öğün"):T("Antrenman")))+(e.kcal&&!hn?" · "+T`~${e.kcal} kcal tahmini`:"");
  const li=e=>`<li class="row"><span class="t num">${e.time}</span><span class="ic">${Icons.svg(e.type)}</span><button class="tx" data-edit="${e.id}" aria-label="${esc(ttx(e))}, ${T("düzenle")}">${ttx(e)}</button><span class="vl num">${vtxt(e)}</span><button class="del" data-del="${e.id}" aria-label="${esc(ttx(e))}, ${T("sil")}">${Icons.svg("x")}</button></li>`;
  const dl=LogLib.dayLog(items);
  const waterTxt=dl.waterTotal<1000?`${Math.round(dl.waterTotal)} ml`:`${fmt(dl.waterTotal/1000,1)} L`;
  const blocks=[...dl.groups.map(g=>`<li class="gh"><b role="heading" aria-level="3">${T(g.n)}</b><span class="num">${hn?"•••":Math.round(g.kcal)+" kcal"}</span><button class="lnk" data-act="cp:${g.k}" aria-label="${T`${T(g.n)} öğününü kopyala`}">${T("Kopyala")}</button></li>`+g.items.map(li).join("")),
    ...dl.water.length?[`<li class="row"><span class="t num">${dl.water[dl.water.length-1].time}</span><span class="ic">${Icons.svg("water")}</span><button class="tx" data-waterall="1">${T`Su: ${hn?"•••":waterTxt}, ${dl.water.length} kez`}</button><span class="vl" aria-hidden="true">${Icons.svg("chev")}</span></li>`]:[],
    ...dl.dr.length?[`<li class="row"><span class="t num">${dl.dr[dl.dr.length-1].time}</span><span class="ic">${Icons.svg("water")}</span><button class="tx" data-waterall="1">${T`Diğer içecekler: ${hn?"•••":T`${Math.round(dl.drMl)} ml, ${dl.dr.length} kez${caffeineMg(dl.dr)?T`, ~${caffeineMg(dl.dr)} mg kafein`:""}`}`}</button><span class="vl" aria-hidden="true">${Icons.svg("chev")}</span></li>`]:[],
    ...dl.rest.sort((a,b)=>b.id-a.id).map(li)];
  const log=items.length?`<ul class="log">${blocks.join("")}</ul>`:`<p class="mut my-2">${lk===dayKey()?T("Bugün henüz kayıt yok. Bir bardak suyla başlayabilirsin."):T("Bu güne ait bir şey yok.")}</p>`;
  return {items,log};
}
/* Today keeps one line of the day: how many entries and the latest; the list with its edit, delete, copy and template is on the Day screen. */
function daySum(){
  const L=Log.where(e=>e.day===dayKey()&&e.type!=="steps"),hn=S.settings.hideNums,cut=t=>t.length>60?t.slice(0,59)+"…":t;
  const e=L.reduce((a,b)=>!a||b.time>a.time||b.time===a.time&&b.id>a.id?b:a,null);
  const last=!e?"":e.type==="weight"?T("Tartı")+(hn?"":` ${dw(e.v)} ${wlab()}`):e.type==="water"?`${e.dr?T(drinkName(e.dr)):T("Su")} ${Math.round(e.v)} ml`:e.type==="food"?cut(e.text||T("Öğün"))+(e.v&&!hn?` ${Math.round(e.v)} kcal`:""):e.type==="exercise"?cut(e.text||T("Antrenman"))+(hn?"":` ${Math.round(e.v)} ${T("dk")}`):cut(e.text||T("Not"));
  const t=L.length?T`Bugün: ${L.length} kayıt · son: ${esc(last)}`:T("Bugün henüz kayıt yok");
  return `<button class="rbtn dline" data-hg="focus:" aria-label="${t}, ${T("günün kayıtlarını aç")}"><span>${t}</span><span class="mut" aria-hidden="true">›</span></button>`;
}
/* The sport ring is daily: the day's share of the weekly goal (default 150 min). The weekly total is in Trend and Gym. */
/* A hard risk flag (minor, eating-disorder sign, pregnancy, low BMI) turns the calorie countdown into a plain total: no "kcal left" that reads as an allowance to restrict. */
const kcalCount=()=>risk().hard.length===0;
const fastLossNow=w=>Algo.fastLoss(w,undefined,risk().hard.length?7:14);
/* Widget calories: the remainder only where Today shows one; otherwise the day's total (never "hedef yok" for a person who has a target). */
const widgetKcal=t=>{const eaten=sum("food",t,t);return S.settings.kcal<=0?{kcalLeft:null}:kcalCount()&&eaten>=Algo.LOW_LOG_KCAL?{kcalLeft:Math.round(kcalGoal(t)-eaten)}:{kcalEaten:Math.round(eaten)}};
const sportDay=()=>Math.max(1,Math.round(S.settings.sportWeek/7));
/* A ring is a button: today's detail and the last 14 days' chart are on the Day screen, the calendar from there. */
const rb=(k,ad,inner,val="")=>`<button class="rbtn" data-hg="focus:${k}" aria-label="${ad}${val?`: ${val}`:""}, ${T("ayrıntı ve geçmiş")}">${inner}</button>`;
/* A dose that is due is the most urgent thing on Today: its card goes above the rings. The place is decided when the screen is opened (or the app returns), never while it is open, so a card that appears must not slide a button under a thumb. */
let todoTopLock=null;
document.addEventListener("visibilitychange",()=>{if(!document.hidden)todoTopLock=null});
function viewToday(){
  const t=dayKey(),st=S.settings;
  const wAll=weights(),days=Object.keys(wAll).sort();
  const cur=days.length?wAll[days[days.length-1]]:null,prev=days.length>1?wAll[days[days.length-2]]:null;
  const curDay=days[days.length-1];
  /* The weight card is a shortcut to Trend: the last weight and one line of change; chart and detail live in Trend. */
  let weight;
  if(cur==null){
    weight=`<button class="stepcard" data-act="weight"><div class="scr"><span class="mut">${Icons.svg("weight")} ${T("Kilo")}</span><span class="mut sm">${T("Ekle")} <span aria-hidden="true">›</span></span></div><div class="mut sm">${T("İlk tartını ekle; ilerlemen buradan başlar.")}</div></button>`;
  }else{
    const gi=goalInfo(cur,wAll[days[0]]),sl=Algo.slopePerWeek(wAll);
    const bits=st.hideNums?[]:[sl!=null?T`${dwS(sl,2)} ${wlab()}/hafta`:prev!=null?(dwS(cur-prev)==="0,0"?T`öncekiyle aynı (${fd(days[days.length-2])})`:T`öncekine göre ${dwS(cur-prev)} ${wlab()} (${fd(days[days.length-2])})`):"",gi?(gi.done?T("Hedefe ulaştın"):T`hedefe ${dw(gi.left)} ${wlab()}`):""].filter(Boolean);
    const fl=fastLossNow(wAll)?`<p class="hint">${T("Kilon haftada %1'den hızlı düşüyor; hekimine danış.")}</p>`:"";
    weight=`<button class="stepcard" data-tab="trend" aria-label="${st.hideNums?"":T`Kilo ${dw(cur)} ${wlab()}, `}${T("Kilo grafiğini Trend'de aç")}"><div class="scr"><span class="mut">${Icons.svg("weight")} ${curDay===t?T("Bugünkü tartı"):T`Son tartı, ${fd(curDay)}`}</span><span class="num b7 wv">${st.hideNums?"•••":`<bdi dir="ltr">${dw(cur)} <small>${wlab()}</small></bdi>`} <span class="mut" aria-hidden="true">›</span></span></div>${bits.length?`<div class="mut sm num">${bits.join(" · ")}</div>`:""}</button>${fl}`;
  }
  const water=sum("water",t,t),sh=st.waterMl,kc=sum("food",t,t),sw=sum("exercise",t,t),sg=sportDay();
  const kgl=kcalGoal(t),kcP=kgl>0&&kcalCount()?kc/kgl:0;
  const sOn=(S.settings.stepsOn||S.settings.hcOn)&&isNative();
  /* The ring centre shows what is left; done / goal below with the unit. */
  const left=(v,g,u)=>v<g?[null,T(u==="L"?"L kaldı":"dk kaldı")]:["✓",T("Hedef tamam")];
  const [waterC,waterU0]=left(water,sh,"L"),[spC,spU]=left(sw,sg,"dk"),fasting=!waterC&&Habits.fasting(),wr=sh-water,wSm=wr<100,wrT=wSm?String(Math.round(wr)):fmt(wr/1000,1),waterU=fasting?T("oruçta"):!waterC&&wSm?T("ml kaldı"):waterU0,spLeft=Math.ceil(sg-sw);
  /* A day with almost nothing logged shows the total, not a remainder that would read as "you may eat this much more". */
  const lowLog=kgl>0&&(kc<Algo.LOW_LOG_KCAL||!kcalCount()),kcAt=kgl>0&&!lowLog&&!st.hideNums&&Math.round(Math.abs(kgl-kc))===0,kcC=st.hideNums?"•••":kcAt?"✓":kgl>0&&!lowLog?Math.round(Math.abs(kgl-kc)):Math.round(kc),kcU=kcAt?T("Hedefte"):kgl>0&&!lowLog&&!st.hideNums?(kc>kgl?T("kcal hedefin üstünde"):T("kcal kaldı")):kgl>0&&!st.hideNums?T("kcal yedin"):"kcal";
  const meals=Log.where(e=>e.type==="food"&&e.day===t),mac=k=>meals.reduce((s,e)=>s+(e[k]||0),0);
  const pr=cur!=null?Algo.protein(riskInput(cur)):{};
  const goalOf=g=>st[g]?` / ${st[g]}`:"";
  const macro=meals.some(e=>e.p||e.c||e.f)?`<div class="macro num">${T("Protein")} <b>${Math.round(mac("p"))}</b>${st.macroP?goalOf("macroP"):pr.range?` / ${pr.range[0]}–${pr.range[1]}`:""} g${pr.doc&&!st.macroP?" "+T("(hedefi hekiminle belirle)"):""}${meals.some(e=>e.c!=null||e.f!=null)?` · ${T("Karbonhidrat")} <b>${Math.round(mac("c"))}</b>${goalOf("macroC")} g · ${T("Yağ")} <b>${Math.round(mac("f"))}</b>${goalOf("macroF")} g`:""}${pr.range||pr.doc?helpBtn("hpro",T("Protein")):""}</div>${pr.range||pr.doc?helpBox("hpro",T(Algo.PROTEIN_NOTE)):""}`:"";
  /* The fibre bar only when every meal of the day has fibre data (a partial total would look like the whole day) and for adults. */
  const fibAll=meals.length>0&&meals.every(e=>e.fb!=null)&&S.settings.age>=18;
  const fiber=fibAll?`<div class="macro num">${T("Lif")} <b>${Math.round(mac("fb"))}</b> / ${T("en az 25 g")}${helpBtn("hfib",T("Lif"))}</div>${helpBox("hfib",T("Yetişkinler için Dünya Sağlık Örgütü önerisi günde en az 25 g. Gün bitmeden az görünmesi olağandır. Hedefin farklıysa hekiminin söylediğine uy."))}<div class="bar" aria-hidden="true"><i style="width:${Math.min(100,mac("fb")/25*100).toFixed(0)}%"></i></div>`:"";
  const mi=(fibAll?["sg","na"]:["fb","sg","na"]).map(k=>[k,meals.filter(e=>e[k]!=null).length]).filter(x=>x[1]).map(([k,n])=>`${T(k==="sg"?"Besin şekeri":NLBL[k][0].toUpperCase()+NLBL[k].slice(1))} <b>${Math.round(mac(k))}</b> ${NUNIT(k)} (${n}/${meals.length})`);
  const nc=meals.filter(e=>e.c!=null).length,nf=meals.filter(e=>e.f!=null).length;
  const macroNote=macro&&meals.some(e=>e.c!=null||e.f!=null)&&(nc<meals.length||nf<meals.length)?`<div class="mut sm macro">${T`Karbonhidrat ${nc}/${meals.length}, yağ ${nf}/${meals.length} öğünde veri var; toplam eksik olabilir.`} <button class="lnk" data-act="missmacro">${T("Eksikleri tamamla")}</button></div>`:"";
  const dr=LogLib.dayRange(meals),rangeNote=dr?`<p class="pt-2 hint">${T`Porsiyon tahminleri yaklaşık olduğu için bugünün toplamı ~${fint(dr.lo)}–${fint(dr.hi)} kcal arasında olabilir.`}</p>`:"";
  const micro=mi.length?`<div class="macro num">${mi.join(" · ")} <span class="mut sm">${T("öğünde veri var")}</span></div>`:"";
  const cmg=caffeineMg(Log.where(e=>e.type==="water"&&e.day===t)),caff=cmg?`<div class="macro num">${T("Kafein")} ~<b>${cmg}</b> mg <span class="mut sm">${T("içeceklerden, tahmin")}</span></div>`:"";
  /* Every note of the summary card sits in one folded "Ayrıntı" line, so the first screen keeps the rings and the quick chips. */
  const mAdd=moveAdd(t),notesIn=[Habits.ramWaterNote(),lowLog&&kcalCount()&&!st.hideNums?`<p class="pt-2 hint">${T("Bugün az yemek kayıtlı; kayıtlar tamamlanınca kalanı gösteririm.")}</p>`:"",...st.hideNums?[]:[macro,caff,macroNote,fiber,micro,rangeNote,kgl>0&&kcalCount()?`<p class="pt-2 hint"><button class="lnk" data-act="goalhow">${T("Hedefin nasıl hesaplandı?")}</button></p>`:"",mAdd&&kcalCount()?`<p class="pt-2 hint">${T`Hedefe hareketten +${mAdd} kcal eklendi (kayıtlı antrenman ve yürüyüşün yarısı, tahmindir).`}</p>`:""]].join("");
  const notes=notesIn?`<details class="acc" ${keepOpen("tnotes")}><summary>${T("Ayrıntı")}</summary>${notesIn}</details>`:"";
  /* Summary card: the chosen metric is the big ring; the others stay small. Default "kcal" keeps the old layout. */
  const kcalArgs=[st.hideNums?0:kcP,"var(--kcal)",kcC,T("Kalori"),st.hideNums?T("sayılar gizli"):kgl>0?kcalCount()?`<bdi dir="ltr">${Math.round(kc)} / ${kgl} kcal</bdi>`:`<bdi dir="ltr">${Math.round(kc)} kcal</bdi>`:T("hedef yok"),kcU];
  const kcalVal=st.hideNums?"":kgl>0&&kcalCount()?`${kcC} ${kcU}, ${Math.round(kc)} / ${kgl} kcal`:`${kcC} ${kcU}`;
  const stepMode=st.todayBig==="steps"&&sOn;
  const rings=`<div class="card"><div class="rings">
    ${stepMode?stepCard("main"):rb("kcal",T("Kalori"),ring(...kcalArgs,"main"),kcalVal)}
    <div class="rmini">${rb("water",T("Su"),ring(water/sh,"var(--water)",waterC||`<bdi dir="ltr">${wrT}</bdi> `,T("Su"),`<bdi dir="ltr">${fmt(water/1000,1)} / ${fmt(sh/1000,1)} L</bdi>${fasting?T(", oruç saatinde"):""}`,waterU,"mini"+(waterC?" done":"")),`${waterC?T("hedef tamam"):`${wrT} ${waterU}`}, ${fmt(water/1000,1)} / ${fmt(sh/1000,1)} L`)}
    ${rb("exercise",T("Spor"),ring(sw/sg,"var(--exercise)",spC||`<bdi dir="ltr">${spLeft}</bdi> `,T("Spor"),`<bdi dir="ltr">${Math.round(sw)} / ${sg}</bdi> ${T("dk")}`,spU,"mini"+(spC?" done":"")),`${spC?T("hedef tamam"):`${spLeft} ${spU}`}, ${Math.round(sw)} / ${sg} ${T("dk")}`)}${stepMode?rb("kcal",T("Kalori"),ring(...kcalArgs,"mini"),kcalVal):sOn?stepCard():""}</div>
  </div>${notes}${daySum()}</div>`;
  /* The chips sit in a fixed three-column grid, so a thumb never lands on another chip: a value on a chip, or a walk in progress, changes its text, not its place; the drink type sits right beside the water chip. */
  const chip=([k,a,ic,l,al])=>`<button class="chip${a.startsWith("data-act")?" act":""}" data-chip="${k}" ${a}${al?` aria-label="${al}"`:""}>${Icons.svg(ic)} ${l}</button>`;
  const Q=[["weight",'data-act="weight"',"weight",T("Kilo")],["exercise",'data-act="exercise"',"exercise",T("Spor")],
    ...st.bpOn?[["bp",'data-vt="addbp"',"heart",T("Tansiyon")+vChipTxt("t")]]:[],...st.bsOn?[["bs",'data-vt="addbs"',"glucose",T("Şeker")+vChipTxt("s")]]:[],["note",'data-act="note"',"note",T("Not")],["walk",Motion.walk()?'data-act="walkgo"':'data-w="start"',"steps",Motion.walk()?T("Yürüyüş sürüyor"):T("Yürüyüş")]];
  const chips=`<span class="qpair">${chip(["water",'data-act="water"',"water",`<bdi dir="ltr">+${st.glass} ml</bdi>`,T`${st.glass} ml su ekle`])}${chip(["drink",'data-dk="open"',"water",T("İçecek türü")])}</span>`+Q.map(chip).join("");
  const actions=`<div class="actions"><button class="btn act" data-act="food">${Icons.svg("plus")} ${T("Yemek ekle")}</button><div class="qa">${chips}</div>${vAskToday()?`<p class="hint">${T("Bugünkü bir ölçümün için hekimine danış; bu bir tanı değildir.")}</p>`:""}</div>`;
  const lb=st.lastBackup,old=lb?Algo.dayNum(t)-Algo.dayNum(lb):null;
  const a7=(a,b)=>sum("steps",calOff(a),calOff(b)); // steps are stored by calendar day
  const row=todoRow;
  /* One list instead of separate cards: only pending jobs of enabled modules; no card when empty. */
  const walkRow=Motion.walk()?row("steps",Motion.walk().t1?T("Yürüyüş kaydedilmedi"):T("Yürüyüş sürüyor"),Motion.walk().t1?T("Adım raporunda kaydet ya da sil."):T("Adım raporunda bitir."),[["walkgo",T("Aç")]]):"";
  const fastRun=st.fastOn&&Habits.fasting()?fastTodo():[];
  const first=[...medTodo(),...vTodo(),walkRow,...fastRun].filter(Boolean),medBudget=isNative()&&medBudgetMsg&&st.medOn&&Meds.count()?[row("clock",T("İlaç hatırlatmaların sınırlı"),medBudgetMsg,[["medsgo",T("İlaçlar")]])]:[];
  const firstWater=st.obNudge&&!Log.where(e=>e.type==="water").length?row("water",T("İlk suyunu ekle"),T("Bir bardak su kaydı günlük ilerlemeni başlatır."),[["water",`+${st.glass} ml`]]):"";
  const goalRow=st.obDone&&st.obSkipped&&!st.kcal?row("weight",T("Hedefini hesapla"),T("Boy, kilo ve yaşınla günlük kalori ve protein hedefini hesaplarım."),[["obredo",T("Hesapla")]]):"";
  const ageRow=st.obDone&&!(st.age>0)&&!goalRow?row("user",T("Yaşını gir"),T("Yaşa göre korumalar ve öneriler ayarlanır."),[["agego",T("Gir")]]):"";
  const modRow=st.obDone&&!st.modAsked&&st.obAt&&st.obAt<t&&Algo.dayNum(t)-Algo.dayNum(st.obAt)<=7?row("more",T("Hangilerini takip edelim?"),T("İlaç, oruç, tansiyon, şeker ve adım takibini istediğin gibi aç."),[["obmods",T("Seç")],["obmodsno",T("Şimdi değil")]]):"";
  const comfyRow=st.obDone&&st.age>=65&&!st.comfy&&!st.comfyAsked?row("user",T("Yazıyı büyütelim mi?"),T("Yazılar ve düğmeler büyür. Ayarlar > Görünüm'den değiştirirsin."),[["comfyon",T("Büyüt")],["comfyno",T("Şimdi değil")]]):"";
  const saveRow=storeMsg()?row("save",T(storeMsg()[0]),T(storeMsg()[1]),[["databackup",T("Yedek al")]]):"";
  const abRow=abErr?row("cloud",T("Otomatik yedek alınamadı"),abErr,[["abfix",T("Düzelt")]]):"";
  /* A calorie target below maintenance with a soft risk flag (medication, health note, readings) that the user has not talked through with a doctor: a gentle reminder, cleared with "Hekimime danıştım". */
  const softBrake=(()=>{
    if(!(st.kcal>0))return false;
    const w=weights(),ks=Object.keys(w).sort(),kg=ks.length?w[ks[ks.length-1]]:0,r=risk(kg||null),p={kg,cm:st.heightCm,age:st.age,sex:st.sex,act:st.act};
    return !!r.block&&!r.hard.length&&!r.cleared&&kg>0&&p.cm>0&&p.age>0&&st.kcal<Math.round(Algo.formulaTdee(p)/10)*10;
  })();
  const brakeRow=softBrake?row("save",T("Kalori hedefini hekiminle gözden geçir"),T("Sağlık notun, ilaç kaydın ya da ölçümlerin var; bakım düzeyinin altındaki hedef için önce hekimine danış."),[["riskok",T("Hekimime danıştım")]]):"";
  /* Never fold: medication rows and lines (due doses, yesterday's, the next dose) and measurement jobs, a running walk or fast, the save-failed and backup-failed notices, the night-entries offer. Setup rows: the first-water row plus at most one other; of the rest the first 3 rows (counting the pinned ones) are visible, so the quick records stay near the top. */
  const pinned=[...first,saveRow,abRow,lateRow(),...medBudget].filter(Boolean),setup=[firstWater,...[goalRow,ageRow,comfyRow,modRow,brakeRow].filter(Boolean).slice(0,1)].filter(Boolean);
  const bkSnoozed=st.bkSnoozeAt&&Algo.dayNum(t)-Algo.dayNum(st.bkSnoozeAt)<7;
  const todo=[...pinned,...setup,...pmTodo(),...(fastRun.length?[]:fastTodo()),...ramadanTodo(),...trialTodo(),
    sOn&&stepsRead&&st.stepWarnDay!==calKey()&&LogLib.stalled(stepSnapAt,Date.now(),a7(-1,-1),a7(-8,-2)/7,{at:st.stepMoveAt&&calKey(new Date(st.stepMoveAt))===calKey()?st.stepMoveAt:0,ph:stepsStallPhone(),hour:new Date().getHours()})?row("steps",T("Adım sayımı durmuş olabilir"),T("Bir süredir yeni adım yok. Telefonu taşımıyorsan sorun yok; pil kısıtlaması sayımı durdurmuş olabilir."),[["stepsfix",T("Ayarla")],["stepshide",T("Bugün gizle")]]):"",
    !pmMany()&&isNative()&&!exactOk&&st.medOn&&Meds.count()?row("clock",T("İlaç alarmı birkaç dakika gecikebilir"),T(PM_TEXT.exact.warn),[["fullalarm",T("İzin ver")]]):"",
    !pmMany()&&isNative()&&!fsiOk&&st.medOn&&Meds.count()?row("clock",T("İlaç alarmı kilitli ekranı açmayabilir"),T(PM_TEXT.fsi.warn),[["fullscreen",T("İzin ver")]]):"",
    !pmMany()&&!bg.miss&&pmMissing().some(i=>i.id==="bat")?row("bell",oemXiaomi()?T("Hatırlatmalar için bir kez ayar gerekli"):T("Pil kısıtlaması alarmı geciktiriyor"),oemXiaomi()?T("İki izin verince hatırlatmalar kaçmaz."):T("Pil ayarında NeoWell'e kısıtlama koyma."),[["bat",T("Ayarla")]]):"",
    isNative()&&SC()&&!st.stepsOn&&!st.stepsAsked?row("steps",T("Adım sayarı aç"),T("Telefonun sensörü sayar, hesap gerekmez."),[["stepsopen",T("Aç")],["stepsno",T("Şimdi değil")]]):"",
    Log.all().length>=10&&(old==null||old>14)&&!bkSnoozed?row("cloud",T("Verilerini yedekle"),old==null?T("Henüz yedek dosyası almadın."):T`Son yedek dosyası ${old} gün önce.`,[["drive",T("Yedekle")],["bksnooze",T("Şimdi değil")]]):""].filter(Boolean);
  const missed=first.some(r=>/data-md="(take|dday):/.test(r)),vis=Math.max(3,pinned.length),todoCard=todo.length?`<div class="card todo"><h2 class="grp">${T("Bugün yapılacaklar")}</h2>${todo.slice(0,vis).join("")}${missed?`<p class="hint">${T("Kaçırdığın dozu ikiye katlama; emin değilsen eczacına sor.")}</p>`:""}${todo.length>vis?`<details class="acc" ${keepOpen("todo")}><summary>${T`${todo.length-vis} iş daha`}</summary>${todo.slice(vis).join("")}</details>`:""}</div>`:"";
  if(todoTopLock===null)todoTopLock=missed;
  const minor=S.settings.age>0&&S.settings.age<18?`<div class="banner"><b>${T("NeoWell 18 yaş ve üzeri için")}</b><p>${T("Profilindeki yaş 18'in altında. Kalori açığı ve oruç önerisi kapalı. Beslenme ve kilo konusunda bir yetişkinle ve hekiminle ya da diyetisyeninle konuş. Yaş yanlışsa Ayarlar > Profil'den düzelt.")}</p></div>`:"";
  /* .bg2 has no effect in portrait; in landscape the left column holds the summary and quick records, the right one jobs and shortcuts. */
  return `<div class="bg2">${todoTopLock?`<div class="bgtop">${todoCard}</div>`:""}<div class="bgL">${minor}${rings}${actions}</div><div class="bgR">${todoTopLock?"":todoCard}${habitRow()}${gTodayCard()}${weight}</div></div>`;
}

/* PDF reports in one place; the share handlers listen on the document, so they work from any screen. */
function reportRows(){
  const st=S.settings,r=(a,ic,t,sub)=>navRow(a,ic,T(t),T(sub));
  return `${r('data-doc="open"',"share","Hekime hazırlan","Tek PDF, yorum içermez")}${r('data-wk="pdf"',"share","Son 7 gün raporu","Bugün dahil 7 gün, PDF")}${st.bpOn?r('data-vt="pdfmenu:t"',"heart","Tansiyon doktor raporu","Dönem seç, PDF"):""}${st.bsOn?r('data-vt="pdfmenu:s"',"water","Şeker doktor raporu","Dönem seç, PDF"):""}${LabLib.series(Labs.all()).length?r('data-lab="pdf"',"file","Tahlil raporu","Tüm sonuçlar, PDF"):""}`;
}
let trendNums=false;
document.addEventListener("visibilitychange",()=>{if(document.hidden)trendNums=false});
function viewTrend(){
  const t=dayKey(),st=S.settings,mask=st.hideNums&&!trendNums,hn=v=>mask?"•••":v;
  const wAll=weights(),days=Object.keys(wAll).sort();
  let stats="";
  if(days.length){
    const cur=wAll[days[days.length-1]],first=wAll[days[0]];
    const ge=Algo.goalEta(wAll,st.goalKg),cells=[[T("Başlangıç"),`${dw(first)} ${wlab()}`],[T("Şimdi"),`${dw(cur)} ${wlab()}`],[T("Toplam değişim"),`${dwS(cur-first)} ${wlab()}`]];
    if(ge.slope!=null)cells.push([T("Kilo hızı"),`${dwS(ge.slope,2)} ${wlab()}/${T("hafta")}`]);
    const gi=goalInfo(cur,first);
    if(gi)cells.push([T("Hedefe kalan"),gi.done?T("Ulaştın"):`${dw(gi.left)} ${wlab()}`]);
    if(mask)for(const c of cells)c[1]="•••";
    const eta=gi&&!gi.done&&!(gi.dir<0&&risk(cur).block)?ge.weeks:null;
    const etaTxt=!eta?"":mask?T("Hedef tarihi tahmini, sayılar gizliyken gösterilmez."):ge.range?(ge.range[0]===ge.range[1]?T`Son 3 haftanın eğimi sürerse ~${ge.range[0]} hafta.`:T`Son 3 haftanın eğimi sürerse ${ge.range[0]}–${ge.range[1]} hafta arası.`):T("Hızın değişken olduğu için hedef tarihi kestirilemiyor.");
    stats=`<div class="stats kp">${cells.map(c=>`<div class="stat"><div class="k">${c[0]}</div><div class="v num">${c[1].replace(/ ((?:kg|lb)\/hafta|kg|lb)$/," <small>$1</small>")}</div></div>`).join("")}</div>${st.hideNums?`<button class="lnk" data-act="shownums" aria-pressed="${!mask}">${mask?T("Sayıları göster"):T("Sayıları gizle")}</button>`:""}${etaTxt?`<p class="pt-2 hint">${etaTxt}</p>`:""}${Algo.fastLoss(wAll)?`<p class="pt-2 hint">${T("Kilon son haftalarda haftada %1'den hızlı düşüyor. Nedeni belli değilse hekimine danış; bu bir tanı değildir.")}</p>`:""}`;
  }
  const waterOf=dayTotal("water"),foodOf=dayTotal("food"),sportOf=dayTotal("exercise"),stepsOf=dayTotal("steps"),wkW=weights(keyOff(-6),t);
  let rows="",hasWeek=false;const hasSteps=st.stepsOn||sum("steps",keyOff(-6),t)>0;
  for(let i=6;i>=0;i--){
    const d=addDays(-i),k=dayKey(d),w=wkW[k],water=waterOf(k),kc=foodOf(k),sp=sportOf(k),as=stepsOf(k);
    if(w!=null||water||kc||sp||as)hasWeek=true;
    rows+=`<tr><td class="${i==0?"today":""}">${T.weekdayShort(d.getDay())} ${d.getDate()}</td><td class="num">${w!=null?hn(dw(w)):"–"}</td><td class="num">${water?hn(fmt(water/1000,1)):"–"}</td><td class="num">${kc?hn(Math.round(kc)):"–"}</td><td class="num">${sp?hn(Math.round(sp)):"–"}</td>${hasSteps?`<td class="num">${as?hn(fint(as)):"–"}</td>`:""}</tr>`;
  }
  const sw=sum("exercise",keyOff(-6),t);
  const sd=new Set(Log.where(e=>e.type==="exercise"&&e.day>=keyOff(-6)&&e.day<=t).map(e=>e.day)).size;
  const empty=`${emptyCard("weight",T("İlk tartını ekle"),T("Grafik ikinci tartıdan sonra çizilir. Su, yemek, spor ve adımların da burada haftalık tabloda görünür."),`<button class="btn" data-act="weight">${Icons.svg("weight")} ${T("Kilo ekle")}</button>`)}`;
  /* Hierarchy: range picker and weight chart on top, summary below; detail in tabs (all in the DOM, only the selected one visible). */
  const N=days.length?(range===0?trendAll():range):30,bag=linksCard();
  const tabs=[["weight",T("Kilo"),`${measureCard()}${photoCard()}${hasWeek?`<h2>${T("Son 7 gün")}</h2><div class="card"><table><thead><tr><th>${T("Gün")}</th><th>${T("Kilo")}</th><th>${T("Su (L)")}</th><th>kcal</th><th>${T("Spor (dk)")}</th>${hasSteps?`<th>${T("Adım")}</th>`:""}</tr></thead><tbody>${rows}</tbody></table></div>${weekCompareCard(mask)}`:""}`],
    ["nutrition",T("Beslenme"),`<div class="card">${miniBars(N,foodOf,"var(--kcal)",kcalGoal(t),T("Kalori"),"kcal",Math.round,mask)}${miniBars(N,waterOf,"var(--water)",st.waterMl,T("Su"),"L",x=>fmt(x/1000,1),mask)}</div>${gEnergy()}`],
    ["motion",T("Hareket"),`<div class="card">${miniBars(N,sportOf,"var(--exercise)",0,T("Spor"),T("dk"),Math.round,mask)}${hasSteps?miniBars(N,stepsOf,"var(--prim)",st.stepGoal,T("Adım"),T("adım"),fint,mask):""}</div>${activityCard()}${cardioCard()}`],
    ...bag?[["bag",T("Bağlantılar"),bag]]:[]];
  if(!tabs.some(x=>x[0]===tSec))tSec="weight";
  const sub=h=>h.replace(/<h2>(.*?)<\/h2>/g,'<h3 class="grp">$1</h3>');
  const tabBar=`<div class="seg tabs" role="tablist" aria-label="${T("Trend bölümleri")}">${tabs.map(([k,l])=>`<button role="tab" id="tt-${k}" data-tsec="${k}" aria-controls="tp-${k}" aria-selected="${k===tSec}">${l}</button>`).join("")}</div>${tabs.map(([k,,h])=>`<div class="tpan" role="tabpanel" id="tp-${k}" aria-labelledby="tt-${k}"${k===tSec?"":" hidden"}>${sub(h)}</div>`).join("")}`;
  return `${days.length?`<div class="seg" role="group" aria-label="${T("Aralık")}"><button data-range="30" aria-pressed="${range==30}">${T("30 gün")}</button><button data-range="90" aria-pressed="${range==90}">${T("90 gün")}</button><button data-range="365" aria-pressed="${range==365}">${T("1 yıl")}</button><button data-range="0" aria-pressed="${range==0}">${T("Tümü")}</button></div>
  <div class="card">${chart(N,mask)}${stats}</div>`:empty}${goalCard(mask)}
  
  ${tabBar}
  <details class="acc more"><summary>${T("Daha fazla ölçüm")}</summary><div class="card">${vTrendCards(mask)}${labTrendCard()}${navRow('data-tab="gym"',"exercise",T("Haftalık spor"),mask?T("Sayılar gizli"):T`${Math.round(sw)} / ${st.sportWeek} dk, ${sd} gün aktif`)}${navRow('data-pv="export"',"share",T("Raporlar ve dışa aktarma"),T("PDF raporları, tablolar, tek paket"))}${navRow('data-sc="share"',"share",T("İlerleme kartı paylaş"),T("Kişisel verisiz haftalık özet görseli"))}${navRow('data-sc="story"',"share",T("9:16 Story kartı paylaş"),T("Instagram ve WhatsApp için dikey özet"))}${navRow('data-imp="export"',"share",T("Strong / Hevy CSV dışa aktar"),T("Antrenman geçmişini standart CSV olarak paylaş"))}</div></details>
  <div class="card tipc"><p class="tip">${esc(dailyTip())}</p></div>`;
}

const LOCK_LABEL={30:"30 saniyeden",120:"2 dakikadan",300:"5 dakikadan"};
let notifStatus="";
const fld=(id,label,val,small,mode)=>`<div class="field"><label for="${id}">${label}${small?`<small>${small}</small>`:""}</label><input id="${id}" type="text" inputmode="${mode||"decimal"}" value="${val}" data-set="${id}"></div>`;
/* Macro goals are optional; the label is a suggestion from the kcal target (carbohydrate 45-60 %, fat 20-35 % of energy) or the protein range, never a prescription. */
function macroSuggest(k){
  if(k==="p"){const r=Algo.protein(riskInput(weightNow()));return r.doc?T("Hedefi hekiminle belirle"):r.range?T`Öneri: ${r.range[0]}–${r.range[1]} g`:""}
  const kc=S.settings.kcal,[a,b,d]=k==="c"?[.45,.6,4]:[.2,.35,9];
  return kc>0?T`Öneri: ${Math.round(kc*a/d)}–${Math.round(kc*b/d)} g (kalorinin %${a*100}–${b*100}'i)`:"";
}
const macroFld=(k,lab)=>fld("macro"+k.toUpperCase(),T`${lab} hedefi (g)`,S.settings["macro"+k.toUpperCase()]||"",macroSuggest(k)||T("Boş bırakırsan kapalı"),"numeric");
const segb=(attr,opts,sel)=>`<div class="seg2" role="group">${opts.map(([v,l])=>`<button data-${attr}="${v}" aria-pressed="${sel===v}">${l}</button>`).join("")}</div>`;
/* A reminder of a disabled module is not listed. */
const remShown=r=>{const st=S.settings;return !(PREG_OFF.includes(r.id)&&risk().pregnant)&&!((r.id===7||r.id===8)&&!st.bpOn)&&!(r.id===9&&!st.bsOn)&&!(r.id===11&&!st.fastOn)};
/* Checkbox row: label and switch form one 48 px touch target. */
const swRow=(attrs,on,label,sub="")=>`<label class="chkrow"><span class="nm">${label}${sub?`<small>${sub}</small>`:""}</span><span class="sw"><input type="checkbox" ${attrs}${on?" checked":""}><span></span></span></label>`;
/* List row: shared by the More, Settings, Gym and Data screens. */
const navRow=(attr,ic,t,sub,cls="")=>`<button class="prow${cls}" ${attr}><span class="aic">${Icons.svg(ic)}</span><span class="grow"><b>${t}</b>${sub?`<span class="mut sm">${sub}</span>`:""}</span><span class="plus" aria-hidden="true">›</span></button>`;
/* Detail (ⓘ): the button sits inside the card, the explanation opens right below it. swHelp puts it beside a switch row. */
const helpBtn=(id,name)=>`<button class="help" data-help="${id}" aria-expanded="false" aria-controls="${id}" aria-label="${name}: ${T("ayrıntı")}">${Icons.svg("info")}</button>`;
const helpBox=(id,html)=>`<div class="helpx" id="${id}" hidden>${html}</div>`;
const swHelp=(attrs,on,label,sub,id,help)=>`<div class="row">${swRow(attrs,on,label,sub)}${helpBtn(id,label)}</div>${helpBox(id,help)}`;
/* Module row: switch, one sentence, ⓘ detail; extra settings below when on. The switch state comes only from the setting:
   turning on may wait for a confirmation or a permission, so the browser's own toggling is cancelled and render draws it. */
const modRow=(attrs,on,name,line,id,help,extra="")=>swHelp(attrs+" data-mod",on,name,line,id,help)+(on&&extra?`<div class="pv-2">${extra}</div>`:"");
document.addEventListener("click",ev=>{if(ev.target.matches?.("input[data-mod]"))ev.preventDefault()},true);
document.addEventListener("click",ev=>{const b=ev.target.closest("[data-help]"),x=b&&document.getElementById(b.dataset.help);if(x){x.hidden=!x.hidden;b.setAttribute("aria-expanded",!x.hidden)}});
const SETTINGS_TABS=[["profile","Profil ve hedefler","user"],["reminders","Hatırlatmalar","bell"],["modules","Modüller","grid"],["data","Veri ve yedek","data"],["about","Hakkında","info"]];
/* Parent of a sub-screen: the ‹ in the header and the Android and browser back keys return to it. */
const PARENT={steps:"today",labs:"trend",bp:"trend",glucose:"trend",exlib:"gym",meds:"more",cycle:"more",history:"more",day:"history",settings:"more",...Object.fromEntries(SETTINGS_TABS.map(([k])=>["settings-"+k,"settings"]))};
/* A sub-screen opened from another tab (Meds from Today, Steps from More) returns to and highlights that tab; for a deep link the fixed parent applies. */
const UP=t=>via&&via.t===t?via.p:PARENT[t];
const topTab=t=>{for(let p;(p=UP(t));)t=p;return t};
/* Active tab: Meds, Steps and Settings stay under More whichever screen opened them; ‹ still returns to where they were opened from. */
const navTab=()=>/^(meds|steps|settings|history|day)/.test(tab)?"more":topTab(tab);
/* More: a grouped list. A row's fourth field is the setting name; a disabled module is not listed and is enabled from the Modules row. */
const MORE_GROUPS=[["Geçmiş",[['data-tab="history"',"Geçmiş ve takvim","trend",0,"Her günün kaydı, aylık özet, arama"]]],["Sağlık takibi",[['data-tab="meds"',"İlaçlar","meds","medOn","İlaç saatleri ve bugünkü dozlar"],['data-tab="bp"',"Tansiyon","heart","bpOn","Ev ölçümleri ve ortalama"],['data-tab="glucose"',"Şeker","water","bsOn","Ölçümler ve ortalama"],['data-tab="labs"',"Tahlil takibi","file",0,"Sonuçlar ve değişim"],['data-tab="cycle"',"Döngü","moon","cycleOn","Dönem günleri ve tahmin"],['data-hb="more"',"Uyku ve ruh hali","smile",0,"Bugünkü uykun ve nasıl hissettiğin"]]],
  ["Beslenme ve hareket",[['data-tab="steps"',"Adım raporu","steps","stepsOn","Günlük adım ve yürüyüş"],['data-pl="open"',"Nabız","heart",0,"Kamerayla ölç, saatten günlük nabız"],['data-tab="exlib"',"Egzersiz kütüphanesi","gym",0,"Egzersizler, kaslar, ekipman"],['data-ckg="open"',"Kardiyo","exercise",0,"Koşu, yürüyüş, bisiklet ve yüzme ekle"],['data-ms="open"',"Vücut ölçüleri","weight",0,"Bel, kalça, göğüs, kol ve uyluk"],['data-ph="add"',"İlerleme fotoğrafı","camera","ph","Yalnız bu telefonda saklanır"]]],
  ["Veri",[['data-tab="settings-data"',"Uygulama kilidi","lock",0,"Açılışta telefonun ekran kilidini iste"],['data-tab="settings-data"',"Veri ve yedek","data",0,"Yedek, tabloya aktarma, silme"],['data-pv="open"',"Gizlilik ve veri","lock",0,"Veriler nerede durur, silme"]]],
  ["Uygulama",[['data-tab="settings"',"Ayarlar","settings",0,"Profil, hatırlatmalar, görünüm"],['data-tab="settings-modules"',"Modüller","grid",0,"Takipleri aç ya da kapat"],['data-tab="settings-about"',"Hakkında","info",0,"Sürüm, kaynaklar ve tıbbi uyarı"]]]];
function viewMore(){
  const st=S.settings,on=k=>!k||(k==="ph"?phOk():k==="stepsOn"?st.stepsOn||st.hcOn||isNative()&&!!HP():st[k]);
  return MORE_GROUPS.map(([g,rows])=>`<h2 class="grp">${T(g)}</h2><div class="card">${rows.filter(r=>on(r[3])).map(([a,t,i,,sub])=>navRow(a,i,T(t),T(sub))).join("")}</div>`).join("");
}

function viewSettings(){
  const st=S.settings,sub=tab.slice(9);
  if(!sub){
    const on=[st.medOn&&T("İlaç"),st.fastOn&&T("Oruç"),st.stepsOn&&T("Adım"),st.bpOn&&T("Tansiyon"),st.bsOn&&T("Şeker"),st.cycleOn&&T("Döngü")].filter(Boolean);
    const goalRaw=st.goalKg?`${dw(st.goalKg)} ${wlab()}`:"",goalTxt=st.goalKg?esc(T`hedef ${dw(st.goalKg)} ${wlab()}`).replace(esc(goalRaw),m=>`<bdi dir="ltr">${m}</bdi>`):"";
    const d={profile:[st.heightCm&&`<bdi dir="ltr">${st.heightCm} cm</bdi>`,st.age&&esc(T`${st.age} yaş`),goalTxt].filter(Boolean).join(" · ")||esc(T("Boy, yaş ve hedefler")),
      modules:on.length?T`${on.join(", ")} açık`:T("Hepsi kapalı"),reminders:T`${st.reminders.filter(r=>r.on&&remShown(r)).length} hatırlatma açık`,
      data:storeMsg()?T(storeMsg()[0]):st.lastBackup?T`Son yedek ${fd(st.lastBackup)}`:T("Henüz yedek dosyası yok"),about:appVer?T`Sürüm ${appVer}`:T("Sürüm, kaynaklar ve tıbbi uyarı")};
    const grp=(g,ks)=>`<h2 class="grp">${T(g)}</h2><div class="card">${SETTINGS_TABS.filter(([k])=>ks.includes(k)).map(([k,t,ic])=>navRow(`data-tab="settings-${k}"`,ic,T(t),k==="profile"?d[k]:esc(d[k]))).join("")}</div>`;
    return `${grp("Kişisel",["profile","reminders"])}${grp("Modüller",["modules"])}
    <h2 class="grp">${T("Görünüm ve erişilebilirlik")}</h2><div class="card"><div class="lbl" id="thml">${T("Tema")}</div>${segb("thm",[["",T("Sistem")],["light",T("Açık")],["dark",T("Koyu")]],st.theme).replace('role="group"','role="group" aria-labelledby="thml"')}<div class="lbl" id="bigrl">${T("Büyük gösterge")}</div>${segb("bigr",[["kcal",T("Kalori")],["steps",T("Adım")]],st.todayBig).replace('role="group"','role="group" aria-labelledby="bigrl"')}<p class="hint">${T("Bugün ekranındaki büyük halkayı ve ana ekran widget'ındaki öne çıkan sayıyı seçer. Adım sayarı kapalıysa kalori gösterilir.")}</p>${swHelp("data-comfy",st.comfy,T("Büyük yazı ve düğmeler"),"","hlpcf",T("Yazıları ve düğmeleri büyütür. Telefonun yazı boyutu ayarı da ayrıca çalışır."))}${swRow("data-hs",st.hideStreak,T("Seriyi gizle"),T("Bugün'deki gün sayısını ve adım serisini kaldırır"))}${swRow("data-hn",st.hideNums,T("Sayıları gizle"),T("Bugün, Trend, Geçmiş ve Gün'de kilo, kalori, besin, adım, tansiyon ve şeker rakamları görünmez; Trend'de dokunarak gösterirsin"))}<div class="lbl" id="langl">${T("Dil")}</div><div class="chips" role="group" aria-labelledby="langl">${T.LANGS.map(([v,l])=>`<button class="chip" data-lang="${v}" aria-pressed="${st.lang===v}">${l}</button>`).join("")}</div></div>
    ${isNative()?`<h2 class="grp">${T("Telefon")}</h2><div class="card">${navRow('data-pm="open"',"bell",T("İzinler"),pmMissing().length?T`${pmMissing().length} eksik: ${esc(pmMissing().map(i=>i.t).join(", "))}`:T("Bildirim, alarm, adım ve pil ayarları"))}</div>`:""}
    <h2 class="grp">${T("Veri ve uygulama")}</h2><div class="card">${SETTINGS_TABS.filter(([k])=>["data","about"].includes(k)).map(([k,t,ic])=>navRow(`data-tab="settings-${k}"`,ic,T(t),esc(d[k]))).join("")}${navRow('data-pb="open"',"sparkle",T("NeoWell Plus"),BillingLib.isPlus(st)?T("NeoWell Plus etkin"):T("Google Play ile destek ol (giriş gerekmez)"))}</div>`;
  }
  
  if(sub==="profile")return `<p class="hint">${T("Kalori, su ve protein hedeflerin bu bilgilerle hesaplanır.")}</p><h2>${T("Profil")}</h2><div class="card">
    ${fld("heightCm",T("Boy (cm)"),st.heightCm||"",T("Enerji hesabı için"),"numeric")}
    ${fld("age",T("Yaş"),st.age||"","","numeric")}
    <div class="mt-3 lbl">${T("Cinsiyet (isteğe bağlı)")}</div>${segb("sex",[["m",T("Erkek")],["f",T("Kadın")],["",T("Belirtmem")]],st.sex)}
    <div class="mt-3 lbl">${T("Günlük hareket düzeyi")}</div>${segb("actl",[["0",T("Az")],["1",T("Orta")],["2",T("Çok")]],String(st.act))}
    <p class="hint">${T("Az: çoğunlukla oturarak, günde 5 bin adımdan az. Orta: ayakta çalışıyor ya da 5-9 bin adım atıyorsun. Çok: fiziksel iş ya da 10 bin+ adım. Planlı antrenmanı sayma, onu ayrıca kaydedersin.")}</p>
    ${unitsHtml()}
    <div class="row"><button class="btn ghost grow" data-act="health">${T("Sağlık notların")}${st.healthNote?" "+T("(var)"):""}</button>${helpBtn("hlpsn",T("Sağlık notların"))}</div>
    ${helpBox("hlpsn",T("Hamilelik, yeme bozukluğu geçmişi, hastalık ya da ilaç varsa buraya yaz. Öneriler bunlara göre ihtiyatlı olmalı, hekim kontrolü gerekebilir."))}${risk().block&&risk().hard.length?`<div class="row"><span>${esc(risk().hard.join(". "))}: ${T("kalori açığı, oruç ve program önerileri kapalı. Hamilelik ve emzirme işaretini \"Sağlık notların\"dan kaldırabilirsin; sağlık durumunu bir hekimle konuşmanı öneririz.")}</span></div>`:""}</div>
  <h2>${T("Hedefler")}</h2><div class="card">
    ${fld("goalKg",T`Hedef kilo (${wlab()})`,st.goalKg?dw(st.goalKg).replace(/,0$/,""):"",Algo.goalWhy(st.goalKg,st.heightCm,weightNow())||T("Boş bırakırsan kapalı"))}
    ${fld("kcal",T("Günlük kalori (kcal)"),st.kcal||"",T("Boş bırakırsan kapalı"),"numeric")}${energyHowAcc({kg:weightNow(),cm:st.heightCm,age:st.age,sex:st.sex||"",act:st.act})}
    ${fld("waterMl",T("Günlük su (ml)"),st.waterMl,"","numeric")}
    ${fld("glass",T("Bir bardak (ml)"),st.glass,T("Su düğmesinin eklediği miktar"),"numeric")}
    ${fld("sportWeek",T("Haftalık spor (dk)"),st.sportWeek,"","numeric")}
    ${fld("dayStart",T("Gün başlangıcı (saat)"),st.dayStart,T("0 = gece yarısı. Gün bu saatte başlar; adım sensörü ve ilaç saatleri takvim gününe göre kalır; eski kayıtlar taşınmaz"),"numeric")}
    ${macroFld("p",T("Protein"))}${macroFld("c",T("Karbonhidrat"))}${macroFld("f",T("Yağ"))}
    <p class="hint">${T("Makro hedefleri isteğe bağlıdır ve tıbbi tavsiye değildir; öneri yalnız genel bir başlangıç aralığıdır.")}</p>
    ${fld("stepGoal",T("Günlük adım"),st.stepGoal,T("Adım sayar açıksa"),"numeric")}
    ${fld("stepLengthCm",T("Adım uzunluğu (cm)"),st.stepLengthCm,T("0 = boydan tahmin. Mesafe yalnızca tahmindir."),"numeric")}<button class="lnk" data-act="steplen">${T("20 adımla ölç")}</button>
    ${st.hcOn?`<div class="lbl" id="stsrcl">${T("Adım kaynağı")}</div>${segb("stsrc",[["max",T("Büyük olan")],["watch",T("Saat önceliği")]],st.stepSource).replace('role="group"','role="group" aria-labelledby="stsrcl"')}<p class="hint">${T("Saat önceliğinde saatin adım verdiği gün telefon sayacı kullanılmaz; saat veri vermezse telefona dönülür. Geçmiş günler de bu seçime göre yeniden hesaplanır.")}</p>`:""}
    ${swHelp("data-mk",st.moveKcalOn,T("Hareket kalorisini hedefe ekle"),T("Kilo vermek istiyorsan kapalı bırak."),"hlpmk",T("Açıkken günlük kalori hedefine, kayıtlı antrenman, yürüyüş ve koşuların tahmini enerjisinin %50'si eklenir. Adımlar sayılmaz: hareket düzeyin ve kilo trendin günlük adımı zaten içerir, bu yüzden yarısı eklenir; yine de tahmin hatalıdır ve fazla yemene yol açabilir. Hedefi yalnız artırır, azaltmaz. Kilo vermek istiyorsan kapalı bırakman daha güvenlidir."))}
  </div>`;
  if(sub==="modules")return `<p class="hint">${T("Açtığın takipler ilgili ekranlarda görünür. Kapatınca kayıtların silinmez.")}</p>
  <h2 class="grp">${T("Takipler")}</h2><div class="card">${medSettingsHtml()}${vitalsSettingsHtml()}${cycSettingsHtml()}${fastSettingsHtml()}${ramadanSettingsHtml()}
  ${isNative()&&SC()?modRow(`data-act="${st.stepsOn?"stepsoff":"stepsopen"}"`,st.stepsOn,T("Adım sayar"),T("Günlük adımını telefon sayar."),"hlpst",T("Telefonun adım sayacını kullanır; ilk açılışta fiziksel aktivite izni istenir. Adımlar yalnız bu telefonda durur.")):""}
  ${motionSettingsHtml()}</div>
  <h2 class="grp">${T("Salon antrenmanı")}</h2><div class="card">${swHelp("data-aw",st.awakeOn,T("Antrenmanda ekranı açık tut"),"","hlpaw",T("Antrenman sürerken Salon açıkken ekran kararmaz. Başka sekmeye geçince, uygulamadan çıkınca ya da antrenman bitince normale döner."))}${swHelp("data-rpe",st.rpeOn,T("Zorluk (RPE) alanı"),"","hlprpe",T("Set satırına isteğe bağlı 6-10 zorluk alanı ekler (10 en zor). Çok zorlandığın seanslarda (9,5 ve üstü) öneri ağırlığı artırmaz."))}${swHelp("data-gdv",st.gdVoice,T("Rehberli modda sesli komut"),"","hlpgdv",T("Sesli komut telefonun metin okuma (TTS) sesiyle çalışır; Türkçe ses yoksa telefonun varsayılan dili kullanılır, ses hiç yoksa sessiz devam eder. Müzik çalarken kısa süre kısılır."))}${swRow("data-gdb",st.gdVib,T("Rehberli modda titreşim"))}
  <details class="acc"><summary>${T("Dambıl ve plakalar")}</summary>${gGearHtml()}</details></div>`;
  if(sub==="reminders"){
    const nf={web:T("Bildirimler yalnızca telefondaki uygulamada çalışır."),ok:T("Hatırlatmalar açık."),denied:T("Bildirim izni kapalı. Telefon ayarlarından NeoWell için bildirimleri aç."),"":""}[notifStatus]||notifStatus;
    return `<div class="card"><div class="status">${esc(nf)}</div>${isNative()&&!exactOk?`<p class="flush hint">${T(PM_TEXT.exact.warn)}</p><div class="btns"><button class="btn ghost" data-act="fullalarm">${T("Tam saat alarm iznini aç")}</button></div>`:""}${notifDiag?`<p class="flush hint">${esc(notifDiag)}</p>`:""}${isNative()?`<div class="btns"><button class="btn ghost" data-act="notiftest">${T("Test bildirimi gönder")}</button>${st.medOn?`<button class="btn ghost" data-md="realtest">${T("İlaç alarmını dene")}</button>`:""}</div>`:""}
    ${st.reminders.filter(remShown).map(r=>`<div class="rem"><span class="nm">${esc(T(r.name))}</span><input type="time" value="${r.t}" data-rt="${r.id}" aria-label="${esc(T`${r.name} saati`)}"><label class="sw"><input type="checkbox" ${r.on?"checked":""} data-ro="${r.id}" aria-label="${esc(T`${r.name} açık`)}"><span></span></label></div>`).join("")}
    <p class="hint">${T("Bildirim metinleri sabittir.")} ${T(PM_TEXT.dnd)}</p></div>`;
  }
  if(sub==="data")return `<div class="banner"><p class="m0">${T("Uygulamayı silersen ya da telefon değiştirirsen her şey gider.")} ${esc(bkLast())}. ${T(BK_PHOTOS)}</p></div>
    ${st.lockOn&&!st.hideRecents&&!st.recentsAsked?`<div class="mt-3 card"><p class="status" role="status"><b>${T("Son uygulamalarda içerik görünüyor.")}</b> ${T("Uygulama kilidi açık ama son uygulamalar listesinde içerik görünür ve ekran görüntüsü alınabilir.")}</p><div class="btns"><button class="btn" data-act="recentson">${T("Gizle")}</button><button class="btn ghost" data-act="recentsno">${T("Gerek yok")}</button></div></div>`:""}
    <div class="mt-3 card">${swRow('data-lk="toggle"',st.lockOn,T("Uygulama kilidi"),T`Açarken ve ${T(LOCK_LABEL[st.lockGrace])} uzun aradan dönünce telefonun ekran kilidi (parmak izi, yüz, PIN, desen) sorulur`)}${swRow('data-lk="recents"',st.hideRecents,T("Son uygulamalarda ve ekran görüntüsünde gizle"),T("Son uygulamalar listesinde içerik görünmez, ekran görüntüsü alınamaz. Uygulama kilidinden bağımsızdır"))}${swRow("data-ld",st.lockDetail,T("Kilit ekranında ayrıntı göster"),T("Kapalıyken bildirimler kilit ekranında başlık ve metin göstermez; ölçüm ve ilaç başlıkları genel yazılır"))}${swRow("data-wh",st.widgetHide,T("Widget'ta sayıları gizle"),T("Uygulama kilidi açıkken widget her zaman gizli kalır"))}${st.lockOn?`<div class="lbl">${T("Kilit ne zaman yeniden sorulsun?")}</div>${segb("lg",[[30,T("30 saniye")],[120,T("2 dakika")],[300,T("5 dakika")]],st.lockGrace)}${st.lockGrace===300?`<p class="hint">${T("Telefonu başkası alırsa 5 dakika boyunca açık kalabilir.")}</p>`:""}`:""}</div>
    <button class="mt-3 btn" data-act="drive">${Icons.svg("cloud")} ${T("Yedeği Drive'a gönder")}</button>
    <div class="mt-3 card">${navRow('data-act="backup"',"save",T("Yedek al"),T("Şifreli yedek dosyası oluştur"))}${navRow('data-obr="open"',"save",T("Yedekten geri yükle"),T("Dosya seç ya da metin yapıştır; önce denetleyebilirsin"))}${navRow('data-sl="open"',"lock",T("Şifreli dosyayı aç"),T("Parolayla şifreleyip paylaştığın raporu ya da tabloyu çöz"))}${navRow('data-pv="export"',"share",T("Raporlar ve dışa aktarma"),T("PDF raporları, tablolar (CSV), tek paket"))}${navRow('data-hr="open"',"file",T("30 Günlük Sağlık Özeti"),T("Doktor ve diyetisyen için tek sayfalık özet"))}${navRow('data-ci="open"',"file",T("Tablodan kayıt ekle (CSV)"),T("Kilo, tansiyon ve şeker; önce önizleme gösterilir"))}${navRow('data-imp="open"',"gym",T("Antrenman geçmişini içe aktar"),T("Başka bir uygulamadan dışa aktardığın dosya"))}${navRow('data-pv="open"',"lock",T("Gizlilik ve veri"),T("Verilerin nerede durduğu"))}${navRow('data-act="reset"',"trash",T("Tüm verileri sil"),T("Geri alınamaz"),"  dng")}</div>
    <div class="card">${storeMsg()?`<p class="status" role="alert"><b>${T(storeMsg()[0])}.</b> ${storeMsg()[1]}</p>`:""}${loadNote?`<p class="status" role="status">${esc(loadNote)}</p>`:""}${COPIES.filter(([k])=>Store.get(k)!=null).map(([k,n])=>`<div class="row"><span class="grow"><b>${T(n)}</b><small class="db mut sm">${fmt(Store.get(k).length*2/1e6)} MB</small></span>${k==="nw_state_previous"&&copyHeld()?`<button class="chip" data-act="copyseen">${T("Gördüm")}</button>`:""}<button class="chip" data-act="copy:${k}">${T("Dışa aktar")}</button><button class="chip" data-act="copydel:${k}">${T("Sil")}</button></div>`).join("")}<p class="hint">${storeMsg()?T`Kullanılan alan: yaklaşık ${fmt(storeBytes/1e6)} MB, sınır telefona göre 5-10 MB.`:T("Alan yeterli.")}</p>
    <p class="hint">${T("Veriler yalnızca bu telefonda durur. Google otomatik yedeğine ve telefondan telefona aktarıma bilerek dahil edilmez. Yeni telefona geçmeden önce yedek dosyanı al.")}</p></div>${abHtml()}`;
  return `<div class="about"><img src="logo.png" alt="${T("NeoWell logosu")}" width="72" height="72"><b>NeoWell</b><span class="mut sm">${T("Sağlığın yeni kaynağı")}</span></div>
  <div class="card"><div class="lrow"><span>${T("Sürüm")}</span><b class="num">${appVer?esc(appVer):T("Tarayıcı")}</b></div>${appBuild?`<div class="lrow"><span>${T("Derleme")}</span><b class="num">${esc(appBuild)}</b></div>`:""}</div>
  <div class="banner"><p class="m0">${T(MED_NOTE)}</p></div>
  <div class="card">${navRow('data-pv="open"',"lock",T("Gizlilik ve veri"),T("Veriler nerede durur, hangi servisler internete çıkar"))}</div>
  <div class="card"><details class="acc"><summary>${T("Besin verisi kaynakları ve lisanslar")}</summary><p class="hint">${T`Genel besinlerin değerleri ABD Tarım Bakanlığı FoodData Central (SR Legacy) verisidir, CC0 kamu malı: fdc.nal.usda.gov. Türk ev yemekleri bu değerlerden tarifle hesaplanmış tahminlerdir. Sucuk, pastırma, hellim ve karşılaştırma değerlerinde Fransa ANSES Ciqual 2025 tablosu (Etalab Açık Lisans 2.0, ciqual.anses.fr) ile İngiltere McCance and Widdowson CoFID 2021 verisi (Public Health England, Open Government Licence v3.0, gov.uk) kullanıldı; her vekil kayıt kendi notunda belirtilir. Barkoddan gelen ürünler Open Food Facts verisini içerir, Open Database License (ODbL) ile sunulur: world.openfoodfacts.org. Tablo ve paket etiketi değerleri yaklaşık olup ±%20 sapabilir.`}</p></details></div>`;
}

const COPIES=[["nw_state_corrupt","Okunamayan eski kayıt kopyası"],["nw_state_previous","Geri yüklemeden önceki güvenlik kopyası"]];
const recView=()=>`<div class="card todo" role="alert"><h3>${T("Kayıtların okunamadı")}</h3><p class="hint">${T("Telefondaki kayıt bozuk görünüyor. Hiçbir şey silinmedi ve yeni kayıt yazılmıyor. Önce ham veriyi dışa aktar; sonra yeniden dene ya da boş başla.")}</p><div class="btns"><button class="btn" data-act="recexp">${T("Ham veriyi dışa aktar")}</button><button class="btn ghost" data-act="rectry">${T("Yeniden dene")}</button><button class="btn ghost" data-act="recnew">${T("Boş başla")}</button></div></div>`;
function render(){
  if(isEmulator() && obNeeded() && !(typeof ob!=="undefined" && ob.redo)){
    S.settings.obSkipped=true;
    obDone();
    scheduleReminders().then(setNotif);
  }
  /* Today shows only today: a day picked on the Day screen must not carry over to the sheets opened from Today. */
  if(tab!=="today")todoTopLock=null;else logOff=0;
  const v=$("#view"),onb=obNeeded()||!!recovery;
  const de=document.documentElement;if(S.settings.theme)de.dataset.theme=S.settings.theme;else delete de.dataset.theme;
  if(S.settings.comfy)de.dataset.comfy="";else delete de.dataset.comfy;
  $('meta[name="theme-color"]').content=getComputedStyle(de).getPropertyValue("--bg").trim();
  // Android 15+ status bar is transparent: the icon colour must follow the app theme, not the system's.
  const sb=plugin("SystemBars"),st={dark:"DARK",light:"LIGHT"}[S.settings.theme]||"DEFAULT";
  if(sb&&render.sb!==st){render.sb=st;sb.setStyle({style:st}).catch(e=>console.warn("nw:status-bar",e?.name||"err"))}
  document.body.classList.toggle("ob",onb);$("#back").hidden=onb||!UP(tab);
  if(onb){$("#ttl").innerHTML='<img class="brand" src="logo.svg" alt="" width="28" height="28">NeoWell';$("#streak").innerHTML="";v.innerHTML=recovery?recView():obView();widgetPush();return}
  const ttl={today:"",gym:"Salon",trend:"Trend",more:"Daha fazla",settings:"Ayarlar",exlib:"Egzersiz kütüphanesi",steps:"Adım raporu",labs:"Tahlil takibi",bp:"Tansiyon",glucose:"Şeker",meds:"İlaçlar",cycle:"Döngü",history:"Geçmiş",day:"Gün",...Object.fromEntries(SETTINGS_TABS.map(([k,t])=>["settings-"+k,t]))}[tab];
  $("#ttl").textContent=tab==="today"?`${fd(dayKey())}, ${T.weekday(addDays(0).getDay())}`:T(ttl);
  const n=tab==="today"&&!S.settings.hideStreak?streak():0,sOn=n>0;$("#streak").innerHTML=sOn?T`${Icons.svg("flame")}<b class="num">${n}</b> gün`:"";$("#streak").setAttribute("aria-label",sOn?T`${n} günlük seri`:"");
  v.innerHTML=(saveFail&&tab!=="today"&&tab!=="settings-data"?`<div class="card todo" role="alert"><div class="row"><span>${Icons.svg("save")} <b>${T(storeMsg()[0])}</b><small class="mut sm">${T(storeMsg()[1])}</small></span><button class="chip" data-act="databackup">${T("Yedek al")}</button></div></div>`:"")+(tab==="today"?viewToday():tab==="gym"?viewGym():tab==="trend"?viewTrend():tab==="steps"?viewSteps():tab==="labs"?viewLabs():tab==="bp"?viewBp():tab==="glucose"?viewGlucose():tab==="exlib"?viewExlib():tab==="meds"?viewMeds():tab==="cycle"?viewCycle():tab==="history"?viewHistory():tab==="day"?viewDay():tab==="more"?viewMore():viewSettings());
  document.body.classList.toggle("bg",tab==="today");
  
  phGuard();
  document.querySelectorAll("nav button").forEach(b=>{if(b.dataset.tab===navTab())b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});
  /* In the browser a sub-screen gets one history entry: the back key returns to the parent through popstate. */
  if(UP(tab)&&!history.state)history.pushState({sub:1},"");else if(!UP(tab)&&history.state)history.replaceState(null,"");
  widgetPush();
}
/* An automatic refresh must not wipe a form field that has focus or was filled in (differs from its default). */
const viewBusy=()=>!!document.activeElement?.matches("#view input,#view textarea")||[...document.querySelectorAll("#view input:not([type=checkbox]):not([type=radio]),#view textarea")].some(e=>e.value!==e.defaultValue);
const renderSoft=()=>{if(viewBusy())widgetPush();else render()};
function goBack(){tab=UP(tab);via=null;render();window.scrollTo(0,0)}
/* App version (CI sets 1.0.<number> on every build); known only on the phone. */
let appVer="",appBuild="";
plugin("App")?.getInfo?.().then(i=>{appVer=String(i.version||"").slice(0,20);appBuild=String(i.build||"").slice(0,20);if(tab==="settings-about")render()},()=>{});
const MW=()=>plugin("MedWake");
const WG=()=>plugin("Widget");
let widgetLast="";
/* The null values are intentional: the Java side shows "no goal" / hides steps when the key exists but is null, and "–" when the key is missing. */
function widgetPush(){
  if(!WG())return;
  const t=dayKey(),st=S.settings,d={day:t,ds:st.dayStart|0,water:sum("water",t,t),waterGoal:st.waterMl,glass:st.glass,focus:st.todayBig==="steps"?"steps":"kcal",...widgetKcal(t),steps:st.stepsOn||st.hcOn?stepsShown():null,...(st.lockOn||st.widgetHide)&&{hide:true,why:st.lockOn?"lock":"set"}},fw=Habits.fastWindow();
  if(fw){d.imsakAt=fw[0];d.iftarAt=fw[1]}
  const j=JSON.stringify(d);if(j===widgetLast)return;
  widgetLast=j;try{WG().update(d).catch(e=>console.warn("nw:widget-update",e?.name||"err"))}catch(e){console.warn("nw:widget-update",e?.name||"err")}
}

