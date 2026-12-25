"use strict";
/* On-device schema.org/Recipe JSON-LD parser (no server, no DOM): extracts recipe title, servings, and ingredient lines from webpage HTML or JSON-LD text. */
const RecipeUrlLib=(()=>{
  const toArr=x=>Array.isArray(x)?x:x?[x]:[];
  const isRecipeType=t=>toArr(t).some(v=>String(v||"").toLowerCase().replace(/^https?:\/\/schema\.org\//,"")==="recipe");
  function findRecipe(node){
    if(!node||typeof node!=="object")return null;
    if(Array.isArray(node)){for(const x of node){const r=findRecipe(x);if(r)return r}return null}
    if(isRecipeType(node["@type"]))return node;
    if(Array.isArray(node["@graph"]))return findRecipe(node["@graph"]);
    return null;
  }
  const parseServings=y=>{
    const s=Array.isArray(y)?String(y[0]||""):String(y||"");
    const m=s.match(/(\d+)/);
    const n=m?+m[1]:1;
    return n>=1&&n<=50?n:1;
  };
  const ENT={"&amp;":"&","&lt;":"<","&gt;":">","&quot;":"\"","&#39;":"'","&#x27;":"'","&apos;":"'","&nbsp;":" "};
  const safeCp=n=>((n>=32&&n<=0x7e)||(n>=0xa0&&n<=0xd7ff)||(n>=0xe000&&n<=0xfffd))?String.fromCodePoint(n):"";
  const decodeOnce=s=>s
    .replace(/&(?:amp|lt|gt|quot|apos|nbsp|#39|#x27);/gi,m=>ENT[m.toLowerCase()]||m)
    .replace(/&#(\d+);/g,(_,n)=>safeCp(+n))
    .replace(/&#x([0-9a-f]+);/gi,(_,h)=>safeCp(parseInt(h,16)));
  // Decode entities BEFORE stripping tags/handlers/schemes so encoded XSS payloads cannot survive decode.
  const cleanText=x=>{
    let s=String(x||"");
    for(let i=0;i<3;i++){
      const next=decodeOnce(s);
      if(next===s)break;
      s=next;
    }
    return s
      .replace(/<(script|style|iframe|object|embed|svg|math)[^>]*>[\s\S]*?<\/\1\s*>/gi," ")
      .replace(/<[^>]*>/g," ")
      .replace(/[<>]/g,"")
      .replace(/\b(?:javascript|vbscript|data)\s*:/gi,"")
      .replace(/\bon(?:error|load|click|mouse\w*|focus|blur|key\w*|submit|change|input|toggle|animation\w*|pointer\w*|touch\w*)\s*=/gi,"")
      .replace(/\s+/g," ").trim();
  };
  function parseHtml(html){
    const s=String(html||"");
    const re=/<script[^>]*type=["']application\/ld\+json(?:\s*;[^"']*)?["'][^>]*>([\s\S]*?)<\/script>/gi;
    let m;
    while((m=re.exec(s))!==null){
      try{
        const obj=JSON.parse(m[1].trim());
        const r=findRecipe(obj);
        if(r){
          const ingredients=toArr(r.recipeIngredient).map(cleanText).filter(Boolean).slice(0,50);
          if(!ingredients.length)continue;
          return {
            name:cleanText(r.name||"Imported recipe").slice(0,80),
            servings:parseServings(r.recipeYield),
            ingredients
          };
        }
      }catch(e){console.warn("nw:recipe-jsonld",e?.name||"err")}
    }
    return null;
  }
  return {parseHtml,parseServings};
})();
if(typeof module!=="undefined")module.exports=RecipeUrlLib;
