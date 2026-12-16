"use strict";
const $=id=>document.getElementById(id);
const canvas=$('figure'), ctx=canvas.getContext('2d');
const format=new Intl.NumberFormat('en-US',{maximumFractionDigits:6});
const num=n=>format.format(n);
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const {sin,cos,sqrt,PI,hypot,atan2}=Math;
const defaults={cocoon:[-.45,.30],space:[-.55,.26],shell:[-2.35,-.41]};
let page='cocoon', yaw=0, tilt=0, zoom=1, phase=1, spinning=false, playing=false;
let dirty=true, last=0, W=0, H=0, cx,cy,scale,sY,cY,sT,cT;
const pointCanvas=document.createElement('canvas'), pc=pointCanvas.getContext('2d');
let limit=0,primeOnly=false,primes,sample,frame,display=[], dots=null,exposure=null,selected=0;
function makePoints(n) {
  limit=n;
  $('focus').max=n;
  primes=primeFlags(n);
  sample=new Float32Array(4*n);
  frame=new Float32Array(3*n);
  for(let i=1,j=0;i<=n;i++,j+=4){
    const [x,y]=startDisplacement(i);
    sample[j]=x*cos(i)+y*sin(i);
    sample[j+1]=y*cos(i)-x*sin(i);
    sample[j+2]=atan2(y,x);
    sample[j+3]=hypot(x,y);
  }
  filterPoints();
}
function filterPoints(){
  display=[];
  for(let i=1;i<=limit;i++)if(!primeOnly||primes[i])display.push(i-1);
  $('counter').textContent=num(display.length)+(display.length===1?' point':' points');
  focusNumber();
  transform();
}
function transform(){
  if(page!=='cocoon')return;
  for(let i=0;i<display.length;i++){
    const n=display[i], j=n*4, k=n*3, t=phase*sample[j+2], c=cos(t);
    frame[k]=sample[j]*c;
    frame[k+1]=sample[j+1]*c;
    frame[k+2]=sample[j+3]*sin(t);
  }
}
function focusNumber(){
  const el=$('focus'), x=el.valueAsNumber;
  const bad=el.validity.badInput||el.value!==''&&(!Number.isInteger(x)||x<1||x>limit);
  const excluded=primeOnly&&!primes[x];
  selected=bad||excluded?0:x||0;
  $('found').textContent=bad?'Enter a whole number from 1 to '+num(limit)+'.':!x?'':excluded?'This number is outside the prime filter.':x===1?'1 is neither prime nor composite.':primes[x]?'Prime':'Composite';
  dirty=true;
}
function camera(){
  const rect=canvas.getBoundingClientRect();
  const dpr=Math.min(2,window.devicePixelRatio||1);
  W=rect.width; H=rect.height;
  const nw=Math.round(W*dpr), nh=Math.round(H*dpr);
  if(canvas.width!==nw||canvas.height!==nh){canvas.width=nw;canvas.height=nh}
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,W,H);ctx.lineCap='butt';ctx.lineJoin='miter';
  cx=W/2-(W<550?14:18);cy=H/2-9;
  scale=Math.min(W-50,H-55)/2.3*zoom;
  sY=sin(yaw);cY=cos(yaw);sT=sin(tilt);cT=cos(tilt);
}
function project(x,y,z){
  const h=-x*sY+y*cY;
  return [cx+scale*(x*cY+y*sY),cy-scale*(z*cT+h*sT),z*sT-h*cT];
}
function path(coords, color, size=1, fill=false){
  ctx.beginPath();for(const [x,y] of coords)ctx.lineTo(x,y);
  if(fill){ctx.closePath();ctx.fillStyle=color;ctx.fill()}
  ctx.strokeStyle=color;ctx.lineWidth=size;ctx.stroke();
}
function marker(p,txt,color,side=1){
  const [x,y]=p, dx=side*20;
  ctx.save();
  ctx.shadowColor=color;ctx.shadowBlur=10;
  ctx.beginPath();ctx.arc(x,y,5,0,TAU);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#07131d';ctx.lineWidth=1.6;ctx.stroke();
  ctx.shadowBlur=0;ctx.font='bold 14px monospace';ctx.textAlign=side===1?'left':'right';
  ctx.strokeStyle='#09101a';ctx.lineWidth=4;ctx.strokeText(txt,x+dx,y-12);ctx.fillText(txt,x+dx,y-12);ctx.restore();
}
function backdrop(){
  const R=Math.min(W-50,H-55)*.473;
  ctx.save();ctx.translate(cx,cy);
  ctx.strokeStyle='#7289a832';ctx.lineWidth=.8;
  ctx.beginPath();ctx.arc(0,0,R,0,TAU);ctx.stroke();
  for(let i=0;i<120;i++){
    ctx.rotate(TAU/120);ctx.beginPath();
    ctx.moveTo(R+3,0);ctx.lineTo(R+(i%10===0?10:5),0);ctx.stroke();
  }
  ctx.restore();
}
const colors=Array.from({length:256},(_,i)=>{
  const t=i/255;
  const stops=[[104,94,249],[93,157,255],[94,232,248],[134,248,202],[255,208,120],[255,135,89]];
  const v=t*(stops.length-1),k=Math.min(stops.length-2,Math.floor(v));
  return stops[k].map((c,j)=>c+(stops[k+1][j]-c)*(v-k));
});
function drawPoints(){
  const count=display.length;
  const rate=clamp(Math.min(canvas.width/W,Math.sqrt(count/65000)),1,2);
  const pw=Math.round(rate*W), ph=Math.round(rate*H);
  if(!dots||pw!==pointCanvas.width||ph!==pointCanvas.height){
    pointCanvas.width=pw; pointCanvas.height=ph;
    dots=pc.createImageData(pw,ph);
    exposure=new Float32Array(pw*ph);
  }
  const pixels=dots.data;
  pixels.fill(0);exposure.fill(0);
  const intensity=clamp(Math.pow(130000/count,.43)*Math.pow(scale*rate/260,.78),.1,1.35);
  for(let i=0;i<count;i++){
    const k=display[i]*3,x=frame[k],y=frame[k+1],z=frame[k+2], h=-x*sY+y*cY;
    const px=Math.floor((cx+scale*(x*cY+y*sY))*rate);
    const py=Math.floor((cy-scale*(z*cT+h*sT))*rate);
    if(px<0||py<0||px>=pw||py>=ph)continue;
    const color=colors[clamp(Math.round(128+z*119),0,255)], j=(py*pw+px)*4;
    const f=1.5*intensity*(.67+.46*(z*sT-h*cT));
    // Expose sparse points and preserve hue even in densely overlapping regions.
    const lum=exposure[j/4], u=lum+f;
    const old=(1+1.01*lum)/(1+1.01*u);
    for(let b=0;b<3;b++){
      const channel=j+b;
      pixels[channel]=pixels[channel]*old+color[b]*f/(1+1.01*u);
    }
    exposure[j/4]=u;
    pixels[j+3]=255;
  }
  pc.putImageData(dots,0,0);
  ctx.save();ctx.globalCompositeOperation='lighter';
  ctx.drawImage(pointCanvas,0,0,W,H);
  if(count<60000||zoom>1.3){
    ctx.globalAlpha=.6;
    for(const [x,y] of [[.85,0],[0,.85],[.85,.85]])ctx.drawImage(pointCanvas,x,y,W,H);
  }
  if(count<4000){ctx.globalAlpha=.65;ctx.drawImage(pointCanvas,-1,0,W,H);ctx.drawImage(pointCanvas,0,-1,W,H)}
  if('filter' in ctx){
    ctx.globalAlpha=.16;ctx.filter='blur(4px)';ctx.drawImage(pointCanvas,0,0,W,H);
    ctx.globalAlpha=.09;ctx.filter='blur(14px)';ctx.drawImage(pointCanvas,0,0,W,H);
  }
  ctx.restore();
  if(selected){
    const j=(selected-1)*3;
    marker(project(frame[j],frame[j+1],frame[j+2]),String(selected),'#fff4bf');
  }
}
function mapping(s,t){
  const u=Math.abs(t), v=Math.max(u,1), k=Math.floor(v), f=v-k;
  const [x,y]=ulam(k), [X,Y]=ulam(k+1), r=sqrt(v);
  const dx=cos(TAU*r)*SACKS_DENSITY-(x+(X-x)*f)/r;
  const dy=sin(TAU*r)*SACKS_DENSITY-(y+(Y-y)*f)/r;
  const angle=atan2(dy,dx)-v, m=clamp(t,-1,1);
  return [m*dx*cos(angle),m*dx*sin(angle),m*dy+.5*Math.tanh(s-.5),2*Math.atan(t)/PI];
}
let pair=[];
const inputIds=['sa','ta','sb','tb'];
const startingPair=[0,14,1,14];
const overlappingPair=[.260727251,1.347742604,.739272749,5.680850174];
let showingOverlap=false;
function measure(){
  const [a,t,b,u]=inputIds.map(id=>$(id).valueAsNumber);
  pair=[];
  const el=$('metric');
  if(![a,t,b,u].every(Number.isFinite)||Math.max(Math.abs(t),Math.abs(u))>1e9||Math.max(Math.abs(a),Math.abs(b))>15){
    el.textContent='For numerical accuracy, use |σ| ≤ 15 and |τ| ≤ 10⁹.';
  } else {
    pair=[mapping(a,t),mapping(b,u)];
    const differences=pair[0].map((x,i)=>x-pair[1][i]);
    const projected=hypot(...differences.slice(0,3));
    const full=hypot(...differences);
    const str=x=>x<1e-6&&x>0?'&lt; 0.000001':num(x);
    const distance=full===0&&(a!==b||t!==u)?'Below numerical precision':str(full);
    el.innerHTML='Complex plane <b>'+str(hypot(a-b,t-u))+'</b><br>3D projection <b>'+str(projected)+'</b><br>4D metric <b>'+distance+'</b>';
  }
  dirty=true;
}
const curve=Array.from({length:2401},(_,i)=>mapping(.5,i/60));
function drawMetric(){
  scale*=.85;
  const end=Math.round(phase*(curve.length-1));
  for(let j=1;j<=end;j++){
    const c=colors[Math.floor((j-1)/curve.length*255)];
    const p=project(...curve[j-1]),q=project(...curve[j]);
    path([p,q],'rgba('+c.join(',')+','+(.68+.2*q[2])+')',1.45);
    if(j%60===0){ctx.beginPath();ctx.arc(q[0],q[1],2,0,TAU);ctx.fillStyle='white';ctx.fill()}
  }
  if(pair.length){
    const [p,q]=pair.map(x=>project(...x));
    ctx.setLineDash([4,4]);path([p,q],'#e8e8d9',1.4);ctx.setLineDash([]);
    marker(p,'A','#ffbf7f',-1);marker(q,'B','#9ae5d8');
  }
}
let viewport,windowViewport,mesh;
let shellMode='window';
const stripCamera=[2.5,.23];
for(let i=40;i<400;i+=40)$('extent').add(new Option(i+' – '+(i+40),i+','+(i+40)));
function grid(){
  const [start,end]=$('extent').value.split(',').map(Number);
  if(!windowViewport||windowViewport.start!==start||windowViewport.end!==end){
    windowViewport=zetaViewport(baseGrid,gridAngles,extGrid,start,end);
    document.dispatchEvent(new CustomEvent('zeta-viewport',{detail:windowViewport}));
  }
  viewport=shellMode==='strip' ? stripViewport(stripData,+$('strip-extent').value) : windowViewport;
  const {sigma,tau,phases,zeroRows}=viewport, cols=sigma.length;
  mesh=[];
  for(let j=0;j<tau.length-1;j++){
    for(let i=0;i<cols-1;i++){
      const n=j*cols+i;
      for(const tri of [[n,n+1,n+cols],[n+cols,n+1,n+cols+1]]){
        let x=0,y=0;
        for(const v of tri)if(phases[v]!==null){x+=cos(phases[v]);y+=sin(phases[v])}
        mesh.push({tri,hue:(193+atan2(y,x)*180/PI+360)%360});
      }
    }
  }
  const range=shellMode==='strip'?'±'+viewport.end:viewport.start+'–'+viewport.end;
  $('counter').textContent=num(zeroRows.length)+(zeroRows.length===1?' zero':' zeros')+'  ·  τ '+range;
  dirty=true;
}
// Free changes the positions of the sampled mesh, keeping the values, colors and critical line.
let shellCache;
function freeShell(out){
  if(!shellCache||shellCache.source!==viewport||shellCache.phase!==phase){
    const {sigma,tau,localTau,heights}=viewport;
    const strip=shellMode==='strip',p={},coords=[];
    const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
    for(let j=0,k=0;j<tau.length;j++)for(const s of sigma){
      if(strip)bendStripVertex(s,tau[j],heights[k++],phase,p);
      else {
        bendZetaVertex(s,localTau[j],heights[k++],phase,p);
        p.y-=(1-phase)*TAU_MIDPOINT;
        p.z-=(1-phase)*.35;
      }
      const [a,b,c]=ppXYZ(1.7*p.x,4.0*p.y,1.08*p.z);
      const q=strip?[a,-c,b]:[a,b,c];
      coords.push(q);
      for(let d=0;d<3;d++){lo[d]=Math.min(lo[d],q[d]);hi[d]=Math.max(hi[d],q[d])}
    }
    const center=lo.map((x,i)=>(x+hi[i])/2);
    let radius=0;
    for(const q of coords){
      for(let j=0;j<3;j++)q[j]-=center[j];
      radius=Math.max(radius,hypot(...q));
    }
    const k=1.13/radius;
    for(const q of coords)for(let j=0;j<3;j++)q[j]*=k;
    shellCache={source:viewport,phase,coords};
  }
  for(const q of shellCache.coords)out.push(project(...q));
}
let shellFrame,shellDepth;
function opaqueShell(points,critical){
  const w=canvas.width,h=canvas.height;
  if(!shellFrame||shellFrame.width!==w||shellFrame.height!==h){
    const f=ctx.createImageData(w,h),z=new Float32Array(w*h);
    shellFrame=f;shellDepth=z
  }
  const d=shellFrame.data,depth=shellDepth,dpr=ctx.getTransform().a;
  d.fill(0);depth.fill(-Infinity);
  const pts=points.map(([x,y,z])=>[x*dpr-.5,y*dpr-.5,z]);
  const s=scale*dpr;
  for(const face of mesh){
    const [ia,ib,ic]=face.tri;
    const a=pts[ia],b=pts[ib],c=pts[ic];
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=(b[2]-a[2])*s;
    const vx=c[0]-a[0],vy=c[1]-a[1],vz=(c[2]-a[2])*s;
    const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
    if(Math.abs(nz)<1e-10)continue;
    const n=1/hypot(nx,ny,nz);
    const light=Math.abs((-.42*nx-.65*ny+.63*nz)*n);
    const rim=1-Math.abs(nz)*n;
    const z=(a[2]+b[2]+c[2])/3;
    const l=clamp(.19+.33*light+.10*z+.09*rim**3,.11,.73);
    const spec=62*Math.abs((-.25*nx-.39*ny+.886*nz)*n)**20;
    const amp=.72*Math.min(l,1-l);
    const rgb=k=>255*(l-amp*Math.max(-1,Math.min(k-3,9-k,1)))+spec;
    const hue=face.hue/30;
    const red=rgb(hue),green=rgb((hue+8)%12),blue=rgb((hue+4)%12);
    const left=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0]))),right=Math.min(w-1,Math.floor(Math.max(a[0],b[0],c[0])));
    const top=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1]))),bottom=Math.min(h-1,Math.floor(Math.max(a[1],b[1],c[1])));
    const du=vy/nz,dv=-uy/nz,pu=-vx/nz,pv=ux/nz;
    for(let y=top;y<=bottom;y++){
      let m=(left-a[0])*du+(y-a[1])*pu,q=(left-a[0])*dv+(y-a[1])*pv;
      for(let x=left,i=y*w+x;x<=right;x++,i++,m+=du,q+=dv){
        if(m<-.000001||q<-.000001||m+q>1.000001)continue;
        const dep=a[2]+m*(b[2]-a[2])+q*(c[2]-a[2]);
        if(dep<depth[i])continue;
        depth[i]=dep;
        const k=i*4;
        d[k]=red;d[k+1]=green;d[k+2]=blue;d[k+3]=255;
      }
    }
  }
  ctx.putImageData(shellFrame,0,0);
  ctx.save();ctx.globalCompositeOperation='destination-over';backdrop();ctx.restore();
  if(!critical)return;
  const {sigma,tau,zeroRows}=viewport,cols=sigma.length;
  const exposed=(x,y,z)=>{
    const u=Math.floor(x*dpr),v=Math.floor(y*dpr);
    return u>=0&&u<w&&v>=0&&v<h&&depth[v*w+u]<=z+.019;
  };
  ctx.lineJoin=ctx.lineCap='round';ctx.strokeStyle='#ffdc87';ctx.lineWidth=1.9;ctx.beginPath();
  const dots=[];
  for(let j=0;j<tau.length;j++){
    const i=j*cols+(viewport.centerCol??Math.floor(cols/2)),a=points[i],b=points[i+cols];
    if(zeroRows.includes(j)&&exposed(...a))dots.push(a);
    if(!b)continue;
    const steps=Math.ceil(hypot(a[0]-b[0],a[1]-b[1])*dpr*1.5)+1;
    let drawing=false;
    for(let k=0;k<=steps;k++){
      const t=k/steps,x=a[0]+t*(b[0]-a[0]),y=a[1]+t*(b[1]-a[1]),z=a[2]+t*(b[2]-a[2]);
      if(!exposed(x,y,z)){drawing=false;continue}
      if(drawing)ctx.lineTo(x,y);else ctx.moveTo(x,y);
      drawing=true
    }
  }
  ctx.stroke();
  for(const [x,y] of dots){
    ctx.beginPath();ctx.arc(x,y,4.1,0,TAU);ctx.fillStyle='#ffdf86';ctx.fill();
    ctx.strokeStyle='#40210b';ctx.lineWidth=1;ctx.stroke()
  }
}

function drawShell(){
  const {sigma,tau,heights,zeroRows,localTau}=viewport, cols=sigma.length;
  const points=[],wire=$('wire').checked, critical=$('critical').checked;
  scale*=.93;
  const p={};
  if(window.ppFree)freeShell(points);
  else if(shellMode==='strip'){
    // The full-strip camera starts with the latitude axis upright.
    for(let j=0,k=0;j<tau.length;j++)for(const s of sigma){
      bendStripVertex(s,tau[j],heights[k++],phase,p);
      points.push(project(p.x,-p.z,p.y));
    }
  }else{
    for(let j=0,k=0;j<tau.length;j++)for(const s of sigma){
      bendZetaVertex(s,localTau[j],heights[k++],phase,p);
      points.push(project(p.x,p.y-(1-phase)*TAU_MIDPOINT,p.z-(1-phase)*.35));
    }
  }
  if(window.ppFree&&!wire){opaqueShell(points,critical);return}
  const queue=[];
  for(const face of mesh){
    const [a,b,c]=face.tri.map(i=>points[i]);
    const ux=(b[0]-a[0])/scale,uy=(b[1]-a[1])/scale,uz=b[2]-a[2];
    const vx=(c[0]-a[0])/scale,vy=(c[1]-a[1])/scale,vz=c[2]-a[2];
    const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
    const light=Math.abs((-.42*nx-.65*ny+.63*nz)/(hypot(nx,ny,nz)||1));
    const depth=(a[2]+b[2]+c[2])/3;
    const l=clamp(21+light*34+depth*13,10,78);
    queue.push({depth,a,b,c,style:'hsla('+face.hue+',64%,'+l+'%,'+(wire?'.095':'1')+')'});
  }
  if(critical)for(let j=0;j<tau.length;j++){
    const k=j*cols+(viewport.centerCol??Math.floor(cols/2)), a=points[k],b=points[k+cols];
    const offset=wire?5:.013;
    if(b)queue.push({depth:(a[2]+b[2])/2+offset,a,b});
    if(zeroRows.includes(j))queue.push({depth:a[2]+offset+.02,a});
  }
  queue.sort((a,b)=>a.depth-b.depth);
  ctx.lineJoin='round';
  for(const {a,b,c,style} of queue){
    if(c)path([a,b,c],style,.68,true);
    else if(b)path([a,b],'#ffd789',1.8);
    else {ctx.beginPath();ctx.arc(a[0],a[1],4,0,TAU);ctx.fillStyle='#ffda78';ctx.fill();ctx.strokeStyle='#3d2200';ctx.lineWidth=1;ctx.stroke()}
  }
}
function draw(now){
  const dt=Math.min(.09,(now-last)/1000);last=now;
  if(spinning){yaw+=dt*.32;dirty=true}
  if(playing){seek(Math.min(1,phase+dt/10));if(phase===1)pause()}
  if(dirty&&canvas.clientWidth){
    camera();
    if(page!=='shell'||!window.ppFree||$('wire').checked)backdrop();
    if(page==='cocoon')drawPoints();
    else if(page==='space')drawMetric();
    else drawShell();
    dirty=false;
  }
  requestAnimationFrame(draw);
}
function seek(t){
  phase=t;dirty=true;
  $('phase').value=Math.round(1000*t);
  $('phase').style.setProperty('--pct',(100*t)+'%');
  $('pct').textContent=Math.round(100*t)+'%';
  if(page==='space')$('counter').textContent='τ = '+num(40*t)+'  ·  3D projection';
  transform();
}
function pause(){
  playing=false;
  $('play').querySelector('path').setAttribute('d','M7 4v16l13-8Z');
  $('play').ariaLabel=$('play').title=phase===1?'Play from start':'Play';
}
function spin(b){spinning=b;$('spin').setAttribute('aria-pressed',String(b))}
function reset(){
  [yaw,tilt]=page==='shell'&&shellMode==='strip'?stripCamera:defaults[page];
  zoom=1;spin(false);dirty=true;
}
const titles={
  space:'Princ–Ulam–Sacks Space · 3D and 4D distances in PUSS',
  cocoon:document.title,
  shell:'Zeta Shell · Riemann zeta zeros and gaps'
};
const routeAliases={prostor:'space',dvojkokon:'cocoon',lastura:'shell',strip:'shell'};
function route(){
  const hash=location.hash.slice(1);
  if(hash==='research'||hash==='vyzkum'){
    location.replace('layers.html');
    return;
  }
  const key=routeAliases[hash]||hash;
  page=Object.hasOwn(titles,key)?key:'cocoon';
  const observation=hash==='spirals'||hash==='surface-density';
  if(!observation&&hash!==page)history.replaceState(null,'','#'+page);
  document.title=titles[page];
  document.querySelectorAll('[data-view]').forEach(x=>x.hidden=x.dataset.view!==page);
  const current={cocoon:'index.html#cocoon',space:'index.html#space',shell:'sculpture-gallery.html'};
  document.querySelectorAll('.lab-header a').forEach(link=>{
    if(link.getAttribute('href')?.replace('?lens=original','')===current[page])link.setAttribute('aria-current',page==='shell'?'location':'page');
    else link.removeAttribute('aria-current');
  });
  $('up').href='#'+page;
  pause();spin(false);
  if(page==='cocoon'){if(!limit)makePoints(+$('limit').value);else filterPoints()}
  if(hash==='strip'&&shellMode!=='strip')$('shell-mode').querySelector('[value="strip"]').click();
  else if(page==='shell')grid();
  if(page==='space')measure();
  $('trackTitle').textContent={space:'Curve',cocoon:'Tilt',shell:'Bend'}[page];
  reset();seek(1);pause();
  if(observation) $(hash).scrollIntoView({block:'start',behavior:'instant'});
  else scrollTo({top:0,behavior:'instant'});
}
$('play').onclick=()=>{
  if(playing){pause();return}
  if(phase===1)seek(0);
  playing=true;
  $('play').querySelector('path').setAttribute('d','M6 4h4v16H6z M14 4h4v16h-4z');
  $('play').ariaLabel=$('play').title='Pause';
};
$('spin').onclick=()=>spin(!spinning);
$('phase').oninput=e=>{seek(+e.target.value/1000);pause()};
$('focus').oninput=focusNumber;
$('limit').onchange=e=>makePoints(+e.target.value);
$('filter').onclick=e=>{
  if(!e.target.matches('button'))return;
  for(const btn of $('filter').children)btn.setAttribute('aria-pressed',String(btn===e.target));
  primeOnly=e.target.value==='primes';filterPoints();
};
$('extent').onchange=grid;
$('strip-extent').onchange=grid;
$('shell-mode').onclick=e=>{
  const button=e.target.closest('button');
  if(!button||button.value===shellMode)return;
  shellMode=button.value;
  for(const item of $('shell-mode').children)item.setAttribute('aria-pressed',String(item===button));
  $('shell-window-range').hidden=shellMode!=='window';
  $('shell-strip-range').hidden=shellMode!=='strip';
  grid();reset();
};
$('critical').onchange=$('wire').onchange=()=>dirty=true;
$('inputs').oninput=measure;
$('spaceExample').onclick=()=>{
  showingOverlap=!showingOverlap;
  const values=showingOverlap?overlappingPair:startingPair;
  inputIds.forEach((id,i)=>{$(id).value=values[i]});
  $('spaceExample').textContent=showingOverlap?'Restore original example':'Try overlapping projections';
  measure();
};
$('help').onclick=()=>$('guide').showModal();
$('close').onclick=()=>$('guide').close();
$('help').disabled=false;
$('more').onclick=()=>$('details').scrollIntoView();
$('up').onclick=e=>{e.preventDefault();scrollTo(0,0)};
function magnify(mult){zoom=clamp(zoom*mult,.3,9);dirty=true}
$('zoomIn').onclick=()=>magnify(1.25);
$('zoomOut').onclick=()=>magnify(.8);
$('reset').onclick=reset;
canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(clamp(-e.deltaY*.002,-.5,.5)))};
function rotate(dx,dy){
  spin(false);yaw-=dx*.009;tilt=clamp(tilt+dy*.009,-PI/2,PI/2);dirty=true;
}
canvas.onkeydown=e=>{
  const action={ArrowUp:()=>rotate(0,-12),ArrowDown:()=>rotate(0,12),ArrowLeft:()=>rotate(-12,0),ArrowRight:()=>rotate(12,0),'+':()=>magnify(1.25),'-':()=>magnify(.8)}[e.key];
  if(action){e.preventDefault();action()}
};
const pointers=new Map();
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,[e.clientX,e.clientY]);
};
canvas.onpointermove=e=>{
  const old=pointers.get(e.pointerId);
  if(!old)return;
  const x=e.clientX,y=e.clientY;
  if(pointers.size===1)rotate(x-old[0],y-old[1]);
  if(pointers.size===2){
    const p=[...pointers.values()].find(p=>p!==old);
    magnify(hypot(x-p[0],y-p[1])/Math.max(1,hypot(old[0]-p[0],old[1]-p[1])));
  }
  pointers.set(e.pointerId,[x,y]);
};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
const gallery=$('gallery');
function fullLabel(){
  const active=!!document.fullscreenElement||gallery.classList.contains('expand');
  $('full').ariaLabel=$('full').title=active?'Exit full screen':'Full screen';
  document.body.style.overflow=active?'hidden':'';
  dirty=true;
}
$('full').onclick=async()=>{
  if(document.fullscreenElement)await document.exitFullscreen();
  else if(gallery.classList.contains('expand'))gallery.classList.remove('expand');
  else {try{await gallery.requestFullscreen()}catch{gallery.classList.add('expand')}}
  fullLabel();
};
document.addEventListener('fullscreenchange',fullLabel);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){gallery.classList.remove('expand');fullLabel()}});
new ResizeObserver(()=>dirty=true).observe(canvas);
// Returning from a different lens can change both search and fragment.
// That trip fires popstate without a separate hashchange.
let restoredURL;
function followView(e){
  if(e.type==='hashchange'&&restoredURL===e.newURL){restoredURL=null;return}
  restoredURL=e.type==='popstate'?location.href:null;
  gallery.classList.remove('expand');fullLabel();route();
}
window.addEventListener('popstate',followView);
window.addEventListener('hashchange',followView);
function shellLens(){
  const story=$('shell-story');
  if(story)story.textContent=window.ppFree
    ?'Free twists this sheet of zeta values. Color follows phase. The gold dots stay attached to their zeros.'
    :'This shell uses its own spherical map. Color tracks phase, relief tracks magnitude, and gold dots mark zeros.';
  if(page==='shell')dirty=true;
}
window.addEventListener('pplens',shellLens);
shellLens();
route();requestAnimationFrame(draw);
