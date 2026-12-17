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
  function parseHtml(html){
    const s=String(html||"");
    const re=/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
    let m;
    while((m=re.exec(s))!==null){
      try{
        const obj=JSON.parse(m[1].trim());
        const r=findRecipe(obj);
        if(r){
          const ingredients=toArr(r.recipeIngredient).map(x=>String(x||"").replace(/\s+/g," ").trim()).filter(Boolean).slice(0,50);
          if(!ingredients.length)continue;
          return {
            name:String(r.name||"Imported recipe").replace(/\s+/g," ").trim().slice(0,80),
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
