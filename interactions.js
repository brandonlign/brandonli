(() => {
  'use strict';

  // The illustration is an optional enhancement. The SVG works without it.
  const motion = document.querySelector('#motion');
  if (window.OrbitPlate) {
    const syncButton = () => motion.setAttribute('aria-label', OrbitPlate.paused ? 'Play animation' : 'Pause animation');
    motion.parentElement.hidden = false;
    motion.addEventListener('click', () => {
      OrbitPlate.setPaused(!OrbitPlate.paused);
      syncButton();
    });
    syncButton();
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', syncButton);
  }

  // Pauli rows from the 17-qubit certificate:
  // github.com/brandonlign/quantum/blob/main/codes/17-5-5/verification/generators.txt
  const generators = [
    'ZZZZZZIIIYYYZZZII',
    'XXXYYYIIIZZZXXXII',
    'YYYIIIZZZYYYXXXII',
    'ZZZIIIXXXZZZYYYII',
    'ZZIIYYZIZYYIZXYIZ',
    'IZZYIYZZIIYYYZXIY',
    'ZYXYIYZXYZYXZZIIZ',
    'XZYYYIYZXXZYIZZIY',
    'ZXYYXZZXYIXXXYZYZ',
    'YZXZYXYZXXIXZXYXY',
    'IIIZYXZXYIZZXYZZI',
    'IIIXZYYZXZIZZXYYI'
  ];
  const grid = document.querySelector('#code-grid');
  const qubit = document.querySelector('#qubit');
  function showFlip() {
    const col = Number(qubit.value) - 1;
    // A single X error anticommutes precisely with the Y and Z checks here.
    const bits = generators.map(row => 'YZ'.includes(row[col]));
    const nodes = [];
    generators.forEach((row, i) => {
      const y = 39 + i * 25;
      if (bits[i]) {
        nodes.push(`<path d="M${19 + col * 29} ${y}H528" stroke="#fff" stroke-opacity=".32" stroke-width="1"/>`);
      }
      for (let j = 0; j < row.length; j++) {
        const x = 19 + 29 * j;
        const active = col === j;
        const fill = active ? '#141826' : '#f6f4ea';
        if (row[j] === 'I') {
          nodes.push(`<circle cx="${x}" cy="${y}" r="2" fill="${fill}" fill-opacity=".56"/>`);
        } else {
          const shape = {
            X: 'M-5-5 5 5M-5 5 5-5',
            Y: 'M-5-5 0 0 5-5M0 0V6',
            Z: 'M-5-5H5L-5 5H5'
          }[row[j]];
          nodes.push(`<path d="${shape}" transform="translate(${x} ${y})" stroke="${fill}" stroke-width="${active ? 2.9 : 2.1}" stroke-linecap="round" stroke-linejoin="round"/>`);
        }
      }
      nodes.push(`<circle cx="528" cy="${y}" r="7.2" stroke="${bits[i] ? '#141826' : '#b4c8ff'}" stroke-width="1.7" fill="${bits[i] ? '#ff966e' : '#204dcc'}"/>`);
    });
    const arrow = 19 + 29 * col;
    grid.innerHTML = `<svg viewBox="0 0 548 344" fill="none">
      <rect x="${arrow-11}" y="22" width="22" height="309" rx="11" fill="#ffb99a"/>
      <path d="M${arrow-6} 4h12l-6 9z" fill="#ffb99a"/>
      <path d="M503 21v311" stroke="currentColor" stroke-opacity=".65"/>
      ${nodes.join('')}
    </svg>`;
    document.querySelector('#site').textContent = String(col + 1).padStart(2, '0');
    document.querySelector('#checks').textContent = bits.filter(Boolean).length + ' of 12 detect it';
  }
  qubit.addEventListener('input', showFlip);
  showFlip();

  // Two exact witness posets, with order increasing from bottom to top.
  // github.com/brandonlign/width-two
  const examples = [
    {a:22, b:21, edges:[[1,17],[13,18]], numerator:2098, denominator:'3,179,576,907'},
    {a:28, b:33, edges:[[1,27],[5,33]], numerator:233, denominator:'872,541,560'}
  ];
  const chainBox = document.querySelector('#chains');
  const explanation = document.querySelector('#comparisons');
  function drawPoset(i) {
    const {a,b,edges,numerator,denominator} = examples[i];
    const rail = (n, side) => Array.from({length:n}, (_,k) => {
      const v = k/(n-1);
      return [
        Math.round(274 + side * (145 + 50 * Math.sin(v * Math.PI)) + 48 * (v-.5)),
        Math.round(363 - v * 339)
      ];
    });
    const left = rail(a,-1), right = rail(b,1);
    let svg = '<svg viewBox="0 0 548 396" fill="none">';
    for (const [points,color] of [[left,'#204dcc'],[right,'#141826']]) {
      svg += `<polyline stroke="${color}" stroke-width="2.15" points="${points.map(p=>p.join(',')).join(' ')}"/>`;
      for (const [x,y] of points) svg += `<circle cx="${x}" cy="${y}" r="${i ? 4.2:5.15}" fill="${color}"/>`;
    }
    for (const [s,t] of edges) {
      const [x,y]=left[s-1], [u,v]=right[t-1];
      svg += `<path d="M${x} ${y} Q${x + .55*(u-x)} ${v} ${u} ${v}" stroke="#f54b27" stroke-width="2.75"/>`;
      for (const [m,n] of [[x,y],[u,v]]) svg+=`<circle cx="${m}" cy="${n}" r="6.25" fill="#f54b27" stroke="#141826" stroke-width="1.4"/>`;
    }
    svg += `<g stroke="#141826" stroke-width="1.3"><path d="M35 165v-44l-6 7m6-7 6 7M503 277v-44l-6 7m6-7 6 7"/></g>
    <g text-anchor="middle" fill="#141826">
      <text x="302" y="250" font-family="DM Mono, monospace" font-size="13" letter-spacing="1.2">LINEAR COEFFICIENT</text>
      <text x="302" y="287" font-family="Fraunces, Georgia, serif" font-size="30">−${numerator}</text>
      <path d="M201 298h202" stroke="#141826" stroke-width="1.5"/>
      <text x="302" y="329" font-family="Fraunces, Georgia, serif" font-size="28">${denominator}</text>
    </g></svg>`;
    chainBox.innerHTML = svg;
    explanation.textContent = `Two chains of ${a} and ${b} elements. Extra comparisons in red.`;
    chainBox.setAttribute('aria-label', `Linear coefficient: negative ${numerator} divided by ${denominator}.`);
    chainBox.removeAttribute('aria-hidden');
    chainBox.setAttribute('role','img');
  }
  function bindPair(selector,onChange) {
    const choices = document.querySelectorAll(selector);
    for (const choice of choices) {
      choice.addEventListener('click', () => {
        choices.forEach(other => other.setAttribute('aria-pressed', String(other === choice)));
        onChange(choice);
      });
    }
  }
  bindPair('[data-example]',button => drawPoset(Number(button.dataset.example)));
  drawPoset(0);

  // Unmodified model phrases from demo/examples.json, clip 00190.
  const transcript = document.querySelector('#transcript');
  const mixed = transcript.innerHTML;
  bindPair('[data-model]', button => {
    transcript.innerHTML = button.dataset.model === 'mixed' ? mixed : 'That you have <i>no</i> favorite food?';
  });
  document.querySelectorAll('.interactive').forEach(el => {el.hidden = false;});
})();

