/* Ready recipe library: local ingredients only, computed by the real recipe engine, with honest estimate labels. */
const {ok,finish}=require("./ok");
global.FOODS=require("../www/modules/nutrition/foods.js").FOODS;
global.LogLib=require("../www/modules/log/loglib.js");
const R=require("../www/modules/nutrition/recipelib.js");
(async()=>{
  ok("the library is curated and has unique negative ids",R.READY.length===12&&new Set(R.READY.map(r=>r.id)).size===12&&R.READY.every(r=>r.id<0&&r.s>=1&&r.s<=8));
  const list=R.readyRecipes();
  ok("every ingredient resolves in the local food list",list.length===12&&list.every(r=>r.items.length>=3&&r.items.every(i=>i.n&&i.g>0&&i.k>=0)));
  ok("recipe names are unique and Turkish",new Set(list.map(r=>r.n)).size===12&&/Mercimek çorbası/.test(list.map(r=>r.n).join(",")));
  const bad=[];
  for(const r of list){
    const f=R.readyFoods().find(x=>x.n===r.n),c=LogLib.recipeCalc(r),per=c.tot.k/r.s;
    if(!(per>=80&&per<=900))bad.push([r.n,per]);
    if(!(f.k>0&&f.u[0][1]>0)||!/tahmindir/.test(f.hint))bad.push([r.n,f.k]);
    if(LogLib.cleanRecipes([r]).length!==1)bad.push([r.n,"clean"]);
  }
  ok("each recipe yields a sane estimated portion and survives cleaning",!bad.length,bad);
  ok("a ready recipe never enters the user's own recipes",list.every(r=>r.ready===true)&&R.readyRecipes(global.FOODS.slice(0,2)).length===0);

  const {boot}=require("./html");
  const w=await boot(),ev=s=>w.eval(s),q=s=>w.document.querySelector(s);
  ev("S=structuredClone(DEF);S.settings.obDone=true;S.settings.noticeOk=true;tab='today';render()");
  ev("document.querySelector('[data-act=\"food\"]').click()");
  ok("the food sheet offers ready recipes before the user's own",/Hazır tarifler/.test(q("#sheet").textContent)&&!!q('[data-rp="radd:-1"]'));
  q('[data-rp="radd:-1"]').click();
  ok("choosing one opens the portion sheet with computed values and an estimate note",/Mercimek çorbası/.test(q("#sheet h3").textContent)&&!!q('[data-go="nutrition"]')&&/tahmindir/.test(q("#sheet").textContent));
  const kcal=+q("#fprev .nkc b").textContent.replace(".","");
  q('[data-go="nutrition"]').click();
  const e=JSON.parse(ev("JSON.stringify(Log.where(x=>x.type==='food'))"));
  ok("one portion is recorded with macros",e.length===1&&e[0].v===kcal&&e[0].p>0&&/Mercimek çorbası/.test(e[0].text),e);
  finish();
})().catch(e=>{console.error(e);process.exit(1)});
