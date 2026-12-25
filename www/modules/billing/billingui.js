"use strict";
/* Zero-login Google Play Billing UI (NeoWell Plus): lets users support NeoWell or unlock Plus via Google Play with no account or login. */
const PB=()=>plugin("PlayBilling");
let pbItems=null,pbBusy=false,pbLastSync=0;

async function billingSync(force){
  const pb=PB();if(!pb?.status)return;
  const now=Date.now();if(!force&&now-pbLastSync<60000)return;
  pbLastSync=now;
  try{
    const r=await pb.status();
    if(r&&r.available){
      const next=r.active?BillingLib.clean(r.sku):"";
      if(next!==S.settings.plusSku){S.settings.plusSku=next;save();render()}
    }else{pbLastSync=0}
  }catch(e){pbLastSync=0;console.warn("billingSync",e)}
}

async function billingOpen(){
  const pb=PB();
  if(pb?.products&&!(pbItems&&pbItems.length)){
    try{const r=await pb.products();if(r?.available&&Array.isArray(r.items)&&r.items.length)pbItems=r.items}
    catch(e){console.warn("billingOpen",e)}
  }
  billingDraw();
}

function billingDraw(){
  const active=BillingLib.isPlus(S.settings),cur=BillingLib.planOf(S.settings.plusSku),native=!!PB();
  const plans=BillingLib.mergeProducts(pbItems),savePct=BillingLib.savingsPct(plans);
  const subOf=p=>{
    const parts=[];
    if(p.trialDays)parts.push(T`${p.trialDays} gün ücretsiz deneme`);
    if(p.kind==="yearly"&&savePct>=10)parts.push(T`%${savePct} tasarruf`);
    parts.push(T(p.sub));
    return parts.join(" · ");
  };
  const valueList=`<div class="card"><p class="m0 b7">${T("Veri ve uygulama")}</p><ul class="mut sm m0 mt-1 pl-4">${BillingLib.FREE_CORE.map(k=>`<li>${T(k)}</li>`).join("")}</ul><p class="hint m0 mt-2">${T("Google Play ile destek ol (giriş gerekmez)")}: ${BillingLib.PLUS_PERKS.map(x=>T(x.label)).join(" · ")}</p></div>`;
  const body=active
    ?`<div class="card"><p class="m0 b7 pc">${T("NeoWell Plus etkin")}</p><p class="hint m0 mt-1">${cur?T(cur.name):T("Google Play satın alması doğrulandı.")}</p></div>
      <p class="hint">${T("Hesap ya da giriş gerekmez; satın alman Google Play hesabınla yeni telefonunda da otomatik geri yüklenir.")}</p>
      ${valueList}
      ${cur&&cur.type==="subs"&&native?`<button class="btn ghost" data-pb="manage">${T("Google Play'de yönet")}</button>`:""}
      <button class="mt-2 btn ghost" data-pb="restore">${T("Satın almayı geri yükle")}</button>`
    :`<p class="mut">${T("Hesap yok, reklam yok, abonelik baskısı yok. Tüm temel sağlık, beslenme, antrenman ve şifreli yedek özellikleri sonsuza dek ücretsiz kalır.")}</p>
      <p class="hint">${T("Ödeme doğrudan Google Play üzerinden yapılır; giriş yapman gerekmez ve başka telefonda tek dokunuşla geri yüklenir.")}</p>
      ${valueList}
      ${native
        ?`<div class="card">${plans.map(p=>`<button class="prow" data-pb="buy:${p.sku}:${p.type}"${pbBusy?" disabled":""}><span class="grow"><b>${T(p.name)}</b><span class="sub">${subOf(p)}</span></span><span class="b7 pc nw">${p.price?esc(p.price):T("Seç")}</span></button>`).join("")}</div>
          <button class="mt-2 btn ghost" data-pb="restore"${pbBusy?" disabled":""}>${T("Satın almayı geri yükle")}</button>`
        :`<div class="card"><p class="m0 hint">${T("Google Play satın alma seçenekleri yalnızca Android uygulamasında görünür.")}</p></div>`}`;
  openSheet(`<h3>${T("NeoWell Plus")}</h3>${body}<button class="mt-2 lnk" data-pb="close">${T("Kapat")}</button>`);
}

async function billingBuy(sku,type){
  const pb=PB();if(!pb?.purchase||pbBusy)return;
  pbBusy=true;billingDraw();
  try{
    const r=await pb.purchase({sku,type});
    if(r&&r.ok){
      const cleanSku=BillingLib.clean(r.sku||sku);
      if(!cleanSku){
        console.warn("billingBuy: invalid sku",r.sku||sku);
        toast(T("Satın alma tamamlanamadı. Google Play bağlantını kontrol et."));
      }else{
        S.settings.plusSku=cleanSku;save();render();
        toast(T("NeoWell Plus etkinleştirildi. Teşekkürler!"));
        billingDraw();
      }
    }else if(r&&r.pending){
      toast(T("Ödemen onay bekliyor; Google Play onayladığında NeoWell Plus otomatik açılacak."));
    }else if(r&&!r.cancelled){
      toast(T("Satın alma tamamlanamadı. Google Play bağlantını kontrol et."));
    }
  }catch(e){console.warn("billingBuy",e);toast(T("Satın alma tamamlanamadı. Google Play bağlantını kontrol et."))}
  finally{pbBusy=false;if($("#sheet").classList.contains("on")&&$("[data-pb]"))billingDraw()}
}

async function billingRestore(){
  const pb=PB();if(!pb?.restore||pbBusy)return;
  pbBusy=true;billingDraw();
  try{
    const r=await pb.restore();
    if(r&&r.active&&BillingLib.clean(r.sku)){
      S.settings.plusSku=BillingLib.clean(r.sku);save();render();
      toast(T("Satın alman geri yüklendi"));
    }else{
      toast(T("Etkin Google Play satın alması bulunamadı"));
    }
  }catch(e){console.warn("billingRestore",e);toast(T("Google Play'e şu an ulaşılamadı"))}
  finally{pbBusy=false;if($("#sheet").classList.contains("on")&&$("[data-pb]"))billingDraw()}
}

document.addEventListener("click",ev=>{
  const b=ev.target.closest("[data-pb]");if(!b)return;
  const [act,sku,type]=b.dataset.pb.split(":");
  if(act==="open")billingOpen();
  else if(act==="buy")billingBuy(sku,type);
  else if(act==="restore")billingRestore();
  else if(act==="manage")PB()?.openSubscriptions?.().catch(e=>console.warn("openSubscriptions",e));
  else if(act==="close")closeSheet();
});
document.addEventListener("nw:boot",()=>{if(isNative())billingSync(true)});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&isNative())billingSync(false)});
