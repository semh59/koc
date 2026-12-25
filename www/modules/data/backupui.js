"use strict";
/* Sending the backup through the share sheet (Google Drive included): no account to link, the data is encrypted with a password.
   The password can optionally be stored, encrypted with this phone's Keystore vault only. */
const BKPW_LS="nw_bkpw_enc";
const BF=()=>plugin("BackupFolder");
/* The one backup payload: settings and data, encrypted with the password into a JSON string. */
const backupJson=async pw=>JSON.stringify(await BackupLib.encrypt({S:structuredClone(S),at:dayKey(),app:appVer},pw));
const BK_PHOTOS="Fotoğraflar yedeğe girmez; yeni telefona ayrıca taşı.";
const BK_SENT="Yedek paylaşıldı. Ulaştığını denetle: dosyayı yeni telefonda Geri yükle > Yalnız denetle ile sına";
const BK_MAX=2e7;
/* The share sheet closing is not proof of arrival, so the date says "shared" and asks for a check. */
const bkLast=()=>{const lb=S.settings.lastBackup;return lb?T`Son yedek: ${fd(lb)} (paylaşıldı, ulaştığını denetle)`:T("Hiç yedek alınmadı")};
const bkTooBig=f=>f.size>BK_MAX&&(toast(T("Dosya 20 MB'tan büyük, bir NeoWell yedeği olmayabilir")),true);
async function bkRemembered(){
  const kv=KV(),e=lsGet(BKPW_LS);
  if(!kv||!e)return null;
  try{return (await kv.decrypt({data:e})).text||null}catch(e){console.warn("nw:bk-remembered",e?.name||"err");return null}
}
async function bkRemember(pw){
  const kv=KV();if(!kv)return false;
  try{lsSet(BKPW_LS,(await kv.encrypt({text:pw})).data);return true}catch(e){console.warn("nw:bk-remember",e?.name||"err");return false}
}
/* A new password from two fields: the password and, when it is unusable, the warning to show. */
function bkNewPw(first,again){
  const pw=$("#"+first).value,bad=BackupLib.pwCheck(pw);
  return {pw,bad:bad?(pw.length<BackupLib.MINPW?T`Parola en az ${BackupLib.MINPW} karakter olmalı`:T(bad)):(pw!==$("#"+again).value?T("Parolalar aynı değil"):"")};
}
async function sheetDrive(){
  const rem=await bkRemembered(),native=!!KV();
  openSheet(`<h3>${T("Yedeği Drive'a gönder")}</h3>
  <p class="m0 mb-3 mut sm">${T("Verilerin parolayla şifrelenir; paylaşım ekranında Drive'ı ya da istediğin yeri seçersin.")} ${helpBtn("bkh",T("Yedek"))}</p>
  ${helpBox("bkh",`${T("Hesap bağlamak gerekmez.")} ${bkLast()}. ${T(BK_PHOTOS)} ${rem?"":T("Eski yedeklerinle aynı parolayı kullan; parola değişirse eski dosyalar eski parolayla açılır.")} ${T("Geri yüklemek için: Ayarlar > Veri ve yedek > Yedekten geri yükle (dosyayı Drive'dan seçebilirsin).")}`)}
  ${rem?`<p>${T("Parola bu telefonda saklı.")}</p><button class="btn" data-bk="send">${T("Şimdi gönder")}</button><button class="mt-2 btn ghost" data-bk="forget">${T("Parolayı unut")}</button>`
  :`<input class="in" id="bkp1" type="password" placeholder="${T`Parola (en az ${BackupLib.MINPW} karakter)`}" autocomplete="new-password"><input class="in" id="bkp2" type="password" placeholder="${T("Parolayı tekrar yaz")}" autocomplete="new-password">
  ${native?swRow('id="bkrem"',true,T("Parolayı bu telefonda sakla (Keystore ile şifreli)")):""}
  <div class="hint" id="bkw" role="alert"></div><button class="btn" data-bk="send">${T("Şifrele ve gönder")}</button>`}
  <p class="hint">${T("Parolayı unutursan yedeğini kimse açamaz; güvenli bir yere yaz.")}</p>
  <button class="mt-2 btn ghost" data-bk="close">${T("Vazgeç")}</button>`);
}
async function bkSend(){
  let pw=await bkRemembered(),fresh=false;
  if(pw==null){
    const n=bkNewPw("bkp1","bkp2");if(n.bad)return ferr("bkw",n.bad);
    pw=n.pw;fresh=true;
  }
  let text;
  try{text=await backupJson(pw)}catch(e){return toast(T("Yedek hazırlanamadı"))}
  const remember=fresh&&$("#bkrem")?.checked;
  if(!await shareFile(BackupLib.manualName(dayKey()),T("NeoWell yedeği"),"application/json",text,true))return;
  const remOk=remember?await bkRemember(pw):true;
  markBackup();closeSheet();render();scheduleReminders().then(setNotif);
  toast(remOk?T(BK_SENT):`${T(BK_SENT)} (${T("Parola bu telefonda saklanamadı")})`);
}
document.addEventListener("click",ev=>{
  const el=ev.target.closest("[data-bk]");if(!el)return;
  const a=el.dataset.bk;
  if(a==="send")bkSend();
  else if(a==="forget")confirmSheet({title:T("Parola unutulsun mu?"),body:`${T("Parola bu telefondan silinir")}${S.settings.autoBk?T(" ve otomatik yedek kapanır"):""}. ${T("Yedeklerinin parolası değişmez; parolayı yazdığından emin ol, yoksa yedekler açılamaz.")}`,ok:T("Unut"),danger:true}).then(ok=>{
    if(!ok)return;
    lsDel(BKPW_LS);if(S.settings.autoBk){abOff();toast(T("Parola unutuldu, otomatik yedek de kapatıldı"))}sheetDrive();
  });
  else if(a==="close")closeSheet();

});

/* Automatic backup: when the app opens or the tab returns and the last automatic backup is older than 7 days, the same encrypted format is written to the chosen folder.
   There is no background job: the data lives in the WebView and the native side cannot read it. The password is stored Keystore-encrypted, as for the Drive backup;
   a key that lived only in the Keystore would make the backup unreadable after losing the phone, while the password also opens it on a new phone. */
let abErr="",abName="",abBusy=false;
function abHtml(){
  if(!BF())return "";
  const st=S.settings;
  return `<div class="card">${swRow('data-ab="toggle"',st.autoBk,T("<b>Otomatik yedek</b>"))}
  <p class="hint">${st.autoBk?T`Klasör: ${esc(abName||T("seçili"))}. `+(st.lastAutoBk?T`Son otomatik yedek: ${fd(st.lastAutoBk)}.`:T("İlk yedek birazdan yazılır."))+" ":T("Seçtiğin klasöre haftada bir şifreli yedek yazar, en son 4 otomatik yedeği tutar. ")}${T("Arka planda çalışmaz: uygulamayı en az haftada bir açtığında yedek alınır.")}</p>
  ${abErr?`<p class="status" role="alert"><b>${T("Otomatik yedek alınamadı.")}</b> ${esc(abErr)}</p><div class="btns"><button class="btn ghost" data-ab="setup">${T("Klasörü yeniden seç")}</button><button class="btn ghost" data-ab="off">${T("Otomatik yedeği kapat")}</button></div>`:""}</div>`;
}
async function abSetup(){
  if(!KV())return toast(T("Bu telefonda parola güvenle saklanamıyor, otomatik yedek kullanılamaz"));
  const rem=await bkRemembered();
  openSheet(`<h3>${T("Otomatik yedek")}</h3>
  <p class="m0 mb-3 mut sm">${T("Uygulamayı açtığında son yedek 7 günden eskiyse seçtiğin klasöre şifreli yedek yazılır.")} ${helpBtn("abh",T("Otomatik yedek"))}</p>
  ${helpBox("abh",T("Dosya adı neowell-oto-… ile başlar, en son 4 otomatik yedek kalır; elle aldığın yedeklere dokunulmaz. Uygulamayı en az haftada bir aç."))}
  ${rem?`<p>${T("Yedek parolası bu telefonda saklı, o kullanılır.")}</p>`:`<input class="in" id="abp1" type="password" placeholder="${T`Yedek parolası (en az ${BackupLib.MINPW} karakter)`}" autocomplete="new-password"><input class="in" id="abp2" type="password" placeholder="${T("Parolayı tekrar yaz")}" autocomplete="new-password">`}
  <p class="hint">${T("Parolayı unutursan yedeğini kimse açamaz; güvenli bir yere yaz.")} ${helpBtn("abh2",T("Telefon değişirse"))}</p>
  ${helpBox("abh2",`${T("Telefon değişirse dosyaları yeni telefona taşı ve Yedekten geri yükle ile bu parolayla aç.")} ${T(BK_PHOTOS)}`)}
  <div class="hint" id="abw" role="alert"></div><button class="btn" data-ab="pick">${T("Klasör seç ve aç")}</button><button class="mt-2 btn ghost" data-bk="close">${T("Vazgeç")}</button>`);
}
async function abPick(){
  let pw=null;
  if($("#abp1")){
    const n=bkNewPw("abp1","abp2");if(n.bad)return ferr("abw",n.bad);
    pw=n.pw;
  }
  let r;
  try{r=await BF().pick()}catch(e){return ferr("abw",/cancel/i.test(e?.message||"")?T("Klasör seçilmedi"):T("Klasör izni alınamadı"))}
  if(pw!=null&&!await bkRemember(pw))return ferr("abw",T("Parola bu telefonda saklanamadı"));
  Object.assign(S.settings,{autoBk:true,lastAutoBk:""});abName=r.name||"";abErr="";save();closeSheet();render();
  toast(T("Otomatik yedek açık"));abRun();
}
async function abOff(){
  S.settings.autoBk=false;abErr="";save();
  try{await BF().clear()}catch(e){console.warn("nw:ab-clear",e?.name||"err")}
}
async function abBoot(){
  if(!S.settings.autoBk||!BF())return;
  try{abName=(await BF().status()).name||""}catch(e){console.warn("nw:ab-status",e?.name||"err")}
  abRun();
}
async function abRun(){
  const st=S.settings,bf=BF();
  if(!st.autoBk||!bf||abBusy||!BackupLib.autoDue(st.lastAutoBk,dayKey()))return;
  abBusy=true;
  const hadErr=!!abErr;
  try{
    const pw=await bkRemembered();
    if(!pw)throw new Error("no-password");
    const name=BackupLib.autoName(dayKey()),r=await bf.write({name,data:await backupJson(pw)});
    const old=BackupLib.autoPrune(r.names||[],name);
    if(old.length)await bf.remove({names:old}).catch(e=>console.warn("nw:ab-prune",e?.name||"err"));
    abErr="";
    st.lastAutoBk=dayKey();markBackup(true);
  }catch(e){
    console.warn("nw:ab-run",e?.name||"err");
    abErr=T(e.message==="no-password"?"Yedek parolası bu telefonda bulunamadı.":"Klasöre yazılamadı. Klasör silinmiş ya da izni kaldırılmış olabilir.");
    if(!hadErr)toast(T("Otomatik yedek alınamadı. Ayarlar > Veri ve yedek'ten yeniden kurabilir ya da kapatabilirsin"));
  }
  abBusy=false;render();
}
document.addEventListener("click",ev=>{
  const el=ev.target.closest("[data-ab]");if(!el)return;
  const a=el.dataset.ab;
  if(a==="toggle"){if(el.checked){el.checked=false;abSetup()}else{abOff().then(render);toast(T("Otomatik yedek kapatıldı. Klasördeki dosyalar duruyor"))}}
  else if(a==="setup")abSetup();
  else if(a==="off"){abOff().then(render);toast(T("Otomatik yedek kapatıldı"))}
  else if(a==="pick")abPick();
});
