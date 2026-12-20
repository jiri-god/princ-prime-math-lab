/* Each half-circle is the score of a prime square. The other scores are 1 and 0. */
(() => {
  const panel = document.getElementById('light');
  const controls = panel.querySelector('.modes');
  const reading = panel.querySelector('.reading');
  const key = panel.querySelector('.key');
  const ordinary = {text: reading.textContent, key: key.textContent};
  const modes = {
    total: {
      key: 'Each group contains two pairs. All you get to see is the sum of their scores.',
      text: 'Both groups score one. Can you tell which contains twin primes? Choose Pairs to see inside.'
    },
    pairs: ordinary,
    squares: {
      key: 'Each ring now shows the square of the neighbor’s score. Add the squares in each group.',
      text: 'Group A drops to ¼ + ¼ = ½. Group B stays at 1 + 0 = 1. The second reading tells these groups apart.'
    }
  };
  const buttons = controls.querySelectorAll('button');
  function choose(mode) {
    panel.dataset.mode = mode;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(mode === button.dataset.choice));
    }
    const squared = mode === 'squares';
    panel.querySelector('.group b').textContent = squared ? '½' : '1';
    for (const lamp of panel.querySelectorAll('.half .ring span')) {
      lamp.textContent = squared ? '¼' : '½';
    }
    key.textContent = modes[mode].key;
    reading.textContent = modes[mode].text;
  }
  for (const button of buttons) {
    button.addEventListener('click', () => choose(button.dataset.choice));
  }
  controls.hidden = false;
})();
