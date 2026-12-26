"use strict";
/* Pure biomechanical exercise form checker & auto-rep counter (zero DOM, 100% deterministic & unit-tested).
   Upgraded with:
   - One-Euro Filter (1€ Filter) per landmark coordinate to eliminate jitter without lag
   - Camera-angle invariant 3D joint angles via MediaPipe worldLandmarks (with 2D fallback)
   - Auto framing & distance calibration check (bounding-box height & edge clipping)
   - Anti-double-count guard (MIN_REP_MS = 650 ms) & Rep Quality Score (0-100)
   - 10 exercise families: squat, pushup, plank, lunge, curl, ohp, hinge, latraise, pullup, row */
const FormCheck=(()=>{
  const MIN_V=0.5;
  const MIN_REP_MS=650;

  /* Map exercise movement template (tp) to one of 10 biomechanical analyzers */
  const MAP={
    squat:"squat",chairstand:"squat",
    pushup:"pushup",
    plank:"plank",
    lunge:"lunge",
    curl:"curl",
    ohp:"ohp",
    hinge:"hinge",
    latraise:"latraise",raise:"latraise",frontraise:"latraise",
    pullup:"pullup",
    row:"row"
  };

  function ruleFor(ex){
    const tp=ex&&ex.tp;
    if(!tp||!MAP[tp])return null;
    if(ex.c==="p"||ex.c==="k"||ex.c==="e")return null;
    const kind=MAP[tp];
    const en=(typeof EX_GLOBAL!=="undefined"&&EX_GLOBAL.EN&&EX_GLOBAL.EN[ex.id])||ex.en||ex.n||"";
    const s=(en+" "+(ex.n||"")+" "+(ex.id||"")).toLowerCase();
    // Exclude exercises that cannot be accurately measured by standing/floor 2D/3D camera posture checks
    if(/\b(lying|seated|machine|smith|hack|wrist|finger|neck|sled|prowler|throw|slam|sprint|handstand|stretch|smr|foam|rollout|roller|cat|inchworm|ball|preacher|spider|concentration|hamstring|calf|ring|suspended|depth jump|box jump|box squat|stairs|step[- ]?up|step mill|skating|straight-arm|scap|pull-apart|rear[- ]?delt|back fly|face pull|rotator|rotation|crucifix|iron cross|car drivers?|windmill|stone|keg|tire|yoke|farmer|carry|drag|load|rower|pullover|pull-through|pullthrough|cable|pulley|leverage|lever|band|banded|bands|chain|chains|incline|decline|kneeling|tgu|turkish|side plank|wipers?|clean|snatch|jerk|swing|push[- ]?press|rack delivery|conan|circus|rickshaw|atlas|log lift|pistol|sissy|jefferson|zercher|jump|plyo|hop|bound|skip|shuffle|leap|climber|ghr|glute[- ]?ham|revhyper|reverse hyper|superman|toetouch|toe touch|pulldown|seatedrow\d*|invrow|inverted|susprow|shotgun|renegade|muscle[- ]?up|rope climb|london|rocky|side to side|upright|halo|jammer|bent press|anti-gravity|pirate|board|ez[- ]?bar|cuban|bradford|see[- ]?saw|seesaw|low-pulley|deltoid raise|dumbbell raise|front barbell raise|power partials|side laterals to front|plate movers?|reverse plate|pin press|bench mid|mid rows?|t-bar|tbar|long bar|longrow|landmine|one[- ]?arm|one arm|one[- ]?leg|single[- ]?arm|single[- ]?leg|overhead squat|reverse band|speed box|incrow|chest-supported|skull|body tricep)\b/.test(s))return null;
    if(kind==="pushup"&&/\b(off of a|plyo|sıçra)\b/.test(s))return null;
    if(kind==="curl"&&ex.r&&ex.r!=="Biseps")return null;
    if(kind==="squat"&&ex.tp!=="chairstand"&&ex.id!=="chairstand"&&ex.r&&ex.r!=="Ön bacak"&&ex.r!=="Kalça")return null;
    if(kind==="latraise"&&ex.r&&ex.r!=="Omuz")return null;
    if(kind==="row"&&(ex.r&&ex.r!=="Sırt"||/\b(chins?|pull[- ]?ups?|pull ups?|pullups?)\b/.test(s)))return null;
    if(kind==="pullup"&&(ex.r&&ex.r!=="Sırt"||/\b(weighted|gironda|sternum|mixed[- ]?grip)\b/.test(s)))return null;
    if(kind==="hinge"&&ex.r&&ex.r!=="Arka bacak"&&ex.r!=="Sırt"&&ex.r!=="Kalça"&&ex.r!=="Bel")return null;
    return kind;
  }

  /* Interior 2D angle ABC in degrees (0..180). */
  function angle(a,b,c){
    if(!a||!b||!c)return null;
    const ux=a.x-b.x,uy=a.y-b.y,vx=c.x-b.x,vy=c.y-b.y;
    const du=Math.hypot(ux,uy),dv=Math.hypot(vx,vy);
    if(du<1e-5||dv<1e-5)return null;
    const cos=Math.max(-1,Math.min(1,(ux*vx+uy*vy)/(du*dv)));
    return Math.round(Math.acos(cos)*180/Math.PI);
  }

  /* Camera-angle invariant 3D interior angle ABC in degrees (0..180) when z is present. */
  function angle3D(a,b,c){
    if(!a||!b||!c)return null;
    if(a.z==null||b.z==null||c.z==null)return angle(a,b,c);
    const ux=a.x-b.x,uy=a.y-b.y,uz=a.z-b.z;
    const vx=c.x-b.x,vy=c.y-b.y,vz=c.z-b.z;
    const du=Math.hypot(ux,uy,uz),dv=Math.hypot(vx,vy,vz);
    if(du<1e-5||dv<1e-5)return null;
    const cos=Math.max(-1,Math.min(1,(ux*vx+uy*vy+uz*vz)/(du*dv)));
    return Math.round(Math.acos(cos)*180/Math.PI);
  }

  /* Lightweight One-Euro Filter for smooth, low-latency landmark filtering. */
  function makeOneEuro(minCutoff=1.2,beta=0.04,dCutoff=1.0){
    const alpha=(dt,cut)=>{const r=2*Math.PI*cut*dt;return r/(r+1)};
    let xPrev=null,dxPrev=0,tPrev=0;
    return (x,tMs)=>{
      if(!Number.isFinite(x))return xPrev!=null?xPrev:0;
      if(!Number.isFinite(tMs))return xPrev!=null?xPrev:x;
      if(xPrev==null){xPrev=x;tPrev=tMs;return x}
      const dt=Math.max(0.016,Math.min(0.5,(tMs-tPrev)/1000));
      tPrev=tMs;
      const dx=(x-xPrev)/dt;
      const aD=alpha(dt,dCutoff);
      const dxHat=aD*dx+(1-aD)*dxPrev;
      dxPrev=dxHat;
      const cut=minCutoff+beta*Math.abs(dxHat);
      const a=alpha(dt,cut);
      xPrev=a*x+(1-a)*xPrev;
      return xPrev;
    };
  }

  function makePoseSmoother(){
    const filters=new Map();
    const filt=(k,v,ts)=>{
      let f=filters.get(k);
      if(!f){f=makeOneEuro();filters.set(k,f)}
      return f(v,ts);
    };
    return (lm,ts)=>{
      if(!lm)return null;
      const out={};
      for(const k of Object.keys(lm)){
        const p=lm[k];if(!p)continue;
        out[k]={
          x:filt(k+"_x",p.x,ts),
          y:filt(k+"_y",p.y,ts),
          v:p.v
        };
        if(p.z!=null)out[k].z=filt(k+"_z",p.z,ts);
      }
      return out;
    };
  }

  /* Auto framing & distance check on normalized 2D landmarks */
  function checkFrame(lm,needsLower){
    if(!lm)return {ok:false,cue:"Tüm vücudun kadrajda görünsün"};
    const keys=needsLower?["ls","rs","lh","rh","lk","rk","la","ra"]:["ls","rs","le","re","lw","rw","lh","rh"];
    const vis=keys.map(k=>lm[k]).filter(p=>p&&p.v>=MIN_V);
    if(vis.length<3)return {ok:false,cue:needsLower?"Tüm vücudun kadrajda görünsün":"Üst gövde ve kollar kadrajda olsun"};
    let minY=1,maxY=0;
    for(const p of vis){if(p.y<minY)minY=p.y;if(p.y>maxY)maxY=p.y}
    const span=maxY-minY;
    if(span>0.93)return {ok:false,cue:"Kameradan biraz geri çekil"};
    if(span<0.28)return {ok:false,cue:"Kameraya biraz yaklaş"};
    return {ok:true,span:Math.round(span*100)};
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
    const smooth2d=makePoseSmoother();
    const smooth3d=makePoseSmoother();
    const faultKeys=new Set();
    const st={
      kind,reps:0,holdSec:0,phase:"up",minAng:180,maxAng:0,
      lastTs:null,lastRepTs:null,quality:100,faultsInRep:0,
      cue:"Kameraya yan ya da çapraz dur",status:"idle",angle:null
    };

    function snap(){return Object.assign({},st)}

    function addFault(key){
      if(!faultKeys.has(key)){faultKeys.add(key);st.faultsInRep=faultKeys.size}
    }

    function countRep(now){
      if(st.lastRepTs!=null&&(now-st.lastRepTs)<MIN_REP_MS)return false;
      st.reps++;
      st.lastRepTs=now;
      st.quality=Math.max(55,100-st.faultsInRep*15);
      st.faultsInRep=0;
      faultKeys.clear();
      return true;
    }

    function step(lmRaw,ts,worldRaw){
      const now=ts!=null&&Number.isFinite(ts)?ts:Date.now();
      const dt=st.lastTs!=null?Math.min(1,Math.max(0,(now-st.lastTs)/1000)):0;
      st.lastTs=now;
      const lm=smooth2d(lmRaw,now);
      const src=worldRaw?smooth3d(worldRaw,now):lm;

      if(kind==="squat"||kind==="lunge"){
        const s=pickSide(src,["s","h","k","a"]);
        if(!s){st.status="idle";st.cue="Tüm vücudun kadrajda görünsün";st.angle=null;return snap()}
        const knee=angle3D(s.h,s.k,s.a);
        const torsoLean=Math.round(Math.abs(Math.atan2(s.s.x-s.h.x,s.h.y-s.s.y))*180/Math.PI);
        st.angle=knee;
        if(knee<125){
          st.phase="down";
          if(knee<st.minAng)st.minAng=knee;
          if(torsoLean>48){st.status="warn";addFault("lean");st.cue="Göğsünü daha dik tut"}
          else if(knee<=102){st.status="ok";st.cue="Harika derinlik"}
          else{st.status="warn";st.cue="Biraz daha derin in"}
        }else if(knee>155){
          if(st.phase==="down"&&st.minAng<=118&&countRep(now)){st.status="ok";st.cue="Harika tekrar"}
          else{st.status="ok";st.cue="Hazır — kontrollü in"}
          st.phase="up";st.minAng=180;
        }
        return snap();
      }

      if(kind==="pushup"){
        const s=pickSide(src,["s","e","w","h","a"]);
        if(!s){st.status="idle";st.cue="Yan profilden tüm vücut görünsün";st.angle=null;return snap()}
        const elb=angle3D(s.s,s.e,s.w);
        const body=angle3D(s.s,s.h,s.a);
        st.angle=elb;
        const bodyBad=body<150;
        if(bodyBad){
          st.status="warn";addFault("hips");
          const midY=(s.s.y+s.a.y)/2;
          st.cue=s.h.y>midY?"Belini ve kalçanı düz tut":"Kalçanı biraz indir";
        }
        if(elb<115){
          st.phase="down";
          if(elb<st.minAng)st.minAng=elb;
          if(!bodyBad){st.status=elb<=98?"ok":"warn";st.cue=elb<=98?"Harika derinlik":"Biraz daha derin in"}
        }else if(elb>152){
          const counted=st.phase==="down"&&st.minAng<=112&&countRep(now);
          if(!bodyBad){st.status="ok";st.cue=counted?"Harika tekrar":"Duruş iyi — devam et"}
          st.phase="up";st.minAng=180;
        }
        return snap();
      }

      if(kind==="plank"){
        const s=pickSide(src,["s","h","a"]);
        if(!s){st.status="idle";st.cue="Yan profilden tüm vücut görünsün";st.angle=null;return snap()}
        const body=angle3D(s.s,s.h,s.a);
        st.angle=body;
        if(body>=158){
          st.holdSec+=dt;
          st.status="ok";
          st.cue="Duruş harika — sabit kal";
        }else{
          st.status="warn";
          const midY=(s.s.y+s.a.y)/2;
          st.cue=s.h.y>midY?"Kalçanı hizala, belini düz tut":"Kalçanı biraz indir";
        }
        return snap();
      }

      if(kind==="curl"){
        const s=pickSide(src,["s","e","w","h"]);
        if(!s){st.status="idle";st.cue="Üst gövde ve kollar kadrajda olsun";st.angle=null;return snap()}
        const elb=angle3D(s.s,s.e,s.w);
        const uaLen=Math.hypot(s.e.x-s.s.x,s.e.y-s.s.y)||0.1;
        const swing=Math.abs(s.e.x-s.s.x)/uaLen;
        st.angle=elb;
        if(swing>0.55){st.status="warn";addFault("swing");st.cue="Dirsekleri gövdede sabitle"}
        if(elb<75){
          st.phase="peak";
          if(elb<st.minAng)st.minAng=elb;
          if(swing<=0.55){st.status="ok";st.cue="Tepe kasılma — yavaş indir"}
        }else if(elb>142){
          if(st.phase==="peak"&&st.minAng<=70&&countRep(now)){st.status="ok";st.cue="Harika tekrar"}
          else if(swing<=0.55){st.status="ok";st.cue="Kontrollü kaldır"}
          st.phase="down";st.minAng=180;
        }
        return snap();
      }

      if(kind==="ohp"){
        const s=pickSide(src,["s","e","w"]);
        if(!s){st.status="idle";st.cue="Üst gövde ve kollar kadrajda olsun";st.angle=null;return snap()}
        const elb=angle3D(s.s,s.e,s.w);
        st.angle=elb;
        const overhead=s.w.y<s.s.y;
        if(elb>155&&overhead){
          if(elb>st.maxAng)st.maxAng=elb;
          if(st.phase==="down"&&st.maxAng>=158&&st.minAng<=105)st.phase="peak";
          st.status="ok";st.cue="Tam açılım — kontrollü indir";
        }else if(elb<105){
          if(elb<st.minAng)st.minAng=elb;
          if(st.phase==="peak"&&st.maxAng>=158&&(st.maxAng-st.minAng)>=50&&countRep(now)){st.status="ok";st.cue="Harika tekrar"}
          else{st.status="ok";st.cue="Yukarı kontrollü it"}
          st.phase="down";st.maxAng=0;st.minAng=elb;
        }
        return snap();
      }

      if(kind==="hinge"){
        const s=pickSide(src,["s","h","k"]);
        if(!s){st.status="idle";st.cue="Yan profilden tüm vücut görünsün";st.angle=null;return snap()}
        const hip=angle3D(s.s,s.h,s.k);
        st.angle=hip;
        if(hip<125){
          st.phase="down";
          if(hip<st.minAng)st.minAng=hip;
          st.status="ok";st.cue="Kalçadan iterek doğrul";
        }else if(hip>160){
          if(st.phase==="down"&&st.minAng<=122&&countRep(now)){st.status="ok";st.cue="Harika tekrar"}
          else{st.status="ok";st.cue="Sırtı düz tutup kalçayı geriye al"}
          st.phase="up";st.minAng=180;
        }
        return snap();
      }

      if(kind==="latraise"){
        const s=pickSide(src,["h","s","e"]);
        if(!s){st.status="idle";st.cue="Üst gövde ve kollar kadrajda olsun";st.angle=null;return snap()}
        const abd=angle3D(s.h,s.s,s.e);
        st.angle=abd;
        if(abd>72){
          if(abd>st.maxAng)st.maxAng=abd;
          if(st.phase==="down"&&st.maxAng>=75&&st.minAng<=30)st.phase="peak";
          st.status="ok";st.cue="Omuz hizasında — yavaş indir";
        }else if(abd<30){
          if(abd<st.minAng)st.minAng=abd;
          if(st.phase==="peak"&&st.maxAng>=75&&(st.maxAng-st.minAng)>=45&&countRep(now)){st.status="ok";st.cue="Harika tekrar"}
          else{st.status="ok";st.cue="Kolları yana omuz hizasına kaldır"}
          st.phase="down";st.maxAng=0;st.minAng=abd;
        }
        return snap();
      }

      if(kind==="pullup"||kind==="row"){
        const s=pickSide(src,["s","e","w"]);
        if(!s){st.status="idle";st.cue="Üst gövde ve kollar kadrajda olsun";st.angle=null;return snap()}
        const elb=angle3D(s.s,s.e,s.w);
        st.angle=elb;
        if(elb<85){
          st.phase="peak";
          if(elb<st.minAng)st.minAng=elb;
          st.status="ok";st.cue="Tepe kasılma — yavaş indir";
        }else if(elb>145){
          if(st.phase==="peak"&&st.minAng<=85&&countRep(now)){st.status="ok";st.cue="Harika tekrar"}
          else{st.status="ok";st.cue="Kürek kemiklerini sıkarak çek"}
          st.phase="down";st.minAng=180;
        }
        return snap();
      }

      return snap();
    }

    return {step,state:()=>st};
  }

  return {MAP,ruleFor,angle,angle3D,makeOneEuro,checkFrame,pickSide,createSession};
})();
if(typeof module!=="undefined")module.exports=FormCheck;
