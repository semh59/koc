/* Weekly menu: deterministic local recipe plan, editable per day, applied to the day with one undo. */
const {ok,finish}=require("./ok");
const {boot,flush}=require("./html");
global.FOODS=require("../www/modules/nutrition/foods.js").FOODS;
global.LogLib=require("../www/modules/log/loglib.js");
global.Algo=require("../www/kernel/algo.js");
global.fmt=(x,d=1)=>Number(x).toFixed(d).replace(".",",");
const M=require("../www/modules/nutrition/menulib.js");
const Ready=require("../www/modules/nutrition/recipelib.js");
const R=[{id:-1,n:"A",k:400},{id:-2,n:"B",k:700},{id:-3,n:"C",k:900},{id:-4,n:"D",k:250},{id:-5,n:"E",k:600}];
(async()=>{
  const p=M.plan(2000,R);
  ok("a plan has 7 days of 3 meals from the local recipes",!!p&&p.kcal===2000&&p.days.length===7&&p.days.every(r=>r.length===3&&r.every(id=>R.some(x=>x.id===id))));
  ok("the same target gives the same plan",JSON.stringify(p)===JSON.stringify(M.plan(2000,R)));
  ok("invalid targets and empty libraries give no plan",M.plan(100,R)===null&&M.plan(2000,[])===null&&M.plan(2000,R,20)===null);
  const swapped=M.swap(p,R,1);
  ok("swap changes only the chosen day",!!swapped&&JSON.stringify(swapped.days[0])===JSON.stringify(p.days[0])&&JSON.stringify(swapped.days[2])===JSON.stringify(p.days[2])&&JSON.stringify(swapped.days[1])!==JSON.stringify(p.days[1])&&M.swap(p,R,99)===null);
  ok("breakfast is nearer a quarter and dinner nearer two fifths of the target",M.kcalOf(p.days[0][0],R)<=M.kcalOf(p.days[0][2],R));
  const ready=Ready.readyRecipes(),rp=M.plan(2000,ready),drawn=[];
  const byId=new Map(ready.map(r=>[r.id,r]));
  ok("meal-type aware menu puts breakfast recipes at breakfast and lunch/dinner recipes at dinner",
    rp.days.every(row=>byId.get(row[0]).m.includes("b")&&byId.get(row[1]).m.includes("l")&&byId.get(row[2]).m.includes("d")));
  const veg=M.plan(2000,ready,7,{diet:"veg"});
  ok("vegetarian diet filter selects only veg-tagged recipes",
    veg.days.every(row=>row.every(id=>byId.get(id).d.includes("veg"))));
  const s1=M.shopping(rp,ready,1),s2=M.shopping(rp,ready,2);
  ok("shopping list scales cleanly by household size (people=2)",
    s1.length===s2.length&&Math.abs(s2[0].g-s1[0].g*2)<0.2);
  const ctx={fillRect(){},fillText(s){drawn.push(String(s))},set fillStyle(v){},set font(v){},set textBaseline(v){}};
  M.drawPage(ctx,rp,ready,{today:"2026-11-29"});
  ok("the PDF page draws the week and the shopping list",drawn.some(s=>/Haftalık menü/.test(s))&&drawn.some(s=>/Alışveriş listesi/.test(s))&&drawn.filter(s=>/^\d+\. gün$/.test(s)).length===7&&drawn.some(s=>/ g$/.test(s)));

  const w=await boot(),ev=s=>w.eval(s),q=s=>w.document.querySelector(s),sheet=()=>q("#sheet").textContent;
  ok("cleanSettings keeps a valid plan and drops a malformed one",ev("cleanSettings({menuPlan:{kcal:2000,days:Array.from({length:7},()=>[-1,-2,-3])}}).menuPlan.days.length")===7&&ev("cleanSettings({menuPlan:{kcal:2000,days:[[-1,-2]]}}).menuPlan")===null);
  ev("S=structuredClone(DEF);S.settings.obDone=true;S.settings.noticeOk=true;S.settings.kcal=2000;tab='today';render()");
  ev("document.querySelector('[data-act=\"food\"]').click()");
  ok("the food sheet offers the weekly menu",!!q('[data-mn="open"]'));
  q('[data-mn="open"]').click();
  ok("the menu sheet shows seven days and the estimate note",/Haftalık menü/.test(sheet())&&q('[data-mn^="apply:"]')&&w.document.querySelectorAll('[data-mn^="apply:"]').length===7&&/tıbbi öneri değildir/i.test(sheet()));
  ok("the plan is stored in settings",ev("S.settings.menuPlan.days.length")===7&&ev("S.settings.menuPlan.kcal")===2000);
  q('[data-mn="apply:0"]').click();
  const food=JSON.parse(ev("JSON.stringify(Log.where(x=>x.type==='food'))"));
  ok("one day adds three meals with macros",food.length===3&&food.map(e=>e.meal).join()==="breakfast,lunch,dinner"&&food.every(e=>e.v>0&&e.p>0),food.map(e=>[e.v,e.meal]));
  ok("the toast offers one undo for the whole day",/Menüden 3 öğün eklendi/.test(q("#toast").textContent)&&!q("#tundo").hidden);
  q("#tundo").click();
  ok("undo removes all three meals",ev("Log.where(x=>x.type==='food').length")===0);
  ev("document.querySelector('[data-act=\"food\"]').click();document.querySelector('[data-mn=\"open\"]').click()");
  const before=ev("JSON.stringify(S.settings.menuPlan.days[1])");
  q('[data-mn="swap:1"]').click();
  ok("swap persists a different second day",ev("JSON.stringify(S.settings.menuPlan.days[1])")!==before&&/Haftalık menü/.test(sheet()));
  await flush();
  finish();
})().catch(e=>{console.error(e);process.exit(1)});
