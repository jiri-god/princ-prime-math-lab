(()=>{
'use strict';
const {pi,tau,sin,cos,hypot,sqrt,atan,clip,mix,mapPoint,raster,controls}=SculptureSurface;
const {allocate,prepare,triangle,halo}=raster();
const SOLID=document.querySelector('[data-forms]').dataset.forms==='solid';
// Source x,y,z and t, the four PUSS coordinates, the chosen lens, then the camera.
const V=14;
const NAMES=SOLID?['cube','sphere']:['triangle','disk','square'];
const scale0=SOLID?12:15;
const depth=y=>S.t0+S.L*y;
const radius=.93;
const bounds=kind=>{
 if(kind==='triangle')return [-radius/2,radius];
 const r=SOLID?1:kind==='square'?radius/Math.SQRT2:radius;
 return [-r,r]
}
const span=(kind,y)=>{
 if(kind==='triangle')return (radius-y)/Math.sqrt(3);
 if(kind==='square')return radius/Math.SQRT2;
 if(kind==='cube')return 1;
 return sqrt(Math.max(0,(kind==='sphere'?1:radius*radius)-y*y))
};
function levels(kind,lo,hi){
 const round=kind==='sphere'||kind==='disk',count=round?Math.max(260,50*S.L):Math.max(150,36*S.L);
 const ys=Array.from({length:count+1},(_,i)=>mix(lo,hi,round?(1-cos(pi*i/count))*.5:i/count));
 for(let i=Math.ceil(depth(lo));i<=depth(hi);i++)ys.push((i-S.t0)/S.L);
 ys.sort((a,b)=>a-b);
 const ret=[];
 for(let y of ys){
  const t=depth(y);
  if(Math.abs(Math.round(t)-t)<1e-10)y=(Math.round(t)-S.t0)/S.L;
  if(!ret.length||y-ret.at(-1)>1e-10)ret.push(y)
 }
 ret[0]=lo;ret[ret.length-1]=hi;return ret
}
function grid(cols,rows,axis){
 const n=(cols+1)*(rows+1);
 return {cols,rows,n,axis,a:new Float64Array(V*n),rgb:new Float32Array(V*n)}
}
function at(y){
 const raw=depth(y),t=Math.abs(Math.round(raw)-raw)<1e-12?Math.round(raw):raw;
 const [x,b,z]=ppB(t);
 return [t,x,b,z,2*atan(t)/pi]
}
function put(a,i,x,y,z,row){
 a[i]=x;a[i+1]=y;a[i+2]=z;
 a[i+3]=row[0];a[i+4]=row[1];a[i+5]=row[2];a[i+6]=row[3];a[i+7]=row[4]
}
// h=z for solids. Exact changes the sigma origin in Shapes.
function mapOne(a,i,free=S.free,exact=S.exact,qC=1,qS=0){
 const t=a[i+3],dx=a[i]-(exact?.5:0),z=a[i+2];
 const B=[a[i+4],a[i+5],a[i+6]];
 const [X,Y,Z]=mapPoint(dx,t,z,B,free);
 a[i+8]=X;a[i+9]=Y*qC+a[i+7]*qS;a[i+10]=Z
}
function projectMesh(g,yaw,pitch){
 const classic=S.roll!==0,rc=cos(S.roll),rs=sin(S.roll);
 const a=g.a,cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);
 for(let i=0;i<g.n*V;i+=V){
  const x=a[i+8],y=a[i+9],z=a[i+10],u=x*sy+y*cy;
  const X=x*cy-y*sy,Y=-z*cp+(classic?u:-u)*sp;
  a[i+11]=rc*X-rs*Y;a[i+12]=rs*X+rc*Y;a[i+13]=z*sp+(classic?u:-u)*cp
 }
}
function ring(g,j,y,row=at(y)){
 const {a,cols,axis}=g,w=span(S.kind,y);
 for(let i=0,p=j*(cols+1)*V;i<=cols;i++,p+=V){
  const u=w*(2*i/cols-1),k=axis;
  let x=u,z=0;
  if(S.kind==='sphere'){
   const ang=i===cols?0:tau*i/cols;
   x=w*cos(ang);z=w*sin(ang)
  }else if(S.kind==='cube'){
   x=k===0?1:k===1?-u:k===2?-1:u;
   z=k===0?u:k===1?1:k===2?-u:-1
  }
  put(a,p,x,y,z,row)
 }
}
function endCap(y,cut=false){
 const w=span(S.kind,y),sphere=S.kind==='sphere',cols=sphere?112:30,rows=sphere?18:30,g=grid(cols,rows,5);
 const row=at(y);g.cut=cut;
 for(let j=0,p=0;j<=rows;j++)for(let i=0;i<=cols;i++,p+=V){
  const theta=i===cols?0:tau*i/cols,r=w*j/rows;
  const x=sphere?r*cos(theta):2*i/cols-1,z=sphere?r*sin(theta):2*j/rows-1;
  put(g.a,p,x,y,z,row)
 }
 return g
}
function model(){
 const {kind}=S,[lo,hi]=bounds(kind),ys=levels(kind,lo,hi),rows=ys.length-1;
 const sides=kind==='cube'?4:1,cols=kind==='sphere'?112:kind==='cube'?30:52;
 const body=Array.from({length:sides},(_,i)=>grid(cols,rows,i));
 for(let j=0;j<=rows;j++){
  const y=ys[j],row=at(y);
  for(const g of body)ring(g,j,y,row)
 }
 const caps=kind==='cube'?[endCap(lo),endCap(hi)]:[];
 return {kind,lo,hi,ys,body,caps,grids:[...body,...caps]}
}
function mapMesh(g){
 const angle=S.q*pi/180,cc=cos(angle),ss=sin(angle);
 for(let i=0;i<g.n*V;i+=V)mapOne(g.a,i,S.free,S.exact,cc,ss)
}
// One fixed enclosing ball per lens and input. Only the direction of view changes on drag.
function enclose(obj){
 let x=0,y=0,z=0,d;
 for(let k=0;k<=25;k++){
  let px=0,py=0,pz=0;d=-1;
  for(const {a,n} of obj.grids){
   const stride=k<25?11*V:V;
   for(let p=0;p<n*V;p+=stride){
    const u=a[p+8],v=a[p+9],w=a[p+10],q=(u-x)**2+(v-y)**2+(w-z)**2;
    if(q>d){d=q;px=u;py=v;pz=w}
   }
  }
  if(k<25){x+=(px-x)/(k+1);y+=(py-y)/(k+1);z+=(pz-z)/(k+1)}
 }
 // Move toward the midpoint of the initial silhouette in the two image axes.
 // The result is a fixed world point, never recomputed on camera motion or a cut.
 const [yaw,pitch]=looks[start[S.kind]],cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);
 let left=Infinity,right=-Infinity,bottom=-Infinity,top=Infinity;
 for(const {a,n} of obj.grids)for(let i=8;i<n*V;i+=V){
  const u=(a[i]-x)*cy-(a[i+1]-y)*sy,v=-(a[i+2]-z)*cp-((a[i]-x)*sy+(a[i+1]-y)*cy)*sp;
  if(u<left)left=u;if(u>right)right=u;if(v<top)top=v;if(v>bottom)bottom=v
 }
 const du=.45*(left+right),dv=.45*(bottom+top);
 x+=du*cy-dv*sp*sy;y+=-du*sy-dv*sp*cy;z-=dv*cp;
 d=0;
 for(const {a,n} of obj.grids)for(let i=8;i<n*V;i+=V){
  const norm=(a[i]-x)**2+(a[i+1]-y)**2+(a[i+2]-z)**2;
  if(norm>d)d=norm
 }
 const a=new Float64Array(V);a.set([x,y,z],8);
 return {n:1,a,r:sqrt(d)}
}
function mapBody(obj){
 for(const g of obj.grids)mapMesh(g);
 obj.center=enclose(obj);
 slice(obj)
}
function slice(obj){
 const y=+S.y;obj.tip=y;
 const q=at(y),i=obj.ys.findIndex(v=>v>=y-1e-10);
 const k=Math.max(0,i<0?obj.ys.length-1:i-1);
 obj.last=k;
 obj.joins=obj.body.map(g=>{
  const h=grid(g.cols,1,g.axis),stride=(h.cols+1)*V;
  h.a.set(g.a.subarray(k*stride,(k+1)*stride));
  ring(h,1,y,q);mapMesh(h);return h
 });
 obj.lid=SOLID&&S.cut?endCap(y,true):null;
 if(obj.lid)mapMesh(obj.lid)
}
const palette=[[68,203,222],[75,242,206],[82,173,248],[154,135,246],[244,123,176],[253,168,103],[253,222,166]];
const colors=new Float32Array(1536);
for(let i=0;i<512;i++){
 const f=i*6/512,q=f|0;
 for(let j=0;j<3;j++)colors[3*i+j]=mix(palette[q][j],palette[q+1][j],f-q)
}
function ink(a,i){
 const tone=SOLID?256-198*a[i+1]+69*a[i]-43*a[i+2]:256-187*a[i+1]+127*a[i];
 return 3*(clip(tone,0,511)|0)
}
function skin(g,cam,b,rows=g.rows){
 const {a,rgb:c,cols}=g,{width:w,height:h,frame,depth}=b,step=(cols+1)*V,s=cam.s;
 const loop=g.axis!==5&&S.kind==='sphere',far0=cam.r;
 for(let y=0,i=0;y<=rows;y++)for(let x=0;x<=cols;x++,i+=V){
  const il=x?i-V:loop?i+V*(cols-1):i,ir=x<cols?i+V:loop?i-V*(cols-1):i;
  const iu=y?i-step:i,id=y<g.rows?i+step:i;
  const X=a[ir+11]-a[il+11],Y=a[ir+12]-a[il+12],Z=(a[ir+13]-a[il+13])*s;
  const q=a[id+11]-a[iu+11],r=a[id+12]-a[iu+12],t=(a[id+13]-a[iu+13])*s;
  let nx=Y*t-Z*r,ny=Z*q-X*t,nz=X*r-Y*q;
  const scale=(nz<0?-1:1)/Math.max(1e-14,sqrt(nx*nx+ny*ny+nz*nz));nx*=scale;ny*=scale;nz*=scale;
  const rim=(1-nz)**2,lit=clip(-.45*nx-.64*ny+.62*nz);
  const m=ink(a,i),z=clip(.86+.39*(a[i+13]-cam.z)/far0,.43,1.20);
  const hot=clip(-.25*nx-.36*ny+.898*nz)**22,shine=z*(.26+.66*lit+.39*rim),spec=z*(108*hot+64*rim);
  if(g.cut){
   c[i]=38+245*shine+spec;c[i+1]=31+175*shine+spec;c[i+2]=36+85*shine+spec
  }else{
   c[i]=13+colors[m]*shine+spec;c[i+1]=15+colors[m+1]*shine+spec;c[i+2]=34+colors[m+2]*shine+spec
  }
  if(y&&x){
   triangle(a,frame.data,c,depth,w,h,i-step-V,i-step,i);
   triangle(a,frame.data,c,depth,w,h,i-step-V,i,i-V)
  }
 }
}
function thread(ctx,b,g,start,step,segments,weight,color,alpha,ghost=0){
 const {a}=g;
 const w=b.width,h=b.height,depth=b.depth;
 ctx.beginPath();let open=false;
 const run=hidden=>{
  for(let n=0,i=start*V;n<segments;n++,i+=step*V){
   const j=i+step*V,x=a[i+11],y=a[i+12],z=a[i+13],X=a[j+11],Y=a[j+12],Z=a[j+13];
   const k=Math.max(1,Math.ceil(Math.max(Math.abs(x-X),Math.abs(y-Y))));
   for(let p=0;p<k;p++){
    const u=(p+.5)/k,col=Math.round(mix(x,X,u)),row=Math.round(mix(y,Y,u));
    const show=col>=0&&col<w&&row>=0&&row<h&&depth[row*w+col]<=mix(z,Z,u)+.013;
    if(hidden===show){open=false;continue}
    if(!open){ctx.moveTo(mix(x,X,p/k),mix(y,Y,p/k));open=true}
    ctx.lineTo(mix(x,X,(p+1)/k),mix(y,Y,(p+1)/k))
   }
  }
 };
 if(ghost){
  run(true);ctx.globalAlpha=ghost;ctx.lineWidth=weight;ctx.strokeStyle=color;ctx.stroke();
  ctx.beginPath();open=false
 }
 run(false);
 if(alpha>.7){
  ctx.globalAlpha=.094;ctx.strokeStyle=color;ctx.lineWidth=weight*4.4;ctx.stroke();
  ctx.globalAlpha=.32;ctx.lineWidth=weight*1.72;ctx.stroke()
 }
 ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.stroke();
 ctx.globalAlpha=1
}
function draw(cv,obj,live=false){
 const c=cv.getContext('2d',{alpha:false,willReadFrequently:true});
 const w=cv.width,h=cv.height,{yaw,pitch,zoom}=S,center=obj.center;
 projectMesh(center,yaw,pitch);
 const s=.466*Math.min(w,h)*zoom/center.r,cam={s,ox:w/2-s*center.a[11],oy:h/2-s*center.a[12],z:center.a[13],r:center.r};
 const b=prepare(c,w,h),it=S.cut;
 function position(g){
  projectMesh(g,yaw,pitch);const a=g.a;
  for(let i=0;i<g.n*V;i+=V){a[i+11]=cam.ox+s*a[i+11];a[i+12]=cam.oy+s*a[i+12]}
 }
 for(const g of obj.body){position(g);skin(g,cam,b,it?obj.last:g.rows)}
 for(const g of it?obj.caps.slice(0,1):obj.caps){position(g);skin(g,cam,b)}
 if(S.trace||it)for(const g of obj.joins){position(g);if(it)skin(g,cam,b)}
 if(obj.lid){position(obj.lid);skin(obj.lid,cam,b)}
 if(!live)halo(b,b.frame.data,w,h);
 c.putImageData(b.frame,0,0);
 const px=clip(Math.min(w,h)/680,.56,2.4);
 c.lineJoin=c.lineCap='round';
 for(const g of obj.body){
  const {cols}=g,rows=it?obj.last:g.rows,stride=cols+1;
  const up=(n,size,color,alpha)=>thread(c,b,g,n,stride,rows,size*px,color,alpha);
  const along=(n,size,color,alpha)=>thread(c,b,g,n*stride,1,cols,size*px,color,alpha);
  if(S.threads){
   for(let k=1;k<16;k++)up(Math.round(k*cols/16),.75,'#eef5ff',.26);
   if(S.kind==='sphere')up(0,.75,'#eef5ff',.26);
  }
  if(S.kind!=='sphere'){
   up(0,1.25,'#efffff',.87);
   if(!SOLID)up(cols,1.25,'#fff5cd',.91);
   along(0,1.35,'#ffd9a1',.88);
   if(!it)along(rows,1.35,'#a4fff9',.88)
  }
  if(S.bands)for(let k=1;k<22;k++){
   const j=Math.round(g.rows*k/22);
   if(j<rows)along(j,.85,'#d7f4ff',.32)
  }
 }
 if(S.trace||it)for(const g of obj.joins){
  thread(c,b,g,g.cols+1,1,g.cols,3.8*px,'#713c15',.72,.38);
  thread(c,b,g,g.cols+1,1,g.cols,2.25*px,'#ffd36b',1,.67);
  thread(c,b,g,g.cols+1,1,g.cols,.85*px,'#ffffdb',1)
 }
 return cam
}
function specimen(){
 const c=$('source').getContext('2d'),d=S.kind,h=S.y,mark=S.cut||S.trace;
 c.clearRect(0,0,640,440);
 c.save();c.lineJoin='round';c.lineCap='round';c.translate(320,220);
 function gradient(a,b,x=0,y=-155,X=45,Y=140){
  const g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g
 }
 const stroke=(color,line=2)=>{c.strokeStyle=color;c.lineWidth=line;c.stroke()};
 const draw=(pts,color,line=2,fill=null)=>{
  c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  stroke(color,line)
 };
 const gold=pts=>{
  c.shadowColor='#ffc766';c.shadowBlur=15;
  draw(pts,'#542c11',10);draw(pts,'#ffc251',6);c.shadowBlur=0;draw(pts,'#fff6ca',2.4)
 };
 if(!SOLID){
  const [a,b]=bounds(d),scale=180/b,off=(a+b)*scale/2;
  const x=span(d,h)*scale,y=off-h*scale;
  c.beginPath();
  if(d==='disk')c.arc(0,0,180,0,tau);
  if(d==='square')c.rect(-180,-180,360,360);
  if(d==='triangle'){const side=span(d,a)*scale;c.moveTo(0,off-b*scale);c.lineTo(side,off-a*scale);c.lineTo(-side,off-a*scale);c.closePath()}
  c.fillStyle=gradient('#76e6d3','#7968d0',-112,-157,80,170);c.fill();
  stroke('#baf8ff',3);
  c.save();c.clip();
  const fill=gradient('#d7eaff56','#0508120a',-105,-145,83,125);
  c.fillStyle=fill;c.fillRect(-220,-220,440,440);
  if(S.cut){c.fillStyle='#060b1dda';c.fillRect(-220,-220,440,220+y)}
  c.restore();
  if(mark)gold([[-x,y],[x,y]])
 }else{
  const cube=d==='cube',s=cube?129:182,ct=cos(.42),st=sin(.42),cp=cos(.38),sp=sin(.38);
  const p=(x,y,z)=>[s*(x*ct-z*st),s*(-y*cp+(x*st+z*ct)*sp)];
  const tint='#adfff7',cm=gradient('#79f8df','#458cb9'),blue=gradient('#8eb2ff','#56499f'),faint='#4d668e';
  if(cube){
   const ring=y=>[p(-1,y,-1),p(1,y,-1),p(1,y,1),p(-1,y,1)];
   const a=ring(-1),b=ring(S.cut?h:1),top=ring(1);
   draw([...top,top[0]],faint);draw([top[0],a[0]],faint);
   draw([top[1],a[1]],faint);draw([top[2],a[2]],faint);draw([top[3],a[3]],faint);
   draw([a[1],a[2],b[2],b[1]],tint,2.4,blue);
   draw([a[2],a[3],b[3],b[2]],tint,2.4,gradient('#82ead9','#8175cf'));
   draw(b,tint,2.4,S.cut?gradient('#ffbd56','#9b6135'):cm);
   const v=ring(h);
   if(mark){c.globalAlpha=.5;draw([v[3],v[0],v[1]],'#ffe0a6',3);c.globalAlpha=1;gold([v[1],v[2],v[3]])}
  }else{
   const ell=(y,k=0,end=2)=>Array.from({length:101},(_,i)=>{
    const a=pi*(k+(end-k)*i/100),r=s*sqrt(Math.max(0,1-y*y));
    return [r*cos(a),-s*y*cp+r*sp*sin(a)]
   });
   // Orthographic sphere. Test the front hemisphere before shading the revealed cap.
   const img=c.createImageData(640,440),pixels=img.data;
   for(let j=35;j<405;j++)for(let i=135;i<505;i++){
    const u=(i+.5-320)/s,v=(j+.5-220)/s,R=1-u*u-v*v;
    if(R<0)continue;
    const front=sqrt(R),Y=-v*cp+front*sp,remainder=Y-h;
    const k=4*(640*j+i);
    if(S.cut&&remainder>0){
     if(remainder>2*sp*front){
      pixels[k]=60;pixels[k+1]=80;pixels[k+2]=111;pixels[k+3]=65;continue
     }
     pixels[k]=245-48*v;pixels[k+1]=182-60*v;pixels[k+2]=82-65*v;
    }else{
     const k1=clip(.48+.62*Y-.18*u),light=clip(-.35*u-.48*v+.76*front);
     const shine=clip(-.36*u-.45*v+.818*front)**24,spec=95*shine+30*(1-front)**2;
     pixels[k]=87+spec+42*(1-k1);
     pixels[k+1]=89+63*light+75*k1+spec;
     pixels[k+2]=157+54*light+32*k1+spec
    }
    pixels[k+3]=255
   }
   c.putImageData(img,0,0);
   c.beginPath();c.arc(0,0,s,0,tau);stroke(S.cut?faint:tint,2.4);
   if(mark){c.globalAlpha=.5;draw(ell(h,1,2),'#fff3ce',3);c.globalAlpha=1;gold(ell(h,0,1))}
  }
 }
 c.restore()
}
const $=id=>document.getElementById(id);
const art=$('art'),stage=$('stage');
const looks=[[-.48,-.17],[.36,.71],[1.35,.20],[-1.60,-.57],[-2.12,.48]];
const start={triangle:0,disk:2,square:1,cube:0,sphere:2};
const slug=()=>NAMES.includes(location.hash.slice(1))?location.hash.slice(1):NAMES[0];
const S={kind:slug(),free:window.ppFree,exact:false,t0:0,L:scale0,q:0,zoom:1,roll:0,skin:0,bands:false,threads:false,cut:false,trace:false,y:.15,run:false};
let obj=null,raf=0,last=null,active=false,timer=0,dirty=0;
function pressed(button,on){button.setAttribute('aria-pressed',String(!!on))}
function renderLabel(){
 const lens=S.free?'Free':'Original',short=S.exact?'Exact':'×'+S.L+(S.t0?' · t₀ '+S.t0:'');
 $('lens').textContent=lens+' · '+short;
 $('name').textContent=S.kind[0].toUpperCase()+S.kind.slice(1);
 $('formula').textContent=(S.exact?'σ = x':'σ = ½ + x');
 $('hint').textContent=S.free?'Free twists the same samples by height and distance. Switch to Original to see their PUSS coordinates.':SOLID?'Original maps the surface into PUSS. Turn the 4D angle toward 90° to bring the fourth coordinate into view.':'Original maps the filled figure into PUSS. Exact starts at σ = x. Unit centres it at ½ + x.';
 $('lambda').value=S.L;$('L').textContent='λ = '+S.L;
 $('y').textContent='y = '+S.y.toFixed(3).replace('-','−');
 if(SOLID){
  $('offset').value=S.t0;$('T').textContent='t₀ = '+S.t0.toFixed(1).replace('-','−');
  $('angle').value=S.q;$('Q').textContent=S.q+'°';
 }else pressed($('exact'),S.exact);
 $('height').setAttribute('aria-valuetext',$('y').textContent);
 pressed($('unit'),S.L===1&&!S.exact&&!S.t0);pressed($('large'),S.L===scale0&&!S.t0);
 for(const id of ['cut','trace'])pressed($(id),S[id]);
 for(const key of ['kind','look','skin'])for(const el of document.querySelectorAll('#fold [data-'+key+']'))pressed(el,''+S[key]===el.dataset[key]);
 $('play').querySelector('span').textContent=S.run?'Pause':'Play';
 $('play').querySelector('path').setAttribute('d',S.run?'M6 4h4v16H6zM14 4h4v16h-4z':'M7 4l12 8-12 8z')
}
function refresh(level=0){
 dirty=Math.max(dirty,level);renderLabel();
 if(level>=1)specimen();
 request()
}
function drawFrame(live=false){
 if(dirty>=3)obj=model();
 if(dirty>=2)mapBody(obj);
 else if(dirty===1)slice(obj);
 dirty=0;
 const w=art.clientWidth,h=art.clientHeight;
 if(!w||!h)return;
 const d=Math.min(3250/Math.max(w,h),live?1:2.4,sqrt((live?395000:1920000)/(w*h)),live?1:Math.max(1.7,devicePixelRatio));
 let W=Math.max(2,Math.round(w*d)),H=Math.max(2,Math.round(h*d));
 const ctx=art.getContext('2d',{alpha:false,willReadFrequently:true});
 try{allocate(ctx,W,H)}catch{
  W=Math.max(2,Math.floor(W/2));H=Math.max(2,Math.floor(H/2));allocate(ctx,W,H)
 }
 if(art.width!==W||art.height!==H){art.width=W;art.height=H}
 draw(art,obj,live)
}
function tick(t){
 raf=0;if(!obj&&!dirty)return;
 if(S.run){const dt=last===null?0:clip((t-last)/1000,0,.09);S.yaw+=dt*.23;last=t}
 drawFrame(active||S.run);
 if(S.run)request()
}
function request(){if(!raf&&!document.hidden)raf=requestAnimationFrame(tick)}
function transient(){
 active=true;request();clearTimeout(timer);timer=setTimeout(()=>{active=false;request()},170)
}
function stop(){if(S.run){S.run=false;last=null;renderLabel()}}
function play(){S.run=!S.run;last=null;S.look=-1;refresh()}
function turn(x,y){stop();S.yaw+=x;S.pitch=clip(S.pitch+y,-pi/2,pi/2);if(S.look!==-1){S.look=-1;renderLabel()}transient()}
function zoom(f){S.zoom=clip(S.zoom*f,.48,4.4);transient()}
function skinChoice(num){S.skin=num;S.threads=num===1;S.bands=num===2}
function look(i){
 stop();
 [S.yaw,S.pitch]=looks[i];S.look=i;S.zoom=1;
 S.roll=i===4?.47:0;
 if(SOLID){if(i===4)S.q=60;else if(S.classic&&S.q===60)S.q=0;S.classic=i===4}
 skinChoice(i===1?1:i===2?2:0)
}
function setSlice(){
 const [a,b]=bounds(S.kind);S.y=mix(a,b,+$('height').value/1000)
}
function home(kind=slug()){
 Object.assign(S,{kind,L:scale0,exact:false,t0:0,q:0,trace:false,cut:false});
 $('height').value=580;setSlice();look(start[kind]);refresh(3)
}
function changeShape(key){
 if(location.hash!=='#'+key)try{history.replaceState(null,'','#'+key)}catch{try{location.hash=key}catch{}}
 home(key)
}
for(const el of document.querySelectorAll('#fold [data-kind]'))el.onclick=()=>changeShape(el.dataset.kind);
for(const el of document.querySelectorAll('#fold [data-look]'))el.onclick=()=>{look(+el.dataset.look);refresh(SOLID?2:0)};
for(const el of document.querySelectorAll('#fold [data-skin]'))el.onclick=()=>{skinChoice(+el.dataset.skin);refresh()};
$('play').onclick=play;$('home').onclick=()=>home(S.kind);
$('minus').onclick=()=>zoom(1/1.16);$('plus').onclick=()=>zoom(1.16);
$('height').oninput=()=>{S.trace=true;setSlice();refresh(1);transient()};
$('trace').onclick=()=>{S.trace=!S.trace;if(!S.trace)S.cut=false;refresh(1)};
$('cut').onclick=()=>{S.cut=!S.cut;if(S.cut)S.trace=true;refresh(1)};
$('lambda').oninput=e=>{S.L=+e.target.value;S.exact=false;refresh(3);transient()};
if(SOLID){
 $('offset').oninput=e=>{S.t0=+e.target.value;refresh(3);transient()};
 $('angle').oninput=e=>{S.q=+e.target.value;refresh(2);transient()}
}else $('exact').onclick=()=>{S.L=1;S.exact=true;refresh(3)};
for(const el of ['large','unit'])$(el).onclick=()=>{S.L=el==='unit'?1:scale0;S.t0=0;S.exact=false;refresh(3)};
$('how').onclick=()=>{stop();$('notes').showModal();refresh()};
$('close').onclick=()=>$('notes').close();
controls(art,stage,{redraw:request,reset:()=>home(S.kind),play,stop,turn,zoom});
document.addEventListener('visibilitychange',()=>{
 last=null;if(document.hidden){cancelAnimationFrame(raf);raf=0}else request()
});
window.addEventListener('pplens',e=>{S.free=!!e.detail.free;refresh(2)});
function fromLocation(){if(slug()!==S.kind)home(slug())}
window.addEventListener('popstate',fromLocation);
window.addEventListener('hashchange',fromLocation);
new ResizeObserver(request).observe(art);
home();

})();
