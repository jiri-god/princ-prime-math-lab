(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const modulus = 77;
  const rows = [Array(modulus).fill(0n)];
  rows[0][0] = 1n;
  for (let j = 1; j <= 512; j++) {
    const next = Array(modulus).fill(0n);
    rows[j - 1].forEach((count, r) => {
      for (const block of [13, 31]) next[(100 * r + block) % modulus] += count;
    });
    rows.push(next);
  }
  const abs = n => n < 0n ? -n : n;
  const pretty = value => {
    const text = Math.abs(value) < .001 ? value.toExponential(8) : value.toPrecision(9);
    return text.replace(/\.0+$/, '').replace(/e([+-]?\d+)$/, ' × 10^$1').replaceAll('-', '−');
  };
  const graph = byId('residue-plot');
  const controls = Array.from(byId('lengths').querySelectorAll('button'));
  const zoom = byId('magnify');
  let length = 32;
  function show(j) {
    length = j;
    byId('blocks').value = j;
    for (const b of controls) b.setAttribute('aria-pressed', Number(b.value) === j);
    const total = 2n ** BigInt(j);
    const diffs = rows[j].map(n => 77n * n - total);
    const worst = diffs.reduce((best,d,i) => abs(d) > abs(diffs[best]) ? i : best, 0);
    const peak = abs(diffs[worst]);
    const maximum = Number(peak) / Number(total);
    const range = zoom.checked ? maximum : Math.max(1, Math.ceil(maximum));
    byId('maximum').textContent = pretty(maximum);
    byId('span').textContent = j + (j === 1 ? ' block' : ' blocks') + ' · ' + (2 * j) + ' digits';
    byId('occupied').textContent = rows[j].filter(n => n).length + ' of 77 remainders reached';
    byId('worst').textContent = 'Largest difference at remainder ' + worst +
      (diffs[worst] > 0n ? ' (above average)' : ' (below average)');
    byId('extent').textContent = 'Scale ±' + pretty(range);
    const bars = diffs.map((diff, i) => {
      const height = 88 * Number(diff) / Number(total) / range;
      const rect = document.createElementNS('http://www.w3.org/2000/svg','rect');
      rect.setAttribute('x', 10 * i + .8);
      rect.setAttribute('width', 8.4);
      rect.setAttribute('y', 98 - Math.max(height, 0));
      rect.setAttribute('height', Math.abs(height));
      rect.setAttribute('fill', diff >= 0n ? '#81efe2' : '#ffd28c');
      return rect;
    });
    byId('bars').replaceChildren(...bars);
    graph.setAttribute('aria-label', 'Relative differences for remainders 0 to 76. ' +
      byId('occupied').textContent + '. ' + byId('worst').textContent + '.');
    byId('details-count').textContent = rows[j][worst].toLocaleString('en-US');
    byId('details-total').textContent = total.toLocaleString('en-US');
    byId('worst-id').textContent = worst;
  }
  for(const b of controls) b.addEventListener('click', () => show(Number(b.value)));
  byId('blocks').addEventListener('input', e => show(Number(e.target.value)));
  zoom.addEventListener('click', () => show(length));
  show(length);
  byId('mixing').hidden = false;
})();
