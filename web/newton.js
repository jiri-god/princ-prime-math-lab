(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const W=900,H=600,halfW=2.25,halfH=1.5, maxSteps=60;
  const canvas=$('cloud'), ctx=canvas.getContext('2d',{alpha:false});
  const map=$('plane'), paint=map.getContext('2d');
  const base=document.createElement('canvas');
  base.width=W; base.height=H;
  const ink=base.getContext('2d');
  const colors=[[105,235,225],[189,153,255],[255,139,155],[255,194,89],[255,255,255],[119,131,158]];
  const linear=colors.map(c=>c.map(x=>(x/255)**3));
  const labels=['Real root','Upper root','Lower root','Cycle 0 ↔ 1','Pole · undefined step','Unresolved'];
  const red=-1.7692923542386314, blue=Math.sqrt(.75*red*red-2);
  const roots=[[[1,0],[-.5,Math.sqrt(3)/2],[-.5,-Math.sqrt(3)/2]],[[red,0],[-red/2,blue],[-red/2,-blue]]];
  const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
  const tau=Math.PI*2;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let second=false,expanded=true,stretch=8, orbiting=!reduce.matches;
  let yaw=.95,tilt=.69,zoom=1,sceneFrame=0,last=0;
  let trace=[],step=0,outcome=0,timer=0;
  const guess=[[-.42,.19],[0,0]];
  // A single classifier serves the plane and the selected orbit.
  // High byte is the outcome, low byte counts the actual Newton steps.
  function iterate(x,y,special,points) {
    const group=roots[+special], a=special?-2:0, b=special?2:-1;
    let lastCyclePoint=-1;
    for(let i=0;i<=maxSteps;i++) {
      if(points)points.push([x,y]);
      for(let j=0;j<3;j++) {
        const dx=x-group[j][0],dy=y-group[j][1];
        if(dx*dx+dy*dy<1e-14)return j*256+i;
      }
      if(special) {
        const near=x*x+y*y<1e-14?0:(x-1)*(x-1)+y*y<1e-14?1:-1;
        if(near>=0 && lastCyclePoint===1-near) return 3*256+i;
        lastCyclePoint=near;
      }
      const xx=x*x, yy=y*y;
      const dx=3*(xx-yy)+a,dy=6*x*y,den=dx*dx+dy*dy;
      if(y===0 && (special?Math.abs(x)===Math.sqrt(2/3):x===0))return 4*256+i;
      if(i===maxSteps||!Number.isFinite(den)||den===0)return 5*256+i;
      const pr=x*(xx-3*yy+a)+b,pi=y*(3*xx-yy+a);
      const xn=x-(pr*dx+pi*dy)/den,yn=y-(pi*dx-pr*dy)/den;
      if(!Number.isFinite(xn+yn))return 5*256+i;
      x=xn; y=yn;
    }
  }

  function ulam(k) {
    if(k===1)return [0,0];
    const m=Math.floor((Math.floor(Math.sqrt(k-1))+1)/2),s=2*m,j=(s+1)**2-k;
    if(j<s)return [m-j,-m];
    if(j<2*s)return [-m,-m+j-s];
    if(j<3*s)return [-m+j-2*s,m];
    return [m,m-j+3*s];
  }
  function meridian(t) {
    const v=Math.max(Math.abs(t),1), k=Math.floor(v), f=v-k;
    const a=ulam(k),b=ulam(k+1),r=Math.sqrt(v);
    const x=Math.cos(tau*r)/Math.sqrt(Math.PI)-(a[0]+(b[0]-a[0])*f)/r;
    const y=Math.sin(tau*r)/Math.sqrt(Math.PI)-(a[1]+(b[1]-a[1])*f)/r;
    const angle=Math.atan2(y,x)-v,d=clamp(t,-1,1);
    return [d*x*Math.cos(angle),d*x*Math.sin(angle),d*y];
  }
  function pointInSpace(x,y) {
    if(ppFree)return ppXYZ(x-(expanded?0:.5),expanded?stretch*y:y);
    const p=meridian(expanded?stretch*y:y);
    p[2]+=.5*Math.tanh(expanded?x:x-.5);
    return p;
  }
  const screenX=x=>W*(.5+x/(2*halfW)), screenY=y=>H*(.5-y/(2*halfH));
  const pixelX=x=>(x/W-.5)*(2*halfW),pixelY=y=>(.5-y/H)*(2*halfH);
  const bins=new Uint16Array(W*H),lights=new Float32Array(W*H);
  function basins() {
    const bitmap=ink.createImageData(W,H),pix=bitmap.data;
    for(let j=0;j<H;j++)for(let i=0;i<W;i++) {
      const n=j*W+i,v=iterate(pixelX(i+.5),pixelY(j+.5),second);
      bins[n]=v;
      const fate=v>>8,steps=v&255;
      const lum=fate>=4?.9:.2+.76*Math.exp(-.084*Math.max(0,steps-3));
      const c=colors[fate];
      for(let a=0;a<3;a++)pix[4*n+a]=Math.round(3+c[a]*lum);
      pix[4*n+3]=255;
    }
    ink.putImageData(bitmap,0,0);
    for(let j=0;j<H;j++)for(let i=0;i<W;i++) {
      const n=j*W+i,v=bins[n];
      const u=i+1<W?bins[n+1]:v, w=j+1<H?bins[n+W]:v;
      const edge=(u>>8)!==(v>>8)||(v>>8)!==(w>>8);
      lights[n]=edge?1.15:u!==v||w!==v?.55:(v>>8)===3?.26:.013;
    }
  }
  // Rasterize the source grid in 3D. In Original each row has common first two
  // PUSS coordinates and each column has a common vertical displacement.
  let columns,rows,origin,radius,sites,previous;
  function freeGrid(){
    if(!sites)sites=new Float64Array(3*W*H);
    const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
    for(let j=0,k=0;j<H;j++){
      const t=pixelY(j+.5)*(expanded?stretch:1),B=ppB(t);
      for(let i=0;i<W;i++){
        const point=ppXYZ(pixelX(i+.5)-(expanded?0:.5),t,0,B);
        for(let l=0;l<3;l++){
          const q=point[l];sites[k++]=q;
          if(q<lo[l])lo[l]=q;
          if(q>hi[l])hi[l]=q;
        }
      }
    }
    origin=hi.map((q,i)=>(q+lo[i])/2);
    let r2=0;
    for(let i=0;i<sites.length;i+=3)r2=Math.max(r2,(sites[i]-origin[0])**2+(sites[i+1]-origin[1])**2+(sites[i+2]-origin[2])**2);
    radius=Math.sqrt(r2);
  }
  function geometry() {
    columns=Array.from({length:W},(_,i)=>.5*Math.tanh(pixelX(i+.5)-(expanded?0:.5)));
    rows=Array.from({length:H},(_,j)=>meridian(pixelY(j+.5)*(expanded?stretch:1)));
    origin=[0,0,(columns[0]+columns[W-1])/2];
    radius=0;
    for(const [x,y,z] of rows)radius=Math.max(radius,Math.hypot(x,y,Math.abs(z)+columns[W-1]-origin[2]));
    if(ppFree)freeGrid();
    $('map-rule').textContent=expanded?'F(½ + x, '+stretch+'y)':'F(x, y)';
    if(ppFree)$('map-rule').textContent=$('map-rule').textContent.replace('F(','Free(');
    $('scale-view').textContent=stretch+'×';
    queue();
  }
  let density,bitmap;
  function render() {
    const rect=canvas.getBoundingClientRect();
    const dpr=Math.min(devicePixelRatio||1,1.7,1200/Math.max(rect.width,1));
    const w=Math.round(rect.width*dpr),h=Math.round(rect.height*dpr);
    if(w<2||h<2)return;
    if(canvas.width!==w||canvas.height!==h||!density) {
      canvas.width=w;canvas.height=h;
      bitmap=ctx.createImageData(w,h);
      density=new Float32Array(3*w*h);
    }
    density.fill(0);
    const cy=Math.cos(yaw),sy=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt);
    // Rotate about the vertical axis, then tip the sculpture towards the eye.
    const roll=-1.24,cr=Math.cos(roll),sr=Math.sin(roll);
    let extent=1e-9;
    if(ppFree){
      for(let k=0;k<sites.length;k+=3){
        const x=sites[k]-origin[0],y=sites[k+1]-origin[1],z=sites[k+2]-origin[2];
        const u=x*cy-y*sy,dep=x*sy+y*cy;
        const v=z*ct-dep*st,depth=dep*ct+z*st;
        extent=Math.max(extent, Math.max(Math.abs(cr*u-sr*v)/w,Math.abs(sr*u+cr*v)/h)/(1-.135*depth/radius));
      }
    }else for(const [x,y,a] of rows){
      const u=x*cy-y*sy,dep=x*sy+y*cy;
      for(const col of [columns[0], columns[W-1]]) {
        const z=a+col-origin[2],v=z*ct-dep*st,depth=dep*ct+z*st;
        extent=Math.max(extent, Math.max(Math.abs(cr*u-sr*v)/w,Math.abs(sr*u+cr*v)/h)/(1-.135*depth/radius));
      }
    }
    const size=.425/extent*zoom;
    const lens=.135/radius;
    const gain=ppFree ? .94*Math.pow(Math.min(w,h)/545,1.2):0.80*Math.pow(size/205,1.32);
    function project(x,y,z) {
      x-=origin[0];y-=origin[1];z-=origin[2];
      const u=x*cy-y*sy,dep=x*sy+y*cy;
      const v=z*ct-dep*st,depth=dep*ct+z*st;
      const m=size/(1-depth*lens);
      return [w/2+(cr*u-sr*v)*m,h/2-(sr*u+cr*v)*m];
    }
    for(let j=0;j<H;j++){
      const [x,y,baseZ]=rows[j];
      const u=x*cy-y*sy,dep=x*sy+y*cy;
      const v=(baseZ-origin[2])*ct-dep*st,d=dep*ct+(baseZ-origin[2])*st;
      for(let i=0;i<W;i++){
        let depth,V0,X;
        if(ppFree){
          const k=3*(j*W+i),a=sites[k]-origin[0],b=sites[k+1]-origin[1],z=sites[k+2]-origin[2];
          const D=a*sy+b*cy;
          X=a*cy-b*sy;V0=z*ct-D*st;depth=D*ct+z*st;
        }else{depth=d+columns[i]*st;V0=v+ct*columns[i];X=u}
        const m=size/(1-depth*lens);
        const px=w*.5+(cr*X-sr*V0)*m,py=h*.5-(sr*X+cr*V0)*m;
        if(px<0||py<0||px>=w-1||py>=h-1)continue;
        const ix=px|0,iy=py|0,t=px-ix,b=py-iy;
        const n=j*W+i,c=linear[bins[n]>>8],val=lights[n]*gain*(1+.58*depth/radius);
        const start=(ix+iy*w)*3;
        for(let l=0;l<3;l++){
          const a=start+l,V=val*c[l];
          density[a]+=V*(1-b)*(1-t);density[a+3]+=V*(1-b)*t;
          density[a+3*w]+=V*b*(1-t);density[a+3*w+3]+=V*b*t;
        }
      }
    }
    if(ppFree){
      // A separable spot kernel keeps individual samples legible where the grid stretches.
      if(!previous||previous.length!==density.length)previous=new Float32Array(density.length);
      const n=density.length,s=3*w;
      for(let j=0;j<h;j++){
        const start=j*s,end=start+s;
        for(let i=start+3;i<end-3;i++)previous[i]=density[i]*.54+.23*(density[i-3]+density[i+3]);
        for(let i=0;i<3;i++){
          previous[i+start]=density[i+start]*.77+.23*density[i+start+3];
          previous[end-1-i]=density[end-1-i]*.77+.23*density[end-4-i];
        }
      }
      for(let i=s;i<n-s;i++)density[i]=previous[i]*.54+.23*(previous[i-s]+previous[i+s]);
    }
    const pix=bitmap.data;
    for(let p=0;p<w*h;p++){
      const boost=228/Math.sqrt(1.05+Math.max(density[3*p],density[3*p+1],density[3*p+2]));
      for(let l=0;l<3;l++){
        const v=density[3*p+l];
        pix[4*p+l]=[10,14,28][l]+boost*Math.sqrt(v);
      }
      pix[4*p+3]=255;
    }
    ctx.putImageData(bitmap,0,0);
    ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.35;
    ctx.filter='blur(6px)';ctx.drawImage(canvas,0,0);ctx.restore();
    const [x,y]=trace[step];
    if(Math.abs(x)<=halfW&&Math.abs(y)<=halfH) {
      const [u,v]=project(...pointInSpace(x,y));mark(ctx,u,v,6*dpr);
    }
  }
  function mark(c,x,y,r){
    c.save();c.beginPath();c.arc(x,y,r,0,tau);
    c.strokeStyle='#161527';c.lineWidth=.55*r;c.stroke();
    c.shadowColor='#eedcff';c.shadowBlur=10;c.strokeStyle='#fff';c.lineWidth=.26*r;c.stroke();
    c.beginPath();c.arc(x,y,.23*r,0,tau);c.fillStyle='#fff';c.fill();c.restore();
  }
  function drawMap(){
    paint.drawImage(base,0,0);
    const sc=W/map.clientWidth;
    paint.save();
    paint.lineWidth=sc*1.35;
    paint.strokeStyle='#f9ffffd0';paint.shadowBlur=4;paint.shadowColor='#000';
    paint.beginPath();
    for(let j=0;j<=step;j++) {
      const [x,y]=trace[j];
      if(j===0)paint.moveTo(screenX(x),screenY(y));else paint.lineTo(screenX(x),screenY(y));
    }
    paint.stroke();
    paint.restore();
    for(const [x,y] of roots[+second]) {
      paint.beginPath();paint.arc(screenX(x),screenY(y),sc*3,0,tau);
      paint.fillStyle='#101524';paint.fill();
      paint.lineWidth=sc;paint.strokeStyle='#fff';paint.stroke();
    }
    const [x,y]=trace[step];
    mark(paint,screenX(x),screenY(y),sc*6.5);
  }
  function draw(time){
    sceneFrame=0;
    if(orbiting&&last)yaw+=Math.min(.1,(time-last)/1000)*.24;
    last=time;render();
    if(orbiting)queue();
  }
  function queue(){if(!sceneFrame)sceneFrame=requestAnimationFrame(draw)}
  function pause(){
    clearInterval(timer);timer=0;
    $('run').textContent='Play steps';
  }
  function show(){
    const [x,y]=trace[step];
    const off=Math.abs(x)>halfW||Math.abs(y)>halfH;
    const fmt=v=>v===0?'0':(Math.abs(v)>999||Math.abs(v)<.00005?v.toExponential(2):v.toFixed(4).replace(/\.0+$/,'')).replace('-','−');
    $('current').textContent=fmt(x)+(y<0?' − ':' + ')+fmt(Math.abs(y))+'i';
    if(second&&step===0&&y===0) {
      if(x===Math.sqrt(2/3))$('current').textContent='√(2/3)';
      if(x===Math.sqrt(2/3)-1e-14)$('current').textContent='√(2/3) − 10⁻¹⁴';
    }
    $('step-label').textContent='Step '+step;
    $('outcome').textContent=labels[outcome]+(off?' · outside the map':step===trace.length-1||step===0&&trace.length===1?'':' · '+(trace.length-1)+' steps');
    $('outcome').style.setProperty('--ink','rgb('+colors[outcome]+')');
    $('prev').disabled=step===0;
    $('next').disabled=step>=trace.length-1;
    $('run').disabled=trace.length<2;
    $('again').disabled=step===0&&!timer;
    drawMap();queue();
  }
  function choose(x,y){
    pause();trace=[];
    outcome=iterate(x,y,second,trace)>>8;
    if(outcome===3) {
      // Show the return as well as both members of the cycle.
      const [a,b]=trace[trace.length-1];
      const xx=a*a,yy=b*b,dr=3*(xx-yy)-2,di=6*a*b,den=dr*dr+di*di;
      const pr=a*(xx-3*yy-2)+2,pi=b*(3*xx-yy-2);
      trace.push([a-(pr*dr+pi*di)/den,b-(pi*dr-pr*di)/den]);
    }
    step=0;show();
  }
  function goTo(j){
    pause();step=clamp(j,0,trace.length-1);show();
  }
  $('prev').onclick=()=>goTo(step-1);
  $('next').onclick=()=>goTo(step+1);
  $('again').onclick=()=>goTo(0);
  $('run').onclick=()=>{
    if(timer){pause();show();return}
    if(step===trace.length-1)step=0;
    $('run').textContent='Pause';
    timer=setInterval(()=>{
      step++;
      if(step===trace.length-1)pause();
      show();
    },outcome===3?710:485);
    show();
  };
  function load(mode,remember=false){
    second=mode;
    $('roots-mode').setAttribute('aria-pressed',!mode);
    $('cycle-mode').setAttribute('aria-pressed',mode);
    $('name').textContent=mode?'A two-cycle':'Three roots';
    $('two').hidden=!mode;
    if(remember&&location.hash!==(mode?'#cycle':'#roots'))history.pushState(null,'',mode?'#cycle':'#roots');
    basins();choose(...guess[+second]);geometry();
  }
  $('sample').onclick=()=>choose(...(second?[.36,.41]:guess[0]));
  $('zero').onclick=$('try-loop').onclick=e=>{e.preventDefault();load(true,true);$('plane').scrollIntoView({block:'nearest'});};
  $('unresolved').onclick=()=>choose(second?Math.sqrt(2/3)-1e-14:1e-8,0);
  $('pole').onclick=()=>choose(second?Math.sqrt(2/3):0,0);
  $('cycle-mode').onclick=()=>load(true,true);
  $('roots-mode').onclick=()=>load(false,true);
  function fromLocation(){
    const next=location.hash==='#cycle';
    if(next!==second)load(next);
  }
  window.addEventListener('popstate',fromLocation);
  window.addEventListener('hashchange',fromLocation);
  function mapping(value){
    expanded=value;
    $('expanded').setAttribute('aria-pressed',expanded);
    $('exact').setAttribute('aria-pressed',!expanded);
    $('stretch').hidden=!expanded;geometry();
  }
  $('expanded').onclick=()=>mapping(true);
  $('exact').onclick=()=>mapping(false);
  $('scale').oninput=e=>{stretch=Number(e.target.value);geometry()};
  function orbit(enabled){
    orbiting=enabled;last=0;
    $('rotate').textContent=enabled?'Pause rotation':'Start rotation';
    queue();
  }
  $('rotate').onclick=()=>orbit(!orbiting);
  reduce.addEventListener('change',()=>{if(reduce.matches)orbit(false)});
  function magnify(ratio){zoom=clamp(zoom*ratio,.55,4);queue()}
  $('plus').onclick=()=>magnify(1.25);
  $('minus').onclick=()=>magnify(.8);
  $('reset').onclick=()=>{yaw=.95;tilt=.69;zoom=1;queue()};
  function rotate(x,y){
    orbit(false);yaw+=.007*x;tilt=clamp(tilt+.007*y,-Math.PI/2,Math.PI/2);queue();
  }
  canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-.0014*e.deltaY))};
  const touches=new Map();
  function dist(){const [a,b]=touches.values();return Math.hypot(a.x-b.x,a.y-b.y)}
  canvas.onpointerdown=e=>{
    if(e.button!==0||touches.size>=2)return;
    canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  };
  canvas.onpointermove=e=>{
    const a=touches.get(e.pointerId);
    if(!a)return;
    const d=touches.size===2?dist():0;
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(d>0)magnify(dist()/d);else rotate(e.clientX-a.x,e.clientY-a.y);
  };
  canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>touches.delete(e.pointerId);
  function point(e){
    const box=map.getBoundingClientRect();
    choose(pixelX(W*clamp((e.clientX-box.left)/box.width,0,1)),pixelY(H*clamp((e.clientY-box.top)/box.height,0,1)));
  }
  map.onpointerdown=e=>{if(e.button===0){map.setPointerCapture(e.pointerId);point(e)}};
  map.onpointermove=e=>{if(map.hasPointerCapture(e.pointerId))point(e)};
  const direction={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowRight:[1,0],ArrowLeft:[-1,0]};
  map.onkeydown=e=>{
    if(!Object.hasOwn(direction,e.key))return;
    e.preventDefault();
    const [x,y]=trace[0],[u,v]=direction[e.key],stride=e.shiftKey?.005:.05;
    choose(clamp(x+u*stride,-halfW,halfW),clamp(y+v*stride,-halfH,halfH));
  };
  canvas.onkeydown=e=>{
    if(Object.hasOwn(direction,e.key)){const [x,y]=direction[e.key];rotate(24*x,-24*y)}
    else if(e.key==='+'||e.key==='=')magnify(1.25);
    else if(e.key==='-')magnify(.8);
    else return;
    e.preventDefault();
  };
  new ResizeObserver(()=>{drawMap();queue()}).observe(canvas);
  load(location.hash==='#cycle');
  window.addEventListener('pplens', geometry);
  orbit(orbiting);
})();
