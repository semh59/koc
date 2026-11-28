/* Audit round 2, section F (History and day screen): editable vitals, lab and manual step rows, range error, all measures, search by weight, water and sleep, Do Not Disturb note. */
const {ok,finish}=require("./ok");
const {boot,flush}=require("./html");
(async()=>{
  const w=await boot(w=>{w.Capacitor={isNativePlatform:()=>true,Plugins:{}}}),ev=s=>w.eval(s),q=s=>w.document.querySelector(s),qa=s=>[...w.document.querySelectorAll(s)];
  const fresh=(extra="")=>ev(`S=structuredClone(DEF);S.settings.obDone=true;S.settings.noticeOk=true;S.settings.bpOn=true;S.settings.bsOn=true;S.entries=[];${extra};logOff=0;hg={seg:"cal",ym:null,q:"",focus:null,type:"",from:"",to:""};tab='day';render()`);
  fresh(`S.vitals=[{id:1,day:dayKey(),time:"08:00",k:"t",sys:120,dia:80,pulse:60,session:"morning",sid:"a"},{id:2,day:dayKey(),time:"09:00",k:"s",g:100,ctx:"acl"}];S.labs=[{id:1,day:dayKey(),n:"Glukoz",k:"glucose",v:5,u:"mmol/L"}];add("steps",1500,"manual")`);
  ok("blood pressure, glucose and lab rows on the day screen are buttons",!!q('button.row[data-vt="edit:1"]')&&!!q('button.row[data-vt="edit:2"]')&&!!q('button.row[data-lab="edit:1"]'));
  q('button.row[data-vt="edit:1"]').click();
  ok("a blood pressure row opens its edit sheet",/Tansiyonu düzenle/.test(q("#sheet").textContent));
  ev("closeSheet()");
  q('button.row[data-lab="edit:1"]').click();
  ok("a lab row opens its edit sheet",/Numune tarihi/.test(q("#sheet").textContent));
  ev("closeSheet();tab='steps';render()");
  q('[data-edit]').click();
  ok("a manual step entry opens an edit sheet with the step count",/Adım sayısı/.test(q("#sheet").textContent)&&q("#ev").value==="1500");
  q("#ev").value="2200";q('[data-go="entry"]').click();await flush();
  ok("saving changes the entry",ev("S.entries.find(e=>e.type==='steps').v")===2200);
  q("#tundo").click();
  ok("Geri al restores it",ev("S.entries.find(e=>e.type==='steps').v")===1500);
  ev("add('steps',4000,'')");
  ok("a sensor entry has no edit sheet",(ev("sheetEntry(S.entries.find(e=>e.type==='steps'&&e.text==='').id)"),!q("#sheet.on")));

  /* date range */
  fresh();ev("hg.seg='search';hg.q='tavuk';hg.from=keyOff(-1);hg.to=keyOff(-5);tab='history';render()");
  ok("a start day after the end day says so instead of an empty result",/Başlangıç günü, bitiş gününden sonra olamaz/.test(q("#hgres").textContent)&&!!q("#hgres .ferr"));

  /* search types */
  fresh(`S.sleep=[{day:dayKey(),min:450}];add("weight",84.3);const e=add("water",250);e.dr="tea";add("water",300)`);
  ev("hg.seg='search';tab='history';render()");
  const typeChips=qa('[data-hg^="type:"]').map(b=>b.textContent);
  ok("the type chips include Kilo, Su and Uyku",["Kilo","Su","Uyku"].every(t=>typeChips.includes(t)),typeChips);
  const search=(t,x)=>{ev(`hg.type='${t}';hg.q=${JSON.stringify(x)};render()`);return q("#hgres").textContent};
  ok("a weigh-in is found by its value and the Kilo chip",/84,3/.test(search("weight","84,3"))&&/Kilo/.test(q("#hgres").textContent));
  ok("water is found by the drink name",/Çay 250 ml/.test(search("water","çay")));
  ok("sleep is found by its duration",/Uyku 7 sa 30 dk/.test(search("sleep","7 sa")));
  ok("the Kilo chip does not list water",!/ml/.test(search("weight","su")));

  /* measures */
  fresh(`S.measures=[1,2,3,4,5,6,7].map(i=>({day:keyOff(-i),k:"waist",v:80+i}))`);
  ev("msel='waist';tab='trend';tSec='weight';render()");
  const rowsN=()=>qa('[data-ms^="edit:"]').length;
  const n0=rowsN();
  ok("the measure list shows five and a Tümünü göster button",n0===5&&!!q('[data-ms="all"]')&&/Tümünü göster \(7\)/.test(q('[data-ms="all"]').textContent),n0);
  q('[data-ms="all"]').click();
  ok("Tümünü göster lists all of them",rowsN()===7);

  /* Do Not Disturb note */
  ev("tab='settings-reminders';render()");
  ok("the reminders screen has the Do Not Disturb note",/Rahatsız Etme/.test(q("#view").textContent));
  ev("pmSheet()");
  ok("the permission center has the Do Not Disturb note",/Rahatsız Etme/.test(q("#sheet").textContent));
  /* fixes: hideNums covers History and Day; the Day focus chart uses the viewed day's goal; search results can be exported */
  fresh(`S.settings.hideNums=true;add("food",900,"Tavuk");add("water",500);tab="day";render()`);
  ok("hideNums masks the Day tiles and the water rows",qa("#view .stats.hgs .v").every(x=>x.textContent==="•••")&&/Su: •••/.test(q("#view").textContent)&&!/500 ml/.test(q("#view").textContent),q("#view").textContent.slice(0,300));
  fresh(`S.settings.hideNums=true;add("food",900,"Tavuk");add("water",500)`);
  ev('tab="history";hg.seg="cal";render()');
  const mv=qa("#view .stats.hgs .v");
  ok("hideNums masks the month summary statistics",mv.length===6&&mv.slice(0,4).every(x=>x.textContent==="•••")&&!/900|500/.test(q("#view .stats.hgs").textContent),mv.map(x=>x.textContent));
  fresh(`S.settings.hideNums=true;add("weight",84.3)`);
  ev('hg.seg="search";hg.q="84,3";tab="history";render()');
  ok("hideNums masks numbers inside search results and the export button is offered",/•••/.test(q("#hgres").textContent)&&!/84,3/.test(q("#hgres").textContent)&&!!q('[data-hg="export"]'),q("#hgres").textContent);
  ev('window.__csv=null;window.shareFile=(n,t,m,d,u)=>{window.__csv=d;return Promise.resolve(true)}');
  q('[data-hg="export"]').click();
  ok("export hands over a CSV with every match",/84,3/.test(ev("window.__csv"))&&/Kilo/.test(ev("window.__csv")),ev("window.__csv"));
  fresh(`S.settings.kcal=2000;S.settings.moveKcalOn=false;S.entries=[];S.entries.push({id:1,day:keyOff(-2),time:"12:00",type:"food",v:500,text:"Yemek"})`);
  ev('hg.focus="kcal";logOff=2;tab="day";render()');
  const goalTxt=()=>q("#view .lhead").textContent;
  ok("the Day focus chart shows the viewed day's calorie goal (2000)",/hedef 2\.000|hedef 2000/.test(goalTxt()),goalTxt());
  ev(`S.settings.moveKcalOn=true;S.entries.push({id:2,day:keyOff(-2),time:"11:00",type:"exercise",v:30,text:"Spor",kcal:400});render()`);
  ok("the same chart follows that day's movement bonus (2200), not today's goal",/hedef 2\.200|hedef 2200/.test(goalTxt()),goalTxt());

  /* an add sheet opened from the Day screen must write to the day being viewed, not to today */
  for(const n of [1,2,6,8]){
    fresh();ev(`logOff=${n};tab="day";render();sheetFood()`);
    const selected=q("#fday").value;
    ok(`adding food while viewing ${n} day(s) back preselects that day`,ev("fday()")===ev(`keyOff(-${n})`)&&selected===ev(`keyOff(-${n})`),[selected,ev(`keyOff(-${n})`)]);
    ev("closeSheet()");
  }
  fresh();ev('logOff=0;tab="day";render();sheetFood()');
  ok("on Today the add sheet still defaults to today",ev("fday()")===ev("dayKey()"),ev("fday()"));
  ev("closeSheet()");

  /* WAI 3.3.1/3.3.3: inline errors are announced, linked to the field, and focus moves to the first invalid field */
  fresh('add("food",300,"Tavuk")');ev('logOff=0;tab="day";render()');
  const fid=ev("S.entries[0].id");ev(`sheetEntry(${fid})`);
  ok("the edit sheet links every field to its live error region",["ev","et","eday","etime","epr","ech","efa"].every(id=>q("#"+id)?.getAttribute("aria-describedby")==="eerr")&&q("#eerr").getAttribute("role")==="alert");
  q("#etime").value="99:99";q('[data-go="entry"]').click();
  ok("an invalid time gives an inline error, marks the field and focuses it",/Saati yaz/.test(q("#eerr").textContent)&&q("#etime").getAttribute("aria-invalid")==="true"&&w.document.activeElement===q("#etime"));
  q("#etime").value="08:30";q("#ev").value="abc";q('[data-go="entry"]').click();
  ok("an invalid calorie marks the value field and focuses it",/Kaloriyi tam sayı/.test(q("#eerr").textContent)&&q("#ev").getAttribute("aria-invalid")==="true"&&w.document.activeElement===q("#ev"));
  q("#ev").value="320";q('[data-go="entry"]').click();await flush();
  ok("a valid edit saves and closes the sheet",ev("S.entries[0].v")===320&&!q("#sheet").classList.contains("on"));
  ev(`sheetEntry(${fid})`);
  ok("reopening the sheet carries no stale aria-invalid",!q("#ev").hasAttribute("aria-invalid")&&!q("#etime").hasAttribute("aria-invalid"));
  ev("closeSheet()");

  fresh();ev('tab="day";render();sheetWeight()');
  ok("the weight field links to its error live region",q("#fv").getAttribute("aria-describedby")==="kerr"&&q("#kerr").getAttribute("role")==="alert");
  q("#fv").value="5";q('[data-go="weight"]').click();
  ok("an invalid weight marks and focuses the field",/Kiloyu/.test(q("#kerr").textContent)&&q("#fv").getAttribute("aria-invalid")==="true"&&w.document.activeElement===q("#fv"));
  ev("closeSheet()");

  fresh();ev('tab="day";render();sheetExercise()');
  ok("the exercise field links to its error live region",q("#fv").getAttribute("aria-describedby")==="serr"&&q("#serr").getAttribute("role")==="alert");
  q("#fv").value="0";q('[data-go="exercise"]').click();
  ok("an invalid duration marks and focuses the field",/Süreyi dakika/.test(q("#serr").textContent)&&q("#fv").getAttribute("aria-invalid")==="true"&&w.document.activeElement===q("#fv"));
  ev("closeSheet()");
  finish();
})();
