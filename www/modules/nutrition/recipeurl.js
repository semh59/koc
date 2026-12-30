"use strict";
/* On-device schema.org/Recipe JSON-LD parser (no server, no DOM): extracts recipe title, servings, and ingredient lines from webpage HTML or JSON-LD text. */
const RecipeUrlLib=(()=>{
  const MAX_HTML=2e6,MAX_SCRIPT=5e5,MAX_BLOCKS=30,MAX_DEPTH=20,MAX_JSON_DEPTH=64,MAX_NODES=2500,MAX_RAW_ING=200,MAX_TEXT=1000;
  const withinJsonDepth=(s,lim)=>{
    let d=0,inStr=false,esc=false;
    for(let i=0;i<s.length;i++){
      const c=s.charCodeAt(i);
      if(inStr){if(esc)esc=false;else if(c===92)esc=true;else if(c===34)inStr=false;continue}
      if(c===34)inStr=true;
      else if(c===123||c===91){if(++d>lim)return false}
      else if(c===125||c===93){if(d>0)d--}
    }
    return true;
  };
  const toArr=x=>Array.isArray(x)?x:x?[x]:[];
  const isRecipeType=t=>toArr(t).slice(0,16).some(v=>typeof v==="string"&&v.length<=120&&v.toLowerCase().replace(/^(?:https?:)?\/\/(?:www\.)?schema\.org\//,"").replace(/^schema:/,"")==="recipe");
  function findRecipe(root){
    let seen=0;
    function walk(node,depth){
      if(!node||typeof node!=="object"||depth>MAX_DEPTH||++seen>MAX_NODES)return null;
      if(Array.isArray(node)){
        for(let i=0;i<node.length&&seen<=MAX_NODES;i++){const r=walk(node[i],depth+1);if(r)return r}
        return null;
      }
      if(isRecipeType(node["@type"]))return node;
      for(const k of ["@graph","mainEntity","mainEntityOfPage","itemListElement","item","hasPart","subjectOf"]){
        if(node[k]&&typeof node[k]==="object"){const r=walk(node[k],depth+1);if(r)return r}
      }
      return null;
    }
    return walk(root,0);
  }
  const parseServings=y=>{
    const v=Array.isArray(y)?y[0]:y;
    const s=typeof v==="string"||typeof v==="number"?String(v).slice(0,80):"";
    const m=s.match(/(\d+)/);
    const n=m?+m[1]:1;
    return n>=1&&n<=50?n:1;
  };
  const ENT={"&amp;":"&","&lt;":"<","&gt;":">","&quot;":"\"","&#39;":"'","&#x27;":"'","&apos;":"'","&nbsp;":" ","&ndash;":"-","&mdash;":"-","&frac12;":"1/2","&frac14;":"1/4","&frac34;":"3/4"};
  const safeCp=n=>Number.isInteger(n)&&((n>=32&&n<=0x7e)||(n>=0xa0&&n<=0xd7ff)||(n>=0xe000&&n<=0xfffd))?String.fromCodePoint(n):"";
  const decodeOnce=s=>s
    .replace(/&(?:amp|lt|gt|quot|apos|nbsp|ndash|mdash|frac12|frac14|frac34|#39|#x27);/gi,m=>ENT[m.toLowerCase()]||m)
    .replace(/&#(\d{1,7});?/g,(_,n)=>safeCp(+n))
    .replace(/&#x([0-9a-f]{1,6});?/gi,(_,h)=>safeCp(parseInt(h,16)));
  const textVal=x=>{
    if(typeof x==="string"||typeof x==="number")return String(x);
    if(x&&typeof x==="object"&&(typeof x.text==="string"||typeof x.name==="string"))return x.text||x.name;
    return "";
  };
  // Decode entities BEFORE stripping tags/handlers/schemes so encoded XSS payloads cannot survive decode.
  const cleanText=x=>{
    let s=textVal(x).slice(0,MAX_TEXT);
    if(!s)return "";
    for(let i=0;i<5;i++){
      const next=decodeOnce(s);
      if(next===s)break;
      s=next;
    }
    return s
      .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g," ")
      .replace(/<!--[\s\S]*?(?:-->|$)/g," ")
      .replace(/<(script|style|iframe|object|embed|svg|math|template|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi," ")
      .replace(/<(?:script|style)\b[^>]*>[\s\S]*$/gi," ")
      .replace(/<[^>]*>/g," ")
      .replace(/[<>]/g,"")
      .replace(/\b(?:javascript|vbscript|data)\s*:/gi,"")
      .replace(/\bon(?:error|load\w*|click|dblclick|auxclick|contextmenu|mouse\w*|focus\w*|blur|key\w*|submit|reset|change|input|invalid|select\w*|toggle|before\w*|animation\w*|transition\w*|pointer\w*|touch\w*|drag\w*|drop|copy|cut|paste|wheel|scroll\w*)\s*=/gi,"")
      .replace(/\s+/g," ").trim();
  };
  const rawIngredients=ri=>{
    if(typeof ri==="string")return ri.slice(0,MAX_SCRIPT).split(/\r?\n/);
    return toArr(ri);
  };
  function extractFromJson(raw){
    if(!raw||raw.length>MAX_SCRIPT)return null;
    const cleanRaw=raw.replace(/^\s*<!--/,"").replace(/-->\s*$/,"").trim();
    if(!cleanRaw)return null;
    if(!withinJsonDepth(cleanRaw,MAX_JSON_DEPTH))throw new RangeError("jsonld-depth");
    const obj=JSON.parse(cleanRaw);
    const r=findRecipe(obj);
    if(!r)return null;
    const ingredients=rawIngredients(r.recipeIngredient||r.ingredients).slice(0,MAX_RAW_ING).map(i=>cleanText(i).slice(0,200)).filter(Boolean).slice(0,50);
    if(!ingredients.length)return null;
    return {
      name:(cleanText(r.name)||"Imported recipe").slice(0,80),
      servings:parseServings(r.recipeYield),
      ingredients
    };
  }
  function parseHtml(html){
    if(typeof html!=="string"&&typeof html!=="number")return null;
    const s=String(html);
    if(s.length>MAX_HTML||!s.trim())return null;
    const re=/<script\b[^>]*\btype\s*=\s*(?:["']\s*application\/ld\+json(?:\s*;[^"']*)?\s*["']|application\/ld\+json\b)[^>]*>([\s\S]*?)<\/script\s*>/gi;
    let m,blocks=0,hadTag=false;
    while((m=re.exec(s))!==null&&blocks<MAX_BLOCKS){
      hadTag=true;blocks++;
      try{
        const rec=extractFromJson(m[1]);
        if(rec)return rec;
      }catch(e){console.warn("nw:recipe-jsonld",e?.name||"err")}
    }
    if(!hadTag&&/^[\s[{]/.test(s)&&s.length<=MAX_SCRIPT){
      try{return extractFromJson(s)}catch(e){console.warn("nw:recipe-jsonld",e?.name||"err")}
    }
    return null;
  }
  return {parseHtml,parseServings};
})();
if(typeof module!=="undefined")module.exports=RecipeUrlLib;
