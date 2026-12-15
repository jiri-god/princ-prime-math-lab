"use strict";
const $=id=>document.getElementById(id);
const {PI,cos,sin,atan2,sqrt,min,max,hypot}=Math;
const tau=2*PI;
const units=10n**32n;
const tauUnits=628318530717958647692528676655900n;
const low=210000001n,high=251000000n;
const layers=[
  {name:'I',c:-31950n,color:'#9ae5d8'},
  {name:'II',c:1071880n,color:'#ffbf7f'},
  {name:'III',c:-188106n,color:'#b7a3ff'},
  {name:'IV',c:915724n,color:'#ff95ae'}
];
const primes=[2n,3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n,41n,43n,47n,53n,59n,61n,67n,71n,73n,79n,83n,89n,97n,101n];
const fmt=t=>t.toLocaleString('en-US').replace('-','−');
const signed=c=>c>0?'+'+fmt(c):fmt(c);
const dec=(t,d=3)=>t.toFixed(d).replace('-','−');
const route=k=>Number(k%3n===1n)+2*Number(k%5n===2n);
const base=k=>k*(k+1n);
const factor=(t,limit)=>primes.find(p=>p<=limit&&t%p===0n);
let k=210000008n,selected=route(k),side=-1n;
function modPow(a,e,m){
  let r=1n;
  while(e>0n){
    if(e%2n===1n)r=r*a%m;
    e/=2n;a=a*a%m;
  }
  return r;
}
// Short, bounded search for an illustrative divisor after a compositeness witness.
function findDivisor(t){
  for(const c of [1n,3n]){
    let x=2n,v=2n,product=1n;
    for(let i=1;i<=32768;i++){
      x=(x*x+c)%t;
      v=(v*v+c)%t;v=(v*v+c)%t;
      product=product*(v>x?v-x:x-v)%t;
      if(i%64===0){
        let a=t,b=product;
        while(b>0n){const tmp=b;b=a%b;a=tmp}
        if(a===t)break;
        if(a>1n)return a;
        product=1n
      }
    }
  }
}
function inspect(t){
  const small=factor(t,101n);
  if(small)return {prime:false,div:small};
  let d=t-1n,r=0;
  while(d%2n===0n){d/=2n;r++}
  for(const a of primes.slice(0,12)){
    let x=modPow(a,d,t);
    if(x===1n||x===t-1n)continue;
    for(let i=1;i<r&&x!==t-1n;i++)x=x*x%t;
    if(x!==t-1n){
      for(let f=103n;f<=10001n;f+=2n)if(t%f===0n)return {prime:false,div:f};
      return {prime:false,div:findDivisor(t),witness:a};
    }
  }
  return {prime:true};
}
// Stable phase and corner coordinates throughout the demonstration interval.
function point(k,c,side){
  const delta=c+side,t=base(k)+delta;
  const h=Number(k)+.5,diff=Number(delta)-.25;
  const eps=diff/(h*(1+sqrt(1+diff/(h*h))));
  const root=h+eps;
  const sign=k%2n===1n?1n:-1n,corner=sign*((k+1n)/2n);
  const x=corner-(delta>1n?sign*(delta-1n):0n);
  const y=corner+(delta<1n?sign*(delta-1n):0n);
  const rx=cos(tau*eps)/sqrt(PI)+Number(x)/root;
  const ry=sin(tau*eps)/sqrt(PI)+Number(y)/root;
  const theta=atan2(ry,rx)-Number(t*units%tauUnits)/1e32;
  return {t,x:rx*cos(theta),y:rx*sin(theta),z:-ry,r:rx,theta};
}
function pair(k,c){return [point(k,c,-1n),point(k,c,1n)]}
function geometry(k){
  const points=layers.map(l=>pair(k,l.c));
  const zero=pair(k,0n);
  return {points,zero};
}
function canvas(id){
  const el=$(id),ctx=el.getContext('2d');
  const w=el.clientWidth,h=el.clientHeight,dpr=min(3,window.devicePixelRatio||1);
  el.width=Math.round(w*dpr);el.height=Math.round(h*dpr);ctx.scale(dpr,dpr);
  function line(a,b,color,width=1){
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
  }
  function dot(p,r,color,fill=true,width=1){
    ctx.beginPath();ctx.arc(p.x,p.y,r,0,tau);
    if(fill){ctx.fillStyle=color;ctx.fill()}
    else{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
  }
  function label(p,text,color,font='13px monospace'){
    ctx.fillStyle=color;ctx.font=font;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.strokeStyle='#09101a';ctx.lineWidth=3.5;ctx.strokeText(text,p.x,p.y);ctx.fillText(text,p.x,p.y);
  }
  return {ctx,w,h,line,dot,label}
}
function plotRing(){
  const {ctx,w,h,line,dot,label}=canvas('ring');
  if(!w||!h)return;
  const R=1/sqrt(PI)+(k%2n===1n?.5:-.5);
  const size=min(w,h)/2-27,scale=size/R,center={x:w/2,y:h/2};
  function screen(p){return {x:center.x+scale*p.x,y:center.y-scale*p.y}}
  function chord(ps,color,width){
    const L=screen(ps[0]),P=screen(ps[1]);
    line(L,P,color,width);
    return [L,P];
  }
  let gradient=ctx.createRadialGradient(w/2,h/2,.45*size,w/2,h/2,size*1.08);
  gradient.addColorStop(0,'#1d334400');gradient.addColorStop(.24,'#45738c33');gradient.addColorStop(.88,'#173c5722');gradient.addColorStop(1,'#173c5700');
  dot(center,size*1.08,gradient);
  dot(center,size,'#9cc8f04d',false);
  if($('fan').checked){
    ctx.save();ctx.globalCompositeOperation='lighter';
    for(let i=-96;i<=96;i++){
      if(!i)continue;
      const j=k+BigInt(i*2),l=layers[route(j)],ps=pair(j,l.c);
      const points=chord(ps,l.color+'25',.88);
      for(const p of points)dot(p,1.55,l.color+'ce');
    }
    ctx.restore()
  }
  const {points,zero}=geometry(k),chosen=layers[selected];
  ctx.setLineDash([3,5]);
  dot(center,size*cos(1),'#d0e7f785',false);
  ctx.setLineDash([]);
  const ends=chord(points[selected],'#030a13d9',6);
  ctx.shadowBlur=12;ctx.shadowColor=chosen.color;
  chord(points[selected],chosen.color,2.7);
  ctx.shadowBlur=0;ctx.setLineDash([4,3]);chord(zero,'#ffffffcd',1);ctx.setLineDash([]);
  const dx=ends[1].x-ends[0].x,dy=ends[1].y-ends[0].y;
  const t=((center.x-ends[0].x)*dx+(center.y-ends[0].y)*dy)/(dx*dx+dy*dy);
  const foot={x:ends[0].x+t*dx,y:ends[0].y+t*dy};
  line(center,foot,'#dae9faaf',1);
  dot(foot,3,'#ffffff');dot(center,3,'#ffffff');
  ends.forEach((p,i)=>{
    const dir=atan2(p.y-center.y,p.x-center.x);
    if(i===Number(side>0n))dot(p,11,chosen.color,false,1.2);
    dot(p,6,'#08101b');dot(p,4.6,chosen.color);
    label({x:p.x+18*cos(dir),y:p.y+18*sin(dir)},i?'R':'L',chosen.color,'bold 14px Arial');
  });
  $('parity').textContent=(k%2n===1n?'Odd':'Even')+' k · R ≈ '+dec(R,4);
}
function plotDetail(){
  const {ctx,w,h,line,dot,label}=canvas('detail');
  if(!w||!h)return;
  const {points,zero}=geometry(k);
  const idx=Number(side>0n);
  const ref=zero[idx],all=[...points.map(ps=>ps[idx]),ref];
  const degrees=all.slice(0,4).map(p=>atan2(sin(p.theta-ref.theta),cos(p.theta-ref.theta))*180/PI);
  const mid=(w-54)/2,scale=(mid-34)/Math.max(.1,...degrees.map(Math.abs));
  const tone=layers[selected].color;
  ctx.setLineDash([2,4]);line({x:mid,y:2},{x:mid,y:h-2},'#f0f7ff99');ctx.setLineDash([]);
  for(const [i,l] of layers.entries()){
    const y=h*(i+.5)/4, d=degrees[i],x=mid+scale*d;
    const c=l.color;
    label({x:14,y},l.name,c,'13px Georgia');
    line({x:30,y},{x:w-84,y},'#a1aabc20');
    line({x:mid,y},{x,y},c,i===selected?2:1);
    dot({x,y},3.7,c);
    if(i===selected)dot({x,y},7,c,false,1);
    label({x:w-37,y},(d>0?'+':'')+dec(d,4)+'°',c,'12px monospace');
  }
  $('magnify').textContent=(idx?'Right':'Left')+' endpoint · angle';
  $('side').textContent='Show '+(idx?'left':'right')+' ↔';
  $('angle').textContent='Change from c = 0 · zero at center';
  $('angle').style.color=tone;
}
function plot(){plotRing();plotDetail()}
function render(){
  const a=route(k),c=layers[selected].c,n=base(k)+c;
  $('k').value=fmt(k);$('k').removeAttribute('aria-invalid');$('range').classList.remove('invalid');
  $('prev').disabled=k===low;$('next').disabled=k===high;
  for(const [i,l] of layers.entries()){
    const btn=$('choices').children[i],m=base(k)+l.c;
    const div=factor(m-1n,13n)||factor(m+1n,13n);
    btn.setAttribute('aria-pressed',String(i===selected));
    btn.querySelector('small').textContent=i===a?'✓ Rule’s choice':div?'Factor '+div:'Passes to 13';
  }
  for(const [id,v] of Object.entries(examples))$(id).setAttribute('aria-pressed',String(k===v[0]&&selected===(v[1]??a)));
  $('rule').textContent='k mod 3 = '+k%3n+'  ·  k mod 5 = '+k%5n+'. The rule picks layer '+layers[a].name+'.';
  $('center').textContent='n = '+fmt(n);
  const values=[n-1n,n+1n],checks=values.map(inspect);
  values.forEach((t,i)=>{
    const label=i?'R':'L',info=checks[i],el=$(label+'check');
    $(label).textContent=fmt(t);
    el.classList.toggle('bad',!info.prime);
    el.textContent=info.prime?'Prime':info.div?'Composite · '+fmt(info.div)+' × '+fmt(t/info.div):'Composite · witness base '+info.witness;
  });
  const twin=checks.every(v=>v.prime);
  const gate=values.some(t=>factor(t,13n))?0:values.some(t=>factor(t,101n))?13:101;
  $('result').textContent=twin?'Twin primes':gate===101?'Passes to 101 · not twin primes':gate===13?'Passes to 13 · fails by 101':'Rejected by the sieve to 13';
  $('jump').textContent=$('result').textContent+' ↓';
  $('result').classList.toggle('bad',!twin);
  let html='<span>Divisor</span>'+primes.slice(0,6).map(p=>'<span>'+p+'</span>').join('');
  for(let i=0;i<2;i++){
    html+='<span>'+(i?'R · n + 1':'L · n − 1')+'</span>';
    for(const p of primes.slice(0,6)){
      const r=values[i]%p;
      html+='<span class="'+(r===0n?'bad':'')+'">'+r+'</span>';
    }
  }
  $('remainders').innerHTML=html;
  if(k!==examples.blocked[0]||![a,examples.blocked[1]].includes(selected))$('trialControls').hidden=true;
  $('trialLayer').textContent='k = '+fmt(k)+' · Layer '+layers[selected].name;
  $('trialSwitch').textContent=selected===a?'Sieve hit':'Apply the rule';
  plot();
}
const examples={twin:[210000008n],miss:[210000014n],blocked:[210000008n,1]};
function setK(j,s){
  if(j<low||j>high)return;
  k=j;selected=s??route(k);render()
}
for(const [id,v] of Object.entries(examples))$(id).onclick=()=>setK(...v);
$('tryMiss').onclick=()=>setK(...examples.miss);
$('pick').onsubmit=e=>{
  e.preventDefault();
  const raw=$('k').value.trim();
  const v=/^(?:\d+|\d{3}([,\s])\d{3}\1\d{3})$/.test(raw) ? BigInt(raw.replace(/[,\s]/g,'')) : 0n;
  if(v<low||v>high){
    $('range').classList.add('invalid');$('k').setAttribute('aria-invalid','true');$('k').focus();
  }else setK(v)
};
$('k').onfocus=()=> $('k').select();
$('prev').onclick=()=>setK(k-1n);$('next').onclick=()=>setK(k+1n);
$('auto').onclick=()=>setK(k);
$('trialStart').onclick=()=>{
  $('trialControls').hidden=false;
  $('blocked').click();
};
$('trialSwitch').onclick=()=>$(selected===route(k)?'blocked':'auto').click();
$('fan').onchange=plot;
$('side').onclick=()=>{side=-side;plot()};
for(const [i,l] of layers.entries()){
  const b=document.createElement('button');
  b.innerHTML='<span>'+l.name+'</span><span>'+signed(l.c)+'</span><small></small>';
  b.style.setProperty('--tone',l.color);b.style.setProperty('--shade',l.color+'11');
  b.onclick=()=>setK(k,i);
  $('choices').append(b)
}
const headers=[...document.querySelectorAll('.counts th')].map(t=>t.textContent);
for(const row of document.querySelectorAll('.counts tbody tr')){
  [...row.children].forEach((td,i)=>td.dataset.name=headers[i])
}
render();new ResizeObserver(plot).observe($('ring'));new ResizeObserver(plotDetail).observe($('detail'));

function initSmallSieve(){
  document.querySelector('.small-sieve-demo').hidden=false;
  const input=$('small-k'), rows=$('small-rows'), message=$('small-primality');
  const shifts=[0n,10n,24n,4n];
  const presets=[...document.querySelectorAll('.small-sieve-examples button')];
  // Decimal endpoints from the certificate, in millionths. Never infer a
  // score from the sieve, a factor or a primality flag.
  function readScore(bounds,marks){
    if(!Array.isArray(bounds)||bounds.length!==2||
       !bounds.every(s=>typeof s==='string'&&/^-?[0-2]\.\d{6}$/.test(s)))return null;
    const [lo,hi]=bounds.map(s=>Number(s.replace('.','')));
    if(hi-lo!==1||lo< -100000||hi>2500000||marks.some(m=>lo<=m&&hi>=m))return null;
    return {value:(lo+hi)/2000000,count:marks.filter(m=>lo>m).length};
  }
  function showScores(center){
    const data=window.layerScores?.[center];
    const pair=readScore(data?.a,[920000,1800000]);
    const left=readScore(data?.minus,[800000]);
    const right=readScore(data?.plus,[800000]);
    const ready=pair&&left&&right&&Number.isInteger(data.na)&&Number.isInteger(data.nv)
      &&data.na>=0&&data.nv>data.na&&data.nv<=17277;
    $('small-scores').hidden=!ready;
    $('no-scores').hidden=!!ready;
    if(!ready)return;
    $('small-score-title').textContent='Zeta scores for n = '+fmt(center);
    for(const [id,score,offset] of [['a',pair,0n],['minus',left,-1n],['plus',right,1n]]){
      const row=$('score-'+id);
      if(offset)row.querySelector('b').textContent=fmt(center+offset);
      row.querySelector('span b').textContent=dec(score.value,4);
      row.style.setProperty('--score',score.value);
      row.querySelector('strong').textContent=offset?(score.count?'Prime':'Composite'):
        (score.count===1?'1 prime':score.count+' primes');
    }
    const zeros=n=>fmt(n)+(n===1?' zero':' zeros');
    $('small-cost').textContent='The count uses '+zeros(data.na)+'. Both sides share a longer list of '+zeros(data.nv)+'.';
  }
  function smallestDivisor(n){
    for(let d=2n;d*d<=n;d++)if(n%d===0n)return d;
    return null;
  }
  function addCell(row,tag){
    const cell=document.createElement(tag);
    row.append(cell);
    return cell;
  }
  function draw(){
    const value=input.valueAsNumber;
    if(!Number.isInteger(value)||!input.validity.valid){
      input.setAttribute('aria-invalid','true');
      $('small-error').textContent='Enter a whole number from 3 to 100. Results still show the last valid choice.';
      return;
    }
    input.removeAttribute('aria-invalid');
    $('small-error').textContent='';
    const start=base(BigInt(value));
    $('small-base').textContent='Base center: '+value+' × '+(value+1)+' = '+fmt(start);
    for(const preset of presets)preset.setAttribute('aria-pressed',String(Number(preset.value)===value));
    const nextRows=[];
    for(const [i,shift] of shifts.entries()){
      const center=start+shift;
      const ends=[center-1n,center+1n];
      const blocked=ends.flatMap(n=>{
        const divisor=factor(n,5n);
        return divisor?[fmt(n)+' by '+divisor]:[];
      });
      const row=document.createElement('tr');
      row.style.setProperty('--tone',layers[i].color);
      const layer=addCell(row,'th');
      layer.scope='row';
      layer.textContent=layers[i].name;
      const offset=document.createElement('span');
      offset.textContent='+'+shift;
      layer.append(offset);
      addCell(row,'td').textContent=fmt(center);
      const pair=addCell(row,'td');
      pair.textContent=ends.map(fmt).join(' & ');
      const status=addCell(row,'td');
      if(blocked.length){
        status.textContent='Blocked';
        for(const reason of blocked){
          const detail=document.createElement('span');
          detail.textContent=reason;
          status.append(detail);
        }
      }else{
        row.className='small-pass';
        status.textContent='✓ Pass';
        showScores(center);
        const factors=ends.map(smallestDivisor);
        const check=ends.map((n,j)=>{
          const d=factors[j];
          if(!d)return fmt(n)+' is prime';
          return fmt(n)+' = '+fmt(d)+(d*d===n?'²':' × '+fmt(n/d));
        });
        message.textContent='Layer '+layers[i].name+'. '+check.join(' and ')+'.';
      }
      nextRows.push(row);
    }
    rows.replaceChildren(...nextRows);
  }
  input.addEventListener('input',draw);
  for(const preset of presets)preset.addEventListener('click',()=>{
    input.value=preset.value;
    draw();
  });
  draw();
}
initSmallSieve();
