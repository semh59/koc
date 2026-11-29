"use strict";
/* Weekly menu sheet: 7 days of three local recipes, built from the calorie target and stored in settings. */
let shopItems=[];
const shopText=()=>{const done=new Set(S.settings.shopChecked||[]);return "NeoWell haftalık alışveriş listesi\n"+shopItems.map(x=>`${done.has(LogLib.key(x.n)||x.n)?"✓ ":""}${x.n}: ${fmt(x.g,1)} g`).join("\n")};
const menuRecipes=()=>[
  ...readyRecipes().map(r=>{const f=LogLib.recipeFood(r);return {id:r.id,n:r.n,k:Math.round(f.k*f.u[0][1]/100),food:f}}),
  ...Nutrition.recipes().map(r=>{const f=LogLib.recipeFood(r);return {id:r.id,n:r.n,k:Math.round(f.k*f.u[0][1]/100),food:f}})
];
function menuPlan(){
  const kcal=S.settings.kcal;
  if(!(kcal>=800&&kcal<=8000))return toast("Önce Ayarlar'dan kalori hedefini hesapla");
  const p=MenuLib.plan(kcal,menuRecipes());
  if(!p)return toast("Menü için yeterli tarif yok");
  S.settings.menuPlan=p;save();sheetMenu();
}
function sheetMenu(){
  const p=S.settings.menuPlan;if(!p)return;
  const rs=menuRecipes(),hide=!!S.settings.hideNums;
  const rows=p.days.map((r,i)=>{
    const names=r.map(id=>MenuLib.nameOf(id,rs)),kc=r.reduce((s,id)=>s+(MenuLib.kcalOf(id,rs)||0),0);
    return `<div class="prow"><span class="grow"><b>${i===0?"Bugün":i===1?"Yarın":`${i+1}. gün`}</b><span class="mut sm">${names.map(esc).join(" · ")}${hide?"":` · ~${kc} kcal`}</span></span><button class="chip" data-mn="apply:${i}">Ekle</button><button class="del" data-mn="swap:${i}" aria-label="${i+1}. günü değiştir">↻</button></div>`;
  }).join("");
  openSheet(`<h3>Haftalık menü</h3><p class="flush hint">Hedefin ${hide?"gizli":`~${Math.round(p.kcal)} kcal/gün`}. Tarifler yerel besin değerlerinden hesaplanır; porsiyon ve pişirme farkı gerçek değeri değiştirir. Tıbbi öneri değildir.</p>
  <div class="plist">${rows}</div><div class="two"><button class="btn ghost" data-mn="shop">Alışveriş listesi</button><button class="btn ghost" data-mn="pdf">PDF</button><button class="btn ghost" data-mn="new">Yeniden oluştur</button><button class="btn ghost" data-mn="close">Kapat</button></div>`);
}
function sheetShopping(state){
  const items=MenuLib.shopping(state,[...readyRecipes(),...Nutrition.recipes()]);
  if(!items||!items.length)return toast("Liste için menüde tarif yok");
  shopItems=items;
  const done=new Set(S.settings.shopChecked||[]);
  const groups=MenuLib.groupShopping(items).map(([cat,list])=>`<div class="lbl">${esc(cat)}</div>${list.map(x=>{
    const i=items.indexOf(x),k=LogLib.key(x.n)||x.n;
    return `<label class="chkrow"><span class="nm">${esc(x.n)}<small class="num">${fmt(x.g,1)} g</small></span><span class="sw"><input type="checkbox" data-sh="${i}"${done.has(k)?" checked":""}><span></span></span></label>`;
  }).join("")}`).join("");
  openSheet(`<h3>Alışveriş listesi</h3><p class="flush hint">7 günlük menüdeki ham malzemelerin porsiyon başı toplamı. Pişmiş ağırlık değildir; marka ve tarife göre değişir. İşaretler telefonda saklanır.</p>
  ${groups}<button class="lnk" data-mn="clearshop">İşaretleri temizle</button><div class="two"><button class="btn" data-mn="copyshop">Kopyala</button><button class="btn ghost" data-mn="share">Paylaş</button></div>`);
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
  if(a==="close")return closeSheet();
  if(a==="pdf"&&state){
    let pdf;
    try{pdf=canvasPdf(1,ctx=>MenuLib.drawPage(ctx,state,[...readyRecipes(),...Nutrition.recipes()],{today:dayKey()}))}
    catch(e){return toast("PDF hazırlanamadı")}
    return void sharePdf(pdf,`neowell-menu-${dayKey()}.pdf`,"Haftalık menü");
  }
  if(a==="shop"&&state)return sheetShopping(state);
  if(a==="clearshop"){
    S.settings.shopChecked=[];save();
    return state?sheetShopping(state):closeSheet();
  }
  if(a==="copyshop"){
    const txt=shopText();
    try{await navigator.clipboard.writeText(txt);toast("Alışveriş listesi panoya kopyalandı")}
    catch(e){toast("Pano açılamadı; listeyi paylaşarak kaydet")}
    return;
  }
  if(a==="share")return void shareFile("neowell-alisveris.txt","Haftalık alışveriş listesi","text/plain",shopText(),true);
  if(a==="apply"&&state){
    const rs=menuRecipes(),items=state.days[+p].map((id,i)=>{
      const r=rs.find(x=>x.id===id),f=r&&r.food;if(!f)return null;
      const o={v:Math.round(f.k*f.u[0][1]/100),text:`${f.n}, 1 porsiyon`,meal:["breakfast","lunch","dinner"][i],time:["08:00","13:00","19:00"][i]};
      for(const k of NUTR)if(f[k]!=null)o[k]=Math.round(f[k]*f.u[0][1]/100*10)/10;
      return o;
    }).filter(Boolean);
    if(!items.length)return toast("Menüdeki tarif bulunamadı");
    return addFoods(items,fday(),"Menüden 3 öğün eklendi");
  }
  if(a==="swap"&&state){
    const next=MenuLib.swap(state,menuRecipes(),+p);
    if(!next)return toast("Bu gün için başka tarif yok");
    S.settings.menuPlan=next;save();sheetMenu();
  }
});
