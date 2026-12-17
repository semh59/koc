/* Shopping list from the weekly menu's raw ingredient grams, merged and shareable. */
const {ok,finish}=require("./ok");
global.FOODS=require("../www/modules/nutrition/foods.js").FOODS;
global.LogLib=require("../www/modules/log/loglib.js");
const M=require("../www/modules/nutrition/menulib.js");
const R=require("../www/modules/nutrition/recipelib.js");
const recipes=[{id:-1,n:"A",s:2,items:[{n:"Soğan",g:200},{n:"Domates",g:100}]},{id:-2,n:"B",s:4,items:[{n:"Soğan",g:400},{n:"Zeytinyağı",g:20}]}];
const state={kcal:2000,days:Array.from({length:7},()=>[-1,-2,-1])};
(async()=>{
  const list=M.shopping(state,recipes);
  const get=n=>list.find(x=>x.n===n)?.g;
  ok("per-portion grams are summed across all seven days",get("Soğan")===2100&&get("Domates")===700&&get("Zeytinyağı")===35,list);
  ok("the list is sorted by amount and has no duplicate ingredient",list.length===3&&list[0].n==="Soğan"&&new Set(list.map(x=>x.n)).size===3);
  ok("missing plans or unknown recipes give no list",M.shopping(null,recipes)===null&&M.shopping({days:[[99,99,99]]},[]).length===0);
  const ready=R.readyRecipes(),plan=M.plan(2000,ready.map(r=>({id:r.id,n:r.n,m:r.m,d:r.d,k:Math.round(global.LogLib.recipeFood(r).k*global.LogLib.recipeFood(r).u[0][1]/100)})));
  const real=M.shopping(plan,ready);
  ok("a real ready-recipe menu yields a usable shopping list",real.length>=8&&real.every(x=>x.g>0&&/^[0-9.,]+ g$/.test(`${x.g} g`))&&real[0].g>=real[real.length-1].g,real.slice(0,3));

  const {boot}=require("./html");
  const w=await boot(),ev=s=>w.eval(s),q=s=>w.document.querySelector(s),sheet=()=>q("#sheet").textContent;
  Object.defineProperty(w.navigator,"clipboard",{value:{writeText:async()=>{w.__copied=true}},configurable:true});
  ev("S=structuredClone(DEF);S.settings.obDone=true;S.settings.noticeOk=true;S.settings.kcal=2000;tab='today';render()");
  ev("document.querySelector('[data-act=\"food\"]').click();document.querySelector('[data-mn=\"open\"]').click()");
  q('[data-mn="shop"]').click();
  ok("the shopping list opens from the menu",/Alışveriş listesi/.test(sheet())&&w.document.querySelectorAll("[data-sh]").length===real.length&&/ham malzemelerin/.test(sheet()));
  ok("each row shows grams and a checkbox",!!q("[data-sh]")&&/ g/.test(q(".chkrow").textContent));
  q('[data-mn="copyshop"]').click();
  await new Promise(r=>setImmediate(r));
  ok("copy puts the list on the clipboard",w.__copied===true&&/kopyalandı/.test(q("#toast").textContent),q("#toast").textContent);
  ok("ingredients are grouped into coarse local categories",M.category("Zeytinyağı")==="Yağ ve baharat"&&M.category("Yoğurt (tam yağlı)")==="Süt ve yumurta"&&M.category("Kırmızı mercimek (çiğ)")==="Bakliyat ve tahıl"&&M.category("Soğan")==="Sebze ve meyve"&&M.category("Bilinmeyen")==="Diğer");
  const groups=M.groupShopping(list);
  ok("grouping keeps every item and orders categories deterministically",groups.flatMap(g=>g[1]).length===3&&groups[0][0]==="Sebze ve meyve"&&groups[1][0]==="Yağ ve baharat");
  const box=q("[data-sh]");box.checked=true;box.dispatchEvent(new w.Event("change",{bubbles:true}));
  const key=ev(`LogLib.key(shopItems[${+box.dataset.sh}].n)`);
  ok("a checked item is persisted and survives a cleanSettings round trip",ev("S.settings.shopChecked.length")===1&&ev("S.settings.shopChecked[0]")===key&&ev(`cleanSettings({shopChecked:['${key}']}).shopChecked[0]`)===key,ev("JSON.stringify(S.settings.shopChecked)"));
  q('[data-mn="clearshop"]').click();
  ok("clearing removes marks from state and the reopened sheet",ev("S.settings.shopChecked.length")===0&&!q("[data-sh]").checked);
  finish();
})().catch(e=>{console.error(e);process.exit(1)});
