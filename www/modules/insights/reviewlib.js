"use strict";
/* Pure eligibility logic for Google Play In-App Review prompts.
   Only triggers on Android after genuine positive engagement, never on Day 0, never after a crisis, and at most once per 90 days. */
const ReviewLib=(()=>{
  const COOLDOWN_MS=90*864e5;
  const MIN_DAYS=7;
  const MIN_WORKOUTS=3;
  const STORAGE_KEY="nw_review_at";
  const CRISIS_DAYS=14;
  function shiftDay(day,deltaDays){
    const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(day||""));
    if(!m)return "";
    const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]+deltaDays));
    return d.toISOString().slice(0,10);
  }
  function hasRecentCrisis(vitals,today,windowDays=CRISIS_DAYS){
    if(!Array.isArray(vitals)||!vitals.length||!today)return false;
    const cutoff=shiftDay(today,-Math.max(0,windowDays-1));
    if(!cutoff)return false;
    return vitals.some(r=>{
      if(!r||!r.day||r.day<cutoff||r.day>today)return false;
      if(r.k==="t")return r.sys>=180||r.dia>=120||r.sys<70||r.dia<40;
      if(r.k==="s")return r.g<54||r.g>400;
      return false;
    });
  }
  function shouldPrompt(info,nowMs=Date.now()){
    if(!info||typeof info!=="object")return false;
    if(info.hadCrisis)return false;
    const last=Number(info.lastPromptMs)||0;
    if(last>0&&nowMs-last<COOLDOWN_MS)return false;
    const activeDays=Number(info.activeDays)||0;
    if(activeDays<MIN_DAYS)return false;
    const streak=Number(info.streak)||0,workouts=Number(info.workouts)||0;
    return streak>=MIN_DAYS||workouts>=MIN_WORKOUTS;
  }
  async function maybePrompt(info,opts={}){
    const native=typeof opts.isNative==="boolean"?opts.isNative:!!(typeof window!=="undefined"&&window.Capacitor?.isNativePlatform?.());
    if(!native)return {prompted:false,reason:"non_native"};
    const rv=opts.plugin||(typeof window!=="undefined"?window.Capacitor?.Plugins?.Review:null);
    if(!rv||typeof rv.request!=="function")return {prompted:false,reason:"unavailable"};
    const nowMs=Number.isFinite(opts.nowMs)?opts.nowMs:Date.now();
    const readLast=()=>{
      if(info&&info.lastPromptMs!=null)return Number(info.lastPromptMs)||0;
      if(typeof opts.getLastPromptMs==="function")return Number(opts.getLastPromptMs())||0;
      try{return Number(typeof localStorage!=="undefined"?localStorage.getItem(STORAGE_KEY):0)||0}
      catch(e){console.warn("reviewRead",e);return 0}
    };
    const writeLast=ms=>{
      if(typeof opts.setLastPromptMs==="function"){opts.setLastPromptMs(ms);return}
      try{if(typeof localStorage!=="undefined")localStorage.setItem(STORAGE_KEY,String(ms))}
      catch(e){console.warn("reviewWrite",e)}
    };
    if(!shouldPrompt({...info,lastPromptMs:readLast()},nowMs))return {prompted:false,reason:"ineligible"};
    try{
      const res=await rv.request();
      if(res&&res.ok){
        writeLast(nowMs);
        return {prompted:true,reason:"ok"};
      }
      return {prompted:false,reason:"skipped"};
    }catch(e){
      console.warn("reviewPrompt",e);
      return {prompted:false,reason:"error"};
    }
  }
  return {COOLDOWN_MS,MIN_DAYS,MIN_WORKOUTS,STORAGE_KEY,CRISIS_DAYS,hasRecentCrisis,shouldPrompt,maybePrompt};
})();
if(typeof module!=="undefined")module.exports=ReviewLib;
