"use strict";
/* Password-protected backup: PBKDF2 (SHA-256) derives the key, AES-GCM encrypts and authenticates. Every encryption draws a fresh salt (so a fresh key) and a fresh IV. */
const BackupLib=(()=>{
  const ITER=600000,ITER_RANGE=[1e5,1e6],te=new TextEncoder(),td=new TextDecoder();
  const b64=u=>{let s="";for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
  const unb64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
  async function derive(pw,salt,iter){
    const m=await crypto.subtle.importKey("raw",te.encode(pw),"PBKDF2",false,["deriveKey"]);
    return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:iter,hash:"SHA-256"},m,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
  }
  async function encrypt(obj,pw){
    const pt=te.encode(JSON.stringify(obj)); // the data is frozen now; changes while the key derives do not enter the backup
    const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
    const ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},await derive(pw,salt,ITER),pt));
    return {neowell:1,enc:"aes-gcm-pbkdf2",iter:ITER,salt:b64(salt),iv:b64(iv),data:b64(ct)};
  }
  /* Throws "version" for a file made by a newer envelope format and "format" for an unknown one; any other error means a wrong password or changed data.
     The iteration count comes from the file, so it is bounded: a crafted file cannot stall the app. */
  async function decrypt(env,pw){
    if(env?.neowell>1)throw new Error("version");
    if(env?.neowell!==1||env?.enc!=="aes-gcm-pbkdf2"||!Number.isInteger(env.iter)||!(env.iter>=ITER_RANGE[0]&&env.iter<=ITER_RANGE[1]))throw new Error("format");
    const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(env.iv)},await derive(pw,unb64(env.salt),env.iter),unb64(env.data));
    return JSON.parse(td.decode(pt));
  }
  /* A shared file's envelope ({file:{name,mime,utf8,data}} inside the same AES-GCM box). AES-GCM cannot tell a wrong password from a changed file, so the shape is checked
     first: a file that fails wellFormed is damaged, one that passes and does not decrypt has the wrong password. */
  const B64=/^[A-Za-z0-9+/]*={0,2}$/,MIMES=["application/pdf","text/csv","application/json","text/plain","image/png"];
  const validIter=n=>Number.isInteger(n)&&n>=ITER_RANGE[0]&&n<=ITER_RANGE[1];
  const wellFormed=e=>!!e&&typeof e==="object"&&e.neowell===1&&e.enc==="aes-gcm-pbkdf2"&&validIter(e.iter)&&[["salt",16],["iv",12]].every(([k,n])=>typeof e[k]==="string"&&B64.test(e[k])&&e[k].length%4===0&&atob(e[k]).length===n)&&typeof e.data==="string"&&B64.test(e.data)&&e.data.length>=24;
  /* The file made safe to write (plain name under neowell-, known type); null when the decrypted object is not a shared file. */
  function sharedFile(p){
    const f=p&&p.file;
    if(!f||typeof f.data!=="string"||typeof f.name!=="string"||typeof f.utf8!=="boolean"||!f.utf8&&!B64.test(f.data))return null;
    const n=f.name.replace(/[^A-Za-z0-9._-]/g,"_").replace(/^\.+/,"").slice(-80);
    return {name:n.startsWith("neowell-")?n:"neowell-"+n,mime:MIMES.includes(f.mime)?f.mime:"application/octet-stream",utf8:f.utf8,data:f.data};
  }
  /* Automatic backup: the same format as the manual one under a separate prefix (pruning never touches manual "neowell-yedek-" files, which the user may have taken);
     the folder keeps the file just written (cur) and the newest KEEP-1 automatic files.
     cur is kept apart: when the phone clock is set back, the new file name sorts below the old ones and would be deleted. */
  const KEEP=4,NAME=/^neowell-oto-\d{4}-\d{2}-\d{2}\.json$/;
  const manualName=day=>`neowell-yedek-${day}.json`,autoName=day=>`neowell-oto-${day}.json`;
  const autoPrune=(names,cur)=>names.filter(n=>NAME.test(n)&&n!==cur).sort().slice(0,-(KEEP-1));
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
