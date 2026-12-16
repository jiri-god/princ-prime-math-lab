(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const mix = (a, b, u) => a+(b-a)*u;
  const TAU = 2*Math.PI;
  const data = window.dirichletSamples;
  const bytes=Uint8Array.from(atob(data.binary),c=>c.charCodeAt(0));
  const table=new DataView(bytes.buffer);
  const rate=data.rate, lastHeight=data.stop, n=lastHeight*rate+1;
  const keys=['zeta','thirds','beta'], names=['ζ','L₋₃','β'];
  const colors=[[190,151,255],[87,246,225],[255,168,88]],gold=[255,240,184];
  const css=(c,a=1)=>'rgba('+c.join(',')+','+a+')';
  const zeros=data.zeros.map(([t,i,id])=>({t,i,id}));
  let list=zeros, chosen=-1, t=22.65625, scale=6, expanded=true, full=true;
  const curves=keys.map((key,c)=>{
    const re=new Float64Array(n),im=new Float64Array(n),xy=new Float64Array(n*3);
    for(let i=0;i<n;i++) {
      const o=(c*n+i)*16;
      re[i]=xy[3*i]=table.getFloat64(o,true);im[i]=xy[3*i+1]=table.getFloat64(o+8,true);
    }
    return {key,c,re,im,xy};
  });
  const dom={orbit:$('orbit'),space:$('space'),plane:$('plane'),input:$('height'),jump:$('jump'),play:$('split-play'),previous:$('previous'),next:$('next')};
  function value(c,time) {
    const x=time*rate;
    const i=clamp(Math.floor(x)-1,0,n-4),u=x-i;
    const get=v=>-v[i]*(u-1)*(u-2)*(u-3)/6+v[i+1]*u*(u-2)*(u-3)/2-v[i+2]*u*(u-1)*(u-3)/2+v[i+3]*u*(u-1)*(u-2)/6;
    return [get(curves[c].re),get(curves[c].im)];
  }
  function marked(time){return zeros.find(z=>Math.abs(z.t-time)<1e-10)}
  function at(c,time){return marked(time)?.i===c?[0,0]:value(c,time)}
  function angle(time) {
    const [x,y]=at(1,time),[u,v]=at(2,time);
    if(!(Math.hypot(x,y)*Math.hypot(u,v)>1e-12))return null;
    return 180/Math.PI*Math.atan2(Math.abs(x*v-y*u),Math.abs(x*u+y*v));
  }
  function ulam(k) {
    if(k===1) return [0,0];
    const m=Math.floor((Math.floor(Math.sqrt(k-1))+1)/2), s=2*m, j=(s+1)**2-k;
    if(j<s) return [m-j,-m];
    if(j<2*s) return [-m,-m+j-s];
    if(j<3*s) return [-m+j-2*s,m];
    return [m,m-j+3*s];
  }
  function puss(s,t) {
    const v=Math.max(Math.abs(t),1), k=Math.floor(v), f=v-k;
    const a=ulam(k), b=ulam(k+1), r=Math.sqrt(v);
    const x=Math.cos(TAU*r)/Math.sqrt(Math.PI)-mix(a[0],b[0],f)/r;
    const y=Math.sin(TAU*r)/Math.sqrt(Math.PI)-mix(a[1],b[1],f)/r;
    const angle=Math.atan2(y,x)-v, d=clamp(t,-1,1);
    return [d*x*Math.cos(angle),d*x*Math.sin(angle),d*y+.5*Math.tanh(s-.5),2*Math.atan(t)/Math.PI];
  }
  function simplify(raw,tolerance) {
    const anchors=[0,n-1];
    for(let i=96;i<n-1;i+=96)anchors.push(i);
    const starts=Array.from(new Set(anchors)).sort((a,b)=>a-b);
    const result=[0], err=tolerance*tolerance;
    function segment(lo,hi) {
      const a=lo*3,b=hi*3;
      const x=raw[b]-raw[a], y=raw[b+1]-raw[a+1], z=raw[b+2]-raw[a+2];
      const length=x*x+y*y+z*z;
      let worst=err, cut=lo;
      for(let j=lo+1;j<hi;j++) {
        const c=j*3;
        let dx=raw[c]-raw[a],dy=raw[c+1]-raw[a+1],dz=raw[c+2]-raw[a+2];
        const u=length>0?clamp((dx*x+dy*y+dz*z)/length,0,1):0;
        dx-=u*x;dy-=u*y;dz-=u*z;
        const d=dx*dx+dy*dy+dz*dz;
        if(d>worst){worst=d;cut=j;}
      }
      if(cut>lo){segment(lo,cut);segment(cut,hi);}
      else result.push(hi);
    }
    for(let i=1;i<starts.length;i++)segment(starts[i-1],starts[i]);
    return result;
  }
  function viewFor(x,y) {
    if(ppFree)return ppXYZ(expanded?x:x-.5,expanded?scale*y:y);
    return expanded?puss(.5+x,scale*y):puss(x,y);
  }
  const homeYaw=4.94, homeTilt=1.10, followLens=1, followU=0, followV=0;
  let yaw=homeYaw,tilt=homeTilt,zoom=1,orbit=false,autoplay=false,manual=false;
  let shapeDirty=true,stageDirty=true,planeDirty=true,last=0,frame=0,scenePaints=0;
  let center,shape,radial,spaceIndices,projector,pix;
  const spaceBase=document.createElement('canvas'),planeBase=document.createElement('canvas');
  const active=i=>chosen===-1 || (chosen===-2 && i>0) || chosen===i;
  const visible=()=>curves.filter(c=>active(c.c));
  for(const c of curves)c.planeIndices=simplify(c.xy,.002);
  function updateShape(){
    const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
    const fields=[];
    for(const c of visible()){
      c.shape=new Float64Array(3*n);
      for(let j=0;j<n;j++){
        const a=viewFor(c.re[j],c.im[j]);
        for(let l=0;l<3;l++){c.shape[j*3+l]=a[l];lo[l]=Math.min(lo[l],a[l]);hi[l]=Math.max(hi[l],a[l])}
      }
      c.indices=simplify(c.shape,.0012);
      fields.push(c);
    }
    center=lo.map((x,j)=>.5*(x+hi[j]));
    radial=0;spaceIndices=[];shape=new Float64Array(fields.length*3*n);
    fields.forEach((v,i)=>{
      shape.set(v.shape,i*n*3);
      for(const j of v.indices) {
        spaceIndices.push(i*n+j);
        radial=Math.max(radial,Math.hypot(v.shape[3*j]-center[0],v.shape[3*j+1]-center[1],v.shape[3*j+2]-center[2]));
      }
    });
    stageDirty=true;shapeDirty=false;
  }
  function screenSize(canvas, base) {
    const box=canvas.getBoundingClientRect();
    const ratio=Math.min(devicePixelRatio||1,2);
    const w=box.width, h=box.height, pixels=[Math.round(w*ratio),Math.round(h*ratio)];
    const redraw=canvas.width!==pixels[0] || canvas.height!==pixels[1];
    if(redraw) {
      [canvas.width,canvas.height]=pixels;
      [base.width,base.height]=pixels;
    }
    return {w,h,ratio,redraw};
  }
  function canvasContext(canvas,ratio,clear=true) {
    const ctx=canvas.getContext('2d');
    ctx.setTransform(ratio,0,0,ratio,0,0);
    if(clear) ctx.clearRect(0,0,canvas.width/ratio,canvas.height/ratio);
    return ctx;
  }
  function projection(w,h) {
    const sy=Math.sin(yaw), cy=Math.cos(yaw), s=Math.sin(tilt), c=Math.cos(tilt);
    // The azimuth-independent envelope sets the opening lens. A tight bound
    // on the projected samples then keeps both views clear of the edges.
    let maxX=0,maxY=0,pixelX=0,pixelY=0;
    for(const i of spaceIndices) {
      const px=(shape[3*i]-center[0])/radial, py=(shape[3*i+1]-center[1])/radial;
      const pz=(shape[3*i+2]-center[2])/radial;
      const xy=Math.hypot(px,py), az=Math.abs(pz);
      const u=px*cy-py*sy, y1=px*sy+py*cy;
      const v=pz*c-y1*s, depth=y1*c+pz*s;
      const k=1/(1+.17*depth);
      pixelX=Math.max(pixelX,Math.abs(u*k));
      pixelY=Math.max(pixelY,Math.abs(v*k));
      const bound=1-.17*(xy*Math.abs(c)+az*Math.abs(s));
      maxX=Math.max(maxX,xy/bound);
      maxY=Math.max(maxY,(xy*Math.abs(s)+az*Math.abs(c))/bound);
    }
    const dim=Math.min(1.62*Math.min(w*.435/maxX,h*.415/maxY),w*.434/pixelX,h*.418/pixelY);
    const factor=dim*zoom*followLens/radial;
    const cx=w*(.5+followU), y0=h*(.49+followV);
    return (x,y,z) => {
      x-=center[0]; y-=center[1]; z-=center[2];
      const u=x*cy-y*sy, y1=x*sy+y*cy;
      const v=z*c-y1*s, depth=y1*c+z*s;
      const distortion=1/(1+.17*depth/radial);
      return [cx+u*factor*distortion,y0-v*factor*distortion,depth/radial];
    };
  }
  function line(ctx,a,b) {
    ctx.beginPath();
    ctx.moveTo(a[0],a[1]);
    ctx.lineTo(b[0],b[1]);
    ctx.stroke();
  }
  function shine(ctx,at,c,r,opacity) {
    const [x,y]=at;
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,css(c,opacity));
    g.addColorStop(.28,css(c,opacity*.62));
    g.addColorStop(1,css(c,0));
    ctx.beginPath();ctx.fillStyle=g;ctx.arc(x,y,r,0,TAU);ctx.fill();
  }
  function ring(ctx,p,r,color) {
    ctx.beginPath();
    ctx.arc(p[0],p[1],r,0,TAU);
    ctx.strokeStyle=color;
    ctx.lineWidth=1;
    ctx.stroke();
  }
  function glow(ctx,p,col,r){
    ctx.beginPath();ctx.arc(p[0],p[1],r+4,0,TAU);ctx.fillStyle="#101329e8";ctx.fill();shine(ctx,p,col,17,.46);
    ctx.beginPath();ctx.arc(p[0],p[1],r,0,TAU);ctx.fillStyle=css(col);ctx.fill();
    ring(ctx,p,r,'white');
    ring(ctx,p,r+3.1,css(col,.75));
  }
  function trails(ctx,c,space){
    const indexes=space?c.indices:c.planeIndices, positions=space?c.shape:c.xy;
    const proj=space?projector:pix;
    const sections=Array.from({length:6},()=>new Path2D());
    let last=null;
    for(const i of indexes){
      const o=i*3;
      const p=proj(positions[o],positions[o+1],positions[o+2]);
      if(last){
        const z=space?clamp(Math.floor((1-p[2])*3),0,5):2;
        sections[z].moveTo(last[0],last[1]);
        sections[z].lineTo(p[0],p[1]);
      }
      last=p;
    }
    ctx.lineJoin='round';ctx.lineCap='round';
    const opacity=(chosen===-1?.34:chosen===-2?.46:.66)*(space?1:.64);
    for(let j=0;j<6;j++){
      const d=(j+2)/7;
      ctx.strokeStyle=css(colors[c.c],opacity*d*.12);ctx.lineWidth=4.2*d;ctx.stroke(sections[j]);
      ctx.strokeStyle=css(colors[c.c],opacity*d);ctx.lineWidth=.72+.72*d;ctx.stroke(sections[j]);
    }
  }
  function stage(rect){
    const {w,h,ratio}=rect;
    const ctx=canvasContext(spaceBase,ratio);
    projector=projection(w,h);
    const floor=center[2]-.76*radial;
    const p=(x,y)=>projector(x*radial+center[0],y*radial+center[1],floor);
    ctx.strokeStyle='#7682b825';ctx.lineWidth=.7;
    for(const r of [.22,.42,.64,.86,1.08]){
      ctx.beginPath();
      for(let j=0;j<=96;j++){
        const a=TAU*j/96,v=p(r*Math.cos(a),r*Math.sin(a));
        if(!j)ctx.moveTo(v[0],v[1]);else ctx.lineTo(v[0],v[1]);
      }
      ctx.stroke();
    }
    const zero=viewFor(0,0);
    ctx.setLineDash([3,5]);ctx.strokeStyle='#ddc49978';
    line(ctx,projector(...zero),projector(zero[0],zero[1],floor));ctx.setLineDash([]);
    ctx.globalCompositeOperation='lighter';
    if(full) for(const c of visible())trails(ctx,c,true);
    ctx.globalCompositeOperation='source-over';
    stageDirty=false; scenePaints++;
  }
  function plane(rect) {
    const {w,h,ratio}=rect;
    const ctx=canvasContext(planeBase,ratio);
    const unit=Math.min((w-26)/6.7,(h-18)/6.2),x0=w/2-1.42*unit,y0=h/2;
    pix=(x,y)=>[x0+unit*x,y0-unit*y,0];
    ctx.lineWidth=.75;
    for(let i=-2;i<=5;i++) {
      ctx.strokeStyle=i===0?'#889bc788':'#61729b2b';line(ctx,pix(i,-3.04),pix(i,3.04));
    }
    for(let j=-3;j<=3;j++) {
      ctx.strokeStyle=j===0?'#889bc788':'#61729b2b';line(ctx,pix(-2,j),pix(4.84,j));
    }
    ctx.font='11px system-ui';ctx.fillStyle='#a1adc8';
    ctx.fillText('Im',x0-20,14);ctx.fillText('Re',Math.min(w-18,x0+4.6*unit),y0+15);
    ctx.fillText('1',x0+unit-4,y0+15);ctx.fillText('i',x0-10,y0-unit+4);
    ctx.setLineDash([2,4]);ring(ctx,[x0,y0],unit,'#a5e8ff77');ctx.setLineDash([]);
    if(full)for(const c of visible())trails(ctx,c,false);
    planeDirty=false;
  }
  function tail(ctx,c,space,w){
    const col=colors[c.c],a=Math.max(0,t-3);
    const project=(x,y)=>space?projector(...viewFor(x,y)):pix(x,y);
    let point=project(...value(c.c,a));
    ctx.lineJoin='round';ctx.lineCap='round';
    for(let j=1;j<=16;j++){
      const end=a+(t-a)*j/16;
      const start=a+(t-a)*(j-1)/16;
      const p=new Path2D();p.moveTo(point[0],point[1]);
      for(let i=Math.floor(start*rate)+1;i<end*rate;i++){
        const v=project(c.re[i],c.im[i]);p.lineTo(v[0],v[1]);
      }
      point=project(...(j===16?w:value(c.c,end)));p.lineTo(point[0],point[1]);
      const bright=.21+.78*j/16;
      ctx.lineWidth=6*bright;ctx.strokeStyle=css(col,.13*bright);ctx.stroke(p);
      ctx.lineWidth=(space?2.45:1.75)*bright;ctx.strokeStyle=css(col,bright);ctx.stroke(p);
    }
    if(!space){
      const [x,y]=point,L=Math.hypot(...w);
      if(L>1e-7){
        const a=w[0]/L,b=-w[1]/L;
        ctx.strokeStyle=css(col,.95);ctx.lineWidth=1.5;
        if(c.c===2)ctx.setLineDash([4,3]);
        line(ctx,pix(0,0),point);ctx.setLineDash([]);
        if(L>.4)for(const sign of [-1,1])line(ctx,[x-a*8+sign*b*3.5,y-b*8-sign*a*3.5],point);
      }
    }
    return point;
  }
  function draw(){
    const scene=screenSize(dom.space,spaceBase), map=screenSize(dom.plane,planeBase);
    if(shapeDirty)updateShape();
    if(scene.redraw||stageDirty)stage(scene);
    if(map.redraw||planeDirty)plane(map);
    const ctx=canvasContext(dom.space,scene.ratio);
    ctx.drawImage(spaceBase,0,0,scene.w,scene.h);
    const cp=canvasContext(dom.plane,map.ratio);cp.drawImage(planeBase,0,0,map.w,map.h);
    const o=projector(...viewFor(0,0));
    shine(ctx,o,gold,15,.31);ring(ctx,o,5,css(gold));ring(cp,pix(0,0),3,css(gold));
    const fmt=v=>Math.abs(v)<.000005?'0.00000':Math.abs(v).toFixed(5);
    const markers=[];
    for(const c of curves){
      const [x,y]=at(c.c,t);
      $('out'+c.c).textContent=(x<-.000005?'−':'')+fmt(x)+(y<-.000005?' − ':' + ')+fmt(y)+'i';
      if(active(c.c))markers.push([c.c,tail(ctx,c,true,[x,y]),tail(cp,c,false,[x,y])]);
    }
    for(const [i,p,q] of markers){
      glow(ctx,p,colors[i],5);
      glow(cp,q,colors[i],3.4);
    }
    const a=angle(t);
    $('angle').textContent=chosen>=0||a===null?'—':a.toFixed(2)+'°';
    $('time').textContent=t.toFixed(5);
    dom.input.value=t;
    const z=marked(t);
    dom.jump.value=z&&active(z.i)?String(z.t):'';
    $('anchor').textContent=z&&active(z.i)?names[z.i]+' at zero':'Image of zero';
    dom.previous.disabled=!list.some(z=>z.t<t-1e-8);
    dom.next.disabled=!list.some(z=>z.t>t+1e-8);
  }
  function request(){if(!frame)frame=requestAnimationFrame(animate)}
  function cameraDirty(){stageDirty=true;request()}
  function setPlayback(v){
    autoplay=v;last=0;
    $('play-label').textContent=v?'Pause':'Play';
    $('play-icon').textContent=v?'Ⅱ':'▶';
    request();
  }
  function seek(target){t=clamp(target,0,lastHeight);setPlayback(false)}
  function animate(now){
    frame=0;
    const dt=last?Math.min(.11,(now-last)/1000):0;
    last=now;
    if(autoplay){t=Math.min(lastHeight,t+dt*1.35);if(t===lastHeight)setPlayback(false)}
    if(orbit){yaw+=.26*dt;stageDirty=true}
    draw();
    if(autoplay||orbit)request();
  }
  function choose(mode){
    chosen=mode;
    $('two').setAttribute('aria-pressed',mode===-2);
    for(const [j,key] of ['all',...keys].entries())$(key).setAttribute('aria-pressed',j-1===mode);
    curves.forEach((v,i)=>{
      $('legend').children[i].style.opacity=active(i)?1:.42;
      $('values').children[i].style.opacity=active(i)?1:.52;
    });
    list=zeros.filter(z=>active(z.i));
    dom.jump.replaceChildren(new Option('Jump to a zero',''));
    const marks=$('zero-ticks');marks.replaceChildren();
    for(const z of list){
      dom.jump.add(new Option(names[z.i]+' · '+z.t.toFixed(5),String(z.t)));
      const m=document.createElement('i');
      m.style.left=(100*z.t/lastHeight)+'%';m.style.backgroundColor=css(colors[z.i]);
      marks.append(m);
    }
    shapeDirty=planeDirty=true;request();
  }
  function mappingLabels(){
    $('space-heading').textContent=ppFree?'Free sculpture':'PUSS sculpture';

    $('expanded').setAttribute('aria-pressed',expanded);$('exact').setAttribute('aria-pressed',!expanded);
    $('expansion').hidden=!expanded;
    $('scale-value').textContent='×'+scale;
    $('mapping').textContent=(expanded?'F(½ + x, '+scale+'y)':'F(x, y)')+' for each value x + iy. The complex plane stays unchanged.';
    if(ppFree)$('mapping').textContent=$('mapping').textContent.replace('F(','Free(');
    shapeDirty=true;request();
  }
  function jump(right){
    const v=Math.PI/Math.log(4/3), choices=(right?[1,3,5]:[2,4]).map(m=>m*v);
    const index=choices.findIndex(x=>Math.abs(x-t)<1e-7);
    if(chosen>=0)choose(-2);
    seek(choices[(index+1)%choices.length]);
  }
  $('two').onclick=()=>choose(-2);
  $('align').onclick=()=>jump(false);
  $('right').onclick=()=>jump(true);
  for(const [j,key] of ['all',...keys].entries()) $(key).onclick=()=>choose(j-1);
  $('history').onchange=e=>{full=e.target.checked;planeDirty=stageDirty=true;request()};
  dom.play.onclick=()=>{if(!autoplay&&t===lastHeight)t=0;setPlayback(!autoplay)};
  $('restart').onclick=()=>{t=0;setPlayback(true)};
  dom.input.oninput=()=>seek(+dom.input.value);
  dom.jump.onchange=()=>{if(dom.jump.value)seek(+dom.jump.value)};
  dom.previous.onclick=()=>{const z=list.findLast(z=>z.t<t-1e-8);if(z)seek(z.t)};
  dom.next.onclick=()=>{const z=list.find(z=>z.t>t+1e-8);if(z)seek(z.t)};
  $('exact').onclick=()=>{expanded=false;mappingLabels()};
  $('expanded').onclick=()=>{expanded=true;mappingLabels()};
  $('scale').oninput=e=>{scale=+e.target.value;mappingLabels()};
  function toggleOrbit(v){orbit=v;last=0;dom.orbit.setAttribute('aria-pressed',v);request()}
  dom.orbit.addEventListener('click',()=>toggleOrbit(!orbit));
  const magnify=multiplier=>{zoom=clamp(zoom*multiplier,.60,3.8);cameraDirty();};
  $('minus').addEventListener('click',()=>magnify(1/1.18));
  $('plus').addEventListener('click',()=>magnify(1.18));
  $('reset').addEventListener('click',()=>{
    zoom=1; yaw=homeYaw; tilt=homeTilt; manual=false; toggleOrbit(false); cameraDirty();
  });
  const fingers=new Map();
  dom.space.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse' && e.button!==0)return;
    dom.space.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,[e.clientX,e.clientY]);
    manual=true;
    toggleOrbit(false);
  });
  dom.space.addEventListener('pointermove',e=>{
    if(!fingers.has(e.pointerId))return;
    const previous=fingers.get(e.pointerId);
    if(fingers.size>1) {
      const other=Array.from(fingers).find(([id])=>id!==e.pointerId)[1];
      const a=Math.hypot(previous[0]-other[0],previous[1]-other[1]);
      const b=Math.hypot(e.clientX-other[0],e.clientY-other[1]);
      if(a>3)magnify(b/a);
    } else {
      yaw-=(e.clientX-previous[0])*.009;
      tilt=clamp(tilt+(e.clientY-previous[1])*.009,-1.40,1.40);
      cameraDirty();
    }
    fingers.set(e.pointerId,[e.clientX,e.clientY]);
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture']) {
    dom.space.addEventListener(name,e=>fingers.delete(e.pointerId));
  }
  dom.space.addEventListener('wheel',e=>{
    if(e.ctrlKey||document.activeElement===dom.space) {
      e.preventDefault();magnify(Math.exp(-clamp(e.deltaY,-80,80)*.007));
    }
  },{passive:false});
  dom.space.addEventListener('keydown',e=>{
    switch(e.key){
      case 'ArrowLeft': yaw+=.10; break;
      case 'ArrowRight': yaw-=.10; break;
      case 'ArrowUp': tilt=clamp(tilt+.09,-1.40,1.40);break;
      case 'ArrowDown': tilt=clamp(tilt-.09,-1.40,1.40);break;
      case '+': case '=': magnify(1.13);break;
      case '-': magnify(1/1.13);break;
      default:return;
    }
    e.preventDefault();manual=true;toggleOrbit(false);cameraDirty();
  });
  new ResizeObserver(()=>{stageDirty=true;planeDirty=true;request();}).observe(dom.space);
  new ResizeObserver(()=>{planeDirty=true;request();}).observe(dom.plane);
  choose(-1);mappingLabels();
  window.dirichlet={value,angle,snapshot:()=>({t,shapeDirty,chosen,full,expanded,scale,autoplay,orbit,zoom,yaw,tilt,scenePaints,angle:angle(t),traces:curves.map(c=>({z:at(c.c,t),puss:viewFor(...at(c.c,t))}))})};
  window.addEventListener('pplens', ()=>{mappingLabels();});
})();
