(() => {
  'use strict';
  const root = document.getElementById('geometry-view');
  if (!root || root.childElementCount) return;

  const icon = path => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + path + '"/></svg>';
  const arrow = icon('M14 6l-6 6 6 6M8 12h12');
  const back = icon('M9 5a8 8 0 1 1-4 5m0-7v7h7');
  const run = icon('M7 4v16l13-8Z');
  const pause = icon('M8 4v16M16 4v16');
  root.innerHTML = [
    '<div class="gv-plate">',
    '<div class="gv-scene">',
    '<canvas tabindex="0" role="img" aria-label="PUSS in three visible coordinates. Drag or use arrow keys to rotate the projection." aria-describedby="gv-description"></canvas>',
    '<div class="gv-key" aria-hidden="true"><span class="gv-minus">h = −1.2</span><span class="gv-active"></span><span class="gv-plus">h = +1.2</span></div>',
    '<div class="gv-tools"><span>Drag to rotate</span>',
    '<button type="button" class="gv-left" aria-label="Rotate left">' + arrow + '</button>',
    '<button type="button" class="gv-right" aria-label="Rotate right">' + icon('M10 6l6 6-6 6M4 12h12') + '</button></div>',
    '</div>',
    '<div class="gv-controls">',
    '<div><div class="gv-mode" role="group" aria-label="Input dimensions">',
    '<button type="button" class="gv-plane">Plane</button>',
    '<button type="button" class="gv-volume">Volume</button></div>',
    '<div class="gv-title"></div><div class="gv-text"></div></div>',
    '<div><label class="gv-label" for="gv-slice"><span>Gold slice <i>h</i></span><output for="gv-slice" class="gv-h"></output></label>',
    '<input type="range" min="-1.2" max="1.2" step="0.01" value="0" id="gv-slice" class="gv-range" aria-label="Slice height h">',
    '<div class="gv-ticks" aria-hidden="true"><span>−1.2</span><span>0</span><span>+1.2</span></div>',
    '<div class="gv-numbers"><span>ΔX = ½ tanh h</span><output class="gv-dx" for="gv-slice"></output></div>',
    '<div class="gv-actions"><button type="button" class="gv-play"></button>',
    '<button type="button" class="gv-reset">' + back + 'Reset</button></div></div>',
    '</div>',
    '<div class="gv-note" id="gv-description"><b></b><span>Only X, Y and Z are shown. The fourth coordinate Q records t, so points that overlap here can still be distinct in four dimensions.</span></div>',
    '</div>'
  ].join('');

  const $ = sel => root.querySelector(sel);
  const canvas = $('canvas');
  const ctx = canvas.getContext('2d', {alpha: false});
  if (!ctx) { root.replaceChildren(); return; }
  const slider = $('.gv-range');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const { PI, sin, cos, tanh, sqrt, hypot, floor, abs, min, max } = Math;
  const lo = -7, hi = 7, half = .5;
  const homeYaw = .26, homePitch = .69;
  const u = v => .5 * tanh(v);

  // The integer square spiral starts at U(1) = (0,0).
  function ulam(n) {
    if (n === 1) return [0, 0];
    const m = floor((floor(sqrt(n - 1)) + 1) / 2);
    const s = 2 * m, j = (s + 1) ** 2 - n;
    if (j < s) return [m - j, -m];
    if (j < 2 * s) return [-m, -m + j - s];
    if (j < 3 * s) return [-m + j - 2 * s, m];
    return [m, m - j + 3 * s];
  }

  function point(sigma, t, h) {
    const v = abs(t), sign = Math.sign(t);
    const a = 1 / sqrt(PI);
    let x, y, z;
    if (v < 1) {
      x = v * a * cos(1);
      y = -v * a * sin(1);
      z = 0;
    } else {
      const k = floor(v), f = v - k, r = sqrt(v);
      const left = ulam(k), right = ulam(k + 1);
      const dx = a * cos(2 * PI * r) - ((1 - f) * left[0] + f * right[0]) / r;
      const dy = a * sin(2 * PI * r) - ((1 - f) * left[1] + f * right[1]) / r;
      const w = hypot(dx, dy), scale = w === 0 ? 0 : dx / w;
      x = scale * (dx * cos(v) + dy * sin(v));
      y = scale * (dy * cos(v) - dx * sin(v));
      z = dy;
    }
    return [sign * x + u(h), sign * y, sign * z + u(sigma - .5), 2 * Math.atan(t) / PI];
  }

  // Orthographic projection. Each fiber is a vertical segment, and every
  // h-slice is exactly the same mesh translated along the first axis.
  const path = [];
  const count = Math.ceil(hi - lo) * 28;
  for (let i = 0; i <= count; i++) path.push(point(.5, lo + (hi - lo) * i / count, 0));
  const radius = u(half), offset = u(1.2);
  let yaw = homeYaw, pitch = homePitch, h = 0, volume = true;
  let motionAtStart = reduced.matches, playing = false, direction = 1, frame = 0, previous = 0;
  let width = 0, height = 0, ratio = 1;
  const minus = {hue: 174, edge: '#8ffff1', active: false};
  const gold = {hue: 36, edge: '#ffe5a0', active: true};
  const plus = {hue: 260, edge: '#d8bcff', active: false};

  function stroke(points, color, weight) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
  function dot(x, y, color, r) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * PI);
    ctx.fill();
  }
  function draw() {
    if (!width || !height) return;
    const W = width, H = height, compact = W < 450;
    const a = cos(yaw), b = sin(yaw), c = cos(pitch), d = sin(pitch);
    const project = ([x, y, z]) => [a*x+b*y, d*(-b*x+a*y)-c*z, c*(-b*x+a*y)+d*z];
    const arc = path.map(project);
    const lower = arc.reduce((p, q) => [min(p[0], q[0]), min(p[1], q[1])], [Infinity, Infinity]);
    const upper = arc.reduce((p, q) => [max(p[0], q[0]), max(p[1], q[1])], [-Infinity, -Infinity]);
    const cx = (upper[0]+lower[0])/2, cy = (upper[1]+lower[1])/2;
    const mx = W/2, my = H/2 - 7;
    const scale = min((W - (compact ? 30 : 62))/(upper[0]-lower[0]+2*abs(a)*offset),
      (H - (compact ? 104 : 118))/(upper[1]-lower[1]+2*abs(d*b)*offset+2*c*radius));
    const at = (p, x, z) => [mx+scale*(p[0]-cx+a*x), my+scale*(p[1]-cy-d*b*x-c*z)];
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const bg = ctx.createRadialGradient(mx,my,2,mx,my,max(W,H)*.65);
    bg.addColorStop(0,'#1b2b44');
    bg.addColorStop(.53,'#0e192c');
    bg.addColorStop(1,'#080e1a');
    ctx.fillStyle = bg;
    ctx.fillRect(0,0,W,H);

    // Faint reference lattice, oriented with the same camera as the surface.
    const spacing = compact ? 17 : 22;
    for (let k = -11; k <= 11; k++) for (let j = -14; j <= 14; j++) {
      const x = (a*j+b*k)*spacing;
      const y = (a*k-b*j)*spacing*.52;
      const falloff = 1-(x/(W*.56))**2-(y/(H*.55))**2;
      if (falloff > 0) dot(mx+x,my+y,'rgba(151,192,229,'+falloff*.21+')',.8);
    }

    const layers = volume ? [[-offset,minus],[offset,plus],[u(h),gold]] : [[0,gold]];
    const cells = [];
    for (const [shift,palette] of layers) {
      if (!palette.active && abs(shift-u(h)) < 1e-8) continue;
      const top = arc.map(p => at(p,shift,radius)), bottom = arc.map(p => at(p,shift,-radius));
      ctx.save();
      ctx.globalAlpha = .12;
      ctx.shadowColor = palette.edge;
      ctx.shadowBlur = 14 * ratio;
      for (const edge of [top,bottom]) stroke(edge,palette.edge,3);
      ctx.restore();
      for (let i=0; i<count; i++) {
        const depth = (arc[i][2]+arc[i+1][2])/2 - b*c*shift;
        cells.push({top,bottom,palette,depth,i});
      }
    }

    // Guide rails through matching points at the ends of the sampled slices.
    if (volume) {
      ctx.setLineDash([3,5]);
      for (const p of [arc[0],arc[count]]) for (const z of [-radius,radius])
        stroke([at(p,-offset,z),at(p,offset,z)],'#dcf0ff61',1);
      ctx.setLineDash([]);
    }
    cells.sort((p,q) => p.depth-q.depth);
    const fibers = compact ? 4 : 7;
    const period = max(1,Math.round(count / (compact ? 50 : 96)));
    for (const {top,bottom,palette,depth,i} of cells) {
      const p=top[i],q=top[i+1],r=bottom[i+1],s=bottom[i];
      const dx=q[0]-p[0], dy=q[1]-p[1];
      const fx=path[i+1][0]-path[i][0], fy=path[i+1][1]-path[i][1];
      const facing = abs(a*fx+b*fy)/(hypot(fx,fy)||1);
      const light = 31 + 23*facing + 9*depth;
      const hue=palette.hue + 9*sin(i/count*PI*2);
      const alpha=palette.active ? .95 : .55;
      const fill='hsla('+hue+',86%,'+light+'%,'+alpha+')';
      ctx.beginPath();
      ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.lineTo(r[0],r[1]);ctx.lineTo(s[0],s[1]);
      ctx.closePath();
      ctx.fillStyle=fill;
      ctx.fill();
      // Cover antialias seams between neighboring facets.
      ctx.strokeStyle='hsla('+hue+',82%,'+light+'%,'+(palette.active ? .7 : .26)+')';
      ctx.lineWidth=.85;
      ctx.stroke();
      if (i%period===0) stroke([p,s],palette.active?'#fff5cc87':'#e0f6ff77',.7);
      ctx.beginPath();
      for (let j=1; j<fibers; j++) {
        const v=(s[1]-p[1])*j/fibers;
        ctx.moveTo(p[0],p[1]+v);
        ctx.lineTo(p[0]+dx,p[1]+dy+v);
      }
      ctx.strokeStyle=palette.active?'#fff6dc88':'#d6eeff77';
      ctx.lineWidth=.68;ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);
      ctx.moveTo(s[0],s[1]);ctx.lineTo(r[0],r[1]);
      ctx.strokeStyle=palette.edge;
      ctx.lineWidth=palette.active?1.9:1.28;
      ctx.stroke();
      if(i===0 || i===count-1) stroke(i===0?[p,s]:[q,r],palette.edge,1.3);
    }

    // Axis triad shows the direction of the translation under rotation.
    const ox=compact?33:51, oy=H-(compact?31:41), size=compact?17:23;
    const axes=[[[1,0,0],'X','#ffc986'],[[0,1,0],'Y','#7ce2db'],[[0,0,1],'Z','#cab0ff']];
    ctx.font='11px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
    for (const [vec,letter,color] of axes) {
      const [x,y]=project(vec);
      stroke([[ox,oy],[ox+x*size,oy+y*size]],color,1.2);
      ctx.fillStyle=color;
      ctx.fillText(letter,ox+x*(size+9),oy+y*(size+9));
    }
    dot(ox,oy,'#eaf6ff',1.8);
  }

  function resize() {
    const size = canvas.getBoundingClientRect();
    width = size.width; height = size.height;
    ratio = min(2,window.devicePixelRatio || 1);
    canvas.width = Math.round(width*ratio);
    canvas.height = Math.round(height*ratio);
    draw();
  }
  function signed(v,digits) {
    return (v<0?'−':v>0?'+':'')+abs(v).toFixed(digits);
  }
  function update() {
    slider.value = h.toFixed(2);
    $('.gv-h').textContent = signed(h,2);
    $('.gv-dx').textContent = signed(u(h),4);
    $('.gv-active').textContent = h===0 ? 'F · h = 0' : 'h = '+signed(h,2);
    $('.gv-minus').hidden = !volume || h===-1.2;
    $('.gv-plus').hidden = !volume || h===1.2;
    draw();
  }
  function stop() {
    playing=false;
    cancelAnimationFrame(frame);
    $('.gv-play').setAttribute('aria-pressed','false');
    $('.gv-play').innerHTML=run+'Sweep';
  }
  function mode(on) {
    stop();
    volume=on;
    if (!on) h=0;
    $('.gv-plane').setAttribute('aria-pressed',String(!on));
    $('.gv-volume').setAttribute('aria-pressed',String(on));
    $('.gv-title').textContent=on?'Slide a slice':'One surface';
    $('.gv-text').textContent=on?
      'Each value of h shifts the same surface along X. The colors sample a continuous volume. At h = 0, gold is the original surface.':
      'Two inputs, σ and t, trace the original PUSS surface F. Switch to Volume to add the third input h.';
    slider.disabled=!on;
    $('.gv-play').disabled=!on;
    update();
  }
  function sweep(time) {
    if (!playing) return;
    if (reduced.matches !== motionAtStart) { stop(); return; }
    const dt=time-previous;
    if (dt>=40) {
      previous=time;
      const speed = reduced.matches ? .00024 : .00044;
      h=Math.round((h+direction*min(100,dt)*speed)*100)/100;
      if(abs(h)>=1.2){ h=Math.sign(h)*1.2; direction*=-1; }
      update();
    }
    frame=requestAnimationFrame(sweep);
  }
  function rotate(x,y) {
    yaw+=x;
    pitch=max(-1.32,min(1.32,pitch+y));
    draw();
  }
  $('.gv-note b').textContent='σ ∈ ['+(.5-half).toFixed(2)+', '+(.5+half).toFixed(2)+']   ·   t ∈ ['+lo+', '+hi+']';
  $('.gv-plane').onclick=()=>mode(false);
  $('.gv-volume').onclick=()=>mode(true);
  $('.gv-left').onclick=()=>rotate(-PI/8,0);
  $('.gv-right').onclick=()=>rotate(PI/8,0);
  $('.gv-reset').onclick=()=>{ yaw=homeYaw; pitch=homePitch; h=0; direction=1; mode(volume); };
  $('.gv-play').onclick=()=>{
    if(playing){stop();return;}
    motionAtStart=reduced.matches;
    playing=true;
    previous=performance.now();
    $('.gv-play').innerHTML=pause+'Pause';
    $('.gv-play').setAttribute('aria-pressed','true');
    frame=requestAnimationFrame(sweep);
  };
  slider.addEventListener('input',()=>{stop(); h=+slider.value; update();});
  const keys={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.09],ArrowDown:[0,-.09]};
  canvas.addEventListener('keydown',e=>{
    if(Object.hasOwn(keys,e.key)){ e.preventDefault(); rotate(...keys[e.key]); }
  });
  let drag=null;
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0) return;
    drag=[e.clientX,e.clientY];
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||!e.isPrimary)return;
    const [x,y]=drag;
    drag=[e.clientX,e.clientY];
    rotate((e.clientX-x)*.009,(e.clientY-y)*.008);
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  reduced.addEventListener('change', stop);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && playing) stop();
    }).observe(root);
  }
  mode(true);
  new ResizeObserver(resize).observe(canvas);
})();
