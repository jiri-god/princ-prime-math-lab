(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const mix = (a, b, u) => a+(b-a)*u;
  const TAU = 2*Math.PI;
  const data = window.zetaSplitTable;
  delete window.zetaSplitTable;
  const binary = atob(data.binary);
  const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
  const view = new DataView(bytes.buffer);
  const n = data.count;
  const heights = new Float64Array(n), re = new Float64Array(n), im = new Float64Array(n);
  const theta=new Float64Array(n), signed=new Float64Array(n);
  for (let i=0; i<n; i++) {
    heights[i]=view.getFloat64(24*i,true);
    theta[i]=view.getFloat64(24*i+8,true);
    signed[i]=view.getFloat64(24*i+16,true);
    re[i]=Math.cos(theta[i])*signed[i];
    im[i]=-Math.sin(theta[i])*signed[i];
  }
  const zeros=data.zeros.map(([order,t])=>({order,t}));
  const lastHeight=data.height, initialHeight=45;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gold=[255,207,137];
  const palette=[[178,147,255],[94,182,255],[108,242,235],[184,247,166],[255,197,122],[255,142,190]];
  const css = (c, a=1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  function hue(t) {
    const k=clamp(t/lastHeight,0,1)*(palette.length-1);
    const i=Math.min(Math.floor(k),palette.length-2);
    return palette[i].map((v,j)=>Math.round(mix(v,palette[i+1][j],k-i)));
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
  function index(t) {
    let a=0,b=n-1;
    while(b-a>1) {
      const m=(a+b)>>1;
      if(heights[m]<=t) a=m;
      else b=m;
    }
    return a;
  }
  function slope(values,i) {
    if(i===0)return (-11*values[0]+18*values[1]-9*values[2]+2*values[3])*data.rate/6;
    if(i===n-1)return (11*values[i]-18*values[i-1]+9*values[i-2]-2*values[i-3])*data.rate/6;
    const a=heights[i]-heights[i-1], b=heights[i+1]-heights[i];
    return (b*(values[i]-values[i-1])/a+a*(values[i+1]-values[i])/b)/(a+b);
  }
  function split(t) {
    const i=index(t), step=heights[i+1]-heights[i], u=(t-heights[i])/step;
    const u2=u*u, u3=u2*u;
    const at=v=>(2*u3-3*u2+1)*v[i]+(u3-2*u2+u)*step*slope(v,i)
      +(-2*u3+3*u2)*v[i+1]+(u3-u2)*step*slope(v,i+1);
    const phase=at(theta), z=at(signed), rotation=[Math.cos(phase),-Math.sin(phase)];
    return {phase,z,rotation,pulse:[z,0],product:[rotation[0]*z,rotation[1]*z]};
  }
  function output(time) {return split(time).product;}
  let mode='product';
  function input(time) {return split(time)[mode];

  }
  const knotIndices=zeros.map(z=>index(z.t));
  // Keep the true returns and the vertices needed to approximate the sampled
  // curve, leaving long, straight pieces cheap to draw during rotation.
  function simplify(raw,tolerance) {
    const anchors=[0,...knotIndices,n-1];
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
  function zeroAt(t) {
    return zeros.find(z=>Math.abs(t-z.t)<1e-10) || null;
  }

  const dom={
    play:$('split-play'), time:$('time'), input:$('height'), value:$('value'),
    jump:$('jump'), previous:$('previous'), next:$('next'),
    space:$('space'), plane:$('plane'), orbit:$('orbit')
  };
  let t=initialHeight, expanded=true, scale=Number($('scale').value);
  const homeYaw=2.40, homeTilt=1.18;
  let yaw=homeYaw, tilt=homeTilt, zoom=1, orbit=false, autoplay=false;
  let followU=0, followV=0, followLens=1;
  let holdUntil=0, pulseAt=-Infinity, last=0, frame=0, stepCount=0, scenePaints=0;
  let shapeDirty=true, stageDirty=true, planeDirty=true;
  let shape, center, radial, baseHeight, projected, planePos, fitBounds, spaceIndices;
  const planeValues=new Float64Array(3*n);
  for(let i=0;i<n;i++){planeValues[3*i]=re[i];planeValues[3*i+1]=im[i];}
  const planeIndices=simplify(planeValues,.0018);
  const spaceBase=document.createElement('canvas'), planeBase=document.createElement('canvas');

  const ticks=[];
  for(const z of zeros) {
    const option=document.createElement('option');
    option.value=z.order;
    option.textContent=`#${z.order} · t = ${z.t.toFixed(5)}`;
    dom.jump.append(option);
    const mark=document.createElement('i');
    mark.style.left=`${100*z.t/lastHeight}%`;
    $('zero-ticks').append(mark);
    ticks.push(mark);
  }
  $('jump').options[0].textContent='Jump to a zero';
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
  function updateShape() {
    shape=new Float64Array(n*3);
    const lo=[Infinity,Infinity,Infinity], hi=[-Infinity,-Infinity,-Infinity];
    for(let i=0;i<n;i++) {
      const v=mode==='product'?viewFor(re[i],im[i]):mode==='rotation'?
        viewFor(Math.cos(theta[i]),-Math.sin(theta[i])):viewFor(signed[i],0);
      for(let d=0;d<3;d++) {
        shape[3*i+d]=v[d];
        lo[d]=Math.min(lo[d],v[d]); hi[d]=Math.max(hi[d],v[d]);
      }
    }
    center=lo.map((x,j)=>.5*(x+hi[j]));
    radial=0;
    for(let i=0;i<n;i++) {
      radial=Math.max(radial,Math.hypot(shape[3*i]-center[0],shape[3*i+1]-center[1],shape[3*i+2]-center[2]));
    }
    baseHeight=lo[2]-.10*radial;
    spaceIndices=simplify(shape,.00075);
    shapeDirty=false;
    stageDirty=true;
  }
  let projector;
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
  function trailGroups(ctx, positions, indices, colorCount, thickness, alpha, depthLimit=1) {
    const paths=new Map();
    for(let a=1;a<indices.length;a++) {
      const i=indices[a], former=indices[a-1];
      const d=depthLimit===1 ? 0 : clamp(Math.floor((positions[3*i+2]+1)*.5*depthLimit),0,depthLimit-1);
      const h=Math.min(colorCount-1,Math.floor(colorCount*heights[i]/lastHeight));
      const key=(depthLimit-1-d)*colorCount+h;
      let p=paths.get(key);
      if(!p) {p=new Path2D(); paths.set(key,p);}
      p.moveTo(positions[3*former],positions[3*former+1]);
      p.lineTo(positions[3*i],positions[3*i+1]);
    }
    const sorted=Array.from(paths.keys()).sort((a,b)=>a-b);
    ctx.lineJoin='round';
    ctx.lineCap='round';
    for(const key of sorted) {
      const c=hue(lastHeight*(key%colorCount+.5)/colorCount);
      const light=depthLimit===1?1:.60+.40*Math.floor(key/colorCount)/(depthLimit-1);
      ctx.strokeStyle=css(c,alpha*light*.09);
      ctx.lineWidth=thickness*4.3;
      ctx.stroke(paths.get(key));
      ctx.strokeStyle=css(c,alpha*light);
      ctx.lineWidth=thickness*light;
      ctx.stroke(paths.get(key));
    }
  }
  function stageBackground(rect) {
    const {w,h,ratio}=rect;
    const ctx=canvasContext(spaceBase,ratio);
    projector=projection(w,h);
    projected=new Float32Array(3*n);
    const floor=baseHeight;
    const p=(x,y)=>projector(x*radial+center[0],y*radial+center[1],floor);
    ctx.strokeStyle='#6b83b52d';
    ctx.lineWidth=.72;
    for(const r of [.22,.42,.64,.86,1.08]) {
      ctx.beginPath();
      for(let j=0;j<=96;j++) {
        const a=TAU*j/96, v=p(r*Math.cos(a),r*Math.sin(a));
        if(!j) ctx.moveTo(v[0],v[1]); else ctx.lineTo(v[0],v[1]);
      }
      ctx.stroke();
    }
    ctx.strokeStyle='#6b83b53a';
    line(ctx,p(-1.09,0),p(1.09,0));
    line(ctx,p(0,-1.09),p(0,1.09));
    const top=projector(...viewFor(0,0).slice(0,3));
    const zero=viewFor(0,0);
    const base=projector(zero[0],zero[1],floor);
    ctx.setLineDash([3,5]);
    ctx.strokeStyle='#e2b27a57';
    line(ctx,top,base);
    ctx.setLineDash([]);
    fitBounds={left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity,w,h,zoom,expanded};
    for(const i of spaceIndices){
      const v=projector(shape[3*i],shape[3*i+1],shape[3*i+2]);
      projected.set(v,3*i);
      fitBounds.left=Math.min(fitBounds.left,v[0]);
      fitBounds.right=Math.max(fitBounds.right,v[0]);
      fitBounds.top=Math.min(fitBounds.top,v[1]);
      fitBounds.bottom=Math.max(fitBounds.bottom,v[1]);
    }
    if(mode==='pulse'){
      let low=-5,high=5;
      if(ppFree){
        low=high=0;
        for(const v of signed){low=Math.min(low,v);high=Math.max(high,v)}
      }
      const a=projector(...viewFor(low,0)),b=projector(...viewFor(high,0));
      const gradient=ctx.createLinearGradient(a[0],a[1],b[0],b[1]);
      gradient.addColorStop(0,'#ff86b9');gradient.addColorStop(.5,'#ffdab7');gradient.addColorStop(1,'#ffbd78');
      ctx.strokeStyle=gradient;ctx.lineWidth=2;ctx.shadowColor='#ff9475';ctx.shadowBlur=15;
      if(ppFree){
        ctx.beginPath();ctx.moveTo(a[0],a[1]);
        for(let i=1;i<=640;i++){
          const [x,y]=projector(...viewFor(mix(low,high,i/640),0));
          ctx.lineTo(x,y)
        }
        ctx.stroke()
      }else line(ctx,a,b);
      ctx.shadowBlur=0;
      ctx.fillStyle='#ffceaf';ctx.font='12px system-ui';
      ctx.fillText('−',a[0]+10,a[1]);ctx.fillText('+',b[0]+10,b[1]);
    } else trailGroups(ctx,projected,spaceIndices,48,mode==='rotation'?1.65:1.28,mode==='rotation'?.24:.58,4);
    stageDirty=false;
    scenePaints++;
  }
  let maxExtent=1;
  for(let i=0;i<n;i++)maxExtent=Math.max(maxExtent,Math.abs(re[i]),Math.abs(im[i]));
  const extent=Math.ceil(maxExtent);
  function planeBackground(rect) {
    const {w,h,ratio}=rect;
    const ctx=canvasContext(planeBase,ratio);
    const unit=Math.min((w-28)/(2*4.9),(h-27)/(2*3.35));
    const x0=w/2-unit*.87,y0=h/2+1;
    const pix=(x,y)=>[x0+unit*x,y0-unit*y,0];
    planePos=pix;
    ctx.font='10px "Segoe UI", sans-serif';
    ctx.fillStyle='#849ab6';
    ctx.lineWidth=.75;
    for(let i=-extent-1;i<=extent+1;i++) {
      ctx.strokeStyle=i===0?'#98adcf62':'#6d83a62a';
      line(ctx,pix(i,-extent),pix(i,extent));
      line(ctx,pix(-extent,i),pix(extent,i));
      if(i && i%2===0 && Math.abs(i)<4) {
        const [x,y]=pix(i,0);ctx.fillText(String(i),x-3,y+12);
        const [a,b]=pix(0,i);ctx.fillText(String(i),a+5,b+3);
      }
    }
    ctx.fillStyle='#afc0d8';
    const xr=pix(5,0), yi=pix(0,3);
    ctx.fillText('Re w',Math.min(w-31,xr[0]+3),xr[1]-7);
    ctx.fillText('Im w',yi[0]+6,Math.max(13,yi[1]+1));
    const coords=new Float32Array(3*n);
    for(const i of planeIndices)coords.set(pix(re[i],im[i]),3*i);
    trailGroups(ctx,coords,planeIndices,48,1.11,.40);
    ctx.setLineDash([2,3]);ring(ctx,[x0,y0],unit,'#8deff3ec');ctx.setLineDash([]);
    planeDirty=false;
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
  function traceTail(ctx,at,indices,current,first) {
    const start=Math.max(0,t-3.0);
    let lo=0, hi=indices.length;
    while(lo<hi){
      const m=(lo+hi)>>1;
      if(heights[indices[m]]>start)hi=m; else lo=m+1;
    }
    let i=lo;
    if(i>=indices.length)return;
    const paths=new Map();
    let previous=first;
    while(true) {
      const end=i===indices.length||heights[indices[i]]>=t;
      const moment=end?t:heights[indices[i]];
      const here=end?current:at(indices[i]);
      const bucket=Math.min(17,Math.floor(18*(moment-start)/(t-start||1)));
      if(!paths.has(bucket))paths.set(bucket,new Path2D());
      const p=paths.get(bucket);
      p.moveTo(previous[0],previous[1]);p.lineTo(here[0],here[1]);
      if(end)break;
      previous=here;
      i++;
    }
    for(const [bin,p] of paths){
      const f=(bin+.5)/18,c=hue(mix(start,t,f));
      ctx.strokeStyle=css(c,.44*f);ctx.lineWidth=5+3*f;ctx.stroke(p);
      ctx.strokeStyle=css(c,.87*f);ctx.lineWidth=1.5+1.23*f;ctx.stroke(p);
    }
  }
  function mark(ctx,p,c,zero,progress,atZero) {
    shine(ctx,zero,gold,16,.47);
    ring(ctx,zero,5.4,css(gold,.75));
    if(progress>=0 && progress<1) {
      shine(ctx,zero,gold,25+progress*33,.46*(1-progress));
      ring(ctx,zero,6+24*progress,css(gold,.95*(1-progress)));
      ring(ctx,zero,10+36*progress,css(gold,.54*(1-progress)));
    }
    shine(ctx,p,c,18,atZero?.75:.62);
    ring(ctx,p,6.1,css(c,.90));
    ctx.beginPath();
    ctx.arc(p[0],p[1],2.7,0,TAU);
    ctx.fillStyle=atZero?'#fff5d9':'#f1ffff';
    ctx.fill();
  }
  function draw(now) {
    if(shapeDirty)updateShape();
    const scene=screenSize(dom.space,spaceBase), map=screenSize(dom.plane,planeBase);
    if(!scene.w||!map.w)return;
    if(stageDirty||scene.redraw)stageBackground(scene);
    if(planeDirty||map.redraw)planeBackground(map);
    const record=split(t);
    const xyz=viewFor(...record[mode]);
    const nearTime=Math.max(0,t-3), near=input(nearTime);
    const zero=zeroAt(t), color=mode==='rotation'?teal:zero?gold:mode==='pulse'?peach:hue(t), fade=reduce?2:(now-pulseAt)/900;
    const ctx=canvasContext(dom.space,scene.ratio);
    ctx.drawImage(spaceBase,0,0,scene.w,scene.h);
    traceTail(ctx,k=>[projected[3*k],projected[3*k+1]],spaceIndices,projector(...xyz),projector(...viewFor(...near)));
    mark(ctx,projector(...xyz),color,projector(...viewFor(0,0)),mode==='rotation'?2:fade,!!zero && mode!=='rotation');
    const cp=canvasContext(dom.plane,map.ratio);
    cp.drawImage(planeBase,0,0,map.w,map.h);
    const origin=planePos(0,0), target=planePos(...record.product);
    traceTail(cp,k=>planePos(re[k],im[k]),planeIndices,target,planePos(...output(nearTime)));
    arrow(cp,origin,target,lilac,4.4);
    arrow(cp,origin,planePos(...record.rotation),teal,2.4);
    mark(cp,target,zero?gold:lilac,origin,fade,!!zero);
    drawWave(record,fade);
  }
  const teal=[102,245,230],peach=[255,176,132],lilac=[215,177,255];
  function arrow(ctx,o,p,c,width){
    const d=Math.hypot(p[0]-o[0],p[1]-o[1]);if(d<1)return;
    const a=Math.atan2(p[1]-o[1],p[0]-o[0]), l=Math.min(9,d*.44);
    ctx.save();ctx.translate(...o.slice(0,2));ctx.rotate(a);
    ctx.strokeStyle=ctx.fillStyle=css(c);ctx.lineWidth=width;ctx.lineCap='round';
    ctx.shadowColor=css(c,.62);ctx.shadowBlur=9;
    line(ctx,[0,0],[d-l*.65,0]);
    ctx.beginPath();ctx.moveTo(d,0);ctx.lineTo(d-l,l*.54);ctx.lineTo(d-l,-l*.54);ctx.closePath();ctx.fill();
    ctx.restore();
  }
  let waveAt=null;
  function drawWave(record,fade) {
    const canvas=$('wave'),box=canvas.getBoundingClientRect(),w=box.width,h=box.height;
    const ratio=Math.min(2,devicePixelRatio||1);
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    }
    const ctx=canvasContext(canvas,ratio),lo=clamp(t-10,0,80),hi=lo+20;
    const xx=u=>16+(u-lo)/20*(w-32), yy=z=>(h-24)*.5-z*(h-30)/9.6;
    waveAt=x=>clamp(lo+(x-16)/(w-32)*20,lo,hi);
    ctx.lineWidth=1;ctx.font='11px system-ui';ctx.textAlign='center';
    for(let i=Math.ceil(lo/5);i<=hi/5;i++){
      const x=xx(i*5);ctx.strokeStyle='#7fa6ce29';line(ctx,[x,6],[x,h-21]);
      ctx.fillStyle='#a5afc3';ctx.fillText(i*5,x,h-5);
    }
    const cy=yy(0);
    ctx.strokeStyle='#92a9c969';line(ctx,[16,cy],[w-16,cy]);
    ctx.fillStyle='#f8caaa';ctx.fillText('+',7,cy-15);ctx.fillText('−',7,cy+18);
    const trace=new Path2D();trace.moveTo(xx(lo),yy(split(lo).z));
    const from=index(lo)+1,to=index(hi);
    for(let i=from;i<=to;i+=10)trace.lineTo(xx(heights[i]),yy(signed[i]));
    trace.lineTo(xx(hi),yy(split(hi).z));
    const gradient=ctx.createLinearGradient(0,0,0,h-24);
    gradient.addColorStop(0,'#ffbb6d');gradient.addColorStop(.48,'#ffd7af');
    gradient.addColorStop(.52,'#ffb8bf');gradient.addColorStop(1,'#ff7baf');
    ctx.strokeStyle=gradient;ctx.lineWidth=2;ctx.shadowColor='#ff945962';ctx.shadowBlur=6;ctx.stroke(trace);
    ctx.shadowBlur=0;
    trace.lineTo(xx(hi),cy);trace.lineTo(xx(lo),cy);trace.closePath();ctx.fillStyle=gradient;
    ctx.globalAlpha=.13;ctx.fill(trace);ctx.globalAlpha=1;
    for(const z of zeros)if(z.t>=lo&&z.t<=hi) {
      ctx.fillStyle='#ffd28c';ctx.beginPath();ctx.arc(xx(z.t),cy,2.6,0,TAU);ctx.fill();
    }
    const p=[xx(t),yy(record.z)];
    ctx.strokeStyle='#fff9ed9c';ctx.lineWidth=1;line(ctx,[p[0],3],[p[0],h-20]);
    shine(ctx,p,peach,17,.71);ring(ctx,p,6,'#ffe2d5');ctx.fillStyle='white';ctx.beginPath();ctx.arc(...p,3,0,TAU);ctx.fill();
    if(fade>=0&&fade<1)ring(ctx,p,8+fade*16,css(gold,1-fade));
  }
  $('wave').onclick=e=>{if(waveAt)seek(waveAt(e.clientX-$('wave').getBoundingClientRect().left));};
  function updateLabels() {
    const {phase,z,product:[x,y]}=split(t),zero=zeroAt(t);
    const number=v=>Math.abs(v)<.000005?'0.00000':Math.abs(v).toFixed(5);
    $('angle').value=(((-phase/TAU%1+1)%1*360).toFixed(2)%360).toFixed(2)+'°';
    $('signed').value=(z<-.000005?'−':z>.000005?'+':'')+number(z);
    $('rule').textContent=zero?'Zero #'+zero.order+' · The pulse vanishes. The unit arrow stays.':z<0?
      'Negative pulse · The product points the other way.':'Positive pulse · The arrows point the same way.';
    dom.input.value=t;
    dom.time.value=t.toFixed(zero?6:4);
    dom.value.value=zero?'0 + 0i':`${x<-.000005?'−':''}${number(x)} ${y<-.000005?'−':'+'} ${number(y)}i`;
    dom.previous.disabled=!zeros.some(z=>z.t<t-1e-8);
    dom.next.disabled=!zeros.some(z=>z.t>t+1e-8);
    if(zero) {
      if(dom.jump.value!==String(zero.order))dom.jump.value=String(zero.order);
    } else if(dom.jump.value!=='')dom.jump.value='';
    for(let i=0;i<ticks.length;i++)ticks[i].classList.toggle('active',i+1===zero?.order);
  }
  function cameraDirty() {stageDirty=true;request();}
  function request() {if(!frame)frame=requestAnimationFrame(animate);}
  function setPlayback(value) {
    autoplay=value;
    holdUntil=0;
    last=0;
    $('play-label').textContent=value?'Pause':'Play';
    $('play-icon').textContent=value?'Ⅱ':'▶';
    request();
  }
  function seek(target) {
    t=clamp(target,0,lastHeight);
    setPlayback(false);
    if(zeroAt(t))pulseAt=performance.now();
    updateLabels();
    request();
  }
  function animate(now) {
    frame=0;
    const elapsed=last?Math.min((now-last)/1000,.06):0;
    last=now;
    let labels=false;
    if(autoplay && now>=holdUntil) {
      const next=Math.min(lastHeight,t+elapsed*2.15);
      const crossing=zeros.find(z=>z.t>t+1e-8 && z.t<=next);
      if(crossing) {
        t=crossing.t;
        pulseAt=now;
        holdUntil=now+520;
      } else t=next;
      if(t>=lastHeight)setPlayback(false);
      labels=true;
    }
    if(orbit || (autoplay && !manual && !reduce)) {
      yaw+=elapsed*(orbit?.25:.14);
      stageDirty=true;
      if(autoplay && !manual && !reduce && projector) {
        const xyz=viewFor(...input(t));
        const [x,y]=projector(...xyz);
        const box=dom.space.getBoundingClientRect();
        const ease=1-Math.exp(-elapsed*2.7);
        followU=mix(followU,-.032*clamp((x/box.width-.5)*2,-1,1),ease);
        followV=mix(followV,-.026*clamp((y/box.height-.5)*2,-1,1),ease);
        followLens=mix(followLens,1.007+.012*Math.sin(t*.17),ease);
      }
    }
    if(labels)updateLabels();
    draw(now);
    stepCount++;
    if(autoplay||orbit||(!reduce&&now-pulseAt<900))request();
    else last=0;
  }
  function mappingLabels(){
    $('space-heading').textContent=ppFree?'Free sculpture':'PUSS sculpture';

    $('exact').setAttribute('aria-pressed',String(!expanded));
    $('expanded').setAttribute('aria-pressed',String(expanded));
    $('expansion').hidden=!expanded;
    $('scale-value').value=`×${scale}`;
    $('mapping').textContent=expanded?'Expanded maps the chosen input u to F(½ + Re u, '+scale+' Im u). Both factors stay unchanged.':'Exact maps the chosen input u to F(Re u, Im u). Both factors stay unchanged.';
    if(ppFree)$('mapping').textContent=$('mapping').textContent.replace('F(','Free(');
    shapeDirty=true;
    request();
  }
  let manual=false;
  const feeds={
    product:'The product traces the zeta values. Color tracks input height t.',
    rotation:'The unit arrow starts on a circle. Its length stays one at every zero.',
    pulse:'Hardy Z is real, so its path is a line. PUSS compresses its ends.'
  };
  function refreshFeed(){
    $('feed').textContent=mode==='pulse'&&ppFree?'Hardy Z stays on the real axis. Free bends this line into a curve.':feeds[mode];
  }
  function choose(key){
    mode=key;
    for(const choice of Object.keys(feeds))$(choice).setAttribute('aria-pressed',String(choice===key));
    refreshFeed();
    $('anchor').textContent=key==='rotation'?'Input zero':'Shared zero';
    if(!manual)tilt=mode==='pulse'?.38:homeTilt;
    zoom=1;followLens=1;followU=0;followV=0;
    shapeDirty=true;request();
  }
  for(const key of Object.keys(feeds))$(key).onclick=()=>choose(key);
  choose(mode);

  function toggleOrbit(value) {
    orbit=value;
    dom.orbit.setAttribute('aria-pressed',String(value));
    request();
  }
  dom.play.addEventListener('click',()=>{
    if(!autoplay && t>=lastHeight){t=0;updateLabels();}
    setPlayback(!autoplay);
  });
  $('restart').addEventListener('click',()=>{t=0;updateLabels();setPlayback(true);});
  dom.input.addEventListener('input',()=>seek(Number(dom.input.value)));
  $('exact').addEventListener('click',()=>{expanded=false;mappingLabels();});
  $('expanded').addEventListener('click',()=>{expanded=true;mappingLabels();});
  $('scale').addEventListener('input',()=>{scale=Number($('scale').value);mappingLabels();});
  dom.jump.addEventListener('change',()=>{
    const z=zeros[Number(dom.jump.value)-1];
    if(z)seek(z.t);
  });
  dom.previous.addEventListener('click',()=>{const z=zeros.findLast(z=>z.t<t-1e-8); if(z)seek(z.t);});
  dom.next.addEventListener('click',()=>{const z=zeros.find(z=>z.t>t+1e-8); if(z)seek(z.t);});
  dom.orbit.addEventListener('click',()=>toggleOrbit(!orbit));
  const magnify=multiplier=>{zoom=clamp(zoom*multiplier,.60,3.8);cameraDirty();};
  $('minus').addEventListener('click',()=>magnify(1/1.18));
  $('plus').addEventListener('click',()=>magnify(1.18));
  $('reset').addEventListener('click',()=>{
    zoom=1; yaw=homeYaw; tilt=mode==='pulse'?.38:homeTilt; followU=0; followV=0; followLens=1; manual=false; toggleOrbit(false); cameraDirty();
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
  mappingLabels();
  updateLabels();
  window.zetaSplit={puss,output,zeros,split,snapshot:()=>({mode,factors:split(t),
    t,w:output(t),f:viewFor(...input(t)),zeroF:viewFor(0,0),zero:zeroAt(t)?.order||null,
    expanded,scale,autoplay,orbit,yaw,tilt,zoom,followU,followV,followLens,stepCount,scenePaints,n,
    raw:Array.from(heights.slice(0,3)),pulseAt,reduce,fitBounds,vertices:[spaceIndices?.length,planeIndices.length]
  })};
  window.addEventListener('pplens', ()=>{mappingLabels();refreshFeed();});
})();
