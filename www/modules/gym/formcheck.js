"use strict";
/* Pure biomechanical exercise form checker & auto-rep counter (zero DOM, 100% deterministic & unit-tested).
   Consumes normalized 2D pose landmarks {ls,rs,le,re,lw,rw,lh,rh,lk,rk,la,ra} where each point is {x,y,v} in 0..1.
   Outputs live joint angle, form status ("ok" | "warn" | "idle"), Turkish cue key (for T()), and rep/hold count. */
const FormCheck=(()=>{
  const MIN_V=0.4;

  /* Map exercise movement template (tp) to one of 8 biomechanical analyzers */
  const MAP={
    squat:"squat",chairstand:"squat",
    pushup:"pushup",
    plank:"plank",climber:"plank",
    lunge:"lunge",stepup:"lunge",
    curl:"curl",
    ohp:"ohp",
    hinge:"hinge",
    latraise:"latraise",raise:"latraise",frontraise:"latraise"
  };

  function ruleFor(ex){
    const tp=ex&&ex.tp;
    return tp&&MAP[tp]?MAP[tp]:null;
  }

  /* Interior angle ABC in degrees (0..180). Returns null if degenerate. */
  function angle(a,b,c){
    if(!a||!b||!c)return null;
    const ux=a.x-b.x,uy=a.y-b.y,vx=c.x-b.x,vy=c.y-b.y;
    const du=Math.hypot(ux,uy),dv=Math.hypot(vx,vy);
    if(du<1e-5||dv<1e-5)return null;
    const cos=Math.max(-1,Math.min(1,(ux*vx+uy*vy)/(du*dv)));
    return Math.round(Math.acos(cos)*180/Math.PI);
  }

  /* Pick whichever body side (left or right) has higher average visibility for the required joints. */
  function pickSide(lm,keys){
    if(!lm)return null;
    let ls=0,rs=0,lOk=true,rOk=true;
    for(const k of keys){
      const lp=lm["l"+k],rp=lm["r"+k];
      const lv=lp?lp.v:0,rv=rp?rp.v:0;
      ls+=lv;rs+=rv;
      if(lv<MIN_V)lOk=false;
      if(rv<MIN_V)rOk=false;
    }
    if(!lOk&&!rOk)return null;
    const p=lOk&&(!rOk||ls>=rs)?"l":"r";
    const out={side:p};
    for(const k of keys)out[k]=lm[p+k];
    return out;
  }

  function createSession(kind){
    const st={kind,reps:0,holdSec:0,phase:"up",minAng:180,maxAng:0,lastTs:0,cue:"Kameraya yan ya da çapraz dur",status:"idle",angle:null};

    function snap(){return Object.assign({},st)}

    function step(lm,ts){
      const now=ts||Date.now();
      const dt=st.lastTs?Math.min(1,Math.max(0,(now-st.lastTs)/1000)):0;
      st.lastTs=now;

      if(kind==="squat"||kind==="lunge"){
        const s=pickSide(lm,["s","h","k","a"]);
        if(!s){st.status="idle";st.cue="Tüm vücudun kadrajda görünsün";st.angle=null;return snap()}
        const knee=angle(s.h,s.k,s.a);
        const torsoLean=Math.round(Math.abs(Math.atan2(s.s.x-s.h.x,s.h.y-s.s.y))*180/Math.PI);
        st.angle=knee;
        if(knee<125){
          st.phase="down";
          if(knee<st.minAng)st.minAng=knee;
          if(torsoLean>48){st.status="warn";st.cue="Göğsünü daha dik tut"}
          else if(knee<=102){st.status="ok";st.cue="Harika derinlik"}
          else{st.status="warn";st.cue="Biraz daha derin in"}
        }else if(knee>155){
          if(st.phase==="down"&&st.minAng<=118){st.reps++;st.status="ok";st.cue="Harika tekrar"}
          else{st.status="ok";st.cue="Hazır — kontrollü in"}
          st.phase="up";st.minAng=180;
        }
        return snap();
      }

      if(kind==="pushup"){
        const s=pickSide(lm,["s","e","w","h","a"]);
        if(!s){st.status="idle";st.cue="Yan profilden tüm vücut görünsün";st.angle=null;return snap()}
        const elb=angle(s.s,s.e,s.w);
        const body=angle(s.s,s.h,s.a);
        st.angle=elb;
        if(body<150){st.status="warn";st.cue="Belini ve kalçanı düz tut";return snap()}
        if(elb<115){
          st.phase="down";
          if(elb<st.minAng)st.minAng=elb;
          st.status=elb<=98?"ok":"warn";
          st.cue=elb<=98?"Harika derinlik":"Biraz daha derin in";
        }else if(elb>152){
          if(st.phase==="down"&&st.minAng<=112){st.reps++;st.status="ok";st.cue="Harika tekrar"}
          else{st.status="ok";st.cue="Duruş iyi — devam et"}
          st.phase="up";st.minAng=180;
        }
        return snap();
      }

      if(kind==="plank"){
        const s=pickSide(lm,["s","h","a"]);
        if(!s){st.status="idle";st.cue="Yan profilden tüm vücut görünsün";st.angle=null;return snap()}
        const body=angle(s.s,s.h,s.a);
        st.angle=body;
        if(body>=158){
          st.holdSec+=dt;
          st.status="ok";
          st.cue="Duruş harika — sabit kal";
        }else{
          st.status="warn";
          st.cue="Kalçanı hizala, belini düz tut";
        }
        return snap();
      }

      if(kind==="curl"){
        const s=pickSide(lm,["s","e","w","h"]);
        if(!s){st.status="idle";st.cue="Üst gövde ve kollar kadrajda olsun";st.angle=null;return snap()}
        const elb=angle(s.s,s.e,s.w);
        const uaLen=Math.hypot(s.e.x-s.s.x,s.e.y-s.s.y)||0.1;
        const swing=Math.abs(s.e.x-s.s.x)/uaLen;
        st.angle=elb;
        if(swing>0.55){st.status="warn";st.cue="Dirsekleri gövdede sabitle"}
        if(elb<75){
          st.phase="peak";
          if(elb<st.minAng)st.minAng=elb;
          if(swing<=0.55){st.status="ok";st.cue="Tepe kasılma — yavaş indir"}
        }else if(elb>142){
          if(st.phase==="peak"&&st.minAng<=70){st.reps++;st.status="ok";st.cue="Harika tekrar"}
          else if(swing<=0.55){st.status="ok";st.cue="Kontrollü kaldır"}
          st.phase="down";st.minAng=180;
        }
        return snap();
      }

      if(kind==="ohp"){
        const s=pickSide(lm,["s","e","w"]);
        if(!s){st.status="idle";st.cue="Üst gövde ve kollar kadrajda olsun";st.angle=null;return snap()}
        const elb=angle(s.s,s.e,s.w);
        st.angle=elb;
        const overhead=s.w.y<s.s.y;
        if(elb>155&&overhead){
          st.phase="peak";
          st.status="ok";st.cue="Tam açılım — kontrollü indir";
        }else if(elb<105){
          if(st.phase==="peak"){st.reps++;st.status="ok";st.cue="Harika tekrar"}
          else{st.status="ok";st.cue="Yukarı kontrollü it"}
          st.phase="down";
        }
        return snap();
      }

      if(kind==="hinge"){
        const s=pickSide(lm,["s","h","k"]);
        if(!s){st.status="idle";st.cue="Yan profilden tüm vücut görünsün";st.angle=null;return snap()}
        const hip=angle(s.s,s.h,s.k);
        st.angle=hip;
        if(hip<125){
          st.phase="down";
          if(hip<st.minAng)st.minAng=hip;
          st.status="ok";st.cue="Kalçadan iterek doğrul";
        }else if(hip>160){
          if(st.phase==="down"&&st.minAng<=122){st.reps++;st.status="ok";st.cue="Harika tekrar"}
          else{st.status="ok";st.cue="Sırtı düz tutup kalçayı geriye al"}
          st.phase="up";st.minAng=180;
        }
        return snap();
      }

      if(kind==="latraise"){
        const s=pickSide(lm,["h","s","e"]);
        if(!s){st.status="idle";st.cue="Üst gövde ve kollar kadrajda olsun";st.angle=null;return snap()}
        const abd=angle(s.h,s.s,s.e);
        st.angle=abd;
        if(abd>72){
          st.phase="peak";
          st.status="ok";st.cue="Omuz hizasında — yavaş indir";
        }else if(abd<30){
          if(st.phase==="peak"){st.reps++;st.status="ok";st.cue="Harika tekrar"}
          else{st.status="ok";st.cue="Kolları yana omuz hizasına kaldır"}
          st.phase="down";
        }
        return snap();
      }

      return snap();
    }

    return {step,state:()=>st};
  }

  return {MAP,ruleFor,angle,pickSide,createSession};
})();
if(typeof module!=="undefined")module.exports=FormCheck;
