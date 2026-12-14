'use strict';

(() => {
  const get = id => document.getElementById(id);
  const number = n => n.toLocaleString('en-US');
  const tests = [...document.querySelectorAll('#tests > div')];
  let step = 0;

  // Trial division on the five example inputs only.
  function factor(n) {
    for (let p = 2; p*p <= n; p++) {
      if (n % p === 0) return p;
    }
    return 0;
  }
  function render() {
    const k = 106 * 10**step;
    get('counter').textContent = step + ' of 4 zeros';
    get('zeros').textContent = '0'.repeat(step);
    let count = 0;
    [6*k,12*k,12*k+6].forEach((m,i) => {
      const row = tests[i];
      const left = factor(m-1);
      const right = factor(m+1);
      // At the last step use the same three witnesses as the return proof.
      const p = step === 4 ? [left, right, left][i] : left || right;
      const composite = p === left ? m-1 : m+1;
      row.classList.toggle('hit', !p);
      row.querySelector('strong').textContent = number(m-1) + ' & ' + number(m+1);
      row.querySelector('small').textContent = p
        ? number(composite) + ' = ' + p + ' × ' + number(composite/p)
        : 'Twin primes';
      if (!p) count++;
    });
    get('output').textContent = count%2 ? 'Flip · 1' : 'No flip · 0';
    get('output').classList.toggle('off',count%2===0);
    get('reason').textContent = [
      'The third pair enters the window. One arrival flips the bit.',
      'This time the first pair leaves. Losing one pair flips the bit too.',
      'The first pair leaves again. Three flips so far.',
      'The second pair enters. Will a fourth zero keep the run going?',
      'All three pairs fail. The count stays the same at the next window.'
    ][step];
    get('back').disabled = step === 0;
    get('next').textContent = step === 4 ? 'Restart ↺' : 'Append 0 →';
  }
  get('next').onclick = () => { step = (step+1)%5; render(); };
  get('back').onclick = () => { step = Math.max(0,step-1); render(); };
  render();
  get('machine').hidden = false;
})();
