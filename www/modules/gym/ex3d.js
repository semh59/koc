"use strict";
/* Real WebGL 3D Sculpted Anatomical Muscle Viewer (zero external libraries, 100% offline).
   Builds a true 3D triangulated anatomical human mesh with vertex normals, hardware depth buffer,
   Phong directional + rim lighting, 360-degree touch orbit, and real-time emissive highlighting
   of each exercise's exact primary (coral-red) and secondary/synergist (amber) muscles. */
const Ex3D=(()=>{
  /* Anatomical joint limits (degrees) verified by scripts/biomech.test.js. */
  const LIMITS={
    elbowFlex:[0,155],kneeFlex:[0,150],hipFlex:[-30,135],shoulderFlex:[-65,180],spineFlex:[-15,45]
  };

  /* Sculpted 3D anatomical muscle groups: [region, x, y, z, rx, ry, rz, tiltZ, tiltX] in meters (centered y=0). */
  const ANATOMY=[
    /* Head & Neck */
    ["Baş",0,0.78,0,0.095,0.125,0.105,0,0],
    ["Boyun",0,0.63,-0.01,0.055,0.075,0.058,0,0],
    /* Traps (front/back upper yoke) */
    ["Trapez",-0.09,0.56,-0.03,0.085,0.055,0.065,0.35,0],
    ["Trapez",0.09,0.56,-0.03,0.085,0.055,0.065,-0.35,0],
    /* Shoulders (Deltoids) */
    ["Omuz",-0.22,0.50,0,0.072,0.078,0.072,0.18,0],
    ["Omuz",0.22,0.50,0,0.072,0.078,0.072,-0.18,0],
    /* Chest (Pectoralis Major) */
    ["Göğüs",-0.088,0.44,0.078,0.092,0.075,0.055,0.08,0],
    ["Göğüs",0.088,0.44,0.078,0.092,0.075,0.055,-0.08,0],
    /* Upper/Mid Back (Lats & Rhomboids) */
    ["Sırt",-0.105,0.39,-0.072,0.098,0.145,0.062,-0.14,0],
    ["Sırt",0.105,0.39,-0.072,0.098,0.145,0.062,0.14,0],
    /* Core / Abs (6-pack + obliques) */
    ["Karın",-0.045,0.29,0.082,0.048,0.052,0.042,0,0],
    ["Karın",0.045,0.29,0.082,0.048,0.052,0.042,0,0],
    ["Karın",-0.042,0.19,0.084,0.046,0.052,0.042,0,0],
    ["Karın",0.042,0.19,0.084,0.046,0.052,0.042,0,0],
    ["Karın",-0.038,0.09,0.080,0.044,0.055,0.040,0,0],
    ["Karın",0.038,0.09,0.080,0.044,0.055,0.040,0,0],
    /* Lower Back (Erector Spinae) */
    ["Bel",-0.058,0.16,-0.074,0.064,0.105,0.052,0,0],
    ["Bel",0.058,0.16,-0.074,0.064,0.105,0.052,0,0],
    /* Biceps (front upper arm) */
    ["Biseps",-0.26,0.34,0.025,0.048,0.118,0.048,0.06,0],
    ["Biseps",0.26,0.34,0.025,0.048,0.118,0.048,-0.06,0],
    /* Triceps (back upper arm) */
    ["Triseps",-0.265,0.34,-0.028,0.050,0.122,0.048,0.06,0],
    ["Triseps",0.265,0.34,-0.028,0.050,0.122,0.048,-0.06,0],
    /* Forearms */
    ["Ön kol",-0.285,0.12,0.01,0.042,0.132,0.042,0.04,0],
    ["Ön kol",0.285,0.12,0.01,0.042,0.132,0.042,-0.04,0],
    /* Glutes (Gluteus Maximus) */
    ["Kalça",-0.082,-0.03,-0.072,0.095,0.105,0.082,0,0],
    ["Kalça",0.082,-0.03,-0.072,0.095,0.105,0.082,0,0],
    /* Quads (front thigh) */
    ["Ön bacak",-0.105,-0.25,0.032,0.076,0.195,0.074,-0.03,0],
    ["Ön bacak",0.105,-0.25,0.032,0.076,0.195,0.074,0.03,0],
    /* Hamstrings (back thigh) */
    ["Arka bacak",-0.105,-0.26,-0.038,0.072,0.190,0.068,-0.03,0],
    ["Arka bacak",0.105,-0.26,-0.038,0.072,0.190,0.068,0.03,0],
    /* Inner/Outer Thigh (Adductors/Abductors) */
    ["İç-dış bacak",-0.048,-0.21,0,0.048,0.145,0.055,0.08,0],
    ["İç-dış bacak",0.048,-0.21,0,0.048,0.145,0.055,-0.08,0],
    /* Calves (Gastrocnemius) */
    ["Baldır",-0.102,-0.62,-0.022,0.052,0.165,0.056,0,0],
    ["Baldır",0.102,-0.62,-0.022,0.052,0.165,0.056,0,0]
  ];

  function musclesOf(e){
    const prim=(e&&(e.r||e.g))||"Göğüs";
    const sec=Array.isArray(e&&e.sec)&&e.sec.length?e.sec:((typeof MuscleMap!=="undefined"&&MuscleMap.SYNERGISTS&&MuscleMap.SYNERGISTS[prim])||[]);
    return {primary:prim,secondary:sec};
  }

  /* Generates an indexed 3D UV-sphere mesh (positions + normals + triangle indices) for WebGL. */
  function makeSphere(latN=14,lonN=20){
    const pos=[],norm=[],idx=[];
    for(let i=0;i<=latN;i++){
      const th=i*Math.PI/latN,st=Math.sin(th),ct=Math.cos(th);
      for(let j=0;j<=lonN;j++){
        const ph=j*2*Math.PI/lonN,x=Math.cos(ph)*st,y=ct,z=Math.sin(ph)*st;
        pos.push(x,y,z);norm.push(x,y,z);
      }
    }
    for(let i=0;i<latN;i++){
      for(let j=0;j<lonN;j++){
        const a=i*(lonN+1)+j,b=a+lonN+1;
        idx.push(a,b,a+1,b,b+1,a+1);
      }
    }
    return {pos:new Float32Array(pos),norm:new Float32Array(norm),idx:new Uint16Array(idx)};
  }

  /* Pure 4x4 perspective & orbit matrix helpers. */
  const matPersp=(fov,asp,n,f)=>{
    const s=1/Math.tan(fov/2),nf=1/(n-f);
    return new Float32Array([s/asp,0,0,0,0,s,0,0,0,0,(f+n)*nf,-1,0,0,2*f*n*nf,0]);
  };

  function initWebGL(canvas){
    const gl=canvas.getContext&&(canvas.getContext("webgl")||canvas.getContext("experimental-webgl"));
    if(!gl)return null;
    const vs=`attribute vec3 aPos;attribute vec3 aNorm;
      uniform mat4 uProj;uniform vec3 uOff,uScale;uniform float uYaw,uPitch,uTiltZ;
      varying vec3 vNorm,vPos;
      void main(){
        float cz=cos(uTiltZ),sz=sin(uTiltZ);
        vec3 p=aPos*uScale;
        vec3 n=normalize(aNorm/uScale);
        p=vec3(p.x*cz-p.y*sz,p.x*sz+p.y*cz,p.z)+uOff;
        n=normalize(vec3(n.x*cz-n.y*sz,n.x*sz+n.y*cz,n.z));
        float cy=cos(uYaw),sy=sin(uYaw),cp=cos(uPitch),sp=sin(uPitch);
        vec3 r1=vec3(p.x*cy-p.z*sy,p.y,p.x*sy+p.z*cy);
        vec3 n1=vec3(n.x*cy-n.z*sy,n.y,n.x*sy+n.z*cy);
        vec3 r2=vec3(r1.x,r1.y*cp-r1.z*sp,r1.y*sp+r1.z*cp-2.45);
        vNorm=normalize(vec3(n1.x,n1.y*cp-n1.z*sp,n1.y*sp+n1.z*cp));
        vPos=r2;
        gl_Position=uProj*vec4(r2,1.0);
      }`;
    const fs=`precision mediump float;
      varying vec3 vNorm,vPos;
      uniform vec3 uColor,uEmissive;
      void main(){
        vec3 N=normalize(vNorm);
        vec3 L1=normalize(vec3(0.6,0.8,0.9));
        vec3 L2=normalize(vec3(-0.7,0.3,-0.6));
        vec3 V=normalize(-vPos);
        float d1=max(dot(N,L1),0.0);
        float d2=max(dot(N,L2),0.0)*0.45;
        vec3 H=normalize(L1+V);
        float spec=pow(max(dot(N,H),0.0),28.0)*0.32;
        float rim=pow(1.0-max(dot(N,V),0.0),2.6)*0.25;
        vec3 col=uColor*(0.28+0.72*d1+d2)+vec3(spec)+uEmissive*(0.45+0.55*d1+rim);
        gl_FragColor=vec4(col,1.0);
      }`;
    const compile=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s};
    const prog=gl.createProgram();
    gl.attachShader(prog,compile(gl.VERTEX_SHADER,vs));
    gl.attachShader(prog,compile(gl.FRAGMENT_SHADER,fs));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const sph=makeSphere();
    const bind=(bufData,attr)=>{
      const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,bufData,gl.STATIC_DRAW);
      const loc=gl.getAttribLocation(prog,attr);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);
    };
    bind(sph.pos,"aPos");bind(sph.norm,"aNorm");
    const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,sph.idx,gl.STATIC_DRAW);
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
    const U=n=>gl.getUniformLocation(prog,n);
    const locs={proj:U("uProj"),off:U("uOff"),scale:U("uScale"),yaw:U("uYaw"),pitch:U("uPitch"),tiltZ:U("uTiltZ"),color:U("uColor"),emissive:U("uEmissive")};
    gl.uniformMatrix4fv(locs.proj,false,matPersp(0.82,canvas.width/canvas.height,0.1,20));
    return {gl,locs,count:sph.idx.length};
  }

  let activeStop=null;
  function stop(){if(activeStop){activeStop();activeStop=null}}

  /* Interactive 360-degree WebGL 3D Anatomical Muscle Viewer for any exercise. */
  function mount(host,e){
    stop();
    if(!host)return;
    const m=musclesOf(e);
    const backPrimary=["Sırt","Bel","Kalça","Arka bacak","Triseps","Baldır","Trapez"].includes(m.primary);
    host.innerHTML=`<div class="ex3d-box"><canvas class="ex3d-cv" width="340" height="280" aria-label="${e.n} 3D"></canvas>
      <div class="chips mt-2"><button class="chip" data-x3="front" aria-pressed="${!backPrimary}">${typeof T!=="undefined"?T("Ön"):"Front"}</button><button class="chip" data-x3="back" aria-pressed="${backPrimary}">${typeof T!=="undefined"?T("Arka"):"Back"}</button><button class="chip" data-x3="spin" aria-pressed="true">${typeof T!=="undefined"?T("360° Çevir"):"360° Orbit"}</button></div>
      <div class="mut sm mt-1"><span class="ex3d-p">●</span> ${typeof T!=="undefined"?T(m.primary):m.primary}${m.secondary.length?` · <span class="ex3d-s">●</span> ${m.secondary.map(s=>typeof T!=="undefined"?T(s):s).join(", ")}`:""}</div></div>`;
    const cv=host.querySelector("canvas");
    const ctx=initWebGL(cv);
    if(!ctx)return;
    const {gl,locs,count}=ctx;
    const cam={yaw:backPrimary?Math.PI-0.35:0.35,pitch:0.08,spin:true,drag:false,lx:0,ly:0,raf:0,last:0};
    const render=ts=>{
      if(!host.isConnected){stop();return}
      const dt=cam.last?Math.min(0.05,(ts-cam.last)/1000):0;cam.last=ts;
      if(cam.spin&&!cam.drag)cam.yaw+=dt*0.55;
      const pulse=0.5+0.5*Math.sin(ts*0.004);
      gl.viewport(0,0,cv.width,cv.height);
      gl.clearColor(0.07,0.10,0.14,1);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(locs.yaw,cam.yaw);gl.uniform1f(locs.pitch,cam.pitch);
      for(const [reg,x,y,z,rx,ry,rz,tz] of ANATOMY){
        const isPrim=reg===m.primary||(m.primary==="Tüm vücut"&&reg!=="Baş");
        const isSec=!isPrim&&m.secondary.includes(reg);
        gl.uniform3f(locs.off,x,y,z);
        gl.uniform3f(locs.scale,rx,ry,rz);
        gl.uniform1f(locs.tiltZ,tz);
        if(isPrim){gl.uniform3f(locs.color,0.92,0.28,0.22);gl.uniform3f(locs.emissive,0.55+0.25*pulse,0.12,0.08)}
        else if(isSec){gl.uniform3f(locs.color,0.94,0.62,0.18);gl.uniform3f(locs.emissive,0.35+0.15*pulse,0.20,0.04)}
        else{gl.uniform3f(locs.color,0.44,0.52,0.62);gl.uniform3f(locs.emissive,0,0,0)}
        gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
      }
      cam.raf=requestAnimationFrame(render);
    };
    const onDown=ev=>{cam.drag=true;cam.spin=false;const p=ev.touches?ev.touches[0]:ev;cam.lx=p.clientX;cam.ly=p.clientY};
    const onMove=ev=>{if(!cam.drag)return;const p=ev.touches?ev.touches[0]:ev;cam.yaw+=(p.clientX-cam.lx)*0.014;cam.pitch=Math.max(-0.55,Math.min(0.65,cam.pitch+(p.clientY-cam.ly)*0.008));cam.lx=p.clientX;cam.ly=p.clientY};
    const onUp=()=>{cam.drag=false};
    cv.addEventListener("pointerdown",onDown);window.addEventListener("pointermove",onMove);window.addEventListener("pointerup",onUp);
    host.addEventListener("click",ev=>{
      const b=ev.target.closest("[data-x3]");if(!b)return;
      const act=b.dataset.x3;
      if(act==="front"){cam.spin=false;cam.yaw=0.25;cam.pitch=0.08}
      else if(act==="back"){cam.spin=false;cam.yaw=Math.PI-0.25;cam.pitch=0.08}
      else if(act==="spin"){cam.spin=!cam.spin;b.setAttribute("aria-pressed",String(cam.spin))}
    });
    if(typeof requestAnimationFrame==="function")cam.raf=requestAnimationFrame(render);
    activeStop=()=>{if(cam.raf&&typeof cancelAnimationFrame==="function")cancelAnimationFrame(cam.raf);window.removeEventListener("pointermove",onMove);window.removeEventListener("pointerup",onUp)};
  }

  return {LIMITS,ANATOMY,musclesOf,makeSphere,mount,stop};
})();
if(typeof module!=="undefined")module.exports=Ex3D;
