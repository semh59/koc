"use strict";
/* Localization. Turkish is the source language: UI text is written in Turkish and T() returns the active language's translation, or the Turkish source when there is none yet.
   T`...${v}...` keeps the values as {0}, {1}: a translation may reorder them. A translation "one|many" picks the form by the first numeric value (1 -> one, 0 and 2 -> many).
   Coverage is measurable, not guessed: missing() lists the source texts shown untranslated since the last use(). */
const T=(()=>{
  const cat={tr:{}},missing=new Set();let lang="tr";
  const norm=s=>String(s).replace(/\s+/g," ").trim();
  const fmt=(s,v)=>s.replace(/\{(\d+)\}/g,(m,i)=>v[i]!=null?v[i]:m);
  const pick=(s,v)=>{const i=s.indexOf("|");if(i<0)return s;const n=v.find(x=>typeof x==="number");return n==null?s:(Math.abs(n)===1?s.slice(0,i):s.slice(i+1))};
  function t(s,...v){
    let key,vals=v;
    if(Array.isArray(s)&&s.raw){key="";s.forEach((p,i)=>{key+=p;if(i<s.length-1)key+="{"+i+"}"})}
    else{key=String(s);vals=[]}
    key=norm(key);
    const out=cat[lang]&&cat[lang][key];
    if(out==null){if(lang!=="tr")missing.add(key);return fmt(key,vals)}
    return fmt(pick(out,vals),vals);
  }
  t.lang=()=>lang;
  t.use=l=>{
    lang=l==="en"?"en":"tr";missing.clear();
    if(typeof document!=="undefined"){document.documentElement.lang=lang;t.apply()}
  };
  t.add=(l,d)=>{Object.assign(cat[l]??={},d)};
  t.missing=()=>[...missing];
  t.catalog=l=>cat[l]||{};
  t.locale=()=>lang==="en"?"en-US":"tr-TR";
  /* Static page text: data-i18n replaces the text, data-i18n-aria the aria-label (an icon child stays). */
  t.apply=root=>{
    const r=root||document;
    r.querySelectorAll("[data-i18n]").forEach(e=>{e.textContent=t(e.dataset.i18n)});
    r.querySelectorAll("[data-i18n-aria]").forEach(e=>{e.setAttribute("aria-label",t(e.dataset.i18nAria))});
  };
  return t;
})();
if(typeof module!=="undefined")module.exports=T;
