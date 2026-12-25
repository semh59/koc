"use strict";
Data.privacy.push(["Tariflerim",()=>S.recipes.length,()=>{S.recipes=[]},12]);
Data.csv.push(["tarifler","Tarifler (malzemeler, 100 g başına değerler)",()=>["tarif","porsiyon_sayısı","malzeme","gram","kcal_100g","protein_100g","karbonhidrat_100g","yağ_100g","lif_100g","şeker_100g","sodyum_100g","pişmiş_gram"],({S})=>(S.recipes||[]).flatMap(r=>r.items.map(i=>[r.n,r.s,i.n,i.g,i.k,i.p,i.c,i.f,i.fb,i.sg,i.na,r.cw])),3]);
const Nutrition={
  my:()=>S.myFoods,fav:()=>S.favFoods,tpl:()=>S.mealTpl,recipes:()=>S.recipes,
  setFav:l=>{S.favFoods=l},setMy:l=>{S.myFoods=l},
  addTpl:t=>{S.mealTpl=LogLib.cleanTpl([...S.mealTpl,t])},
  removeTpl:id=>{S.mealTpl=S.mealTpl.filter(t=>t.id!==id)},
  /* My foods: an AI estimate, a scanned barcode or a saved meal enters the searchable list with its one-portion values. A food with the same barcode (or unbarcoded same name) is replaced; false when the list is full. */
  _lastIdx:-1,_lastSaved:null,
  putMy(f){
    /* Never overwrite a barcoded product with an unbarcoded label (or vice versa); a clashing name gets a numbered suffix. */
    const my=S.myFoods,i=my.findIndex(x=>f.b?x.b===f.b:(!x.b&&tr(x.n)===tr(f.n)));
    let saved=f;
    if(i<0&&my.some(x=>tr(x.n)===tr(f.n))){
      let n=f.n.slice(0,55)+" (2)",k=3;
      while(my.some(x=>tr(x.n)===tr(n)))n=`${f.n.slice(0,54)} (${k++})`;
      saved={...f,n};
    }
    if(i>=0)my[i]=saved;else if(my.length<MYFOODS_MAX)my.unshift(saved);else return false;
    Nutrition._lastIdx=i>=0?i:0;Nutrition._lastSaved=saved;
    return true;
  },
  addMy(n,kcal,p,b){
    const f={n:n.slice(0,60),k:Math.round(kcal),portion:true};if(p!=null&&p>=0)f.p=Math.round(p*10)/10;if(b)f.b=b;
    return Nutrition.putMy(f);
  },
  // Label fields for nutrition label OCR review
  LABEL_FIELDS:[["k","Kalori","kcal",900],["p","Protein","g",100],["c","Karbonhidrat","g",100],["f","Yağ","g",100],["fb","Lif","g",100],["sg","Şeker","g",100],["na","Sodyum","mg",40000]]
};
