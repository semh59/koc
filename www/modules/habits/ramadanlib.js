"use strict";
/* Ramadan mode: imsak and iftar calculated on the phone from the place, compared with the Diyanet table from the internet, the countdown and the reminder times (pure, no DOM, no S).
   Times are Turkish local time (UTC+3 all year), so the day and the clock are computed from UTC+3, not from the phone's time zone.
   The calculation is a sun-position formula with constants fitted to the Diyanet table (see scripts/ramadan.test.js); it is shown as "verified" only after a comparison
   with the table of the nearest provincial centre agreed within TOL minutes. It is a clock, not a ruling: no text here says a time is "the" imsak or iftar. */
const RamadanLib=(()=>{
  const A=typeof Algo!=="undefined"?Algo:require("../../kernel/algo.js"),{dayOk,timeOk}=A;
  const CITIES=typeof RAM_CITIES!=="undefined"?RAM_CITIES:require("./ramcities.js");
  const TR_MS=3*36e5,TOL=2,FRESH_DAYS=45;
  const ANGLE=18.3,HORIZON=0.75,IM_OFF=1.17,IF_OFF=8.19; // imsak at 18.3 deg below the horizon, sunset at -0.75 deg, iftar = sunset + 8.19 min (fitted to 81 provinces, 2026-10)
  const NID=7000000,isNid=id=>id>=NID&&id<NID+1000; // sahur/iftar notification ids; medication ids (1e6+) must not claim them
  const p2=n=>String(n).padStart(2,"0");
  const mins=t=>+t.slice(0,2)*60+ +t.slice(3,5);
  const hm=m=>{if(!Number.isFinite(m))return "00:00";const n=((Math.round(m)%1440)+1440)%1440;return `${p2(Math.floor(n/60))}:${p2(n%60)}`};
  const rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI;
  /* ms -> {day:"YYYY-MM-DD", min:minutes since midnight} in UTC+3. */
  const tr=ms=>{const d=new Date(ms+TR_MS);return {day:`${d.getUTCFullYear()}-${p2(d.getUTCMonth()+1)}-${p2(d.getUTCDate())}`,min:d.getUTCHours()*60+d.getUTCMinutes()}};
  /* Epoch ms of "HH:MM" Turkish time on a day. */
  const dayAt=(day,t)=>Date.parse(day+"T00:00:00Z")+mins(t)*6e4-TR_MS;
  const addDay=(k,n)=>{const d=new Date(Date.parse(k+"T00:00:00Z")+n*864e5);return d.toISOString().slice(0,10)};
  /* Low-precision solar position (NOAA formulas): minutes after midnight in tzMin (default +180 for UTC+3) of imsak and sunset. */
  function sun(day,lat,lon,tzMin=180){
    const [y,m,d]=day.split("-").map(Number),jd=Date.UTC(y,m-1,d,12)/864e5+2440587.5,T=(jd-2451545)/36525;
    const L0=(280.46646+T*(36000.76983+T*0.0003032))%360,M=357.52911+T*(35999.05029-0.0001537*T),e=0.016708634-T*(0.000042037+0.0000001267*T);
    const C=Math.sin(rad(M))*(1.914602-T*(0.004817+0.000014*T))+Math.sin(rad(2*M))*(0.019993-0.000101*T)+Math.sin(rad(3*M))*0.000289;
    const om=125.04-1934.136*T,lam=L0+C-0.00569-0.00478*Math.sin(rad(om));
    const eps=23+(26+(21.448-T*(46.815+T*(0.00059-T*0.001813)))/60)/60+0.00256*Math.cos(rad(om));
    const dec=deg(Math.asin(Math.sin(rad(eps))*Math.sin(rad(lam)))),yy=Math.tan(rad(eps/2))**2;
    const eq=4*deg(yy*Math.sin(2*rad(L0))-2*e*Math.sin(rad(M))+4*e*yy*Math.sin(rad(M))*Math.cos(2*rad(L0))-0.5*yy*yy*Math.sin(4*rad(L0))-1.25*e*e*Math.sin(2*rad(M)));
    const noon=720-4*lon-eq+tzMin,cosH=a=>(Math.sin(rad(-a))-Math.sin(rad(lat))*Math.sin(rad(dec)))/(Math.cos(rad(lat))*Math.cos(rad(dec))),H=a=>deg(Math.acos(cosH(a)));
    return {imsak:noon-4*H(ANGLE),sunset:noon+4*H(HORIZON),sunrise:noon-4*H(HORIZON),cosIm:cosH(ANGLE)};
  }
  const inTurkey=(lat,lon)=>Number.isFinite(lat)&&Number.isFinite(lon)&&lat>=35.5&&lat<=42.5&&lon>=25.5&&lon<=45;
  /* [imsak, iftar] as "HH:MM" for a day and place in Turkey (UTC+3), or null (outside Turkey, polar, nonsense). */
  function times(day,lat,lon){
    if(!dayOk(day)||!inTurkey(lat,lon))return null;
    const r=sun(day,lat,lon,180),im=Math.round(r.imsak+IM_OFF),ft=Math.round(r.sunset+IF_OFF);
    return Number.isFinite(im)&&Number.isFinite(ft)&&im>0&&ft>im&&ft<1440?[hm(im),hm(ft)]:null;
  }
  /* Global solar imsak/iftar calculation for any non-polar coordinate (-60..60 lat) and local timezone offset in minutes (e.g. 0 London, 180 Riyadh, -300 New York, 420 Jakarta). */
  const GLOBAL_CITIES=[
    ["London",51.5074,-0.1278,0],["Berlin",52.52,13.405,60],["Paris",48.8566,2.3522,60],["Madrid",40.4168,-3.7038,60],
    ["Riyadh",24.7136,46.6753,180],["Mecca",21.4225,39.8262,180],["Cairo",30.0444,31.2357,120],["Dubai",25.2048,55.2708,240],
    ["Casablanca",33.5731,-7.5898,60],["Jakarta",-6.2088,106.8456,420],["Kuala Lumpur",3.139,101.6869,480],["Karachi",24.8607,67.0011,300],
    ["Dhaka",23.8103,90.4125,360],["New York",40.7128,-74.006,-300],["Toronto",43.6532,-79.3832,-300],["Sao Paulo",-23.5505,-46.6333,-180]
  ];
  function timesGlobal(day,lat,lon,tzMin){
    if(!dayOk(day)||!Number.isFinite(lat)||!Number.isFinite(lon)||!Number.isFinite(tzMin)||lat<-60||lat>60||lon<-180||lon>180||tzMin<-720||tzMin>840)return null;
    const r=sun(day,lat,lon,tzMin);
    if(!Number.isFinite(r.sunset)||!Number.isFinite(r.sunrise))return null;
    let rawIm=r.imsak;
    // High-latitude summer persistent twilight (e.g. London/Berlin/Paris): sun never dips 18.3° below horizon; use 1/7th of the night before sunrise.
    if(!Number.isFinite(rawIm)&&r.cosIm<-1){
      const night=1440-(r.sunset-r.sunrise);
      rawIm=night>0?r.sunrise-night/7:NaN;
    }
    const im=Math.round(rawIm),ft=Math.round(r.sunset+2);
    return Number.isFinite(im)&&Number.isFinite(ft)&&im>0&&ft>im&&ft<1440?[hm(im),hm(ft)]:null;
  }
  /* Nearest provincial centre: {i, km}. */
  function nearest(lat,lon){
    let best={i:-1,km:Infinity};
    CITIES.forEach(([,a,o],i)=>{
      const dy=(a-lat)*111.2,dx=(o-lon)*111.2*Math.cos(rad((a+lat)/2)),km=Math.hypot(dx,dy);
      if(km<best.km)best={i,km};
    });
    return best;
  }
  /* The table the service returns -> {day:[imsak,iftar]}; rows with a bad date or time are dropped. */
  function parse(arr){
    const out={};
    for(const x of Array.isArray(arr)?arr:[]){
      const day=x&&typeof x.MiladiTarihUzunIso8601==="string"?x.MiladiTarihUzunIso8601.slice(0,10):"";
      if(dayOk(day)&&timeOk(x.Imsak)&&timeOk(x.Aksam)&&mins(x.Aksam)>mins(x.Imsak))out[day]=[x.Imsak,x.Aksam];
    }
    return out;
  }
  /* Compares the calculation at the centre of province i with that province's table: the verification record {il, at, max (largest minute difference), n (days compared), days}. null without a usable comparison. */
  function verify(i,days,nowMs){
    const c=CITIES[i];if(!c)return null;
    let max=0,n=0;
    for(const [d,v] of Object.entries(days)){
      const t=times(d,c[1],c[2]);if(!t)continue;
      max=Math.max(max,Math.abs(mins(t[0])-mins(v[0])),Math.abs(mins(t[1])-mins(v[1])));n++;
    }
    return n>=5?{il:i,at:nowMs,max,n,days}:null;
  }
  function clean(c){
    if(!c||typeof c!=="object"||!Number.isInteger(c.il)||!CITIES[c.il]||!Number.isFinite(c.max)||!c.days||typeof c.days!=="object")return null;
    const days={};for(const [d,v] of Object.entries(c.days))if(dayOk(d)&&Array.isArray(v)&&timeOk(v[0])&&timeOk(v[1]))days[d]=[v[0],v[1]];
    return {il:c.il,at:Number.isFinite(c.at)?c.at:0,max:c.max,n:Number.isFinite(c.n)?c.n:0,days};
  }
  /* Where the times come from. loc {lat,lon}, cache = a verification record or null.
     "verified": calculated for the exact place, and the table of the nearest centre agreed within TOL minutes recently;
     "table": the calculation disagreed with the table, so the table's own days are used and the days after its last day (end) fall back to the calculation;
     "calc": calculated, not (or no longer) compared with the table; at is the time of the last comparison for this province, 0 if none. Returns {mode, get(day), max, at, il, end}. */
  function source(loc,cache,nowMs){
    const own=day=>times(day,loc.lat,loc.lon),near=nearest(loc.lat,loc.lon);
    const same=cache&&cache.il===near.i,fresh=same&&nowMs-cache.at<=FRESH_DAYS*864e5;
    if(fresh&&cache.max<=TOL)return {mode:"verified",get:own,max:cache.max,at:cache.at,il:near.i};
    if(fresh)return {mode:"table",get:day=>cache.days[day]||own(day),end:Object.keys(cache.days).sort().pop(),max:cache.max,at:cache.at,il:near.i};
    return {mode:"calc",get:own,max:null,at:same?cache.at:0,il:near.i};
  }
  const dur=m=>{const h=Math.floor(m/60),r=m%60;return h?`${h} sa${r?` ${r} dk`:""}`:`${r} dk`};
  /* What the Today card says: {kind:"iftar"|"sahur"|"night", left (min), text, imsak, iftar, long} or null without times for today. */
  function now(get,nowMs){
    const t=tr(nowMs),d=get(t.day);if(!d)return null;
    const im=mins(d[0]),ft=mins(d[1]),long=ft-im>16*60;
    let kind,left;
    if(t.min<im){kind="sahur";left=im-t.min}
    else if(t.min<ft){kind="iftar";left=ft-t.min}
    else{
      const n=get(addDay(t.day,1));
      if(!n)return {kind:"night",imsak:d[0],iftar:d[1],long,text:"Yarının saatleri yok"};
      kind="sahur";left=1440-t.min+mins(n[0]);
    }
    return {kind,left,imsak:d[0],iftar:d[1],long,text:`${kind==="iftar"?"İftara":"Sahura"} ${dur(Math.max(1,left))}`};
  }
  /* One-shot reminders: sahur 45 minutes before imsak, iftar 5 minutes before. opt: {sahur, iftar}, lead: minimum ms ahead, days: how far.
     Days from calcFrom on (a day key; undefined for none) are calculated, not from the table: the body says to compare with the official calendar. */
  function reminders(get,opt,nowMs,lead,days,calcFrom){
    const out=[],t0=tr(nowMs).day;
    for(let i=0;i<days;i++){
      const day=addDay(t0,i),d=get(day);if(!d)continue;
      const at=m=>Date.parse(day+"T00:00:00Z")+m*6e4-TR_MS,tail=calcFrom!==undefined&&day>=calcFrom?" Resmî takvimle karşılaştır.":"";
      if(opt.sahur&&at(mins(d[0])-45)>nowMs+lead)out.push({id:NID+i*2,at:at(mins(d[0])-45),title:"Sahur",body:"Hesaplanan imsaka yaklaşık 45 dakika var."+tail});
      if(opt.iftar&&at(mins(d[1])-5)>nowMs+lead)out.push({id:NID+1+i*2,at:at(mins(d[1])-5),title:"İftar",body:"Hesaplanan iftara yaklaşık 5 dakika var."+tail});
    }
    return out;
  }
  /* A daytime reminder time t ("HH:MM") on a day with times d=[imsak, iftar]: water inside the fast moves after iftar (k = 0..2 spreads three of them), the motion reminder waits an hour after iftar; anything else stays.
     With spread on, every water reminder goes to the evening: the first half an hour after iftar, the rest evenly up to 23:00. */
  function shift(d,kind,t,k,spread){
    const m=mins(t),im=mins(d[0]),ft=mins(d[1]),ki=Number.isFinite(+k)?Math.max(0,Math.floor(+k)):0,offs=[30,120,210];
    if(kind==="water"&&spread)return hm(Math.min(ft+30+Math.max(15,Math.min(150,Math.floor((1380-ft-30)/2)))*Math.min(ki,2),1410));
    if(kind==="water")return m>=im&&m<ft?hm(Math.min(ft+(offs[ki]??offs[offs.length-1]),1410)):t;
    return m>=im&&m<ft+60?hm(Math.min(ft+60,1410)):t;
  }
  /* Medication times inside the fast, each moved to the nearer of sahur (30 min before imsak) and iftar (10 min after): {from: to}, empty when none is inside. */
  const inFast=(t,d)=>mins(t)>=mins(d[0])&&mins(t)<mins(d[1]);
  /* Two doses never share a target: a taken target opens in 5 minute steps, and a dose that finds no free time before imsak (or midnight) stays out of the map. */
  function medMap(times,d){
    const im=mins(d[0]),ft=mins(d[1]),out={},used=new Set(times.filter(t=>!inFast(t,d)));
    for(const t of times){
      if(!inFast(t,d))continue;
      const m=mins(t),sahur=m-(im-30)<=ft+10-m;
      let x=sahur?im-30:ft+10;
      while(x<1440&&used.has(hm(x)))x+=5;
      if(x<(sahur?im:1440)){out[t]=hm(x);used.add(hm(x))}
    }
    return out;
  }
  const HJ=(()=>{try{return new Intl.DateTimeFormat("en-u-ca-islamic-umalqura",{month:"numeric",timeZone:"Europe/Istanbul"})}catch{return null}})();
  const hijri=ms=>HJ&&Number.isFinite(ms)?+HJ.format(ms):0;
  /* The holiday has started: the mode was opened in the 9th Hijri month (Ramadan) and the 10th has begun. */
  const bayram=(fromDay,nowMs)=>dayOk(fromDay)&&Number.isFinite(nowMs)&&hijri(Date.parse(fromDay+"T12:00:00Z"))===9&&hijri(nowMs)===10;
  const nightMin=d=>1440-(mins(d[1])-mins(d[0]));
  /* Qada (kaza) fasting tracker: counts missed vs made-up days cleanly with zero religious ruling. */
  function qadaSummary(list){
    const arr=Array.isArray(list)?list:[];
    let missed=0,madeUp=0;
    for(const x of arr){if(x&&x.st==="missed")missed++;else if(x&&x.st==="made")madeUp++}
    return {missed,madeUp,remaining:Math.max(0,missed-madeUp)};
  }
  return {NID,isNid,dayAt,nightMin,shift,medMap,inFast,mins,bayram,times,timesGlobal,GLOBAL_CITIES,qadaSummary,nearest,inTurkey,parse,verify,clean,source,now,reminders,dur,tr,addDay,CITIES,TOL};
})();
if(typeof module!=="undefined")module.exports=RamadanLib;
