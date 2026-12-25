"use strict";
/* What NeoWell itself sent to the internet: time, kind, host, body size and result. Content is never stored, and the log stays on this phone (not in the backup). */
const NetLog=(()=>{
  const KEY="nw_netlog",MAX=100,DAYS=30,TIMEOUT_MS=1e4;
  const read=()=>{
    try{const a=JSON.parse(localStorage.getItem(KEY));return Array.isArray(a)?a.filter(x=>x&&Number.isFinite(x.t)&&typeof x.kind==="string"&&typeof x.host==="string"):[]}catch{return []}
  };
  function add(row){
    const cut=Date.now()-DAYS*864e5;
    try{localStorage.setItem(KEY,JSON.stringify(read().filter(x=>x.t>=cut).concat(row).slice(-MAX)))}catch(e){console.warn("nw:netlog-save",e?.name||"err")}
  }
  /* window.fetch is looked up at call time so a replaced fetch (tests, polyfills) is used. Every request stops after 10 s, body read included. */
  async function fetchLogged(kind,url,init){
    const row={t:Date.now(),kind,host:new URL(url).host,out:init&&typeof init.body==="string"?new TextEncoder().encode(init.body).length:0};
    const own=init&&init.signal,ctrl=own?null:new AbortController();
    let timedOut=false;
    const tid=ctrl?setTimeout(()=>{timedOut=true;ctrl.abort()},TIMEOUT_MS):0;
    try{const r=await window.fetch(url,own?init:{...init,signal:ctrl.signal});add({...row,ok:r.ok});return r}
    catch(e){
      add({...row,ok:false});
      if(timedOut&&e&&e.name==="AbortError"){const err=new Error("Request timed out");err.name="TimeoutError";throw err}
      throw e;
    }finally{if(tid)clearTimeout(tid)}
  }
  const clear=()=>{try{localStorage.removeItem(KEY)}catch(e){console.warn("nw:netlog-clear",e?.name||"err")}};
  return {KEY,fetch:fetchLogged,read,clear,recent:()=>{const cut=Date.now()-DAYS*864e5;return read().filter(x=>x.t>=cut)}};
})();
if(typeof module!=="undefined")module.exports=NetLog;
