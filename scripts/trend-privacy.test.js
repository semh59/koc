/* Trend privacy: hideNums covers the chart, its table, the weekly table, mini bars, vitals rows, ETA and the weekly sport summary; reveal restores them. */
const {ok,finish}=require("./ok");
const {boot}=require("./html");
(async()=>{
  const w=await boot(),ev=s=>w.eval(s),q=s=>w.document.querySelector(s),qa=s=>[...w.document.querySelectorAll(s)];
  const data=`for(let i=60;i>=0;i--){const d=keyOff(-i);add('weight',80+i*0.05,'',d);add('food',1800,'Yemek',d);add('water',2000,'',d);add('exercise',30,'Yürüyüş',d)}`;
  const vitals=`S.vitals=[{id:1,day:dayKey(),time:'08:00',k:'t',sys:120,dia:80,pulse:60,session:'morning',sid:'a'},{id:2,day:dayKey(),time:'09:00',k:'s',g:110,ctx:'acl'}]`;
  const setup=(hide,extra=data,withVitals=true)=>ev(`S=structuredClone(DEF);S.settings.obDone=true;S.settings.noticeOk=true;S.settings.hideNums=${hide};S.settings.age=30;S.settings.heightCm=175;S.settings.kcal=2000;S.settings.bpOn=true;S.settings.bsOn=true;S.settings.goalKg=70;${withVitals?vitals:""};${extra};tab='trend';render()`);

  setup(true);
  ok("the chart axis, goal arrow and accessible points table hide weight numbers",qa(".chart text").every(e=>!/[0-9]+,[0-9]/.test(e.textContent))&&/gizli/i.test(q(".chart").getAttribute("aria-label"))&&q("details.acc table")?.textContent.includes("•••"),q(".chart")?.getAttribute("aria-label"));
  ok("the 7-day table hides weight, water, calories and sport",/•••/.test(qa("table tbody tr").slice(-1)[0].textContent)&&!/[0-9]+,[0-9]/.test(qa("table tbody tr").slice(-1)[0].textContent),qa("table tbody tr").slice(-1)[0].textContent);
  ev("tSec='nutrition';render()");
  ok("mini bars hide averages, goals, bubbles and their aria-label",qa(".lhead").length===3&&qa(".lhead").every(e=>e.textContent.includes("•••"))&&qa(".bars").every(e=>/gizli/i.test(e.getAttribute("aria-label"))&&(e.getAttribute("data-tip")||"").includes("•••")),qa(".lhead").map(e=>e.textContent));
  ev("tSec='weight';render()");
  ok("the Trend vitals rows hide the last readings",qa(".more .card").some(e=>e.textContent.includes("Tansiyonson: •••"))&&qa(".more .card").some(e=>e.textContent.includes("Şekerson: •••")));
  ok("the weekly sport summary hides its numbers",qa(".more .card").some(e=>e.textContent.includes("Haftalık sporSayılar gizli")));

  setup(true,data,false);
  ok("ETA hides the week estimate while numbers are masked",qa(".pt-2.hint").some(e=>e.textContent.includes("sayılar gizliyken")),qa(".pt-2.hint").map(e=>e.textContent));
  q('[data-act="shownums"]').click();
  ok("the reveal button restores the chart, ETA and weekly numbers",/[0-9]+,[0-9]/.test(qa(".chart text").map(e=>e.textContent).join(" "))&&qa(".pt-2.hint").some(e=>e.textContent.includes("hafta"))&&qa(".more .card").some(e=>e.textContent.includes("Haftalık spor")&&/[0-9]+ \/ [0-9]+ dk/.test(e.textContent)),qa(".pt-2.hint").map(e=>e.textContent));

  setup(false,`add('exercise',30,'Yürüyüş');S.entries.push({id:999,day:keyOff(1),time:'08:00',type:'exercise',v:30,text:'Gelecek'})`,false);
  ok("a future-dated exercise entry is not counted as an active day",qa(".more .card").some(e=>/1 gün aktif/.test(e.textContent))&&!qa(".more .card").some(e=>/2 gün aktif/.test(e.textContent)),qa(".more .card").map(e=>e.textContent));
  finish();
})();
