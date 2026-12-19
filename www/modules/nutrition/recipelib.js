"use strict";
/* Ready Turkish recipes: raw ingredient grams from the local food list, calculated by the same recipe engine as user recipes. Estimates, not measured dishes. */
const READY=[
  {id:-1,n:"Mercimek çorbası",s:4,m:["l","d"],d:["veg","vegan"],items:[["Kırmızı mercimek (çiğ)",200],["Soğan",100],["Havuç",80],["Domates",100],["Zeytinyağı",20]]},
  {id:-2,n:"Bulgur pilavı",s:4,m:["l","d"],d:["veg","vegan"],items:[["Bulgur (çiğ)",200],["Domates",120],["Soğan",80],["Zeytinyağı",20]]},
  {id:-3,n:"Pirinç pilavı",s:4,m:["l","d"],d:["veg"],items:[["Pirinç (çiğ)",200],["Tereyağı",15],["Soğan",50]]},
  {id:-4,n:"Domatesli makarna",s:2,m:["l","d"],d:["veg","vegan"],items:[["Makarna (çiğ)",200],["Domates",150],["Zeytinyağı",15]]},
  {id:-5,n:"Nohut yemeği",s:4,m:["l","d"],d:["veg","vegan"],items:[["Nohut (haşlanmış)",400],["Soğan",100],["Havuç",80],["Zeytinyağı",20]]},
  {id:-6,n:"Kuru fasulye",s:4,m:["l","d"],d:["veg","vegan"],items:[["Kuru fasulye (çiğ)",200],["Soğan",100],["Domates",100],["Zeytinyağı",20]]},
  {id:-7,n:"Menemen",s:2,m:["b"],d:["veg"],items:[["Yumurta (çiğ)",200],["Domates",200],["Soğan",80],["Zeytinyağı",15]]},
  {id:-8,n:"Yoğurtlu salatalık",s:2,m:["l","d"],d:["veg"],items:[["Yoğurt (tam yağlı)",300],["Salatalık",200],["Maydanoz",10]]},
  {id:-9,n:"Tavuk salatası",s:2,m:["l","d"],d:["hp"],items:[["Izgara tavuk göğsü",250],["Yoğurt (yarım yağlı)",150],["Salatalık",100],["Limon suyu",20]]},
  {id:-10,n:"Kıymalı bulgur",s:4,m:["l","d"],d:[],items:[["Dana kıyma (çiğ)",200],["Bulgur (çiğ)",180],["Soğan",100],["Domates",120],["Zeytinyağı",15]]},
  {id:-11,n:"Yulaflı kahvaltı",s:1,m:["b"],d:["veg"],items:[["Yulaf ezmesi (kuru)",40],["Süt (tam yağlı)",200],["Bal",20]]},
  {id:-12,n:"Peynirli kahvaltı",s:1,m:["b"],d:["veg","hp"],items:[["Haşlanmış yumurta",100],["Beyaz peynir",40],["Zeytin",20],["Tam buğday ekmeği",60]]},
  {id:-13,n:"Avokadolu yumurtalı tost",s:1,m:["b"],d:["veg","hp"],items:[["Tam buğday ekmeği",60],["Avokado",70],["Haşlanmış yumurta",100]]},
  {id:-14,n:"Tavuklu pirinç kasesi",s:1,m:["l","d"],d:["hp"],items:[["Izgara tavuk göğsü",150],["Beyaz pirinç (haşlanmış)",150],["Brokoli (çiğ)",100],["Zeytinyağı",5]]},
  {id:-15,n:"Somonlu kinoa kasesi",s:1,m:["l","d"],d:["hp"],items:[["Izgara somon",150],["Kinoa (haşlanmış)",150],["Ispanak (çiğ)",80],["Limon suyu",10]]},
  {id:-16,n:"Meyveli süzme yoğurt kasesi",s:1,m:["b"],d:["veg","hp"],items:[["Süzme yoğurt (az yağlı)",200],["Yaban mersini",60],["Yulaf ezmesi (kuru)",30],["Bal",10]]},
  {id:-17,n:"Ton balıklı salata",s:1,m:["l","d"],d:["hp"],items:[["Ton balığı (konserve, suda)",120],["Marul",100],["Salatalık",100],["Domates",100],["Zeytinyağı",10]]},
  {id:-18,n:"Fıstık ezmeli yulaf",s:1,m:["b"],d:["veg"],items:[["Yulaf ezmesi (kuru)",50],["Yarım yağlı süt",200],["Muz",100],["Fıstık ezmesi",15]]},
  {id:-19,n:"Tofu sebze kasesi",s:1,m:["l","d"],d:["veg","vegan","hp"],items:[["Tofu",150],["Esmer pirinç (haşlanmış)",150],["Brokoli (çiğ)",100],["Havuç",60],["Zeytinyağı",10]]},
  {id:-20,n:"Yüksek proteinli omlet",s:1,m:["b"],d:["veg","hp"],items:[["Yumurta (çiğ)",150],["Yumurta akı",60],["Ispanak (çiğ)",60],["Kaşar peyniri",25],["Zeytinyağı",5]]},
  {id:-21,n:"Badem sütlü meyveli yulaf",s:1,m:["b"],d:["veg","vegan"],items:[["Yulaf ezmesi (kuru)",60],["Badem sütü (şekersiz)",250],["Muz",100],["Chia tohumu",15]]},
  {id:-22,n:"Fıstık ezmeli muzlu tost",s:1,m:["b"],d:["veg","vegan"],items:[["Tam buğday ekmeği",70],["Fıstık ezmesi",25],["Muz",100]]},
  {id:-23,n:"Avokadolu humuslu tost",s:1,m:["b"],d:["veg","vegan","hp"],items:[["Tam buğday ekmeği",70],["Avokado",70],["Humus",60],["Domates",80]]}
];
/* Ingredient missing from the local list: skip that recipe rather than invent a value. */
function readyRecipes(foods=FOODS){
  const byName=new Map(foods.map(f=>[f.n,f]));
  const out=[];
  for(const t of READY){
    const items=t.items.map(([n,g])=>{const f=byName.get(n);return f?LogLib.recipeItem({...f,g}):null});
    if(items.length!==t.items.length||items.some(x=>!x))continue;
    out.push({id:t.id,n:t.n,s:t.s,items,ready:true,...(t.m?{m:t.m}:{}),...(t.d?{d:t.d}:{})});
  }
  return out;
}
const readyFoods=()=>readyRecipes().map(r=>LogLib.recipeFood(r));
if(typeof module!=="undefined")module.exports={READY,readyRecipes,readyFoods};
