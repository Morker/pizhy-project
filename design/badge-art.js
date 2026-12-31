/* Pizhy badges: one medal per badge. The level sets the colour and the shape, the badge sets the drawing.
   badgeArt(id, locked) gives an svg. Locked medals are plain navy. Yellow is only on the measuring board. */
(() => {
  const LEVEL = { first: 'common', toman: 'common', n10: 'common', free5: 'rare', kinds5: 'rare', cm80: 'rare', n25: 'epic', sea10: 'legend', days7: 'common', days30: 'epic', days100: 'legend' };
  /* light, middle and dark metal, then the face */
  const METAL = { common: ['#eaf2f7', '#9fb4c4', '#55697a', '#30475a'], rare: ['#c4deff', '#4a90f5', '#1b4c9e', '#12387a'], epic: ['#e9dbff', '#a06bf5', '#54299e', '#3d1c78'], legend: ['#ffe2c9', '#ff8a3d', '#ad3f0e', '#74230a'], locked: ['#48708f', '#2c506e', '#1a374f', '#0b2239'] };
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const at = (r, a) => [60 + r * Math.sin(a), 60 - r * Math.cos(a)], P = l => l.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');
  /* outer edge as [corners, far radius, near radius, face radius] */
  const EDGE = { common: [60, 54, 54, 44], rare: [6, 58, 58, 47], epic: [16, 58, 49, 41], legend: [32, 59, 50, 41] };
  function frame(level, m) {
    const [n, R, r, f] = EDGE[level], out = [], inn = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; out.push(at(i % 2 ? r : R, a)); inn.push(at(f, a)) }
    /* each side of the rim is lit from the top left, like cut metal */
    const rim = out.map((p, i) => { const q = out[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), k = (dx / l * .8 - dy / l * .6), t = (k + 1) / 2, c = t > .5 ? mix(m[1], m[0], (t - .5) * 2) : mix(m[2], m[1], t * 2); return `<path d="M${P([p, q, inn[(i + 1) % n], inn[i]])}Z" fill="${c}" stroke="${c}" stroke-width=".6"/>` }).join('');
    const face = level === 'rare' ? `<path d="M${P(inn)}Z" fill="${m[3]}"/><path d="M${P(inn.map((p, i) => at(f - 4, i / n * Math.PI * 2)))}Z" fill="none" stroke="${m[1]}" stroke-width="1.5"/>` : `<circle cx="60" cy="60" r="${f}" fill="${m[3]}"/><circle cx="60" cy="60" r="${f - 3.5}" fill="none" stroke="${m[1]}" stroke-width="1.5" ${level === 'legend' ? 'stroke-dasharray="1.5 4.37" stroke-linecap="round" style="stroke-width:3"' : ''}/>`;
    return rim + face;
  }
  const fish = (x, y, s, turn, c) => `<path transform="translate(${x} ${y}) rotate(${turn}) scale(${s}) translate(-10 -10)" d="M4.600 7.600 7.400 9.600C9 7.600 12.600 7 15.400 10 12.600 13 9 12.400 7.400 10.400L4.600 12.400 5.400 10Z" fill="${c}"/>`;
  const wave = (y, c, x = 38, n = 4) => `<path d="M${x} ${y}q5.500-6 11 0${'t11 0'.repeat(n - 1)}" fill="none" stroke="${c}" stroke-width="3.500" stroke-linecap="round"/>`;
  const num = (t, y, size, c) => `<text x="60" y="${y}" font-size="${size}" font-weight="800" text-anchor="middle" fill="${c}">${t}</text>`;
  /* a flame with the number of days */
  const days = (n, m) => `<path d="M61 21c3 12 24 21 24 44a25 25 0 0 1-50 0c0-11 6-17 10-24 2 5 4 7 7 8 1-11 3-20 9-28Z" fill="${m[1]}"/><path d="M60 48c3 7 16 11 16 23a16 16 0 0 1-32 0c0-11 13-15 16-23Z" fill="${m[3]}"/>${num(n, n > 99 ? 79 : 80, n > 99 ? 17 : 22, m[0])}`;
  const DRAW = {
    days7: m => days(7, m), days30: m => days(30, m), days100: m => days(100, m),
    /* a hook */
    first: m => `<g fill="none" stroke="${m[0]}" stroke-width="6.500" stroke-linecap="round" stroke-linejoin="round"><circle cx="72" cy="35" r="5.500" stroke-width="5"/><path d="M72 42V69a14.500 14.500 0 0 1-29 0V57l10 9"/></g>`,
    /* the toman itself, from the approved art */
    toman: (m, lock) => { const [w, h] = badgeArt.size.toman; return `${lock ? '' : `<circle cx="60" cy="60" r="39" fill="#a9cbdc"/><path d="M24.600 76a39 39 0 0 0 70.800 0Z" fill="#7fa9c0"/>`}<image href="assets/fish-toman.png" x="8" y="${60 - 52 * h / w}" width="104" height="${104 * h / w}" style="image-rendering:auto;${lock ? 'filter:brightness(0) invert(.4) sepia(1) hue-rotate(165deg) saturate(1.7)' : ''}"/>` },
    /* a float in the water */
    n10: m => `<path d="M60 23v14" stroke="${m[0]}" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="58" r="22" fill="${m[0]}"/><path d="M38 58a22 22 0 0 1 44 0Z" fill="${m[1]}"/>${num(10, 67, 27, m[3])}${wave(88, m[1], 38)}`,
    /* a fish going back to the water */
    free5: m => `${fish(60, 47, 3.7, 38, m[0])}${wave(77, m[1])}${wave(87, m[1], 43.500, 3)}`,
    /* five fish swimming in a ring */
    kinds5: m => [0, 1, 2, 3, 4].map(i => { const a = i / 5 * Math.PI * 2, [x, y] = at(24, a); return fish(x.toFixed(1), y.toFixed(1), 2.1, i * 72, i % 2 ? m[1] : m[0]) }).join(''),
    /* the measuring board */
    cm80: (m, lock) => { const y = lock ? m[0] : '#ffc42e', d = lock ? m[3] : '#051a2e'; return `${num(80, 60, 38, m[0])}<rect x="25" y="67" width="70" height="17" rx="2.500" fill="${y}"/><path d="${[...Array(11)].map((_, i) => `M${30 + i * 6} 67v${i % 5 ? 6 : 11}`).join('')}" stroke="${d}" stroke-width="2.200"/>` },
    /* a reel */
    n25: m => `<circle cx="60" cy="60" r="29" fill="none" stroke="${m[1]}" stroke-width="6"/>${[...Array(10)].map((_, i) => { const [x, y] = at(29, i / 10 * Math.PI * 2); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.200" fill="${m[3]}"/>` }).join('')}<circle cx="60" cy="60" r="19.500" fill="${m[0]}"/>${num(25, 69, 26, m[3])}`,
    /* an anchor */
    sea10: m => `<g fill="none" stroke="${m[0]}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><circle cx="60" cy="34" r="6" stroke-width="5"/><path d="M60 41v45M47 50h26M34 66c1 13 13 20 26 20s25-7 26-20M29 73l5-8 8 5M91 73l-5-8-8 5"/></g>`
  };
  window.badgeArt = (id, locked) => { const m = METAL[locked ? 'locked' : LEVEL[id]]; return `<svg class="bmed" viewBox="0 0 120 120" aria-hidden="true">${frame(LEVEL[id], m)}${DRAW[id](m, locked)}</svg>` };
  badgeArt.LEVEL = LEVEL; badgeArt.size = { toman: [142,43] }; badgeArt.ORDER = ['common', 'rare', 'epic', 'legend'];
})();
