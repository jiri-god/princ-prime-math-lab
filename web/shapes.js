(() => {
'use strict';
const pi=Math.PI, twoPi=2*pi, invRootPi=1/Math.sqrt(pi);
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

const $ = id => document.getElementById(id);
const cloud = $('cloud'), overlay = $('marker'), inset = $('inset');
const pen = overlay.getContext('2d'), paper = inset.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const types = ['triangle', 'circle', 'square'];
const choice = type => $(type==='square' ? 'choose-square' : type);
const ink = [[255,178,108],[237,114,223],[130,145,255],[83,228,230],[255,178,108]];
const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
const state = {shape:'circle', fill:true, exact:false, radius:.93, orientation:0, scale:15, progress:.091,start:0};
const startView = {yaw:-.65, pitch:.67, zoom:1};
const camera = {...startView, spin:!reducedMotion, trace:!reducedMotion};
const fingers = new Map(), segments = 1380, samples = 27000, arcSteps = 8192;
let points, colors, boundary, center = [0,0,0], extent = 1, frame = 0, last = 0;
let arc, arcKnots, origin, offset, width, height, dpr, mapDirty = true, shapeDirty = true, insetBase, insetBox;

function palette(p) {
  const x = ((p%1+1)%1)*4;
  const i = Math.floor(x), d = x-i;
  return ink[i].map((c,k) => Math.round(c+(ink[i+1][k]-c)*d));
}
function cssColor(p) {
  return `rgb(${palette(p).join(',')})`;
}
function outlinePoint(p, radial = 1) {
  const t = ((p%1+1)%1), rot = pi*state.orientation/180;
  const r = state.radius*radial;
  if (state.shape==='circle') {
    const a=pi/2+rot+twoPi*t;
    return [r*Math.cos(a),r*Math.sin(a)];
  }
  const n=state.shape==='square'?4:3, start=(n===4?pi/4:pi/2)+rot;
  const s=t*n, i=Math.floor(s), d=s-i;
  const a=start+twoPi*i/n, b=a+twoPi/n;
  return [r*((1-d)*Math.cos(a)+d*Math.cos(b)),r*((1-d)*Math.sin(a)+d*Math.sin(b))];
}
function map4([x,y]) {
  return state.exact?puss(x,y):puss(.5+x,state.scale*y);
}
function mapPoint(point) {
  const [x,y,z]=map4(point);
  return [x,z,y];
}
function chord(a,b) {
  return Math.hypot(...a.map((value,i)=>value-b[i]));
}
function windingKnots(){
  const scale=state.exact?1:state.scale;
  const knots=[];
  if(state.shape==='circle'){
    const a=pi/2+pi*state.orientation/180;
    for(let k=Math.ceil(-scale*state.radius);k<=Math.floor(scale*state.radius);k++){
      const b=Math.asin(clamp(k/(scale*state.radius),-1,1));
      for(const theta of [b,pi-b])knots.push(((theta-a)/twoPi%1+1)%1);
    }
    return knots;
  }
  const n=state.shape==='square'?4:3;
  for(let i=0;i<n;i++){
    knots.push(i/n);
    const y0=scale*outlinePoint(i/n)[1], y1=scale*outlinePoint((i+1)/n)[1];
    if(Math.abs(y1-y0)<1e-12)continue;
    for(let k=Math.ceil(Math.min(y0,y1));k<=Math.floor(Math.max(y0,y1));k++){
      knots.push((i+(k-y0)/(y1-y0))/n);
    }
  }
  return knots;
}
// Combine a single chord and two half-step chords to cancel the
// leading cubic shortfall on each smooth interval.
function segmentLength(start,end,a,b){
  const mid=map4(outlinePoint((start+end)/2));
  const two=chord(a,mid)+chord(mid,b);
  return two+(two-chord(a,b))/3;
}
function prepareArc() {
  origin=map4(outlinePoint(state.start));
  arcKnots=Array.from({length:arcSteps+1},(_,i)=>i/arcSteps).concat(windingKnots()).sort((a,b)=>a-b);
  arc=new Float64Array(arcKnots.length);
  let previous=map4(outlinePoint(0));
  for(let i=1;i<arcKnots.length;i++){
    const current=map4(outlinePoint(arcKnots[i]));
    arc[i]=arc[i-1]+segmentLength(arcKnots[i-1],arcKnots[i],previous,current);
    previous=current;
  }
  offset=arc[arcKnots.indexOf(state.start)];
}
function distances(progress=state.progress) {
  if(!arc)prepareArc();
  const point=outlinePoint(progress), mapped=map4(point);
  let lo=0, hi=arcKnots.length;
  while(hi-lo>1){
    const mid=(lo+hi)>>1;
    if(arcKnots[mid]<=progress)lo=mid;
    else hi=mid;
  }
  const length=arc[lo]+segmentLength(arcKnots[lo],progress,map4(outlinePoint(arcKnots[lo])),mapped)-offset+
    (progress<state.start?arc[arc.length-1]:0);
  return [chord(point,outlinePoint(state.start)),chord(mapped.slice(0,3),origin),chord(mapped,origin),length];
}
function renderDistances(){
  const p=state.progress;
  $('trace-position').value=p;
  document.querySelector('output[for=trace-position]').textContent=(100*p).toFixed(1)+'%';
  distances().forEach((value,i)=>{$(['distance2','distance3','distance4','arc4'][i]).textContent=value.toFixed(5);});
}
function calcGeometry() {
  arc=null;
  boundary=Array.from({length:segments+1},(_,i)=>mapPoint(outlinePoint(i/segments)));
  const count=state.fill?samples:0;
  points=new Float32Array(3*count);
  colors=new Uint8Array(3*count);
  const min=[Infinity,Infinity,Infinity], max=[-Infinity,-Infinity,-Infinity];
  function measure(p) {
    for(let k=0;k<3;k++){
      min[k]=Math.min(p[k],min[k]);
      max[k]=Math.max(p[k],max[k]);
    }
  }
  boundary.forEach(measure);
  for(let i=0;i<count;i++){
    const p=(.5+i*.6180339887498949)%1;
    const radial=Math.sqrt((.5+i*.7548776662466927)%1);
    const v=mapPoint(outlinePoint(p,radial));
    points.set(v,3*i);
    colors.set(palette(p),3*i);
    measure(v);
  }
  center=min.map((x,k)=>(x+max[k])*.5);
  extent=Math.max(.08,...boundary.map(p=>Math.hypot(...p.map((x,k)=>x-center[k]))));
  for(let i=0;i<points.length;i+=3)extent=Math.max(extent,Math.hypot(points[i]-center[0],points[i+1]-center[1],points[i+2]-center[2]));
  if(gpu)gpu.upload();
  $('count').textContent=state.fill?'27,000 interior samples and the perimeter':'Perimeter only';
  shapeDirty=false;
}
function makeWebGL() {
  const gl=cloud.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true});
  if(!gl)return null;
  function shader(type,source) {
    const s=gl.createShader(type);
    gl.shaderSource(s,source);
    gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    return s;
  }
  const program=gl.createProgram();
  gl.attachShader(program,shader(gl.VERTEX_SHADER,`
    attribute vec3 p,rgb;
    uniform vec3 center;
    uniform vec4 rot;
    uniform vec2 fit;
    uniform float inv, sprite;
    varying vec3 hue;
    void main() {
      vec3 q=(p-center)*inv;
      float x=rot.x*q.x-rot.y*q.z, u=rot.y*q.x+rot.x*q.z;
      float y=rot.z*q.y-rot.w*u, z=rot.w*q.y+rot.z*u;
      float d=1./(1.-.19*z);
      gl_Position=vec4(vec2(x,y)*fit*d,z*.75,1.);
      gl_PointSize=sprite*d;
      hue=rgb*(.69+.31*clamp(.5+.5*z,0.,1.));
    }`));
  gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying vec3 hue;
    void main() {
      vec2 uv=2.*gl_PointCoord-1.;
      float r=dot(uv,uv);
      if(r>1.) discard;
      gl_FragColor=vec4(hue,.55*(1.-r)*(1.-r));
    }`));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const a=gl.createBuffer(), b=gl.createBuffer();
  const loc={};
  for(const name of ['center','rot','fit','inv','sprite'])loc[name]=gl.getUniformLocation(program,name);
  for(const [buffer,name,type,normalize] of [[a,'p',gl.FLOAT,false],[b,'rgb',gl.UNSIGNED_BYTE,true]]){
    const address=gl.getAttribLocation(program,name);
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.enableVertexAttribArray(address);
    gl.vertexAttribPointer(address,3,type,normalize,0,0);
  }
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0,0,0,0);
  return {
    upload(){
      for(const [buffer,data] of [[a,points],[b,colors]]){
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
        gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
      }
    },
    render(rot,size){
      gl.viewport(0,0,cloud.width,cloud.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if(!points.length)return;
      gl.uniform3f(loc.center,...center);
      gl.uniform4f(loc.rot,...rot);
      gl.uniform2f(loc.fit,2*size/width,2*size/height);
      gl.uniform1f(loc.inv,1/extent);
      gl.uniform1f(loc.sprite,(state.exact?3.5:3.85)*dpr);
      gl.drawArrays(gl.POINTS,0,points.length/3);
    }
  };
}
const gpu=makeWebGL();
function project(p,rot,size) {
  const q=(p[0]-center[0])/extent, r=(p[1]-center[1])/extent, s=(p[2]-center[2])/extent;
  const x=rot[0]*q-rot[1]*s, u=rot[1]*q+rot[0]*s;
  const y=rot[2]*r-rot[3]*u, z=rot[3]*r+rot[2]*u;
  const scale=size/(1-.19*z);
  return [width*.5+scale*x,height*.5-scale*y,z];
}
function drawMark(ctx,x,y,r) {
  ctx.save();
  ctx.shadowBlur=14;
  ctx.shadowColor='#ffd19c';
  ctx.fillStyle='#ffdcaf';
  ctx.beginPath();
  ctx.arc(x,y,r,0,twoPi);
  ctx.fill();
  ctx.shadowBlur=0;
  ctx.strokeStyle='#fff5ed';
  ctx.lineWidth=1.35;
  ctx.stroke();
  ctx.restore();
}
function drawOrigin(ctx,x,y,r) {
  ctx.save();
  ctx.strokeStyle='#cffffc';
  ctx.lineWidth=1.6;
  ctx.beginPath();
  ctx.arc(x,y,r,0,twoPi);
  ctx.stroke();
  ctx.restore();
}
function renderScene(){
  const density=Math.min(1.7,devicePixelRatio||1);
  const w=cloud.clientWidth,h=cloud.clientHeight;
  if(width!==w||height!==h||dpr!==density){
    [width,height,dpr]=[w,h,density];
    const px=Math.max(1,Math.round(w*dpr)), py=Math.max(1,Math.round(h*dpr));
    cloud.width=overlay.width=px;
    cloud.height=overlay.height=py;
  }
  const rot=[Math.cos(camera.yaw),Math.sin(camera.yaw),Math.cos(camera.pitch),Math.sin(camera.pitch)];
  const size=.44*Math.min(width,height)*camera.zoom;
  if(gpu)gpu.render(rot,size);
  pen.setTransform(dpr,0,0,dpr,0,0);
  pen.clearRect(0,0,width,height);
  if(!gpu&&state.fill){
    pen.globalAlpha=.4;
    for(let i=0;i<points.length;i+=12){
      const [x,y]=project(points.subarray(i,i+3),rot,size);
      pen.fillStyle=`rgb(${colors[i]},${colors[i+1]},${colors[i+2]})`;
      pen.fillRect(x,y,1.8,1.8);
    }
    pen.globalAlpha=1;
  }
  const screen=boundary.map(p=>project(p,rot,size));
  pen.lineCap='round';
  for(let i=0;i<segments;i+=5){
    const end=Math.min(i+5,segments);
    pen.strokeStyle=cssColor((i+2)/segments);
    pen.beginPath();
    pen.moveTo(screen[i][0],screen[i][1]);
    for(let j=i+1;j<=end;j++)pen.lineTo(screen[j][0],screen[j][1]);
    pen.globalAlpha=.18;
    pen.lineWidth=5.8;
    pen.stroke();
    pen.globalAlpha=.93;
    pen.lineWidth=state.fill?1.35:1.75;
    pen.stroke();
  }
  pen.globalAlpha=1;
  if($('measurement').open){
    const [x,y]=project(mapPoint(outlinePoint(state.start)),rot,size);
    drawOrigin(pen,x,y,8.2);
  }
  const [x,y]=project(mapPoint(outlinePoint(state.progress)),rot,size);
  drawMark(pen,x,y,5.1);
}
function getInset(){
  const d=Math.min(1.75,devicePixelRatio||1), w=inset.clientWidth, h=inset.clientHeight;
  if(!insetBox||insetBox.w!==w||insetBox.h!==h||insetBox.d!==d){
    insetBox={w,h,d,unit:.416*Math.min(w,h)};
    inset.width=Math.round(w*d);
    inset.height=Math.round(h*d);
    insetBase.width=inset.width;
    insetBase.height=inset.height;
    mapDirty=true;
  }
  return insetBox;
}
function planePoint(p,{w,h,unit}){
  return [w*.5+p[0]*unit,h*.5-p[1]*unit];
}
function renderPlane(){
  const box=getInset(),{w,h,d}=box;
  if(mapDirty){
    const p=insetBase.getContext('2d');
    p.setTransform(d,0,0,d,0,0);
    p.clearRect(0,0,w,h);
    p.strokeStyle='#35405c';
    p.lineWidth=1;
    p.beginPath();
    p.moveTo(12,h*.5);p.lineTo(w-12,h*.5);
    p.moveTo(w*.5,12);p.lineTo(w*.5,h-12);
    p.stroke();
    p.font='11px system-ui';
    p.fillStyle='#c9b9d1';
    p.fillText('x',w-19,h*.5-5);
    p.fillText('y',w*.5+7,15);
    if(state.fill){
      for(let i=0;i<1250;i++){
        const a=(.5+i*.6180339887498949)%1;
        const rad=Math.sqrt((.5+i*.7548776662466927)%1);
        const [x,y]=planePoint(outlinePoint(a,rad),box);
        p.fillStyle=cssColor(a);
        p.globalAlpha=.46;
        p.fillRect(x,y,1.24,1.24);
      }
      p.globalAlpha=1;
    }
    p.lineWidth=1.65;
    for(let i=0;i<240;i++){
      const a=i/240;
      const [x,y]=planePoint(outlinePoint(a),box);
      const [u,v]=planePoint(outlinePoint((i+1)/240),box);
      p.strokeStyle=cssColor(a);
      p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.stroke();
    }
    mapDirty=false;
  }
  paper.setTransform(1,0,0,1,0,0);
  paper.clearRect(0,0,inset.width,inset.height);
  paper.drawImage(insetBase,0,0);
  paper.setTransform(d,0,0,d,0,0);
  if($('measurement').open)drawOrigin(paper,...planePoint(outlinePoint(state.start),box),7);
  drawMark(paper,...planePoint(outlinePoint(state.progress),box),4);
}
function draw(time){
  frame=0;
  const dt=last?Math.min(time-last,48):0;
  last=time;
  if(camera.spin&&fingers.size===0)camera.yaw+=.205*dt/1000;
  if(camera.trace)state.progress=(state.progress+dt/18000)%1;
  if(shapeDirty)calcGeometry();
  renderScene();
  renderPlane();
  if($('measurement').open)renderDistances();
  if((camera.spin||camera.trace)&&!document.hidden)queue();
  else last=0;
}
function queue(){
  if(!frame)frame=requestAnimationFrame(draw);
}
function sync(){
  $('origin-label').textContent=100*state.start+'%';
  for(const shape of types)choice(shape).setAttribute('aria-pressed',String(shape===state.shape));
  $('outline').setAttribute('aria-pressed',String(!state.fill));
  $('fill').setAttribute('aria-pressed',String(state.fill));
  $('exact').setAttribute('aria-pressed',String(state.exact));
  $('expanded').setAttribute('aria-pressed',String(!state.exact));
  $('scale-wrap').hidden=state.exact;
  $('radius').value=state.radius;
  $('shape-rotation').value=state.orientation;
  $('scale').value=state.scale;
  document.querySelector('output[for=radius]').textContent=state.radius.toFixed(2);
  document.querySelector('output[for=shape-rotation]').textContent=`${state.orientation}°`;
  document.querySelector('output[for=scale]').textContent=`${state.scale}×`;
  $('stage-title').textContent=state.shape[0].toUpperCase()+state.shape.slice(1)+' in PUSS';
  $('stage-subtitle').textContent=state.exact?'Exact · F(x, y)':`Expanded · F(½ + x, ${state.scale}y)`;
  $('shape-note').textContent=state.shape==='square'
    ? 'At 0°, the two horizontal edges stay straight: only the vertical PUSS coordinate changes along them. Rotate the square by 45° to give all four edges a winding component.'
    : state.shape==='triangle'
      ? 'The bottom edge at 0° keeps its fixed imaginary coordinate. Follow the point through a corner to see how quickly the winding changes.'
      : 'The point takes the same route through both views. The color follows its position around the original circle.';
  shapeDirty=mapDirty=true;
  queue();
}
function setButtons(){
  $('pause').textContent=camera.spin?'Pause spin':'Start spin';
  $('play-trace').textContent=camera.trace?'Pause point':'Start point';
}
for(const type of types)choice(type).onclick=()=>{state.shape=type;state.start=0;sync();};
$('outline').onclick=()=>{state.fill=false;sync();};
$('fill').onclick=()=>{state.fill=true;sync();};
$('exact').onclick=()=>{state.exact=true;sync();};
$('expanded').onclick=()=>{state.exact=false;sync();};
for(const [id,key] of [['radius','radius'],['shape-rotation','orientation'],['scale','scale']]){
  $(id).oninput=e=>{state[key]=e.target.valueAsNumber;sync();};
}
$('pause').onclick=()=>{camera.spin=!camera.spin;setButtons();queue();};
$('play-trace').onclick=()=>{camera.trace=!camera.trace;setButtons();queue();};
$('reset').onclick=()=>{Object.assign(camera,startView);queue();};
$('measurement').addEventListener('toggle',queue);
$('trace-position').oninput=e=>{
  camera.trace=false;
  state.progress=e.target.valueAsNumber;
  setButtons();
  queue();
};
function zoom(f){
  camera.zoom=clamp(camera.zoom*f,.42,3.8);
  queue();
}
function rotate(x,y){
  camera.yaw+=.008*x;
  camera.pitch=clamp(camera.pitch+.008*y,-1.47,1.47);
  queue();
}
$('far').onclick=()=>zoom(1/1.18);
$('near').onclick=()=>zoom(1.18);
function spread(){
  const [a,b]=fingers.values();
  return Math.hypot(a.x-b.x,a.y-b.y);
}
cloud.onpointerdown=e=>{
  if((e.pointerType==='mouse'&&e.button!==0)||fingers.size===2)return;
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  cloud.setPointerCapture(e.pointerId);
};
cloud.onpointermove=e=>{
  const before=fingers.get(e.pointerId);
  if(!before)return;
  const distance=fingers.size===2?spread():0;
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(distance)zoom(spread()/distance);
  else rotate(e.clientX-before.x,e.clientY-before.y);
};
for(const event of ['pointerup','pointercancel','lostpointercapture'])cloud.addEventListener(event,e=>fingers.delete(e.pointerId));
cloud.addEventListener('wheel',e=>{
  e.preventDefault();
  zoom(Math.exp(-.0012*(e.deltaMode===1?16:1)*e.deltaY));
},{passive:false});
cloud.onkeydown=e=>{
  const action={ArrowLeft:()=>rotate(-20,0),ArrowRight:()=>rotate(20,0),ArrowUp:()=>rotate(0,-20),
    ArrowDown:()=>rotate(0,20),'+':()=>zoom(1.18),'=':()=>zoom(1.18),'-':()=>zoom(1/1.18)}[e.key];
  if(action){e.preventDefault();action();}
};
new ResizeObserver(queue).observe(cloud);
document.addEventListener('visibilitychange',()=>{last=0;if(!document.hidden)queue();});
function showSquare(){
  Object.assign(state,{shape:'square',fill:true,exact:false,radius:.93,orientation:0,scale:15,progress:.75,start:.25});
  Object.assign(camera,startView,{trace:false,spin:false});
  $('measurement').open=true;
  setButtons();
  sync();
}
function loadExample(){
  if(location.hash==='#square')showSquare();
}
$('compare').onclick=showSquare;
$('from-zero').onclick=()=>{state.start=0;sync();};
document.querySelector('.shape-notes a[href="#square"]').addEventListener('click',()=>{
  showSquare();
  $('measurement').scrollIntoView({block:'center',behavior:'instant'});
});
window.addEventListener('hashchange',loadExample);
insetBase=document.createElement('canvas');
setButtons();
sync();
loadExample();
})();
