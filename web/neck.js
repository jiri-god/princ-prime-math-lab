
'use strict';
const $=s=>document.getElementById(s),{PI,sqrt,cos,sin,abs,round,ceil,min,max,hypot}=Math;
const A=1/sqrt(PI),t0=Math.acos(-sqrt(PI)/2)/PI,Z=A*sin(PI*t0)+t0-.5;
const colors=['#48e2cd','#ff956d','#bba1ff','#5bb6ff','#d7e1eb'],names=['Right','Top','Left','Bottom','Center'];
const F=x=>x.toLocaleString('en-US'),dec=(x,d=5)=>x.toFixed(d);
const M=1000000,rad=new Float64Array(M+1),height=new Float64Array(M+1),edge=new Uint8Array(M+1),prime=new Uint8Array(M+1);
prime.fill(1,2);
for(let p=2;p*p<=M;p++)if(prime[p])for(let x=p*p;x<=M;x+=p)prime[x]=0;
function pos(n){
 if(n===1)return {n,m:0,s:0,b:1,e:4,x:0,y:0};
 const m=ceil((sqrt(n)-1)/2),s=2*m,b=(s-1)**2,j=n-b,e=Math.floor((j-1)/s),v=(j-e*s)/s;
 const x=e===0?m:e===1?3*m-j:e===2?-m:j-7*m,y=e===0?j-m:e===1?m:e===2?5*m-j:-m;
 return {n,m,s,b,j,e,v,x,y};
}
function limit(e,v){
 const a=A*cos(PI*v),b=A*sin(PI*v);
 if(e===0)return [abs(a-.5),b+.5-v];
 if(e===1)return [abs(-a-.5+v),-b-.5];
 if(e===2)return [abs(a+.5),b-.5+v];
 return [abs(-a+.5-v),.5-b];
}
let built=0;
function build(to){
 for(let n=built+1;n<=to;n++){
  const u=pos(n),h=sqrt(n),p=2*PI*(h-Math.floor(h));
  edge[n]=u.e;rad[n]=abs(A*cos(p)-u.x/h);height[n]=A*sin(p)-u.y/h;
 }
 built=max(built,to);
}
function pad(el){
 const w=el.clientWidth,h=el.clientHeight,d=min(devicePixelRatio||1,2);
 el.width=round(w*d);el.height=round(h*d);const c=el.getContext('2d');
 c.scale(d,d);c.lineCap='round';return {c,w,h};
}
function line(c,a,b,col,l=1){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=col;c.lineWidth=l;c.stroke()}
function circle(c,a,r,col,stroke=false,l=1){
 c.beginPath();c.arc(...a,r,0,2*PI);if(stroke){c.lineWidth=l;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function txt(c,s,x,y,color='#b5c8dc',align='center',size=12){
 c.font=size+'px system-ui';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)
}
let selected=2,ez=-1,view='all',zoom=1,coord,mapPos,visible=[],pending=false;
function refresh(){if(!pending)requestAnimationFrame(()=>{pending=false;draw()});pending=true}
function select(n,mode){
 selected=max(1,min(M,round(n)));if(mode){view=mode;zoom=1}
 if($('kind').value!=='single' && selected>+$('sample').value)$('sample').value=[100,10000,100000,M].find(v=>v>=selected);
 build(selected);
 if(ez>=0&&edge[selected]!==ez)ez=-1;
 refresh();
}
// The scale is isotropic. The two pole presets use identical spans.
const tRim=Math.acos(-A)/PI, rimRadius=.5-1/PI, rimHeight=A*sin(PI*tRim)+tRim-.5;
const fanMiddle=4*330**2+3*330+1;
const features={
 rim:{r:rimRadius,z:rimHeight,n:160277,name:'High rim',span:.52,note:'Both white circles mark the same ring. The middle point is the neck, about 0.04859 below the rim.'},
 fan:{r:0,z:.5-A,n:fanMiddle,name:'Fan',span:.0035,note:'Pick an offset on ring 330 to measure its direction from the inner pole.'},
 seam:{r:A+.5,z:-.5,n:9900,name:'Outer seam',note:'A vertical side meets the top edge. The tangent turns by 29.43°.'},
 join:{r:A-.5,z:.5,n:10101,name:'Inner seam',note:'The bottom edge meets a vertical side. The tangent turns by 29.43° here too.'},
 pole:{r:0,z:-.5-A,n:9949,name:'Outer pole',note:'Near this smooth pole, height rises by about 0.3622 r².'},
 tip:{r:0,z:.5-A,n:10148,name:'Inner pole',note:'Height rises by about 4.6661 r², nearly 12.88 times the rise at the outer pole.'},
 needle:{r:0,z:.5-A,n:430,name:'Needle',note:'The dots just below the pole follow m(4m + 3). Switch to Primes to remove this thread.'}
};
function gotoMode(k){
 ez=-1;
 if(features[k]){
  $('sample').value=String(M);$('kind').value='all';$('points').checked=true;$('limit').checked=true;
  select(features[k].n,k);
 }else if(k==='neck'){if(+$('sample').value<10000)$('sample').value='10000';select(2213,k)}
 else if(k==='inner'){select(281,k)}
 else select(selected,k);
}
function inspector(u,l){
 const {m,s,b,e,n,x,y,j,v}=u,col=colors[e];
 $('type').textContent=prime[n]?'Prime':n===1?'Center':'Composite';
 if(document.activeElement!==$('number'))$('number').value=n;
 $('ring').min=m?b+1:1;$('ring').max=m?min(M,b+4*s):1;$('ring').value=n;$('ring').disabled=!m;
 $('which').textContent='m = '+m;
 const edgeLabel=document.createElement('b');
 edgeLabel.style.color=col;
 edgeLabel.textContent=names[e]+(m?' edge':'');
 $('readout').replaceChildren(edgeLabel,' \u00a0 U('+F(n)+') = ('+x+', '+y+')');
 $('r').textContent=dec(rad[n]);$('z').textContent=dec(height[n]);$('lr').textContent=l?dec(l[0]):'—';$('lz').textContent=l?dec(l[1]):'—';
 const side=e===0||e===2,t=e===0?1-v:v;
 let st=n===1?'The 3D point nearest 1 is 793, at distance <b>0.35295</b>. The spiral starts at the center.':
 n===2?'<b>2 stands apart.</b> Its radius is about 1.191. Even the widest part of the limiting surface reaches only 1.064.':
 side?('Down this edge, t = '+dec(t,4)+'. The limit lies on the '+(t>t0?'inner':'outer')+' surface.'):
 e===3?'The bottom edge closes the inner surface.':'The top edge forms the lower arc of the outer surface.';
 if(view==='neck')st='<b>Distance to neck '+dec(hypot(rad[n],height[n]-Z),7)+'</b> · t = '+(side?dec(t,6):'—')+'.';
 if(n===4)st='The shortest distance from 4 to either limiting surface is <b>0.38117</b>.';
 if(n===5)st='The nearest prime in 3D is 263, at distance <b>0.33352</b> from 5.';
 if(l&&n!==2)st+=' At the same fraction along the edge, the profile differs by <b>'+dec(hypot(rad[n]-l[0],height[n]-l[1]))+'</b>.';
 $('story').innerHTML=st;
 const {c,w,h}=pad($('map')),r=min(h*.38,w*.266),cx=w/2,cy=h/2;
 mapPos={cx,cy,r,u};
 const coords=(x,y)=>[cx+r*x,cy-r*y];
 const corners=[[1,-1],[1,1],[-1,1],[-1,-1]];
 for(let k=1;k<=min(6,m-1);k++){
  let t=k/(min(6,m-1)+1);
  c.strokeStyle='#253849';c.lineWidth=1;c.strokeRect(cx-r*t,cy-r*t,2*r*t,2*r*t);
 }
 for(let i=0;i<4;i++){
  const a=corners[i],b1=corners[(i+1)%4],q=coords(...a),d=coords(...b1),v1=[(d[0]-q[0])/(2*r),(d[1]-q[1])/(2*r)];
  c.globalAlpha=e===i?1:.66;line(c,q,d,colors[i],e===i?3:1.75);
  const mid=coords((a[0]+b1[0])/2,(a[1]+b1[1])/2);
  for(const sgn of [-1,1])line(c,[mid[0]+4*v1[0],mid[1]+4*v1[1]],[mid[0]-3*v1[0]-sgn*4*v1[1],mid[1]-3*v1[1]+sgn*4*v1[0]],colors[i],2);
  c.globalAlpha=1;
  if(m)txt(c,F(b+(i+1)*s),d[0]+b1[0]*10,d[1],colors[i],b1[0]>0?'left':'right',11)
 }
 if(m){
  txt(c,'1',cx,cy,'#8ba0b5');
  for(const sign of [-1,1])circle(c,coords(sign,1-2*t0),3,'#e1edf9',true,1.3);
 }
 const dot=m?coords(x/m,y/m):[cx,cy];
 circle(c,dot,7,'#0b1521');circle(c,dot,4.4,'#ffdc88');circle(c,dot,8,'#ffdc88',true,1.2)
}
function draw(){
 const single=$('kind').value==='single',onlyprime=$('kind').value==='prime',u=pos(selected);
 const from=single&&u.m?u.b+1:1,stop=single?min(M,u.b+4*u.s):+$('sample').value;
 build(max(stop,selected));
 const lim=u.m?limit(u.e,u.v):null;
 $('sample').disabled=single;
 for(const b of document.querySelectorAll('[data-mode]')){b.classList.toggle('on',view===b.dataset.mode);b.setAttribute('aria-pressed',String(view===b.dataset.mode))}
 for(const b of $('edges').children)b.setAttribute('aria-pressed',String(+b.dataset.e===ez));
 inspector(u,lim);
 const {c,w,h}=pad($('cut')),compact=w<460;
 const detail=features[view],offset=view==='rim'?0:detail?.r||0;
 $('feature-note').hidden=!detail;
 $('feature-note').textContent=detail?(view==='needle'&&onlyprime?'None of the 482 integers in the narrow cylinder are prime. The composite needle is hidden.':detail.note)+' Equal scale on both axes.':'';
 $('fan-picks').hidden=view!=='fan';
 if(view==='fan'){
  for(const b of $('fan-picks').children)b.setAttribute('aria-pressed',String(selected===fanMiddle+Number(b.dataset.offset)));
  if(abs(selected-fanMiddle)<=2&&selected<=fanMiddle){
   const angle=Math.atan2(rad[selected],detail.z-height[selected])*180/PI;
   $('feature-note').textContent='Ring 330 · j = '+(selected-fanMiddle)+' · '+F(selected)+(prime[selected]?' is prime.':' is composite.')+' Angle from straight down '+dec(angle,6)+'°.'+(onlyprime&&!prime[selected]?' Select All integers to show it.':'');
  }
 }
 const mid=detail?detail.z:view==='neck'?Z:view==='inner'?.263:-.09;
 const base=min((w-26)/2.53,(h-(compact?58:42))/2.18);
 const span=detail?.span||(view==='needle'?.055:.19);
 const scale=(detail?min(w/span,(h-48)/span):view==='all'?base:view==='inner'?min(w/.91,(h-60)/.805):min(w/.25,(h-60)/.20))*zoom;
 const cy=h/2+(compact?11:5);
 const origin=w/2-offset*scale;
 const pt=(r,z)=>[origin+r*scale,cy-(z-mid)*scale];
 coord={pt,scale,origin};visible=[];
 const tick=scale<150?.5:scale<340?.25:scale<710?.1:scale<1500?.05:scale<3300?.025:scale<6500?.01:scale<19000?.005:scale<60000?.001:scale<200000?.0005:scale<500000?.00025:.0001;
 for(let i=ceil((offset-w/scale/2)/tick);i<=(offset+w/scale/2)/tick;i++){
  const x=pt(i*tick,0)[0];line(c,[x,0],[x,h],i?'#43627e29':'#7ba1bc60');
 }
 for(let i=ceil((mid-(h-cy)/scale)/tick);i<=(mid+cy/scale)/tick;i++){
  const y=pt(0,i*tick)[1];line(c,[0,y],[w,y],i?'#43627e29':'#7ba1bc60');
  if(y>68&&y<h-15)txt(c,dec(i*tick,tick>=.5?1:tick>=.05?2:tick>=.001?3:5),6,y-8,'#8ba3bb','left',compact?10:11)
 }
 txt(c,'z ↑',w/2+6,13,'#aac1d4','left',11);
 if(!offset)txt(c,'−r',10,h-12,'#8ba3bb','left',11);txt(c,'+r',w-10,h-12,'#8ba3bb','right',11);
 const neck=pt(0,Z);
 if(view==='all'&&zoom===1){
  for(const i of [2,3,5,8,10]){
   if((i===10&&compact)||i>stop||i<from||ez>=0&&edge[i]!==ez||onlyprime&&!prime[i]||!$('points').checked||i===selected)continue;
   const [x,y]=pt(rad[i],height[i]);txt(c,String(i),x,y+12,colors[edge[i]],'center',11)
  }
 }
 if($('points').checked){
  const density=stop-from;
  const step=min(5,max(1,scale/500)),radius=(single||density<200?2.45:density<10005?1.32:.93)*min(1.3,step);
  const seen=new Set(),cols=ceil(w/radius)+1;
  for(let n=from;n<=stop;n++){
   const k=edge[n];if(ez>=0&&k!==ez||onlyprime&&!prime[n])continue;
   const x=origin+rad[n]*scale,y=cy-(height[n]-mid)*scale;
   if(x< -2||x>w+2||y<0||y>h)continue;
   const key=round(x/radius)+cols*round(y/radius);if(seen.has(key))continue;
   seen.add(key);visible.push([x,y,n]);
   c.globalAlpha=single||density<200||n<30?.95:.76;
   circle(c,[x,y],radius,colors[k]);if(!offset)circle(c,[w-x,y],radius,colors[k]);
  }
  c.globalAlpha=1;
 }
 if($('limit').checked){
  for(const k of [0,1,2,3]){
   if(ez>=0&&k!==ez||ez===-1&&k===2)continue;
   for(const sign of [-1,1]){
    c.beginPath();
    for(let i=0;i<=1800;i++){
     if((k===0||k===2)&&i===ceil((k===0?1-t0:t0)*1800))c.lineTo(...neck);
     const [a,b]=limit(k,i/1800);const [x,y]=pt(sign*a,b);if(!i)c.moveTo(x,y);else c.lineTo(x,y)
    }
    c.strokeStyle='#edf9ff';c.lineWidth=compact?1.05:1.35;c.globalAlpha=.95;c.shadowBlur=6;c.shadowColor='#adf8fd88';c.stroke();c.shadowBlur=0;c.globalAlpha=1
   }
  }
  if(ez===-1||ez===0||ez===2){
   circle(c,neck,4,'#fff');circle(c,neck,9,'#f1f8ff90',true);
   if(!detail&&view!=='neck'&&neck[1]>40){
    const len=compact?22:38;
    line(c,[neck[0]-4,neck[1]-8],[neck[0]-len,neck[1]-34],'#b3cde4');
    txt(c,'Neck',neck[0]-len-5,neck[1]-34,'#dcebf6','right',compact?11:13);
   }
  }
 }
 const [px,py]=pt(rad[selected],height[selected]);
 if(detail&&$('limit').checked){
  const center=pt(detail.r,detail.z);
  if(view==='rim'){
   const twin=pt(-rimRadius,rimHeight);circle(c,twin,3,'#fff');circle(c,twin,7,'#ebffffad',true,1.3);
   if(zoom<=1){txt(c,'Rim',center[0],center[1]+27,'#ddf8fa');txt(c,'Rim',twin[0],twin[1]+27,'#ddf8fa');txt(c,'Neck',neck[0],neck[1]+24,'#ddf8fa')}
  }
  if(view==='fan'&&(!onlyprime||prime[selected])){
   line(c,center,[px,py],'#ffdd8a',1.8);
   c.setLineDash([4,5]);line(c,center,[center[0],h],'#ffdd8a88');c.setLineDash([]);
  }
  circle(c,center,3,'#fff');circle(c,center,7,'#ebffffad',true,1.3);
 }
 const hidden=onlyprime&&!prime[selected];
 const here=!hidden&&px>=4&&px<=w-4&&py>6&&py<h-6;
 if(!hidden)for(const sign of [-1,1]){
  const p=pt(sign*rad[selected],height[selected]);
  if(lim&&$('limit').checked){
   const q=pt(sign*lim[0],lim[1]);
   if(here){c.setLineDash([3,5]);line(c,p,q,'#ffdb8d9f',1.25);c.setLineDash([])}
   circle(c,q,5,'#ffda88',true,2);
  }
  circle(c,p,5,'#07101a');circle(c,p,3.8,'#ffdc88');circle(c,p,8.2,'#ffdc88',true,1.35)
 }
 if(here){
  const s='n = '+F(selected),lx=px>w-90?px-12:px+11,ly=py>h-34 || view==='rim' || (view==='neck' && selected>100000)?py-17:py+17;
  c.fillStyle='#06101ad9';c.fillRect(lx-(px>w-90?s.length*7+6:4),ly-9,s.length*7+10,18);c.shadowBlur=5;c.shadowColor='#000';txt(c,s,lx,ly,'#ffe19f',px>w-90?'right':'left',compact?11:13);c.shadowBlur=0;
 }
 if(view==='neck'&&$('limit').checked&&(ez===-1||ez===0||ez===2))circle(c,neck,3,'white');
 $('frameHint').innerHTML=detail?'<b>'+detail.name+'</b>r '+dec(detail.r,4)+' · z '+dec(detail.z,4):view==='neck'?'<b>Neck</b>z₀ ≈ 0.608044':view==='inner'?'<b>Inner surface</b>':('<b>Vertical profile</b>±r, z');
 $('mag').textContent=dec(scale/base,scale/base>=10?0:1)+'×';
 $('notice').textContent=hidden?'Your number is composite or 1. Choose All integers to show it.':!here?'The gold point is off screen. Choose Full view to see it.':
 selected>stop||onlyprime&&!prime[selected]||ez>=0&&u.e!==ez?'The selected number is shown in gold outside the active filter.':
 !$('limit').checked?'The gold dot marks the selected number. Turn on Limit to see its limiting position.':
 view==='neck'&&(ez===-1||ez===0||ez===2)?'The white point marks the neck. Each pair of mirror images represents one number.':
 'The gold dot marks your number. The open ring marks its limit. Select a point or an edge.';
}
for(const k of [-1,0,1,2,3]){
 const b=document.createElement('button');b.dataset.e=k;b.className='edge';b.style.setProperty('--edge',k<0?'#d7e5ef':colors[k]);b.textContent=k<0?'All':names[k];
 b.onclick=()=>{ez=ez===k?-1:k;refresh()};$('edges').append(b);
}
$('fan-picks').onclick=e=>{if(e.target.dataset.offset)select(fanMiddle+Number(e.target.dataset.offset))};
$('features').onclick=$('modes').onclick=e=>{if(e.target.dataset.mode)gotoMode(e.target.dataset.mode)};
$('search').onsubmit=e=>{e.preventDefault();$('number').blur();select(+$('number').value,view==='needle'?'needle':'all')};
$('ring').oninput=e=>select(+e.target.value);
$('prev').onclick=()=>select(selected-1);$('next').onclick=()=>select(selected+1);
$('outer').onclick=()=>select(248,'all');
$('inside').onclick=()=>select(281,'inner');
$('two').onclick=()=>select(2,'all');
for(const id of ['sample','kind','limit','points'])$(id).onchange=refresh;
$('plus').onclick=()=>{zoom=min(view==='neck'?320:6,zoom*1.6);refresh()};$('minus').onclick=()=>{zoom=max(.5,zoom/1.6);refresh()};
$('cut').onclick=ev=>{
 const w=$('cut').clientWidth;
 let chosen=0,d=26**2;
 const a=coord.origin+abs(ev.offsetX-coord.origin);
 for(const [x,y,n] of visible){const q=(x-a)**2+(y-ev.offsetY)**2;if(q<d){chosen=n;d=q}}
 if(chosen)select(chosen);
};
$('map').onclick=ev=>{
 const {cx,cy,r,u}=mapPos;
 if(!u.m)return;
 const x=(ev.offsetX-cx)/r,y=(cy-ev.offsetY)/r;
 if(max(abs(x),abs(y))<.2)return select(1,'all');
 const k=abs(x)>abs(y)?(x>0?0:2):y>0?1:3;
 const f=max(0,min(1,([y,-x,-y,x][k]+1)/2));
 select(u.b+k*u.s+max(1,round(u.s*f)));
};
$('cases').onclick=e=>{
 const n=+e.target.dataset.n;if(!n)return;
 ez=-1;$('points').checked=true;$('limit').checked=true;$('sample').value=String(M);$('kind').value=n===5||n===966439?'prime':'all';
 select(n,n>5?'neck':'all');if(n>5)zoom=125;
 $('modes').scrollIntoView({block:'start'});
};
if(location.protocol==='file:'){
 for(const a of document.querySelectorAll('a[href^="/"]')){
   const path=a.getAttribute('href').slice(1);
   a.setAttribute('href',path.startsWith('#')?'index.html'+path:path);
 }
}
// Text links work both in the offline folder and on the public site.
function openDetail(){
 const key=location.hash.slice(1);
 if(!key.startsWith('view-'))return;
 const control=$(key);
 if(!control||!control.dataset.mode)return;
 $('kind').value='all';$('points').checked=true;$('limit').checked=true;
 gotoMode(control.dataset.mode);
 requestAnimationFrame(()=>{$('modes').scrollIntoView({block:'start'});control.focus({preventScroll:true})});
}
for(const a of document.querySelectorAll('a[href^="#view-"]')){
 a.addEventListener('click',e=>{if(location.hash===a.hash&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();openDetail()}});
}
window.addEventListener('hashchange',openDetail);
window.addEventListener('load',openDetail);
new ResizeObserver(refresh).observe($('cut'));window.addEventListener('resize',refresh);refresh();
