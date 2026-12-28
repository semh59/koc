"use strict";
/* My recipes: ingredients are entered in grams; a recipe lives in S.recipes and enters the food search as a single food (allFoods). */
const {RECIPES_MAX,RECIPE_ITEMS_MAX}=LogLib;
let recipeDraft=null,recipeHits=[]; // recipe being edited; ingredient search results
const rpFmt=x=>fmt(x,x<10?1:0);
const rpHide=()=>typeof S!=="undefined"&&S.settings&&!!S.settings.hideNums;
const newRecipeId=()=>Math.max(0,...S.recipes.map(x=>x.id))+1;
function recipeListHtml(){
  const hide=rpHide();
  const ready=readyRecipes().map(r=>{const f=LogLib.recipeFood(r);return `<div class="prow"><button class="grow pbtn" data-rp="radd:${r.id}"><span class="grow"><b>${esc(r.n)}</b><span class="mut sm">${hide?T("Hazır tarif"):T`Hazır tarif · 1 porsiyon: ${Math.round(f.k*f.u[0][1]/100)} kcal`}</span></span><span class="plus">›</span></button><button class="plus" data-rp="rcopy:${r.id}" aria-label="${T`${esc(r.n)} tarifini kopyala ve düzenle`}">${Icons.svg("note")}</button></div>`}).join("");
  const mine=S.recipes.length?`<div class="lbl">${T("Tariflerim")}</div>${S.recipes.map(r=>{const f=LogLib.recipeFood(r);return `<div class="prow"><button class="grow pbtn" data-rp="add:${r.id}"><span class="grow"><b>${esc(r.n)}</b><span class="mut sm">${hide?T`${r.s} porsiyon`:T`1 porsiyon: ${Math.round(f.k*f.u[0][1]/100)} kcal`}</span></span></button><button class="plus" data-rp="edit:${r.id}" aria-label="${T`${esc(r.n)} tarifini düzenle`}">${Icons.svg("note")}</button></div>`}).join("")}`:"";
  return `<button class="lnk" data-mn="open">${T("Haftalık menü oluştur")}</button>${ready?`<div class="lbl">${T("Hazır tarifler")}</div>${ready}`:""}${mine}`;
}
function rpRows(){
  const hide=rpHide();
  return recipeDraft.items.map((it,i)=>{
    const amt=it.portion?T("1 porsiyon"):"100 g",unit=it.portion?T("porsiyon"):"g",aria=it.portion?T`${esc(it.n)} porsiyon`:T`${esc(it.n)} gram`;
    return `<div class="prow"><span class="grow"><b>${esc(it.n)}</b><span class="mut sm">${hide?esc(amt):T`${amt}: ${Math.round(it.k)} kcal`}</span></span><input class="in num rgin" data-rg="${i}" inputmode="decimal" aria-label="${aria}" value="${it.portion?(it.g?it.g/100:""):it.g||""}"><span class="mut">${unit}</span><button class="del" data-rp="rm:${i}" aria-label="${T`${esc(it.n)} malzemesini çıkar`}">✕</button></div>`;
  }).join("")||`<p class="mut sm">${T("Malzemeleri aşağıdan arayıp ekle.")}</p>`;
}
const rpCap=s=>s.charAt(0).toUpperCase()+s.slice(1),rpLbl=m=>rpCap(m==="k"?T("Kalori"):T(NLBL[m]));
function rpNote(c,cw){
  const base=cw?T("Pişmiş ağırlığa göre hesaplandı; tahmindir."):T("Çiğ ağırlıklarla hesaplandı, pişince değişir; tahmindir.");
  return base+c.part.map(([m,h])=>" "+T`${rpLbl(m)}: ${h}/${c.n} malzemede veri var, toplam yazılmadı.`).join("");
}
function rpSum(){
  const ok=recipeDraft.items.filter(i=>i.g>0),c=LogLib.recipeCalc({items:ok}),s=Math.round(num($("#rs").value))||1;
  const cwv=num($("#rcw")?.value,true),useCw=cwv>=0.2*c.g&&cwv<=5*c.g&&!recipeDraft.items.some(i=>i.portion)?cwv:0,gShown=useCw||c.g;
  const total=[`${Math.round(c.tot.k)} kcal`,...NUTR.map(m=>c.tot[m]!=null&&`${T(NLBL[m])} ${rpFmt(c.tot[m])} ${NUNIT(m)}`)].filter(Boolean).join(" · ");
  const per={k:c.tot.k/s};for(const m of NUTR)per[m]=c.tot[m]==null?null:c.tot[m]/s;
  const ap=recipeDraft.items.some(i=>i.portion),perLbl=ap?T`Porsiyon başı (${s} porsiyon)`:T`Porsiyon başı (${s} porsiyon, ${Math.round(gShown/s)} g)`,allLbl=ap?T("Tarifin tamamı"):T`Tarifin tamamı (${Math.round(gShown)} g${useCw?", pişmiş":""})`;
  $("#rsum").innerHTML=ok.length?(rpHide()?`<div class="lbl">${perLbl}</div><p class="m0 hint">${T("Sayılar gizli")}</p>`:`<div class="lbl">${perLbl}</div>${nutrBlock(per)}<div class="mt-2 lbl">${allLbl}</div><p class="m0 sm num">${total}</p>`):`<p class="m0 hint">${T("Malzeme ve gram girince değerler burada görünür.")}</p>`;
  $("#rnote").textContent=ok.length?rpNote(c,useCw):T("Çiğ ağırlıklarla hesaplanır, pişince değişir; tahmindir.");
}
function rpRead(){if(!recipeDraft)return;recipeDraft.n=$("#rn").value;recipeDraft.s=$("#rs").value;const w=$("#rcw");if(w)recipeDraft.cw=w.value}
function sheetRecipe(r){
  recipeDraft=r?{id:r.id,n:r.n,s:r.s,cw:r.cw||"",items:r.items.map(i=>({...i}))}:{id:null,n:"",s:4,cw:"",items:[]};recipeHits=[];
  openSheet(`<h3>${r?T("Tarifi düzenle"):T("Tarif oluştur")}</h3>
  <label class="lbl" for="rn">${T("Tarif adı")}</label><input class="in" id="rn" maxlength="60" autocomplete="off" value="${esc(recipeDraft.n)}" placeholder="${T("Örneğin")} mercimek köftesi">
  <label class="lbl" for="rs">${T("Kaç porsiyon çıkar")}</label><input class="in num" id="rs" inputmode="numeric" autocomplete="off" value="${recipeDraft.s}">
  <label class="lbl" for="rcw">${T("Pişmiş yemeğin ağırlığı (g), tarttıysan")}</label><input class="in num" id="rcw" inputmode="decimal" autocomplete="off" value="${recipeDraft.cw||""}" aria-describedby="rcwh"><p class="hint" id="rcwh">${T("Boş bırakırsan çiğ ağırlıklar kullanılır. Boş tencere hariç, yalnız yemeği tart.")}</p>
  <div class="lbl">${T("Malzemeler (gram)")}</div><div id="rrows">${rpRows()}</div>
  <label class="lbl" for="rq">${T("Malzeme ekle")}</label><input class="in" id="rq" type="search" enterkeyhint="search" aria-label="${T("Malzeme ara")}" placeholder="${T("Un, yumurta, süt…")}" autocomplete="off"><div id="rlist" class="plist"></div>
  <details class="acc"><summary>${T("Metinden ekle")}</summary><label class="lbl" for="rpt">${T("Malzeme listesini yapıştır, her satıra bir malzeme")}</label><textarea class="in" id="rpt" rows="5" autocomplete="off" placeholder="${T("2 su bardağı mercimek")}&#10;${T("200 g soğan")}&#10;${T("1 yemek kaşığı zeytinyağı")}"></textarea><button class="btn ghost" data-rp="paste">${T("Malzemeleri bul")}</button><p class="mut sm" id="rimp" aria-live="polite"></p></details>
  <div class="my-2" id="rsum" aria-live="polite"></div><div class="mb-2 mut sm" id="rnote"></div>
  <div class="ferr" id="rerr" role="alert"></div><button class="btn" data-rp="save">${T("Kaydet")}</button>${r?`<div class="two"><button class="btn ghost" data-rp="dup">${T("Çoğalt")}</button><button class="btn danger" data-rp="del">${T("Sil")}</button></div>`:""}`);
  rpSum();
}
/* Pasted ingredient lines go through the quick-entry parser; found foods become rows in grams, the rest is listed for the user to add by search. */
function rpPaste(){
  rpRead();
  const list=allFoods(),rows=QuickLib.parse($("#rpt").value,list),miss=[],guess=[];let n=0;
  for(const r of rows){
    if(r.miss){miss.push(r.text);continue}
    if(recipeDraft.items.length>=RECIPE_ITEMS_MAX){miss.push(r.text);continue}
    const f=list[r.f],g=f.portion?100*(r.grams!=null?1:r.q):Math.min(5000,Math.round(QuickLib.calc(f,r,[]).g)),it=LogLib.recipeItem({...f,g});
    if(!it){miss.push(r.text);continue}
    recipeDraft.items.push(it);n++;
    if(r.flag)guess.push(r.text);
  }
  $("#rrows").innerHTML=rpRows();rpSum();
  if(n)$("#rpt").value="";
  $("#rimp").textContent=!rows.length?T("Önce malzemeleri yaz."):`${T`${n} malzeme eklendi.`}${guess.length?" "+T`Ölçüsü tutmayan satırlarda ilk porsiyonu aldım, gramı kontrol et: ${guess.join("; ")}.`:""}${miss.length?" "+T`Bulunamayan, yukarıdan arayıp ekle: ${miss.join("; ")}.`:""}`;
}
function rpSave(){
  rpRead();
  const err=m=>ferr("rerr",m),n=recipeDraft.n.trim(),s=num(recipeDraft.s,true);
  if(!n)return err(T("Tarife bir ad yaz"));
  if(!recipeDraft.items.length)return err(T("En az bir malzeme ekle"));
  if(!recipeDraft.items.every(i=>i.g>=0.05&&i.g<=5000))return err(T("Her malzemenin gramı 0,1 ile 5000 arasında olmalı"));
  if(!(s>=1&&s<=50))return err(T("Porsiyon sayısı 1 ile 50 arasında olmalı"));
  if(S.recipes.some(x=>x.id!==recipeDraft.id&&LogLib.key(x.n)===LogLib.key(n)))return err(T("Bu adda bir tarifin var"));
  if(recipeDraft.id==null&&S.recipes.length>=RECIPES_MAX)return err(T`En fazla ${RECIPES_MAX} tarif olur`);
  const cwIn=String(recipeDraft.cw??"").trim(),cw=cwIn===""?null:num(cwIn,true),raw=recipeDraft.items.reduce((t,i)=>t+i.g,0);
  if(cw!=null&&recipeDraft.items.some(i=>i.portion))return err(T("Porsiyonla eklenen malzemede pişmiş ağırlık kullanılamaz; kutuyu boş bırak"));
  if(cw!=null&&!(cw>=0.2*raw&&cw<=5*raw&&cw<=50000))return err(T`Pişmiş ağırlık çiğ toplamın (${Math.round(raw)} g) 0,2 ile 5 katı arasında olmalı`);
  const id=recipeDraft.id??newRecipeId(),r=LogLib.cleanRecipes([{id,n,s,cw,items:recipeDraft.items}])[0];
  S.recipes=recipeDraft.id==null?[...S.recipes,r]:S.recipes.map(x=>x.id===id?r:x);
  save();closeSheet();render();toast(T`"${r.n}" tarifi kaydedildi`);
}
document.addEventListener("click",ev=>{
  const el=ev.target.closest("[data-rp]");if(!el)return;
  const [a,p]=el.dataset.rp.split(":"),r=S.recipes.find(x=>x.id===+p);
  if(a==="new")sheetRecipe();
  else if(a==="radd"){const x=readyRecipes().find(v=>v.id===+p);if(x)sheetPortion(0,LogLib.recipeFood(x))}
  else if(a==="rcopy"){const x=readyRecipes().find(v=>v.id===+p);if(x)sheetRecipe({id:null,n:x.n+" (kopya)",s:x.s,cw:"",items:x.items.map(i=>({...i}))})}
  else if(a==="edit"&&r)sheetRecipe(r);
  else if(a==="add"&&r)sheetPortion(0,LogLib.recipeFood(r));
  else if(a==="save")rpSave();
  else if(a==="paste")rpPaste();
  else if(a==="rm"){rpRead();recipeDraft.items.splice(+p,1);$("#rrows").innerHTML=rpRows();rpSum()}
  else if(a==="pick"){
    const f=recipeHits[+p];rpRead();if(!f)return;
    if(recipeDraft.items.length>=RECIPE_ITEMS_MAX)return ferr("rerr",T`Bir tarifte en fazla ${RECIPE_ITEMS_MAX} malzeme olur`);
    const it=LogLib.recipeItem({...f,g:f.portion?100:Math.min(5000,Math.round(f.u[0][1]))});
    if(it){recipeDraft.items.push(it);$("#rrows").innerHTML=rpRows();$("#rq").value="";$("#rlist").innerHTML="";rpSum()}
  }else if(a==="dup"&&recipeDraft.id!=null){
    rpRead();
    if(S.recipes.length>=RECIPES_MAX)return ferr("rerr",T`En fazla ${RECIPES_MAX} tarif olur`);
    const base=recipeDraft.n.trim().slice(0,52);let n=`${base} (kopya)`,i=2;
    while(S.recipes.some(x=>LogLib.key(x.n)===LogLib.key(n)))n=`${base} (kopya ${i++})`;
    const c=LogLib.cleanRecipes([{id:newRecipeId(),n,s:num(recipeDraft.s,true),items:recipeDraft.items}])[0];
    if(!c)return ferr("rerr",T("Önce malzemelerin gramını düzelt"));
    S.recipes.push(c);save();render();sheetRecipe(c);toast(T("Tarif çoğaltıldı"));
  }else if(a==="del"&&recipeDraft.id!=null){
    const id=recipeDraft.id;confirmSheet({title:T("Tarif silinsin mi?"),body:T("Tarif silinsin mi? Günlükteki kayıtların değişmez."),ok:"Sil",danger:true}).then(ok=>{if(ok){S.recipes=S.recipes.filter(x=>x.id!==id);save();closeSheet();render();toast(T("Tarif silindi"))}});
  }
});
document.addEventListener("input",ev=>{
  const t=ev.target;
  if(t.id==="rq"){
    const q=t.value.trim(),all=allFoods();recipeHits=q?foodSearch(q,6,all).map(i=>all[i]):[];
    $("#rlist").innerHTML=recipeHits.map((f,i)=>`<button class="prow" data-rp="pick:${i}"><span class="grow"><b>${esc(f.n)}</b>${rpHide()?"":`<span class="mut sm">${T`100 g: ${Math.round(f.k)} kcal`}</span>`}</span><span class="aic" aria-hidden="true">${Icons.svg("plus")}</span></button>`).join("");
  }else if(t.dataset.rg!==undefined&&recipeDraft){const v=num(t.value),it=recipeDraft.items[+t.dataset.rg];it.g=v>0?Math.round(v*(it.portion?100:1)*10)/10:0;rpSum()}
  else if((t.id==="rs"||t.id==="rcw")&&recipeDraft)rpSum();
});
