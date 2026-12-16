(()=>{
'use strict';
const {pi,tau,sin,cos,hypot,sqrt,atan,clip,mix,mapPoint,raster,controls,arrows}=SculptureSurface;
const {allocate,prepare,triangle,halo}=raster(true);
// The public gallery's fixed inverse-branch walk.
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
// Vertex fields: x, y, t, B(t), Q, spare, selected XYZ and screen XYZ.
const V=14;
function put(a,i,x,y,scale){
  const t=scale*y,[X,Y,Z]=ppB(t);
  a[i]=x;a[i+1]=y;a[i+2]=t;a[i+3]=X;a[i+4]=Y;a[i+5]=Z;a[i+6]=2*atan(t)/pi;
}
function transform(a,n,u,v){
  for(let i=0;i<V*n;i+=V){
    if(u===-1){
      a[i+8]=a[i];a[i+9]=a[i+1];a[i+10]=0;
      continue;
    }
    const B=[a[i+3],a[i+4],a[i+5]];
    const [X,Y,Z]=mapPoint(a[i],a[i+2],0,B,v===1);
    a[i+8]=X;a[i+9]=Y;a[i+10]=Z;
  }
}
function project(a,n,yaw,pitch){
  const c=cos(yaw),s=sin(yaw),e=cos(pitch),f=sin(pitch);
  for(let i=0;i<n*V;i+=V){
    const x=a[i+8],y=a[i+9],z=a[i+10],z1=x*s+y*c;
    const X=x*c-y*s,Y=-(z*e+z1*f);
    a[i+11]=X;a[i+12]=Y;a[i+13]=z*f-z1*e;
  }
}

const CMAP=[[43,179,224],[56,235,203],[93,162,240],[163,124,232],[239,117,166],[255,186,101],[248,225,171]];
const swatch=new Float32Array(512*3);
for(let i=0;i<512;i++){
  const t=i/512*(CMAP.length-1),k=Math.floor(t);
  for(let j=0;j<3;j++)swatch[i*3+j]=mix(CMAP[k][j],CMAP[k+1][j],t-k);
}
const shade=(x,y)=>3*(clip(256-164*y+103*x,0,511)|0);
function move(a,n,{s,ox,oy}){
  for(let i=0;i<n*V;i+=V){a[i+11]=ox+s*a[i+11];a[i+12]=oy+s*a[i+12]}
}
function ribbon(cv,g,cam,data,depth,live){
  const w=cv.width,h=cv.height,{a,n,cols,rows,indices:idx}=g,stride=cols+1;
  const c=g.color??=new Float32Array(n*V),inc=idx&&live?2:1,up=stride*inc;
  for(let j=0;j<=rows;j+=inc)for(let k=0;k<=cols;k+=inc){
    const p=j*stride+k,vertex=idx?idx[p]:p;
    if(vertex<0)continue;
    const i=vertex*V;
    const L=k?(idx?idx[p-inc]:p-inc):-1,R=k<cols?(idx?idx[p+inc]:p+inc):-1;
    const U=j?(idx?idx[p-up]:p-up):-1,D=j<rows?(idx?idx[p+up]:p+up):-1;
    const il=L<0?i:L*V,ir=R<0?i:R*V,it=U<0?i:U*V,ib=D<0?i:D*V;
    const x=a[ir+11]-a[il+11],y=a[ir+12]-a[il+12],z=(a[ir+13]-a[il+13])*cam.s;
    const X=a[ib+11]-a[it+11],Y=a[ib+12]-a[it+12],Z=(a[ib+13]-a[it+13])*cam.s;
    let nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X;
    const mag=(nz<0?-1:1)/Math.max(1e-12,sqrt(nx*nx+ny*ny+nz*nz));
    nx*=mag;ny*=mag;nz*=mag;
    const rim=(1-nz)**2,lit=clip(-.43*nx-.67*ny+.60*nz);
    const m=tone(g,a[i],a[i+1]),far=clip(.91+.17*a[i+13],.54,1.14);
    const hot=clip(-.28*nx-.4*ny+.872*nz)**20;
    const edge=k===0||k===cols||j===0||j===rows?1:0;
    const sheen=far*(.25+.57*lit+.39*rim+.17*edge);
    const spec=far*(120*hot+44*rim+42*edge);
    c[i]=14+swatch[m]*sheen+spec;
    c[i+1]=16+swatch[m+1]*sheen+spec;
    c[i+2]=32+swatch[m+2]*sheen+spec;
    if(L<0||U<0)continue;
    const diag=idx?idx[p-up-inc]:p-up-inc;
    if(diag<0)continue;
    if(inc===2&&(idx[p-1]<0||idx[p-stride]<0||idx[p-stride-1]<0||idx[p-up-1]<0||idx[p-stride-inc]<0))continue;
    triangle(a,data,c,depth,w,h,diag*V,it,i);
    triangle(a,data,c,depth,w,h,diag*V,il,i)

  }

}
function line(ctx,g,scale,depth){
  const {a,n}=g,w=ctx.canvas.width;
  ctx.lineJoin=ctx.lineCap='round';
  for(let i=V;i<n*V;i+=V){
    const p=i-V,m=tone(g,a[i],a[i+1]),x=a[i+11],y=a[i+12],z=a[i+13];
    const x0=a[p+11],y0=a[p+12],z0=a[p+13];
    const tint='rgb('+Math.round(swatch[m])+','+Math.round(swatch[m+1])+','+Math.round(swatch[m+2])+')';
    const count=depth?Math.ceil(Math.max(1,Math.abs(x-x0),Math.abs(y-y0))):1;
    let start=0,visible;
    for(let j=0;j<=count;j++){
      const t=(j+.5)/count;
      const exposed=!depth||depth[Math.round(mix(y0,y,t))*w+Math.round(mix(x0,x,t))]<mix(z0,z,t)+.015;
      if(j===0)visible=exposed;
      if(j!==count&&exposed===visible)continue;
      ctx.globalAlpha=visible?clip(.87+.16*z):.025;
      ctx.strokeStyle=tint;ctx.lineWidth=scale*(depth?1.7:3.3);
      ctx.beginPath();ctx.moveTo(mix(x0,x,start),mix(y0,y,start));ctx.lineTo(mix(x0,x,j/count),mix(y0,y,j/count));ctx.stroke();
      if(visible){ctx.strokeStyle='#fff3d4';ctx.lineWidth=scale*(depth?.63:1.13);ctx.stroke()}
      start=j/count;visible=exposed;
    }
  }
  ctx.globalAlpha=1;
}
function stars(cv,g,n,amount,depth,data,b,compact){
  const {a,visible}=g,w=cv.width,h=cv.height;
  const power=amount*Math.pow((w*h)/(n*6),.61);
  for(let i=0;i<n*V;i+=V){
    if(compact&&visible&&!visible[i/V])continue;
    const x=a[i+11],y=a[i+12],z=a[i+13];
    if(x<0||x>=w-1||y<0||y>=h-1)continue;
    const l=x|0,t=y|0,e=x-l,f=y-t;
    if(depth&&z<depth[t*w+l]-.003)continue;
    const k=tone(g,a[i],a[i+1]),q=power*clip(.8+.20*z,.35,1.3);
    const r=swatch[k]*q,m=swatch[k+1]*q,u=swatch[k+2]*q;
    for(let j=0;j<4;j++){
      const d=(j&1?e:1-e)*(j&2?f:1-f),p=3*((t+(j>>1))*w+l+(j&1));
      b[p]+=d*r;b[p+1]+=d*m;b[p+2]+=d*u
    }
  }
  for(let p=0,j=0;p<w*h*3;p+=3,j+=4){
    const s=Math.max(b[p],b[p+1],b[p+2]);
    if(s===0)continue
    const k=1/(1+s/300),t=50*s/(700+s);
    data[j]+=k*b[p]+t;data[j+1]+=k*b[p+1]+t;data[j+2]+=k*b[p+2]+t
  }

}
function setFrame(g,u,v,yaw,pitch){
 if(u!==g.u||v!==g.v){transform(g.a,g.n,u,v);g.u=u;g.v=v}
 project(g.a,g.n,yaw,pitch)
}
const ITER=160;
function tone(g,x,y) {
 if(g.kind===1)return 3*(clip(134-171*y+67*x,0,258)|0);
 if(g.kind===2)return 3*(clip(429-221*y-77*(x+1),325,511)|0);
 if(g.kind===3)return 3*(clip(319-149*y-49*x,0,511)|0);
 return shade(x,y);
}
function survives(x,y){
 let a=0,b=0;
 for(let k=1;k<=ITER;k++){
   const t=a*a-b*b+x;b=2*a*b+y;a=t;
   if(a*a+b*b>4)return k;
 }
 return 0
}
function mainPart(x,y){
 const q=(x-.25)**2+y*y;
 if(q*(q+x-.25)<=.25*y*y)return 1;
 return ((x+1)**2+y*y<=.0625)?2:0
}
function limits(y,kind){
 if(kind===2){const r=sqrt(Math.max(0,.0625-y*y));return [-1-r,-1+r]}
 // y = (1-u) sqrt(1-u²)/2 for u = cos(theta).
 function branch(lo,hi,increasing){
  for(let k=0;k<51;k++){
   const t=(lo+hi)/2,r=(1-t)*sqrt(1-t*t)/2;
   if((r<Math.abs(y))===increasing)lo=t;else hi=t;
  }
  const u=(lo+hi)/2;return .25+.5*u*(1-u)
 }
 return [branch(-1,-.5,true),branch(-.5,1,false)]
}
function skin(kind,L,fast=false){
 const h=kind===1?3*sqrt(3)/8:.25,rows=(fast?136:396)*(kind===1?2:1),cols=(fast?16:42);
 const yy=Array.from({length:rows+1},(_,i)=>h*(i>rows/2?1:-1)*sin(pi*(i/rows-.5))**2);
 for(let j=Math.ceil(-L*h);j<=L*h;j++)yy.push(j/L);
 yy.sort((a,b)=>a-b);
 const ys=yy.filter((x,i)=>!i||x-yy[i-1]>1e-10);
 const n=ys.length*(cols+1),a=new Float64Array(n*V);
 let i=0;
 for(const y of ys){
  const [l,r]=limits(y,kind);
  for(let j=0;j<=cols;j++){put(a,i,mix(l,r,j/cols),y,L);i+=V}
 }
 return {kind,a,n,cols,rows:ys.length-1}
}
function outline(kind,L){
 const n=1981,a=new Float64Array(n*V);
 for(let i=0;i<n;i++){
  const t=tau*i/(n-1),x=kind===1?.5*cos(t)-.25*cos(2*t):-1+.25*cos(t),y=kind===1?.5*sin(t)-.25*sin(2*t):.25*sin(t);
  put(a,i*V,x,y,L)
 }
 return {a,n,kind}
}
let satellites=null,compactMask=null;
// Mark connected groups of occupied source cells. A fixed parameter-space decision,
// with no effect on the analytic surfaces, curve samples or Julia clouds.
function groups(a,n){
 const N=680,width=1780,height=1660;
 const freq=new Uint16Array(width*height),ix=new Int32Array(n);
 for(let i=0;i<n;i++){
   const x=1362+Math.floor(a[i*V]*N),y=830+Math.floor(a[i*V+1]*N);
   const p=y*width+x;ix[i]=p;freq[p]++
 }
 const seen=new Uint8Array(freq.length),active=new Uint8Array(n),q=new Int32Array(n);
 for(let i=0;i<n;i++){
   const start=ix[i];if(seen[start])continue;
   q[0]=start;seen[start]=1;
   let end=1,count=0;
   for(let j=0;j<end;j++){
     const p=q[j];count+=freq[p];
     for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
       const k=p+dy*width+dx;
       if(freq[k]&&!seen[k]){seen[k]=1;q[end++]=k}
     }
   }
   if(count>=320)for(let j=0;j<end;j++)seen[q[j]]=2
 }
 for(let i=0;i<n;i++)active[i]=Number(seen[ix[i]]===2);
 return active
}
function dust(N=900){
 // Deterministic stratified sampling with conjugate pairs, then shuffle the pairs.
 const list=[];let seed=0x768f4f1b;
 function jitter(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296}
 for(let j=0;j<1.2*N;j++)for(let i=-2*N;i<.55*N;i++){
  const x=(i+jitter())/N,y=(j+jitter())/N;
  if(mainPart(x,y)||survives(x,y))continue;
  const k=2*Math.floor(jitter()*(list.length/2+1));
  if(k<list.length)list.push(list[k],list[k+1]);
  list[k]=x;list[k+1]=y
 }
 return list
}
function corona(L){
 const list=satellites??=dust(),n=list.length+1,a=new Float64Array(n*V);
 put(a,0,-2,0,L);
 for(let i=0;i<list.length;i+=2){
  put(a,(i+1)*V,list[i],list[i+1],L);put(a,(i+2)*V,list[i],-list[i+1],L)
 }
 return {a,n,kind:3,visible:compactMask??=groups(a,n)}
}
function collection(L,star,mesh,fast,edge){
 const lightStar={...star,n:Math.min(29001,star.n)};
 return {L,star,lightStar,mesh,fast,edge}
}
function mandel(L){
 return collection(L,corona(L),[skin(1,L),skin(2,L)],[skin(1,L,true),skin(2,L,true)],[outline(1,L),outline(2,L),realTail(L)])
}
let juliaVertices,juliaInput;
function julia(L,x,y){
 const n=130000,a=juliaVertices??=new Float64Array(n*V),s=sample(juliaInput??=new Float64Array(n*2),x,y);
 for(let i=0;i<n;i++)put(a,i*V,s[2*i],s[2*i+1],L);
 const outside=critical(x,y),paired=(x===-.745429||x===-.739429)&&y===.113008;
 let patch=null,budget=false;
 if(!outside)try{patch=interior(L,x,y)}catch(err){
   if(!(err instanceof RangeError))throw err;
   budget=true
 }
 const mesh=patch?[patch]:[];
 return {...collection(L,{a,n,kind:0},mesh,mesh,[]),outside,patch,paired,budget}
}
function point(x,y,L){
 const a=new Float64Array(V);put(a,0,x,y,L);return {a,n:1}
}
function beacon(ctx,x,y,r){
 ctx.save();
 ctx.strokeStyle='#09101a';ctx.lineWidth=r*.6;
 ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.stroke();ctx.lineWidth=r*.29;
 ctx.strokeStyle='#fff9eb';ctx.stroke();ctx.fillStyle='#ff805e';ctx.beginPath();ctx.arc(x,y,r*.54,0,tau);ctx.fill();
 ctx.restore()
}
function sculpture(cv,obj,f,yaw,pitch,zoom=1,marker=null,live=false,highlight=0,compact=true,filled=true){
 const star=live?obj.lightStar:obj.star,edge=obj.patch?.disk?[obj.patch.edge]:obj.edge,w=cv.width,h=cv.height,c=cv.getContext('2d',{alpha:false,willReadFrequently:true});
 const mesh=!filled&&obj.patch?[]:live?obj.fast:obj.mesh;
 // Both star counts share one vertex array and therefore one transformation cache.
 const arr=[...mesh,...edge,obj.star];if(marker)arr.push(marker);
 const u=f<0?-1:clip(f),v=clip(f-1);
 if(u===-1){yaw=0;pitch=pi/2}
 const frameCam=fixedView(obj,u,v,yaw,pitch,w,h,zoom);
 for(const g of arr){
  if(g===obj.star&&live){
   if(g.u!==u||g.v!==v){transform(g.a,g.n,u,v);g.u=u;g.v=v}
   project(g.a,star.n,yaw,pitch)
  }else setFrame(g,u,v,yaw,pitch)
 }
 const cam=frameCam,scale=clip(Math.min(w,h)/600,.65,2.7);
 for(const g of arr)move(g.a,g===obj.star?star.n:g.n,cam);
 const b=prepare(c,w,h),{depth,frame,flux}=b;
 for(const g of mesh)if(g.tri)indexed(cv,g,cam,frame.data,depth,yaw,pitch);else ribbon(cv,g,cam,frame.data,depth,live);
 if(!obj.patch?.disk)stars(cv,star,star.n,star.kind?.55:1.75,mesh.length?depth:null,frame.data,flux,compact);
 if(!live)halo(b,frame.data,w,h);
 c.putImageData(frame,0,0);
 for(const e of edge)line(c,e,scale,mesh.length?depth:null);
 if(highlight){
  const g=edge[highlight-1],a=g.a;
  c.save();c.beginPath();
  for(let i=0;i<g.n*V;i+=V)c.lineTo(a[i+11],a[i+12]);
  c.lineWidth=2.2*scale;c.shadowBlur=6*scale;c.strokeStyle=c.shadowColor=highlight===1?'#70fff5':'#ffd070';c.stroke();
  c.shadowBlur=0;c.strokeStyle='#fffeed';c.lineWidth=scale;c.stroke();c.restore()
 }
 if(marker)beacon(c,marker.a[11],marker.a[12],7.2*scale);
 return cam
}
function realTail(L){
 const n=521,a=new Float64Array(V*n);
 for(let i=0;i<n;i++)put(a,i*V,mix(-2,-1.25,i/(n-1)),0,L);
 return {a,n,kind:3}
}
// One enclosing sphere per view. Fit every vertex, independent of the camera direction.
function enclosing(obj,u,v){
 if(obj.orb&&obj.orb.u===u&&obj.orb.v===v)return obj.orb;
 const all=obj.patch?[obj.patch,obj.star]:[...obj.mesh,...obj.fast,...obj.edge,obj.star];
 let x=0,y=0,z=0;
 for(const g of all)if(g.u!==u||g.v!==v){transform(g.a,g.n,u,v);g.u=u;g.v=v}
 for(let step=0;step<=36;step++){
  let px=0,py=0,pz=0,d=-1;
  for(const g of all){
   const {a,n}=g;
   const stride=step===36?1:13;
   for(let i=0;i<n*V;i+=V*stride){
    const r=(a[i+8]-x)**2+(a[i+9]-y)**2+(a[i+10]-z)**2;
    if(r>d){d=r;px=a[i+8];py=a[i+9];pz=a[i+10]}
   }
  }
  if(step===36){const a=new Float64Array(V);a.set([x,y,z],8);return obj.orb={a,r:sqrt(d),u,v}}
  x+=(px-x)/(step+1);y+=(py-y)/(step+1);z+=(pz-z)/(step+1);if(obj.edge.length&&v===1&&obj.L===13)z=-.05
 }
}
function fixedView(obj,u,v,yaw,pitch,w,h,zoom){
 let orb=enclosing(obj,u,v);
 if(obj.paired&&u!==-1){
  // One sphere around both point sets, calibrated before projection.
  const [x,y,z,r]=compareCamera[obj.L][v],a=new Float64Array(V);
  a.set([x,y,z],8);orb={a,r}
 }
 if(u===-1){
  const r=obj.paired?1.52:Math.max(.5,orb.r);
  return {s:.449*zoom*Math.min(w,h)/r,ox:w/2,oy:h/2}
 }
 project(orb.a,1,yaw,pitch);
 const s=.476*zoom*Math.min(w,h)/orb.r;
 return {s,ox:w/2-s*orb.a[11],oy:h/2-s*orb.a[12]}
}

const CRITICAL=4096,INTERIOR=256;
function critical(x,y){
 let a=0,b=0;
 for(let i=1;i<=CRITICAL;i++){
   const h=a*a-b*b+x;b=2*a*b+y;a=h;
   if(a*a+b*b>4)return i
 }
 return 0
}
// Shared workspace. Adaptive triangles only keep the vertices they use.
const cells={cols:800,rows:1040,cache:new Map()};
function more(Type,key,n){
 let a=cells[key];
 if(!a||a.length<n)cells[key]=a=new Type(n);
 return a
}
function interior(L,cx,cy){
 if(!cx&&!cy)return unitDisk(L);
 const {cols,rows,cache}=cells,stride=cols+1,h=cols/4,v=rows/4;
 const step=8,band=L===20?1:2,slab=stride*band;
 const size=stride*(rows+1),input=more(Uint8Array,'input',size),index=more(Int32Array,'index',size);
 index.fill(-1);cache.clear();
 const fx=p=>(p%stride-2*h)/h,fy=p=>(Math.floor(p/stride)-2*v)/v;
 const phases=cx===-.739429&&cy===.113008?896:INTERIOR;
 function inside(x,y){
  if(x*x+y*y>4)return false;
  for(let i=0;i<phases;i++){
   const r=x*x-y*y+cx;y=2*x*y+cy;x=r;
   if(x*x+y*y>4)return false
  }
  return true
 }
 for(let j=0,p=0;j<=rows;j++)for(let k=0;k<=cols;k++,p++)input[p]=+inside((k-2*h)/h,(j-2*v)/v);
 const ncols=cols/step,nrows=rows/band,types=more(Uint8Array,'types',ncols*nrows);let n=0,count=0;
 const xy=more(Float64Array,'xy',580000),tri=more(Int32Array,'tri',1536000);
 function vertex(x,y){
  if(n*2>=xy.length)throw RangeError('Julia vertex budget');
  xy[2*n]=x;xy[2*n+1]=y;return n++
 }
 function node(p){return index[p]>=0?index[p]:(index[p]=vertex(fx(p),fy(p)))}
 function cut(a,b){
  // a is inside. Adjacent triangles always use this same edge and its same crossing.
  const key=a*size+b,hit=cache.get(key);
  if(hit!==undefined)return hit;
  let x=fx(a),y=fy(a),u=fx(b),z=fy(b);
  for(let i=0;i<7;i++){
   const px=(x+u)/2,py=(y+z)/2;
   if(inside(px,py)){x=px;y=py}else{u=px;z=py}
  }
  const out=(x===fx(a)&&y===fy(a))?node(a):vertex(x,y);
  cache.set(key,out);return out
 }
 function face(a,b,c){
  if(a===b||b===c||a===c)return;
  if(count+3>tri.length)throw RangeError('Julia face budget');
  tri[count++]=a;tri[count++]=b;tri[count++]=c
 }
 function clipFace(a,b,c){
  const n=input[a]+input[b]+input[c];
  if(!n)return;
  if(n===3){face(node(a),node(b),node(c));return}
  if((n===1&&input[b])||(n===2&&!input[b])){const t=a;a=b;b=c;c=t}
  else if((n===1&&input[c])||(n===2&&!input[c])){const t=a;a=c;c=b;b=t}
  if(n===1){face(node(a),cut(a,b),cut(a,c));return}
  const ab=cut(b,a),ac=cut(c,a);
  face(ab,node(b),node(c));face(ab,node(c),ac)
 }
 function micro(a){
  const b=a+1,c=b+stride,d=a+stride;
  const n=input[a]+input[b]+input[c]+input[d];
  if(!n)return;
  if(n===4){face(node(a),node(b),node(c));face(node(a),node(c),node(d));return}
  let ac=(input[b]+input[d]===0);
  if(n===2&&input[a]===input[c]){
   const yes=inside((fx(a)+fx(c))/2,(fy(a)+fy(c))/2);
   ac=yes===!!input[a]
  }else if(n===3)ac=!!input[a]&&!!input[c];
  if(ac){clipFace(a,b,c);clipFace(a,c,d)}
  else{clipFace(a,b,d);clipFace(b,c,d)}
 }
 for(let j=0,b=0;j<nrows;j++)for(let i=0;i<ncols;i++,b++){
   let sum=0;const p=j*slab+i*step;
   for(let y=0;y<=band;y++)for(let x=0;x<=step;x++)sum+=input[p+y*stride+x];
   types[b]=!sum?0:sum===(band+1)*(step+1)?2:1;
 }
 const chain=new Int32Array(24);
 for(let j=0,b=0;j<nrows;j++)for(let i=0;i<ncols;i++,b++){
   if(!types[b])continue;
   const p=j*slab+i*step;
   if(types[b]===1){
    for(let y=0;y<band;y++)for(let x=0;x<step;x++)micro(p+y*stride+x);
    continue
   }
   const down=j>0&&types[b-ncols]===1,up=j+1<nrows&&types[b+ncols]===1,
     left=band>1&&i>0&&types[b-1]===1,right=band>1&&i+1<ncols&&types[b+1]===1;
   if(!down&&!up&&!left&&!right){
    const a=node(p),b=node(p+step),c=node(p+step+slab),d=node(p+slab);face(a,b,c);face(a,c,d);continue
   }
   // Fine neighbours split the common side. Join all those edges to one interior point.
   let k=0;
   chain[k++]=node(p);
   if(down)for(let x=1;x<step;x++)chain[k++]=node(p+x);
   chain[k++]=node(p+step);
   if(right)chain[k++]=node(p+step+stride);
   chain[k++]=node(p+step+slab);
   if(up)for(let x=step-1;x>0;x--)chain[k++]=node(p+slab+x);
   chain[k++]=node(p+slab);
   if(left)chain[k++]=node(p+stride);
   const mid=vertex((fx(p)+fx(p+step))/2,(fy(p)+fy(p+slab))/2);
   for(let l=0;l<k;l++)face(mid,chain[l],chain[(l+1)%k])
 }
 if(!count)return null;
 const a=more(Float64Array,'a',V*Math.max(n,70000));
 for(let k=0;k<n;k++)put(a,k*V,xy[k*2],xy[k*2+1],L);
 return {a,n,tri,count,faces:count/3,phases,kind:4,normal:more(Float32Array,'normal',3*a.length/V),color:more(Float32Array,'color',a.length)}
}
function unitDisk(L){
 const cols=44,rows=1100;
 const yy=Array.from({length:rows+1},(_,i)=>{const y=-cos(pi*i/rows);return Math.abs(L*y-Math.round(L*y))<1e-10?Math.round(L*y)/L:y});
 for(let i=-L;i<=L;i++)yy.push(i/L);
 yy.sort((a,b)=>a-b);
 const ys=yy.filter((x,i)=>!i||x-yy[i-1]>1e-10);
 const n=ys.length*(cols+1),a=more(Float64Array,'a',V*Math.max(n,70000));
 let p=0;
 for(const y of ys){
  const r=sqrt(Math.max(0,1-y*y));
  for(let i=0;i<=cols;i++,p+=V)put(a,p,(2*i/cols-1)*r,y,L);
 }
 const edge={n:ys.length*2+1,kind:4};
 edge.a=more(Float64Array,'edge',edge.n*V);
 for(let i=0;i<edge.n;i++){
  const j=i<ys.length?i:i===edge.n-1?0:2*ys.length-1-i,side=i<ys.length||i===edge.n-1?0:cols;
  const o=V*(j*(cols+1)+side);
  for(let k=0;k<8;k++)edge.a[i*V+k]=a[o+k]
 }
 return {cols,rows:ys.length-1,n,a,disk:true,edge,kind:4,faces:2*cols*(ys.length-1),color:more(Float32Array,'color',a.length)}
}
function indexed(cv,g,cam,data,depth,yaw,pitch){
 const {a,n,tri,count,normal:b,color:c}=g;
 if(g.normalU!==g.u||g.normalV!==g.v){
  g.normalU=g.u;g.normalV=g.v;
  b.fill(0,0,n*3);
  for(let j=0;j<count;j+=3){
   const ia=tri[j]*V+8,ib=tri[j+1]*V+8,ic=tri[j+2]*V+8;
   const x=a[ib]-a[ia],y=a[ib+1]-a[ia+1],z=a[ib+2]-a[ia+2],X=a[ic]-a[ia],Y=a[ic+1]-a[ia+1],Z=a[ic+2]-a[ia+2];
   const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X;
   for(let m=0;m<3;m++){const p=tri[j+m]*3;b[p]+=nx;b[p+1]+=ny;b[p+2]+=nz}
  }
  for(let j=0;j<n*3;j+=3){
   const t=1/Math.max(1e-16,hypot(b[j],b[j+1],b[j+2]));
   b[j]*=t;b[j+1]*=t;b[j+2]*=t
  }
 }
 const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);
 for(let i=0,j=0;i<n*V;i+=V,j+=3){
   const x=b[j],y=b[j+1],z=b[j+2],p=x*sy+y*cy;
   let nx=x*cy-y*sy,ny=-(z*cp+p*sp),nz=z*sp-p*cp;
   if(nz<0){nx=-nx;ny=-ny;nz=-nz}
   const rim=(1-nz)**2,lit=clip(-.43*nx-.67*ny+.60*nz);
   const m=shade(a[i],a[i+1]),far=clip(.94+.16*a[i+13],.57,1.14);
   const hot=clip(-.28*nx-.4*ny+.872*nz)**20,s=far*(.28+.58*lit+.39*rim),spec=far*(120*hot+44*rim);
   c[i]=14+swatch[m]*s+spec;c[i+1]=16+swatch[m+1]*s+spec;c[i+2]=32+swatch[m+2]*s+spec
 }
 const w=cv.width,h=cv.height;
 for(let j=0;j<count;j+=3)triangle(a,data,c,depth,w,h,tri[j]*V,tri[j+1]*V,tri[j+2]*V)
}

// Fixed 3D views enclosing both Seahorse parameters, by stretch and lens.
const compareCamera={
 1:[[0.0035368,-0.0055082,-0.0002107,0.5029746],[-0.0181621,0.0403794,-0.0055704,1.5344423]],
 13:[[0.0035324,0.0090814,0.020256,1.7254507],[-0.3888081,-0.0391965,0.0316536,2.2386162]],
 20:[[0.0032738,0.0084348,0.0212539,1.7433989],[-0.7668239,-0.0379244,0.0851868,2.6656123]]
};

const $=id=>document.getElementById(id);
const art=$('art'),plane=$('map'),stage=$('stage'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const views=[[13,-.48,-.17],[13,1.10,.22],[20,.15,.84],[1,.08,.23]];
const samples=[[-.75,0],[0,0],[-1,0],[-.122561166876,.744861766619],[-.745429,.113008],[-1.754877666246,0],[-.739429,.113008]];
const state={plan:false,flatZoom:1,f:window.ppFree?2:0,k:0,L:13,yaw:-.48,pitch:-.17,zoom:1,x:-.75,y:0,j:false,sel:0,run:false,lit:0,compact:true,locate:false,filled:true};
let shape=null,mand=null,marker=null;
function refresh(){
 const {L,x,y,j}=state;
 if(j)shape=julia(L,x,y);
 else{
  if(!mand||mand.L!==L)mand=mandel(L);
  shape=mand;
 }
 marker=j?null:point(x,y,L)
}
const flat=document.createElement('canvas'),pw=plane.width,ph=plane.height,PS=pw/3.02,ox=pw*.5+.71*PS,oy=ph/2;
flat.width=pw;flat.height=ph;
function mapBase(){
 const ctx=flat.getContext('2d'),img=ctx.createImageData(pw,ph),d=img.data;
 for(let j=0;j<ph;j++)for(let i=0;i<pw;i++){
  const x=(i-ox)/PS,y=(oy-j)/PS,k=mainPart(x,y);
  const a=4*(pw*j+i),e=k?0:survives(x,y);
  if(!e){
   const m=tone({kind:k||3},x,y);
   const v=k?.46+.28*Math.max(0,1.13-1.6*hypot(x+(k===1?.12:1),y-.33)):.98;
   d[a]=v*swatch[m];d[a+1]=v*swatch[m+1];d[a+2]=v*swatch[m+2]
  }else{
   const v=clip(Math.log(Math.max(1,e-2))/4.3),b=v*v;
   d[a]=8+v*45+168*b;d[a+1]=14+81*b+59*v;d[a+2]=26+141*v+30*b
  }
  d[a+3]=255;
 }
 ctx.putImageData(img,0,0);
 for(const g of mand.edge){
  ctx.beginPath();
  for(let i=0;i<g.n*V;i+=V)ctx.lineTo(ox+PS*g.a[i],oy-PS*g.a[i+1]);
  ctx.lineWidth=g.kind===3?2.1:3.3;ctx.shadowBlur=10;
  ctx.strokeStyle=ctx.shadowColor=['','#8cffee','#ffe4a0','#f4c1ff'][g.kind];ctx.stroke()
 }
}
function mapFrame(){
 const ctx=plane.getContext('2d');
 ctx.drawImage(flat,0,0);
 beacon(ctx,ox+PS*state.x,oy-PS*state.y,clip(plane.width/plane.clientWidth*5.2,11,26));
}
function fixed(x){return Number(x.toFixed(6)).toString().replace('-','−')}
function captions(){
 const {j,k,L,f,x,y,sel}=state;
 const first=mainPart(x,y),esc=critical(x,y);
 const fill=j&&shape.patch&&state.filled;
 $('subject').textContent=j?(fill?'Filled Julia':'Julia boundary'):'Mandelbrot set';
 $('coord').textContent='c = '+fixed(x)+(Math.abs(y)<.0000005?'':(y>0?' + ':' − ')+fixed(Math.abs(y))+'i');
 $('current').textContent=j?$('coord').textContent:'';
 $('plan').hidden=!j;
 $('plan').textContent=state.plan?'Back to 3D':'Flat';
 $('plan').setAttribute('aria-pressed',state.plan);
 $('art').style.cursor=state.plan?'default':'';
 $('lens').textContent=state.plan?'Flat · '+(f?'Free':'Original')+' in 3D':(f?'Free':'Original')+' · ×'+L;
 $('status').textContent=sel===0?'Contact · −¾':first===1?'Main cardioid':first===2?'Period-two bulb':esc?'Escapes at step '+esc:'No escape in 4,096 steps';
 const paired=sel===4||sel===6;
 $('near').hidden=!paired;
 $('near').textContent=sel===6?'← Back to Seahorse':'Move 0.006 right →';
 $('julia').textContent=j?'← Mandelbrot':'Open Julia';
 $('julView').hidden=!j;
 $('variants').hidden=!shape.patch;
 $('whyBoundary').hidden=!j||!!shape.patch;
 $('whyBoundary').textContent=shape.outside?'Escapes · step '+shape.outside:shape.budget?'Mesh limit':'No cells resolved';
 $('filled').setAttribute('aria-pressed',state.filled);
 $('outline').setAttribute('aria-pressed',!state.filled);
 $('density').hidden=j;
 $('compact').setAttribute('aria-pressed',state.compact);
 $('all').setAttribute('aria-pressed',!state.compact);
 $('locate').setAttribute('aria-pressed',state.locate);
 document.querySelector('.intro').textContent=state.locate?'Pick a spot to move the ring on the sculpture.':'Pick a spot or preset to see its Julia set.';
 const extra=sel===4?'The orbit of 0 escapes on step 603. Move just 0.006 right to find an interior.':sel===6?'Inside the main cardioid, with an attracting fixed point. The fill is an 896-step estimate.':shape.outside?'For this c, the orbit of 0 escapes. The Julia set breaks into separate pieces.':shape.budget?'The mesh exceeded its limit. Showing the Julia boundary.':!shape.patch?'No cells resolved at this scale. Showing the Julia boundary.':!fill?'The boundary alone. Choose Filled to see a sampled interior.':shape.patch.disk?'At c = 0 the filled Julia set is exactly a disk. Its boundary is a circle.':'Filled Julia estimate · 256 steps. Small gaps may be missed. Try Boundary to isolate the edge.';
 $('foot').textContent=j?extra:state.locate?'Only the ring moves. Choose Open Julia to see the boundary for this point.':sel===0?'The two shapes touch at −0.75. Locate only follows a point without changing the sculpture.':'Locate only keeps the whole Mandelbrot sculpture on screen as you choose new points.';
 for(const [key,val] of [['view',state.plan?-1:k],['c',sel]])for(const el of document.querySelectorAll('#fractal [data-'+key+']'))el.setAttribute('aria-pressed',+el.dataset[key]===val);
 mapFrame()
}
let pending=0,idle=0,last=null,flash=0,active=false;
function drawFrame(live=false){
 const w=art.clientWidth,h=art.clientHeight;
 if(!w||!h)return;
 const d=Math.min(3250/Math.max(w,h),live?1:2.4,sqrt((live?410000:1860000)/(w*h)),live?1:Math.max(1.7,devicePixelRatio));
 let W=Math.max(2,Math.round(w*d)),H=Math.max(2,Math.round(h*d));
 const ctx=art.getContext('2d',{alpha:false,willReadFrequently:true});
 // Allocate everything before clearing the previous frame. Retry once with a smaller buffer.
 try{allocate(ctx,W,H)}catch{
   W=Math.max(2,Math.floor(W/2));H=Math.max(2,Math.floor(H/2));
   allocate(ctx,W,H)
 }
 if(art.width!==W||art.height!==H){art.width=W;art.height=H}
 const {f,yaw,pitch,zoom,lit,j}=state;
 sculpture(art,shape,state.plan?-1:f,yaw,pitch,state.plan?state.flatZoom:zoom,marker,live,j?0:lit,state.compact,state.filled);
}
function tick(t){
 pending=0;
 if(state.run){
   const dt=last===null?0:clip((t-last)/1000,0,.09);last=t;
   state.yaw+=dt*.23;
 }
 drawFrame(state.run||active);
 if(state.run)requestDraw()
}
function requestDraw(){
 if(!pending&&!document.hidden)pending=requestAnimationFrame(tick)
}
function transient(){
 active=true;requestDraw();clearTimeout(idle);
 idle=setTimeout(()=>{active=false;requestDraw()},175)
}
function play(flag=!state.run){
 if(flag&&state.plan){state.plan=false;captions()}
 state.run=flag;last=null;
 $('play').querySelector('span').textContent=flag?'Pause':'Play';
 $('play').querySelector('path').setAttribute('d',flag?'M6 4h4v16H6zM14 4h4v16h-4z':'M7 4l12 8-12 8z');
 requestDraw()
}
function mode(k){state.f=k;captions();requestDraw()}
function view(i){
 state.plan=false;
 play(false);
 const [L,yaw,pitch]=views[i],prev=state.L;Object.assign(state,{k:i,L,yaw,pitch,zoom:1,lit:0});
 if(prev!==L)refresh();captions();requestDraw()
}
function reveal(){
 if(stage.classList.contains('wide')||document.fullscreenElement)return;
 const box=stage.getBoundingClientRect();
 if(box.top<0||box.bottom>innerHeight+4)stage.scrollIntoView({block:'start',behavior:'auto'})
}
function showJulia(flag){
 state.plan=false;state.flatZoom=1;state.filled=true;state.j=flag;state.lit=0;state.locate=false;
 remember();refresh();captions();requestDraw();reveal()
}
function select(x,y,sel=-1,follow=true){
 clearTimeout(flash);
 Object.assign(state,{sel,x,y,lit:0,j:!state.locate,filled:true});
 if(state.j)refresh();else{
   marker=point(x,y,state.L);
   const comp=mainPart(x,y);
   if(comp&&sel!==0){state.lit=comp;flash=setTimeout(()=>{state.lit=0;requestDraw()},reduced.matches?2200:1550)}
 }
 remember();captions();requestDraw();if(follow)reveal()
}
function turn(dx,dy){
 if(state.plan)return;
 play(false);state.yaw+=dx;state.pitch=clip(state.pitch+dy,-pi/2,pi/2);transient()
}
function zoom(by){if(state.plan){state.flatZoom=clip(state.flatZoom*by,.52,3.8);transient();return}state.zoom=clip(state.zoom*by,.52,3.8);transient()}
$('play').onclick=()=>play();
$('fit').onclick=()=>{if(state.plan){state.flatZoom=1;requestDraw()}else view(state.k)};
$('plan').onclick=()=>{play(false);state.plan=!state.plan;captions();requestDraw()};
$('zoomIn').onclick=()=>zoom(1.16);
$('zoomOut').onclick=()=>zoom(1/1.16);
$('julia').onclick=()=>showJulia(!state.j);
$('return').onclick=()=>{showJulia(false);$(state.compact?'compact':'all').focus({preventScroll:true})};
$('locate').onclick=()=>{
 state.plan=false;state.locate=!state.locate;
 if(state.j){state.j=false;refresh()}
 remember()
 captions();requestDraw();reveal()
};
for(const id of ['filled','outline'])$(id).onclick=()=>{state.filled=id==='filled';captions();requestDraw()};
for(const id of ['compact','all'])$(id).onclick=()=>{state.compact=id==='compact';captions();requestDraw()};
$('near').onclick=()=>{
 const next=state.sel===4?6:4;
 select(...samples[next],next)
};
for(const el of document.querySelectorAll('#fractal [data-c]'))el.onclick=()=>select(...samples[+el.dataset.c],+el.dataset.c);
for(const el of document.querySelectorAll('#fractal [data-view]'))el.onclick=()=>view(+el.dataset.view);
$('how').onclick=()=>{play(false);$('notes').showModal()};
$('close').onclick=()=>$('notes').close();
controls(art,stage,{redraw:requestDraw,reset:()=>$('fit').click(),play,stop:()=>play(false),turn,zoom});
document.addEventListener('visibilitychange',()=>{
 last=null;
 if(document.hidden){cancelAnimationFrame(pending);pending=0}else requestDraw()
});
plane.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;const b=plane.getBoundingClientRect();
 const x=((e.clientX-b.left)/b.width*pw-ox)/PS,y=(oy-(e.clientY-b.top)/b.height*ph)/PS;
 select(x,y)
});
plane.addEventListener('keydown',e=>{
 if(!(e.key in arrows))return;
 e.preventDefault();const [x,y]=arrows[e.key],k=e.shiftKey?.001:.025;
 select(clip(state.x+x*k,-2.2,.78),clip(state.y+y*k,-1.19,1.19),-1,false)
});
new ResizeObserver(()=>{requestDraw();mapFrame()}).observe(art);
window.addEventListener('pplens',e=>mode(e.detail.free?2:0));
// A gallery link is a visit. Editing c in place must not add a history
// entry for every pointer action or arrow key.
function remember(push=false){
 const {j,sel,x,y,locate,plan,filled,flatZoom}=state;
 const url=new URL(location.href);
 if(j&&sel===4)url.hash='seahorse';
 else if(url.hash==='#seahorse')url.hash='';
 const record={...history.state,parameter:{j,sel,x,y,locate,plan,filled,flatZoom}};
 try{
   if(push)history.pushState(record,'',url);
   else history.replaceState(record,'',url)
 }catch{ /* Local previews can restrict the history API. */ }
}
function preset(seahorse){
 const sel=seahorse?4:0,[x,y]=samples[sel];
 return {j:seahorse,sel,x,y,locate:false,plan:false,filled:true,flatZoom:1}
}
function restore(){
 const seahorse=location.hash==='#seahorse',saved=history.state?.parameter;
 const next=saved&&(saved.j&&saved.sel===4)===seahorse?saved:preset(seahorse);
 if(Object.keys(next).every(k=>state[k]===next[k]))return;
 clearTimeout(flash);
 Object.assign(state,next,{lit:0});
 if(state.plan)play(false);
 refresh();captions();requestDraw()
}
document.addEventListener('click',event=>{
 if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
 const link=event.target.closest('.art-dialog a, .art-nav a');
 if(!link||link.pathname!==location.pathname||link.origin!==location.origin||link.target)return;
 if(link.hash&&link.hash!=='#seahorse')return;
 event.preventDefault();
 const next=preset(link.hash==='#seahorse');
 if(Object.keys(next).some(k=>state[k]!==next[k])){
   remember();
   clearTimeout(flash);
   Object.assign(state,next,{lit:0});
   remember(true);refresh();captions();requestDraw()
 }
 reveal()
});
refresh();mapBase();captions();requestDraw();
restore();
window.addEventListener('popstate',restore);
window.addEventListener('hashchange',restore);

})();
