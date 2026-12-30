"use strict";
/* Studio 3D Anatomical Muscle & Exercise Execution Viewer powered by Nano Banana 3D CGI renders.
   - Displays photorealistic 3D sculpted anatomical athlete (front/back) with calibrated SVG muscle glow overlays across all 15 NeoWell muscle regions.
   - Displays animated 2-phase 3D exercise execution demos (Start <-> Peak contraction) for core movement archetypes, replacing 2D stick figures. */
const Ex3D=(()=>{
  const _t=s=>typeof T==="function"?T(s):s;
  const _esc=s=>typeof esc==="function"?esc(s):String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  /* Strict 1-to-1 movement sprites under www/ex3d/mv/<key>-{0,1}.webp (never show a mismatched exercise image) */
  const MOVES={
    squat:"squat",
    bench:"bench",
    hinge:"hinge",
    row:"row",
    ohp:"ohp",
    curl:"curl",
    crunch:"crunch",
    hamstretch:"stretch",stretch:"stretch",
    latraise:"latraise",
    pushup:"pushup",
    pushdown:"pushdown",
    lunge:"lunge",
    fly:"fly",
    pullup:"pullup",
    calf:"calf",
    plank:"plank",
    dips:"dips",
    shrug:"shrug",
    legcurl:"legcurl"
  };

  /* Movement sprites whose frame 0 is unsafe/misleading on disk (currently none after plank-0 replacement);
     any entry here renders only the verified frame as a static pose with no fake animation/scrubber. */
  const STATIC_MV={};

  /* Posterior-dominant muscles auto-open the Back 3D anatomical view */
  const BACK_REGIONS=new Set(["Sırt","Kalça","Arka bacak","Triseps","Baldır","Trapez","Bel","Boyun"]);

  /* Calibrated anatomical muscle overlay ellipses on 300x400 viewBox matching ex3d/body-front.webp & body-back.webp.
     Each entry: {f: [[cx,cy,rx,ry,rot], ...], b: [[cx,cy,rx,ry,rot], ...]}. */
  const MUSCLES={
    "Göğüs":{f:[[130,114,20,14,-6],[170,114,20,14,6]],b:[]},
    "Omuz":{f:[[103,103,13,15,20],[197,103,13,15,-20]],b:[[104,102,13,14,18],[196,102,13,14,-18]]},
    "Sırt":{f:[],b:[[127,138,16,24,14],[173,138,16,24,-14],[150,126,18,16,0]]},
    "Trapez":{f:[[126,88,12,7,-18],[174,88,12,7,18]],b:[[150,104,22,22,0]]},
    "Boyun":{f:[[150,78,10,10,0]],b:[[150,76,10,10,0]]},
    "Bel":{f:[],b:[[150,168,17,15,0]]},
    "Biseps":{f:[[95,137,9,18,12],[205,137,9,18,-12]],b:[]},
    "Triseps":{f:[],b:[[95,135,9,18,10],[205,135,9,18,-10]]},
    "Ön kol":{f:[[81,176,8,20,16],[219,176,8,20,-16]],b:[[83,176,8,20,14],[217,176,8,20,-14]]},
    "Karın":{f:[[150,158,15,32,0],[130,162,8,20,6],[170,162,8,20,-6]],b:[]},
    "Kalça":{f:[],b:[[134,199,18,18,0],[166,199,18,18,0]]},
    "Ön bacak":{f:[[130,248,16,38,4],[170,248,16,38,-4]],b:[]},
    "İç-dış bacak":{f:[[140,242,8,28,-6],[160,242,8,28,6],[119,240,7,26,6],[181,240,7,26,-6]],b:[]},
    "Arka bacak":{f:[],b:[[132,250,14,34,2],[168,250,14,34,-2]]},
    "Baldır":{f:[[124,316,9,24,2],[176,316,9,24,-2]],b:[[128,316,12,26,0],[172,316,12,26,0]]},
    "Tüm vücut":{
      f:[[130,114,18,13,-6],[170,114,18,13,6],[103,103,12,13,20],[197,103,12,13,-20],[150,158,14,28,0],[130,248,15,34,4],[170,248,15,34,-4]],
      b:[[127,138,15,22,14],[173,138,15,22,-14],[134,199,17,17,0],[166,199,17,17,0],[132,250,13,30,2],[168,250,13,30,-2]]
    }
  };

  function resolveMuscles(ex){
    const pri=(ex&&(ex.r||ex.g))||"Tüm vücut";
    const sec=(ex&&Array.isArray(ex.sec)&&ex.sec.length)?ex.sec:(typeof MuscleMap!=="undefined"&&MuscleMap.SYNERGISTS&&MuscleMap.SYNERGISTS[pri])||[];
    return {pri,sec};
  }

  function moveKey(ex){
    if(!ex||!ex.tp||!MOVES[ex.tp])return null;
    const key=MOVES[ex.tp];
    // Never swap stretch/plyo exercises with generic strength animations (except dedicated hamstring stretch).
    if(ex.c==="p")return null;
    if(ex.c==="e"&&key!=="stretch")return null;
    const en=(typeof EX_GLOBAL!=="undefined"&&EX_GLOBAL.EN&&EX_GLOBAL.EN[ex.id])||ex.en||ex.n||"";
    const s=(en+" "+(ex.n||"")+" "+(ex.id||"")).toLowerCase();
    // Reject obvious visual mismatches so real exercise-specific photos + 3D muscle body show instead
    if(/\b(wrist|finger|neck|sled|prowler|throw|slam|sprint|handstand|car drivers?|crucifix|iron cross|rollout|roller|cat|inchworm|pistol|hack|smith|machine|lever|leverage|pec deck|leg press|ball|band|banded|bands|cable|seated|lying|decline|incline|floor|preacher|spider|concentration|upright|rotation|halo|windmill|stone|keg|tire|yoke|farmer|carry|ring|suspended|chains?|turkish|smr|isometric|dynamic|squeeze|pinch|circles?)\b/.test(s)){
      if(key==="pushdown"&&/\bcable\b/.test(s)&&!/\b(low|incline|lying|overhead|one[- ]?arm|one arm|single[- ]?arm|tek kol)\b/.test(s))return key;
      if(key==="legcurl"&&/\b(lying|machine)\b/.test(s)&&/\b(leg curl|hamstring)\b/.test(s))return key;
      if(key==="crunch"&&/\blying\b/.test(s))return key;
      return null;
    }
    if(key==="bench"){
      if(ex.r&&ex.r!=="Göğüs")return null;
      if(/\b(dumbbell|dambıl|kettlebell|single|one-arm|one arm|pullover|push[- ]?ups?|pushups|svend|around the worlds?|chain|cross over|forward drag|thrust|drop push|chest push)\b/.test(s))return null;
    }
    if(key==="squat"){
      if(ex.r&&ex.r!=="Ön bacak"&&ex.r!=="Kalça")return null;
      if(s.trim()&&!/\bsquats?\b/.test(s))return null;
      if(/\b(jump|sissy|jerk|plate movers?|one leg|single-leg|one[- ]?arm|one arm|kneeling|chair|jefferson|zercher)\b/.test(s))return null;
    }
    if(key==="hinge"){
      if(/\b(clean|snatch|jerk|swing|toe touch|skip|hop|jump|claw|acceleration|linear|glute ham|slides?|stairs|prone|car deadlift|rickshaw|one-arm side|one[- ]?leg|single[- ]?leg|tek bacak)\b/.test(s))return null;
      if(s.trim()&&!/\b(deadlift|rdl|good morning|rack pull)\b/.test(s))return null;
    }
    if(key==="row"){
      if(ex.r&&ex.r!=="Sırt")return null;
      if(/\b(pull[- ]?ups?|pull ups?|pullups?|chins?|muscle|upright|rower|rope|london bridges?|pulley|leverage|inverted|renegade|shotgun|landmine|long bar|longrow|t-bar|tbar|chest-supported|bodyweight|mid rows?|one[- ]?arm|one arm)\b/.test(s))return null;
    }
    if(key==="ohp"){
      if(ex.r&&ex.r!=="Omuz")return null;
      if(/\b(clean|jerk|push press|board|tricep|ez-bar|ez bar|cuban|bradford|bent press|anti-gravity|pirate|side lateral|low-pulley|deltoid raise|dumbbell raise|front barbell raise|power partials|arm drill|jammer|log lift|circus bell|rack delivery|return push|see-saw|one[- ]?arm|one arm|tek kol)\b/.test(s))return null;
      if(s.trim()&&!/\bpress(es)?\b/.test(s))return null;
    }
    if(key==="fly"){
      if(ex.r&&ex.r!=="Göğüs")return null;
      if(/\b(reverse|stride|jump|crossover|squeeze|stretch|one-arm|one arm|bodyweight)\b/.test(s))return null;
    }
    if(key==="lunge"){
      if(/\b(stretch|flexor|calf|groin|world's greatest|turkish|pass through|jump|splits? jump)\b/.test(s))return null;
      if(s.trim()&&!/\b(lunge|lunges|split squat)\b/.test(s))return null;
    }
    if(key==="legcurl"){
      if(ex.r&&ex.r!=="Arka bacak")return null;
      if(/\b(kickback|standing|seated|ball|manual|partner)\b/.test(s))return null;
    }
    if(key==="calf"){
      if(/\b(single-leg|one-leg|tek bacak|yükseltili|calfdbstep|donkey|rocking|leg press)\b/.test(s))return null;
    }
    if(key==="dips"){
      if(/\bbench dips?\b/.test(s))return null;
    }
    if(key==="shrug"){
      if(ex.r&&ex.r!=="Trapez")return null;
      if(s.trim()&&!/\bshrug\b/.test(s))return null;
      if(/\b(behind|arkadan|bbshrugback)\b/.test(s))return null;
    }
    if(key==="crunch"){
      if(ex.r&&ex.r!=="Karın")return null;
      if(/\b(rope|sledgehammer|wind sprints?|figure 8|pass between|180|landmine|plate twist|spell caster|fallout|otis|cocoons?|butt-ups|bottoms up|elbow to knee|gorilla chin|lower-back)\b/.test(s))return null;
    }
    if(key==="plank"){
      if(ex.r&&ex.r!=="Karın")return null;
      if(/\b(wiper|side plank|push[- ]?up to)\b/.test(s))return null;
    }
    if(key==="pullup"){
      if(ex.r&&ex.r!=="Sırt"&&ex.r!=="Trapez")return null;
      if(/\b(muscle[- ]?up|scap|one[- ]?arm|one arm|weighted|rope|gironda|sternum)\b/.test(s))return null;
    }
    if(key==="pushdown"){
      if(ex.r&&ex.r!=="Triseps")return null;
      if(s.trim()&&!/\b(pushdown|cable triceps|cable pushdown)\b/.test(s))return null;
      if(/\b(one[- ]?arm|one arm|tek kol)\b/.test(s))return null;
    }
    if(key==="latraise"&&/\b(one[- ]?arm|one arm|tek kol)\b/.test(s))return null;
    if(key==="pushup"){
      if(/\b(plyo|plyometric|sıçramalı|off of a|close[- ]?and[- ]?wide|one[- ]?arm|one arm|tek kol)\b/.test(s))return null;
    }
    if(key==="stretch"&&(s.trim()&&!/\bhamstring\b/.test(s)||/\b(leg[- ]?up|bacak yukarı)\b/.test(s)))return null;
    if(key==="curl"){
      if(ex.r&&ex.r!=="Biseps")return null;
      if(/\breverse plate\b/.test(s))return null;
    }
    return key;
  }

  function defaultSide(pri){
    return BACK_REGIONS.has(pri)?"b":"f";
  }

  function muscleSvg(pri,sec,side){
    const shapes=[];
    const add=(reg,cls)=>{
      const m=MUSCLES[reg];if(!m)return;
      const list=m[side]||[];
      for(const [cx,cy,rx,ry,rot] of list){
        shapes.push(`<ellipse class="${cls}" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${rot?` transform="rotate(${rot} ${cx} ${cy})"`:""}/>`);
      }
    };
    for(const s of sec)if(s!==pri)add(s,"m3d-sec");
    add(pri,"m3d-pri");
    return `<svg class="ex3d-svg" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><filter id="m3d-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5.5"/></filter></defs>${shapes.join("")}</svg>`;
  }

  let activeStop=null;
  const reducedMotion=()=>typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion:reduce)").matches;
  function stop(){if(activeStop){const fn=activeStop;activeStop=null;fn()}}

  function mount(host,ex){
    if(!host)return null;
    stop();
    const {pri,sec}=resolveMuscles(ex);
    const mv=moveKey(ex);
    let mode=mv?"mv":"body";
    let side=defaultSide(pri);
    let playing=!reducedMotion(),prog=0,raf=0,t0=0;

    host.innerHTML=`<div class="ex3d-box">
      <div class="ex3d-stage" id="ex3dstg"></div>
      <div class="chips my-2" id="ex3dctl"></div>
      <div class="mut sm"><span class="ex3d-p" aria-hidden="true">●</span> ${_t("Birincil")}: <b>${_esc(_t(pri))}</b>${sec.length?` · <span class="ex3d-s" aria-hidden="true">●</span> ${_t("İkincil")}: ${sec.map(s=>_esc(_t(s))).join(", ")}`:""}</div>
    </div>`;

    const stg=host.querySelector("#ex3dstg");
    const ctl=host.querySelector("#ex3dctl");

    function stopTimer(){if(raf){cancelAnimationFrame(raf);raf=0}}
    activeStop=stopTimer;

    function applyProg(p){
      prog=Math.max(0,Math.min(1,p));
      const imgB=stg.querySelector(".ex3d-mv-b");
      const tag=stg.querySelector(".ex3d-tag");
      const rng=stg.querySelector(".ex3d-rng");
      if(imgB)imgB.style.opacity=prog.toFixed(3);
      if(tag)tag.textContent=prog>=0.5?_t("Tepe"):_t("Başlangıç");
      if(rng&&document.activeElement!==rng)rng.value=String(Math.round(prog*100));
    }

    function startTimer(){
      stopTimer();
      if(!playing||mode!=="mv")return;
      t0=performance.now();
      const tick=now=>{
        if(!playing||mode!=="mv"||!document.body.contains(host)){stopTimer();return}
        const phase=((now-t0)%3200)/3200;
        const p=0.5-0.5*Math.cos(phase*Math.PI*2);
        applyProg(p);
        raf=requestAnimationFrame(tick);
      };
      raf=requestAnimationFrame(tick);
    }

    function render(){
      stopTimer();
      stg.onpointermove=stg.onpointerup=stg.onpointercancel=stg.onpointerleave=null;
      if(mode==="mv"&&mv){
        const sf=Object.prototype.hasOwnProperty.call(STATIC_MV,mv)?STATIC_MV[mv]:null;
        if(sf!==null){
          stg.innerHTML=`<div class="ex3d-mv ex3d-mv-static"><img src="ex3d/mv/${mv}-${sf}.webp" alt=""></div>`;
          ctl.innerHTML=`<button type="button" class="chip" data-e3="mv" aria-pressed="true">${_t("3D Hareket")}</button><button type="button" class="chip" data-e3="body" aria-pressed="false">${_t("3D Kaslar")}</button>`;
        }else{
          const initVal=Math.round(prog*100);
          stg.innerHTML=`<div class="ex3d-mv"><img src="ex3d/mv/${mv}-0.webp" alt=""><img class="ex3d-mv-b" src="ex3d/mv/${mv}-1.webp" alt=""><span class="ex3d-tag">${prog>=0.5?_t("Tepe"):_t("Başlangıç")}</span><input type="range" min="0" max="100" value="${initVal}" class="ex3d-rng" aria-label="${_t("Başlangıç")} - ${_t("Tepe")}"></div>`;
          applyProg(prog);
          const rng=stg.querySelector(".ex3d-rng");
          if(rng)rng.oninput=()=>{playing=false;stopTimer();applyProg(+rng.value/100);const pb=ctl.querySelector('[data-e3="play"]');if(pb){pb.textContent=_t("Oynat");pb.setAttribute("aria-pressed","false")}};
          ctl.innerHTML=`<button type="button" class="chip" data-e3="mv" aria-pressed="true">${_t("3D Hareket")}</button><button type="button" class="chip" data-e3="body" aria-pressed="false">${_t("3D Kaslar")}</button><button type="button" class="chip" data-e3="play" aria-pressed="${playing}">${playing?_t("Duraklat"):_t("Oynat")}</button>`;
          startTimer();
        }
      }else{
        const imgSrc=side==="b"?"ex3d/body-back.webp":"ex3d/body-front.webp";
        stg.innerHTML=`<div class="ex3d-body"><img src="${imgSrc}" alt="">${muscleSvg(pri,sec,side)}</div>`;
        const bodyEl=stg.querySelector(".ex3d-body");
        if(bodyEl&&!reducedMotion()){
          const reset=()=>{bodyEl.style.transform=""};
          stg.onpointermove=ev=>{
            if(ev.pointerType==="mouse"&&!(ev.buttons&1))return;
            const r=stg.getBoundingClientRect();
            const nx=((ev.clientX-r.left)/Math.max(1,r.width)-0.5)*2;
            const ny=((ev.clientY-r.top)/Math.max(1,r.height)-0.5)*2;
            bodyEl.style.transform=`rotateY(${(nx*14).toFixed(1)}deg) rotateX(${(-ny*8).toFixed(1)}deg)`;
          };
          stg.onpointerup=reset;stg.onpointercancel=reset;stg.onpointerleave=reset;
        }
        ctl.innerHTML=(mv?`<button type="button" class="chip" data-e3="mv" aria-pressed="false">${_t("3D Hareket")}</button>`:"")+
          `<button type="button" class="chip" data-e3="front" aria-pressed="${side==="f"}">${_t("Ön")}</button>`+
          `<button type="button" class="chip" data-e3="back" aria-pressed="${side==="b"}">${_t("Arka")}</button>`;
      }
    }

    ctl.addEventListener("click",ev=>{
      const b=ev.target.closest("[data-e3]");if(!b)return;
      const a=b.dataset.e3,hadFocus=document.activeElement===b;
      if(a==="mv"){mode="mv";render()}
      else if(a==="body"){mode="body";render()}
      else if(a==="front"){mode="body";side="f";render()}
      else if(a==="back"){mode="body";side="b";render()}
      else if(a==="play"){playing=!playing;b.textContent=playing?_t("Duraklat"):_t("Oynat");b.setAttribute("aria-pressed",String(playing));startTimer();return}
      else return;
      if(hadFocus){
        const sel=a==="body"?`[data-e3="${side==="b"?"back":"front"}"]`:`[data-e3="${a}"]`;
        const nxt=ctl.querySelector(sel)||ctl.querySelector("[data-e3]");
        if(nxt)nxt.focus({preventScroll:true});
      }
    });

    render();
    return {stop:()=>{if(activeStop===stopTimer)activeStop=null;stopTimer()}};
  }

  return {MOVES,STATIC_MV,MUSCLES,BACK_REGIONS,resolveMuscles,moveKey,defaultSide,muscleSvg,mount,stop};
})();
if(typeof module!=="undefined")module.exports=Ex3D;
