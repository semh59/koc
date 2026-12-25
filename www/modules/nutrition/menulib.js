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
  const SCALE_STEPS=[0.5,1,1.5,2,2.5,3,3.5,4];
  const kcalOf=(id,recipes)=>{
    const r=recipes.find(x=>x.id===id);
    if(!r)return null;
    if(Number.isFinite(r.k)&&r.k>0)return Math.round(r.k);
    if(r.items&&typeof LogLib!=="undefined"&&LogLib.recipeFood){
      const f=LogLib.recipeFood(r);
      const k=f&&f.u&&f.u[0]?f.k*f.u[0][1]/100:NaN;
      return Number.isFinite(k)&&k>0?Math.round(k):null;
    }
    return null;
  };
  const bestScale=(rk,target)=>{
    if(!(rk>0&&target>0))return 1;
    let best=1,bestErr=Infinity;
    for(const s of SCALE_STEPS){
      const err=Math.abs(rk*s-target);
      if(err<bestErr-1e-6||(Math.abs(err-bestErr)<=1e-6&&Math.abs(s-1)<Math.abs(best-1))){bestErr=err;best=s}
    }
    return best;
  };
  /* Compute deterministic half-step portion multipliers for a 3-meal row so the day hits the calorie target closely. */
  function scalesForRow(kcal,row,recipes){
    if(!(Number.isFinite(kcal)&&kcal>0)||!Array.isArray(row)||!row.length)return row?row.map(()=>1):[];
    const ks=row.map(id=>kcalOf(id,recipes));
    if(ks.some(k=>!(k>0)))return row.map(()=>1);
    const sc=ks.map((k,m)=>bestScale(k,kcal*(SHARE[m]||SHARE[SHARE.length-1])));
    // Greedy single-step adjustments to minimize total daily error
    const sum=()=>{let t=0;for(let i=0;i<ks.length;i++)t+=ks[i]*sc[i];return t};
    for(let iter=0;iter<6;iter++){
      const cur=sum(),curErr=Math.abs(cur-kcal);
      if(curErr<=kcal*0.03)break;
      let move=null;
      for(let i=0;i<sc.length;i++){
        const idx=SCALE_STEPS.indexOf(sc[i]);
        for(const dIdx of [-1,1]){
          const ni=idx+dIdx;if(ni<0||ni>=SCALE_STEPS.length)continue;
          const next=SCALE_STEPS[ni],nextErr=Math.abs(cur-ks[i]*sc[i]+ks[i]*next-kcal);
          if(nextErr<curErr-1e-6&&(!move||nextErr<move.err-1e-6||(Math.abs(nextErr-move.err)<=1e-6&&Math.abs(next-1)<Math.abs(move.val-1)))){
            move={i,val:next,err:nextErr};
          }
        }
      }
      if(!move)break;
      sc[move.i]=move.val;
    }
    return sc;
  }
  const scaleOf=(state,recipes,dayIdx,mealIdx)=>{
    const raw=state&&state.scales&&state.scales[dayIdx]&&state.scales[dayIdx][mealIdx];
    if(Number.isFinite(raw)&&raw>0)return raw;
    if(state&&Array.isArray(state.days)&&state.days[dayIdx])return scalesForRow(state.kcal,state.days[dayIdx],recipes)[mealIdx]||1;
    return 1;
  };
  const dayKcal=(state,recipes,dayIdx)=>{
    const row=state&&state.days&&state.days[dayIdx];if(!row)return 0;
    return Math.round(row.reduce((s,id,m)=>s+(kcalOf(id,recipes)||0)*scaleOf(state,recipes,dayIdx,m),0));
  };
  /* kcal: daily target; recipes: [{id,n,k,m?,d?}] with k = kcal per portion. Returns 7 days of three meal-appropriate recipe ids with portion scales. */
  function plan(kcal,recipes,days=7,opts={}){
    if(!(Number.isFinite(kcal)&&kcal>=800&&kcal<=8000)||!Array.isArray(recipes)||!recipes.length||!(days>=1&&days<=14))return null;
    const diet=opts&&typeof opts.diet==="string"?opts.diet:"";
    const ranked=SHARE.map((s,m)=>closest(kcal*s,poolFor(recipes,m,diet)).slice(0,4));
    if(ranked.some(r=>!r.length))return null;
    const out=[],scales=[];
    for(let d=0;d<days;d++){
      const row=[];
      for(let m=0;m<SHARE.length;m++){
        const cands=ranked[m];
        let pick=cands[(d+m)%cands.length].id;
        if(row.includes(pick)){
          const alt=cands.find(r=>!row.includes(r.id))||poolFor(recipes,m,diet).find(r=>!row.includes(r.id));
          if(alt)pick=alt.id;
        }
        row.push(pick);
      }
      out.push(row);
      scales.push(scalesForRow(kcal,row,recipes));
    }
    return {kcal:Math.round(kcal),days:out,scales,...(diet?{diet}:{})};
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
    const days=state.days.map((r,i)=>i===day?next:r);
    const scales=days.map((r,i)=>i===day?scalesForRow(state.kcal,r,recipes):(state.scales&&state.scales[i]?state.scales[i].slice():scalesForRow(state.kcal,r,recipes)));
    return {...state,days,scales};
  }
  const nameOf=(id,recipes)=>{const r=recipes.find(x=>x.id===id);return r?r.n:""};
  /* Shopping list: raw ingredient grams of every selected portion across the week, scaled by people (1-6) and merged by ingredient name. */
  function shopping(state,recipes,people=1){
    if(!state||!Array.isArray(state.days)||!Array.isArray(recipes))return null;
    const mult=Number.isInteger(people)&&people>=1&&people<=6?people:1;
    const by=new Map(recipes.filter(r=>r&&r.items&&r.s>0).map(r=>[r.id,r])),sums=new Map();
    state.days.forEach((row,di)=>row.forEach((id,mi)=>{
      const r=by.get(id);if(!r)return;
      const sc=scaleOf(state,recipes,di,mi);
      for(const it of r.items){
        const g=(it.g/r.s)*sc*mult;if(!(g>0))continue;
        const k=LogLib.key(it.n)||it.n,prev=sums.get(k);
        sums.set(k,prev?{n:prev.n,g:prev.g+g}:{n:it.n,g});
      }
    }));
    return [...sums.values()].map(x=>({n:x.n,g:Math.round(x.g*10)/10})).filter(x=>x.g>=0.1).sort((a,b)=>b.g-a.g||a.n.localeCompare(b.n,"tr"));
  }
  /* Coarse local categories from ingredient names; no external taxonomy or server. */
  const CATS=[
    ["Süt ve yumurta",["süt","yoğurt","yumurta","peynir","tereyağı","kaymak","ayran","badem sütü","soya sütü"]],
    ["Et ve balık",["tavuk","kıyma","dana","kuzu","balık","balığ","somon","ton","hindi","sucuk","tofu"]],
    ["Bakliyat ve tahıl",["mercimek","nohut","fasulye","bulgur","pirinç","makarna","yulaf","kinoa","chia","humus","un","mısır","bezelye"]],
    ["Sebze ve meyve",["soğan","domates","havuç","salatalık","maydanoz","limon","patates","elma","muz","marul","biber","kabak","ıspanak","brokoli","avokado","yaban mersini",/(?:^|[\s,(])zeytin(?:$|[\s,)])/,"çilek"]],
    ["Yağ ve baharat",["zeytinyağı","tuz","baharat","karabiber","sirke","fıstık ezmesi","tahin",/(?:^|[\s,(])bal(?:$|[\s,)])/]],
    ["Ekmek",["ekmek","ekmeğ","simit","lavaş","tost"]]
  ];
  const category=n=>{const s=String(n).toLocaleLowerCase("tr");for(const [c,ws] of CATS)if(ws.some(w=>typeof w==="string"?s.includes(w):w.test(s)))return c;return "Diğer"};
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
    const hide=!!(info&&info.hideNums);
    ctx.fillStyle=C.ink;ctx.font="bold 50px sans-serif";ctx.fillText("NeoWell · Haftalık menü",M,y+50);
    ctx.fillStyle=C.mut;ctx.font="24px sans-serif";
    ctx.fillText(hide?`Oluşturulma: ${info.today}`:`Oluşturulma: ${info.today} · Hedef ~${Math.round(state.kcal)} kcal/gün`,M,y+92);
    ctx.fillText("Tarifler yerel besin değerlerinden hesaplanmıştır; porsiyon ve pişirme farkı gerçek değeri değiştirir. Tıbbi öneri değildir.",M,y+126);
    y+=190;
    state.days.forEach((row,i)=>{
      ctx.fillStyle=C.ink;ctx.font="bold 32px sans-serif";ctx.fillText(`${i+1}. gün`,M,y+30);
      ctx.fillStyle=C.mut;ctx.font="26px sans-serif";
      const labels=row.map((id,m)=>{const nm=nameOf(id,recipes),sc=scaleOf(state,recipes,i,m);return sc===1?nm:`${nm} (${fmt(sc,sc%1?1:0)}×)`});
      ctx.fillText(labels.join("  ·  "),M,y+66);
      if(!hide)ctx.fillText(`~${dayKcal(state,recipes,i)} kcal`,W-M-180,y+66);
      y+=112;
    });
    const ppl=Number.isInteger(info&&info.people)&&info.people>=1&&info.people<=6?info.people:1;
    const shop=shopping(state,recipes,ppl)||[];
    y+=20;ctx.fillStyle=C.ink;ctx.font="bold 32px sans-serif";ctx.fillText(`Alışveriş listesi (ham malzeme${ppl>1?`, ${ppl} kişi`:", porsiyon başı toplamı"})`,M,y+30);y+=60;
    for(const [cat,items] of groupShopping(shop)){
      if(y>H-M-80)break;
      ctx.fillStyle=C.prim;ctx.font="bold 26px sans-serif";ctx.fillText(cat,M,y);y+=34;
      ctx.fillStyle=C.ink;ctx.font="24px sans-serif";
      for(const it of items){if(y>H-M-20)break;ctx.fillText(`${it.n}: ${fmt(it.g,1)} g`,M+20,y);y+=30}
      y+=14;
    }
  }
  return {SHARE,SCALE_STEPS,plan,swap,kcalOf,scaleOf,scalesForRow,dayKcal,nameOf,closest,shopping,CATS,category,groupShopping,drawPage};
})();
if(typeof module!=="undefined")module.exports=MenuLib;
