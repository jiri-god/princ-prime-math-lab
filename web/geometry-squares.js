(() => {
  'use strict';
  const root = document.getElementById('square-comparison');
  if (!root || root.childElementCount) return;

  const { PI, sin, cos, tanh, sinh, cosh, atan, hypot, sqrt, abs, floor, ceil, min, max } = Math;
  const amp = 1 / sqrt(PI);
  const centers = [
    [.5, 0], [.5, .5], [.5, 1], [.5, 1.5], [.5, 2], [.5, 3], [.5, 8],
    [0, 0], [1.5, 1], [10.5, 0], [.5, 1000], [.5, 1000000]
  ];
  const sizes = [.25, .5, 1, .93 * sqrt(2), 2, 2 * PI];
  const options = centers.map(([s, t], i) =>
    '<option value="' + i + '">(' + s + ', ' + (t === 1e6 ? '10⁶' : t) + ')</option>').join('');
  const panel = id => [
    '<div class="sq-pane sq-' + id + '">',
    '<label><span>' + id + ' · Center (σ, t)</span>',
    '<select aria-label="Center of ' + id + ' in sigma and t">' + options + '</select></label>',
    '<div class="sq-stage"><canvas role="img" tabindex="0" aria-label="Surface ' + id +
      ' in X, Y and Z. Use arrow keys to rotate both views." aria-describedby="sq-key"></canvas></div>',
    '<div class="sq-values"><div>4D surface area</div><output></output>',
    '<div>4D corner area</div><output></output></div></div>'
  ].join('');

  root.innerHTML = [
    '<div class="sq-top"><label>Side <i>r</i> <select aria-label="Original square side">',
    '<option>0.25</option><option>0.5</option><option>1</option><option>0.93√2</option>',
    '<option>2</option><option>2π</option></select></label>',
    '<div role="group" aria-label="Input shape"><button type="button">Square</button>',
    '<button type="button">Expanded ×15</button></div></div>',
    '<div class="sq-input"></div>',
    '<div class="sq-pair">' + panel('A') + panel('B') + '</div>',
    '<div class="sq-result" role="status"></div>',
    '<div class="sq-footer"><span id="sq-key">Same scale · Separate centers<br>White dots mark the corners.</span>',
    '<div><button type="button" aria-label="Rotate both left">←</button>',
    '<button type="button" aria-label="Rotate both right">→</button>',
    '<button type="button" class="sq-reset">Reset</button></div></div>'
  ].join('');
  const find = sel => root.querySelector(sel);
  const panes = [...root.querySelectorAll('.sq-pane')].map(el => {
    const canvas = el.querySelector('canvas');
    const [area, corner] = el.querySelectorAll('output');
    return { canvas, ctx: canvas.getContext('2d'), area, corner, center: el.querySelector('select') };
  });
  if (panes.some(p => !p.ctx)) { root.replaceChildren(); return; }
  const side = find('.sq-top select');
  const modes = [...root.querySelectorAll('.sq-top button')];
  let yaw, pitch, stretch, scale, frame;

  function ulam(n) {
    if (n === 1) return [0, 0];
    const m = floor((floor(sqrt(n - 1)) + 1) / 2);
    const s = 2 * m, j = (s + 1) ** 2 - n;
    if (j < s) return [m - j, -m];
    if (j < 2 * s) return [-m, -m + j - s];
    if (j < 3 * s) return [-m + j - 2 * s, m];
    return [m, m - j + 3 * s];
  }

  // B(t) and Q(t), or the speed of (Bx, By, Q) after removing the Z shear.
  function sample(t, speed = false) {
    const u = abs(t), sign = Math.sign(t), dq = 2 / PI / (1 + t * t), q = 2 * atan(t) / PI;
    if (u < 1) return speed ? hypot(amp, dq) : [t * amp * cos(1), -t * amp * sin(1), 0, q];
    const k = floor(u), f = u - k;
    const [a, b] = ulam(k), [a1, b1] = ulam(k + 1), U = a1 - a, V = b1 - b;
    const z = sqrt(u), c = cos(2 * PI * z), d = sin(2 * PI * z);
    const ux = (a + U * f) / z, uy = (b + V * f) / z;
    const x = amp * c - ux, y = amp * d - uy;
    const w = hypot(x, y), cx = w ? x / w : 1, cy = w ? y / w : 0;
    if (speed) {
      const xp = (-amp * PI * d - U) / z + ux / (2 * u);
      const yp = (amp * PI * c - V) / z + uy / (2 * u);
      return hypot(xp, cx * (cx * yp - cy * xp) - x, dq);
    }
    return [sign * x * (cx * cos(u) + cy * sin(u)), sign * x * (cy * cos(u) - cx * sin(u)), sign * y, q];
  }

  // Symmetric Gauss rules. Each integration interval stays on a single spiral edge.
  const g4 = [[.3399810435848563, .6521451548625461], [.8611363115940526, .34785484513745385]];
  const g8 = [[.1834346424956498, .362683783378362], [.525532409916329, .3137066458778873],
              [.7966664774136267, .2223810344533745], [.9602898564975363, .1012285362903763]];
  function arc(a, b, depth = 0) {
    const m = (a + b) / 2, h = (b - a) / 2;
    function gauss(rule) {
      let v = 0;
      for (const [x, w] of rule) v += w * (sample(m - h * x, true) + sample(m + h * x, true));
      return v * h;
    }
    const v = gauss(g8);
    return depth < 12 && abs(v - gauss(g4)) > 1e-12 * h + 1e-15
      ? arc(a, m, depth + 1) + arc(m, b, depth + 1) : v;
  }
  function calculate(sigma, t, r, s) {
    const start = t - s * r / 2, end = t + s * r / 2, off = sigma - .5;
    const h = .5 * sinh(r) / (cosh(off - r / 2) * cosh(off + r / 2));
    const base = .5 * tanh(off - r / 2);
    const path = [sample(start)];
    let length = 0;
    for (let lo = start; lo < end;) {
      const hi = min(end, floor(lo) + 1);
      length += arc(lo, hi);
      const count = ceil((hi - lo) * max(30, 180 / (s * r)));
      for (let i = 1; i <= count; i++) path.push(sample(i === count ? hi : lo + (hi - lo) * i / count));
      lo = hi;
    }
    const p = path[0], q = path[path.length - 1];
    const chord = hypot(q[0] - p[0], q[1] - p[1], q[3] - p[3]);
    return { path, base, h, area: h * length, corner: h * chord };
  }

  // Orthographic projection. Each patch is centered independently, with one shared scale.
  function render() {
    frame = 0;
    const width = panes[0].canvas.clientWidth, height = panes[0].canvas.clientHeight;
    if (!width || !height) return;
    const dpr = min(3, window.devicePixelRatio || 1);
    const a = cos(yaw), b = sin(yaw), c = cos(pitch), d = sin(pitch);
    scale = Infinity;
    for (const p of panes) {
      const { path, base, h } = p.geometry;
      let xmin = Infinity, xmax = -Infinity, ymin = Infinity, ymax = -Infinity;
      p.points = path.map(([x, y, z]) => {
        const u = a * x + b * y, v = -b * x + a * y;
        const w = d * v - c * (z + base);
        xmin = min(xmin, u); xmax = max(xmax, u);
        ymin = min(ymin, w - c * h); ymax = max(ymax, w);
        // At equal screen height, depth increases with v because c > 0.
        return [u, w, v];
      });
      p.cx = (xmin + xmax) / 2;
      p.cy = (ymin + ymax) / 2;
      scale = min(scale, width * .83 / (xmax - xmin), height * .83 / (ymax - ymin));
    }
    panes.forEach(({ canvas, ctx, points, geometry, cx, cy }, index) => {
      const w = Math.round(width * dpr), h = Math.round(height * dpr);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      ctx.setTransform(w / width, 0, 0, h / height, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const H = geometry.h * c * scale;
      const pts = points.map(([x, y, z]) => [(x - cx) * scale + width / 2, (y - cy) * scale + height / 2, z]);
      const order = pts.slice(1).map((_, i) => i);
      order.sort((i, j) => pts[i][2] + pts[i + 1][2] - pts[j][2] - pts[j + 1][2]);
      const rim = index ? '#a3fff7' : '#ffe3ad';
      const n = pts.length - 1, step = max(1, Math.round(n / min(52, 9 + 2 * stretch)));
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      for (const i of order) {
        const [x, y, z] = pts[i], [u, v, w] = pts[i + 1];
        const dy = (w - z) * scale;
        const angle = Math.atan2(dy, u - x);
        const light = abs(cos(angle - .45));
        const l = 27 + 33 * light + 8 * Math.sin(PI * i / n);
        const hue = index ? 192 - 27 * light : 19 + 21 * light;
        ctx.fillStyle = ctx.strokeStyle = 'hsl(' + hue + ', 78%, ' + l + '%)';
        ctx.beginPath();
        ctx.moveTo(x, y); ctx.lineTo(u, v); ctx.lineTo(u, v - H); ctx.lineTo(x, y - H);
        ctx.closePath(); ctx.fill(); ctx.lineWidth = .85; ctx.stroke();
        if (H > 8) {
          ctx.beginPath();
          for (let j = 1; j < 8; j++) {
            ctx.moveTo(x, y - H * j / 8); ctx.lineTo(u, v - H * j / 8);
          }
          if (i % step === 0) { ctx.moveTo(x, y); ctx.lineTo(x, y - H); }
          ctx.lineWidth = .7; ctx.strokeStyle = '#0a142456'; ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(x, y); ctx.lineTo(u, v);
        ctx.moveTo(x, y - H); ctx.lineTo(u, v - H);
        if (!i) { ctx.moveTo(x, y); ctx.lineTo(x, y - H); }
        if (i === n - 1) { ctx.moveTo(u, v); ctx.lineTo(u, v - H); }
        ctx.strokeStyle = rim; ctx.lineWidth = 1.25; ctx.stroke();
      }
      for (const [x, y] of [pts[0], pts[n]]) {
        for (const v of [y, y - H]) {
          ctx.beginPath(); ctx.arc(x, v, width < 220 ? 2.7 : 3.8, 0, 2 * PI);
          ctx.fillStyle = 'white'; ctx.fill(); ctx.strokeStyle = '#0a1424'; ctx.lineWidth = 1.3; ctx.stroke();
        }
      }
    });
  }

  const fmt = n => n < .0001 ? n.toExponential(3) : n.toFixed(5);
  const short = n => (n === +n.toFixed(6) ? '= ' + n : '≈ ' + +n.toFixed(5));
  function update() {
    const r = sizes[side.selectedIndex];
    modes.forEach((b, i) => b.setAttribute('aria-pressed', String(stretch === (i ? 15 : 1))));
    find('.sq-input').textContent = stretch === 1
      ? 'Input area · r² ' + short(r * r)
      : 'Square area ' + short(r * r) + ' → stretch t by 15 → input area ' + short(15 * r * r);
    for (const p of panes) {
      p.geometry = calculate(...centers[p.center.selectedIndex], r, stretch);
      p.area.textContent = fmt(p.geometry.area);
      p.corner.textContent = fmt(p.geometry.corner);
    }
    const [a, b] = panes.map(p => p.geometry.area);
    const ratio = max(a, b) / min(a, b);
    find('.sq-result').textContent = a === b ? 'Both surfaces have the same area.'
      : ratio < 1.001 ? (a > b ? 'A' : 'B') + ' has ' + ((ratio - 1) * 100).toPrecision(3)
        + '% more surface area than ' + (a > b ? 'B' : 'A') + '.'
      : (a > b ? 'A' : 'B') + ' has ' + (ratio > 9999 ? ratio.toExponential(2) : +ratio.toPrecision(4))
        + '× the surface area of ' + (a > b ? 'B' : 'A') + '.';
    render();
  }
  function reset() {
    yaw = -.37; pitch = .58; stretch = 1;
    side.selectedIndex = 2;
    panes[0].center.selectedIndex = 1; panes[1].center.selectedIndex = 3;
    update();
  }
  function rotate(dx, dy) {
    yaw += dx;
    pitch = min(1.47, max(-1.47, pitch + dy));
    if (!frame) frame = requestAnimationFrame(render);
  }
  side.addEventListener('change', update);
  modes.forEach((button, i) => button.addEventListener('click', () => { stretch = i ? 15 : 1; update(); }));
  const [left, right, back] = root.querySelectorAll('.sq-footer button');
  left.addEventListener('click', () => rotate(-.24, 0));
  right.addEventListener('click', () => rotate(.24, 0));
  back.addEventListener('click', reset);
  for (const { canvas, center } of panes) {
    center.addEventListener('change', update);
    canvas.addEventListener('keydown', e => {
      const step = { ArrowLeft: [-.14, 0], ArrowRight: [.14, 0], ArrowUp: [0, .14], ArrowDown: [0, -.14] }[e.key];
      if (step) { e.preventDefault(); rotate(...step); }
    });
    let x, y;
    canvas.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return;
      x = e.clientX; y = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', e => {
      if (!e.isPrimary || !canvas.hasPointerCapture(e.pointerId)) return;
      rotate((e.clientX - x) * .012, (y - e.clientY) * .012);
      x = e.clientX; y = e.clientY;
    });
  }
  reset();
  new ResizeObserver(render).observe(panes[0].canvas);
})();
