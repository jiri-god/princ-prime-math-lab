"use strict";
(() => {
  const TAU = Math.PI * 2;
  const {sin, cos, hypot, sqrt, PI, min, max, abs} = Math;
  const clamp = (x, a, b) => min(b, max(a, x));
  const duration = 24;
  function ulam(n) {
    if (n === 1) return [0, 0];
    const m = Math.floor((Math.floor(sqrt(n - 1)) + 1) / 2);
    const j = (2 * m + 1) ** 2 - n;
    if (j < 2 * m) return [m - j, -m];
    if (j < 4 * m) return [-m, j - 3 * m];
    if (j < 6 * m) return [j - 5 * m, m];
    return [m, 7 * m - j];
  }

  const a=1/sqrt(PI), get=id=>document.getElementById(id);
  const corners=[1,2,3,5,7,10,13,17], count=150000, steps=100;
  const gold='#ffc182', mint='#96f7df';
  const mix=(x,y,t)=>x+t*(y-x);
  const ease=(t,l,r)=>{const u=clamp((t-l)/(r-l),0,1); return u*u*(3-2*u)};
  function sample(t,segment=Math.floor(t)){
    const q=2*Math.atan(t)/PI, qp=2/(PI*(1+t*t));
    if(segment===0) return {t,x:a*t*cos(1),y:-a*t*sin(1),z:0,q,e:hypot(a,qp),v:hypot(a,qp)};
    const r=sqrt(t), alpha=TAU*r;
    const [u,v]=ulam(segment),[u1,v1]=ulam(segment+1);
    const ux=mix(u,u1,t-segment),uy=mix(v,v1,t-segment);
    const dx=a*cos(alpha)-ux/r,dy=a*sin(alpha)-uy/r;
    const px=(-a*PI*sin(alpha)-(u1-u)+ux/(2*t))/r;
    const py=(a*PI*cos(alpha)-(v1-v)+uy/(2*t))/r;
    const w=hypot(dx,dy),thetaPrime=(dx*py-dy*px)/(w*w)-1;
    const e=hypot(px,dx*thetaPrime,qp);
    return {t,x:dx*(dx*cos(t)+dy*sin(t))/w,y:dx*(dy*cos(t)-dx*sin(t))/w,z:dy,q,e,v:hypot(e,py)};
  }
  // Integrate within individual Ulam steps so no quadrature panel crosses a turn.
  const path=[];
  let ell=0,arc=0;
  for(let i=0;i<=16*steps;i++){
    const t=1+i/steps;
    if(i>0)for(const z of [-sqrt(.6),0,sqrt(.6)]){
      const p=sample(t+(z-1)/(2*steps)),weight=(z===0?8:5)/(18*steps);
      ell+=p.e*weight;
      arc+=p.v*weight;
    }
    path.push({...sample(t),ell,arc});
  }
  const ends=path[path.length-1], base=path[0];
  const cloud=new Float32Array(count*3);
  for(let i=0;i<count;i++){
    const p=sample(i+1);
    cloud[3*i]=p.x; cloud[3*i+1]=p.y; cloud[3*i+2]=p.z;
  }
  const c=get('sheet'),g=c.getContext('2d'), dots=document.createElement('canvas'), dc=dots.getContext('2d');
  let W,H,scale,frame,depth,alpha,tilt,zoom=1,selected=7,time=0,play=false,previous=0,raf=0,stage=-1;
  let pan=0,lean=0,drag,markers=[],flatScale,origin,detail;
  const titles=['Inside the cocoon','Follow the path','Open the fibers','Unroll the strip','A flat surface','Inspect a corner'];
  const notes=[
    'Blue marks 150,000 integer inputs. Gold traces the continuous path from 1 to 17 on the same cocoon.',
    'Only the gold section comes with us. Each turn of the square spiral changes the tangent of this path.',
    'Let the real part vary. Each height produces a vertical segment one unit tall. The dotted edges are open.',
    'We straighten the horizontal motion and keep the vertical coordinate. This transition only shows how the points fit together.',
    'The final strip preserves path lengths. The invisible fourth coordinate helped set the horizontal scale.',
    'The path changes direction where the square spiral turns. Compare the speeds on either side or drag along the strip.'
  ];
  const jumps=[...document.querySelectorAll('[data-seek]')];
  const cornerButtons=corners.map(t=>{
    const button=document.createElement('button');
    button.type='button';button.textContent=t;button.setAttribute('aria-label',(t===1?'Join':'Corner')+' at t = '+t);
    button.onclick=()=>inspect(t,true);
    document.querySelector('.corners').append(button);return button;
  });
  const point=get('point'),phase=get('phase'),btn=get('play');
  function resize(){
    W=c.clientWidth;H=c.clientHeight;
    if(!(W&&H))return;
    scale=min(2,window.devicePixelRatio||1);
    c.width=Math.round(W*scale);c.height=Math.round(H*scale);
    g.setTransform(scale,0,0,scale,0,0);
    dots.width=Math.round(W*min(scale,1.35));dots.height=Math.round(H*min(scale,1.35));
    frame=dc.createImageData(dots.width,dots.height);depth=new Float32Array(dots.width*dots.height);
    schedule();
  }
  function backdrop(s,amount){
    if(amount<=0)return;
    const F=dots.width/W, px=s*F, w=dots.width,h=dots.height;
    const ca=cos(alpha),sa=sin(alpha),st=sin(tilt),ct=cos(tilt);
    depth.fill(0);
    const norm=w*h/420000;
    for(let i=0;i<cloud.length;i+=3){
      const x=cloud[i],y=cloud[i+1],z=cloud[i+2]+.16;
      const l=x*sa+y*ca;
      const u=w/2+px*(x*ca-y*sa),v=h*.54-px*(ct*z+st*l);
      if(u<0||u>=w-1||v<0||v>=h-1)continue;
      const ix=Math.floor(u),iy=Math.floor(v),j=ix+w*iy,dx=u-ix,dy=v-iy;
      const b=min(1.6,max(.16,.88+.46*(l*ct-z*st)))*norm;
      depth[j]+=(1-dx)*(1-dy)*b;
      depth[j+1]+=dx*(1-dy)*b;
      depth[j+w]+=(1-dx)*dy*b;
      depth[j+w+1]+=dx*dy*b;
    }
    const data=frame.data;
    for(let i=0;i<depth.length;i++){
      const d=depth[i], f=d/(d+2),j=i*4;
      data[j+3]=255*d/(.42+d);
      if(d){data[j]=53+187*f;data[j+1]=157+104*f;data[j+2]=244+11*f}
    }
    dc.putImageData(frame,0,0);
    g.globalAlpha=amount;g.drawImage(dots,0,0,W,H);g.globalAlpha=1;
  }
  function line(color,width,opacity,dash=[]){
    g.setLineDash(dash);g.strokeStyle=color;g.lineWidth=width;g.globalAlpha=opacity;g.stroke();g.globalAlpha=1;g.setLineDash([]);
  }
  function circle(x,y,r,color){
    g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=color;g.fill();
  }
  // The atlas uses columns t = 1 ... 17 and signed offsets from −.49 to .49.
  // Samples on the two sides agree by conjugation and reflection of xi.
  const table=new DataView(Uint8Array.from(atob(xiValues),s=>s.charCodeAt(0)).buffer);
  const xiLog=(i,j)=>-table.getUint16(2*(50*i+j),true)/10000;
  const colors=[[19,15,49],[83,56,143],[54,144,191],[95,225,199],[255,195,118],[255,246,201]];
  const atlas=new Uint8ClampedArray(path.length*50*3);
  for(let i=0;i<path.length;i++)for(let j=0;j<50;j++){
    const u=clamp(5+xiLog(i,j),0,5),q=min(4,Math.floor(u));
    for(let k=0;k<3;k++)atlas[(i*50+j)*3+k]=mix(colors[q][k],colors[q+1][k],u-q);
  }
  let xiOpen=false;
  function paintXi(positions){
    // Use nearest samples on the actual nonuniform developed horizontal grid.
    const {width:w,height:h}=c;
    const pixels=g.getImageData(0,0,w,h),data=pixels.data;
    let i=0;
    for(let col=0;col<w;col++){
      const x=(col+.5)/scale;
      while(i+1<positions.length && 2*x>positions[i][0]+positions[i+1][0])i++;
      if(x<positions[0][0]||x>positions[positions.length-1][0])continue;
      const center=scale*positions[i][1],unit=scale*flatScale;
      const end=min(h-1,Math.floor(center+.49*unit-.5));
      for(let row=max(0,Math.ceil(center-.49*unit-.5));row<=end;row++){
        const j=Math.round(100*abs(row+.5-center)/unit);
        const src=(50*i+j)*3,dst=4*(row*w+col);
        data[dst]=atlas[src];data[dst+1]=atlas[src+1];data[dst+2]=atlas[src+2];data[dst+3]=255;
      }
    }
    g.putImageData(pixels,0,0);
  }
  function scene(){
    const stageNow=time<4?0:time<8?1:time<12?2:time<18?3:time<21?4:5;
    if(stage!==stageNow){
      stage=stageNow;
      get('scene-title').textContent=titles[stage];get('scene-text').textContent=notes[stage];
      get('view-badge').textContent=['3D projection','σ = ½','Open edges','Transition','Flat · 1:1','Flat · 1:1'][stage];
      if(xiOpen){
        get('scene-title').textContent='The color of ξ';
        get('scene-text').textContent='Follow the dark valley near the first zero. Move the distance slider to compare the same magnitude on opposite sides of the center line.';
        get('view-badge').textContent='|ξ| · log scale';
      }
      get('zoomers').hidden=stage<4;
      get('hint').textContent=stage<4?'Drag to rotate. Choose a corner to jump to the flat strip.':'Choose a corner or drag along the strip. Use + or − to zoom. Incoming and outgoing speeds use 4D length.';
      jumps.forEach((b,i)=>i===stage?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
    }
    const unfold=ease(time,12,18),rise=ease(time,7.5,11),fade=ease(time,3.8,7.2);
    alpha=-.28+time*.34+pan;
    tilt=mix(.15+.18*sin(time*.78),.02,unfold)+lean;
    const ca=cos(alpha),sa=sin(alpha),ct=cos(tilt),st=sin(tilt);
    detail=ease(time,20,23.5);
    const P=path[Math.round((selected-1)*steps)];
    const focus=path[Math.round((mix(17,P.t,ease(time,20,21))-1)*steps)];
    const x0=W*.5, y0=H*.54;
    const fitScale=min((W-32)/ell,(H-92)/3.2);
    flatScale=fitScale*mix(1,zoom,detail);
    const pad=min(45,W*.12);
    origin=clamp(x0-P.ell*flatScale,min(x0-ell*flatScale/2,W-ell*flatScale-pad),max(x0-ell*flatScale/2,pad));
    origin=mix(x0-ell*flatScale/2,origin,detail);
    const yFlat=y0+mix(-.18,P.z,detail)*flatScale;
    const s=min(W*.435,H*.397)*mix(1,.73,rise);
    g.clearRect(0,0,W,H);g.lineCap='round';g.lineJoin='round';
    backdrop(s,1-fade);
    if(unfold>.8){
      g.beginPath();
      for(let i=0;i<=ell;i++){
        const x=origin+i*flatScale;g.moveTo(x,40);g.lineTo(x,H-24);
      }
      for(let i=-1.5;i<2;i+=.5){
        const y=yFlat-i*flatScale;if(y>42&&y<H-24){g.moveTo(6,y);g.lineTo(W-6,y)}
      }
      line('#91cfe8',1,.11*(unfold-.8)*5);
    }
    // A guide between views, with the true developed coordinates at the end.
    const positions=path.map(p=>{
      const u=x0+(p.x*ca-p.y*sa)*s,v=y0-((p.z+.16)*ct+st*(p.x*sa+p.y*ca))*s;
      return [mix(u,origin+p.ell*flatScale,unfold),mix(v,yFlat-p.z*flatScale,unfold)];
    });
    const half=rise*.5*mix(ct*s,flatScale,unfold);
    function rail(offset){
      g.beginPath();for(const [x,y] of positions)g.lineTo(x,y-half*offset);
    }
    if(rise>0){
      const grad=g.createLinearGradient(0,0,0,H);
      grad.addColorStop(0,'#69ffe7');grad.addColorStop(.52,'#409db7');grad.addColorStop(1,'#667be5');
      rail(1);
      for(let j=positions.length-1;j>=0;j--)g.lineTo(positions[j][0],positions[j][1]+half);
      g.closePath();g.fillStyle=grad;g.globalAlpha=.19*rise;g.fill();g.globalAlpha=1;
      g.beginPath();
      for(let j=0;j<positions.length;j+=5){
        const [x,y]=positions[j];g.moveTo(x,y-half);g.lineTo(x,y+half);
      }
      line('#82f8db',.75,.12*rise);
      for(const sign of [-1,1]){
        rail(sign);line(mint,1.3,.83*rise,[2,4]);
      }
    }
    if(xiOpen){
      paintXi(positions);rail(0);line('#ffffff',.9,.55,[2,3]);
    }else{
      rail(0);line('#140d08',4,.75);
      g.shadowColor='#ff913a';g.shadowBlur=7*scale;line(gold,2.1,1);g.shadowBlur=0;
    }
    markers=[];
    if(unfold===1){
      const [x,y]=positions[Math.round((focus.t-1)*steps)];
      g.beginPath();g.moveTo(x,y-half);g.lineTo(x,y+half);line(mint,xiOpen?1:2,.95);
    }
    for(let i=0;i<corners.length;i++){
      const t=corners[i],[x,y]=positions[(t-1)*steps];
      const active=focus.t===t;
      if(x<-15||x>W+15)continue;
      circle(x,y,active?5.8:4.2,gold);circle(x,y,active?3:2,'#192437');
      markers.push({t,x,y});
      if(unfold===1){
        const u=clamp(x,14,W-14);

        const top=clamp(y+(i%2?21:-20),56,H-27);
        g.font='600 13px monospace';g.textAlign='center';g.textBaseline='middle';
        g.strokeStyle='#090e18';g.lineWidth=4;g.strokeText(t,u,top);g.fillStyle=gold;g.fillText(t,u,top);
      }
    }
    if(unfold===1){
      const [x,y]=positions[Math.round((focus.t-1)*steps)];
      if(xiOpen){
        const j=Number(get('xi-r').value),r=j/100;
        get('xi-distance').textContent=r.toFixed(2);
        const magnitude=10**xiLog(Math.round((focus.t-1)*steps),j);
        get('xi-readout').textContent='t = '+focus.t.toFixed(2)+' · |ξ| ≈ '+magnitude.toPrecision(4);
        for(const sign of j?[-1,1]:[1]){
          const v=y+sign*r*flatScale;
          circle(x,v,7,'#08101d');circle(x,v,5.5,'white');circle(x,v,3,'#08101d');
        }
      }else{circle(x,y,6,mint);circle(x,y,3,'#0b1720')}
      g.font='12px monospace';g.textAlign='center';g.textBaseline='bottom';g.fillStyle='#bad0df';
      g.fillText('ℓ − ℓ(1) = '+focus.ell.toFixed(3)+'    Z = '+focus.z.toFixed(3),W/2,H-2);
    }
    get('height').textContent=Number(focus.t.toFixed(2)).toString();
    get('length').textContent=focus.arc.toFixed(3);
    get('chord').textContent=hypot(focus.x-base.x,focus.y-base.y,focus.z-base.z,focus.q-base.q).toFixed(3);
    point.value=focus.t;
    const atCorner=corners.includes(focus.t);
    const incoming=atCorner?sample(focus.t,focus.t-1).v:focus.v;
    get('speeds').textContent=atCorner?'Speed  '+incoming.toFixed(4)+' → '+focus.v.toFixed(4):'Speed  '+focus.v.toFixed(4);
    cornerButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(atCorner&&corners[i]===focus.t&&stage>=4)));
    phase.value=time;phase.style.setProperty('--pct',(100*time/duration)+'%');
    get('clock').textContent='0:'+String(Math.floor(time)).padStart(2,'0')+' / 0:24';
    get('minus').disabled=zoom<=1;get('plus').disabled=zoom>=8;
  }
  function draw(now){
    raf=0;
    if(play&&previous)time=min(duration,time+min(.12,(now-previous)/1000));
    previous=now;
    if(time>=duration&&play)setPlay(false);
    scene();if(play)schedule();
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(draw)}
  function setXi(on){
    xiOpen=on;stage=-1;
    get('xi-panel').hidden=!on;
    get('xi-switch').setAttribute('aria-pressed',String(on));
    get('xi-switch').textContent=on?'Hide |ξ| colors':'Show |ξ| on the strip';
    if(on)nearZero();else schedule();
  }
  function nearZero(){
    get('xi-r').value=0;
    zoom=4;inspect(14.13,true);
  }
  function showXi(){
    setXi(true);get('show').scrollIntoView();
  }
  get('xi-switch').onclick=()=>setXi(!xiOpen);
  get('xi-r').oninput=()=>{setPlay(false);schedule()};
  get('xi-near').onclick=nearZero;
  document.querySelector('a[href="#xi"]').onclick=()=>{if(location.hash==='#xi')showXi()};
  window.addEventListener('hashchange',()=>{if(location.hash==='#xi')showXi()});
  function setPlay(on){
    if(on&&xiOpen)setXi(false);
    if(on&&time===duration){time=0;selected=7;zoom=3}
    play=on;previous=0;
    btn.setAttribute('aria-label',on?'Pause':'Play');btn.title=on?'Pause':'Play';
    btn.querySelector('path').setAttribute('d',on?'M6 4h4v16H6z M14 4h4v16h-4z':'M7 4v16l13-8Z');schedule();
  }
  function seek(t){if(t<18&&xiOpen)setXi(false);time=t;pan=lean=0;selected=7;zoom=3;setPlay(false)}
  function inspect(t,center=false){
    selected=clamp(t,1,17);
    if(center)zoom=max(zoom,3);
    else if(time<20)zoom=1;
    time=duration;setPlay(false);
  }
  function magnify(ratio){
    if(time<20){selected=17;zoom=1}
    zoom=clamp(zoom*ratio,1,8);inspect(selected);
  }
  function chooseAt(x,y){
    const match=markers.find(m=>hypot(x-m.x,y-m.y)<14);
    if(match){inspect(match.t);return}
    const target=(x-origin)/flatScale;
    let i=0;while(i<path.length-1&&path[i].ell<target)i++;
    inspect(path[i].t);
  }
  point.oninput=()=>inspect(Number(point.value),time<18);
  btn.onclick=()=>setPlay(!play);
  phase.oninput=()=>seek(Number(phase.value));
  get('restart').onclick=()=>{seek(0);setPlay(true)};
  get('plus').onclick=()=>magnify(1.5);
  get('minus').onclick=()=>magnify(1/1.5);
  get('fit').onclick=()=>seek(19);
  jumps.forEach(b=>b.onclick=()=>seek(Number(b.dataset.seek)));
  c.onpointerdown=e=>{
    drag=[e.clientX,e.clientY,pan,lean,origin,flatScale];
    setPlay(false);c.setPointerCapture(e.pointerId);
    if(time>=18){const r=c.getBoundingClientRect();chooseAt(e.clientX-r.left,e.clientY-r.top)}
  };
  c.onpointermove=e=>{
    if(!drag)return;
    if(time<18){pan=drag[2]+(e.clientX-drag[0])*.009;lean=clamp(drag[3]+(e.clientY-drag[1])*.009,-1,1);schedule()}
    else {const r=c.getBoundingClientRect();const target=(e.clientX-r.left-drag[4])/drag[5];
      let i=0;while(i<path.length-1&&path[i].ell<target)i++;inspect(path[i].t)}
  };
  c.onlostpointercapture=c.onpointercancel=()=>{drag=null};
  c.onkeydown=e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      const d=e.key==='ArrowRight'?1:-1;
      if(time>=18)inspect((time<20?17:selected)+d*.05);
      else {pan+=d*.1;setPlay(false)}
    }else if(e.key==='+'||e.key==='-')magnify(e.key==='+'?1.5:1/1.5);
    else if(e.key===' ')setPlay(!play);
    else return;
    e.preventDefault();
  };
  new ResizeObserver(resize).observe(c);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)setPlay(false)});
  zoom=3;resize();if(location.hash==='#xi')showXi();else setPlay(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.hidden);
})();
