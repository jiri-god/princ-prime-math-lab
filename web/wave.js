(() => {
  "use strict";

  const byId = id => document.getElementById(id);
  const number = new Intl.NumberFormat("en-US");
  const count = n => number.format(n);
  const A = Math.PI / 3;
  const TAU = 2 * Math.PI;
  const {limit: maxN, primePrefixes, pairFractions, pairCounts, firstZeros} = waveData;

  function floats(encoded) {
    const bytes = Uint8Array.from(atob(encoded), character => character.charCodeAt(0));
    const data = new DataView(bytes.buffer);
    return Float32Array.from({length: bytes.length / 4}, (_, i) => data.getFloat32(4 * i, true));
  }

  function sieve(max) {
    const prime = new Uint8Array(max + 1);
    prime.fill(1, 2);
    for (let p = 2; p * p <= max; p++) {
      if (!prime[p]) continue;
      for (let n = p * p; n <= max; n += p) prime[n] = 0;
    }
    return prime;
  }

  function ulam(n) {
    const ring = Math.floor((Math.floor(Math.sqrt(n - 1)) + 1) / 2);
    const side = 2 * ring;
    const j = (side + 1) ** 2 - n;
    if (j < side) return [ring - j, -ring];
    if (j < 2 * side) return [-ring, j - side - ring];
    if (j < 3 * side) return [j - 2 * side - ring, ring];
    return [ring, ring - j + 3 * side];
  }

  function puss(n) {
    const [x, y] = ulam(n);
    const squareRoot = Math.sqrt(n);
    const k = Math.floor(squareRoot);
    const phase = TAU * (n - k * k) / (squareRoot + k);
    const dx = Math.cos(phase) / Math.sqrt(Math.PI) - x / squareRoot;
    const dy = Math.sin(phase) / Math.sqrt(Math.PI) - y / squareRoot;
    const length = Math.hypot(dx, dy);
    const q = 2 * Math.atan(n) / Math.PI;
    if (!length) return [0, 0, 0, q];
    const c = Math.cos(n);
    const s = Math.sin(n);
    return [dx * (dx * c + dy * s) / length, dx * (dy * c - dx * s) / length, dy, q];
  }

  const data = {
    primes: waveData.historic.map(floats),
    twins: waveData.sine.map(floats),
  };
  const points = new Float64Array(4 * (maxN + 1));
  for (let n = 2; n <= maxN; n++) points.set(puss(n), 4 * n);
  const isPrime = sieve(maxN + 1);
  const primes = [];
  const twins = [];
  const isTwin = new Uint8Array(maxN + 1);
  for (let n = 2; n <= maxN; n++) {
    if (isPrime[n]) primes.push(n);
    if (isPrime[n - 1] && isPrime[n + 1]) {
      twins.push(n);
      isTwin[n] = 1;
    }
  }

  const canvas = byId("wave-canvas");
  const chart = byId("wave-chart");
  const context = canvas.getContext("2d");
  const graph = chart.getContext("2d");
  const panel = byId("wave-panel");
  const detail = byId("wave-detail");
  const tabs = [...document.querySelectorAll("[data-mode]")];
  const cameraButtons = [...document.querySelectorAll("[data-camera]")];
  const layerInputs = ["score", "primes", "twins"].map(key => byId("wave-show-" + key));
  const form = byId("wave-number-form");
  const input = byId("wave-number");
  const zoom = byId("wave-zoom");
  const range = byId("wave-limit");
  const stage = byId("wave-stage");
  const isolate = byId("wave-isolate");
  const spin = byId("wave-spin");
  const neighbors = byId("wave-neighbors");
  const neighborList = byId("wave-neighbor-list");
  const neighborNote = byId("wave-neighbor-note");
  const terms = byId("wave-terms");
  const initialMode = location.hash === "#twins" ? "twins" : "primes";
  const state = {
    mode: initialMode,
    selected: initialMode === "twins" ? 30 : 31,
    limit: maxN,
    explicitPick: false,
    stage: {primes: 3, twins: 3},
    layers: {primes: [true, true, false], twins: [true, true, true]},
    isolated: false,
    nearby: false,
    near: [],
    yaw: -.71,
    pitch: .36,
    zoom: 1,
    camera: "orbit",
    spin: false,
  };
  const palette = {
    positive: ["#20374d", "#224c61", "#286477", "#2f7c88", "#3b979c", "#52b7b9", "#73d9d4", "#97f5e1"],
    negative: ["#26344b", "#49405b", "#634960", "#805267", "#a05d71", "#c06a77", "#df7c7b", "#ffa092"],
  };
  const selectedColor = "#e9fbff";
  const primeColor = "#d7bcff";
  const twinColor = "#ffcf77";

  function scoreAt(n, i = state.stage[state.mode]) {
    if (state.mode === "primes") return data.primes[i][n - 2];
    return n % 6 === 0 ? data.twins[i][n / 6 - 1] : undefined;
  }

  function stageLabel(n, i) {
    if (state.mode === "primes") return count(primePrefixes[i]);
    if (n % 6 !== 0) return pairFractions[i] + "%";
    const k = pairCounts[n / 6 - 1];
    return pairFractions[i] + "% · " + count(Math.floor(k * pairFractions[i] / 100)) + " of " + count(k);
  }

  function sizeCanvas(node, ctx) {
    const rect = node.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (node.width !== width || node.height !== height) {
      node.width = width;
      node.height = height;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return [width / dpr, height / dpr];
  }

  let rendered = [];
  let frame = 0;
  let previousTime = 0;

  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function draw(time) {
    frame = 0;
    if (state.spin && previousTime) {
      state.yaw += .00023 * Math.min(time - previousTime, 40);
    }
    previousTime = state.spin ? time : 0;
    const [width, height] = sizeCanvas(canvas, context);
    const cx = width / 2;
    const cy = height * .45;
    const scale = Math.min(width, height) * .445 * state.zoom;
    const cosY = Math.cos(state.yaw);
    const sinY = Math.sin(state.yaw);
    const cosP = Math.cos(state.pitch);
    const sinP = Math.sin(state.pitch);
    const colors = state.layers[state.mode];
    const isPairs = state.mode === "twins";
    const values = data[state.mode][state.stage[state.mode]];
    const saturation = isPairs ? 2 : 1;
    const backdrop = context.createRadialGradient(cx, cy, 10, cx, cy, Math.max(width, height) * .6);
    backdrop.addColorStop(0, "#14233b");
    backdrop.addColorStop(.52, "#0b1425");
    backdrop.addColorStop(1, "#070d16");
    context.fillStyle = backdrop;
    context.fillRect(0, 0, width, height);

    function project(x, y, z) {
      const px = x * cosY - y * sinY;
      const py = x * sinY + y * cosY;
      const vertical = z * cosP + py * sinP;
      const depth = py * cosP - z * sinP;
      const factor = scale / (1 + depth * .13);
      return [cx + px * factor, cy - vertical * factor, depth];
    }

    context.lineWidth = 1;
    for (const radius of [.37, .68, 1]) {
      context.beginPath();
      for (let step = 0; step <= 64; step++) {
        const angle = TAU * step / 64;
        const [x, y] = project(radius * Math.cos(angle), radius * Math.sin(angle), 0);
        if (!step) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.strokeStyle = "#2c425d86";
      context.stroke();
    }
    context.setLineDash([3, 5]);
    context.strokeStyle = "#49617c75";
    for (const axis of [[1.03,0,0], [0,1.03,0], [0,0,1.03]]) {
      context.beginPath();
      const p = project(...axis);
      const q = project(...axis.map(value => -value));
      context.moveTo(p[0], p[1]);
      context.lineTo(q[0], q[1]);
      context.stroke();
    }
    context.setLineDash([]);

    function position(n) {
      const i = 4 * n;
      return project(points[i], points[i+1], points[i+2]);
    }

    rendered = [];
    function dot(n, color, radius, alpha, selectable = true) {
      const [x, y, depth] = position(n);
      if (x < -5 || y < -5 || x > width + 5 || y > height + 5) return;
      const r = Math.max(.65, radius * (1 - depth * .25));
      context.globalAlpha = alpha;
      context.fillStyle = color;
      if (r < 1.65) context.fillRect(x - r, y - r, 2 * r, 2 * r);
      else {
        context.beginPath();
        context.arc(x, y, r, 0, TAU);
        context.fill();
      }
      if (selectable) rendered.push([n, x, y]);
    }

    if (!state.isolated && colors[0]) {
      const stride = isPairs ? 6 : 1;
      const first = isPairs ? 6 : 2;
      const maxDots = width < 600 ? 4800 : 10500;
      const included = Math.min(1, maxDots * stride / state.limit) * 0x100000000;
      for (let n = first; n <= state.limit; n += stride) {
        if ((Math.imul(n, 2654435761) >>> 0) >= included) continue;
        const value = values[isPairs ? n / 6 - 1 : n - 2];
        const shade = Math.min(7, Math.floor(8 * Math.abs(value) / saturation));
        dot(n, palette[value < 0 ? "negative" : "positive"][shade], .9 + .55 * shade / 7, .52 + .35 * shade / 7);
      }
    }

    if (!state.isolated && colors[1]) {
      for (const n of primes) {
        if (n > state.limit) break;
        dot(n, primeColor, isPairs ? .87 : 1.11, isPairs ? .24 : .67);
      }
    }

    if (state.isolated || colors[2]) {
      for (const n of twins) {
        if (n > state.limit) break;
        dot(n, twinColor, state.isolated ? 2.02 : 1.73, state.isolated ? .93 : .88);
      }
    }
    context.globalAlpha = 1;
    if (state.near.length) {
      const [x, y] = position(state.selected);
      context.strokeStyle = "#a9f4eda0";
      for (const entry of state.near) {
        const [a, b] = position(entry.n);
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(a, b);
        context.stroke();
        dot(entry.n, "#a9f4ed", 3.1, 1);
      }
    }

    const [x, y] = position(state.selected);
    context.globalAlpha = 1;
    context.strokeStyle = selectedColor;
    context.lineWidth = 1.4;
    context.beginPath();
    context.arc(x, y, 7, 0, TAU);
    context.stroke();
    dot(state.selected, selectedColor, 3.05, 1);
    context.font = "600 12px system-ui, sans-serif";
    const label = count(state.selected);
    const labelWidth = context.measureText(label).width + 12;
    const left = Math.min(width - labelWidth - 3, Math.max(4, x + 12));
    const top = Math.min(height - 24, Math.max(3, y - 25));
    if (x >= 0 && y >= 0 && x <= width && y <= height) {
      context.fillStyle = "#0e1a2a";
      context.fillRect(left, top, labelWidth, 20);
      context.fillStyle = selectedColor;
      context.fillText(label, left + 6, top + 14);
    }
    if (state.spin) requestDraw();
  }

  function drawChart() {
    const [width, height] = sizeCanvas(chart, graph);
    graph.clearRect(0, 0, width, height);
    const score = [0, 1, 2, 3].map(i => scoreAt(state.selected, i));
    if (!score.every(Number.isFinite)) {
      graph.fillStyle = "#9cacc6";
      graph.font = "12px system-ui, sans-serif";
      graph.fillText("Select a multiple of six to see D.", 12, 31);
      return;
    }
    const min = Math.min(0, ...score);
    const max = Math.max(state.mode === "primes" ? 1 : 2, ...score);
    const x = i => 24 + i * (width - 51) / 3;
    const y = v => 13 + (max - v) / (max - min) * (height - 41);
    graph.font = "10px system-ui, sans-serif";
    graph.strokeStyle = "#32425b";
    graph.lineWidth = 1;
    graph.beginPath();
    graph.moveTo(9, y(0));
    graph.lineTo(width - 9, y(0));
    graph.stroke();
    graph.beginPath();
    for (let i = 0; i < score.length; i++) {
      if (!i) graph.moveTo(x(i), y(score[i]));
      else graph.lineTo(x(i), y(score[i]));
    }
    graph.strokeStyle = "#79ded9";
    graph.lineWidth = 1.75;
    graph.stroke();
    const labels = state.mode === "primes" ? ["500", "10k", "100k", "1M"] : ["25%", "50%", "75%", "100%"];
    for (let i = 0; i < score.length; i++) {
      graph.beginPath();
      graph.arc(x(i), y(score[i]), i === state.stage[state.mode] ? 4 : 2.5, 0, TAU);
      graph.fillStyle = i === state.stage[state.mode] ? "#ecffff" : "#79ded9";
      graph.fill();
      graph.fillStyle = "#9cacc6";
      graph.fillText(labels[i], x(i) - graph.measureText(labels[i]).width / 2, height - 8);
    }
    chart.setAttribute("aria-label", labels.map((label, i) => label + ": " + score[i].toFixed(4)).join(", "));
  }

  function nearest(n) {
    const result = [];
    const i = 4 * n;
    for (const m of primes) {
      if (m > state.limit) break;
      if (m === n) continue;
      const j = 4 * m;
      const d2 = (points[i] - points[j]) ** 2 + (points[i+1] - points[j+1]) ** 2 +
        (points[i+2] - points[j+2]) ** 2 + (points[i+3] - points[j+3]) ** 2;
      if (result.length === 3 && d2 > result[2].d2) continue;
      result.push({n: m, d2});
      result.sort((a, b) => a.d2 - b.d2 || a.n - b.n);
      if (result.length > 3) result.pop();
    }
    return result;
  }

  function updateNeighbors() {
    const available = !!isPrime[state.selected];
    neighbors.disabled = !available;
    neighbors.setAttribute("aria-pressed", String(available && state.nearby));
    neighbors.textContent = available && state.nearby ? "Hide 4D prime neighbors" : "Show 4D prime neighbors";
    state.near = available && state.nearby ? nearest(state.selected) : [];
    neighborList.hidden = state.near.length === 0;
    neighborNote.hidden = available && !state.nearby;
    neighborNote.textContent = available
      ? "Euclidean PUSS distances through " + count(state.limit) + ". The lines show their 3D projections."
      : "Select a verified prime to find its closest prime neighbors.";
    const rows = state.near.map(({n, d2}) => {
      const li = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = count(n);
      button.addEventListener("click", () => select(n));
      li.append(button, Math.sqrt(d2).toPrecision(6));
      return li;
    });
    neighborList.replaceChildren(...rows);
    requestDraw();
  }

  function historicalContribution(n, g) {
    const a = n - .5;
    const b = n + .5;
    const part = t => Math.sqrt(t) * (.5 * Math.cos(g * Math.log(t)) + g * Math.sin(g * Math.log(t)));
    return -2 * (part(b) - part(a)) / ((.25 + g * g) * Math.log(n));
  }

  function pairContribution(n, g) {
    return -4 * Math.PI * Math.sin(A - g / n) * Math.cos(g * Math.log(n)) /
      (A * Math.sin(A) * Math.sqrt(n) * Math.log(n));
  }

  function updateSignal() {
    const n = state.selected;
    const i = state.stage[state.mode];
    const pair = state.mode === "twins";
    const value = scoreAt(n, i);
    const full = pair && n % 6 === 0 ? pairCounts[n / 6 - 1] : 0;
    const used = pair ? Math.floor(full * pairFractions[i] / 100) : primePrefixes[i];
    byId("wave-signal-score").textContent = Number.isFinite(value)
      ? (pair ? "D " : "S ") + value.toFixed(5) : "No center score";
    byId("wave-stage-value").textContent = stageLabel(n, i) + (pair ? "" : " positive ordinates");
    byId("wave-stage-caption").textContent = pair
      ? "The cutoff changes with the selected center. The curve joins four computed sums."
      : "The curve joins four computed sums in order of increasing zero count.";
    const rows = firstZeros.slice(0, used).map(g => {
      const v = pair ? pairContribution(n, g) : historicalContribution(n, g);
      const li = document.createElement("li");
      li.textContent = "γ " + g.toFixed(4) + " → " + (v > 0 ? "+" : "") + v.toFixed(6);
      return li;
    });
    if (!rows.length) {
      const message = document.createElement("li");
      message.textContent = "No ordinates in this partial sum.";
      rows.push(message);
    }
    terms.replaceChildren(...rows);
    drawChart();
  }

  function select(n, user = true) {
    if (!Number.isInteger(n) || n < 2 || n > maxN) {
      detail.textContent = "Enter a whole number from 2 to " + count(maxN) + ".";
      return;
    }
    if (n > state.limit) {
      state.limit = [...range.options].map(option => Number(option.value)).find(value => value >= n);
      range.value = String(state.limit);
    }
    state.selected = n;
    if (user) state.explicitPick = true;
    input.value = String(n);
    const summary = document.createElement("span");
    summary.textContent = count(n) + (isPrime[n] ? " is prime." : " is composite.");
    if (isTwin[n]) summary.textContent += " It is a verified twin center.";
    detail.replaceChildren(summary);
    if (state.mode === "twins") {
      const ends = document.createElement("span");
      ends.className = "wave-endpoints";
      if (n === 2) {
        ends.textContent = "1 is not prime · 3 is prime.";
      } else {
        for (const m of [n - 1, n + 1]) {
          if (isPrime[m] && m <= maxN) {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = count(m) + " prime";
            button.addEventListener("click", () => select(m));
            ends.append(button);
          } else {
            const text = document.createElement("span");
            text.textContent = count(m) + (isPrime[m] ? " prime" : " composite");
            ends.append(text);
          }
        }
      }
      if (n % 6) {
        const center = Math.max(6, Math.round(n / 6) * 6);
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "Inspect center " + count(center);
        button.addEventListener("click", () => select(center));
        ends.append(button);
      }
      detail.append(ends);
    }
    const modeCount = state.mode === "twins"
      ? count(twins.filter(value => value <= state.limit).length) + " verified centers"
      : count(primes.filter(value => value <= state.limit).length) + " verified primes";
    byId("wave-extent-label").textContent = "n ≤ " + count(state.limit) + " · " + modeCount;
    updateSignal();
    updateNeighbors();
  }

  function setMode(mode, writeHash = true) {
    state.mode = mode;
    const tab = tabs.find(item => item.dataset.mode === mode);
    panel.setAttribute("aria-labelledby", tab.id);
    for (const item of tabs) {
      item.tabIndex = item === tab ? 0 : -1;
      item.setAttribute("aria-selected", String(item === tab));
    }
    byId("wave-scene-title").textContent = mode === "primes"
      ? "Prime scores on the cocoon" : "Sinusoidal scores at twin centers";
    state.layers[mode].forEach((enabled, index) => { layerInputs[index].checked = enabled; });
    stage.value = state.stage[mode];
    if (writeHash && location.hash !== "#" + mode) history.replaceState(null, "", "#" + mode);
    select(state.explicitPick ? state.selected : mode === "twins" ? 30 : 31, false);
  }

  function camera(name) {
    state.camera = name;
    if (name === "orbit") [state.yaw, state.pitch] = [-.71, .36];
    if (name === "top") [state.yaw, state.pitch] = [0, Math.PI / 2];
    if (name === "side") [state.yaw, state.pitch] = [0, 0];
    for (const button of cameraButtons) button.setAttribute("aria-pressed", String(button.dataset.camera === name));
    requestDraw();
  }

  function rotate(dx, dy) {
    state.yaw += dx;
    state.pitch = Math.min(Math.PI / 2, Math.max(-Math.PI / 2, state.pitch + dy));
    state.camera = "orbit";
    for (const item of cameraButtons) item.setAttribute("aria-pressed", String(item.dataset.camera === "orbit"));
    requestDraw();
  }

  function setZoom(value) {
    state.zoom = Math.max(.65, Math.min(3, value));
    zoom.value = String(Math.round(state.zoom * 100));
    requestDraw();
  }

  tabs.forEach(tab => {
    tab.addEventListener("click", () => setMode(tab.dataset.mode));
    tab.addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === "Home" ? tabs[0] : event.key === "End" ? tabs[1] : tabs.find(item => item !== tab);
      next.focus();
      setMode(next.dataset.mode);
    });
  });
  window.addEventListener("hashchange", () => setMode(location.hash === "#twins" ? "twins" : "primes", false));
  cameraButtons.forEach(button => button.addEventListener("click", () => {
    if (state.spin) setSpin(false);
    camera(button.dataset.camera);
  }));
  byId("wave-reset").addEventListener("click", () => {
    if (state.spin) setSpin(false);
    camera("orbit");
    setZoom(1);
  });
  form.addEventListener("submit", event => { event.preventDefault(); select(Number(input.value)); });
  range.addEventListener("change", () => {
    state.limit = Number(range.value);
    select(Math.min(state.limit, state.selected), false);
  });
  zoom.addEventListener("input", () => setZoom(Number(zoom.value) / 100));
  stage.addEventListener("input", () => {
    state.stage[state.mode] = Number(stage.value);
    updateSignal();
    requestDraw();
  });
  layerInputs.forEach((element, index) => element.addEventListener("change", () => {
    state.layers[state.mode][index] = element.checked;
    requestDraw();
  }));
  function setSpin(value) {
    state.spin = value;
    previousTime = 0;
    spin.setAttribute("aria-pressed", String(value));
    spin.textContent = value ? "Stop rotation" : "Auto-rotate";
    requestDraw();
  }
  spin.addEventListener("click", () => {
    if (!state.spin && state.camera !== "orbit") camera("orbit");
    setSpin(!state.spin);
  });
  isolate.addEventListener("click", () => {
    state.isolated = !state.isolated;
    isolate.setAttribute("aria-pressed", String(state.isolated));
    isolate.textContent = state.isolated ? "Show regular layers" : "Isolate twin centers";
    for (const item of layerInputs) item.disabled = state.isolated;
    requestDraw();
  });
  neighbors.addEventListener("click", () => { state.nearby = !state.nearby; updateNeighbors(); });
  for (const item of document.querySelectorAll("[data-example]")) {
    item.addEventListener("click", () => {
      setMode("twins");
      select(Number(item.dataset.example));
      input.focus();
    });
  }

  const pointers = new Map();
  let dragged = false;
  let startPoint = null;
  let pinch = 0;

  canvas.addEventListener("pointerdown", event => {
    if (event.button > 0) return;
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, [event.clientX, event.clientY]);
    if (pointers.size === 1) {
      startPoint = [event.clientX, event.clientY];
      dragged = false;
      pinch = 0;
    } else {
      dragged = true;
    }
    if (state.spin) setSpin(false);
  });

  canvas.addEventListener("pointermove", event => {
    const last = pointers.get(event.pointerId);
    if (!last) return;
    pointers.set(event.pointerId, [event.clientX, event.clientY]);
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const distance = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) setZoom(state.zoom * distance / pinch);
      pinch = distance;
      return;
    }
    if (!dragged && Math.hypot(event.clientX - startPoint[0], event.clientY - startPoint[1]) > 4) dragged = true;
    if (dragged) rotate((event.clientX - last[0]) * .012, (event.clientY - last[1]) * .012);
  });

  canvas.addEventListener("pointerup", event => {
    pointers.delete(event.pointerId);
    if (pointers.size || dragged) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    let best = state.selected;
    let distance = 15 ** 2;
    for (const [n, a, b] of rendered) {
      const d2 = (x - a) ** 2 + (y - b) ** 2;
      if (d2 < distance) [best, distance] = [n, d2];
    }
    if (distance < 15 ** 2) select(best);
  });
  canvas.addEventListener("pointercancel", event => pointers.delete(event.pointerId));
  canvas.addEventListener("wheel", event => {
    if (document.activeElement !== canvas) return;
    event.preventDefault();
    setZoom(state.zoom * Math.exp(-event.deltaY * .0016));
  }, {passive: false});
  canvas.addEventListener("keydown", event => {
    const arrows = {ArrowLeft: [-.13,0], ArrowRight: [.13,0], ArrowUp: [0,-.13], ArrowDown: [0,.13]};
    if (arrows[event.key]) {
      event.preventDefault();
      rotate(...arrows[event.key]);
    } else if (event.key === "+" || event.key === "=" || event.key === "-") {
      event.preventDefault();
      setZoom(state.zoom * (event.key === "-" ? .9 : 1.1));
    }
  });

  new ResizeObserver(() => requestDraw()).observe(canvas);
  new ResizeObserver(drawChart).observe(chart);
  setMode(initialMode, false);
})();
