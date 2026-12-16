/* PUSS projection, a depth buffer and camera controls for the mesh exhibits.
   Both vertex layouts keep screen X, Y and depth in slots 11–13. */
const SculptureSurface = (() => {
'use strict';
const pi=Math.PI,tau=2*pi,{sin,cos,hypot,sqrt,tanh,atan}=Math;
const clip=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)),mix=(a,b,t)=>a+(b-a)*t;

function mapPoint(x,t,h,B,free){
  if(free) return ppXYZ(x,t,h,B);
  return [B[0]+.5*tanh(h), B[1], B[2]+.5*tanh(x)];
}

function raster(particles = false, peel = false) {
// Single opaque destination. No offscreen surface is re-used between paint layers.
const lattice={width:0,height:0};
function allocate(c,w,h){
 if(lattice.width!==w||lattice.height!==h){
  const b={width:w,height:h,depth:lattice.depth,flux:lattice.flux};
  b.frame=c.createImageData(w,h);
  b.sky=new Uint8ClampedArray(w*h*4);
  const a=b.sky,r=1/(.58*Math.max(w,h));
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
   const t=Math.min(1,sqrt((x-w*.5)**2+(y-h*.5)**2)*r);
   const v=Math.min(1,t/.64),z=Math.max(0,(t-.64)/.36);
   a[i]=27-10*v-12*z;a[i+1]=36-11*v-17*z;a[i+2]=62-15*v-29*z;a[i+3]=255
  }
  if(!b.depth||b.depth.length<w*h){
   b.depth=new Float32Array(w*h);b.flux=new Float32Array(particles ? 3*w*h : 0)
  }
  b.step=Math.max(2,Math.round(Math.min(w,h)/146));
  b.nx=Math.ceil(w/b.step);b.ny=Math.ceil(h/b.step);
  b.glow=new Float32Array(3*b.nx*b.ny);b.tmp=new Float32Array(b.glow.length);
  Object.assign(lattice,b)
 }
 return lattice
}
function prepare(c,w,h){
 const b=allocate(c,w,h);
 b.frame.data.set(b.sky);b.depth.fill(-20,0,w*h);b.flux.fill(0,0,w*h*3);
 return b
}
// A small separable blur of the light contribution only. The mesh remains sharp.
function halo(b,d,w,h){
 const {nx,ny,step,glow:l,tmp:m,depth,flux}=b;
 l.fill(0);
 for(let y=0,p=0;y<h;y++){
  const row=nx*Math.floor(y/step);
  for(let x=0;x<w;x++,p++){
   if(depth[p]===-20&&(!particles||flux[3*p]===0))continue;
   const i=3*(row+Math.floor(x/step)),j=p*4,s=depth[p]===-20?.62:.17;
   l[i]+=s*d[j];l[i+1]+=s*d[j+1];l[i+2]+=s*d[j+2]
  }
 }
 const stride=nx*3;
 for(let j=0;j<2;j++){
  for(let y=0;y<ny;y++){
   let start=y*stride;
   for(let i=0;i<stride;i++){
    const p=start+i;
    m[p]=.375*l[p]+.25*((i>=3?l[p-3]:0)+(i<stride-3?l[p+3]:0))+.0625*((i>=6?l[p-6]:0)+(i<stride-6?l[p+6]:0))
   }
  }
  for(let y=0;y<ny;y++)for(let i=0,p=y*stride;i<stride;i++,p++){
    l[p]=.375*m[p]+.25*((y?m[p-stride]:0)+(y<ny-1?m[p+stride]:0))+.0625*((y>=2?m[p-2*stride]:0)+(y<ny-2?m[p+2*stride]:0))
  }
 }
 const factor=1/(step*step);
 for(let y=0,p=0;y<h;y++){
  const fy=Math.max(0,(y+.5)/step-.5),j=Math.floor(fy),dy=fy-j,row=j*stride,down=j+1<ny?stride:0;
  for(let x=0;x<w;x++,p+=4){
   if(depth[p>>2]!==-20)continue;
   const fx=Math.max(0,(x+.5)/step-.5),k=Math.floor(fx),dx=fx-k,q=row+3*k,right=k+1<nx?3:0;
   if(l[q]+l[q+down]+l[q+right]+l[q+down+right]<1)continue;
   for(let i=q;i<q+3;i++){
    const top=l[i]+dx*(l[i+right]-l[i]),bot=l[i+down]+dx*(l[i+down+right]-l[i+down]);
    d[p+i-q]+=factor*(top+dy*(bot-top))
   }
  }
 }
}
// An optional front buffer peels off the first layer for the glass view.
function triangle(a,d,c,depth,w,h,ia,ib,ic,front=null,gap=0){
  const ax=a[ia+11],ay=a[ia+12],bx=a[ib+11],by=a[ib+12],cx=a[ic+11],cy=a[ic+12];
  const l=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),r=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)));
  const t=Math.max(0,Math.ceil(Math.min(ay,by,cy))),b=Math.min(h-1,Math.floor(Math.max(ay,by,cy)));
  if(l>r||t>b)return;
  const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
  if(Math.abs(det)<1e-9)return;
  const x1=(by-cy)/det,y1=(cx-bx)/det,x2=(cy-ay)/det,y2=(ax-cx)/det;
  const z0=a[ic+13],z1=a[ia+13]-z0,z2=a[ib+13]-z0;
  for(let y=t;y<=b;y++){
    let u=x1*(l-cx)+y1*(y-cy),v=x2*(l-cx)+y2*(y-cy);
    for(let x=l;x<=r;x++,u+=x1,v+=x2){
      if(u<-.00001||v<-.00001||u+v>1.00001)continue;
      const p=y*w+x,raw=z0+u*z1+v*z2;
      const z=peel?Math.fround(raw):raw;
      if(z<depth[p]||(!peel&&z===depth[p])||(front&&z>=front[p]-gap))continue;
      const d0=4*p,q=1-u-v;
      const red=c[ia]*u+c[ib]*v+c[ic]*q;
      const green=c[ia+1]*u+c[ib+1]*v+c[ic+1]*q;
      const blue=c[ia+2]*u+c[ib+2]*v+c[ic+2]*q;
      if(peel){
        // Compare depths at buffer precision. Colour breaks ties consistently
        // even at an exact self-intersection, without a triangle sort.
        const rgb=(Math.round(red)<<16)|(Math.round(green)<<8)|Math.round(blue);
        if(z===depth[p]&&rgb<=((d[d0]<<16)|(d[d0+1]<<8)|d[d0+2]))continue;
        d[d0]=rgb>>16;d[d0+1]=(rgb>>8)&255;d[d0+2]=rgb&255;
      }else{
        d[d0]=red;d[d0+1]=green;d[d0+2]=blue;
      }
      depth[p]=z;d[d0+3]=255;
    }
  }
}
  return {allocate,prepare,triangle,halo};
}

const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};
function controls(art,stage,{redraw,reset,play,stop,turn,zoom}){
const $=id=>document.getElementById(id);
function fullButton(){
 const on=document.fullscreenElement||stage.classList.contains('wide');
 const txt=on?'Exit full screen':'Full screen';
 $('full').title=txt;$('full').setAttribute('aria-label',txt);
 $('full').querySelector('path').setAttribute('d',on?'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3':'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6');
 redraw()
}
function wide(){
 const on=stage.classList.toggle('wide');
 document.body.classList.toggle('wide',on);
 // The fixed-position fallback should trap focus like native fullscreen.
 let child=stage;
 while(child!==document.body){
  for(const sibling of child.parentElement.children){
   if(sibling===child)continue;
   if(on&&!sibling.inert){sibling.inert=true;sibling.dataset.stageHidden=''}
   if(!on&&sibling.hasAttribute('data-stage-hidden')){sibling.inert=false;delete sibling.dataset.stageHidden}
  }
  child=child.parentElement
 }
 fullButton()
}
$('full').onclick=async()=>{
 if(document.fullscreenElement)await document.exitFullscreen();
 else if(stage.classList.contains('wide'))wide();
 else try{await stage.requestFullscreen()}catch{wide()}
};
document.addEventListener('fullscreenchange',fullButton);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&stage.classList.contains('wide'))wide()});
const pts=new Map();
const span=()=>{const [a,b]=Array.from(pts.values());return hypot(b.x-a.x,b.y-a.y)};
art.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 stop();art.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY})
});
art.addEventListener('pointermove',e=>{
 if(!pts.has(e.pointerId))return;
 const prev=pts.get(e.pointerId),s=pts.size===2?span():0;
 pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pts.size===1)turn((e.clientX-prev.x)*.008,(e.clientY-prev.y)*.008);
 if(s>3)zoom(span()/s)
});
for(const evt of ['pointerup','pointercancel','lostpointercapture'])art.addEventListener(evt,e=>pts.delete(e.pointerId));
art.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clip(-e.deltaY*.0017,-.26,.26)))},{passive:false});
art.addEventListener('keydown',e=>{
 if(e.key in arrows){const [x,y]=arrows[e.key];turn(.12*x,-.12*y)}
 else if(['+','=','-'].includes(e.key))zoom(e.key==='-'?1/1.12:1.12);
 else if(e.key==='Home')reset();
 else if(e.key===' ')play();
 else return;
 e.preventDefault()
});
}
return {pi,tau,sin,cos,hypot,sqrt,atan,clip,mix,mapPoint,raster,controls,arrows};
})();
