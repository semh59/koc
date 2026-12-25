"use strict";
/* Weekly menu sheet: 7 days of three local recipes, built from the calorie target and stored in settings. */
let shopItems=[],shopPeople=1;
const shopText=()=>{const done=new Set(S.settings.shopChecked||[]);return T("NeoWell haftalık alışveriş listesi")+"\n"+shopItems.map(x=>`${done.has(LogLib.key(x.n)||x.n)?"✓ ":""}${x.n}: ${fmt(x.g,1)} g`).join("\n")};
const menuRecipes=()=>[
  ...readyRecipes().map(r=>{const f=LogLib.recipeFood(r);return {id:r.id,n:r.n,k:Math.round(f.k*f.u[0][1]/100),s:r.s,items:r.items,m:r.m,d:r.d,food:f}}),
  ...Nutrition.recipes().map(r=>{const f=LogLib.recipeFood(r);return {id:r.id,n:r.n,k:Math.round(f.k*f.u[0][1]/100),s:r.s,items:r.items,food:f}})
];
function menuPlan(diet){
  const kcal=S.settings.kcal;
  if(!(kcal>=800&&kcal<=8000))return toast(T("Önce Ayarlar'dan kalori hedefini hesapla"));
  const d=typeof diet==="string"?diet:(S.settings.menuPlan&&S.settings.menuPlan.diet)||"";
  const p=MenuLib.plan(kcal,menuRecipes(),7,{diet:d});
  if(!p)return toast(T("Menü için yeterli tarif yok"));
  S.settings.menuPlan=p;save();sheetMenu();
}
function sheetMenu(){
  const p=S.settings.menuPlan;if(!p)return;
  const rs=menuRecipes(),hide=!!S.settings.hideNums,curDiet=p.diet||"";
  const diets=[["",T("Tümü")],["veg",T("Vejetaryen")],["vegan",T("Vegan")],["hp",T("Yüksek protein")]];
  const dietChips=`<div class="chips mb-2">${diets.map(([k,l])=>`<button class="chip" data-mn="diet:${k}" aria-pressed="${curDiet===k}">${l}</button>`).join("")}</div>`;
  const rows=p.days.map((r,i)=>{
    const names=r.map((id,m)=>{const nm=esc(MenuLib.nameOf(id,rs)),sc=MenuLib.scaleOf(p,rs,i,m);return sc===1?nm:`${nm} (${fmt(sc,sc%1?1:0)}×)`});
    const kc=MenuLib.dayKcal(p,rs,i);
    return `<div class="prow"><span class="grow"><b>${i===0?T("Bugün"):i===1?T("Yarın"):T`${i+1}. gün`}</b><span class="mut sm">${names.join(" · ")}${hide?"":` · ~${kc} kcal`}</span></span><button class="chip" data-mn="apply:${i}">${T("Ekle")}</button><button class="del" data-mn="swap:${i}" aria-label="${T`${i+1}. günü değiştir`}">↻</button></div>`;
  }).join("");
  const target=hide?T("gizli"):T`~${Math.round(p.kcal)} kcal/gün`;
  openSheet(`<h3>${T("Haftalık menü")}</h3><p class="flush hint">${T`Hedefin ${target}. Tarifler yerel besin değerlerinden hesaplanır; porsiyon ve pişirme farkı gerçek değeri değiştirir. Tıbbi öneri değildir.`}</p>
  ${dietChips}<div class="plist">${rows}</div><div class="two"><button class="btn ghost" data-mn="shop">${T("Alışveriş listesi")}</button><button class="btn ghost" data-mn="pdf">${T("PDF")}</button><button class="btn ghost" data-mn="new">${T("Yeniden oluştur")}</button><button class="btn ghost" data-mn="close">${T("Kapat")}</button></div>`);
}
function sheetShopping(state){
  const items=MenuLib.shopping(state,[...readyRecipes(),...Nutrition.recipes()],shopPeople);
  if(!items||!items.length)return toast(T("Liste için menüde tarif yok"));
  shopItems=items;
  const done=new Set(S.settings.shopChecked||[]);
  const pplChips=`<div class="chips mb-2">${[1,2,3,4,5,6].map(n=>`<button class="chip" data-mn="ppl:${n}" aria-pressed="${shopPeople===n}">${T`${n} kişi`}</button>`).join("")}</div>`;
  const groups=MenuLib.groupShopping(items).map(([cat,list])=>`<div class="lbl">${esc(T(cat))}</div>${list.map(x=>{
    const i=items.indexOf(x),k=LogLib.key(x.n)||x.n;
    return `<label class="chkrow"><span class="nm">${esc(x.n)}<small class="num">${fmt(x.g,1)} g</small></span><span class="sw"><input type="checkbox" data-sh="${i}"${done.has(k)?" checked":""}><span></span></span></label>`;
  }).join("")}`).join("");
  openSheet(`<h3>${T("Alışveriş listesi")}</h3><p class="flush hint">${T("7 günlük menüdeki ham malzemelerin porsiyon başı toplamı. Pişmiş ağırlık değildir; marka ve tarife göre değişir. İşaretler telefonda saklanır.")}</p>
  ${pplChips}${groups}<button class="lnk" data-mn="clearshop">${T("İşaretleri temizle")}</button><div class="two"><button class="btn" data-mn="copyshop">${T("Kopyala")}</button><button class="btn ghost" data-mn="share">${T("Paylaş")}</button></div>`);
}
document.addEventListener("change",ev=>{
  const el=ev.target.closest?.("[data-sh]");if(!el)return;
  const item=shopItems[+el.dataset.sh];if(!item)return;
  const k=LogLib.key(item.n)||item.n,set=new Set(S.settings.shopChecked||[]);
  if(el.checked)set.add(k);else set.delete(k);
  S.settings.shopChecked=[...set].slice(0,200);save();
});
document.addEventListener("click",async ev=>{
  const el=ev.target.closest("[data-mn]");if(!el)return;
  const [a,p]=el.dataset.mn.split(":"),state=S.settings.menuPlan;
  if(a==="open")return state?sheetMenu():menuPlan();
  if(a==="new")return menuPlan();
  if(a==="diet")return menuPlan(p||"");
  if(a==="ppl"&&state){shopPeople=Math.max(1,Math.min(6,+p||1));return sheetShopping(state)}
  if(a==="close")return closeSheet();
  if(a==="pdf"&&state){
    let pdf;
    try{pdf=canvasPdf(1,ctx=>MenuLib.drawPage(ctx,state,menuRecipes(),{today:dayKey(),people:shopPeople,hideNums:!!S.settings.hideNums}))}
    catch(e){return toast(T("PDF hazırlanamadı"))}
    return void sharePdf(pdf,`neowell-menu-${dayKey()}.pdf`,T("Haftalık menü"));
  }
  if(a==="shop"&&state)return sheetShopping(state);
  if(a==="clearshop"){
    S.settings.shopChecked=[];save();
    return state?sheetShopping(state):closeSheet();
  }
  if(a==="copyshop"){
    const txt=shopText();
    try{await navigator.clipboard.writeText(txt);toast(T("Alışveriş listesi panoya kopyalandı"))}
    catch(e){toast(T("Pano açılamadı; listeyi paylaşarak kaydet"))}
    return;
  }
  if(a==="share")return void shareFile("neowell-alisveris.txt",T("Haftalık alışveriş listesi"),"text/plain",shopText(),true);
  if(a==="apply"&&state){
    const rs=menuRecipes(),di=+p,items=state.days[di].map((id,i)=>{
      const r=rs.find(x=>x.id===id),f=r&&r.food;if(!f)return null;
      const sc=MenuLib.scaleOf(state,rs,di,i),porLbl=sc===1?T("1 porsiyon"):`${fmt(sc,sc%1?1:0)} ${T("porsiyon")}`;
      const o={v:Math.round(f.k*f.u[0][1]/100*sc),text:`${f.n}, ${porLbl}`,meal:["breakfast","lunch","dinner"][i],time:["08:00","13:00","19:00"][i]};
      for(const k of NUTR)if(f[k]!=null)o[k]=Math.round(f[k]*f.u[0][1]/100*sc*10)/10;
      return o;
    }).filter(Boolean);
    if(!items.length)return toast(T("Menüdeki tarif bulunamadı"));
    return addFoods(items,fday(),T("Menüden 3 öğün eklendi"));
  }
  if(a==="swap"&&state){
    const next=MenuLib.swap(state,menuRecipes(),+p);
    if(!next)return toast(T("Bu gün için başka tarif yok"));
    S.settings.menuPlan=next;save();sheetMenu();
  }
});
