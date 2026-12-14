"use strict";
(() => {
  const {sin, cos, atan2, PI, hypot, min, max, exp} = Math;
  const $ = id => document.getElementById(id);
  const sky = $('sky'), ctx = sky.getContext('2d');
  // Same integer map as the Cocoon. Keep this view independent of the zeta mesh.
  const TAU = 2 * Math.PI;
  const SACKS_DENSITY = 1 / Math.sqrt(Math.PI);
  function ulam(n) {
    if (n === 1) return [0, 0];
    const ring = Math.floor((Math.floor(Math.sqrt(n - 1)) + 1) / 2);
    const side = 2 * ring;
    const offset = (side + 1) ** 2 - n;
    if (offset < side) return [ring - offset, -ring];
    if (offset < 2 * side) return [-ring, -ring + offset - side];
    if (offset < 3 * side) return [-ring + offset - 2 * side, ring];
    return [ring, ring - offset + 3 * side];
  }

  function startDisplacement(n) {
    const [x, y] = ulam(n);
    const radius = Math.sqrt(n);
    const root = Math.floor(radius);
    const phase = TAU * (n - root * root) / (radius + root);
    return [SACKS_DENSITY * Math.cos(phase) - x / radius, SACKS_DENSITY * Math.sin(phase) - y / radius];
  }

  function primeFlags(limit) {
    const flags = new Uint8Array(limit + 1);
    flags.fill(1, 2);
    for (let p = 2; p * p <= limit; p++) {
      if (flags[p]) {
        for (let q = p * p; q <= limit; q += p) flags[q] = 0;
      }
    }
    return flags;
  }

  // Only form the decimal expansion on request. The camera never casts R to Number.
  for (const el of document.querySelectorAll('details[data-h]')) {
    const field = el.querySelector('.digits');
    function digits(){
      if (field.textContent) return field.textContent;
      const z = BigInt(el.dataset.h) << BigInt(el.dataset.a);
      const b = z ** 3n - 1n;
      return ((b ** 5n - 1n) / (b - 1n)).toString();
    }
    el.addEventListener('toggle', () => {
      if (el.open && !field.textContent) field.textContent = digits();
    });
    // file:// pages can navigate instead of downloading a sibling file.
    if (location.protocol==='file:') {
      const link = el.parentElement.querySelector('a[download]');
      link.addEventListener('click', e => {
        e.preventDefault();
        const file = document.createElement('a');
        file.href = URL.createObjectURL(new Blob([digits()],{type:'text/plain'}));
        file.download = link.getAttribute('href').split('/').pop();
        file.click();
        setTimeout(() => URL.revokeObjectURL(file.href), 15000);
      });
    }
  }

  const ring = 0.14894228040143268, height = 0.10105771959856732;
  // First three PUSS coordinates, with rotation reduced before rounding.
  const stars = [
    {x:-0.10267879727316824, y:0.10789285185643493, z:height, start:6, rgb:'255,176,77', name:'53,000'},
    {x:-0.08513657616098637, y:-0.12221115452675981, z:height, start:10, rgb:'64,246,226', name:'69,000'}
  ];
  const angle0 = atan2(stars[0].y, stars[0].x);
  const arc = TAU + atan2(stars[1].y, stars[1].x) - angle0;

  const primes = primeFlags(1e6);
  const cloud = new Float32Array(78498 * 6);
  for (let n=2, k=0; n<=1e6; n++) if (primes[n]) {
    const [u,v] = startDisplacement(n);
    const c = u / hypot(u,v);
    const x = c*(u*cos(n) + v*sin(n)), y = c*(v*cos(n) - u*sin(n));
    const wave = 3*atan2(y,x) + 10*hypot(x,y) + 6*v;
    cloud[k++]=x; cloud[k++]=y; cloud[k++]=v;
    cloud[k++]=cos(wave); cloud[k++]=sin(wave);
    cloud[k++]=hypot(x,y)<.34 && v>-.09 ? 1 : 0;
  }
  const clamp = x => max(0,min(1,x));
  function step(a,b,t) {
    const x = clamp((t-a)/(b-a));
    return x*x*(3-2*x);
  }
  const layer = document.createElement('canvas'), lc = layer.getContext('2d');
  let w,h,pix,image,dpr,scale,cx,cy,sy,ay,st,at,focus;
  function project(x,y,z) {
    return [cx+scale*(x*ay+y*sy),cy-scale*((z-focus)*at+(y*ay-x*sy)*st)];
  }
  function dust(t,zoom,top) {
    const c=cos(t*2.7), s=sin(t*2.7);
    const power=(.34+.68*zoom)*Math.pow(min(w,h)/550,1.41);
    pix.fill(0);
    for(let i=0;i<cloud.length;i+=6) {
      const x=cloud[i], y=cloud[i+1], z=cloud[i+2];
      const u=x*ay+y*sy, v=y*ay-x*sy;
      const sx=cx+scale*u, sy0=cy-scale*((z-focus)*at+v*st);
      if (sx<1||sy0<1||sx>=w-2||sy0>=h-2) continue;
      const ix=sx|0, iy=sy0|0, k=ix+w*iy;
      const dx=sx-ix, dy=sy0-iy;
      const l=.5+.5*(cloud[i+3]*c+cloud[i+4]*s), l2=l*l;
      const depth=.9+.57*(z*st-v*at);
      const weight=power*depth*(.64+2.6*l2*l2*l2)*(1-zoom*(cloud[i+5] ? .62 : .97))*(1-.83*top);
      pix[k]+=weight*(1-dx)*(1-dy);
      pix[k+1]+=weight*dx*(1-dy);
      pix[k+w]+=weight*(1-dx)*dy;
      pix[k+w+1]+=weight*dx*dy;
    }
    const a=image.data;
    for(let i=0,j=0;i<pix.length;i++,j+=4){
      const f=pix[i]; if(!f){a[j+3]=0;continue}
      const q=f/(1+f);
      a[j]=64+148*q; a[j+1]=189+66*q; a[j+2]=240+15*q; a[j+3]=min(255,362*q);
    }
    lc.putImageData(image,0,0);
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=.46;
    ctx.filter='blur('+Math.round(4*dpr)+'px)';
    ctx.drawImage(layer,0,0);
    ctx.filter='none';
    ctx.globalAlpha=1;
    ctx.drawImage(layer,0,0);
    ctx.restore();
  }
  function curve(r,a,b,color,width) {
    ctx.strokeStyle=color;ctx.lineWidth=width*dpr;ctx.beginPath();
    for(let i=0;i<=160;i++){
      const u=a+(b-a)*i/160;
      ctx.lineTo(...project(r*cos(u),r*sin(u),height));
    }
    ctx.stroke();
  }
  function flash(star,elapsed,top) {
    if(elapsed<0)return;
    const [x,y]=project(star.x,star.y,star.z);
    const z=min(w,h), burst=exp(-elapsed*2.1), glow=1+.1*sin(6*elapsed)*(1-top);
    const rgba=a=>'rgba('+star.rgb+','+a+')';
    ctx.save();ctx.translate(x,y);
    ctx.globalCompositeOperation='lighter';
    const radius=z*(.125*glow+.45*burst);
    const grad=ctx.createRadialGradient(0,0,0,0,0,radius);
    grad.addColorStop(0,rgba(1));grad.addColorStop(.08,rgba(.62));
    grad.addColorStop(.29,rgba(.19));grad.addColorStop(1,rgba(0));
    ctx.fillStyle=grad;ctx.fillRect(-radius,-radius,2*radius,2*radius);
    for(let i=0;i<14;i++){
      const len=z*(i%7===0?.12:.026)*(glow+3*burst);
      const g=ctx.createLinearGradient(0,0,len,0);
      g.addColorStop(0,rgba(.88));g.addColorStop(1,rgba(0));
      ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,-dpr);ctx.lineTo(len,0);ctx.lineTo(0,dpr);ctx.fill();
      ctx.rotate(TAU/14);
    }
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,z*(.008+.015*burst),0,TAU);ctx.fill();
    if(elapsed<1.6){
      ctx.strokeStyle=rgba(.75*(1-elapsed/1.6));ctx.lineWidth=1.5*dpr;ctx.beginPath();
      ctx.arc(0,0,z*.29*(1-exp(-elapsed*2)),0,TAU);ctx.stroke();
    }
    ctx.restore();
    if(top>.01){
      ctx.save();ctx.globalAlpha=top;ctx.fillStyle=rgba(1);
      ctx.font='600 '+max(13*dpr,z*.029)+'px sans-serif';ctx.textAlign='center';
      ctx.fillText(star.name,x,y+(star.y<0?1.27:-1)*z*.07);ctx.restore();
    }
  }
  function draw(t) {
    const zoom=step(2.6,7.8,t), top=step(10.3,14,t), end=step(13.45,15.75,t);
    const yaw=-.48 + 1.65*sin(t*PI/14)*(1-top);
    const tilt=.25+.22*sin(t*.9)+.36*zoom;
    sy=sin(yaw); ay=cos(yaw);st=sin(tilt+(PI/2-tilt)*top);at=cos(tilt+(PI/2-tilt)*top);
    cx=w*.5;cy=h*.5;focus=-.145+(.145+height)*zoom;
    scale=min(w,h)*(.424+1.12*zoom+.55*top);
    ctx.clearRect(0,0,w,h);
    dust(t,zoom,top);
    const ringAlpha=step(3,5.9,t);
    if(ringAlpha>0)curve(ring,0,TAU*ringAlpha,'rgba(148,213,243,'+(.78*ringAlpha)+')',1.25);
    if(end>0) {
      const a=angle0+arc*end;
      ctx.save();ctx.globalAlpha=end;
      for(const az of [angle0,a]){
        ctx.strokeStyle='#c2dfeb99';ctx.lineWidth=dpr;ctx.setLineDash([3*dpr,4*dpr]);
        ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(...project(ring*cos(az),ring*sin(az),height));ctx.stroke();
      }
      ctx.setLineDash([]);
      curve(ring*.31,angle0,a,'#e1f7ff',1.25);
      curve(ring,angle0,a,'#ffe7bc',2.4);
      ctx.textAlign='center';ctx.fillStyle='#fff8e6';
      ctx.font='italic '+min(w,h)*.062+'px Georgia,serif';
      const text=(arc*180/PI).toFixed(3)+'°';
      const size=min(w,h), left=cx-.044*size, width=ctx.measureText(text).width+size*.042;
      ctx.fillStyle='#061320ed';
      ctx.beginPath();ctx.roundRect(left,cy-size*.051,width,size*.102,size*.023);ctx.fill();
      ctx.fillStyle='#fff7e2';ctx.fillText(text,left+width/2,cy+size*.018);
      ctx.restore();
    }
    stars.forEach(star=>flash(star,t-star.start,top));
    $('time').value=t;
    $('clock').textContent=String(Math.floor(t)).padStart(2,'0')+' / 16 s';
    $('caption').textContent=t<3?'The full cocoon':t<6?'Inside the outer shell':t<10?'First light · 53,000 digits':t<12?'Second light · 69,000 digits':'One ring · seen from above';
    for (const btn of document.querySelectorAll('[data-time]')) {
      const v=Number(btn.dataset.time);
      btn.setAttribute('aria-pressed',String(v===16?t>=12:t>=Math.floor(v)&&t<(v===6.25?10:12)));
    }
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let t=motion.matches?16:0, playing=false, last=0, frame;
  function resize(){
    const rect=sky.getBoundingClientRect();
    dpr=min(devicePixelRatio||1,2,1060/max(rect.width,rect.height));
    sky.width=layer.width=w=Math.max(1,Math.round(rect.width*dpr));
    sky.height=layer.height=h=Math.max(1,Math.round(rect.height*dpr));
    pix=new Float32Array(w*h); image=lc.createImageData(w,h);
    draw(t);
  }
  function tick(now) {
    if (last)t=min(16,t+(now-last)/1000);
    last=now;draw(t);
    if(t===16)play(false);
    else frame=requestAnimationFrame(tick);
  }
  function play(run) {
    cancelAnimationFrame(frame);last=0;playing=run;
    if(run){if(t===16)t=0;frame=requestAnimationFrame(tick)}
    $('play').textContent=run?'Pause':t===16?'Replay':'Play';
  }
  function seek(v){t=v;play(false);draw(t)}
  $('play').onclick=()=>play(!playing);
  $('restart').onclick=()=>{t=0;play(true)};
  $('time').oninput=e=>seek(e.target.valueAsNumber);
  for (const btn of document.querySelectorAll('[data-time]'))btn.onclick=()=>seek(+btn.dataset.time);
  motion.addEventListener('change',()=>{if(motion.matches)seek(16)});
  document.addEventListener('visibilitychange',()=>{last=0});
  resize();new ResizeObserver(resize).observe(sky);
  play(!motion.matches);
})();
