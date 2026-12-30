"use strict";
/* Password-protected backup: PBKDF2 (SHA-256) derives the key, AES-GCM encrypts and authenticates. Every encryption draws a fresh salt (so a fresh key) and a fresh IV. */
const BackupLib=(()=>{
  const ITER=600000,ITER_RANGE=[1e5,1e6],MAX_DATA_B64=3e7,MAX_SHARED_DATA=2.5e7,te=new TextEncoder(),td=new TextDecoder();
  const B64=/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;
  const MIMES=["application/pdf","text/csv","application/json","text/plain","image/png"];
  const b64=u=>{const b=u instanceof Uint8Array?u:new Uint8Array(u||0);let s="";for(let i=0;i<b.length;i+=0x8000)s+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(s)};
  const unb64=t=>{
    if(typeof t!=="string")throw new Error("format");
    const s=t.trim();
    if(!B64.test(s))throw new Error("format");
    const bin=atob(s),out=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);
    return out;
  };
  const b64Bytes=s=>typeof s==="string"&&s.length<=MAX_DATA_B64&&B64.test(s)?(s.length*3/4)-(s.endsWith("==")?2:s.endsWith("=")?1:0):-1;
  const validIter=n=>Number.isInteger(n)&&n>=ITER_RANGE[0]&&n<=ITER_RANGE[1];
  /* A shared file's envelope ({file:{name,mime,utf8,data}} inside the same AES-GCM box). AES-GCM cannot tell a wrong password from a changed file, so the shape is checked
     first: a file that fails wellFormed is damaged, one that passes and does not decrypt has the wrong password. */
  const wellFormed=e=>!!e&&typeof e==="object"&&!Array.isArray(e)&&e.neowell===1&&e.enc==="aes-gcm-pbkdf2"&&validIter(e.iter)&&b64Bytes(e.salt)===16&&b64Bytes(e.iv)===12&&b64Bytes(e.data)>=18;
  async function derive(pw,salt,iter){
    const m=await crypto.subtle.importKey("raw",te.encode(pw),"PBKDF2",false,["deriveKey"]);
    return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:iter,hash:"SHA-256"},m,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
  }
  async function encrypt(obj,pw){
    if(typeof pw!=="string"||!pw.length)throw new Error("password");
    const json=JSON.stringify(obj);
    if(typeof json!=="string")throw new Error("payload");
    const pt=te.encode(json); // the data is frozen now; changes while the key derives do not enter the backup
    const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
    const ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},await derive(pw,salt,ITER),pt));
    return {neowell:1,enc:"aes-gcm-pbkdf2",iter:ITER,salt:b64(salt),iv:b64(iv),data:b64(ct)};
  }
  /* Throws "version" for a file made by a newer envelope format and "format" for an unknown one; any other error means a wrong password or changed data.
     The iteration count comes from the file, so it is bounded: a crafted file cannot stall the app. */
  async function decrypt(env,pw){
    if(typeof env?.neowell==="number"&&env.neowell>1)throw new Error("version");
    if(!wellFormed(env))throw new Error("format");
    if(typeof pw!=="string")throw new Error("password");
    const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(env.iv)},await derive(pw,unb64(env.salt),env.iter),unb64(env.data));
    return JSON.parse(td.decode(pt));
  }
  /* The file made safe to write (plain name under neowell-, known type); null when the decrypted object is not a shared file. */
  function sharedFile(p){
    const f=p&&typeof p==="object"?p.file:null;
    if(!f||typeof f!=="object"||typeof f.data!=="string"||f.data.length>MAX_SHARED_DATA||typeof f.name!=="string"||typeof f.utf8!=="boolean"||(!f.utf8&&b64Bytes(f.data)<0))return null;
    const raw=f.name.replace(/[^A-Za-z0-9._-]/g,"_").replace(/\.{2,}/g,"_").replace(/^[._-]+|[._-]+$/g,"").slice(-80);
    if(!raw)return null;
    return {name:raw.startsWith("neowell-")?raw:"neowell-"+raw,mime:MIMES.includes(f.mime)?f.mime:"application/octet-stream",utf8:f.utf8,data:f.data};
  }
  /* Automatic backup: the same format as the manual one under a separate prefix (pruning never touches manual "neowell-yedek-" files, which the user may have taken);
     the folder keeps the file just written (cur) and the newest KEEP-1 automatic files.
     cur is kept apart: when the phone clock is set back, the new file name sorts below the old ones and would be deleted. */
  const KEEP=4,NAME=/^neowell-oto-\d{4}-\d{2}-\d{2}\.json$/,DAY_RE=/^\d{4}-\d{2}-\d{2}$/;
  const safeDay=day=>typeof day==="string"&&DAY_RE.test(day)?day:"0000-00-00";
  const manualName=day=>`neowell-yedek-${safeDay(day)}.json`,autoName=day=>`neowell-oto-${safeDay(day)}.json`;
  const autoPrune=(names,cur)=>[...new Set((Array.isArray(names)?names:[]).filter(n=>typeof n==="string"&&NAME.test(n)&&n!==cur))].sort().slice(0,-(KEEP-1));
  const autoDue=(last,today)=>{const d=(Date.parse(today)-Date.parse(last))/864e5;return !(d>=0&&d<7)}; // a clock set back (last date in the future) also triggers a backup
  /* Backup password rule (only where a new password is typed; stored passwords and restore are not checked): at least 10 characters; digits only, one repeated character
     and common passwords (after trailing digits or symbols are stripped) are rejected. Returns "" when fine. */
  const MINPW=10,COMMON=["password","parola","sifre","qwerty","qwertyuiop","abcdefgh","abcdefghij","neowell","iloveyou","welcome","admin","letmein","istanbul","ankara","galatasaray","fenerbahce","besiktas","trabzonspor","merhaba","bismillah"];
  const hasLongSeq=t=>{let up=1,dn=1;for(let i=1;i<t.length;i++){const d=t.charCodeAt(i)-t.charCodeAt(i-1);up=d===1?up+1:1;dn=d===-1?dn+1:1;if(up>=6||dn>=6)return true}return false};
  const pwCheck=pw=>{
    const s=String(pw==null?"":pw).trim();
    if(s.length<MINPW)return `Parola en az ${MINPW} karakter olmalı`;
    const low=s.toLowerCase(),base=low.replace(/^[\d\W_]+|[\d\W_]+$/g,"");
    if(/^\d+$/.test(s)||/^(.)\1+$/.test(s)||hasLongSeq(low)||COMMON.includes(low.replace(/[\d\W_]+$/,""))||COMMON.includes(base))return "Bu parola çok kolay tahmin edilir. Harf ve rakam karıştır ya da birkaç kelime yaz";
    return "";
  };
  return {b64,unb64,encrypt,decrypt,wellFormed,sharedFile,pwCheck,MINPW,manualName,autoName,autoPrune,autoDue};
})();
if(typeof module!=="undefined")module.exports=BackupLib;
