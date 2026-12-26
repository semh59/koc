"use strict";
/* Optional on-device camera form check sheet UI.
   Runs 100% locally via Capacitor PosePlugin (MediaPipe PoseLandmarker VIDEO + 3D worldLandmarks) + FormCheck engine.
   Includes real-time TTS voice coaching (coach / count-only / mute) with 4.5s cooldown so users never have to stare at the screen. */
const FormCheckUI=(()=>{
  const _t=s=>typeof T==="function"?T(s):s;
  const BONES=[["ls","rs"],["ls","le"],["le","lw"],["rs","re"],["re","rw"],["ls","lh"],["rs","rh"],["lh","rh"],["lh","lk"],["lk","la"],["rh","rk"],["rk","ra"]];

  let activeCleanup=null;

  function stop(){
    if(activeCleanup){const fn=activeCleanup;activeCleanup=null;fn()}
  }

  function speakCue(text){
    if(!text)return;
    const sp=typeof plugin==="function"?plugin("Speech"):null;
    if(sp&&sp.speak){sp.speak({text,lang:typeof T==="function"&&T.locale?T.locale():"tr-TR"}).catch(e=>console.warn("nw:fc-speak",e?.name||"err"));return}
    if(typeof speechSynthesis!=="undefined"){
      try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=typeof T==="function"&&T.locale?T.locale():"tr-TR";speechSynthesis.speak(u)}catch(e){console.warn("nw:fc-tts",e?.name||"err")}
    }
  }

  function drawSkeleton(ctx,w,h,lm,status){
    ctx.clearRect(0,0,w,h);
    if(!lm)return;
    const cs=getComputedStyle(document.documentElement);
    const col=cs.getPropertyValue(status==="warn"?"--warn":status==="ok"?"--ok":"--mut").trim()||"currentColor";
    ctx.lineWidth=3;ctx.lineCap="round";ctx.strokeStyle=col;ctx.fillStyle=col;
    for(const [a,b] of BONES){
      const pa=lm[a],pb=lm[b];
      if(!pa||!pb||pa.v<0.5||pb.v<0.5)continue;
      ctx.beginPath();ctx.moveTo(pa.x*w,pa.y*h);ctx.lineTo(pb.x*w,pb.y*h);ctx.stroke();
    }
    for(const k of Object.keys(lm)){
      const p=lm[k];if(!p||p.v<0.5)continue;
      ctx.beginPath();ctx.arc(p.x*w,p.y*h,5,0,Math.PI*2);ctx.fill();
    }
  }

  async function open(ex){
    stop();
    const kind=FormCheck.ruleFor(ex);
    if(!kind)return;
    const pose=typeof plugin==="function"?plugin("Pose"):null;
    const sess=FormCheck.createSession(kind);
    let facing="user",voiceMode="coach",stream=null,running=false,busy=false,timer=null;
    let lastSpokenAt=0,lastSpokenCue="",lastReps=0;

    openSheet(`<h3>${esc(typeof EX_GLOBAL!=="undefined"?EX_GLOBAL.name(ex):ex.n)} · ${_t("Form Kontrolü")}</h3>
      <p class="hint flush">${_t("Görüntü kaydedilmez ve internete gönderilmez; analiz tamamen telefonda yapılır. Genel duruş geri bildirimidir, tıbbi ya da antrenör onayı değildir.")}</p>
      <div class="fc-stage my-2" id="fcstg">
        <video id="fcvid" playsinline muted autoplay></video>
        <canvas id="fccv"></canvas>
        <div class="fc-hud"><span id="fccnt" class="num">0</span> <span id="fcang" class="mut sm"></span></div>
        <div class="fc-cue" id="fccue">${_t("Hazırlanıyor...")}</div>
      </div>
      <div class="chips my-2">
        <button type="button" class="chip" id="fcflip">${_t("Kamera çevir")}</button>
        <button type="button" class="chip" id="fcvoice" aria-pressed="true">${_t("Sesli koç")}</button>
        <button type="button" class="chip" id="fcreset">${_t("Sıfırla")}</button>
      </div>
      <button type="button" class="btn ghost" id="fcclose">${_t("Kapat")}</button>`);

    const vid=$("#fcvid"),cv=$("#fccv"),cntEl=$("#fccnt"),angEl=$("#fcang"),cueEl=$("#fccue"),vBtn=$("#fcvoice");
    const cap=document.createElement("canvas");cap.width=240;cap.height=320;
    const capCtx=cap.getContext("2d");

    const cleanup=()=>{
      running=false;
      if(timer){clearInterval(timer);timer=null}
      if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}
      if(pose&&pose.release)pose.release().catch(e=>console.warn("nw:fc-release",e?.name||"err"));
    };
    activeCleanup=cleanup;

    $("#fcclose").onclick=()=>{cleanup();closeSheet()};
    $("#fcreset").onclick=()=>{
      const s=sess.state();s.reps=0;s.holdSec=0;s.phase="up";lastReps=0;
      if(cntEl)cntEl.textContent="0";
    };
    $("#fcflip").onclick=()=>{facing=facing==="user"?"environment":"user";startCam()};
    if(vBtn)vBtn.onclick=()=>{
      voiceMode=voiceMode==="coach"?"count":voiceMode==="count"?"mute":"coach";
      vBtn.textContent=voiceMode==="coach"?_t("Sesli koç"):voiceMode==="count"?_t("Sadece say"):_t("Sessiz");
      vBtn.setAttribute("aria-pressed",String(voiceMode!=="mute"));
    };

    async function startCam(){
      if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}
      if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
        if(cueEl)cueEl.textContent=_t("Bu cihazda canlı kamera desteği bulunamadı.");
        return;
      }
      try{
        if(pose&&pose.ensurePermission)await pose.ensurePermission();
        stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:facing,width:{ideal:480},height:{ideal:640}},audio:false});
        if(!running){stream.getTracks().forEach(t=>t.stop());return}
        if(vid){vid.srcObject=stream;await vid.play()}
      }catch(_){
        if(cueEl)cueEl.textContent=_t("Kamera izni verilmedi. İstersen ayarlardan izin verebilirsin.");
      }
    }

    running=true;
    if(!pose||!pose.analyzeFrame){
      await startCam();
      if(cueEl)cueEl.textContent=_t("Cihaz içi poz algılama Android uygulamasında çalışır.");
      return;
    }

    try{
      if(cueEl)cueEl.textContent=_t("Cihaz içi poz modeli hazırlanıyor (ilk seferde ~5,5 MB)...");
      await pose.ensureModel();
      await startCam();
      if(cueEl)cueEl.textContent=_t("Kameraya yan ya da çapraz dur");
      timer=setInterval(async()=>{
        if(!running||busy||!vid||!document.body.contains(vid)||vid.readyState<2)return;
        busy=true;
        try{
          capCtx.drawImage(vid,0,0,cap.width,cap.height);
          const b64=cap.toDataURL("image/jpeg",0.65).split(",")[1];
          const res=await pose.analyzeFrame({base64:b64});
          if(!running)return;
          const lm=res&&res.landmarks?res.landmarks:null;
          const wlm=res&&res.worldLandmarks?res.worldLandmarks:null;
          const now=Date.now();
          const st=sess.step(lm,now,wlm);
          if(cv){
            cv.width=vid.videoWidth||240;cv.height=vid.videoHeight||320;
            drawSkeleton(cv.getContext("2d"),cv.width,cv.height,lm,st.status);
          }
          if(cntEl)cntEl.textContent=kind==="plank"?`${Math.floor(st.holdSec)} sn`:String(st.reps);
          if(angEl)angEl.textContent=st.angle!=null?`${st.angle}° · %${st.quality}`:"";
          if(cueEl){
            cueEl.textContent=_t(st.cue);
            cueEl.dataset.st=st.status;
          }
          if(voiceMode!=="mute"){
            if(st.reps>lastReps){
              lastReps=st.reps;
              speakCue(String(st.reps));
            }else if(voiceMode==="coach"&&st.status==="warn"&&(now-lastSpokenAt)>4500&&st.cue!==lastSpokenCue){
              lastSpokenAt=now;lastSpokenCue=st.cue;
              speakCue(_t(st.cue));
            }
          }
        }catch(e){console.warn("nw:fc-frame",e?.name||"err")}
        finally{busy=false}
      },120);
    }catch(_){
      if(cueEl)cueEl.textContent=_t("Poz modeli indirilemedi. İnternet bağlantını kontrol edip tekrar dene.");
    }
  }

  return {open,stop};
})();
if(typeof module!=="undefined")module.exports=FormCheckUI;
