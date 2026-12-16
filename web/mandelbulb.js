(()=>{
'use strict';
const V=14,iso=31.5;
// Cube vertices wind around the lower and upper xz faces, y is the section axis.
const edges=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
const sides=[[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]];
function polygons(mask){
 const next=[],yes=i=>!!((mask>>i)&1);
 for(const face of sides){
  const k=face.map((a,i)=>edges.findIndex(pair=>pair.includes(a)&&pair.includes(face[(i+1)%4])));
  // When signs alternate, resolve both segments around the inside corners.
  for(let i=0;i<4;i++)if(!yes(face[i])&&yes(face[(i+1)%4])){
   let p=(i+1)%4;
   while(yes(face[(p+1)%4]))p=(p+1)%4;
   next[k[i]]=k[p]
  }
 }
 const tris=[],used=[];
 for(let a=0;a<12;a++)if(next[a]!=null){
  let b=next[a];next[a]=null;used.push(a);
  while(next[b]!==a){const c=next[b];tris.push(a,b,c);used.push(b);next[b]=null;b=c}
  next[b]=null;used.push(b)
 }
 return {tris,used}
}
const table=Array.from({length:256},(_,i)=>polygons(i));
async function build(n){
 // The two resolution levels load separately. Use classic scripts to support
 // both local files and a static web server without a second copy of the mesh.
 const source=await new Promise((resolve,reject)=>{
  const data=document.createElement('script');
  data.src='data/mandelbulb-'+n+'.js';
  data.onload=()=>{resolve(window.bulbData);delete window.bulbData;data.remove()};
  data.onerror=()=>{data.remove();reject(new Error('Cannot load surface sample'))};
  document.head.append(data)
 });
 const binary=atob(source),bytes=new Uint8Array(binary.length);
 for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 const raw=new Uint8Array(await new Response(stream).arrayBuffer());
 const M=n+1,S=M*M,W=S*M,vol=raw.subarray(0,W);
 if(raw.length<W)throw Error('Missing density grid');
 const shade=new Uint8Array(W);
 let ao=W,edgeCount=0;
 for(let y=1;y<n;y++)for(let z=1;z<n;z++)for(let x=1,p=y*S+z*M+1;x<n;x++,p++){
  const in0=vol[p]>iso;
  const dx=in0!==(vol[p+1]>iso),dz=in0!==(vol[p+M]>iso),dy=in0!==(vol[p+S]>iso);
  edgeCount+=dx+dy+dz;
  if(dx||dy||dz||in0!==(vol[p-1]>iso)||in0!==(vol[p-M]>iso)||in0!==(vol[p-S]>iso))shade[p]=raw[ao++]
 }
 if(ao!==raw.length)throw Error('Missing edge weights');
 const end=new Uint32Array(M),last=new Uint32Array(M);
 const capSpace=5*S;
 const a=new Float32Array((edgeCount+capSpace)*V),ids=new Uint32Array(edgeCount*8+S*15);
 const colors=new Uint8ClampedArray((edgeCount+capSpace)*V);
 const cache=new Int32Array(S*6),local=new Uint32Array(12);
 const off=[0,1,M+1,M,S,S+1,S+M+1,S+M],from=edges.map(pair=>Math.min(...pair.map(i=>off[i]))),step=edges.map(pair=>Math.abs(off[pair[0]]-off[pair[1]]));
 const scale=2.4/n;
 let count=0,len=0;
 for(let y=0;y<n;y++){
  const base=(y%2)*S,top=S-base;
  cache.fill(0,top*3,(top+S)*3);
  for(let z=0;z<n;z++)for(let x=0,p=y*S+z*M;x<n;x++,p++){
   const mask=(vol[p]>iso)|((vol[p+1]>iso)<<1)|((vol[p+1+M]>iso)<<2)|((vol[p+M]>iso)<<3)|
     ((vol[p+S]>iso)<<4)|((vol[p+1+S]>iso)<<5)|((vol[p+1+M+S]>iso)<<6)|((vol[p+M+S]>iso)<<7);
   if(mask===0||mask===255)continue;
   const {used,tris}=table[mask];
   for(let k=0;k<used.length;k++){
    const e=used[k],i=p+from[e],d=step[e],key=3*(i%(2*S))+(d===1?0:d===M?1:2);
    if(cache[key]){local[e]=cache[key]-1;continue}
    const q=count++*V,t=(iso-vol[i])/(vol[i+d]-vol[i]);
    a[q]=scale*((i%M)+(d===1?t:0)-n/2);
    a[q+1]=scale*((Math.floor(i/M)%M)+(d===M?t:0)-n/2); // z
    a[q+2]=scale*(Math.floor(i/S)+(d===S?t:0)-n/2); // y
    a[q+3]=(shade[i]+(shade[i+d]-shade[i])*t)/127;
    cache[key]=q+1;local[e]=q
   }
   for(let k=0;k<tris.length;k++)ids[len++]=local[tris[k]]
  }
  end[y+1]=len;last[y+1]=count
 }
 if(edgeCount!==count||len>ids.length-15*S)throw Error('Damaged mesh');
 return {n,M,S,vol,a,colors,ids,end,last,count,len,cap:-1};
}
// The cap uses the same edge intersections and face ambiguity rule as the shell.
function cap(g,y){
 const {a,vol,n,M,S,ids}=g;
 if(g.cap===y)return;
 let m=g.count,l=g.len;
 const ind=new Int32Array(S*3).fill(-1),v=new Int32Array(8),sc=2.4/n;
 function at(p,d){
  const k=(p%S)*3+(d===0?0:d===1?1:2);
  if(ind[k]>=0)return ind[k];
  const b=m++*V,t=d?(iso-vol[p])/(vol[p+d]-vol[p]):0;
  a[b]=sc*((p%M)+(d===1?t:0)-n/2);
  a[b+1]=sc*((Math.floor(p/M)%M)+(d===M?t:0)-n/2);
  a[b+2]=sc*(y-n/2);a[b+3]=-1;ind[k]=b;return b
 }
 for(let z=0;z<n;z++)for(let x=0,p=y*S+z*M;x<n;x++,p++){
   if(vol[p]<=iso&&vol[p+1]<=iso&&vol[p+M+1]<=iso&&vol[p+M]<=iso)continue;
   const corners=[p,p+1,p+M+1,p+M];
   let c=0;
   for(let i=0;i<4;i++){
    const j=corners[i],u=corners[(i+1)%4];
    if(vol[j]>iso)v[c++]=at(j,0);
    if((vol[j]>iso)!==(vol[u]>iso))v[c++]=at(Math.min(j,u),Math.abs(u-j))
   }
   if(c===6){
    const shift=vol[p]>iso?5:0;
    for(let i=0;i<6;i++)ids[l++]=v[(5-i+shift)%6]
   }else for(let i=1;i<c-1;i++){ids[l++]=v[0];ids[l++]=v[i+1];ids[l++]=v[i]}
 }
 if(m*V>a.length||l>ids.length)throw Error('Cap overflow');
 g.cap=y;g.capCount=m;g.capLen=l
}
function mapMesh(g,which){
 const {a,ids}=g,tag=which+':'+stretch;
 const start=g.tag!==tag?0:g.count,stop=g.cap>=0?g.capCount:g.count;
 const bs=new Map();
 for(let i=start*V;i<stop*V;i+=V){
  const x=a[i],y=a[i+2],z=a[i+1];
  if(which==='source'){a[i+4]=x;a[i+5]=y;a[i+6]=z}
  else{
   const t=stretch*y;
   let b=bs.get(t);
   if(!b){b=ppB(t);bs.set(t,b)}
   const u=SculptureSurface.mapPoint(x,t,z,b,which==='free');
   a[i+4]=u[0];a[i+5]=u[1];a[i+6]=u[2];
  }
  a[i+7]=0;a[i+8]=0;a[i+9]=0
 }
 const l=g.cap>=0?g.capLen:g.len;
 for(let i=start?g.len:0;i<l;i+=3){
  const ia=ids[i]+4,ib=ids[i+1]+4,ic=ids[i+2]+4;
  const ux=a[ib]-a[ia],uy=a[ib+1]-a[ia+1],uz=a[ib+2]-a[ia+2],vx=a[ic]-a[ia],vy=a[ic+1]-a[ia+1],vz=a[ic+2]-a[ia+2];
  const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
  a[ia+3]+=x;a[ia+4]+=y;a[ia+5]+=z;
  a[ib+3]+=x;a[ib+4]+=y;a[ib+5]+=z;
  a[ic+3]+=x;a[ic+4]+=y;a[ic+5]+=z
 }
 for(let i=start*V;i<stop*V;i+=V){
  const u=a[i+7],v=a[i+8],w=a[i+9];
  const r=1/(Math.sqrt(u*u+v*v+w*w)||1);
  a[i+7]*=r;a[i+8]*=r;a[i+9]*=r
 }
 g.tag=tag;g.capTag=g.cap
}

const $=id=>document.getElementById(id);
const art=$('art'),stage=$('stage'),ctx=art.getContext('2d',{alpha:false,willReadFrequently:true});
const {raster,controls,clip}=SculptureSurface;
const {prepare,triangle,halo}=raster(false,true);
const radii={1:[.685,1.218],1.25:[.773,1.296],2:[1.343,1.491],4:[1.597,1.958],8:[1.668,2.232],12:[1.666,3.338]};
let stretch=1.25;
let backDepth,backColor;
const state={mode:ppFree?'free':'original',az:-.62,alt:.56,zoom:1,cut:false,y:48,glass:false,run:false};
let full,fast,pending=0,settle=0,moving=false,last=null;
function frame(live){
 const g=live||!full?fast:full;
 if(!g||!art.clientWidth||!art.clientHeight)return;
 const {mode,cut,az,alt,zoom,glass}=state;
 const plane=Math.round(g.n*state.y/96);
 if(cut)cap(g,plane);
 const diff=g.tag!==mode+':'+stretch;
 if(diff||g.capTag!==g.cap)mapMesh(g,mode);
 const {a,colors:c,ids}=g;
 const W=art.clientWidth,H=art.clientHeight;
 const d=Math.min(3000/Math.max(W,H),Math.sqrt((live?395000:1920000)/(W*H)),live?1:Math.max(1.7,devicePixelRatio));
 const w=Math.round(W*d),h=Math.round(H*d);
 if(art.width!==w||art.height!==h){art.width=w;art.height=h}
 const b=prepare(ctx,w,h),dest=b.frame.data;
 const ca=Math.cos(az),sa=Math.sin(az),ct=Math.cos(alt),st=Math.sin(alt);
 // One bounding sphere per lens, including both levels of detail.
 const radius=mode==='source'?1.092:radii[stretch][mode==='free'?1:0];
 const scale=.46*Math.min(w,h)*zoom/radius;
 const stop=cut?g.last[plane]:g.count;
 const paint=(i,end)=>{
 for(;i<end;i+=V){
  const u=a[i+4],v=a[i+5],z=a[i+6],x=u*ca-v*sa,y=u*sa+v*ca;
  const up=z*ct-y*st,depth=z*st+y*ct;
  a[i+11]=w*.5+x*scale;a[i+12]=h*.5-up*scale;a[i+13]=depth;
  const U=a[i+7],Y=a[i+8],Z=a[i+9],q=U*sa+Y*ca;
  const nz=Z*st+q*ct,sign=nz>=0?1:-1;
  const nx=(U*ca-Y*sa)*sign,ny=(Z*ct-q*st)*sign,nv=nz*sign;
  const sun=Math.max(0,-.52*nx+.66*ny+.54*nv);
  const gleam=Math.max(0, -.30*nx+.37*ny+.879*nv);
  const r=gleam*gleam,s=r*r,t=s*s,t2=t*t;
  const edge=(1-nv)*(1-nv);
  const shine=Math.max(0, .88*nx+.39*ny+.27*nv);
  const v2=shine*shine,v4=v2*v2;
  const al=a[i+3];
  if(al<0){
   const f=.69+.21*sun+.13*nv+.11*a[i+1];
   c[i]=255*f+16;c[i+1]=188*f+13;c[i+2]=99*f;
  }else{
   const ao=clip((.74-al)*1.95,.07,1);
   const light=(.23+.72*sun+.17*nv+.15*(depth/radius))*ao;
   const glow=(.67*t2*t2+.16*t+.32*edge)*ao;
   const cold=clip(.52+.92*a[i+1]+.28*a[i+2]);
   const gold=clip((al-.26)*2.5)*v4*ao;
   const rim=(.4*edge+.41*v4)*ao;
   c[i]=7+light*(162-98*cold)+glow*255+rim*125+gold*160;
   c[i+1]=11+light*(122+107*cold)+glow*235+rim*155+gold*84;
   c[i+2]=23+light*(217-11*cold)+glow*226+rim*230+gold*41
  }
 }
 };
 paint(0,stop*V);if(cut)paint(g.count*V,g.capCount*V);
 const stopId=cut?g.end[plane]:g.len;
 for(let i=0;i<stopId;i+=3)triangle(a,dest,c,b.depth,w,h,ids[i],ids[i+1],ids[i+2]);
 if(glass){
  // Peel one distinct surface per pixel, independently of triangle order.
  // Ignore near coincidences at shared edges and keep the exposed cap opaque.
  const length=w*h,gap=.024*radius;
  if(!backDepth||backDepth.length<length){
   backDepth=new Float32Array(length);backColor=new Uint8ClampedArray(length*4)
  }
  backDepth.fill(-20,0,length);
  const behind=(i,l)=>{
   for(;i<l;i+=3)triangle(a,backColor,c,backDepth,w,h,ids[i],ids[i+1],ids[i+2],b.depth,gap)
  };
  behind(0,stopId);
  if(cut)behind(g.len,g.capLen);
  for(let p=0;p<length;p++){
   if(b.depth[p]===-20)continue;
   const j=p*4;
   if(backDepth[p]===-20){
    for(let k=j;k<j+3;k++)dest[k]=.75*dest[k]+.25*b.sky[k]
   }else{
    const gain=.44-.13*Math.min(1,(b.depth[p]-backDepth[p])/radius);
    dest[j]=.57*dest[j]+gain*.91*backColor[j];
    dest[j+1]=.60*dest[j+1]+gain*backColor[j+1];
    dest[j+2]=.64*dest[j+2]+gain*backColor[j+2]
   }
  }
 }
 if(cut)for(let i=g.len;i<g.capLen;i+=3)triangle(a,dest,c,b.depth,w,h,ids[i],ids[i+1],ids[i+2]);
 if(!live)halo(b,dest,w,h);
 ctx.putImageData(b.frame,0,0);
 if(art.dataset.grid!==String(g.n))art.dataset.grid=String(g.n);
}
function tick(t){
 pending=0;
 if(state.run){
   state.az+=last?Math.min(.08,(t-last)/1000)*.20:0;
   last=t
 }
 frame(state.run||moving);if(state.run)redraw()
}
function redraw(){if(!pending&&!document.hidden)pending=requestAnimationFrame(tick)}
function transient(){
 moving=true;redraw();clearTimeout(settle);settle=setTimeout(()=>{moving=false;redraw()},175)
}
function play(flag=!state.run){
 state.run=flag;last=null;$('play').textContent=flag?'Pause':'Play';
 redraw()
}
const views=[[-.62,.56],[.10,1.30],[1.42,.23],[-.37,-.69]];
function reset(i=0){
 play(false);state.az=views[i][0];state.alt=views[i][1];state.zoom=1;redraw()
}
function turn(dx,dy){play(false);state.az+=dx;state.alt=clip(state.alt+dy,-1.57,1.57);transient()}
function zoom(f){state.zoom=clip(state.zoom*f,.55,4);transient()}
function update(){
 $('source').setAttribute('aria-pressed',state.mode==='source');
 $('glass').setAttribute('aria-pressed',state.glass);
 for(const btn of document.querySelectorAll('[data-stretch]')){
   btn.disabled=state.mode==='source';
   btn.setAttribute('aria-pressed',+btn.dataset.stretch===stretch)
 }
 $('height').setAttribute('aria-valuetext',(2.4*(state.y/96-.5)).toFixed(3));
 $('cut').setAttribute('aria-pressed',state.cut);
 $('pos').textContent='y = '+(2.4*(state.y/96-.5)).toFixed(3).replace('-','−');
 $('lens').textContent={free:'Free',source:'Source',original:'Original'}[state.mode];
 $('hint').textContent={free:'An artistic twist of the same sample.',source:'The unwarped eighth-power Mandelbulb.',original:'The first three PUSS coordinates.'}[state.mode];
 redraw()
}
function lens(){state.mode=ppFree?'free':'original';update()}
window.addEventListener('pplens',lens);
document.querySelector('.art-nav .art-switch').addEventListener('click',e=>{
 if(state.mode==='source'&&e.target.closest('.art-lens'))lens()
});
$('source').onclick=()=>{if(state.mode==='source')lens();else{state.mode='source';update()}};
$('glass').onclick=()=>{state.glass=!state.glass;update()};
for(const btn of document.querySelectorAll('[data-stretch]'))btn.onclick=()=>{
 if(!Object.prototype.hasOwnProperty.call(radii,btn.dataset.stretch)||stretch===+btn.dataset.stretch)return;
 stretch=+btn.dataset.stretch;transient();update()
};
for(const btn of document.querySelectorAll('[data-look]'))btn.onclick=()=>reset(+btn.dataset.look);
$('plus').onclick=()=>zoom(1.2);$('minus').onclick=()=>zoom(1/1.2);
$('reset').onclick=()=>reset();
$('cut').onclick=()=>{state.cut=!state.cut;update()};
$('height').oninput=e=>{state.y=+e.target.value;state.cut=true;update();transient()};
$('play').onclick=()=>play();
$('how').onclick=()=>{play(false);$('notes').showModal()};
$('close').onclick=()=>$('notes').close();
controls(art,stage,{redraw,reset,play,stop:()=>play(false),turn,zoom});
new ResizeObserver(redraw).observe(art);
// Optional deep links. Manual controls leave the address alone.
function glassLink(){
 const hash=location.hash;
 if(hash!=='#glass-8'&&hash!=='#glass-12')return;
 stretch=hash==='#glass-8'?8:12;
 state.glass=true;
 lens()
}
window.addEventListener('hashchange',glassLink);
for(const a of document.querySelectorAll('#folds a'))a.addEventListener('click',e=>{
 // Activating the same link again does not trigger hashchange.
 if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&a.hash===location.hash)glassLink()
});
$('how').hidden=false;
$('folds').hidden=false;
document.querySelector('.bulb-interactive').hidden=false;
update();glassLink();
document.addEventListener('visibilitychange',()=>{last=null;if(!document.hidden)redraw()});
(async()=>{
 fast=await build(96);
 update();$('loading').hidden=true;
 await new Promise(resolve=>setTimeout(resolve,150));
 full=await build(288);
 redraw()
})().catch(()=>{
 $('loading').hidden=false;
 if(fast){
  $('loading').textContent='Fine detail unavailable. Showing the light mesh.';
  return;
 }
 play(false);
 const exhibit=document.querySelector('.bulb-interactive');
 exhibit.hidden=true;
 $('folds').hidden=true;
 const message=document.createElement('p'),image=document.createElement('img');
 message.setAttribute('role','status');
 message.textContent='The surface could not be loaded. Here is the Free view.';
 image.src='share/mandelbulb.jpg';
 image.alt='A still of the Mandelbulb in the Free lens';
 image.width=1200;
 image.height=630;
 image.style.width='100%';
 image.style.height='auto';
 exhibit.after(message,image)
});
})();
