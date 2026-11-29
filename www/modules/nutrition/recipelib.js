"use strict";
/* Ready Turkish recipes: raw ingredient grams from the local food list, calculated by the same recipe engine as user recipes. Estimates, not measured dishes. */
const READY=[
  {id:-1,n:"Mercimek çorbası",s:4,items:[["Kırmızı mercimek (çiğ)",200],["Soğan",100],["Havuç",80],["Domates",100],["Zeytinyağı",20]]},
  {id:-2,n:"Bulgur pilavı",s:4,items:[["Bulgur (çiğ)",200],["Domates",120],["Soğan",80],["Zeytinyağı",20]]},
  {id:-3,n:"Pirinç pilavı",s:4,items:[["Pirinç (çiğ)",200],["Tereyağı",15],["Soğan",50]]},
  {id:-4,n:"Domatesli makarna",s:2,items:[["Makarna (çiğ)",200],["Domates",150],["Zeytinyağı",15]]},
  {id:-5,n:"Nohut yemeği",s:4,items:[["Nohut (haşlanmış)",400],["Soğan",100],["Havuç",80],["Zeytinyağı",20]]},
  {id:-6,n:"Kuru fasulye",s:4,items:[["Kuru fasulye (çiğ)",200],["Soğan",100],["Domates",100],["Zeytinyağı",20]]},
  {id:-7,n:"Menemen",s:2,items:[["Haşlanmış yumurta",200],["Domates",200],["Soğan",80],["Zeytinyağı",15]]},
  {id:-8,n:"Yoğurtlu salatalık",s:2,items:[["Yoğurt (tam yağlı)",300],["Salatalık",200],["Maydanoz",10]]},
  {id:-9,n:"Tavuk salatası",s:2,items:[["Izgara tavuk göğsü",250],["Yoğurt (yarım yağlı)",150],["Salatalık",100],["Limon suyu",20]]},
  {id:-10,n:"Kıymalı bulgur",s:4,items:[["Dana kıyma (çiğ)",200],["Bulgur (çiğ)",180],["Soğan",100],["Domates",120],["Zeytinyağı",15]]},
  {id:-11,n:"Yulaflı kahvaltı",s:1,items:[["Yulaf ezmesi (kuru)",40],["Süt (tam yağlı)",200],["Bal",20]]},
  {id:-12,n:"Peynirli kahvaltı",s:1,items:[["Haşlanmış yumurta",100],["Beyaz peynir",40],["Zeytin",20],["Tam buğday ekmeği",60]]}
];
/* Ingredient missing from the local list: skip that recipe rather than invent a value. */
function readyRecipes(foods=FOODS){
  const byName=new Map(foods.map(f=>[f.n,f]));
  const out=[];
  for(const t of READY){
    const items=t.items.map(([n,g])=>{const f=byName.get(n);return f?LogLib.recipeItem({...f,g}):null});
    if(items.length!==t.items.length||items.some(x=>!x))continue;
    out.push({id:t.id,n:t.n,s:t.s,items,ready:true});
  }
  return out;
}
const readyFoods=()=>readyRecipes().map(r=>LogLib.recipeFood(r));
if(typeof module!=="undefined")module.exports={READY,readyRecipes,readyFoods};
