"use strict";
/* Pure Bluetooth LE GATT standard profile decoders (no vendor SDK, no cloud):
   - 0x1810 Blood Pressure (0x2A35)
   - 0x1808 Glucose (0x2A18)
   - 0x181D Weight Scale (0x2A9D)
   - 0x180D Heart Rate (0x2A37) */
const BleLib=(()=>{
  const UUIDS={
    BP_SVC:"00001810-0000-1000-8000-00805f9b34fb",BP_CHAR:"00002a35-0000-1000-8000-00805f9b34fb",
    GLU_SVC:"00001808-0000-1000-8000-00805f9b34fb",GLU_CHAR:"00002a18-0000-1000-8000-00805f9b34fb",
    WT_SVC:"0000181d-0000-1000-8000-00805f9b34fb",WT_CHAR:"00002a9d-0000-1000-8000-00805f9b34fb",
    HR_SVC:"0000180d-0000-1000-8000-00805f9b34fb",HR_CHAR:"00002a37-0000-1000-8000-00805f9b34fb"
  };
  /* IEEE-11073 16-bit SFLOAT (little-endian). */
  function sfloat(bytes,off){
    const raw=bytes[off]|(bytes[off+1]<<8);
    if(raw===0x07FF||raw===0x0800||raw===0x07FE||raw===0x0802)return null;
    let m=raw&0x0FFF;if(m>=0x0800)m-=0x1000;
    let e=(raw>>12)&0x0F;if(e>=0x08)e-=0x10;
    return m*Math.pow(10,e);
  }
  const LIM=(typeof VitalsLib!=="undefined"&&VitalsLib.LIM)||{sys:[50,300],dia:[30,200],pulse:[25,250],g:[20,800]};
  const inRange=(v,[lo,hi])=>Number.isFinite(v)&&v>=lo&&v<=hi;
  function parseBloodPressure(bytes){
    if(!bytes||bytes.length<7)return null;
    const flags=bytes[0],kpa=(flags&1)===1;
    const mul=kpa?7.50062:1;
    const sys=sfloat(bytes,1),dia=sfloat(bytes,3);
    if(sys==null||dia==null)return null;
    const sysVal=Math.round(sys*mul),diaVal=Math.round(dia*mul);
    if(!inRange(sysVal,LIM.sys)||!inRange(diaVal,LIM.dia)||sysVal<=diaVal)return null;
    let off=7;
    if(flags&2)off+=7; // timestamp
    let pulse=null;
    if((flags&4)&&bytes.length>=off+2){const p=sfloat(bytes,off);if(p!=null){const pv=Math.round(p);if(inRange(pv,LIM.pulse))pulse=pv}}
    return {sys:sysVal,dia:diaVal,...(pulse!=null?{pulse}:{})};
  }
  function parseGlucose(bytes){
    if(!bytes||bytes.length<12)return null;
    const flags=bytes[0],hasOffset=(flags&1)!==0,hasConc=(flags&2)!==0,mol=(flags&4)!==0;
    if(!hasConc)return null;
    const off=10+(hasOffset?2:0);
    if(bytes.length<off+2)return null;
    const val=sfloat(bytes,off);
    if(val==null||val<=0)return null;
    // kg/L -> mg/dL (*100000); mol/L -> mmol/L (*1000) -> mg/dL (*18.0182)
    const mgdl=Math.round(mol?val*1000*18.0182:val*100000);
    if(!inRange(mgdl,LIM.g))return null;
    return {mgdl};
  }
  function parseWeight(bytes){
    if(!bytes||bytes.length<3)return null;
    const flags=bytes[0],imp=(flags&1)===1;
    const raw=bytes[1]|(bytes[2]<<8);
    const kg=imp?raw*0.01*0.45359237:raw*0.005;
    return kg>10&&kg<400?{kg:Math.round(kg*10)/10}:null;
  }
  function parseHeartRate(bytes){
    if(!bytes||bytes.length<2)return null;
    const u16=(bytes[0]&1)===1;
    if(u16&&bytes.length<3)return null;
    const bpm=u16?(bytes[1]|(bytes[2]<<8)):bytes[1];
    return bpm>=25&&bpm<=250?{bpm}:null;
  }
  return {UUIDS,sfloat,parseBloodPressure,parseGlucose,parseWeight,parseHeartRate};
})();
if(typeof module!=="undefined")module.exports=BleLib;
