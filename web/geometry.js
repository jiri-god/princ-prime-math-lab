// One ideal lap and its projection. The table uses the numerical checker.
(() => {
  const byId = id => document.getElementById(id);
  const phase = byId('lap-phase');
  const play = byId('lap-play');
  let frame = 0, last = 0, angle = 180;
  function paint(value) {
    angle = value;
    const t = value * Math.PI / 180;
    const x = 112 + 68 * Math.sin(t), y = 85 - 68 * Math.cos(t);
    const low = value < 180 ? y : 153;
    byId('lap-ring').setAttribute('d', value === 360 ?
      'M112 17A68 68 0 1 1 112 153A68 68 0 1 1 112 17' :
      'M112 17A68 68 0 ' + (value > 180 ? 1 : 0) + ' 1 ' + x + ' ' + y);
    byId('lap-dot').setAttribute('cx', x);
    byId('lap-dot').setAttribute('cy', y);
    byId('lap-shadow').setAttribute('cy', y);
    byId('lap-line').setAttribute('d', 'M288 17V' + low);
    byId('lap-guide').setAttribute('d', 'M' + x + ' ' + y + 'H288');
    phase.value = Math.round(angle);
    byId('lap-angle').textContent = Math.round(angle) + '°';
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    play.textContent = 'Play lap';
  }
  function advance(now) {
    paint(Math.min(360, angle + Math.max(0, now - last) * .06));
    last = now;
    if (angle === 360) stop();
    else frame = requestAnimationFrame(advance);
  }
  play.addEventListener('click', () => {
    if (frame) return stop();
    if (angle === 360) paint(0);
    play.textContent = 'Pause';
    last = performance.now();
    frame = requestAnimationFrame(advance);
  });
  phase.addEventListener('input', () => { stop(); paint(+phase.value); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  paint(0);
  document.querySelector('.lap-controls').hidden = false;

  const examples = [
    [10, '0.298479', '4.013211', '2.588371', '0.64496269'],
    [30, '0.083970', '10.139720', '6.460847', '0.63718196'],
    [100, '0.024396', '39.740081', '25.299917', '0.63663476'],
    [300, '0.008099', '120.797303', '76.901995', '0.63662013'],
    [1000, '0.002428', '403.255886', '256.720692', '0.63661983']
  ];
  const turns = document.querySelectorAll('.geo-options button');
  function select(index) {
    const [k, ...values] = examples[index];
    turns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
    byId('geo-k').textContent = k.toLocaleString('en-US');
    byId('geo-t').textContent = ((2*k*k+1)**2).toLocaleString('en-US');
    ['chord', 'sheet', 'volume', 'ratio'].forEach((name, i) => { byId('geo-'+name).textContent = values[i]; });
  }
  turns.forEach((button, index) => button.addEventListener('click', () => select(index)));
  select(2);
  document.querySelector('.geo-options').hidden = false;
})();
