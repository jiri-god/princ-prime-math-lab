"use strict";
(() => {
  const TAU = Math.PI * 2;
  const {sin, cos, atan2, sqrt, log, min, max, abs} = Math;
  const clamp = (x, a, b) => min(b, max(a, x));
  const duration = 50;
  function ulam(n) {
    if (n === 1) return [0, 0];
    const m = Math.floor((Math.floor(sqrt(n - 1)) + 1) / 2);
    const j = (2 * m + 1) ** 2 - n;
    if (j < 2 * m) return [m - j, -m];
    if (j < 4 * m) return [-m, j - 3 * m];
    if (j < 6 * m) return [j - 5 * m, m];
    return [m, 7 * m - j];
  }

  const bytes = Uint8Array.from(atob(resonanceGaps), c => c.charCodeAt(0));
  const gaps = new DataView(bytes.buffer), count = bytes.length / 4;
  const gamma = new Float64Array(count);
  const buffer = () => new Float32Array(count);
  const radius = buffer(), beta = buffer(), height = buffer(), slice = buffer();
  const x = buffer(), y = buffer(), energy = buffer();
  let ordinate = 0, sliced = 0;
  for (let i = 0; i < count; i++) {
    ordinate += gaps.getUint32(4 * i, true);
    const t = gamma[i] = ordinate / 1e8;
    const k = Math.floor(t), f = t - k, r = sqrt(t);
    const [a,b] = ulam(k), [c,d] = ulam(k + 1);
    const phase = TAU * r;
    const dx = cos(phase) / sqrt(Math.PI) - (a + f * (c - a)) / r;
    const dy = sin(phase) / sqrt(Math.PI) - (b + f * (d - b)) / r;
    height[i] = dy;
    radius[i] = abs(dx);
    beta[i] = atan2(dx * dy, dx * dx);
    if (abs(beta[i]) < .03) {
      slice[i] = 1;
      sliced++;
    }
  }

  // This is the exact endpoint expression for a conjugate pair, scaled by √n / 2.
  let lastN = 0, lastUnwind = -1;
  function light(n) {
    if (lastN === n) return;
    lastN = n;
    const a = n - .5, b = n + .5;
    const la = log(a), lb = log(b), ra = sqrt(a), rb = sqrt(b), scale = sqrt(n);
    for (let i = 0; i < count; i++) {
      const t = gamma[i], u = t * la, v = t * lb;
      const from = ra * (.5 * cos(u) + t * sin(u));
      const to = rb * (.5 * cos(v) + t * sin(v));
      energy[i] = max(0, scale * (from - to) / (.25 + t * t));
    }
  }
  function position(unwind) {
    if (lastUnwind === unwind) return;
    lastUnwind = unwind;
    for (let i = 0; i < count; i++) {
      const angle = (1 - unwind) * beta[i] - gamma[i];
      x[i] = radius[i] * cos(angle);
      y[i] = radius[i] * sin(angle);
    }
  }

  function scene(t) {
    function ease(a,b) {
      const u = clamp((t-a)/(b-a),0,1);
      return u*u*(3-2*u);
    }
    const north = ease(4.5,9), next = t >= 26;
    const n = t >= 48.5 ? 162756 : next ? 1202604 + 60 * (1 - ease(27,30.5) + ease(33,36) - ease(37,40))
                   : 162756 + 6 * ease(21,24);
    const cut = ease(8.7,10.3) - ease(12.1,13.7);
    const unwind = ease(14,18.3) - ease(45.6,48.5);
    const brightness = 1 - ease(25.15,26) + ease(26,26.85) - ease(47.8,48.5) + ease(48.5,49.5);
    const start = 1 / 10.3;
    const yaw = -.45 + 4.95 * ease(-1,9.3) + (2*TAU - 4.95 * (1-start*start*(3-2*start))) * ease(42,50);
    const tilt = .09 + .24 * sin(t * .59) * (1 - north) + (Math.PI/2 - .09) * (north - ease(42,45.8)) - .18 * sin(Math.PI * ease(45.8,50));
    const stage = t < 4.5 ? 0 : t < 8.7 ? 1 : t < 13.7 ? 2 : t < 18.3 ? 3 :
                  t < 21 ? 4 : t < 26 ? 5 : t < 30.5 ? 6 : t < 33 ? 7 : t < 37 ? 8 : t < 42 ? 9 : t < 45.6 ? 10 : 11;
    return {t, stage, n, cut, unwind, brightness, yaw, tilt};
  }

  // Deposit each point into its four nearest pixels. Two separate channels keep
  // a bright cluster of reference dots from changing the hue of a light signal.
  function renderer(canvas) {
    const ctx = canvas.getContext("2d", {alpha:false});
    let size = 0, ref, lit, pixels;
    function put(field, j, f, u, v) {
      field[j] += f * (1-u) * (1-v);
      field[j+1] += f * u * (1-v);
      field[j+size] += f * (1-u) * v;
      field[j+size+1] += f * u * v;
    }
    return function draw(s, width, zoom = 1) {
      if (width !== size) {
        size = canvas.width = canvas.height = width;
        ref = new Float32Array(size * size);
        lit = new Float32Array(size * size);
        pixels = ctx.createImageData(size,size);
      }
      light(s.n);
      position(s.unwind);
      ref.fill(0);lit.fill(0);
      const c = size / 2, scale = size * .392 * zoom;
      const sy = sin(s.yaw), cy = cos(s.yaw), st = sin(s.tilt), ct = cos(s.tilt);
      const middle = c - scale * .165 * ct;
      const power = .95 * Math.pow(size * zoom / 550, 1.48);
      const colour = 1 - s.cut;
      for (let i = 0; i < count; i++) {
        const keep = colour + s.cut * slice[i] * 5;
        if (keep === 0) continue;
        const h = -x[i]*sy + y[i]*cy;
        const px = c + scale*(x[i]*cy + y[i]*sy);
        const py = middle - scale*(height[i]*ct + h*st);
        if (px<0 || py<0 || px>=size-1 || py>=size-1) continue;
        const ix = Math.floor(px), iy = Math.floor(py);
        const j = iy * size + ix, u = px-ix, v = py-iy;
        const front = 1 + .56 * (height[i]*st-h*ct);
        const f = power * keep * front;
        put(ref,j,f,u,v);
        put(lit,j,f * energy[i],u,v);
      }
      const rgba = pixels.data;
      for (let j = size, b = size * 4; j < ref.length - size; j++, b += 4) {
        const a = ref[j] * .33;
        const haze = lit[j-1] + lit[j+1] + lit[j-size] + lit[j+size];
        const l = (1.55 * lit[j] + (.26 + .5 * s.cut) * haze) * s.brightness;
        const ice = a / (1 + a);
        const sun = l / (1 + l);
        const warm = sun * sun;
        rgba[b] = 9 + 20*ice + 295*sun;
        rgba[b+1] = 14 + 92*ice + 130*sun + 31*warm;
        rgba[b+2] = 24 + 120*ice + 20*sun + 36*warm;
        rgba[b+3] = 255;
      }
      ctx.putImageData(pixels,0,0,0,1,size,size-2);
      ctx.fillStyle = "#090e18";ctx.fillRect(0,0,size,1);ctx.fillRect(0,size-1,size,1);
    };
  }

  // Controls and guided camera
  const get = id => document.getElementById(id);
  const canvas = get("sky"), draw = renderer(canvas);
  const range = get("phase"), toggle = get("play");
  const jumps = [...document.querySelectorAll("[data-seek]")];
  const format = new Intl.NumberFormat("en-US", {maximumFractionDigits:2});
  const script = [
    ["Orbit the cocoon", "Each light marks one of 300,000 zeta zeros. Gold shows a positive contribution to the number below. Only the camera moves."],
    ["Fly north", "We’re looking down the axis of the two shells. The lights overlap as the inner cocoon comes into view."],
    ["Two rings", "Keep only dots with nearly the same angle β. Look for twelve bright arcs on each ring. The dots stay in place."],
    ["Turn the dots", "Bring back the whole cocoon. Each dot turns back by its own angle β, keeping its height and distance from the axis."],
    ["Twelve rays", "The natural log of 162,756 is almost 12. Count the rays. The next step will change only the light."],
    ["Add six", "Slide from 162,756 to 162,762. The dots stay put as their brightness changes. Watch the rays dissolve."],
    ["Find the next star", "Jump to a number near 1.2 million. As its natural log approaches 14, the lights fall into step again."],
    ["Fourteen rays", "The same dots now form a fourteen-pointed star. The number sets the brightness of each dot."],
    ["Add sixty", "A bigger number needs a larger step to blur the star. The dots are still in exactly the same places."],
    ["Back in step", "The rays return as the number drops back to 1,202,604. Drag the star to see the cocoon inside it."],
    ["Tip the star", "Look along the fourteen beams from the side. The lights have depth. Each ray stretches across the two shells."],
    ["Home again", "Each dot turns back by +β to its original PUSS position. The camera and the number return to the start."]
  ];
  const clock = seconds => "0:" + String(Math.floor(seconds)).padStart(2, "0");
  let time = 0, playing = false, prev = 0, request = 0, manual = null, zoom = 1, stage = -1;
  let pointer = null, lastReadout = "";
  function schedule() {
    if (!request) request = requestAnimationFrame(paint);
  }
  function play(on) {
    if (on && time >= duration) time = 0;
    if (on) {
      manual = null;
      zoom = 1;
    }
    prev = 0;
    playing = on;
    toggle.querySelector("path").setAttribute("d",on ? "M6 4h4v16H6z M14 4h4v16h-4z" : "M7 4v16l13-8Z");
    toggle.setAttribute("aria-label",on ? "Pause" : "Play");
    toggle.title = on ? "Pause" : "Play";
    schedule();
  }
  function paint(now) {
    request = 0;
    if (playing && prev) time = min(duration,time + min(.12,(now-prev)/1000));
    prev = now;
    if (playing && time >= duration) play(false);
    const s = scene(time);
    if (manual) {
      s.yaw = manual.yaw;
      s.tilt = manual.tilt;
    }
    const size = min(980, max(240,Math.round(canvas.clientWidth*min(devicePixelRatio || 1,2))));
    draw(s,size,zoom);
    if (s.stage !== stage) {
      stage = s.stage;
      get("scene-title").textContent = script[stage][0];
      get("scene-text").textContent = script[stage][1];
      const active = stage <= 1 ? 0 : stage === 2 ? 1 : stage <= 4 ? 2 : stage === 5 ? 3 : stage === 11 ? 0 : stage === 10 ? 5 : 4;
      jumps.forEach((button,i) => {
        if (i===active) button.setAttribute("aria-current","step");
        else button.removeAttribute("aria-current");
      });
    }
    get("n-value").textContent = format.format(s.n);
    const readout = s.cut === 1 ? format.format(sliced) + " zeros in slice" :
      s.cut > 0 ? "Filtering by angle β" :
      s.unwind > 0 ? (s.stage === 11 ? "Remaining turn · " : "Turn by −β · ") + Math.round(100*s.unwind) + "%" : "Original PUSS positions";
    if (lastReadout !== readout) get("readout").textContent = lastReadout = readout;
    range.value = time;
    range.style.setProperty("--pct",100*time/duration+"%");
    range.setAttribute("aria-valuetext",clock(time)+" · "+script[stage][0]);
    get("clock").textContent = clock(time) + " / " + clock(duration);
    if (playing) schedule();
  }
  function seek(t) {
    manual = null;
    zoom = 1;
    time = t;
    play(false);
  }
  toggle.addEventListener("click",()=>play(!playing));
  range.addEventListener("input",()=>seek(Number(range.value)));
  get("restart").addEventListener("click",()=>{seek(0);play(true)});
  jumps.forEach(b=>b.addEventListener("click",()=>seek(Number(b.dataset.seek))));
  get("reset-camera").addEventListener("click",()=>seek(time));
  function magnify(ratio) {
    play(false);
    zoom=clamp(zoom*ratio,.55,3.8);
  }
  get("closer").addEventListener("click",()=>magnify(1.2));
  get("farther").addEventListener("click",()=>magnify(1/1.2));
  function rotate(x,y) {
    play(false);
    if (!manual) manual = scene(time);
    manual.yaw += x;
    manual.tilt = clamp(manual.tilt+y,-Math.PI/2,Math.PI/2);
  }
  canvas.addEventListener("pointerdown",e=>{
    if (e.button!==0 || pointer) return;
    canvas.setPointerCapture(e.pointerId);
    pointer=e;
    play(false);
  });
  canvas.addEventListener("pointermove",e=>{
    if (!pointer || e.pointerId!==pointer.pointerId) return;
    const gain=4/canvas.clientWidth;
    rotate((e.clientX-pointer.clientX)*gain,(pointer.clientY-e.clientY)*gain);
    pointer=e;
  });
  canvas.addEventListener("lostpointercapture",e=>{if(pointer?.pointerId===e.pointerId)pointer=null});
  canvas.addEventListener("keydown",e=>{
    const dir={ArrowLeft:[-.14,0],ArrowRight:[.14,0],ArrowUp:[0,.14],ArrowDown:[0,-.14]};
    if (dir[e.key]) rotate(...dir[e.key]);
    else if (e.key==="+" || e.key==="=") magnify(1.2);
    else if (e.key==="-") magnify(1/1.2);
    else if (e.key===" ") play(!playing);
    else if (e.key==="Home") seek(time);
    else return;
    e.preventDefault();
  });
  document.addEventListener("visibilitychange",()=>{if(document.hidden)play(false)});
  new ResizeObserver(schedule).observe(canvas);
  play(!matchMedia("(prefers-reduced-motion: reduce)").matches && !document.hidden);
})();
