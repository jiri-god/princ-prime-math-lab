(() => {
'use strict';

// The fan on the opening number line grows into the folded source.
// A camera rotation never changes the source coordinates.
function freeBloom(r,angle,z,s){
  const u=2.35*r*cos(angle),v=6*r*sin(angle);
  const a=cos(s.yaw),b=sin(s.yaw),ct=cos(s.tilt*rad),st=sin(s.tilt*rad);
  const B=ppB(v);
  function project(h){
    const [X,Y,Z]=ppXYZ(u,v,h,B);
    const x=X*a-Y*b,y=X*b+Y*a;
    return [x/3.45,(-y*st-Z*ct)/3.45,(-y*ct+Z*st)/3.45];
  }
  const foot=project(0), tip=z?project(z):foot;
  let arc;
  if(s.silk&&z){
    const count=Math.ceil(z*8);
    arc=[];
    for(let i=1;i<count;i++)arc.push(project(z*i/count))
  }
  return {x:tip[0],y:tip[1],base:foot[1],baseX:foot[0],depth:tip[2],arc};
}

function motion(finalPrime,goldPrime=null) {
  const {PI,cos,sin,min,max,log,pow,round,floor}=Math;
  const tau=2*PI,step=7*tau/44,slip=1-step,rad=PI/180;
  const clamp=(x,a,b)=>max(a,min(x,b)),mix=(a,b,t)=>a+(b-a)*t;
  function smooth(a,b,t){
    const u=clamp((t-a)/(b-a),0,1);
    return u*u*u*(10+u*(6*u-15))
  }
  function ramp(a,b,t){
    if(t<=a)return 0;
    if(t>=b)return t-(a+b)/2;
    const u=(t-a)/(b-a);return (b-a)*u**4*(2.5+u*(-3+u))
  }
  function ease(a,b,t,d=.20){
    if(t<=a)return 0;
    if(t>=b)return 1;
    const w=(b-a)*d;
    return (ramp(a,a+w,t)-ramp(b-w,b,t))/(b-a-w)
  }
  function limitAt(t){
    if(t>=26.9)return finalPrime+.5;
    if(t>22)return 7919.5*((finalPrime+.5)/7919.5)**ease(22,26.9,t,.22);
    return t>=12?7919.5:8.6*(7919.5/8.6)**ease(3.5,12,t)
  }
  function birth(p){
    if(p<=7)return ({2:-1,3:.2,5:.6,7:1})[p];
    let lo=p<=7919?3.5:22,hi=p<=7919?12:26.9;
    for(let i=0;i<42;i++){
      const m=(lo+hi)/2;
      if(limitAt(m)>=p)hi=m;else lo=m
    }
    return hi
  }
  function sieve(){
    const crossed=new Uint8Array(finalPrime+1),values=[];
    for(let p=2;p<=finalPrime;p++)if(!crossed[p]){
      for(let j=p*p;j<=finalPrime;j+=p)crossed[j]=1;
      const prev=values.at(-1)?.p,gap=prev?p-prev:null;
      const band=!prev?0:gap<=2?1:gap<=4?2:gap<=6?3:gap<=10?4:gap<=14?5:gap<=20?6:7;
      values.push({p,prev,gap,band,ray:7*p%44,birth:birth(p)})
    }
    return values
  }
  const entries=sieve();
  const palette=['#f5eaff','#478bfe','#37c3ed','#3dffdb','#74f5ba','#ffce63','#ffa13e','#ff7529'];
  function state(t){
    const limit=limitAt(t);
    const visibleLimit=t<.2?2:t<.6?3:t<1?5:floor(limit);
    const den=t>=11.5?finalPrime:mix(limit*(finalPrime/7919.5)**smooth(4.3,9.3,t),finalPrime,smooth(10.8,11.5,t));
    const yaw=.32+.205*(t>=12?6.75:ramp(3,5.5,t)-ramp(10,12,t))
      -.192*(t>=21.8?5.6:ramp(13.8,15.8,t)-ramp(19,21.8,t))
      +tau/14*ramp(26.9,32.7,t);
    const tilt=90-68*smooth(27.1,29.8,t);
    const relief=1.24*smooth(30,32.7,t);
    let lo=0,hi=entries.length;
    while(lo<hi){const j=(lo+hi)>>1;if(entries[j].p<=visibleLimit)lo=j+1;else hi=j}
    return {t,count:lo,limit,visibleLimit,den,open:ease(13.8,21,t,.27),fan:smooth(1.9,3.5,t),yaw,tilt,relief,zoom:1,silk:true}
  }
  // Coordinates use one constant screen radius. The y axis points down.
  function xy(entry,s){
    const {p,gap,ray}=entry,angle=s.yaw+ray*tau/44+s.open*slip*p;
    let r=p/s.den,a=angle;
    if(s.fan<1){
      const a0=.155+(p<4.5?PI:0);
      a=a0+(angle-a0-tau*round((angle-a0)/tau))*s.fan;
      r=mix(Math.abs(p-4.5)/3.35,r,s.fan)
    }
    const x=r*cos(a),v=r*sin(a),z=.017*s.relief*(gap||0);
    const se=sin(s.tilt*rad),ce=cos(s.tilt*rad),base=-v*se;
    const gain=entry.birth==null||s.t==null?1:.12+.88*smooth(entry.birth,entry.birth+.17,s.t);
    if(ppFree){
      const o=freeBloom(r,a-s.yaw,z,s);
      if(s.fan<1){
        o.x=mix(x,o.x,s.fan);o.y=mix(base-z*ce,o.y,s.fan);
        o.depth=mix(-v*ce+z*se,o.depth,s.fan)
      }
      o.gain=gain;return o
    }
    return {x,y:base-z*ce,base,depth:-v*ce+z*se,gain}
  }
  function flame(tint){
    const img=document.createElement('canvas'),w=img.width=img.height=96,c=img.getContext('2d');
    const g=c.createRadialGradient(48,48,0,48,48,48);
    for(const [x,col] of [[0,'#ffffff'],[.049,'#fffaf5'],[.095,tint],[.12,tint+'e8'],[.148,tint+'7f'],[.205,tint+'42'],[.38,tint+'1c'],[.68,tint+'08'],[1,tint+'00']])g.addColorStop(x,col);
    c.fillStyle=g;c.fillRect(0,0,w,w);return img
  }
  let sprites,beacon;
  function paint(c,s,cx,cy,sc){
    if(!sprites)sprites=palette.map(flame);
    const points=[];
    for(let i=0;i<s.count;i++){
      const obj=entries[i],v=xy(obj,s);
      points.push({...obj,x:cx+sc*v.x,y:cy+sc*v.y,depth:v.depth,gain:v.gain,bottom:{x:cx+sc*(v.baseX??v.x),y:cy+sc*v.base},arc:v.arc})
    }
    c.save();
    const unit=sc/480;
    const line=1-smooth(1.64,1.98,s.t);
    if(line>0){
      c.save();c.translate(cx,cy);c.rotate(-.155);
      const h=.98*sc;
      const g=c.createLinearGradient(-h,0,h,0);
      for(const [u,col] of [[0,'00'],[.13,'ca'],[.5,'ff'],[.87,'ca'],[1,'00']])g.addColorStop(u,'#78e0d9'+col);
      c.fillStyle=g;
      for(const [a,w] of [[.021,35],[.07,9],[.73,2.4]]){
        c.globalAlpha=a*line;c.fillRect(-h,-w*unit/2,2*h,w*unit)
      }
      c.restore()
    }
    if(s.relief>0&&s.silk!==false){
      const stems=palette.map(()=>new Path2D);
      for(const p of points){
        const line=stems[p.band];line.moveTo(p.bottom.x,p.bottom.y);
        if(p.arc)for(const [x,y] of p.arc)line.lineTo(cx+sc*x,cy+sc*y);
        line.lineTo(p.x,p.y)
      }
      for(let k=0;k<palette.length;k++){
        c.lineWidth=max(.57,unit*.97);c.strokeStyle=palette[k]+'69';c.stroke(stems[k]);
        c.lineWidth=unit*2.7;c.strokeStyle=palette[k]+'11';c.stroke(stems[k])
      }
    }
    c.globalCompositeOperation='lighter';
    const nominal=max(4,s.limit/(log(s.limit)-1.14));
    const size=pow(unit,.84)*clamp(pow(550/nominal,.38),.855,6.35);
    const crowd=smooth(16,190,nominal);
    points.sort((a,b)=>a.depth-b.depth);
    let special;
    for(const p of points){
      if(p.p===goldPrime){special=p;continue}
      const fall=1-crowd*clamp(.65-pow(p.p/s.den,.42),0,.65);
      const d=(27+2.55*p.band)*size*(1+.18*p.depth)*fall;
      c.globalAlpha=clamp((.93+.26*p.depth)*fall,.4,1)*p.gain;
      c.drawImage(sprites[p.band],p.x-d/2,p.y-d/2,d,d)
    }
    if(special){
      const {x,y,gain}=special;
      if(!beacon)beacon=flame('#ffb344');
      const pulse=smooth(39.2,42.4,s.t)*(1-smooth(42.4,45.6,s.t));
      const d=unit*(68+78*pulse);
      c.globalAlpha=gain;c.drawImage(beacon,x-d/2,y-d/2,d,d)
    }
    const alpha=1-smooth(1.7,2.02,s.t);
    if(alpha>0){
      c.globalCompositeOperation='source-over';c.textAlign='center';c.textBaseline='middle';
      c.font=(66*unit)+'px "Nimbus Roman",Georgia,serif';
      for(const p of points){
        c.globalAlpha=alpha*p.gain;c.fillStyle=p.p===2?'#f7f9ff':'#c8edff';c.fillText(String(p.p),p.x,p.y-70*unit)
      }
    }
    c.restore();
    return points
  }
  return {state,entries,xy,paint,palette}
}

const sequence=motion(17389);
const art=document.getElementById('garden'),pen=art.getContext('2d',{alpha:false});
const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos,rad=pi/180;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const high=20000,initial={limit:10000,den:10000,open:1,tilt:39,yaw:-.76,relief:1,zoom:1,silk:true};
// The standalone opens on the line. The gallery keeps its full sculpture.
let captured=document.documentElement.hasAttribute('data-line');
let welcome=true;
let st=captured?sequence.state(1.3):{...initial},pick=null,screen=[],W=0,H=0,dpr=1;
const explore=motion(19997),primes=explore.entries;
const step=7*tau/44,slip=1-step;
const rays=Array.from({length:44},(_,j)=>j).filter(j=>j%2&&j%11);
const palette=sequence.palette;
function resize(){
  const box=art.getBoundingClientRect();
  W=box.width;H=box.height;
  dpr=Math.min(window.devicePixelRatio||1,2.4,Math.sqrt(4e6/(W*H)));
  const w=Math.round(W*dpr),h=Math.round(H*dpr);
  if(w!==art.width||h!==art.height){art.width=w;art.height=h}
  pen.setTransform(w/W,0,0,h/H,0,0)
}
function haze(x,y,r,c){
  const g=pen.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');
  pen.fillStyle=g;pen.fillRect(x-r,y-r,2*r,2*r);
}
// One orthographic camera for Play and manual views. An explicit increase
// past the last twin gradually reserves room for the gap of 52 at 19,661.
// The radius never depends on rotation, tilt or stem height.
function radius(den){
  const u=clamp((den-17389)/(19661-17389),0,1);
  if(ppFree)return Math.min(W*.422,H*.407)*st.zoom;
  return Math.min(W*.431,H*(.355-.035*u*u*(3-2*u)))*st.zoom
}
function guides(c,cx,cy,sc){
  const steps=Math.ceil(90+st.open*st.den*slip*46);
  const unit=clamp(Math.pow(sc/540,.68),.48,1.3);
  const rise=sin(st.tilt*rad);
  c.save();
  c.globalAlpha=clamp((st.limit-11)/480,0,1);
  c.globalCompositeOperation='lighter';
  for(const ray of rays){
    const path=new Path2D(),origin=st.yaw+ray*tau/44;
    for(let j=0;j<=steps;j++){
      const f=j/steps,v=origin+st.open*st.den*slip*f;
      const point=ppFree?freeBloom(f,v-st.yaw,0,st):null;
      const x=cx+sc*(point?point.x:f*cos(v)),y=cy+sc*(point?point.y:-f*sin(v)*rise);
      if(!j)path.moveTo(x,y);else path.lineTo(x,y)
    }
    for(const [w,color] of [[12,'#004c8618'],[3.5,'#00aabb1a'],[.85,'#38c8e36a']]){
      c.lineWidth=w*unit;c.strokeStyle=color;c.stroke(path)
    }
  }
  c.restore()
}
function paint(){
  pen.globalAlpha=1;pen.globalCompositeOperation='source-over';pen.fillStyle='#050812';pen.fillRect(0,0,W,H);
  haze(W*.47,H*.52,Math.max(W,H)*.65,'#14306062');
  haze(W*.72,H*.24,W*.55,'#341d593d');
  haze(W*.34,H*.63,W*.49,'#08353753');
  const sc=radius(st.den),cx=W*.5,cy=H*(ppFree ? .5:.586);
  if(captured){
    screen=sequence.paint(pen,st,cx,cy,sc);
    return
  }
  if(st.silk)guides(pen,cx,cy,sc);
  let count=0;
  while(count<primes.length&&primes[count].p<=st.limit)count++;
  // Fully lit manual scene, including the primes after the 2,000th.
  const scene={...st,count,limit:Math.max(8.6,st.limit),fan:1,t:100};
  screen=explore.paint(pen,scene,cx,cy,sc)
}

const id=s=>document.getElementById(s),fmt=n=>Math.floor(n).toLocaleString('en-US');
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),narrow=matchMedia('(max-width: 900px)');
const primeMap=new Map(primes.map((v,i)=>[v.p,i]));
const presets={home:initial,cake:{...initial,limit:17389,tilt:22,relief:1.24,yaw:sequence.state(32.7).yaw},sprout:{...initial,limit:4200,tilt:30,relief:1.55},thousand:{...initial,limit:7919,tilt:45},full:{...initial,limit:20000,tilt:24,relief:.72}};
const smooth=t=>{const x=clamp(t,0,1);return x*x*(3-2*x)};
const mix=(a,b,u)=>a+(b-a)*u;
const power=(a,b,u)=>u>=1?b:u<=0?a:a*Math.pow(b/a,u);
const closestTurn=(from,to)=>from+Math.atan2(sin(to-from),cos(to-from));
let tween=null,tour=null,spinning=false,raf=0,stamp=0,exception=false;
const taps=new Map;
const iconPlay='M6 4v16l13-8Z',iconPause='M5 5h4v14H5z M15 5h4v14h-4z';
function write(el,s){if(el.textContent!==s)el.textContent=s}
function press(el,val){const s=String(!!val);if(el.getAttribute('aria-pressed')!==s)el.setAttribute('aria-pressed',s)}
function range(el,v,label){
  const key=v+'/'+label;
  if(el.dataset.shown===key)return;
  el.dataset.shown=key;el.value=v;
  el.style.setProperty('--pct',(100*(v-el.min)/(el.max-el.min))+'%');
  el.setAttribute('aria-valuetext',label);
}
function primeLabel(t){
  return !t.prev?'First prime · no gap':fmt(t.p)+' − '+fmt(t.prev)+' = '+t.gap;
}
function choose(n){
  pick=n;
  id('badge').hidden=!pick;
  if(!pick){
    id('seek').value='';write(id('result'),'Enter a prime from 2 to 20,000.');
  } else {
    const t=primes[primeMap.get(n)];
    id('seek').value=String(n);
    write(id('badgeNumber'),fmt(n));
    write(id('badgeInfo'),t.gap?'Gap '+t.gap:'First prime');
    write(id('result'),primeLabel(t)+' · Remainder '+n%44+' mod 44');
  }
  id('prev').disabled=n===2;id('next').disabled=n===primes.at(-1).p;
}
function present(){
  const n=screen.length,v=captured?(st.t<3.5&&st.count===4?7:st.visibleLimit):Math.floor(st.limit),f=fmt(v);
  const onLine=captured&&st.fan<1;
  write(id('count'),fmt(n));write(id('count').nextElementSibling,n===1?'prime':'primes');
  write(id('max'),f);range(id('limit'),v,f);
  const a=step+slip*st.open;
  const angle=onLine?(st.fan===0?'Line':'Opening'):st.open===1?'1 rad':st.open===0?'14π/44 rad':a.toFixed(7)+' rad';
  write(id('theta'),angle);range(id('turn'),Math.round(st.open*1000),angle);
  const height=Math.round(100*st.relief);
  write(id('height'),height+'%');range(id('lift'),height,height+' percent');
  const top=Math.abs(st.tilt-90)<.00001;
  press(id('lock'),!onLine&&st.open===0);press(id('open'),st.open===1);press(id('topView'),top);
  press(id('oblique'),!top);press(id('spin'),spinning);press(id('silk'),st.silk);
  const word=tour?(tour.paused?'Resume':'Pause'):'Play';
  if(id('play').dataset.word!==word){
    id('play').dataset.word=word;
    write(id('play').querySelector('span'),word);
    id('play').querySelector('path').setAttribute('d',word==='Pause'?iconPause:iconPlay)
  }
  for(const key in presets)press(document.querySelector('[data-scene="'+key+'"]'),v===presets[key].limit);
  write(id('drift'),onLine?'Start on a number line. The lights turn into a polar plot.':st.open===0?'Seven turns in 44 steps. Except for 2 and 11, the primes line up on 20 rays.':
    'Every 44 steps add '+(44*slip*st.open).toFixed(5)+' radians beyond seven turns. The rays curl.');
  const hint=welcome?'Press Play. Start with 2 and grow to 2,000 lights.':tour?tour.line:exception?'11 stands alone. The opposite ray has no primes.':
    onLine?'The first primes · Press Play to start again':
    top&&st.open===0?'20 allowed rays · 2 and 11 are the exceptions':
    top?'Top view · Radius equals the prime':narrow.matches?'Drag to turn · Pinch to zoom · Tap a light':'Drag to rotate · Pick a light to inspect it';
  const freeHint=tour&&tour.t>=1.9&&tour.t<3.5?'The line opens into folded rays.':
    tour&&tour.t>=26.9&&tour.t<30?'Tip the view. Gap height is still zero.':
    tour&&tour.t>=30&&tour.t<32.7?'Watch the folded stems grow with the gaps.':
    !welcome&&!tour&&exception?'In the polar plot, 11 stands alone opposite an empty ray.':
    !welcome&&!tour&&!onLine&&top?'Top view · The source plot has been folded.':hint;
  write(id('hint'),ppFree?freeHint:hint);
  if(ppFree&&!onLine&&st.open===0)write(id('drift'),'Before folding, all primes except 2 and 11 lie on 20 rays.');
  write(id('lead'),ppFree?'Free folds the plot. Colors still show the gaps.':'Every light is prime. Each stem shows the gap before it.');
  write(id('rays'),ppFree?'Fold the 20 rays without lines':'See the 20 rays without lines')
}
function selection(){
  const c=pen;
  if(!ppFree && exception && st.tilt===90 && st.open===0 && !tween) {
    c.save();c.lineWidth=1;c.strokeStyle='#ffcb8288';c.setLineDash([3,5]);
    c.beginPath();c.moveTo(W/2,H*.23);c.lineTo(W/2,H*.932);c.stroke();
    c.font='12px system-ui';c.fillStyle='#ffdbab';c.textAlign='center';
    c.fillText('33 mod 44',W/2,H*.19);
    const clear=id('badge').offsetWidth+c.measureText('11 mod 44').width/2+9;
    c.fillText('11 mod 44',Math.max(W/2,clear),H*.937);c.restore();
  }
  if(!captured&&screen.length<=4&&!pick&&st.tilt===90&&st.open===0){
    c.save();c.font='italic '+(W<500?24:34)+'px Georgia,serif';c.textAlign='center';c.textBaseline='middle';
    c.shadowBlur=6;c.shadowColor='#030916';c.fillStyle='#fffbec';
    for(const t of screen){
      const theta=Math.atan2(t.y-H*(ppFree ? .5:.586),t.x-W/2);
      const off=W<500?23:33;
      const labelX=t.x+off*cos(theta+1.34),labelY=t.y+off*sin(theta+1.34);
      c.fillText(String(t.p),clamp(labelX,16,W-16),clamp(labelY,H*.1,H*.9))
    }
    c.restore()
  } else if(!captured&&screen.length<=8&&!pick) {
    c.save();c.font='600 '+(W<500?15:19)+'px system-ui';c.textAlign='center';c.fillStyle='#f1f8ff';
    for(const t of screen){
      const offset=clamp(Math.pow(1200/screen.length,.38),1,3)*5+9;
      c.fillText(String(t.p),clamp(t.x,15,W-15),clamp(t.y+(t.y>H*.5?-offset:offset+9),H*.09,H*.93));
    }
    c.restore()
  }
  if(!pick)return;
  const t=screen.find(t=>t.p===pick);
  if(!t)return;
  c.save();
  c.strokeStyle='#000915';c.lineWidth=4;c.beginPath();c.arc(t.x,t.y,11,0,tau);c.stroke();
  c.strokeStyle='#fff3c9';c.lineWidth=1.6;c.stroke();
  const label=fmt(t.p);
  c.font='600 14px system-ui';c.textAlign='center';c.textBaseline='middle';
  const w=c.measureText(label).width+16;
  const cx=clamp(t.x+(t.x>W*.63?-1:1)*(w*.5+22),w*.5+2,W-w*.5-2),cy=clamp(t.y+(t.y>H*.25?-29:29),H*.09,H*.91);
  c.beginPath();c.moveTo(t.x+(cx>t.x?10:-10),t.y+(cy>t.y?6:-6));c.lineTo(cx,cy);c.lineWidth=1;c.stroke();
  c.fillStyle='#fff0c8';c.beginPath();c.roundRect(cx-w*.5,cy-12,w,24,7);c.fill();
  c.fillStyle='#071125';c.fillText(label,cx,cy+.5);c.restore()
}
function draw(){
  paint();selection();present()
}
function schedule(){if(!raf)raf=requestAnimationFrame(frame)}
function frame(now){
  raf=0;
  const dt=stamp?clamp((now-stamp)/1000,0,.065):0;
  stamp=now;
  if(tween){
    tween.elapsed+=dt;const s=smooth(tween.elapsed/tween.seconds);
    for(const key in tween.to){
      if(key==='silk')continue;
      st[key]=s>=1?tween.to[key]:(key==='limit'||key==='den')?power(tween.start[key],tween.to[key],s):mix(tween.start[key],tween.to[key],s)
    }
    if(s>=1){const done=tween.done;tween=null;done?.()}
  } else if(tour&&!tour.paused){
    tour.t+=dt;story(tour)
  } else if(spinning)st.yaw+=dt*.15;
  draw();
  if(tween||spinning||(tour&&!tour.paused))schedule();else stamp=0
}
function halt(clean=false) {
  welcome=false;
  tween=null;spinning=false;tour=null;stamp=0;exception=false;
  if(clean)choose(null)
}
// A tap after Pause inspects the exact frozen frame. Editing the plot
// switches back to the manual controls with their optional guide curves.
function manual(){
  if(!captured)return;
  st.limit=st.t<3.5&&st.count===4?7:st.visibleLimit;captured=false
}
function reveal(){
  if(!narrow.matches)return;
  const r=art.getBoundingClientRect();
  if(r.top<0||r.bottom>innerHeight)document.querySelector('.hero').scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'})
}
function change(to,seconds=.8,clean=false,done=null) {
  halt(clean);
  if(to.zoom===undefined||Object.keys(to).length>1)manual();
  to={...to};
  if(to.limit!==undefined)to.den=Math.max(8.6,to.limit);
  if(to.yaw!==undefined)to.yaw=closestTurn(st.yaw,to.yaw);
  if(to.silk!==undefined)st.silk=to.silk;
  if(reduce.matches||!seconds){Object.assign(st,to);done?.()}
  else tween={start:{...st},to,seconds,elapsed:0,done};
  reveal();schedule()
}
function story(scene){
  const t=scene.t;
  captured=true;st=sequence.state(t);
  scene.line=t<1.9?'2, 3, 5, 7. One light for every prime.':
    t<3.5?'The primes turn onto their rays.':
    t<12?'Seven turns every 44 steps.':
    t<13.8?'7,919 is the 1,000th prime.':
    t<21?'Now one radian per step. The rays curl.':
    t<26.9?'Keep going to 2,000 lights.':
    t<30?'Tip the plane. The lights are still flat.':
    t<32.7?'Each light rises by the gap before it.':
    'Two thousand lights. The last two are twins.';
}
function play(){
  if(tour)tour.paused=!tour.paused;
  else{
    halt(true);
    tour={t:0,line:'',paused:false};
    story(tour)
  }
  stamp=0;reveal();schedule()
}
function rewind(){
  change(initial,.85,true,()=>{welcome=true});
}
function find(n){
  const i=primeMap.get(n);
  if(i===undefined){
    const typed=id('seek').value;
    halt(true);id('seek').value=typed;schedule();
    const q=primes.find(t=>t.p>n);
    write(id('result'),n>1&&n<=high&&Number.isInteger(n)?fmt(n)+' is composite. Try '+fmt(q?.p||primes.at(-1).p)+'.':'Use an integer from 2 to 20,000.');
    return
  }
  halt();if(captured&&n>st.visibleLimit)manual();choose(n);if(n>st.limit){st.limit=n;st.den=Math.max(n,8.6)}st.zoom=1;reveal();schedule()
}
function seek(){
  const v=id('seek').value.trim();
  find(/^\d{1,5}$|^\d{1,2},\d{3}$/.test(v)?Number(v.replace(',','')):NaN)
}
function nearby(offset){
  const i=pick?primeMap.get(pick):offset>0?-1:screen.length;
  find(primes[clamp(i+offset,0,primes.length-1)].p)
}
function wire(){
  document.querySelectorAll('.scale span').forEach((el,i)=>el.style.borderColor=palette[i+1]);
  id('play').onclick=play;
  id('spin').onclick=()=>{const v=!spinning;halt();if(st.fan<1)manual();spinning=v;schedule()};
  id('silk').onclick=()=>{halt();manual();st.silk=!st.silk;schedule()};
  id('lock').onclick=()=>change({open:0},1.6);
  id('open').onclick=()=>change({open:1},1.6);
  id('topView').onclick=()=>change({tilt:90,yaw:0},1.2);
  id('oblique').onclick=()=>change({tilt:initial.tilt,yaw:initial.yaw,relief:st.relief||1},1.2);
  id('reset').onclick=rewind;
  id('plus').onclick=()=>change({zoom:clamp(st.zoom*1.25,.45,5)},.23);
  id('minus').onclick=()=>change({zoom:clamp(st.zoom/1.25,.45,5)},.23);
  for(const btn of document.querySelectorAll('[data-scene]'))btn.onclick=()=>change(presets[btn.dataset.scene],1.2,true);
  for(const [key,name,divisor] of [['limit','limit',1],['turn','open',1000],['lift','relief',100]]){
    const input=id(key);
    input.oninput=()=>{
      halt();manual();st[name]=Number(input.value)/divisor;
      if(name==='limit')st.den=Math.max(st.limit,8.6);
      if(pick>st.limit)choose(null);
      schedule()
    };
    input.onchange=reveal
  }
  id('go').onclick=seek;
  id('seek').onkeydown=e=>{if(e.key==='Enter'){seek();e.target.blur()}};
  id('prev').onclick=()=>nearby(-1);
  id('next').onclick=()=>nearby(1);
  id('dismiss').onclick=()=>{choose(null);schedule()};
  id('why').onclick=()=>{
    id('math').open=true;id('math').querySelector('summary').focus({preventScroll:true});
    id('math').scrollIntoView({behavior:reduce.matches?'instant':'smooth'})
  };
  id('rays').onclick=()=>{change({...presets.thousand,yaw:0,open:0,tilt:90,silk:false},1.4,true);art.focus({preventScroll:true});window.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'})};
  id('exceptions').onclick=()=>{change({...initial,limit:149,yaw:0,open:0,tilt:90},1.3,true,()=>{exception=true;choose(11)});art.focus({preventScroll:true});window.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'})};
  art.onkeydown=e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    const k=e.key;
    if(k===' '){e.preventDefault();play();return}
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','+','=','-','Escape','0',',','.'].includes(k))return;
    e.preventDefault();halt();
    if(k.startsWith('Arrow')&&st.fan<1)manual();
    if(k==='Escape')choose(null);
    if(k==='0')rewind();
    if(k==='+'||k==='=')st.zoom=clamp(st.zoom*1.15,.45,5);
    if(k==='-')st.zoom=clamp(st.zoom/1.15,.45,5);
    if(k==='ArrowUp'||k==='ArrowDown')st.tilt=clamp(st.tilt+(k==='ArrowUp'?5:-5),-90,90);
    if(k==='ArrowLeft'||k==='ArrowRight')st.yaw+=k==='ArrowLeft'?.12:-.12;
    if(k===','||k==='.')nearby(k===','?-1:1);
    schedule()
  };
  art.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey)return;
    if(document.activeElement!==art&&!e.shiftKey)return;
    e.preventDefault();halt();st.zoom=clamp(st.zoom*Math.exp(-.002*(e.deltaY||e.deltaX)),.45,5);schedule()
  },{passive:false});
  const span=()=>{const [a,b]=taps.values();return a&&b?Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)):0};
  art.onpointerdown=e=>{
    if(e.button!==0)return;
    art.setPointerCapture(e.pointerId);halt();
    taps.set(e.pointerId,{x:e.clientX,y:e.clientY,trav:0});
    if(taps.size>1)for(const t of taps.values())t.trav=100;
    schedule()
  };
  art.onpointermove=e=>{
    const a=taps.get(e.pointerId);if(!a)return;
    const dx=e.clientX-a.x,dy=e.clientY-a.y,prev=span();
    a.x=e.clientX;a.y=e.clientY;a.trav+=Math.hypot(dx,dy);
    if(taps.size===1){if(st.fan<1)manual();st.yaw-=dx*5/W;st.tilt=clamp(st.tilt+dy*150/H,-90,90)}
    else st.zoom=clamp(st.zoom*span()/prev,.45,5);
    schedule()
  };
  art.onpointerup=e=>{
    const a=taps.get(e.pointerId);taps.delete(e.pointerId);
    if(a&&a.trav<6){
      const r=art.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
      let best=e.pointerType==='touch'?23:15,target=null;
      for(const t of screen){const d=Math.hypot(t.x-x,t.y-y);if(d<=best){best=d;target=t.p}}
      choose(target);schedule()
    }
  };
  art.onlostpointercapture=art.onpointercancel=e=>taps.delete(e.pointerId);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){spinning=false;if(tour)tour.paused=true;stamp=0;cancelAnimationFrame(raf);raf=0}else {stamp=0;schedule()}
  });
  const observer=new ResizeObserver(()=>{resize();draw()});observer.observe(art)
}
window.addEventListener('pplens', ()=>{resize();draw()});wire();resize();draw();
})();
