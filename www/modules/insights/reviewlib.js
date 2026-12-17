"use strict";
/* Pure eligibility logic for Google Play In-App Review prompts.
   Only triggers on Android after genuine positive engagement, never on Day 0, never after a crisis, and at most once per 90 days. */
const ReviewLib=(()=>{
  const COOLDOWN_MS=90*864e5;
  const MIN_DAYS=7;
  const MIN_WORKOUTS=3;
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
  return {COOLDOWN_MS,MIN_DAYS,MIN_WORKOUTS,shouldPrompt};
})();
if(typeof module!=="undefined")module.exports=ReviewLib;
