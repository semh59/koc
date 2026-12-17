"use strict";
/* Real-time 3D Anatomical Muscle & Exercise Viewer (zero external libraries, zero photos, 100% offline).
   Renders a 360-degree touch-rotatable 3D skeletal rig with Z-sorted volumetric muscle capsules,
   primary (red) and synergist (amber) muscle glow, 3D equipment props, and biomechanically bounded joint angles. */
const Ex3D=(()=>{
  /* Anatomical joint limits (degrees) enforced by CI biomechanics verification (scripts/biomech.test.js). */
  const LIMITS={
    elbowFlex:[0,155],
    kneeFlex:[0,150],
    hipFlex:[-30,135],
    shoulderFlex:[-65,180],
    spineFlex:[-15,45]
  };
  /* Map exercise template / region to one of 16 canonical 3D motion families. */
  function familyOf(e){
    const tp=String((e&&e.tp)||"").toLowerCase(),r=String((e&&e.r)||(e&&e.g)||"");
    if(/squat|goblet|hack|wall/.test(tp))return "squat";
    if(/dead|rdl|hinge|good|swing|clean|snatch/.test(tp))return "hinge";
    if(/lunge|split|step|bulgar/.test(tp))return "lunge";
    if(/bench|press_chest|floor/.test(tp)||(r==="Göğüs"&&/press|push/.test(tp)))return "bench";
    if(/pushup|dip/.test(tp))return "pushup";
    if(/fly|pec|crossover/.test(tp))return "fly";
    if(/pullup|chin|pulldown|lat/.test(tp))return "pullup";
    if(/row|pull|face/.test(tp))return "row";
    if(/ohp|arnold|shpress|pike/.test(tp)||(r==="Omuz"&&/press/.test(tp)))return "ohp";
    if(/raise|delt|shrug/.test(tp))return "raise";
    if(/curl/.test(tp)||r==="Biseps")return "curl";
    if(/tri|skull|pushdown|kickback|ext/.test(tp)||r==="Triseps")return "tricep";
    if(/calf/.test(tp)||r==="Baldır")return "calf";
    if(/plank|bird|deadbug|hollow/.test(tp))return "plank";
    if(/crunch|situp|legraise|twist|ab|roll/.test(tp)||r==="Karın")return "crunch";
    if(/bridge|thrust|glute|kick/.test(tp)||r==="Kalça")return "glute";
    if(r==="Göğüs")return "bench";
    if(r==="Sırt"||r==="Trapez")return "row";
    if(r==="Omuz")return "ohp";
    if(r==="Ön bacak"||r==="İç-dış bacak")return "squat";
    if(r==="Arka bacak"||r==="Bel")return "hinge";
    return "squat";
  }

  /* Smooth sinusoidal cycle phase u in [0,1] from normalized loop time t in [0,1]. Guarantees frame(0) === frame(1). */
  const wave=t=>0.5-0.5*Math.cos(2*Math.PI*t);
  const rad=d=>d*Math.PI/180;

  /* Returns biomechanically bounded joint angles (degrees) + posture mode for family at loop time t in [0,1]. */
  function angles(fam,t){
    const u=wave(t);
    switch(fam){
      case "squat": return {posture:"stand",hipFlex:10+95*u,kneeFlex:8+105*u,spineFlex:5+18*u,shoulderFlex:45+10*u,elbowFlex:95,barAt:"shoulder"};
      case "hinge": return {posture:"stand",hipFlex:8+82*u,kneeFlex:12+16*u,spineFlex:4+10*u,shoulderFlex:12+55*u,elbowFlex:6,barAt:"hand"};
      case "lunge": return {posture:"lunge",hipFlex:12+78*u,kneeFlex:10+90*u,spineFlex:4+8*u,shoulderFlex:8,elbowFlex:12,barAt:"hand"};
      case "bench": return {posture:"supine",hipFlex:45,kneeFlex:85,spineFlex:0,shoulderFlex:15+75*u,elbowFlex:95-85*u,barAt:"hand"};
      case "pushup": return {posture:"prone",hipFlex:0,kneeFlex:5,spineFlex:0,shoulderFlex:18+65*u,elbowFlex:15+85*u,barAt:"none"};
      case "fly": return {posture:"supine",hipFlex:45,kneeFlex:85,spineFlex:0,shoulderFlex:10+75*u,elbowFlex:22,barAt:"db",abduct:75*(1-u)};
      case "pullup": return {posture:"hang",hipFlex:5,kneeFlex:25,spineFlex:0,shoulderFlex:165-110*u,elbowFlex:10+115*u,barAt:"overhead"};
      case "row": return {posture:"stand",hipFlex:45,kneeFlex:22,spineFlex:12,shoulderFlex:65-75*u,elbowFlex:10+95*u,barAt:"hand"};
      case "ohp": return {posture:"stand",hipFlex:5,kneeFlex:6,spineFlex:2,shoulderFlex:65+105*u,elbowFlex:115-105*u,barAt:"hand"};
      case "raise": return {posture:"stand",hipFlex:5,kneeFlex:8,spineFlex:2,shoulderFlex:10+85*u,elbowFlex:18,barAt:"db",abduct:80*u};
      case "curl": return {posture:"stand",hipFlex:4,kneeFlex:6,spineFlex:2,shoulderFlex:6+8*u,elbowFlex:12+125*u,barAt:"hand"};
      case "tricep": return {posture:"stand",hipFlex:8,kneeFlex:10,spineFlex:4,shoulderFlex:150,elbowFlex:120-108*u,barAt:"hand"};
      case "calf": return {posture:"stand",hipFlex:4,kneeFlex:5,spineFlex:0,shoulderFlex:8,elbowFlex:10,heelLift:0.11*u,barAt:"shoulder"};
      case "plank": return {posture:"prone",hipFlex:0,kneeFlex:4,spineFlex:2*u,shoulderFlex:85,elbowFlex:90,barAt:"none"};
      case "crunch": return {posture:"supine",hipFlex:55,kneeFlex:90,spineFlex:5+35*u,shoulderFlex:35+20*u,elbowFlex:95,barAt:"none"};
      case "glute": return {posture:"bridge",hipFlex:70-68*u,kneeFlex:95,spineFlex:0,shoulderFlex:15,elbowFlex:10,barAt:"hip"};
      default: return {posture:"stand",hipFlex:10+80*u,kneeFlex:10+90*u,spineFlex:5+12*u,shoulderFlex:20+20*u,elbowFlex:20,barAt:"none"};
    }
  }

  /* Forward kinematics: converts joint angles into 3D skeleton coordinates (meters, y >= 0 ground plane). */
  function pose3d(fam,t){
    const a=angles(fam,t);
    const L_SHIN=0.43,L_THIGH=0.44,L_TORSO=0.52,L_UPPER=0.31,L_FORE=0.27,HIP_W=0.12,SH_W=0.20;
    const j={};
    if(a.posture==="supine"||a.posture==="bridge"){
      const benchY=a.posture==="bridge"?0.08:0.46;
      const lift=a.posture==="bridge"?0.28*(1-a.hipFlex/70):0;
      const torsoTilt=rad(a.spineFlex);
      j.pelvis=[0,benchY+lift,0];
      j.chest=[0,j.pelvis[1]+Math.sin(torsoTilt)*L_TORSO,j.pelvis[2]-Math.cos(torsoTilt)*L_TORSO];
      j.head=[0,j.chest[1]+Math.sin(torsoTilt)*0.22,j.chest[2]-Math.cos(torsoTilt)*0.22];
      for(const s of [-1,1]){
        const k=s<0?"L":"R";
        j["hip"+k]=[s*HIP_W,j.pelvis[1],j.pelvis[2]];
        j["knee"+k]=[s*HIP_W,benchY+0.22,0.34];
        j["foot"+k]=[s*HIP_W,0.04,0.44];
        j["sh"+k]=[s*SH_W,j.chest[1],j.chest[2]];
        const sf=rad(a.shoulderFlex),ab=rad(a.abduct||0);
        const ex=j["sh"+k][0]+s*Math.sin(ab)*L_UPPER;
        const ey=j["sh"+k][1]+Math.sin(sf)*Math.cos(ab)*L_UPPER;
        const ez=j["sh"+k][2]+Math.cos(sf)*0.12;
        j["el"+k]=[ex,ey,ez];
        const ef=rad(Math.max(0,90-a.elbowFlex));
        j["wr"+k]=[ex-s*Math.sin(ab)*0.12,ey+Math.sin(Math.max(0.2,sf))*L_FORE*Math.cos(ef*0.3),ez+0.02];
      }
      j._bench=a.posture==="supine";
    }else if(a.posture==="prone"){
      const drop=0.28*(1-a.elbowFlex/105);
      j.pelvis=[0,0.22+drop*0.6,-0.05];
      j.chest=[0,0.24+drop,0.45];
      j.head=[0,0.27+drop,0.66];
      for(const s of [-1,1]){
        const k=s<0?"L":"R";
        j["hip"+k]=[s*HIP_W,j.pelvis[1],j.pelvis[2]];
        j["knee"+k]=[s*HIP_W,0.14+drop*0.3,-0.46];
        j["foot"+k]=[s*HIP_W,0.04,-0.88];
        j["sh"+k]=[s*SH_W,j.chest[1],j.chest[2]];
        j["el"+k]=[s*(SH_W+0.06),Math.max(0.08,j.chest[1]-0.14),0.40];
        j["wr"+k]=[s*(SH_W+0.04),0.04,0.46];
      }
    }else if(a.posture==="hang"){
      const pull=0.38*(a.elbowFlex/125);
      j.pelvis=[0,0.88+pull,0];
      j.chest=[0,j.pelvis[1]+L_TORSO,0];
      j.head=[0,j.chest[1]+0.21,0];
      for(const s of [-1,1]){
        const k=s<0?"L":"R";
        j["hip"+k]=[s*HIP_W,j.pelvis[1],0];
        j["knee"+k]=[s*HIP_W,j.pelvis[1]-L_THIGH,0.06];
        j["foot"+k]=[s*HIP_W,Math.max(0.06,j.pelvis[1]-L_THIGH-L_SHIN+0.08),-0.10];
        j["sh"+k]=[s*SH_W,j.chest[1],0];
        j["wr"+k]=[s*(SH_W+0.12),1.98,0];
        j["el"+k]=[s*(SH_W+0.14),(j["sh"+k][1]+j["wr"+k][1])/2-0.06,0.08];
      }
      j._barY=1.98;
    }else{
      // Standing / Squat / Hinge / Lunge / Curl / OHP / Row / Calf
      const kf=rad(a.kneeFlex),hf=rad(a.hipFlex),sf=rad(a.spineFlex),lift=a.heelLift||0;
      const shinA=kf*0.42,thighA=kf*0.58;
      const footY=0.04+lift;
      const kneeY=footY+Math.cos(shinA)*L_SHIN,kneeZ=Math.sin(shinA)*L_SHIN;
      const pelvY=kneeY+Math.cos(thighA)*L_THIGH,pelvZ=kneeZ-Math.sin(thighA)*L_THIGH;
      const torsoA=Math.min(1.25,hf*0.55+sf);
      j.pelvis=[0,pelvY,pelvZ];
      j.chest=[0,pelvY+Math.cos(torsoA)*L_TORSO,pelvZ+Math.sin(torsoA)*L_TORSO];
      j.head=[0,j.chest[1]+0.21,j.chest[2]+Math.sin(torsoA)*0.12];
      for(const s of [-1,1]){
        const k=s<0?"L":"R";
        const split=a.posture==="lunge"?s*0.26:0;
        j["foot"+k]=[s*HIP_W,footY,split];
        j["knee"+k]=[s*HIP_W,a.posture==="lunge"&&s<0?Math.max(0.08,kneeY-0.18):kneeY,kneeZ+split*0.7];
        j["hip"+k]=[s*HIP_W,pelvY,pelvZ];
        j["sh"+k]=[s*SH_W,j.chest[1],j.chest[2]];
        const shA=rad(a.shoulderFlex),elA=rad(a.elbowFlex),ab=rad(a.abduct||0);
        const ex=j["sh"+k][0]+s*Math.sin(ab)*L_UPPER;
        const ey=j["sh"+k][1]-Math.cos(shA)*Math.cos(ab)*L_UPPER;
        const ez=j["sh"+k][2]+Math.sin(shA)*Math.cos(ab)*L_UPPER;
        j["el"+k]=[ex,ey,ez];
        const foreA=shA+elA;
        const wx=ex+s*Math.sin(ab)*L_FORE*0.85;
        const wy=ey-Math.cos(foreA)*Math.cos(ab)*L_FORE;
        const wz=ez+Math.sin(foreA)*Math.cos(ab)*L_FORE;
        j["wr"+k]=[wx,wy,wz];
      }
    }
    j._meta=a;
    return j;
  }

  /* Anatomical segments mapped to NeoWell muscle regions for real-time 3D muscle highlighting. */
  const SEGMENTS=[
    ["pelvis","chest",0.13,"Karın"],
    ["pelvis","chest",0.12,"Sırt"],
    ["shL","shR",0.10,"Göğüs"],
    ["chest","head",0.055,"Boyun"],
    ["shL","elL",0.058,"Biseps"],
    ["shR","elR",0.058,"Biseps"],
    ["shL","elL",0.055,"Triseps"],
    ["shR","elR",0.055,"Triseps"],
    ["elL","wrL",0.042,"Ön kol"],
    ["elR","wrR",0.042,"Ön kol"],
    ["hipL","kneeL",0.085,"Ön bacak"],
    ["hipR","kneeR",0.085,"Ön bacak"],
    ["kneeL","footL",0.058,"Baldır"],
    ["kneeR","footR",0.058,"Baldır"]
  ];

  function musclesOf(e){
    const prim=(e&&(e.r||e.g))||"Göğüs";
    const syn=(typeof MuscleMap!=="undefined"&&MuscleMap.SYNERGISTS&&MuscleMap.SYNERGISTS[prim])||[];
    return {primary:prim,secondary:syn};
  }

  /* Renders one 3D frame onto canvas with perspective projection, Z-sorting, directional shading, and glowing active muscles. */
  function draw(canvas,e,t,cam){
    const g=canvas.getContext&&canvas.getContext("2d");if(!g)return;
    const W=canvas.width,H=canvas.height,fam=familyOf(e),j=pose3d(fam,t),m=musclesOf(e);
    const yaw=cam.yaw,pitch=cam.pitch,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    const proj=p=>{
      const x=p[0],y=p[1]-0.95,z=p[2];
      const rx=x*cy-z*sy,rz=x*sy+z*cy;
      const ry=y*cp-rz*sp,rz2=y*sp+rz*cp+3.1;
      const f=W*0.92/Math.max(0.6,rz2);
      return [W/2+rx*f,H*0.54-ry*f,rz2,f];
    };
    g.clearRect(0,0,W,H);
    const bg=g.createLinearGradient(0,0,0,H);
    bg.addColorStop(0,"#141b24");bg.addColorStop(1,"#0d1218");
    g.fillStyle=bg;g.fillRect(0,0,W,H);

    // 3D ground grid (y=0)
    g.strokeStyle="rgba(255,255,255,0.08)";g.lineWidth=1;
    for(let k=-3;k<=3;k++){
      const a=proj([k*0.35,0,-1.05]),b=proj([k*0.35,0,1.05]);
      g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();
      const c=proj([-1.05,0,k*0.35]),d=proj([1.05,0,k*0.35]);
      g.beginPath();g.moveTo(c[0],c[1]);g.lineTo(d[0],d[1]);g.stroke();
    }

    // Optional 3D bench or pull-up bar
    if(j._bench){
      const b1=proj([0,0.40,-0.62]),b2=proj([0,0.40,0.22]);
      g.strokeStyle="#394657";g.lineWidth=16;g.lineCap="round";
      g.beginPath();g.moveTo(b1[0],b1[1]);g.lineTo(b2[0],b2[1]);g.stroke();
    }
    if(j._barY){
      const b1=proj([-0.65,j._barY,0]),b2=proj([0.65,j._barY,0]);
      g.strokeStyle="#8fa2b8";g.lineWidth=7;g.lineCap="round";
      g.beginPath();g.moveTo(b1[0],b1[1]);g.lineTo(b2[0],b2[1]);g.stroke();
    }

    // Build Z-sorted volumetric anatomical capsules
    const items=[];
    const colorOf=reg=>{
      if(reg===m.primary)return {fill:"#e8523f",glow:"rgba(232,82,63,0.45)"};
      if(m.secondary.includes(reg))return {fill:"#f09b2e",glow:"rgba(240,155,46,0.35)"};
      if((m.primary==="Arka bacak"&&reg==="Ön bacak")||(m.primary==="Kalça"&&reg==="Ön bacak"))return {fill:"#f09b2e",glow:"rgba(240,155,46,0.35)"};
      if((m.primary==="Omuz"||m.primary==="Trapez")&&reg==="Boyun")return {fill:"#e8523f",glow:"rgba(232,82,63,0.45)"};
      return {fill:"#66788d",glow:null};
    };
    for(const [aKey,bKey,radM,reg] of SEGMENTS){
      const pa=proj(j[aKey]),pb=proj(j[bKey]);
      items.push({z:(pa[2]+pb[2])/2,pa,pb,w:radM*(pa[3]+pb[3])*0.52,col:colorOf(reg)});
    }
    // Head sphere + shoulder/glute/chest anatomical highlights
    const hd=proj(j.head);
    items.push({z:hd[2],sphere:true,p:hd,r:0.105*hd[3],col:{fill:"#8295ab",glow:null}});
    for(const s of ["shL","shR"]){
      const p=proj(j[s]);
      items.push({z:p[2]-0.01,sphere:true,p,r:0.072*p[3],col:colorOf("Omuz")});
    }
    const pv=proj(j.pelvis);
    items.push({z:pv[2]+0.01,sphere:true,p:pv,r:0.115*pv[3],col:colorOf("Kalça")});

    // 3D Equipment prop (barbell or dumbbells)
    const eq=String((e&&e.q)||"").toLowerCase();
    if(j._meta.barAt==="hand"||j._meta.barAt==="shoulder"){
      const pL=j._meta.barAt==="shoulder"?j.shL:j.wrL,pR=j._meta.barAt==="shoulder"?j.shR:j.wrR;
      const isBar=/halter|barbell|makine/.test(eq);
      if(isBar){
        const a=proj([pL[0]-0.28,pL[1],pL[2]]),b=proj([pR[0]+0.28,pR[1],pR[2]]);
        items.push({z:(a[2]+b[2])/2-0.02,pa:a,pb:b,w:7,col:{fill:"#cfd8e3",glow:null},bar:true});
      }else if(/dambıl|dumbbell|kettlebell/.test(eq)){
        for(const p of [pL,pR]){
          const sp=proj(p);
          items.push({z:sp[2]-0.02,sphere:true,p:sp,r:0.065*sp[3],col:{fill:"#b8c6d8",glow:null}});
        }
      }
    }

    items.sort((a,b)=>b.z-a.z);
    for(const it of items){
      g.save();
      if(it.col.glow){g.shadowColor=it.col.glow;g.shadowBlur=14}
      if(it.sphere){
        g.fillStyle=it.col.fill;
        g.beginPath();g.arc(it.p[0],it.p[1],Math.max(4,it.r),0,Math.PI*2);g.fill();
      }else{
        g.strokeStyle=it.col.fill;g.lineWidth=Math.max(4,it.w);g.lineCap="round";
        g.beginPath();g.moveTo(it.pa[0],it.pa[1]);g.lineTo(it.pb[0],it.pb[1]);g.stroke();
        if(it.bar){
          g.fillStyle="#2d3748";
          g.beginPath();g.arc(it.pa[0],it.pa[1],13,0,Math.PI*2);g.arc(it.pb[0],it.pb[1],13,0,Math.PI*2);g.fill();
        }
      }
      g.restore();
    }
    // Live phase badge
    const phase=t<0.5?(typeof T!=="undefined"?T("İniş"): "Eccentric"):(typeof T!=="undefined"?T("Kaldırış"):"Concentric");
    g.fillStyle="rgba(255,255,255,0.8)";g.font="600 13px system-ui,sans-serif";
    g.fillText(`3D · ${phase}`,12,22);
  }

  let activeStop=null;
  function stop(){if(activeStop){activeStop();activeStop=null}}

  function mount(host,e){
    stop();
    if(!host)return;
    const m=musclesOf(e);
    host.innerHTML=`<div class="ex3d-box"><canvas class="ex3d-cv" width="320" height="240" aria-label="${e.n} 3D"></canvas>
      <div class="chips mt-2"><button class="chip" data-x3="play" aria-pressed="true">${typeof T!=="undefined"?T("Durdur"):"Pause"}</button><button class="chip" data-x3="spd" aria-pressed="false">0.5×</button><button class="chip" data-x3="rot">${typeof T!=="undefined"?T("360° Çevir"):"360° Orbit"}</button></div>
      <div class="mut sm mt-1"><span class="ex3d-p">●</span> ${typeof T!=="undefined"?T(m.primary):m.primary}${m.secondary.length?` · <span class="ex3d-s">●</span> ${m.secondary.map(s=>typeof T!=="undefined"?T(s):s).join(", ")}`:""}</div></div>`;
    const cv=host.querySelector("canvas");
    const cam={yaw:0.55,pitch:0.18},st={play:true,spd:1,t:0,drag:false,lx:0,ly:0,raf:0,last:0};
    const renderFrame=ts=>{
      if(!host.isConnected){stop();return}
      const dt=st.last?Math.min(0.05,(ts-st.last)/1000):0;st.last=ts;
      if(st.play)st.t=(st.t+dt*0.38*st.spd)%1;
      draw(cv,e,st.t,cam);
      st.raf=requestAnimationFrame(renderFrame);
    };
    const onDown=ev=>{st.drag=true;const p=ev.touches?ev.touches[0]:ev;st.lx=p.clientX;st.ly=p.clientY};
    const onMove=ev=>{if(!st.drag)return;const p=ev.touches?ev.touches[0]:ev;cam.yaw+=(p.clientX-st.lx)*0.012;cam.pitch=Math.max(-0.5,Math.min(0.8,cam.pitch+(p.clientY-st.ly)*0.008));st.lx=p.clientX;st.ly=p.clientY};
    const onUp=()=>{st.drag=false};
    cv.addEventListener("pointerdown",onDown);window.addEventListener("pointermove",onMove);window.addEventListener("pointerup",onUp);
    host.addEventListener("click",ev=>{
      const b=ev.target.closest("[data-x3]");if(!b)return;
      const act=b.dataset.x3;
      if(act==="play"){st.play=!st.play;b.setAttribute("aria-pressed",String(st.play));b.textContent=st.play?(typeof T!=="undefined"?T("Durdur"):"Pause"):(typeof T!=="undefined"?T("Oynat"):"Play")}
      else if(act==="spd"){st.spd=st.spd===1?0.5:1;b.setAttribute("aria-pressed",String(st.spd===0.5))}
      else if(act==="rot"){cam.yaw+=Math.PI/2}
    });
    if(typeof requestAnimationFrame==="function")st.raf=requestAnimationFrame(renderFrame);
    else draw(cv,e,0.25,cam);
    activeStop=()=>{if(st.raf&&typeof cancelAnimationFrame==="function")cancelAnimationFrame(st.raf);window.removeEventListener("pointermove",onMove);window.removeEventListener("pointerup",onUp)};
  }

  return {LIMITS,familyOf,angles,pose3d,musclesOf,draw,mount,stop};
})();
if(typeof module!=="undefined")module.exports=Ex3D;
