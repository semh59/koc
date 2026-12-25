"use strict";
/* Pure logic for zero-login Google Play Billing (NeoWell Plus).
   Entitlements come from Google Play BillingClient on Android and are cached locally for offline use. */
const BillingLib=(()=>{
  const PLANS=[
    {sku:"neowell_plus_lifetime",type:"inapp",kind:"lifetime",name:"Ömür boyu (tek seferlik)",sub:"Tek ödeme, yenileme yok"},
    {sku:"neowell_plus_yearly",type:"subs",kind:"yearly",name:"Yıllık destek",sub:"Play Store üzerinden, istediğin zaman durdur"},
    {sku:"neowell_plus_monthly",type:"subs",kind:"monthly",name:"Aylık destek",sub:"Play Store üzerinden, istediğin zaman durdur"}
  ];
  const VALID=new Set(PLANS.map(p=>p.sku));
  const clean=v=>typeof v==="string"&&VALID.has(v)?v:"";
  const isPlus=st=>!!(st&&VALID.has(st.plusSku));
  const planOf=sku=>PLANS.find(p=>p.sku===sku)||null;
  const mergeProducts=raw=>{
    const map=new Map((Array.isArray(raw)?raw:[]).filter(x=>x&&VALID.has(x.sku)).map(x=>[x.sku,x]));
    return PLANS.map(p=>{
      const d=map.get(p.sku);
      return {
        ...p,
        price:d&&typeof d.price==="string"?d.price:"",
        priceMicros:d&&Number.isFinite(d.priceMicros)&&d.priceMicros>0?d.priceMicros:0,
        currency:d&&typeof d.currency==="string"?d.currency:"",
        trialDays:d&&Number.isFinite(d.trialDays)&&d.trialDays>0?Math.round(d.trialDays):0
      };
    });
  };
  const savingsPct=plans=>{
    const y=plans.find(p=>p.kind==="yearly"),m=plans.find(p=>p.kind==="monthly");
    if(!y||!m||!y.priceMicros||!m.priceMicros)return 0;
    const annual=m.priceMicros*12;
    if(annual<=y.priceMicros)return 0;
    return Math.round((1-y.priceMicros/annual)*100);
  };
  /* Ethical Plus boundary: core health/food/gym/meds/backup features are ALWAYS free; Plus unlocks optional power-user extras. */
  const PLUS_ONLY=new Set(["unlimited_habits","custom_trials","story_templates","advanced_pdf"]);
  const FREE_CORE=["Yemek ve su kayıtları","Spor ve antrenman","İlaç hatırlatıcı","Sağlık ölçümleri (tansiyon, şeker)","Tahlil","Barkod okut","Etiket oku","Veri ve yedek"];
  const PLUS_PERKS=[
    {feat:"unlimited_habits",label:"Alışkanlıklar"},
    {feat:"story_templates",label:"9:16 Story kartı paylaş"},
    {feat:"advanced_pdf",label:"PDF raporları"},
    {feat:"custom_trials",label:"30 Günlük Sağlık Özeti"}
  ];
  const hasFeature=(st,feat)=>!PLUS_ONLY.has(feat)||isPlus(st);
  return {PLANS,VALID,PLUS_ONLY,FREE_CORE,PLUS_PERKS,clean,isPlus,hasFeature,planOf,mergeProducts,savingsPct};
})();
if(typeof module!=="undefined")module.exports=BillingLib;
