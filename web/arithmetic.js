(() => {
'use strict';
const $=id=>document.getElementById(id);
const {PI,atan,tanh,sin,cos,hypot,sqrt,min,max,abs}=Math;
const axes=['X','Y','Z','Q'],colours=['#90e9d8','#d3acff','#ffcd83'];
const f=x=>.5*tanh(x),q=t=>2*atan(t)/PI;
const clamp=(x,a,b)=>max(a,min(x,b));
// Same odd Ulam–Sacks displacement as the original PUSS sheet.
function spiral(n){
 if(n===1)return [0,0];
 const m=Math.floor((Math.floor(sqrt(n-1))+1)/2),d=m*2,j=(d+1)**2-n;
 return j<d?[m-j,-m]:j<2*d?[-m,-m+j-d]:j<3*d?[-m+j-2*d,m]:[m,m-j+3*d];
}
function B(t){
 const v=max(1,abs(t)),r=sqrt(v),n=Math.floor(v),u=v-n;
 const [x,y]=spiral(n),[x1,y1]=spiral(n+1);
 const a=cos(2*PI*r)/sqrt(PI)-(x+u*(x1-x))/r;
 const b=sin(2*PI*r)/sqrt(PI)-(y+u*(y1-y))/r;
 const len=hypot(a,b),d=clamp(t,-1,1);
 return len?[d*a*(a*cos(v)+b*sin(v))/len,d*a*(b*cos(v)-a*sin(v))/len,d*b]:[0,0,0];
}
function J([t,a,b,c]){
 const [x,y,z]=B(t);
 return [x+f(b),y+f(c),z-f(a),q(t)];
}
function product([t,a,b,c],[u,d,e,g]){
 return [t*u-a*d-b*e-c*g,t*d+a*u+b*g-c*e,t*e-a*g+b*u+c*d,t*g+a*e-b*d+c*u];
}
function calc(x,y,op,side){
 if(op==='+'||op==='−')return x.map((v,i)=>op==='+'?v+y[i]:v-y[i]);
 if(op==='×')return product(x,y);
 const scale=max(...y.map(abs));
 if(!scale)return null;
 const u=y.map(v=>v/scale),norm=u.reduce((s,v)=>s+v*v,0);
 const inv=u.map((v,i)=>(i?-v:v)/norm);
 const dividend=x.map(v=>v/scale);
 return side==='right'?product(dividend,inv):product(inv,dividend);
}
const fmt=(x,n=4)=>(abs(x)<.5*10**(-n)?0:x).toFixed(n).replace('-','−');
function number(x){
 if(x===0)return '0';
 return String(+x.toPrecision(7)).replaceAll('-','−');
}
function label(vec,rounded=false){
 let str='';
 vec.forEach((v,i)=>{
  if(!v)return;
  str+=str?(v<0?' − ':' + '):v<0?'−':'';
  if(i===0||abs(v)!==1)str+=rounded?number(abs(v)):String(abs(v)).replaceAll('-','−');
  str+=['','i','j','k'][i];
 });
 return str||'0';
}
function put(row,tag,txt){
 const el=document.createElement(tag);el.textContent=txt;row.append(el);return el;
}
const fields=['x','y'].map(i=>[0,1,2,3].map(k=>$(i+k)));
const ops=[...document.querySelectorAll('[data-op]')];
let op='+',dots=[],yaw=-.8,pitch=.55,drag=null;
const ribbon=Array.from({length:1601},(_,i)=>B((i-800)/100));
function display(){
 const values=fields.map(row=>row.map(el=>el.valueAsNumber)),[x,y]=values;
 const side=$('side').value;
 $('verb').textContent=values.some(v=>v.slice(1).some(u=>u!==0))?'Edit':'Try';
 for(const b of ops)b.setAttribute('aria-pressed',b.dataset.op===op);
 document.querySelector('.direction').hidden=op!=='÷';
 const valid=fields.flat().every(el=>el.validity.valid&&(!el.valueAsNumber||abs(el.valueAsNumber)>=1e-12));
 const r=valid?calc(x,y,op,side):null;
 let error='';
 if(!valid)error='Use zero or a magnitude from 10⁻¹² to 1,000 in every field.';
 else if(!r)error='Division by zero has no unique answer. Change the second number.';
 else if(!r.every(v=>Number.isFinite(v)&&abs(v)<=1e6))error='The result is too large to plot. '+(op==='÷'?'Try a larger divisor.':'Try smaller inputs.');
 const vectors=error?[]:[x,y,r];
 dots=vectors.map((v,i)=>({point:J(v),text:label(v,i===2),colour:colours[i],i}));
 const eq=$('equation');
 eq.replaceChildren();$('coords').replaceChildren();$('all').replaceChildren();
 $('error').hidden=!error;$('error').textContent=error;
 const near=vectors.some(v=>v.slice(1).some(u=>abs(u)>4)||abs(v[0])>500);
 $('precision').hidden=!near;
 $('precision').textContent=near?'Near a wall, different inputs can have the same rounded address. Use the original inputs to calculate.':'';
 if(!error){
  const par=v=>v.filter(Boolean).length>1||label(v).startsWith('−')?'('+label(v)+')':label(v);
  const exact=vectors.flat().every(Number.isSafeInteger)&&(op!=='÷'||product(...(side==='right'?[r,y]:[y,r])).every((v,i)=>v===x[i]));
  const title=op==='÷'&&side==='left'?'Left quotient of '+par(x)+' by '+par(y):par(x)+' '+op+' '+par(y);
  eq.append(title+(exact?' = ':' ≈ '));
  put(eq,'strong',label(r,true));
  eq.classList.toggle('long',eq.textContent.length>17);
  axes.forEach((axis,i)=>{
   put(put($('coords'),'span',axis),'b',fmt(dots[2].point[i]));
   const tr=put($('all'),'tr','');put(tr,'th',axis).scope='row';
   dots.forEach(d=>put(tr,'td',fmt(d.point[i],6)));
  });
 }
 draw();drawQ()
}
function choose(a,b,s){
 [a,b].forEach((v,i)=>fields[i].forEach((e,j)=>{e.value=v[j]??0}));
 op=s;$('side').value='right';display()
}
for(const btn of ops)btn.onclick=()=>{op=btn.dataset.op;display()};
for(const node of fields.flat())node.oninput=display;
$('side').onchange=display;
$('swap').onclick=()=>{
 fields[0].forEach((e,i)=>{const a=e.value;e.value=fields[1][i].value;fields[1][i].value=a});
 display()
};
for(const btn of document.querySelectorAll('[data-pair]'))btn.onclick=()=>{
 const [a,b,s]=btn.dataset.pair.split(' ');choose([a],[b],s)
};
$('ij').onclick=()=>choose([0,1],[0,0,1],'×');
$('ji').onclick=()=>choose([0,0,1],[0,1],'×');
$('simple').onclick=()=>{for(const r of fields)for(const e of r.slice(1))e.value=0;display()};
document.querySelector('a[href="#more"]').addEventListener('click',()=>$('more').open=true);
function canvas(id){
 const c=$(id),w=c.clientWidth,h=c.clientHeight,d=min(2,max(1.5,devicePixelRatio));
 const ctx=c.getContext('2d');
 c.width=Math.round(w*d);c.height=Math.round(h*d);
 ctx.setTransform(d,0,0,d,0,0);
 return [ctx,w,h];
}
function line(ctx,p,q,colour,width=1){
 ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.stroke()
}
function point(ctx,x,y,i,size){
 const color=colours[i];
 ctx.save();ctx.translate(x,y);
 ctx.shadowColor=color;ctx.shadowBlur=17;
 ctx.fillStyle=color;ctx.strokeStyle='#09101a';ctx.lineWidth=1.4;
 ctx.beginPath();
 if(i===0)ctx.arc(0,0,size,0,2*PI);
 else if(i===1){ctx.rotate(PI/4);ctx.rect(-size*.88,-size*.88,1.76*size,1.76*size)}
 else for(let j=0;j<8;j++){
   const r=size*(j%2?.61:1.55),a=PI*j/4;
   ctx.lineTo(r*cos(a),r*sin(a))
 }
 ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()
}
function draw(){
 const [ctx,w,h]=canvas('map');
 if(!w||!h)return;
 const cy=cos(yaw),sy=sin(yaw),ct=cos(pitch),st=sin(pitch);
 const proj=([x,y,z])=>[x*cy-y*sy,(x*sy+y*cy)*st-z*ct,(x*sy+y*cy)*ct+z*st];
 const all=ribbon.map(proj),points=dots.map(d=>proj(d.point));
 const box=[...all,...points];
 const x0=min(...box.map(v=>v[0])),x1=max(...box.map(v=>v[0]));
 const y0=min(...box.map(v=>v[1])),y1=max(...box.map(v=>v[1]));
 const s=min((w-46)/(x1-x0),(h-72)/(y1-y0+.54*ct));
 const X=x=>w/2+s*(x-.5*(x0+x1)),Y=y=>h/2+17+s*(y-.5*(y0+y1));
 const fog=ctx.createRadialGradient(w/2,h/2,4,w/2,h/2,.67*max(w,h));
 fog.addColorStop(0,'#1c2744');fog.addColorStop(1,'#080d19');
 ctx.fillStyle=fog;ctx.fillRect(0,0,w,h);
 // Each thread is J(t + ai) for a fixed imaginary part.
 ctx.globalCompositeOperation='lighter';
 for(let j=-24;j<=24;j++){
  const dz=-f(j/40);
  ctx.lineWidth=j===0?1.9:.74;
  ctx.strokeStyle=j===0?'#99b6d086':j===-24?'#86f9da88':j===24?'#cc88ff88':j>0?'#914cdd37':'#45d5b936';
  ctx.beginPath();
  for(let i=0;i<all.length;i++){const [x,y]=all[i];ctx.lineTo(X(x),Y(y-dz*ct))}
  ctx.stroke();
 }
 for(let i=0;i<all.length;i+=8){
  const [x,y,z]=all[i];
  const floor=Y(y+f(.6)*ct),ceil=Y(y-f(.6)*ct);
  const a=clamp(.091+.047*z,.01,.18);
  line(ctx,[X(x),floor],[X(x),ceil],'rgba(186,201,255,'+a+')',.8)
 }
 ctx.globalCompositeOperation='source-over';
 for(let i=0;i<all.length;i+=100){
  const [x,y]=all[i];
  ctx.fillStyle='#c8e3f7';ctx.beginPath();ctx.arc(X(x),Y(y),1.9,0,2*PI);ctx.fill()
 }
 const marks=points.map(([x,y])=>[X(x),Y(y)]),used=[];
 for(const d of dots){
  const [x,y]=marks[d.i],text=d.text.length>7?['x','y','Result'][d.i]:d.text;
  ctx.font='bold '+(w>450?18:15)+'px Georgia, serif';
  const half=ctx.measureText(text).width/2+8;
  const dirs=[[-30,-33],[33,-30],[20,35],[-38,27],[56,0],[-60,0],[6,-61],[-10,60]];
  let best,score=Infinity;
  for(let j=0;j<dirs.length;j++){
    const [dx,dy]=dirs[(j+d.i)%dirs.length],cx=clamp(x+dx,half+5,w-half-5),cy=clamp(y+dy,59,h-17);
    const penalty=used.filter(([u,v,r])=>abs(cx-u)<half+r+4&&abs(cy-v)<32).length*100+marks.filter(([u,v])=>abs(cx-u)<half+12&&abs(cy-v)<26).length*50+j;
    if(penalty<score){score=penalty;best=[cx,cy]}
  }
  const [u,v]=best;
  line(ctx,[x,y],[u,v],d.colour+'bd',1.2);
  ctx.fillStyle='#091122f2';ctx.beginPath();ctx.roundRect(u-half,v-14,half*2,28,8);ctx.fill();
  ctx.fillStyle=d.colour;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,u,v);
  used.push([u,v,half])
 }
 dots.forEach(d=>point(ctx,...marks[d.i],d.i,d.i===2?8:6));
}
function drawQ(){
 const [ctx,w,h]=canvas('ruler');
 const X=v=>49+(v+1)*(w-77)*.5;
 const y=h*.4;
 line(ctx,[X(-1),y],[X(1),y],'#647288');
 ctx.font='italic 20px Georgia';ctx.fillStyle='#eaebfa';ctx.fillText('Q',13,y+6);
 ctx.font='12px system-ui';ctx.textAlign='center';
 for(const x of [-1,-.5,0,.5,1]){
  line(ctx,[X(x),y-6],[X(x),y+6],'#91a0b9');
  if(x%1===0)ctx.fillText(number(x),X(x),y+37)
 }
 const prev=[];
 for(const d of dots){
  const x=X(d.point[3]);
  const Y=[y,y-15,y+15].find(v=>prev.every(([x0,y0])=>abs(x-x0)>13||abs(v-y0)>12))??y;
  if(Y!==y)line(ctx,[x,y],[x,Y],d.colour);
  prev.push([x,Y]);point(ctx,x,Y,d.i,d.i===2?6:5);
 }
}
function turn(a,b){yaw+=a;pitch=clamp(pitch+b,-1.5,1.5);draw()}
$('left').onclick=()=>turn(-.21,0);$('right').onclick=()=>turn(.21,0);
$('home').onclick=()=>{yaw=-.8;pitch=.55;draw()};
const map=$('map');
map.onpointerdown=e=>{
 if(e.button!==0)return;
 map.setPointerCapture(e.pointerId);drag=e
};
map.onpointermove=e=>{
 if(!drag||drag.pointerId!==e.pointerId)return;
 turn((e.clientX-drag.clientX)*.009,(e.clientY-drag.clientY)*.009);drag=e
};
map.onlostpointercapture=()=>{drag=null};
map.onkeydown=e=>{
 const a={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowDown:[0,.12],ArrowUp:[0,-.12]};
 if(Object.hasOwn(a,e.key)){e.preventDefault();turn(...a[e.key])}
 if(e.key==='Home')$('home').click()
};
function volume(){
 const [ctx,w,h]=canvas('slice'),r=+$('radius').value/100,len=tanh(r),span=2*q(r);
 const s=min(h*.43,w*.46),cx=w/2,cy=h*.39;
 function box(size,solid){
  const pts=Array.from({length:8},(_,i)=>{
   const x=(i&1?1:-1)*size/2,y=(i&2?1:-1)*size/2,z=(i&4?1:-1)*size/2;
   return [cx+s*(x+.56*y),cy+s*(z+.29*y-.17*x)]
  });
  if(solid){
   for(const [ids,fill] of [[[2,3,7,6],'#57aab356'],[[1,3,7,5],'#917cf57c'],[[0,1,3,2],'#a0f4e978']]){
    ctx.beginPath();for(const i of ids)ctx.lineTo(...pts[i]);ctx.closePath();ctx.fillStyle=fill;ctx.fill()
   }
  }
  for(let i=0;i<8;i++)for(const j of [1,2,4])if(!(i&j))line(ctx,pts[i],pts[i+j],solid?'#a0eae7':'#71759f',solid?1.5:1)
 }
 ctx.setLineDash([3,5]);box(1,false);ctx.setLineDash([]);box(len,true);
 const left=w*.11,right=w*.89,k=(right-left)*span/4,y=h*.84;
 line(ctx,[left,y],[right,y],'#444d69',4);
 line(ctx,[cx-k,y],[cx+k,y],'#ffc981',5);
 for(const x of [cx-k,cx+k])line(ctx,[x,y-8],[x,y+8],'#ffda82',2);
 ctx.font='14px system-ui';ctx.textAlign='center';ctx.fillStyle='#c9d6e8';
 ctx.fillText('−1',left,y+26);ctx.fillText('1',right,y+26);ctx.fillText('Q',cx,y+26);
 $('rad').textContent='r = '+fmt(r,2);$('radius').setAttribute('aria-valuetext',fmt(r,2));
 $('box-values').replaceChildren();
 for(const [name,value] of [['Side of the cube',len],['Length on Q',span],['4D volume',span*len**3],['Integral of 1',2*r],['Integral of 1 / (1 + t²)',2*atan(r)]]){
  const row=put($('box-values'),'div','');put(row,'dt',name);put(row,'dd',fmt(value,5))
 }
}
$('radius').oninput=volume;
$('calculator').hidden=false;document.querySelector('.volume').hidden=false;
display();volume();
let resize=0;
const observer=new ResizeObserver(()=>{
 if(!resize)resize=requestAnimationFrame(()=>{resize=0;draw();drawQ();volume()});
});
for(const node of [map,$('slice')])observer.observe(node);
})();
