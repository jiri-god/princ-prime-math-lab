'use strict';

(() => {
  const get = id => document.getElementById(id);
  const rows = [...document.querySelectorAll('.window')];
  const steps = [
    {k:2, bits:[0,0], why:'Same parity. The departing pair must match (29, 31) at k = 5. The other arrival contains 25, a multiple of five.'},
    {k:5, bits:[0,0], why:'Same again. Follow (59, 61) at k = 10. The other arrival contains 65, a multiple of five.'},
    {k:10, bits:[0,1], why:'A switch! The departing pair and (119, 121) at k = 20 give opposite answers. The other arrival contains 125.'},
    {k:20, why:'Stop here. 119 = 7 × 17, so this pair fails. One switch takes us back to a hit. The starting pair (11, 13) is a twin.'}
  ];
  const exception = {k:16, bits:[1,1], why:'95 = 5 × 19 already rules out this pair. Both incoming pairs (191, 193) and (197, 199) are twins. The count rises from 5 to 7, still odd.'};
  let index = 0;
  let compare = false;

  function render() {
    const {k, bits, why} = compare ? exception : steps[index];
    get('start2').setAttribute('aria-pressed', String(!compare));
    get('start16').setAttribute('aria-pressed', String(compare));
    get('pair').textContent = 'k = ' + k + '   ·   (' + (6*k-1) + ', ' + (6*k+1) + ')';
    get('progress').textContent = compare ? 'Two arrivals' : 'Step ' + (index+1) + ' of 4';
    get('answer').hidden = !!bits;
    get('comparison').hidden = !bits;
    if (bits) rows.forEach((row,i) => {
      const start = k+i;
      row.querySelector('.interval').textContent = '[' + (6*start-1) + ', ' + (12*start-2) + ')';
      const cells = row.querySelector('.cells');
      cells.replaceChildren();
      for (let j=k; j<=2*k+1; j++) {
        const cell = document.createElement('i');
        cell.className = j<start || j>=2*start ? 'absent' : j===k ? 'leaving' : j>=2*k ? 'entering' : 'shared';
        cells.append(cell);
      }
      const label = row.querySelector('strong');
      label.textContent = bits[i] ? 'Odd' : 'Even';
      label.className = bits[i] ? 'odd' : 'even';
    });
    get('reason').textContent = why;
    get('previous').disabled = index === 0;
    get('next').textContent = compare ? 'Try k = 2 →' : !bits ? 'Restart ↺' : 'Next step →';
  }
  function show(other, nextIndex) {
    compare = other;
    index = nextIndex;
    render();
  }
  get('start2').onclick = () => show(false, 0);
  get('start16').onclick = () => show(true, 0);
  get('previous').onclick = () => show(false, Math.max(0,index-1));
  get('next').onclick = () => show(false, compare ? 0 : (index+1)%steps.length);
  render();
  get('reader').hidden = false;
})();
