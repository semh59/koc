"use strict";
/* Main store. With IndexedDB (quota bound by disk, not 5-10 MB) the state lives in one record per module/month shard plus "m:meta" (shard ids and revision),
   written in one transaction. Without it (jsdom, some private windows) everything is the single localStorage text "nw_state" and the calls are synchronous.
   A failed write stays in memory and is retried with the next one. */
const Store=(()=>{
  const META="m:meta",COPY=["nw_state_previous","nw_state_corrupt"],ALL=[...COPY,META];
  const warn=(t,e)=>console.warn("nw:"+t,e&&e.name||"err");
  const ls={
    get:k=>{try{return localStorage.getItem(k)}catch(e){warn("store-get",e);return null}},
    set:(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){warn("store-set",e);return false}},
    del:k=>{try{localStorage.removeItem(k)}catch(e){warn("store-del",e)}}
  };
  const S={mode:"ls",failed:false,rev:0,sharded:false};
  let db=null,cache=Object.create(null),pending=new Map(),busy=false,idleCbs=[],stateCb=null,initP=null;

  const open=()=>new Promise((res,rej)=>{
    let done=false;const fin=(f,v)=>{if(!done){done=true;clearTimeout(tid);f(v)}};
    const tid=setTimeout(()=>fin(rej,new Error("timeout")),5000);
    if(typeof tid==="object"&&tid&&typeof tid.unref==="function")tid.unref();
    try{
      const r=indexedDB.open("neowell",1);
      r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains("kv"))r.result.createObjectStore("kv")};
      r.onsuccess=()=>{if(done){try{r.result&&r.result.close&&r.result.close()}catch(e){warn("store-close",e)}return}fin(res,r.result)};
      r.onerror=()=>fin(rej,r.error);r.onblocked=()=>fin(rej,new Error("blocked"));
    }catch(e){fin(rej,e)}
  });
  const readKeys=keys=>!keys.length?Promise.resolve(Object.create(null)):new Promise((res,rej)=>{
    let done=false,tx;const out=Object.create(null);
    const fail=e=>{if(!done){done=true;rej(e||new Error("idb-read"))}};
    try{
      tx=db.transaction("kv","readonly");const st=tx.objectStore("kv");
      for(const k of keys){const q=st.get(k);q.onsuccess=()=>{if(q.result&&typeof q.result.v==="string")out[k]=q.result}}
      tx.oncomplete=()=>{if(!done){done=true;res(out)}};
      tx.onerror=tx.onabort=()=>fail(tx.error);
    }catch(e){fail(e)}
  });
  const setFailed=f=>{if(S.failed!==f){S.failed=f;if(stateCb)stateCb(f)}};
  const idle=()=>{if(!busy&&(!pending.size||S.failed))for(const c of idleCbs.splice(0))c()};

  function flush(){
    if(busy||!pending.size||!db)return idle();
    busy=true;const batch=[...pending];pending.clear();
    let tx,settled=false;
    const fail=e=>{if(settled)return;settled=true;warn("store-flush",e);failBatch(batch)};
    try{
      tx=db.transaction("kv","readwrite",{durability:"strict"});
      const st=tx.objectStore("kv");
      for(const [k,rec] of batch)rec===null?st.delete(k):st.put(rec,k);
    }catch(e){return fail(e)}
    tx.oncomplete=()=>{if(settled)return;settled=true;busy=false;setFailed(false);flush()};
    tx.onabort=()=>fail(tx.error);
    tx.onerror=()=>fail(tx.error);
  }
  /* Not written: nothing is lost, the batch stays pending for the next write; a newer value queued meanwhile wins and is tried once. */
  function failBatch(batch){
    busy=false;const hadNew=pending.size>0;
    for(const [k,rec] of batch)if(!pending.has(k))pending.set(k,rec);
    setFailed(true);
    if(hadNew&&db)flush();else idle();
  }

  /* localStorage mode returns undefined at once, IndexedDB mode a promise. Never rejects: if IndexedDB cannot be opened it falls back to localStorage. */
  S.init=function(){
    if(typeof indexedDB==="undefined"||!indexedDB)return;
    if(initP)return initP;
    initP=open().then(async d=>{
      db=d;
      const recs=await readKeys(ALL);
      if(recs[META]){
        S.sharded=true;
        try{
          const m=JSON.parse(recs[META].v);
          if(!m||!Array.isArray(m.ids)||!m.ids.every(i=>typeof i==="string"&&i.length>0))throw new Error("bad-meta");
          const ids=[...new Set(m.ids)];
          Object.assign(recs,await readKeys(ids.map(i=>"m:"+i)));
          S.rev=Number.isInteger(m.rev)&&m.rev>=0?m.rev:0;S.ids=ids;
        }catch(e){warn("store-meta",e);S.shardError=true;S.ids=[]}
      }
      for(const k of Object.keys(recs))cache[k]=recs[k].v;
      S.mode="idb";
    }).catch(e=>{warn("store-open",e);try{if(db&&db.close)db.close()}catch(e2){warn("store-close",e2)}db=null;S.mode="ls";S.sharded=false;S.shardError=false;S.ids=[];cache=Object.create(null)});
    return initP;
  };
  /* {shard id: text}. putShards writes only the given shards plus m:meta in one transaction (all or nothing). */
  S.getShards=()=>{const o={};for(const i of S.ids||[]){const v=cache["m:"+i];if(v!=null)o[i]=v}return o};
  S.putShards=(map,ids)=>{
    const nextIds=[...new Set((Array.isArray(ids)?ids:[]).filter(i=>typeof i==="string"&&i.length>0))];
    const nextSet=new Set(nextIds);
    S.rev++;
    for(const [i,v] of Object.entries(map||{})){if(!nextSet.has(i))continue;const s=String(v);cache["m:"+i]=s;pending.set("m:"+i,{v:s,rev:S.rev})}
    for(const i of S.ids||[])if(!nextSet.has(i)){delete cache["m:"+i];pending.set("m:"+i,null)} // a shard that emptied (a month with no entries) is deleted
    S.ids=nextIds;S.sharded=true;S.shardError=false;
    const meta=JSON.stringify({v:2,rev:S.rev,ids:nextIds});cache[META]=meta;pending.set(META,{v:meta,rev:S.rev});
    if(S.mode!=="idb")return true;
    flush();return !S.failed;
  };
  /* Only the shards, m:meta and the two safety copies live in IndexedDB; every other key stays in localStorage. */
  S.get=k=>S.mode==="idb"&&ALL.includes(k)?(cache[k]!==undefined?cache[k]:null):ls.get(k);
  S.set=(k,v)=>{
    const s=String(v);
    if(S.mode!=="idb"||!ALL.includes(k))return ls.set(k,s);
    cache[k]=s;pending.set(k,{v:s,rev:S.rev});flush();return !S.failed;
  };
  S.del=k=>{
    if(S.mode!=="idb"||!ALL.includes(k)){ls.del(k);return}
    delete cache[k];pending.set(k,null);flush();
  };
  /* Resolves once pending writes are done (tests, before exit). */
  S.whenIdle=()=>new Promise(r=>{idleCbs.push(r);idle()});
  S.onState=f=>{stateCb=f};
  return S;
})();
if(typeof module!=="undefined")module.exports=Store;
