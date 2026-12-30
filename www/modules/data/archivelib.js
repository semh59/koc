"use strict";
/* Full data archive: everything the user has entered, as one readable JSON file (no DOM). Separate from the encrypted backup; it has no API keys, no photos, no provider list and no cycle record. */
const ArchiveLib=(()=>{
  const SKIP=new Set(["cycle","cycleSym"]); // the cycle record stays in the encrypted backup only, like the CSV files
  const mod=typeof Modules!=="undefined"?Modules:require("../../kernel/modules.js");
  /* What the file leaves out, in words for the screen that offers it. */
  const LEFT_OUT="fotoğraflar, döngü kaydı ve döngü ayarları, hamilelik ve emzirme bilgisi, sağlık notu, yakının telefonu, konum, Ramazan ayarları, güvenlik uyarısı tercihleri ve rıza kayıtları";
  /* S: the state; date: "YYYY-MM-DD"; tables: optional {csv key: csv text}, added as they are. Returns {json, counts} where counts is the number of records per module (arrays only). */
  /* Settings that stay on the phone: the policy says they are not sent or shared anywhere. */
  const PRIVATE=new Set(["medNear","healthNote","ramLat","ramLon","ramName","ramMedsRef","pregnant","pregAt","nursing","edFlag","riskOff","riskClearedAt","cycleOn","cycleRem","ramOn","ramSahur","ramIftar","ramFrom","ramSkip","ramRemNo","ramMeds","ramMedsNo","ramWater","fastEdOk","foodVoiceConsent","foodVoiceConsentAt","foodVoiceConsentVersion","plusSku","lockOn","hideRecents","autoBk","lastAutoBk","copyAt","keyMiss"]);
  const cleanTables=t=>{
    if(!t||typeof t!=="object"||Array.isArray(t))return null;
    const out={};
    for(const [k,v] of Object.entries(t))if(typeof k==="string"&&k.length<=80&&!SKIP.has(k)&&!/^cycle(?:\b|[-_])/i.test(k)&&typeof v==="string")out[k]=v;
    return Object.keys(out).length?out:null;
  };
  function build(S,date,tables){
    const st=S&&typeof S==="object"?S:{};
    const rawSet=st.settings&&typeof st.settings==="object"&&!Array.isArray(st.settings)?st.settings:{};
    const modules={},counts={};
    for(const [id,m] of Object.entries(mod)){
      const o={};let n=0;
      for(const k of m.keys){if(SKIP.has(k)||st[k]===undefined)continue;o[k]=st[k];if(Array.isArray(st[k]))n+=st[k].length}
      modules[id]=o;counts[id]=n;
    }
    const safeDate=typeof date==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(date)?date:"";
    const safeTables=cleanTables(tables);
    return {json:JSON.stringify({schema:1,app:"NeoWell",exportedAt:safeDate,settings:Object.fromEntries(Object.entries(rawSet).filter(([k])=>!PRIVATE.has(k))),modules,...safeTables&&{tables:safeTables}}),counts,total:Object.values(counts).reduce((a,b)=>a+b,0)};
  }
  return {build,LEFT_OUT};
})();
if(typeof module!=="undefined")module.exports=ArchiveLib;
