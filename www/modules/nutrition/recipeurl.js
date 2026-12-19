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
  const cleanText=x=>String(x||"")
    .replace(/<[^>]*>/g," ")
    .replace(/&(?:amp|lt|gt|quot|apos|nbsp|#39|#x27);/gi,m=>ENT[m.toLowerCase()]||m)
    .replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(+n))
    .replace(/\s+/g," ").trim();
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
      }catch{}
    }
    return null;
  }
  return {parseHtml,parseServings};
})();
if(typeof module!=="undefined")module.exports=RecipeUrlLib;
