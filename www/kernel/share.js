"use strict";
/* File sharing used across the app (backup, CSV, reports) and the canvas-to-PDF helper for report pages. */

const safeShareName=n=>{
  const s=String(n||"neowell-dosya").replace(/[\u0000-\u001f\u007f\\/]+/g,"_").replace(/[^A-Za-z0-9._-]/g,"_").replace(/\.{2,}/g,"_").replace(/^[._-]+|[._-]+$/g,"").slice(-100);
  return s||"neowell-dosya";
};
/* Draws `count` pages (draw(ctx,pageIndex)) on canvases and puts them in a PDF as JPEGs. */
function canvasPdf(count,draw){
  const n=Math.max(0,Math.min(200,count|0));
  return LabLib.buildPdf(Array.from({length:n},(_,i)=>{
    const c=document.createElement("canvas");c.width=LabLib.RW;c.height=LabLib.RH;
    draw(c.getContext("2d"),i);
    const raw=c.toDataURL("image/jpeg",0.85).split(",")[1]||"";
    c.width=c.height=0;
    return {data:BackupLib.unb64(raw),w:LabLib.RW,h:LabLib.RH};
  }));
}
/* Files written to the cache for sharing (backup, report, CSV) must not stay after the share: the target app may read the file late, so they are not removed
   right away but before the next write and at every start. Even an encrypted backup file does not need to sit on the phone. */
async function cacheClean(){
  const fs=plugin("Filesystem");if(!fs)return;
  try{const r=await fs.readdir({path:"",directory:"CACHE"});for(const f of r.files||[]){const n=f.name||f;if(/^neowell-.+\.(?:enc\.)?(json|pdf|csv|txt|zip|png)$/.test(n))await fs.deleteFile({path:n,directory:"CACHE"}).catch(e=>console.warn("nw:cache-del",e&&e.name||"err"))}}catch(e){console.warn("nw:cache-clean",e&&e.name||"err")}
}
/* Hands the file to the share sheet (on the phone) or downloads it (in a browser). data: text when utf8 is true, base64 otherwise.
   Returns whether the file was handed over; a cancelled share is silent, a failed one shows a toast. */
async function shareFile(name,title,mime,data,utf8){
  const safeName=safeShareName(name);
  const fs=plugin("Filesystem"),sh=plugin("Share");
  if(fs&&sh){
    try{await cacheClean();const f=await fs.writeFile(utf8?{path:safeName,data,directory:"CACHE",encoding:"utf8"}:{path:safeName,data,directory:"CACHE"});await sh.share({title,files:[f.uri]});return true}
    catch(e){console.warn("nw:share-native",e&&e.name||"err");if(!/cancel/i.test(e?.message||""))toast(T("Paylaşılamadı"));return false}
  }
  try{
    const url=URL.createObjectURL(new Blob([utf8?String(data??""):BackupLib.unb64(data)],{type:mime||"application/octet-stream"}));
    const a=document.createElement("a");a.href=url;a.download=safeName;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>{try{URL.revokeObjectURL(url)}catch(e){console.warn("nw:share-revoke",e&&e.name||"err")}},6e4);
    return true;
  }catch(e){console.warn("nw:share-dl",e&&e.name||"err");toast(T("Paylaşılamadı"));return false}
}
/* Password-sealed share: the file goes into the backup's AES-GCM/PBKDF2 envelope ({file:{name,mime,utf8,data}}) and is shared as <name>.enc.json. */
function askSharePw(){
  return new Promise(res=>{
    openSheet(`<h3>${T("Dosyayı parolayla şifrele")}</h3><p class="mut sm">${T("Yedek parolanı yaz ya da yeni bir parola seç. Dosya yalnız bu parolayla açılır; parolayı unutursan kurtarma yolu yoktur.")}</p>
    <input class="in" id="shp1" type="password" placeholder="${T`Parola (en az ${BackupLib.MINPW} karakter)`}" autocomplete="new-password"><input class="in" id="shp2" type="password" placeholder="${T("Parolayı tekrar yaz")}" autocomplete="new-password">
    <div class="hint" id="shw" role="alert"></div><div class="two"><button class="btn" data-shp="ok">${T("Şifrele ve paylaş")}</button><button class="btn ghost" data-shp="no">${T("Vazgeç")}</button></div>`);
    sheetEnd=res;
  });
}
document.addEventListener("click",ev=>{
  const b=ev.target.closest("[data-shp]");if(!b)return;
  const pw=$("#shp1")?.value||"",pw2=$("#shp2")?.value||"",why=BackupLib.pwCheck(pw);
  const bad=b.dataset.shp==="ok"&&(why?(pw.trim().length<BackupLib.MINPW?T`Parola en az ${BackupLib.MINPW} karakter olmalı`:T(why)):(pw!==pw2?T("Parolalar aynı değil"):""));
  if(bad)return ferr("shw",bad);
  sheetDone(b.dataset.shp==="ok"?pw:false);closeSheet();
});
async function shareFileSealed(name,title,mime,data,utf8){
  const safeName=safeShareName(name);
  const pw=await askSharePw();if(!pw)return false;
  let env;try{env=await BackupLib.encrypt({file:{name:safeName,mime,utf8:!!utf8,data}},pw)}catch(e){console.warn("nw:share-seal",e&&e.name||"err");toast(T("Dosya şifrelenemedi"));return false}
  return shareFile(safeName+".enc.json",title,"application/json",JSON.stringify(env),true);
}
/* "Parolayla şifrele" in Raporlar ve dışa aktarma (settings.sealOut) seals every report, table and list that leaves the phone, not only the ones with their own switch. */
const shareOut=(sealed,...a)=>(sealed||S?.settings?.sealOut?shareFileSealed:shareFile)(...a);
const sharePdf=(pdf,name,title,sealed)=>shareOut(sealed,name,title,"application/pdf",BackupLib.b64(pdf));
document.addEventListener("nw:boot",cacheClean);
