(() => {
  'use strict';
  const pi = Math.PI;
  const invRootPi = 1 / Math.sqrt(pi);
  const twoPi = 2*pi;
  const count = 130000, liveCount = 24000;
  const defaultScale = 13;
  const homeYaw = -.88, homePitch = .39;
  const $ = id => document.getElementById(id);
  const canvas = $('cloud'), plane = $('mandelbrot'), inset = $('source');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobileViewport = matchMedia('(max-width:740px)');
  const query = new URLSearchParams(location.search||(/^#qa(?:&|$)/.test(location.hash)?location.hash.slice(1):''));
  let free = window.ppFree;
  const source = new Float64Array(count*2), positions = new Float32Array(count*3), colors = new Uint8Array(count*3);
  const palette = [[38,239,250],[69,123,255],[197,158,255],[255,76,166],[255,185,111]];
  const bounds = {left:-2.27,right:.92,bottom:-1.09,top:1.09};
  const presets = {
    basilica: [-1,0,'Basilica'],
    rabbit: [-.122561166876,.744861766619,'Douady rabbit'],
    spiral: [-.745429,.113008,'Seahorse spiral'],
    circle: [0,0,'Circle'],
    dendrite: [-2,0,'Dendrite'],
    dust: [.285,.12,'Fractal dust'],
    'halcyon': [0,1,'Halcyon'],
    'cauliflower': [.25,0,'Cauliflower'],
    'silver-loom': [-1.754877666246,0,'Silver Loom'],
    'glass-fan': [-1.42,.0004,'Glass Fan'],
    'cascade': [-.390541,-.586788,'Cascade'],
    'afterimage': [-.16,.86,'Afterimage']
  };
  const path = [[-1,0],[-.86,.225],[-.46,.561],[-.122561,.744862],[.19,.53],[.285,.12],[.19,-.44],[-.17,-.689],[-.7,-.31],[-1.28,-.095],[-1.48,-.014]];
  const tourDuration = 44000, entryDuration = 700, minTourFrame = 15.5;
  const budget={level:0, mean:1000/60, frames:0, changed:0};
  const view = {yaw:homeYaw,pitch:homePitch,zoom:1,auto:!reduceMotion.matches&&!query.has('still')};
  const parameter = {x:-1,y:0,preset:'basilica'};
  const tour = {progress:0,running:false,paused:false,entry:null};
  const camera = {center:[0,0,0],radius:1};
  const target = {center:[0,0,0],radius:1};
  let exact=false, scale=defaultScale, renderer, displayed=count;
  let renderId=0, lastTime=0, frameCount=0, sceneUpdates=0, settleTimer=0, lastTourFrame=0, tourTime=0;
  let draggingMap=null, pendingInput=null;
  const pointers=new Map();

  function ulam(n) {
    if (n === 1) return [0,0];
    const m = Math.floor((Math.floor(Math.sqrt(n-1))+1)/2);
    const s = 2*m;
    const j = (s+1)**2-n;
    if (j < s) return [m-j,-m];
    if (j < 2*s) return [-m,-m+j-s];
    if (j < 3*s) return [-m+j-2*s,m];
    return [m,m-j+3*s];
  }

  function winding(t) {
    if (t === 0) return [0,0,0];
    if (t < 0) return winding(-t).map(v => -v);
    if (t < 1) return winding(1).map(v => t*v);
    const n = Math.floor(t);
    const f = t-n;
    const u = ulam(n);
    const v = ulam(n+1);
    const r = Math.sqrt(t);
    const dx = Math.cos(twoPi*r)*invRootPi - (u[0]+f*(v[0]-u[0]))/r;
    const dy = Math.sin(twoPi*r)*invRootPi - (u[1]+f*(v[1]-u[1]))/r;
    const w = Math.hypot(dx,dy);
    if (w === 0) return [0,0,0];
    const sin = Math.sin(t), cos = Math.cos(t);
    return [dx*(dx*cos+dy*sin)/w, dx*(dy*cos-dx*sin)/w, dy];
  }

  function puss(sigma,tau) {
    const b = winding(tau);
    return [b[0],b[1],b[2]+.5*Math.tanh(sigma-.5),2*Math.atan(tau)/pi];
  }


  // Use the fixed point with larger multiplier modulus. None of these initial
  // points needs a separately computed Julia set or pre-rendered artwork.
  function sample(array,cx,cy,size=array.length/2) {
    const re=1-4*cx, im=-4*cy;
    const r=Math.hypot(re,im);
    let u=Math.sqrt((r+re)/2), v;
    if(re>=0) v=u===0?0:im/(2*u);
    else {
      v=(im<0?-1:1)*Math.sqrt((r-re)/2);
      u=im/(2*v);
    }
    let x=(1+u)/2, y=v/2, seed=0x79aef431;
    for(let i=-72;i<size;i++){
      const a=x-cx, b=y-cy, radius=Math.hypot(a,b);
      if(a>=0){
        u=Math.sqrt((radius+a)/2);
        v=u===0?0:b/(2*u);
      }else{
        v=(b<0?-1:1)*Math.sqrt((radius-a)/2);
        u=b/(2*v);
      }
      seed^=seed<<13;
      seed^=seed>>>17;
      seed^=seed<<5;
      const sign=seed>>>31?1:-1;
      x=sign*u;
      y=sign*v;
      if(i>=0){array[2*i]=x;array[2*i+1]=y;}
    }
    return array;
  }

  function maskOrbit(x,y,limit) {
    let a=0,b=0,k=0,r=0;
    while(k<limit && r<=4) {
      const next=a*a-b*b+x;
      b=2*a*b+y;
      a=next;
      r=a*a+b*b;
      k++;
    }
    return [k,r];
  }

  function drawMap() {
    const w=plane.width,h=plane.height,ctx=plane.getContext('2d');
    const data=ctx.createImageData(w,h), maximum=110;
    for(let i=0;i<h;i++){
      const y=bounds.top-(i+.5)*(bounds.top-bounds.bottom)/h;
      for(let j=0;j<w;j++){
        const x=bounds.left+(j+.5)*(bounds.right-bounds.left)/w;
        const [k,r]=maskOrbit(x,y,maximum);
        const pixel=4*(i*w+j);
        if(k===maximum && r<=4){
          data.data[pixel]=10;
          data.data[pixel+1]=13;
          data.data[pixel+2]=27;
        }else{
          const mu=k+1-Math.log2(Math.log(Math.sqrt(r)));
          const band=Math.min(1,Math.max(0,Math.log1p(mu)/4.3));
          const ember=Math.pow(band,2.1);
          data.data[pixel]=Math.round(22+177*ember);
          data.data[pixel+1]=Math.round(28+92*band);
          data.data[pixel+2]=Math.round(56+112*band-22*ember);
        }
        data.data[pixel+3]=255;
      }
    }
    ctx.putImageData(data,0,0);
    ctx.strokeStyle='#c1afd131';
    ctx.lineWidth=1;
    const gx=w*(0-bounds.left)/(bounds.right-bounds.left);
    const gy=h*bounds.top/(bounds.top-bounds.bottom);
    ctx.beginPath();
    ctx.moveTo(0,gy);ctx.lineTo(w,gy);ctx.moveTo(gx,0);ctx.lineTo(gx,h);
    ctx.stroke();
  }

  function tourAt(progress) {
    const p=((progress%1)+1)%1*path.length, i=Math.floor(p), t=p-i;
    const [a,b,c,d]=[-1,0,1,2].map(j=>path[(i+j+path.length)%path.length]);
    return [0,1].map(k=>.5*(2*b[k]+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(-a[k]+3*b[k]-3*c[k]+d[k])*t*t*t));
  }

  const newPresets=new Set([
    'halcyon', 'cauliflower', 'silver-loom', 'glass-fan', 'cascade', 'afterimage'
  ]);
  function presetFromHash(){
    let slug;
    try{slug=decodeURIComponent(location.hash.slice(1)).toLowerCase();}
    catch(error){return null;}
    return Object.prototype.hasOwnProperty.call(presets,slug)?slug:null;
  }

  function showCollection(collection){
    const showNew=collection==='new';
    $('collection').value=showNew?'new':'original';
    $('presets-original').hidden=showNew;
    $('presets-new').hidden=!showNew;
  }

  function setPresetHash(slug){
    if(query.has('qa'))return;
    if(!slug&&!presetFromHash())return;
    const url=new URL(location.href);
    url.hash=slug||'';
    try{history.replaceState(null,'',url.href);}
    catch(error){location.hash=slug||'';}
  }

  function selectPreset(slug,{remember=false,scroll=false}={}){
    const [x,y]=presets[slug];
    showCollection(newPresets.has(slug)?'new':'original');
    if(remember)setPresetHash(slug);
    manual(x,y,slug,false);
    if(scroll)reveal('scene');
  }

  function markers() {
    const x=parameter.x,y=parameter.y;
    $('marker').style.left=((x-bounds.left)/(bounds.right-bounds.left)*100)+'%';
    $('marker').style.top=((bounds.top-y)/(bounds.top-bounds.bottom)*100)+'%';
    const fmt=v=>Math.abs(v).toFixed(4);
    $('parameter').value=`c = ${x<0?'−':''}${fmt(x)} ${y<0?'−':'+'} ${fmt(y)}i`;
    const [_,r]=maskOrbit(x,y,220);
    $('orbit').textContent=r>4?'Orbit escapes':'No escape in 220 steps';
    $('sculpture').textContent=presets[parameter.preset]?.[2]||(tour.running||tour.paused?'On the tour':'Custom Julia set');
    for(const button of document.querySelectorAll('[data-preset]')) button.setAttribute('aria-pressed',String(button.dataset.preset===parameter.preset));
  }

  function tourFramed(){return tour.running||tour.paused;}

  // Each Catmull–Rom segment lies in the convex hull of its Bézier controls.
  // The resulting bound on |c| also bounds the Julia set's escape disk.
  const orbitRadius=(()=>{
    let bound=0;
    for(let i=0;i<path.length;i++){
      const [a,b,c,d]=[-1,0,1,2].map(j=>path[(i+j+path.length)%path.length]);
      for(const q of [b,c,b.map((v,k)=>v+(c[k]-a[k])/6),c.map((v,k)=>v-(d[k]-b[k])/6)]){
        bound=Math.max(bound,Math.hypot(...q));
      }
    }
    return (1+Math.sqrt(1+4*bound))/2;
  })();

  function nearestTourPoint(x,y){
    let best=0, distance=Infinity;
    for(let i=0;i<512;i++){
      const t=i/512,[a,b]=tourAt(t), d=(a-x)**2+(b-y)**2;
      if(d<distance){best=t;distance=d;}
    }
    return best;
  }

  function sourceImage() {
    const ratio=pixelRatio();
    const w=Math.max(2,Math.round(inset.clientWidth*ratio));
    const h=Math.max(2,Math.round(inset.clientHeight*ratio));
    if(inset.width!==w||inset.height!==h){inset.width=w;inset.height=h;}
    const ctx=inset.getContext('2d');
    ctx.fillStyle='#0c1323';ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#33405f';ctx.lineWidth=ratio*.7;
    ctx.beginPath();
    ctx.moveTo(5,h/2);ctx.lineTo(w-5,h/2);
    ctx.moveTo(w/2,5);ctx.lineTo(w/2,h-5);
    ctx.stroke();
    let extent=tourFramed()?2*orbitRadius/Math.min(w,h):.01;
    if(!tourFramed())for(let i=0;i<displayed;i++)extent=Math.max(extent,2*Math.abs(source[2*i])/w,2*Math.abs(source[2*i+1])/h);
    const s=.92/extent, stride=Math.max(1,Math.floor(displayed/7600));
    ctx.globalAlpha=.6;
    for(let i=0;i<displayed;i+=stride){
      ctx.fillStyle=`rgb(${colors[3*i]},${colors[3*i+1]},${colors[3*i+2]})`;
      ctx.fillRect(w/2+source[2*i]*s,h/2-source[2*i+1]*s,ratio,ratio);
    }
    ctx.globalAlpha=1;
  }

  // The cheap preview interpolates between knots, including every integer turn.
  // Settled images evaluate the canonical winding directly.
  const tableStep=512, maxTau=64;
  const table=new Float64Array((tableStep*maxTau+1)*3);
  for(let i=0;i<=tableStep*maxTau;i++)table.set(winding(i/tableStep),3*i);
  const local=new Float64Array(3);
  function stageWinding(t,into){
    const sign=t<0?-1:1;
    const t0=Math.abs(t)*tableStep;
    const j=Math.floor(t0), f=t0-j;
    if(j>=tableStep*maxTau){into.set(winding(t));return;}
    const k=3*j;
    for(let a=0;a<3;a++)into[a]=sign*(table[k+a]+f*(table[k+3+a]-table[k+a]));
  }

  const tourRadii=new Map();
  function fixedTourRadius(){
    const multiplier=exact?1:scale, key=(free?32:0)+(exact?0:scale);
    if(!tourRadii.has(key)){
      const range=orbitRadius*multiplier;
      const limit=Math.ceil(range*tableStep);
      let radius=0;
      for(let j=0;j<=limit;j++){
        const tau=Math.min(range,j/tableStep), y=tau/multiplier;
        const x=Math.sqrt(Math.max(0,orbitRadius**2-y**2));
        stageWinding(tau,local);
        // The shifted winding is odd in tau. Both rotations preserve length.
        const bound=x+(exact?.5:0);
        const z=Math.abs(local[2])+(free?bound:.5*Math.tanh(bound));
        radius=Math.max(radius,Math.hypot(local[0]+(free?.165*tau:0),local[1],z));
      }
      tourRadii.set(key,1.10*radius);
    }
    return tourRadii.get(key);
  }

  function shape(quality=displayed, resample=false) {
    const low=[Infinity,Infinity,Infinity], high=[-Infinity,-Infinity,-Infinity];
    displayed=quality;
    if(resample)sample(source,parameter.x,parameter.y,displayed);
    for(let i=0;i<displayed;i++){
      const x=source[2*i], y=source[2*i+1], idx=3*i;
      if(displayed===liveCount)stageWinding(exact?y:scale*y,local);
      else local.set(winding(exact?y:scale*y));
      if(free){
        // Use the very same samples and F input (sigma,tau).
        // Free at full strength. Turn first around X, then around Y.
        const t=exact?y:scale*y;
        const [X,Y,Z]=ppXYZ(exact?x-.5:x,t,0,local);
        // Graphics coordinates use X,Z,Y.
        positions[idx]=X;
        positions[idx+1]=Z;
        positions[idx+2]=Y;
      }else{
        positions[idx]=local[0];
        positions[idx+1]=local[2]+.5*Math.tanh(exact?x-.5:x);
        positions[idx+2]=local[1];
      }
      if(resample){
        const t=Math.max(0,Math.min(3.99999,2+2*Math.tanh(1.7*y)));
        const j=Math.floor(t), f=t-j;
        for(let k=0;k<3;k++)colors[idx+k]=Math.round(palette[j][k]*(1-f)+palette[j+1][k]*f);
      }
      if(!tourFramed())for(let k=0;k<3;k++){
        low[k]=Math.min(low[k],positions[idx+k]);
        high[k]=Math.max(high[k],positions[idx+k]);
      }
    }
    if(tourFramed()){
      target.center=[0,0,0];
      target.radius=fixedTourRadius();
    }else{
      target.center=low.map((x,k)=>.5*(x+high[k]));
      let radius=0;
      for(let i=0;i<3*displayed;i+=3){
        const x=positions[i]-target.center[0], y=positions[i+1]-target.center[1], z=positions[i+2]-target.center[2];
        radius=Math.max(radius,x*x+y*y+z*z);
      }
      target.radius=Math.max(.15,Math.sqrt(radius));
    }
    renderer.update(resample);
    if(resample)sourceImage();
    $('status').textContent=free?(exact?'Free · Exact input':`Free · Expanded input · ${scale}×`):(exact?'F(x, y) · Exact mapping':`F(½ + x, ${scale}y) · Expanded mapping`);
    sceneUpdates++;
    queue();
  }

  function shader(gl, type, source) {
    const program = gl.createShader(type);
    gl.shaderSource(program,source);
    gl.compileShader(program);
    if (!gl.getShaderParameter(program,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(program));
    return program;
  }

  function webgl() {
    const gl = canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true});
    if (!gl) return null;
    const pr = gl.createProgram();
    gl.attachShader(pr,shader(gl,gl.VERTEX_SHADER,`
       attribute vec3 p, rgb;
       uniform vec4 rotation;
       uniform vec2 fit;
       uniform vec3 center;
       uniform float inverseRadius;
       uniform float pointSize;
       varying vec3 color;
       varying float light;
       void main(){
         vec3 q=(p-center)*inverseRadius;
         float x=rotation.x*q.x-rotation.y*q.z;
         float b=rotation.y*q.x+rotation.x*q.z;
         float y=rotation.z*q.y-rotation.w*b;
         float z=rotation.w*q.y+rotation.z*b;
         float perspective=1.0/(1.0-0.18*z);
         gl_Position=vec4(x*fit.x*perspective,y*fit.y*perspective,0.,1.);
         gl_PointSize=pointSize*perspective;
         color=rgb;
         light=0.68+0.32*clamp(0.5+0.5*z,0.,1.);
       }`));
    gl.attachShader(pr,shader(gl,gl.FRAGMENT_SHADER,`
       precision mediump float;
       varying vec3 color;
       varying float light;
       uniform float glow;
       void main(){
         vec2 c=gl_PointCoord*2.0-1.0;
         float r=dot(c,c);
         if(r>1.0)discard;
         float a=exp(-2.4*r)*(1.0-smoothstep(0.48,1.0,r));
         gl_FragColor=vec4(color*mix(1.0,0.71,glow),mix(0.62,0.055,glow)*light*a);
       }`));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr);
    const p = gl.createBuffer(), c = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,c);
    gl.bufferData(gl.ARRAY_BUFFER,colors.byteLength,gl.DYNAMIC_DRAW);
    const color = gl.getAttribLocation(pr,'rgb');
    gl.enableVertexAttribArray(color);
    gl.vertexAttribPointer(color,3,gl.UNSIGNED_BYTE,true,0,0);
    const position = gl.getAttribLocation(pr,'p');
    gl.bindBuffer(gl.ARRAY_BUFFER,p);
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position,3,gl.FLOAT,false,0,0);
    const rotation = gl.getUniformLocation(pr,'rotation');
    const fit = gl.getUniformLocation(pr,'fit');
    const pointSize = gl.getUniformLocation(pr,'pointSize');
    const glow = gl.getUniformLocation(pr,'glow');
    const center = gl.getUniformLocation(pr,'center');
    const inverseRadius = gl.getUniformLocation(pr,'inverseRadius');
    gl.bufferData(gl.ARRAY_BUFFER,positions.byteLength,gl.DYNAMIC_DRAW);
    gl.clearColor(0,0,0,0);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    return {
      name:'WebGL',
      update(newColors){
        gl.bindBuffer(gl.ARRAY_BUFFER,p);
        gl.bufferSubData(gl.ARRAY_BUFFER,0,positions.subarray(0,3*displayed));
        if(newColors){
          gl.bindBuffer(gl.ARRAY_BUFFER,c);
          gl.bufferSubData(gl.ARRAY_BUFFER,0,colors.subarray(0,3*displayed));
        }
      },
      draw(width,height,dpr,rot,size,pressure){
        gl.viewport(0,0,width,height);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform4f(rotation,...rot);
        gl.uniform2f(fit,2*size/width,2*size/height);
        gl.uniform3f(center,...camera.center);
        gl.uniform1f(inverseRadius,1/camera.radius);
        const sprite = (width/dpr < 650 ? 3.15 : 3.8)*dpr*(displayed===liveCount?1.12:1);
        if(pressure<2){
          gl.uniform1f(glow,1);
          gl.uniform1f(pointSize,sprite*2.6);
          gl.drawArrays(gl.POINTS,0,displayed);
        }
        gl.uniform1f(glow,0);
        gl.uniform1f(pointSize,sprite);
        gl.drawArrays(gl.POINTS,0,displayed);
      }
    };
  }

  function canvas2d() {
    const ctx = canvas.getContext('2d',{alpha:true});
    const inks = new Array(count);
    return {
      name:'Canvas 2D',
      update(newColors){
        if(newColors)for(let i=0;i<displayed;i+=4)inks[i]=`rgb(${colors[3*i]},${colors[3*i+1]},${colors[3*i+2]})`;
      },
      draw(w,h,dpr,[cy,sy,cp,sp],size){
        ctx.clearRect(0,0,w,h);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = .58;
        for(let i=0;i<displayed;i+=4) {
          const k=3*i;
          const [cx,cy0,cz]=camera.center, inv=1/camera.radius;
          const px=(positions[k]-cx)*inv, py=(positions[k+1]-cy0)*inv, pz=(positions[k+2]-cz)*inv;
          const x=cy*px-sy*pz, b=sy*px+cy*pz;
          const y=cp*py-sp*b, z=sp*py+cp*b;
          const factor=size/(1-.18*z);
          ctx.fillStyle = inks[i];
          ctx.fillRect(.5*w+x*factor,.5*h-y*factor,1.7*dpr,1.7*dpr);
        }
      }
    };
  }


  function changeZoom(factor) {
    view.zoom = Math.max(.45,Math.min(4,view.zoom*factor));
    queue();
  }
  function changeRotation(dx,dy) {
    view.yaw += .006*dx;
    view.pitch = Math.max(-1.48,Math.min(1.48,view.pitch+.006*dy));
    queue();
  }
  function setPlaying(play) {
    view.auto = play;
    $('pause').textContent = play ? 'Pause rotation' : 'Start rotation';
    lastTime=0;
    queue();
  }
  function distance() {
    const [a,b]=pointers.values();
    return Math.hypot(a.x-b.x,a.y-b.y);
  }
  canvas.addEventListener('pointerdown',e=>{
    if ((e.pointerType === 'mouse' && e.button !== 0) || pointers.size >= 2) return;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    const previous=pointers.get(e.pointerId);
    if(!previous) return;
    const d=pointers.size===2 ? distance() : 0;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(d>0) changeZoom(distance()/d);
    else changeRotation(e.clientX-previous.x,e.clientY-previous.y);
  });
  for (const event of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(event,e=>pointers.delete(e.pointerId));
  canvas.addEventListener('wheel',e=>{e.preventDefault();changeZoom(Math.exp(-.0012*e.deltaY*(e.deltaMode===1?16:1)));},{passive:false});
  canvas.addEventListener('keydown',e=>{
    switch(e.key){
      case 'ArrowLeft': changeRotation(-22,0); break;
      case 'ArrowRight': changeRotation(22,0); break;
      case 'ArrowUp': changeRotation(0,-22); break;
      case 'ArrowDown': changeRotation(0,22); break;
      case '+': case '=': changeZoom(1.2); break;
      case '-': changeZoom(1/1.2); break;
      default:return;
    }
    e.preventDefault();
  });

  // Some WebKit compositors display the previous WebGL buffer until
  // a subsequent animation frame. A new input always re-arms this one pass.
  let finalPass=false;
  function queue(){
    finalPass=false;
    if(!renderId)renderId=requestAnimationFrame(draw);
  }
  function reveal(id){
    if(mobileViewport.matches)$(id).scrollIntoView({block:'start',behavior:reduceMotion.matches?'auto':'smooth'});
  }
  function tourButtons(label){
    $('tour').textContent=label;
    $('mobile-tour').textContent=label;
    $('mobile-tour').setAttribute('aria-label',label+' from the sculpture');
  }
  function stopTour() {
    if(tour.running||tour.paused)tourButtons('Play tour');
    Object.assign(tour,{running:false,paused:false,progress:0,entry:null});
    lastTourFrame=0;
    tourTime=0;
  }
  function expandQuality() {
    clearTimeout(settleTimer);
    queue();
    settleTimer=setTimeout(()=>{
      if(tour.running||draggingMap!==null)return;
      if(pendingInput)expandQuality();
      else shape(count,true);
    },135);
  }
  function apply(x,y,preset,quality) {
    Object.assign(parameter,{x,y,preset});
    markers();
    shape(quality,true);
  }
  function manual(x,y,preset,fast=true) {
    if(!preset)setPresetHash(null);
    stopTour();
    clearTimeout(settleTimer);
    pendingInput={x,y,preset,fast};
    if(fast&&draggingMap===null)expandQuality();
    queue();
  }
  function fixCamera(){
    camera.center=target.center.slice();
    camera.radius=target.radius;
  }
  function movingCamera(dt){
    const difference=Math.abs(camera.radius-target.radius)+camera.center.reduce((a,v,i)=>a+Math.abs(v-target.center[i]),0);
    if(difference<.0002){fixCamera();return false;}
    const step=1-Math.exp(-dt/66);
    camera.radius+=step*(target.radius-camera.radius);
    for(let i=0;i<3;i++)camera.center[i]+=step*(target.center[i]-camera.center[i]);
    return true;
  }
  function pixelRatio(){
    const base=Math.min(devicePixelRatio||1,2);
    return !tour.running&&draggingMap===null ? base : Math.max(.75,base*[1,.86,.72][budget.level]);
  }

  function frameBudget(time,elapsed){
    if((!tour.running&&draggingMap===null)||!elapsed){
      Object.assign(budget,{level:0,mean:1000/60,frames:0,changed:time});
      return;
    }
    budget.mean+=.14*(Math.min(100,elapsed)-budget.mean);
    budget.frames++;
    if(budget.frames<8 || time-budget.changed<550)return;
    const before=budget.level;
    if(budget.mean>34)budget.level=2;
    else if(budget.mean>22 && budget.level===0)budget.level=1;
    else if(budget.mean<19)budget.level=0;
    else if(budget.mean<27 && budget.level===2)budget.level=1;
    if(before!==budget.level)budget.changed=time;
  }

  function draw(time){
    renderId=0;
    const elapsed=lastTime?time-lastTime:0;
    const dt=Math.min(50,elapsed);
    frameBudget(time,elapsed);
    if(view.auto&&pointers.size===0)view.yaw+=.185*dt/1000;
    lastTime=time;
    if(pendingInput){
      const {x,y,preset,fast}=pendingInput;
      pendingInput=null;
      apply(x,y,preset,fast?liveCount:count);
    }
    if(tour.running){
      const since=lastTourFrame?Math.min(145,time-lastTourFrame):0;
      lastTourFrame=time;
      tourTime+=since;
      if(tourTime>=minTourFrame || parameter.preset || since===0){
        let [x,y]=tourAt(tour.progress);
        if(tour.entry){
          tour.entry.elapsed+=tourTime;
          const u=Math.min(1,tour.entry.elapsed/entryDuration);
          const f=u*u*(3-2*u);
          x=tour.entry.x+(x-tour.entry.x)*f;
          y=tour.entry.y+(y-tour.entry.y)*f;
          if(u===1)tour.entry=null;
        }else{
          tour.progress=(tour.progress+tourTime/tourDuration)%1;
          [x,y]=tourAt(tour.progress);
        }
        tourTime=0;
        apply(x,y,null,liveCount);
      }
    }
    const settlingCamera=movingCamera(dt);
    const dpr=pixelRatio();
    const cssWidth=canvas.clientWidth, cssHeight=canvas.clientHeight;
    const width=Math.max(1,Math.round(cssWidth*dpr)), height=Math.max(1,Math.round(cssHeight*dpr));
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    const size=.535*Math.min(cssWidth,cssHeight)*dpr*view.zoom;
    renderer.draw(width,height,dpr,[Math.cos(view.yaw),Math.sin(view.yaw),Math.cos(view.pitch),Math.sin(view.pitch)],size,budget.level);
    frameCount++;
    if(!document.hidden&&!renderId){
      if(view.auto||tour.running||settlingCamera)queue();
      else if(renderer.name==='WebGL'&&!finalPass){
        finalPass=true;
        renderId=requestAnimationFrame(draw);
      }
    }
  }
  function setMapping(useExact) {
    if(exact===useExact)return;
    exact=useExact;
    $('exact').setAttribute('aria-pressed',String(exact));
    $('expanded').setAttribute('aria-pressed',String(!exact));
    $('scale-wrap').hidden=exact;
    view.zoom=1;
    shape(displayed);
    fixCamera();
  }
  window.addEventListener('pplens',e=>{
    if(typeof e.detail?.free!=='boolean'||free===e.detail.free)return;
    free=e.detail.free;
    shape(displayed,false);
    fixCamera();
    lastTime=0;
    lastTourFrame=0;
  });
  function pick(e) {
    const rect=plane.getBoundingClientRect();
    const clamp=v=>Math.max(0,Math.min(1,v));
    const u=clamp((e.clientX-rect.left)/rect.width), v=clamp((e.clientY-rect.top)/rect.height);
    const x=bounds.left+u*(bounds.right-bounds.left), y=bounds.top-v*(bounds.top-bounds.bottom);
    manual(x,Math.abs(y)<1e-12?0:y,null);
  }
  plane.addEventListener('pointerdown',e=>{
    if(draggingMap!==null||(e.pointerType==='mouse'&&e.button!==0))return;
    draggingMap=e.pointerId;
    plane.setPointerCapture(e.pointerId);
    pick(e);
  });
  plane.addEventListener('pointermove',e=>{if(draggingMap===e.pointerId)pick(e);});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])plane.addEventListener(event,e=>{
    if(draggingMap!==e.pointerId)return;
    draggingMap=null;
    expandQuality();
  });
  plane.addEventListener('keydown',e=>{
    const d=e.shiftKey?.10:.025;
    let {x,y}=parameter;
    if(e.key==='ArrowLeft')x-=d;
    else if(e.key==='ArrowRight')x+=d;
    else if(e.key==='ArrowDown')y-=d;
    else if(e.key==='ArrowUp')y+=d;
    else return;
    e.preventDefault();
    manual(Math.max(bounds.left,Math.min(bounds.right,x)),Math.max(bounds.bottom,Math.min(bounds.top,y)),null);
  });
  for(const button of document.querySelectorAll('[data-preset]'))button.onclick=()=>{
    selectPreset(button.dataset.preset,{remember:true,scroll:true});
  };
  $('collection').addEventListener('change',e=>showCollection(e.target.value));
  function fromLocation(){
    const slug=presetFromHash();
    if(slug&&slug!==parameter.preset&&slug!==pendingInput?.preset)selectPreset(slug);
  }
  addEventListener('popstate',fromLocation);
  addEventListener('hashchange',fromLocation);
  function toggleTour(){
    if(tour.running){
      tour.running=false;tour.paused=true;lastTourFrame=0;tourTime=0;
      tourButtons('Resume tour');
      expandQuality();
    }else{
      pendingInput=null;
      clearTimeout(settleTimer);
      if(!tour.paused){
        setPresetHash(null);
        tour.progress=nearestTourPoint(parameter.x,parameter.y);
        tour.entry={x:parameter.x,y:parameter.y,elapsed:0};
      }
      tour.running=true;tour.paused=false;lastTourFrame=0;tourTime=0;
      tourButtons('Pause tour');
      reveal('scene');
      queue();
    }
  }
  $('tour').onclick=toggleTour;
  $('mobile-tour').onclick=toggleTour;
  $('back-to-map').onclick=()=>reveal('parameter-panel');
  $('pause').onclick=()=>setPlaying(!view.auto);
  $('reset').onclick=()=>{
    Object.assign(view,{yaw:homeYaw,pitch:homePitch,zoom:1});
    fixCamera();
    lastTime=0;
    queue();
  };
  $('far').onclick=()=>changeZoom(1/1.2);
  $('near').onclick=()=>changeZoom(1.2);
  $('expanded').onclick=()=>setMapping(false);
  $('exact').onclick=()=>setMapping(true);
  $('scale').oninput=e=>{
    scale=Number(e.target.value);
    $('scale-val').value=`${scale}×`;
    shape(displayed);
    fixCamera();
  };
  document.addEventListener('visibilitychange',()=>{lastTime=0;lastTourFrame=0;queue();});
  if(reduceMotion.addEventListener)reduceMotion.addEventListener('change',e=>{
    if(e.matches){
      setPlaying(false);
      if(tour.running)toggleTour();
    }
  });
  function resized(){sourceImage();queue();}
  if(window.ResizeObserver)new ResizeObserver(resized).observe(inset);
  else addEventListener('resize',resized);

  drawMap();
  renderer=query.get('renderer')==='canvas'?canvas2d():webgl()||canvas2d();
  document.documentElement.dataset.renderer=renderer.name;
  const initial=presetFromHash()||'basilica';
  showCollection(newPresets.has(initial)?'new':'original');
  const [x,y]=presets[initial];
  apply(x,y,initial,count);
  fixCamera();
  setPlaying(view.auto);
  if(query.has('qa'))window.gallery={
    count,liveCount,puss,winding,stageWinding,sample,tourAt,maskOrbit,bounds,
    snapshot:()=>({...view,...parameter,free,exact,scale,displayed,camera:{radius:camera.radius,center:[...camera.center]},frameCount,sceneUpdates,tour:{...tour},budget:{...budget},
      source:Array.from(source.subarray(0,12)),scene:Array.from(positions.subarray(0,18))})
  };
})();
