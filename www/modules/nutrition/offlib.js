"use strict";
/* Validates an Open Food Facts product response and turns it into a food record (no DOM, no network).
   Status: ok = calories and the three macros are present and consistent (saved automatically)
           partial = calories present, a macro missing (used, not saved)
           bad = values inconsistent or impossible (not used)
           none = no product or no calorie information */
const OffLib=(()=>{
  const FIELDS="code,product_name,product_name_tr,product_name_en,brands,nutriments,serving_quantity,serving_size,product_quantity";
  const isNonFinite=x=>(typeof x==="number"&&!Number.isFinite(x))||(typeof x==="string"&&/^[+-]?(?:nan|infinity|inf)$/i.test(x.trim()));
  const nm=x=>{
    if(typeof x==="number")return Number.isFinite(x)?x:null;
    if(typeof x!=="string")return null;
    const s=x.trim().replace(",",".");
    if(!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s))return null;
    const v=Number(s);
    return Number.isFinite(v)?v:null;
  };
  const cleanLabel=x=>typeof x==="string"||typeof x==="number"?String(x).replace(/[\u0000-\u001f\u007f<>]+/g," ").replace(/\s+/g," ").trim():"";
  const r1=x=>x==null?null:Math.round(x*10)/10;
  const within=(x,max)=>x!=null&&x>=0&&x<=max?x:null;
  function parse(json){
    if(!json||typeof json!=="object"||json.status!==1||!json.product||typeof json.product!=="object"||Array.isArray(json.product))return {status:"none",why:"Ürün bulunamadı"};
    const p=json.product,n=p.nutriments&&typeof p.nutriments==="object"&&!Array.isArray(p.nutriments)?p.nutriments:{};
    const en=typeof T!=="undefined"&&typeof T.lang==="function"&&T.lang()!=="tr";
    const brand=cleanLabel(String(typeof p.brands==="string"?p.brands:"").split(",")[0]),base=cleanLabel(en?(p.product_name_en||p.product_name||p.product_name_tr):(p.product_name_tr||p.product_name||p.product_name_en));
    if(!base)return {status:"none",why:"Üründe ad ya da kalori bilgisi yok"};
    if(isNonFinite(n["energy-kcal_100g"])||(n["energy-kcal_100g"]==null&&(isNonFinite(n["energy-kj_100g"])||isNonFinite(n.energy_100g))))return {status:"bad",why:"Kalori değeri makul değil"};
    let k=nm(n["energy-kcal_100g"]);
    if(k==null){
      const kj=nm(n["energy-kj_100g"]);
      if(kj!=null)k=kj/4.184;
      else{const e=nm(n.energy_100g);if(e!=null)k=String(n.energy_unit||"").toLowerCase()==="kcal"?e:e/4.184}
    }
    if(k==null)return {status:"none",why:"Üründe ad ya da kalori bilgisi yok"};
    const name=(brand&&!base.toLowerCase().includes(brand.toLowerCase())?`${base} (${brand})`:base).slice(0,60);
    if(!(k>=0&&k<=900))return {status:"bad",why:"Kalori değeri makul değil"};
    if([n.proteins_100g,n.carbohydrates_100g,n.fat_100g,n.alcohol_100g].some(isNonFinite))return {status:"bad",why:"Besin değerleri makul değil"};
    const pr=nm(n.proteins_100g),c=nm(n.carbohydrates_100g),f=nm(n.fat_100g);
    const rawAlc=nm(n.alcohol_100g);
    if(rawAlc!=null&&!(rawAlc>=0&&rawAlc<=100))return {status:"bad",why:"Besin değerleri makul değil"};
    const alc=rawAlc||0;
    const macros=[pr,c,f];
    if(macros.some(x=>x!=null&&!(x>=0&&x<=100))||macros.reduce((s,x)=>s+(x||0),0)+alc>100.5)return {status:"bad",why:"Besin değerleri makul değil"};
    const sod=nm(n.sodium_100g),salt=nm(n.salt_100g),sugar=nm(n.sugars_100g);
    const sub={fb:within(nm(n.fiber_100g),100),sg:within(sugar,c==null?100:Math.min(100,c+0.5)),na:within(sod!=null?sod*1000:salt!=null?salt*400:null,40000)};
    const ssM=typeof p.serving_size==="string"?p.serving_size.slice(0,120).match(/(?<![-\u2212\d.,])(\d+(?:[.,]\d+)?)\s*(g|ml)\b/i):null;
    const sqRaw=nm(p.serving_quantity),sq=sqRaw!=null&&sqRaw>0?sqRaw:(ssM?nm(ssM[1]):null),pq=nm(p.product_quantity),u=[];
    const sqR=sq!=null&&sq>=1&&sq<=2000?r1(sq):null,pqR=pq!=null&&pq>=1&&pq<=5000?r1(pq):null;
    if(sqR!=null)u.push([`1 porsiyon (${sqR} g)`,sqR]);
    if(pqR!=null&&pqR!==sqR)u.push([`1 paket (${pqR} g)`,pqR]);
    u.push(["100 g",100]);
    const code=typeof p.code==="string"||typeof p.code==="number"?String(p.code).replace(/\D/g,"").slice(0,20):"";
    const food={n:name,k:r1(k),p:r1(pr),c:r1(c),f:r1(f),u,b:code};
    for(const m in sub)if(sub[m]!=null)food[m]=r1(sub[m]);
    if(macros.some(x=>x==null))return {status:"partial",why:"Bazı besin değerleri eksik",food};
    const fb=sub.fb||0;
    const a=4*pr+4*c+9*f+7*alc;
    const aNet=4*pr+4*Math.max(0,c-fb)+9*f+7*alc;
    const okA=Math.abs(k-a)<=Math.max(20,0.25*Math.max(k,a));
    const okFib=fb>0&&Math.abs(k-aNet)<=Math.max(25,(fb>=10?0.30:0.25)*Math.max(k,aNet));
    if(!okA&&!okFib)return {status:"bad",why:"Kalori, besin değerleriyle tutarlı değil",food};
    return {status:"ok",food};
  }
  return {FIELDS,parse};
})();
if(typeof module!=="undefined")module.exports=OffLib;
