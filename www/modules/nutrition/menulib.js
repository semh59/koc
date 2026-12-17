"use strict";
/* Weekly menu from local recipes: a deterministic, estimated split of the calorie target into three meals. No server, no medical claim. */
const MenuLib=(()=>{
  const SHARE=[0.25,0.35,0.40]; // breakfast, lunch, dinner
  const MEALS=["b","l","d"];
  const closest=(target,recipes)=>[...recipes].sort((a,b)=>Math.abs(a.k-target)-Math.abs(b.k-target)||a.id-b.id);
  const poolFor=(recipes,mealIdx,diet)=>{
    let list=diet?recipes.filter(r=>Array.isArray(r.d)&&r.d.includes(diet)):recipes;
    if(!list.length)list=recipes;
    const tag=MEALS[mealIdx],typed=list.filter(r=>Array.isArray(r.m)&&r.m.includes(tag));
    return typed.length?typed:list;
  };
  /* kcal: daily target; recipes: [{id,n,k,m?,d?}] with k = kcal per portion. Returns 7 days of three meal-appropriate recipe ids. */
  function plan(kcal,recipes,days=7,opts={}){
    if(!(Number.isFinite(kcal)&&kcal>=800&&kcal<=8000)||!Array.isArray(recipes)||!recipes.length||!(days>=1&&days<=14))return null;
    const diet=opts&&typeof opts.diet==="string"?opts.diet:"";
    const ranked=SHARE.map((s,m)=>closest(kcal*s,poolFor(recipes,m,diet)).slice(0,4));
    if(ranked.some(r=>!r.length))return null;
    const out=[];
    for(let d=0;d<days;d++){
      out.push(SHARE.map((_,m)=>ranked[m][(d+m)%ranked[m].length].id));
    }
    return {kcal:Math.round(kcal),days:out,...(diet?{diet}:{})};
  }
  /* Rotate one day to the next-best candidate for each meal; never repeats the same day twice in a row. */
  function swap(state,recipes,day,opts={}){
    if(!state||!Array.isArray(state.days)||!(day>=0&&day<state.days.length)||!Array.isArray(recipes)||!recipes.length)return null;
    const diet=(opts&&opts.diet)||state.diet||"";
    const ranked=SHARE.map((s,m)=>closest(state.kcal*s,poolFor(recipes,m,diet))),row=state.days[day],next=[];
    for(let m=0;m<3;m++){
      const i=ranked[m].findIndex(r=>r.id===row[m]);
      next.push(ranked[m][(i+1+ranked[m].length)%ranked[m].length].id);
    }
    if(next.every((id,i)=>id===row[i]))return null;
    return {...state,days:state.days.map((r,i)=>i===day?next:r)};
  }
  const kcalOf=(id,recipes)=>{const r=recipes.find(x=>x.id===id);return r?Math.round(r.k):null};
  const nameOf=(id,recipes)=>{const r=recipes.find(x=>x.id===id);return r?r.n:""};
  /* Shopping list: raw ingredient grams of every selected portion across the week, scaled by people (1-6) and merged by ingredient name. */
  function shopping(state,recipes,people=1){
    if(!state||!Array.isArray(state.days)||!Array.isArray(recipes))return null;
    const mult=Number.isFinite(people)&&people>=1&&people<=6?people:1;
    const by=new Map(recipes.filter(r=>r&&r.items&&r.s>0).map(r=>[r.id,r])),sums=new Map();
    for(const row of state.days)for(const id of row){
      const r=by.get(id);if(!r)continue;
      for(const it of r.items){
        const g=(it.g/r.s)*mult;if(!(g>0))continue;
        const k=LogLib.key(it.n)||it.n,prev=sums.get(k);
        sums.set(k,prev?{n:prev.n,g:prev.g+g}:{n:it.n,g});
      }
    }
    return [...sums.values()].map(x=>({n:x.n,g:Math.round(x.g*10)/10})).filter(x=>x.g>=0.1).sort((a,b)=>b.g-a.g||a.n.localeCompare(b.n,"tr"));
  }
  /* Coarse local categories from ingredient names; no external taxonomy or server. */
  const CATS=[
    ["Süt ve yumurta",["süt","yoğurt","yumurta","peynir","tereyağı","kaymak","ayran"]],
    ["Et ve balık",["tavuk","kıyma","dana","kuzu","balık","hindi","sucuk"]],
    ["Bakliyat ve tahıl",["mercimek","nohut","fasulye","bulgur","pirinç","makarna","yulaf","un","mısır","bezelye"]],
    ["Sebze ve meyve",["soğan","domates","havuç","salatalık","maydanoz","limon","patates","elma","muz","marul","biber","kabak","ıspanak"]],
    ["Yağ ve baharat",["zeytinyağı","tuz","baharat","karabiber","sirke","bal"]],
    ["Ekmek",["ekmek","simit","lavaş"]]
  ];
  const category=n=>{const s=String(n).toLocaleLowerCase("tr");for(const [c,ws] of CATS)if(ws.some(w=>s.includes(w)))return c;return "Diğer"};
  const groupShopping=items=>{
    const m=new Map();
    for(const it of items){const c=category(it.n);if(!m.has(c))m.set(c,[]);m.get(c).push(it)}
    const rank=c=>{const i=CATS.findIndex(x=>x[0]===c);return i<0?CATS.length:i};
    return [...m.entries()].sort((a,b)=>rank(a[0])-rank(b[0])||a[0].localeCompare(b[0],"tr"));
  };
  /* PDF page: same layout helpers as the other reports, no outside renderer. */
  function drawPage(ctx,state,recipes,info){
    const {w:W,h:H,m:M,c:C}=Algo.PAGE;
    ctx.fillStyle=C.bg;ctx.fillRect(0,0,W,H);ctx.textBaseline="alphabetic";
    let y=M;
    ctx.fillStyle=C.ink;ctx.font="bold 50px sans-serif";ctx.fillText("NeoWell · Haftalık menü",M,y+50);
    ctx.fillStyle=C.mut;ctx.font="24px sans-serif";
    ctx.fillText(`Oluşturulma: ${info.today} · Hedef ~${Math.round(state.kcal)} kcal/gün`,M,y+92);
    ctx.fillText("Tarifler yerel besin değerlerinden hesaplanmıştır; porsiyon ve pişirme farkı gerçek değeri değiştirir. Tıbbi öneri değildir.",M,y+126);
    y+=190;
    state.days.forEach((row,i)=>{
      ctx.fillStyle=C.ink;ctx.font="bold 32px sans-serif";ctx.fillText(`${i+1}. gün`,M,y+30);
      ctx.fillStyle=C.mut;ctx.font="26px sans-serif";
      ctx.fillText(row.map(id=>nameOf(id,recipes)).join("  ·  "),M,y+66);
      ctx.fillText(`~${row.reduce((s,id)=>s+(kcalOf(id,recipes)||0),0)} kcal`,W-M-180,y+66);
      y+=112;
    });
    const shop=shopping(state,recipes)||[];
    y+=20;ctx.fillStyle=C.ink;ctx.font="bold 32px sans-serif";ctx.fillText("Alışveriş listesi (ham malzeme, porsiyon başı toplamı)",M,y+30);y+=60;
    for(const [cat,items] of groupShopping(shop)){
      if(y>H-M-80)break;
      ctx.fillStyle=C.prim;ctx.font="bold 26px sans-serif";ctx.fillText(cat,M,y);y+=34;
      ctx.fillStyle=C.ink;ctx.font="24px sans-serif";
      for(const it of items){if(y>H-M-20)break;ctx.fillText(`${it.n}: ${fmt(it.g,1)} g`,M+20,y);y+=30}
      y+=14;
    }
  }
  return {SHARE,plan,swap,kcalOf,nameOf,closest,shopping,CATS,category,groupShopping,drawPage};
})();
if(typeof module!=="undefined")module.exports=MenuLib;
