(() => {
  'use strict';
  const slot = document.querySelector('.gallery-fact');
  if (!slot) return;
  const facts = [
    [
      "One prime has 53,000 decimal digits, the other 69,000. Pick the right base for each and they both read 11111.",
      "Meet the two giants",
      "x56.html#numbers"
    ],
    [
      "On a number line, the nearest prime to 2 is 3. In four-dimensional PUSS, it’s 3,527.",
      "Measure the gap",
      "puss.html#prime-neighbors"
    ],
    [
      "Set the little sieve to 10 and both 119 and 121 slip through. One is 7 × 17, the other is 11 squared.",
      "Try the sieve",
      "layers.html#small-sieve"
    ],
    [
      "Our little sieve gave us 97 different centers. Just 24 had a prime on each side and 22 had none.",
      "Open “How it works”",
      "layers.html#small-method"
    ],
    [
      "Is 9 prime? The same three zeta zeros help us test 9 and count the primes among 23 and 25.",
      "Compare the scores",
      "prime-tests.html#examples"
    ],
    [
      "Slide a square up by one unit before mapping it into PUSS. Its surface area can more than double.",
      "Move the square",
      "geometry.html#square"
    ],
    [
      "Two dots can look like one in 3D. In the lab’s example, their fourth coordinates are almost 0.30 apart.",
      "Try the overlap",
      "index.html#space"
    ],
    [
      "113,567 is prime. Its would-be twin, 113,569, turns out to be 337 squared.",
      "Spot the false signal",
      "squares.html"
    ],
    [
      "A twelve-pointed star appears at 162,756 in the zeta light show. Both neighboring numbers are composite.",
      "See the star",
      "resonance.html#explanation"
    ],
    [
      "Light up 1, 2, 4, 8 and so on. Our counter looks steady, but it swings about three millionths either way.",
      "Find the ripple",
      "twin-primes.html#tauber"
    ],
    [
      "In a model, we broke up 200 twin prime pairs by moving 200 dots. Counting dots by remainder modulo 210 revealed no change.",
      "Move a guest",
      "missing-twins.html#finite"
    ],
    [
      "We located the trillionth zeta zero above the real axis without first listing the other 999,999,999,999.",
      "Check the speed",
      "zero-speeds.html#example"
    ],
    [
      "At 106, 1,060, 10,600 and 106,000, sliding our window flips the twin prime count between odd and even. At 1,060,000 there’s no flip.",
      "Append a zero",
      "automata.html#windows"
    ],
    [
      "One of the simplest Julia sets is a perfect circle. Watch what happens when we stretch the input and switch lenses.",
      "Start with a circle",
      "sculpture-gallery.html#circle"
    ],
    [
      "Newton’s method can bounce forever between 0 and 1 while hunting for a root. One cubic sends each straight to the other.",
      "Follow the loop",
      "newton.html#cycle"
    ],
    [
      "A turn of 710 radians overshoots 113 full turns by just 0.00345 degrees. That tiny drift helps draw golden arcs.",
      "Trace the arcs",
      "index.html#spirals"
    ],
    [
      "The Cocoon’s inner shell takes up less than 4% of the limiting surface, yet nearly a third of the dots land there.",
      "Compare the shells",
      "neck.html#surface-density"
    ],
    [
      "As a dot races around a circle, its shadow runs up and down a diameter. Over one lap, the shadow travels just 2/π as far.",
      "Race the two dots",
      "geometry.html#shortcuts"
    ],
    [
      "In Zeta Split, the lilac arrow shrinks to a point at a zeta zero. The cyan arrow keeps its full length.",
      "Try “Next zero”",
      "zeta-split.html#plane"
    ],
    [
      "In our Dirichlet sculpture, two arrows meet at a right angle. Double that first height and they line up.",
      "Try “Right angle”",
      "dirichlet.html#plane"
    ]
  ];
  const preview = document.querySelector('[data-fact-deck]');
  const storageKey = 'gallery-facts:v1';
  const count = facts.length;
  const draw = (size) => Math.floor(Math.random() * size);
  const number = (i) => Number.isInteger(i) && i >= 0 && i < count;
  let storage = !preview;
  let memory = { bag: [], last: -1 };
  function readBag() {
    if (storage) {
      try {
        const saved = JSON.parse(sessionStorage.getItem(storageKey));
        if (saved && number(saved.last) && Array.isArray(saved.bag) &&
            saved.bag.length < count && saved.bag.every(number) &&
            !saved.bag.includes(saved.last) && new Set(saved.bag).size === saved.bag.length) return saved;
      } catch { storage = false; /* Storage can be blocked. Continue in this document. */ }
    }
    return memory;
  }
  function nextFact() {
    const { bag, last } = readBag();
    if (!bag.length) {
      for (let i = 0; i < count; i++) bag.push(i);
      for (let i = count - 1; i > 0; i--) {
        const j = draw(i + 1);
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      if (bag[count - 1] === last) {
        const j = draw(count - 1);
        [bag[j], bag[count - 1]] = [bag[count - 1], bag[j]];
      }
    }
    const index = bag.pop();
    memory = { bag, last: index };
    if (storage) {
      try { sessionStorage.setItem(storageKey, JSON.stringify(memory)); }
      catch { storage = false; /* No persistent fallback or network requests. */ }
    }
    return index;
  }
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  // Reuse the exhibit's own buttons even if the preset hash is already active.
  function localPreset(event) {
    if (event.defaultPrevented || event.button || event.altKey || event.ctrlKey ||
        event.metaKey || event.shiftKey) return;
    const link = event.currentTarget;
    if (link.pathname !== location.pathname) return;
    const preset = {
      '#circle': ['[data-preset="circle"]', '#cloud'],
      '#cycle': ['#try-loop', '#plane'],
      '#plane': [document.querySelector('#right') ? '#right' : '#next', '#plane']
    }[link.hash];
    if (!preset) return;
    let control = document.querySelector(preset[0]);
    if (control?.id === 'next' && control.disabled) control = document.querySelector('#previous');
    const target = document.querySelector(preset[1]);
    if (!control || !target) return;
    event.preventDefault();
    control.click();
    target.scrollIntoView({block: 'center', behavior: 'instant'});
    (target.hasAttribute('tabindex') ? target : control).focus({preventScroll:true});
  }
  function render(node, index, measure = false) {
    const [text, title, path] = facts[index];
    const link = el(measure ? 'span' : 'a', 'fact-link', title);
    if (!measure) link.href = preview ? 'https://math.princ.biz/' + path : path;
    if (!measure && !preview) link.addEventListener('click', localPreset);
    node.replaceChildren(document.createTextNode(text + ' '), link);
    if (path === 'x56.html#numbers') {
      const badge = el(measure ? 'span' : 'a', 'fact-status', 'Awaiting T5K verification');
      if (!measure) {
        badge.href = 'https://t5k.org/primes/status.php?hours=0';
        badge.rel = 'noreferrer';
      }
      node.append(' ', badge);
    }
  }
  const heading = el('span', 'fact-heading', 'Did you know?');
  const icon = el('span', 'fact-orbit');
  icon.setAttribute('aria-hidden', 'true');
  heading.prepend(icon);
  const holder = el('div', 'fact-holder');
  const content = el('p', 'fact-copy');
  content.setAttribute('aria-live', 'polite');
  content.setAttribute('aria-atomic', 'true');
  holder.append(content);
  const button = el('button', 'fact-action', 'Another one');
  button.type = 'button';
  let current = -1;
  let active = false;
  function show(index) {
    current = index;
    render(content, index);
    if (preview) preview.querySelector('output').textContent =
      String(index + 1).padStart(2, '0') + ' / ' + count;
  }
  // Reserve the tallest note at this width. The live paragraph and button stay in place.
  let measured = 0;
  function fit() {
    const width = holder.getBoundingClientRect().width;
    if (!width || width === measured) return;
    measured = width;
    const gauge = el('p', 'fact-copy fact-gauge');
    gauge.setAttribute('aria-hidden', 'true');
    holder.append(gauge);
    let tallest = 0;
    for (let i = 0; i < count; i++) {
      render(gauge, i, true);
      tallest = Math.max(tallest, gauge.getBoundingClientRect().height);
    }
    gauge.remove();
    holder.style.minHeight = Math.ceil(tallest) + 'px';
  }
  function another() {
    let candidate = nextFact();
    if (preview && candidate === current) candidate = nextFact();
    show(candidate);
  }
  button.addEventListener('click', another);
  function open() {
    const visible = !slot.hidden && (!slot.dataset.view || ['#shell', '#lastura'].includes(location.hash));
    if (visible && !active) {
      if (!slot.childNodes.length) {
        slot.append(heading, holder, button);
        if ('ResizeObserver' in window) new ResizeObserver(() => requestAnimationFrame(fit)).observe(holder);
        else window.addEventListener('resize', fit);
      }
      another();
      fit();
    }
    active = visible;
  }
  if (slot.dataset.view) {
    window.addEventListener('hashchange', open);
    window.addEventListener('popstate', open);
  }
  window.addEventListener('pagehide', () => { active = false; });
  window.addEventListener('pageshow', open);
  open();
  if (!preview) return;
  function manual(index) {
    // A card picked by hand is already seen in the current cycle.
    memory = { bag: memory.bag.filter(i => i !== index), last: index };
    show(index);
  }
  preview.querySelector('[data-prev]').onclick = () => manual((current + count - 1) % count);
  preview.querySelector('[data-next]').onclick = () => manual((current + 1) % count);
  const list = preview.querySelector('ol');
  facts.forEach((fact, i) => {
    const item = el('li', 'item');
    render(item, i);
    list.append(item);
  });
})();
