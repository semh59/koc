"use strict";
/* Photo text reading UI: nutrition label and lab report. Reading runs on the phone (ML Kit); the photo is sent nowhere.
   Works with S, save, toast, openSheet, closeSheet, esc, dayKey, sheetPortion, Nutrition, MYFOODS_MAX from the main shell. */
let labelWarned=false,labelMeta=null;
/* A scanned barcode that Open Food Facts does not know: the next label saved from a photo is stored under it, so the next scan finds it on the phone. Cleared whenever a sheet closes; photo reading hands it over. */
let pendingBarcode="";
const setPendingBarcode=c=>{pendingBarcode=c||""};

const ocrBtn=(kind,label)=>plugin("Ocr")?`<button class="mb-2 btn ghost" data-ocr="choose:${kind}">${label}</button>`:"";
function ocrChoose(kind){
  const tip=T(kind==="label"?"Etiketteki besin değerleri tablosunu düz tut, iyi ışıkta çek. Tablo çerçeveyi doldursun, parlama olmasın.":"Raporu düz bir zemine koy, sayfanın tamamı ve yazılar net görünsün. Çok sayfa varsa her sayfayı ayrı oku.");
  openSheet(`<h3>${T(kind==="label"?"Etiket oku":"Tahlil fotoğrafı")}</h3><p class="mut sm">${tip} ${T("Yazı telefonda okunur, fotoğraf hiçbir yere gönderilmez.")}</p>
  <button class="mb-2 btn" data-ocr="cam:${kind}">${Icons.svg("camera")} ${T("Fotoğraf çek")}</button><button class="btn ghost" data-ocr="gal:${kind}">${Icons.svg("image")} ${T("Galeriden seç")}</button><button class="mt-2 btn ghost" data-ocr="close">${T("Vazgeç")}</button>`);
}
// Must be called synchronously inside the tap handler (the browser requires a user gesture).
function ocrPick(capture,kind){
  const i=document.createElement("input");i.type="file";i.accept="image/*";if(capture)i.setAttribute("capture","environment");i.hidden=true;
  i.addEventListener("change",()=>{const f=i.files?.[0];i.remove();if(f)ocrRun(kind,f)});
  document.body.appendChild(i);i.click();
}
// Returns the photo as base64 JPEG, longest side at most 1800 px.
async function ocrImage(file){
  let bmp;
  try{bmp=await createImageBitmap(file,{imageOrientation:"from-image"})}catch{bmp=await createImageBitmap(file)} // older WebViews reject the options argument
  const sc=Math.min(1,1800/Math.max(bmp.width,bmp.height)),c=document.createElement("canvas");
  c.width=Math.max(1,Math.round(bmp.width*sc));c.height=Math.max(1,Math.round(bmp.height*sc));
  c.getContext("2d").drawImage(bmp,0,0,c.width,c.height);
  return c.toDataURL("image/jpeg",0.9).split(",")[1];
}
async function ocrRun(kind,file){
  const P=plugin("Ocr");if(!P)return toast(T("Yazı okuma yalnızca telefondaki uygulamada çalışır"));
  if(file.size>30e6)return toast(T("Fotoğraf çok büyük"));
  const bar=pendingBarcode;closeSheet();setPendingBarcode(bar);toast(T("Yazı okunuyor…"));
  let lines;
  try{lines=LabLib.ocrToLines(await P.recognize({image:await ocrImage(file)}))}
  catch{return toast(T("Fotoğraf okunamadı, daha net çekip tekrar dene"))}
  document.getElementById("toast").classList.remove("on");
  if(!lines.length)return openSheet(`<h3>${T("Yazı bulunamadı")}</h3><p class="mut">${T("Fotoğrafta okunabilir yazı yok. Daha yakından, düz ve aydınlık çekip tekrar dene.")}</p>${ocrBtn(kind,Icons.svg("camera")+" "+T("Tekrar dene"))}<button class="btn ghost" data-ocr="close">${T("Kapat")}</button>`);
  if(kind==="labs"){
    const parsed=LabLib.parseLines(lines,dayKey());
    if(!parsed.rows.length)return openSheet(`<h3>${T("Sonuç bulunamadı")}</h3><p class="mut">${T("Fotoğraftaki yazıdan tahlil satırı çıkaramadım. Daha net çekip tekrar dene ya da değerleri elle ekle.")}</p>${ocrBtn("labs",Icons.svg("camera")+" "+T("Tekrar dene"))}<button class="btn ghost" data-lab="add">${Icons.svg("plus")} ${T("Elle ekle")}</button>`);
    return labReview(parsed,false);
  }
  labelReview(LabelLib.parse(lines));
}

const labelNum=v=>v==null?"":String(Number(v.toFixed(1))).replace(".",",");
// [field, label, unit, maximum per 100 g]. The first four fill the main grid, the rest the extra row.
const KCAL_MAX=900;
const LABEL_FIELDS=[["k","Kalori","kcal",KCAL_MAX],["p","Protein","g",100],["c","Karbonhidrat","g",100],["f","Yağ","g",100],["fb","Lif","g",100],["sg","Şeker","g",100],["na","Sodyum","mg",40000]];
function labelReview(r){
  labelWarned=false;
  labelMeta={basis:r.basis||"100g",servingG:r.servingG||0,servingUnit:r.servingUnit||"g"};
  const f=r.food,miss=LABEL_FIELDS.slice(0,4).filter(([k])=>f[k]==null).map(x=>T(x[1]).toLocaleLowerCase(T.locale()));
  const inp=(k,ph)=>`<input class="in num" id="e${k}" value="${labelNum(f[k])}" placeholder="${ph}" inputmode="decimal" autocomplete="off">`;
  const badServing=labelMeta.basis==="serving"&&!(labelMeta.servingG>0);
  const basisNote=badServing?T("Porsiyon gramajı okunamadı — 100 g değerlerini elle kontrol et."):labelMeta.basis==="serving"&&labelMeta.servingG>0?T`${labelMeta.servingG} ${labelMeta.servingUnit} porsiyon etiketi 100 g değerine çevrildi.`:T("100 g başına değerler.");
  openSheet(`<h3>${T("Etiketten okunan")}</h3><input class="in" id="en" aria-label="${T("Ürünün adı")}" placeholder="${T("Ürünün adı (zorunlu)")}" autocomplete="off" autofocus>
  <div class="mb-2 mut sm">${basisNote} ${miss.length?T`Okunamayan: ${miss.join(", ")}. Etiketten bakıp yaz.`:T("Etiketle karşılaştırıp kontrol et.")}</div>
  <div class="g2">${LABEL_FIELDS.slice(0,4).map(([k,n,u])=>`<div><label class="lbl" for="e${k}">${T(n)} (${u})</label>${inp(k,u)}</div>`).join("")}</div>
  <div class="g3 mt-2">${LABEL_FIELDS.slice(4).map(([k,n,u])=>`<div><label class="lbl" for="e${k}">${T(n)}</label>${inp(k,u)}</div>`).join("")}</div>
  <div class="hint" id="ewarn" role="alert">${badServing?esc(basisNote):""}</div><button class="btn" data-ocr="esave">${T("Kaydet ve ekle")}</button><button class="mt-2 btn ghost" data-ocr="close">${T("Vazgeç")}</button>`);
}
function labelSave(){
  const g=id=>document.getElementById(id)?.value.trim()??"",name=g("en").slice(0,60);
  if(!name)return toast(T("Ürünün adını yaz"));
  const f={};
  for(const [k] of LABEL_FIELDS){
    const s=g("e"+k);if(s==="")continue;
    f[k]=LabLib.toNum(s.replace(/^[<>]\s*/,""));
    if(f[k]==null)return toast(T("Sayı olarak yaz, örneğin 8,5"));
  }
  if(f.k==null)return toast(T("Kalori gerekli: etiketteki 100 g başına kcal değerini yaz"));
  const ew=document.getElementById("ewarn");
  if(f.sg!=null&&f.c!=null&&f.sg>f.c+0.5){ew.textContent=T("Şeker, karbonhidrattan büyük olamaz: değerleri etiketle karşılaştır ya da şeker kutusunu boş bırak.");return}
  const big=LABEL_FIELDS.slice(1).find(([k,,,max])=>f[k]!=null&&!(f[k]>=0&&f[k]<=max));
  if(big){ew.textContent=T`${big[1]} değeri 100 g için makul değil (0-${big[3].toLocaleString(T.locale())} ${big[2]}).`;return}
  const c=LabelLib.check(name,f);
  if(c.status==="bad"&&!labelWarned){
    labelWarned=true;ew.textContent=T`${T(c.why)}. Fotoğraf yanlış okunmuş olabilir: değerleri etiketle karşılaştır. Doğruysa tekrar Kaydet'e dokun.`;return;
  }
  if(!(f.k>=0&&f.k<=KCAL_MAX))return toast(T("Kalori 100 g için 0-900 olmalı"));
  const units=labelMeta&&labelMeta.servingG>0&&labelMeta.servingG!==100?[[`${labelMeta.servingG} ${labelMeta.servingUnit||"g"}`,labelMeta.servingG],["100 g",100]]:[["100 g",100]];
  const food={n:name,u:units};
  for(const [k] of LABEL_FIELDS)if(f[k]!=null)food[k]=Math.round(f[k]*10)/10;
  if(pendingBarcode)food.b=pendingBarcode;
  if(!Nutrition.putMy(food))return toast(T`Besin listesi dolu (en çok ${MYFOODS_MAX})`);
  const saved=Nutrition._lastSaved||food,bar=pendingBarcode;pendingBarcode="";
  save();
  const i=Number.isInteger(Nutrition._lastIdx)&&S.myFoods[Nutrition._lastIdx]===saved?Nutrition._lastIdx:S.myFoods.findIndex(m=>bar?m.b===bar:(m===saved||(!m.b&&tr(m.n)===tr(saved.n))));
  closeSheet();if(i>=0)sheetPortion(i);
}

document.addEventListener("click",ev=>{
  const el=ev.target.closest("[data-ocr]");if(!el)return;
  const [a,arg]=el.dataset.ocr.split(/:(.*)/s);
  if(a==="choose")ocrChoose(arg);
  else if(a==="cam")ocrPick(true,arg);
  else if(a==="gal")ocrPick(false,arg);
  else if(a==="esave")labelSave();
  else if(a==="close"){pendingBarcode="";closeSheet()}
});

/* Once per device: draw text on a canvas and have ML Kit read it. The result goes to the console, where the smoke test reads it. */
async function ocrSelfTest(){
  const P=plugin("Ocr");
  if(!P||window.__noSelfTest)return;
  try{if(localStorage.getItem("nw_ocrok"))return}catch(e){console.warn("nw:ocr-selftest-read",e?.name||"err")}
  try{
    const c=document.createElement("canvas");c.width=900;c.height=220;
    const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,900,220);x.fillStyle="#000";x.font="bold 80px sans-serif";x.textBaseline="middle";x.fillText("Enerji 440 kcal",40,110);
    const r=await P.recognize({image:c.toDataURL("image/jpeg",0.95).split(",")[1]});
    const txt=(r.lines||[]).map(l=>l.t).join(" ");
    if(/440/.test(txt)){console.log("NW-OCR ok");try{localStorage.setItem("nw_ocrok","1")}catch(e){console.warn("nw:ocr-selftest-write",e?.name||"err")}}
    else console.log("NW-OCR hata okunan="+txt);
  }catch(e){console.log("NW-OCR hata "+(e&&e.message||e))}
}
setTimeout(ocrSelfTest,6000);
