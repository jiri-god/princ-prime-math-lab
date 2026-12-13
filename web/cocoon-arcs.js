"use strict";
(() => {
  const panel = document.getElementById("spirals");
  const plots = [...panel.querySelectorAll("canvas")];
  const buttons = [...panel.querySelectorAll("[data-arcs]")];
  const turn = panel.querySelector("input");
  const status = panel.querySelector('[role="status"]');
  const limit = 200000, prime = primeFlags(limit);
  const sides = [[], []];
  for (let n = 3; n <= limit; n += 10) {
    const m = Math.floor((Math.floor(Math.sqrt(n - 1)) + 1) / 2);
    const offset = (2 * m + 1) ** 2 - n;
    const [dx, dy] = startDisplacement(n);
    // Follow the same corner convention as ulam(). Keep only the outer branches.
    const left = offset >= 2 * m && offset < 4 * m && dx > 0;
    const right = offset >= 6 * m && dx < 0;
    if (left || right) sides[left ? 0 : 1].push({n, dx, phi: Math.atan2(dy, dx)});
  }

  const compact = window.matchMedia("(max-width: 680px)");
  let mode = "all";
  function redraw() {
    const dotSize = compact.matches ? 2.5 : 1.65;
    const goldSize = compact.matches ? 6.6 : 4.7;
    const counts = plots.map((canvas, side) => {
      const ctx = canvas.getContext("2d");
      const half = canvas.width / 2, scale = half / 1.12;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const points = sides[side].filter(({n}) => mode === "all" || prime[n] === +(mode === "primes"));
      let count = 0;
      for (const highlight of [false, true]) {
        ctx.fillStyle = highlight ? "#ffc181" : mode === "all" ? "#8fede16e" : "#8fede193";
        ctx.shadowBlur = highlight ? 7 : 0;
        ctx.shadowColor = "#ffad5577";
        for (const {n, dx, phi} of points) {
          if ((n % 710 === 3) !== highlight) continue;
          const theta = turn.checked ? phi - n : phi;
          const x = half + scale * dx * Math.cos(theta);
          const y = half - scale * dx * Math.sin(theta);
          ctx.beginPath();
          ctx.arc(x, y, highlight ? goldSize : dotSize, 0, 2 * Math.PI);
          ctx.fill();
          if (highlight) count++;
        }
      }
      return count;
    });
    document.getElementById('arc-three').hidden = !turn.checked || mode === 'composites';
    status.textContent = 'Gold dots · ' + counts[0] + ' on the left, ' + counts[1] + ' on the right. ' +
      (turn.checked ? 'Trace each arc from the center out.' : 'Without the turn, each fan gathers into one narrow arc.');
  }
  for (const button of buttons) button.addEventListener("click", () => {
    mode = button.dataset.arcs;
    for (const item of buttons) item.setAttribute("aria-pressed", String(item === button));
    redraw();
  });
  turn.addEventListener("change", redraw);
  compact.addEventListener("change", redraw);
  redraw();
})();
