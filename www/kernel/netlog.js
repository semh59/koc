"use strict";
/* What NeoWell itself sent to the internet: time, kind, host, body size and result. Content is never stored, and the log stays on this phone (not in the backup). */
const NetLog=(()=>{
  const KEY="nw_netlog",MAX=100,DAYS=30,TIMEOUT_MS=1e4,te=new TextEncoder();
  const warn=(t,e)=>console.warn("nw:"+t,e&&e.name||"err");
  const mkTimeout=()=>{const err=new Error("Request timed out");err.name="TimeoutError";return err};
  const validRow=x=>x&&Number.isFinite(x.t)&&typeof x.kind==="string"&&typeof x.host==="string"&&Number.isFinite(x.out)&&x.out>=0&&typeof x.ok==="boolean";
  const read=()=>{
    let raw;
    try{raw=localStorage.getItem(KEY)}catch(e){warn("netlog-read",e);return []}
    if(!raw)return [];
    try{const a=JSON.parse(raw);return Array.isArray(a)?a.filter(validRow):[]}catch(e){warn("netlog-parse",e);return []}
  };
  function add(row){
    const cut=Date.now()-DAYS*864e5;
    try{localStorage.setItem(KEY,JSON.stringify(read().filter(x=>x.t>=cut).concat(row).slice(-MAX)))}catch(e){warn("netlog-save",e)}
  }
  const bodyBytes=b=>{
    if(b==null)return 0;
    if(typeof b==="string")return te.encode(b).length;
    if(typeof URLSearchParams!=="undefined"&&b instanceof URLSearchParams)return te.encode(b.toString()).length;
    if(typeof Blob!=="undefined"&&b instanceof Blob)return b.size;
    if(b instanceof ArrayBuffer||ArrayBuffer.isView(b))return b.byteLength;
    return 0;
  };
  /* window.fetch is looked up at call time so a replaced fetch (tests, polyfills) is used. Every request stops after 10 s, body read included. */
  async function fetchLogged(kind,url,init){
    if(typeof url!=="string"&&!(url instanceof URL))throw new TypeError("Invalid URL");
    let parsed;
    try{parsed=new URL(String(url))}catch(e){throw new TypeError("Invalid URL")}
    const isLocal=parsed.protocol==="http:"&&(parsed.hostname==="localhost"||parsed.hostname==="127.0.0.1"||parsed.hostname==="[::1]");
    if((parsed.protocol!=="https:"&&!isLocal)||!parsed.host||parsed.username||parsed.password){
      add({t:Date.now(),kind:String(kind||"unknown"),host:parsed.host||"invalid",out:0,ok:false});
      const err=new Error("Blocked URL protocol");err.name="SecurityError";throw err;
    }
    const fn=typeof window!=="undefined"&&window&&typeof window.fetch==="function"?window.fetch:typeof fetch==="function"?fetch:null;
    const row={t:Date.now(),kind:String(kind||"unknown"),host:parsed.host,out:bodyBytes(init&&init.body)};
    if(!fn){add({...row,ok:false});throw new TypeError("fetch unavailable")}
    const own=init&&init.signal,ctrl=own?null:new AbortController();
    let timedOut=false,holdTimer=false;
    const tid=ctrl?setTimeout(()=>{timedOut=true;ctrl.abort()},TIMEOUT_MS):0;
    try{
      const r=await fn(url,own?init:{...init,signal:ctrl.signal});
      add({...row,ok:!!(r&&r.ok)});
      if(tid&&r&&(typeof r.json==="function"||typeof r.text==="function")){
        holdTimer=true;
        if(typeof tid==="object"&&typeof tid.unref==="function")tid.unref();
        for(const m of ["json","text","arrayBuffer","blob"])if(typeof r[m]==="function"){
          const orig=r[m].bind(r);
          Object.defineProperty(r,m,{configurable:true,value:async()=>{
            try{return await orig()}
            catch(e){if(timedOut&&e&&e.name==="AbortError")throw mkTimeout();throw e}
            finally{clearTimeout(tid)}
          }});
        }
      }
      return r;
    }catch(e){
      add({...row,ok:false});
      if(timedOut&&e&&e.name==="AbortError")throw mkTimeout();
      throw e;
    }finally{if(tid&&!holdTimer)clearTimeout(tid)}
  }
  const clear=()=>{try{localStorage.removeItem(KEY)}catch(e){warn("netlog-clear",e)}};
  return {KEY,fetch:fetchLogged,read,clear,recent:()=>{const cut=Date.now()-DAYS*864e5;return read().filter(x=>x.t>=cut)}};
})();
if(typeof module!=="undefined")module.exports=NetLog;
