"use strict";
/* Studio 3D Anatomical Muscle & Exercise Execution Viewer powered by Nano Banana 3D CGI renders.
   - Displays photorealistic 3D sculpted anatomical athlete (front/back) with calibrated SVG muscle glow overlays across all 15 NeoWell muscle regions.
   - Displays animated 2-phase 3D exercise execution demos (Start <-> Peak contraction) for core movement archetypes, replacing 2D stick figures. */
const Ex3D=(()=>{
  const _t=s=>typeof T==="function"?T(s):s;

  /* 3D movement sprites under www/ex3d/mv/<key>-{0,1}.webp (19 studio 3D archetypes covering ~95% of EXDB) */
  const MOVES={
    squat:"squat",chairstand:"squat",legpress:"squat",
    bench:"bench",incline:"bench",
    hinge:"hinge",backext:"hinge",
    row:"row",seatedrow:"row",
    ohp:"ohp",
    curl:"curl",
    crunch:"crunch",situp:"crunch",
    stretch:"stretch",hamstretch:"stretch",qstretch:"stretch",armstretch:"stretch",neckstretch:"stretch",twiststretch:"stretch",
    latraise:"latraise",raise:"latraise",frontraise:"latraise",
    pushup:"pushup",
    pushdown:"pushdown",tricep:"pushdown",overheadext:"pushdown",skull:"pushdown",kickback:"pushdown",
    lunge:"lunge",stepup:"lunge",
    fly:"fly",
    pullup:"pullup",pulldown:"pullup",hangraise:"pullup",
    calf:"calf",
    plank:"plank",climber:"plank",legraise:"plank",
    dips:"dips",
    shrug:"shrug",
    legcurl:"legcurl",legext:"legcurl",legspread:"legcurl"
  };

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
    const tp=ex&&ex.tp;
    return tp&&MOVES[tp]?MOVES[tp]:null;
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

  function mount(host,ex){
    if(!host)return null;
    const {pri,sec}=resolveMuscles(ex);
    const mv=moveKey(ex);
    let mode=mv?"mv":"body";
    let side=defaultSide(pri);
    let playing=true,peak=false,timer=null;

    host.innerHTML=`<div class="ex3d-box">
      <div class="ex3d-stage" id="ex3dstg"></div>
      <div class="chips my-2" id="ex3dctl"></div>
      <div class="mut sm"><span class="ex3d-p">●</span> ${_t("Birincil")}: <b>${_t(pri)}</b>${sec.length?` · <span class="ex3d-s">●</span> ${_t("İkincil")}: ${sec.map(s=>_t(s)).join(", ")}`:""}</div>
    </div>`;

    const stg=host.querySelector("#ex3dstg");
    const ctl=host.querySelector("#ex3dctl");

    function stopTimer(){if(timer){clearInterval(timer);timer=null}}

    function startTimer(){
      stopTimer();
      if(!playing||mode!=="mv")return;
      timer=setInterval(()=>{
        if(!document.body.contains(host)){stopTimer();return}
        peak=!peak;
        const box=stg.querySelector(".ex3d-mv");
        const tag=stg.querySelector(".ex3d-tag");
        if(box)box.classList.toggle("peak",peak);
        if(tag)tag.textContent=peak?_t("Tepe"):_t("Başlangıç");
      },1400);
    }

    function render(){
      stopTimer();
      if(mode==="mv"&&mv){
        peak=false;
        stg.innerHTML=`<div class="ex3d-mv"><img src="ex3d/mv/${mv}-0.webp" alt=""><img class="ex3d-mv-b" src="ex3d/mv/${mv}-1.webp" alt=""><span class="ex3d-tag">${_t("Başlangıç")}</span></div>`;
        ctl.innerHTML=`<button type="button" class="chip" data-e3="mv" aria-pressed="true">${_t("3D Hareket")}</button><button type="button" class="chip" data-e3="body" aria-pressed="false">${_t("3D Kaslar")}</button><button type="button" class="chip" data-e3="play" aria-pressed="${playing}">${playing?_t("Duraklat"):_t("Oynat")}</button>`;
        startTimer();
      }else{
        const imgSrc=side==="b"?"ex3d/body-back.webp":"ex3d/body-front.webp";
        stg.innerHTML=`<div class="ex3d-body"><img src="${imgSrc}" alt="">${muscleSvg(pri,sec,side)}</div>`;
        const bodyEl=stg.querySelector(".ex3d-body");
        if(bodyEl){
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
      const a=b.dataset.e3;
      if(a==="mv"){mode="mv";render()}
      else if(a==="body"){mode="body";render()}
      else if(a==="front"){mode="body";side="f";render()}
      else if(a==="back"){mode="body";side="b";render()}
      else if(a==="play"){playing=!playing;b.textContent=playing?_t("Duraklat"):_t("Oynat");b.setAttribute("aria-pressed",String(playing));startTimer()}
    });

    render();
    return {stop:stopTimer};
  }

  return {MOVES,MUSCLES,BACK_REGIONS,resolveMuscles,moveKey,defaultSide,muscleSvg,mount};
})();
if(typeof module!=="undefined")module.exports=Ex3D;
