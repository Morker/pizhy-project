/* Pizhy seasonal items, for Premium: two for each season. Load after room-art.js and live-art.js.
   Same rules as the other room items: scene units, one art pixel = 2 units. Export: node app/tool/art/export.js live */
const SeasonArt = (() => {
  const { R, poly, oval, hex, mix, sh, rng, hash, mod, RUGS, LAMPS, CORNERS, VIEWS, PICS } = RoomArt.kit, { LIVE } = LiveArt, TAU = Math.PI * 2, e2 = v => Math.round(v / 2) * 2;
  const line = (g, c, w, p) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke() };
  const pot = (g, c, x, y, w, h) => { poly(g, c, [[x, y], [x + w, y], [x + w - 8, y + h], [x + 8, y + h]]); poly(g, sh(c, 1.25), [[x + 5, y + 8], [x + 14, y + 8], [x + 16, y + h], [x + 9, y + h]]); poly(g, sh(c, .7), [[x + w - 16, y + 8], [x + w - 3, y + 8], [x + w - 9, y + h], [x + w - 18, y + h]]); R(g, sh(c, 1.15), x - 3, y, w + 6, 8) };
  const sky = (g, cs, h) => { const l = g.createLinearGradient(0, 0, 0, h); cs.forEach((c, i) => l.addColorStop(i / (cs.length - 1), c)); g.fillStyle = l; g.fillRect(0, 0, 130, 130) };
  const leaf = (g, c, x, y, a, l, w) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(w, -l * .5, 0, -l); g.quadraticCurveTo(-w, -l * .5, 0, 0); g.fill(); g.fillStyle = 'rgba(210,240,170,.4)'; g.fillRect(-1, -l * .85, 2, l * .7); g.restore() };
  /* a round bush: dark leaves behind, lighter ones on top and to the left */
  const bush = (g, cx, cy, rx, ry, cs, seed) => { const r = rng(seed); oval(g, cs[0], cx, cy, rx, ry); for (let i = 0; i < 90; i++) { const a = r() * TAU, d = Math.sqrt(r()), x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d, up = (cy - y) / ry * .6 + (cx - x) / rx * .4 + r() * .5 - .1; leaf(g, up > .45 ? cs[3] : up > .05 ? cs[2] : cs[1], x, y + 5, a + 1.57 + (r() - .5), 13, 5) } };

  /* ---------- Chinese New Year ---------- */
  CORNERS.limau = g => { R(g, '#6b4630', 44, 140, 9, 42); R(g, '#8c6242', 44, 140, 3, 42);
    /* three loose tiers of leaves, wide at the bottom */
    const cs = ['#1f5138', '#2b6b43', '#3c8a50', '#5fae63']; bush(g, 48, 122, 42, 26, cs, 7); bush(g, 47, 92, 34, 26, cs, 13); bush(g, 49, 62, 22, 24, cs, 29);
    for (const [x, y] of [[48, 48], [36, 70], [62, 72], [24, 94], [48, 92], [73, 98], [14, 122], [38, 118], [64, 122], [84, 120]]) { oval(g, '#a84a16', x, y + 1, 8, 8); oval(g, '#ee8a2c', x, y, 7, 7); oval(g, '#ffb04e', x - 2, y - 2, 4, 3); R(g, '#8fd07a', x - 1, y - 8, 4, 2) }
    /* red packets on gold strings, hanging free under the leaves */
    for (const [x, y, w, h] of [[4, 136, 15, 24], [27, 146, 15, 24], [57, 146, 15, 24], [80, 134, 15, 24]]) { R(g, '#f3cf74', x + 6, y - 14, 3, 14); R(g, '#8f1c22', x, y, w, h); R(g, '#d8322f', x, y, w - 2, h - 2); R(g, '#f4695a', x, y, 2, h - 2); poly(g, '#a8262a', [[x, y], [x + w - 2, y], [x + w / 2 - 1, y + 7]]); oval(g, '#ffdf86', x + 7, y + 13, 4, 4); R(g, '#d8322f', x + 6, y + 12, 2, 2) }
    pot(g, '#b8302c', 20, 178, 56, 52); R(g, '#e8b957', 25, 190, 46, 3); R(g, '#e8b957', 28, 216, 40, 3); oval(g, '#e8b957', 48, 204, 8, 8); oval(g, '#b8302c', 48, 204, 5, 5); R(g, '#e8b957', 46, 199, 4, 10) };
  /* the head of a roaring lion, fierce but not scary: low brows and fangs, but round eyes and a soft curly mane. Its smoke is in LIVE.picture_lion */
  const curls = (g, c, hi, r, size, n, a0) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, x = 62 + Math.cos(a) * r, y = 62 + Math.sin(a) * r * .98; oval(g, sh(c, .72), x, y + 1, size, size); oval(g, c, x, y, size - 1.5, size - 1.5); oval(g, hi, x - 2, y - 3, size * .42, size * .32) } };
  PICS.lion = g => { const both = f => { for (const m of [1, -1]) { g.save(); g.translate(62, 0); g.scale(m, 1); f(m); g.restore() } };
    curls(g, '#8f1f2a', '#c9444a', 49, 11, 18, .1); curls(g, '#e0a13a', '#ffe09a', 40, 10, 16, 0);
    /* round ears */
    both(() => { oval(g, '#a3262c', 40, 26, 14, 14); oval(g, '#f4cf8a', 40, 27, 8, 8) });
    /* face */
    oval(g, '#b8262a', 62, 62, 40, 42); oval(g, '#de4030', 60, 57, 35, 34); oval(g, '#ee6a4c', 52, 40, 14, 7);
    /* a small golden horn */
    poly(g, '#b9822a', [[52, 27], [56, 14], [66, 4], [67, 15], [72, 27]]); poly(g, '#ffe09a', [[55, 26], [58, 15], [64, 8], [62, 26]]); R(g, '#e2ab3e', 48, 25, 28, 5); R(g, '#ffdb7e', 48, 25, 28, 2);
    /* round eyes, cut off by heavy brows that dive to the nose */
    both(() => { oval(g, '#6d1622', 20, 52, 15, 12); oval(g, '#fff0c8', 20, 53, 13, 10); oval(g, '#ffffff', 20, 54, 11, 8); oval(g, '#d98a1e', 16, 54, 7, 7); oval(g, '#1d1a24', 16, 54, 5, 5); R(g, '#ffffff', 12, 51, 4, 3);
      poly(g, '#8a1a22', [[2, 58], [6, 46], [22, 40], [40, 32], [38, 44], [22, 48], [10, 54]]); poly(g, '#e2ab3e', [[2, 55], [6, 41], [20, 34], [44, 21], [41, 33], [36, 40], [22, 44], [10, 50]]); poly(g, '#fff0c8', [[5, 50], [9, 42], [22, 36], [38, 27], [35, 35], [21, 41]]);
      oval(g, '#f0a03c', 32, 73, 7, 7); oval(g, '#fff0c4', 32, 73, 3, 3) });
    for (const y of [50, 56]) poly(g, '#8a1a22', [[57, y], [62, y + 3], [67, y], [67, y + 2], [62, y + 5], [57, y + 2]]);
    /* broad nose */
    oval(g, '#8a5a18', 62, 71, 17, 10); oval(g, '#e2ab3e', 62, 69, 15, 8); oval(g, '#ffdb7e', 59, 66, 7, 3); both(() => oval(g, '#3a1a14', 7, 73, 4, 3));
    /* soft beard */
    for (const [x, y, r] of [[38, 107, 7], [86, 107, 7], [48, 113, 8], [76, 113, 8], [62, 116, 9]]) { oval(g, '#d9c08c', x, y + 1, r, r); oval(g, '#fff4d8', x, y, r - 1.5, r - 1.5) }
    /* a roar: the corners pull down, four fangs */
    const mouth = (c, k) => { g.fillStyle = c; g.beginPath(); g.moveTo(31 + k, 98 - k * .5); g.quadraticCurveTo(36 + k * .6, 80 + k, 50, 81 + k); g.quadraticCurveTo(62, 85 + k, 74, 81 + k); g.quadraticCurveTo(88 - k * .6, 80 + k, 93 - k, 98 - k * .5); g.quadraticCurveTo(84 - k * .5, 114 - k, 62, 114 - k); g.quadraticCurveTo(40 + k * .5, 114 - k, 31 + k, 98 - k * .5); g.fill() }; mouth('#fbeccb', 0); mouth('#6d1622', 5); oval(g, '#e8637a', 62, 105, 13, 5); oval(g, '#f58fa0', 59, 104, 6, 2);
    both(() => { R(g, '#fff6dc', 1, 88, 4, 4); R(g, '#fff6dc', 7, 87, 4, 4); poly(g, '#ffffff', [[13, 85], [22, 87], [18, 101]]); poly(g, '#ffffff', [[15, 109], [22, 106], [20, 99]]) }) };
  /* smoke: thick puffs from both nostrils with each breath, thin smoke from the corners of the mouth all the time.
     See-through, drawn over the lit room. Box in room units */
  LIVE.picture_lion = { n: 44, fps: 11, box: [96, 100, 176, 152], frame(g, i) {
    const [X, Y, W, H] = this.box, cx = RoomArt.PIC.x + 62, cy = RoomArt.PIC.y, n = this.n, ps = [];
    const add = (s, x, y, a, life, out, down, up, big, thick, h) => { if (a < 0 || a >= life) return; const q = a / life, e = 1 - Math.exp(-a / 5), w = Math.sin(a * .32 + h * TAU) * (1 + q * 5); ps.push([cx + s * (x + out * e) + w, cy + y + down * e - up * q * q, 3 + big * Math.sqrt(q), thick * Math.min(1, a / 2) * Math.pow(1 - q, 1.15)]) };
    for (const s of [-1, 1]) { for (let k = 0; k < 13; k++) { const h = hash(k, s + 5); add(s, 7, 74, mod(i - k * 1.2 - 3, n), 27, 34 + h * 22, 20 + h * 8, 74 + h * 26, 12, .95, h) } for (let k = 0; k < 11; k++) { const h = hash(k + 40, s + 9); add(s, 26, 96, mod(i - k * n / 11, n), 20, 15 + h * 9, 3, 46 + h * 18, 9, .8, h) } }
    const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], tone = [['rgba(120,130,150,.42)'], ['rgba(158,168,186,.62)'], ['rgba(196,204,216,.76)'], ['rgba(232,236,242,.86)']];
    for (let y = Y; y < Y + H; y += 2) for (let x = X; x < X + W; x += 2) { let d = 0, up = 0; for (const [a, b, r, t] of ps) { const u = (x + 1 - a) / r, v = (y + 1 - b) / r, q = u * u + v * v; if (q < 1) { const k = t * (1 - q); d += k; up += k * -v } } if (d < .06) continue; const z = (B[(y / 2 & 3) * 4 + (x / 2 & 3)] + .5) / 16 - .5, edge = Math.min(1, (x - X) / 12, (X + W - x) / 12, (y - Y) / 12, (Y + H - y) / 12), l = Math.floor((d * edge * 3.1 + up / d * .9 + z * .9)); if (l >= 0) R(g, tone[Math.min(3, l)][0], x, y, 2, 2) } } };

  /* ---------- Hari Raya ---------- */
  const ketupat = (g, x, y, s, a, b) => { g.save(); g.translate(x, y); g.save(); g.rotate(Math.PI / 4); g.beginPath(); g.rect(-s, -s, 2 * s, 2 * s); g.clip(); const n = 5, w = 2 * s / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const c = (i + j) % 2 ? a : b; R(g, c, -s + i * w, -s + j * w, w + 1, w + 1); R(g, 'rgba(255,255,220,.35)', -s + i * w, -s + j * w, (i + j) % 2 ? w : 2, (i + j) % 2 ? 2 : w); R(g, 'rgba(10,50,30,.4)', -s + i * w, -s + (j + 1) * w - 2, w, 2) } g.restore(); for (const [dx, l] of [[-7, 22], [0, 28], [7, 20]]) { line(g, a, 4, [[0, s * 1.3], [dx, s * 1.4 + l * .5], [dx * 1.7, s * 1.4 + l]]) } g.restore() };
  PICS.ketupat = g => { R(g, '#7a4a2c', 6, 8, 112, 7); R(g, '#a06a42', 6, 8, 112, 2); for (const [x, y] of [[28, 48], [62, 62], [96, 46]]) R(g, '#e3c98a', x - 1, 14, 2, y - 30); ketupat(g, 28, 50, 13, '#8fc45c', '#4f9a4a'); ketupat(g, 96, 48, 13, '#8fc45c', '#4f9a4a'); ketupat(g, 62, 66, 17, '#f0cf6a', '#58a550') };
  LIVE.window_kampung = { n: 24, fps: 7, still: 3, frame(g, i) {
    const t = i / this.n; sky(g, ['#0b1440', '#23377c', '#5a5a9e'], 86); const r = rng(9); for (let k = 0; k < 24; k++) { const x = e2(r() * 116), y = e2(r() * 58), p = r(); R(g, (t + p) % 1 < .82 ? '#dfe7ff' : '#6d7cb8', x, y, 2, 2) }
    oval(g, '#ffeebb', 90, 26, 13, 13); oval(g, '#152355', 84, 22, 12, 12); poly(g, '#ffeebb', [[82, 18], [84, 23], [89, 23], [85, 26], [87, 31], [82, 28], [77, 31], [79, 26], [75, 23], [80, 23]]);
    poly(g, '#13285a', [[0, 82], [24, 66], [52, 78], [84, 62], [130, 80], [130, 130], [0, 130]]);
    const palm = (x, y, s) => { line(g, '#0a1a36', 4 * s, [[x, y], [x + 4 * s, y - 24 * s], [x + 2 * s, y - 44 * s]]); for (const [a, b] of [[-20, 6], [-16, -8], [-4, -15], [12, -12], [20, 0], [15, 11]]) line(g, '#0a1a36', 3 * s, [[x + 2 * s, y - 44 * s], [x + a * .6 * s, y - (51 - b * .2) * s], [x + a * s, y - (44 - b) * s]]) }; palm(12, 100, 1.1); palm(106, 98, .9);
    R(g, '#1d3b34', 0, 96, 130, 30); R(g, '#2c5644', 0, 96, 130, 2);
    /* the house on its posts, lights on */
    for (const x of [36, 52, 70, 86]) R(g, '#2b1a1c', x, 88, 4, 12); R(g, '#6e4230', 32, 66, 60, 23); R(g, '#8a573c', 32, 66, 60, 2); R(g, '#4a2a24', 32, 86, 60, 3); poly(g, '#3b2a4a', [[24, 68], [46, 44], [78, 44], [100, 68]]); poly(g, '#54406a', [[24, 68], [46, 44], [50, 44], [30, 68]]); const f = Math.sin(t * TAU) > 0 ? '#ffd982' : '#ffcf70'; for (const x of [38, 74]) { R(g, f, x, 72, 12, 10); R(g, '#8a573c', x + 5, 72, 2, 10); R(g, '#fff2c4', x, 72, 4, 4) } R(g, '#ffbf5c', 57, 71, 10, 18); poly(g, '#4a2a24', [[56, 89], [68, 89], [72, 100], [52, 100]]); for (const y of [92, 96]) R(g, '#8a573c', 54, y, 16, 2);
    /* a row of oil lamps, each flame with its own little dance */
    R(g, '#7c5a34', 0, 108, 130, 2); for (let k = 0; k < 8; k++) { const x = 6 + k * 15, h = hash(k, i), q = h > .66 ? 2 : 0, w = hash(k + 20, i) > .6 ? 2 : 0; g.fillStyle = `rgba(255,170,70,${.16 + h * .1})`; g.beginPath(); g.arc(x + 2, 104, 9, 0, 7); g.fill(); R(g, '#8a6a3c', x, 108, 4, 12); R(g, '#b98f52', x, 108, 2, 12); R(g, '#c98a3c', x - 1, 105, 6, 4); R(g, '#ff9a3c', x, 99 - q, 4, 6 + q); R(g, '#fff0a8', x + w * .5, 101, 2, 4) }
    for (let k = 0; k < 7; k++) { const v = (t + hash(k, 1)) % 1, x = 8 + hash(k, 2) * 100 + Math.sin(v * TAU) * 5, y = 78 + hash(k, 3) * 22 + Math.cos(v * TAU) * 4; if (v < .55) R(g, '#e9ff9a', e2(x), e2(y), 2, 2) } } };

  /* ---------- Merdeka ---------- */
  /* Jalur Gemilang: 14 stripes, red first; the blue part covers 8 of them; crescent and a star with 14 points */
  PICS.jalur = g => { const X = 6, Y = 26, W = 112, H = 4; line(g, '#d9c79c', 2, [[14, 22], [62, 6], [110, 22]]); oval(g, '#8a6330', 62, 7, 3, 3); R(g, '#8a5c36', 0, 20, 124, 6); R(g, '#b98352', 0, 20, 124, 2); oval(g, '#e8bd62', 1, 23, 4, 4); oval(g, '#e8bd62', 123, 23, 4, 4);
    for (let i = 0; i < 14; i++) R(g, i % 2 ? '#f2efe6' : '#cc2433', X, Y + i * H, W, H); R(g, '#1c2f74', X, Y, 58, 8 * H);
    oval(g, '#ffcf3a', X + 21, Y + 16, 13, 13); oval(g, '#1c2f74', X + 26, Y + 16, 11, 11); const p = []; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU - Math.PI / 2, r = i % 2 ? 5 : 11; p.push([X + 40 + Math.cos(a) * r, Y + 16 + Math.sin(a) * r]) } poly(g, '#ffcf3a', p);
    for (const [x, c] of [[X + 70, 'rgba(255,255,255,.14)'], [X + 90, 'rgba(10,16,40,.14)']]) R(g, c, x, Y, 8, 14 * H) };
  const hibiscus = (g, x, y, s, q) => { for (let k = 0; k < 5; k++) { g.save(); g.translate(x, y); g.rotate(q + k * TAU / 5); g.scale(s, s); const p = (c, w, l) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w * .5, -l * .3, -w, -l * .75, -w * .55, -l * .96); g.quadraticCurveTo(-w * .2, -l * 1.08, 0, -l * .95); g.quadraticCurveTo(w * .3, -l * 1.1, w * .6, -l * .94); g.bezierCurveTo(w, -l * .7, w * .5, -l * .3, 0, 0); g.fill() }; p('#7f1022', 12, 23); p(k % 2 ? '#e4343c' : '#d42a36', 10, 21); g.fillStyle = '#ff7a68'; g.beginPath(); g.ellipse(-4, -14, 3, 5, .3, 0, 7); g.fill(); R(g, '#a5182a', -1, -13, 2, 10); g.restore() }
    oval(g, '#5e0a1a', x, y, 5 * s, 5 * s); line(g, '#ffcf7a', 4, [[x, y], [x + 7 * s, y - 7 * s], [x + 12 * s, y - 17 * s]]); for (const [a, b] of [[12, -18], [15, -14], [9, -14]]) oval(g, '#ffe98f', x + a * s, y + b * s, 3, 3) };
  CORNERS.bungaraya = g => { /* open branches with single leaves, and a few big flowers */
    const stems = [[[48, 182], [40, 150], [22, 112], [18, 78]], [[48, 182], [52, 140], [50, 96], [58, 50]], [[48, 182], [60, 150], [76, 128], [84, 102]]]; for (const p of stems) { line(g, '#54402c', 6, p); line(g, '#7d6242', 2, p) }
    const L = (x, y, a, k) => { leaf(g, '#1c4a36', x, y, a, 34 * k, 17 * k); leaf(g, ['#2f7a4a', '#3f9256', '#276344'][(x + y) % 3], x, y, a, 31 * k, 13 * k) };
    for (const [x, y, a, k] of [[34, 138, -1.9, .9], [28, 126, -1.2, 1], [38, 148, 1, .8], [20, 96, -1.5, .8], [22, 108, .7, .9], [18, 82, -.5, .9], [51, 122, -1, 1], [51, 112, 1.1, 1], [52, 88, -.9, .9], [55, 74, 1.2, .9], [57, 60, -.6, .9], [58, 54, .5, .8], [68, 138, 1.9, .9], [76, 126, .5, .9], [80, 114, 1.7, .7], [62, 146, -.5, .8], [44, 160, -1.5, .8], [54, 160, 1.6, .8]]) L(x, y, a, k);
    line(g, '#3f9256', 3, [[60, 58], [72, 38], [76, 32]]); poly(g, '#d42a36', [[72, 32], [76, 16], [82, 30], [78, 36]]); poly(g, '#3f9256', [[70, 36], [73, 28], [77, 33], [81, 28], [82, 37], [76, 40]]);
    hibiscus(g, 24, 74, .95, .3); hibiscus(g, 60, 92, 1.1, .75); hibiscus(g, 28, 124, .85, .1); hibiscus(g, 74, 134, .85, .5);
    pot(g, '#2f5f9c', 20, 178, 56, 52); R(g, '#f2efe6', 25, 194, 46, 4); R(g, '#cc2433', 26, 200, 44, 4) };

  /* ---------- Deepavali ---------- */
  /* a kolam of coloured rice flour, straight on the floor */
  RUGS.kolam = (u, v) => { const x = u / 160, y = (v + 236) / 32, r = Math.hypot(x, y), a = Math.atan2(y, x); if (r > 1) return; const w = hex('#f6efe0'), p8 = Math.abs(Math.cos(a * 4)), p16 = Math.abs(Math.cos(a * 8));
    if (r < .08) return hex('#ffd45c'); if (r < .12) return w; const q1 = .2 + .16 * p8; if (r < q1) return hex('#e0458f'); if (r < q1 + .03) return w; if (r < .42) return hex('#3f9f63'); if (r < .45) return w; const q2 = .56 + .16 * p8; if (r < q2) return p8 > .8 && r > .5 && r < .64 ? hex('#ffd45c') : hex('#ef8a2c'); if (r < q2 + .03) return w; if (r < .78) return hex('#6a4bb5'); if (r < .81) return w; const q3 = .87 + .1 * p16; return r < q3 ? hex('#2f8fc4') : r < q3 + .03 ? w : undefined };
  LAMPS.vilakku = { glow: [RoomArt.LX, 414], col: [1.35, .76, .3],
    base(g) { const b = '#c08a34', d = '#8a5c20', l = '#f0c870', ring = (y, w, h) => { oval(g, d, 40, y + 2, w, h); oval(g, b, 40, y, w, h); R(g, l, 40 - w * .7, y - 1, w * .5, 2) };
      oval(g, d, 40, 288, 32, 8); poly(g, b, [[12, 284], [68, 284], [54, 266], [26, 266]]); poly(g, l, [[16, 282], [26, 282], [32, 267], [28, 267]]); ring(265, 16, 4); R(g, b, 35, 128, 10, 138); R(g, l, 36, 128, 3, 138); R(g, d, 43, 128, 2, 138); for (const y of [250, 226, 202, 178, 154]) ring(y, y === 202 ? 12 : 9, y === 202 ? 6 : 4);
      poly(g, d, [[6, 122], [74, 122], [56, 136], [24, 136]]); oval(g, b, 40, 121, 36, 6); oval(g, '#5e3c18', 40, 120, 30, 4); R(g, l, 8, 119, 14, 2); R(g, b, 37, 84, 6, 36); R(g, l, 38, 84, 2, 36); ring(98, 8, 4); poly(g, b, [[40, 58], [48, 78], [40, 88], [32, 78]]); poly(g, l, [[40, 60], [40, 86], [34, 78]]) },
    lit(g) { for (const [x, y] of [[8, 116], [24, 120], [40, 121], [56, 120], [72, 116]]) { oval(g, '#ff9a3c', x, y - 9, 5, 10); oval(g, '#fff0a8', x, y - 6, 3, 6) } } };

  /* ---------- the monsoon ---------- */
  CORNERS.payung = g => { /* closed umbrellas, tip down: folds, a strap, and the open edge at the top */
    const um = (bx, tx, ty, c, hook) => { const a = Math.atan2(tx - bx, 176 - ty), l = Math.hypot(tx - bx, 176 - ty); g.save(); g.translate(bx, 180); g.rotate(a);
      line(g, '#b9c5cc', 4, [[0, -l], [0, -l - 14]]); line(g, '#4a2c1a', 7, [[0, -l - 12], [0, -l - 26], [hook * 3, -l - 33], [hook * 9, -l - 34], [hook * 13, -l - 29], [hook * 13, -l - 24]]); line(g, '#a06a42', 3, [[-1, -l - 12], [-1, -l - 26], [hook * 3 - 1, -l - 32]]);
      poly(g, sh(c, .5), [[-13, -l + 2], [-7, -l - 3], [0, -l + 1], [7, -l - 3], [13, -l + 2], [7, 0], [-7, 0]]); poly(g, sh(c, 1.35), [[-12, -l + 3], [-7, -l - 1], [-4, -l + 2], [-3, 0], [-6, 0]]); poly(g, c, [[-3, -l + 2], [0, -l + 2], [5, -l], [2, 0], [-2, 0]]); poly(g, sh(c, .78), [[6, -l], [11, -l + 3], [6, 0], [3, 0]]);
      poly(g, sh(c, .42), [[-11, -l * .56], [10, -l * .5], [10, -l * .5 + 5], [-10, -l * .56 + 5]]); oval(g, '#f4e6b8', 1, -l * .53 + 2, 3, 3); g.restore() };
    um(38, 62, 84, '#2a8fb4', 1); um(24, 12, 92, '#cf3f38', -1); um(32, 36, 112, '#e6b236', 1);
    R(g, '#4d606b', 8, 166, 48, 62); R(g, '#6f8794', 8, 166, 40, 62); R(g, '#9db3be', 8, 166, 7, 62); R(g, '#c0d1d9', 5, 162, 54, 7); R(g, '#7f97a3', 5, 167, 54, 2); for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) R(g, '#3c4e59', 19 + k * 9, 177 + j * 12, 5, 7);
    /* a pair of rubber boots, one a step behind the other */
    const boot = (x, y, k) => { const c = v => sh('#edb52a', v * k); g.fillStyle = c(.5); g.beginPath(); g.moveTo(x - 1, y); g.lineTo(x + 18, y); g.lineTo(x + 18, y + 26); g.quadraticCurveTo(x + 31, y + 28, x + 31, y + 42); g.lineTo(x - 1, y + 42); g.fill(); g.fillStyle = c(1); g.beginPath(); g.moveTo(x + 1, y + 4); g.lineTo(x + 16, y + 4); g.lineTo(x + 16, y + 28); g.quadraticCurveTo(x + 28, y + 30, x + 29, y + 38); g.lineTo(x + 1, y + 38); g.fill(); R(g, c(1.35), x + 3, y + 6, 3, 28); R(g, c(1.3), x + 17, y + 31, 6, 2); R(g, c(.78), x + 12, y + 6, 4, 22); R(g, c(1.25), x - 1, y, 19, 5); R(g, '#3a2c1c', x + 2, y + 1, 13, 2); R(g, '#5a4324', x - 1, y + 38, 32, 4) };
    boot(56, 180, .8); boot(66, 187, 1) };
  LIVE.window_monsoon = { n: 48, fps: 12, still: 5, frame(g, i) {
    const t = i / this.n, fl = i === 20 ? .5 : i === 21 ? .28 : i === 22 ? .4 : i > 22 && i < 28 ? .3 - (i - 22) * .05 : 0, H = 70, l = c => { const v = mix(hex(c), [205, 220, 255], fl); return `rgb(${v.map(q => q | 0)})` }; sky(g, [l('#34476a'), l('#6f88a4'), l('#c3d0cf')], H);
    for (const [y, c, s, o] of [[8, '#2b3a59', 1, 0], [20, '#46597a', -1, 40], [32, '#6d829c', 1, 80]]) for (let k = -1; k < 4; k++) { const x = mod(k * 44 + o + s * t * 176, 176) - 40; oval(g, l(c), x, y, 28, 9); oval(g, l(c), x + 16, y - 4, 16, 8) }
    if (i > 19 && i < 23) line(g, '#f4f7ff', 2, [[84, 24], [78, 38], [86, 44], [76, 58], [82, 70]]);
    R(g, l('#2f6f80'), 0, H, 130, 60); for (let k = 0; k < 8; k++) { const y = H + 4 + k * 6, amp = 1 + k * .6, st = 20 + k * 3, d = (k % 2 ? -1 : 1) * t * st * 2; for (let q = -3; q < 9; q++) { const x = q * st + d + k * 7, up = Math.sin(t * TAU * 3 + q * 2 + k) * amp; poly(g, l(k % 2 ? '#4a93a0' : '#24586c'), [[x, y + 4], [x + st * .5, y - 3 + up], [x + st, y + 4]]); if (hash(q + 9, k) > .45) R(g, l('#e4f2f0'), e2(x + st * .5 - 3), e2(y - 3 + up), 6, 2) } }
    /* the kelong holds on, its lamp swinging */
    const K = '#14202f'; for (const x of [12, 24, 36, 48]) R(g, K, x, 62, 4, 30); line(g, K, 2, [[13, 88], [25, 70], [37, 88], [49, 70]]); R(g, K, 8, 62, 48, 5); R(g, '#3d5068', 8, 62, 48, 1); R(g, '#2a3b50', 17, 48, 28, 14); poly(g, K, [[11, 50], [22, 34], [40, 34], [51, 50]]); poly(g, '#33475f', [[11, 50], [22, 34], [26, 34], [17, 50]]); R(g, '#ffd66e', 22, 52, 6, 6); R(g, '#ffd66e', 34, 52, 6, 6); const sw = e2(Math.sin(t * TAU * 4) * 3); line(g, K, 2, [[53, 56], [53 + sw, 68]]); R(g, '#ffe48f', 51 + sw, 68, 4, 4);
    /* a palm on the shore, bent by the wind */
    const b = Math.sin(t * TAU * 2) * 3 + Math.sin(t * TAU * 6) * 1.5; poly(g, '#1b2b30', [[70, 124], [84, 110], [104, 104], [130, 102], [130, 124]]); poly(g, '#35523f', [[74, 120], [86, 110], [104, 104], [130, 102], [130, 106], [104, 108], [88, 114]]); line(g, '#1a2024', 7, [[108, 108], [104, 84], [94 + b * .5, 60], [84 + b, 44]]); line(g, '#5b4a3a', 2, [[106, 108], [102, 84], [92 + b * .5, 60], [82 + b, 44]]);
    for (const c of [0, 1]) for (const [x, y, k] of [[-30, -6, 1], [-31, 6, 1.3], [-24, 18, 1.5], [-20, -15, .8], [-4, -17, .6], [-12, 25, 1.6], [12, -10, .5]]) { const q = b * k; line(g, c ? '#3f7d5a' : '#163a30', c ? 2 : 6, [[84 + b, 44 - c * 2], [84 + b + x * .55 + q * .6, 44 + y * .5 - 5 - c * 2], [84 + b + x + q, 44 + y - c]]) }
    for (let k = 0; k < 46; k++) { const s = 2 + (k % 2), y = mod(hash(k, 4) * 132 + t * 132 * s * 2, 132) - 8, x = mod(hash(k, 7) * 140 - (y + 8) * .34, 140) - 8; for (let q = 0; q < (k % 2 ? 4 : 3); q++) R(g, k % 2 ? 'rgba(236,246,252,.8)' : 'rgba(206,224,236,.5)', e2(x - q * .7), e2(y + q * 2), 2, 2) } } };
  for (const id of ['kampung', 'monsoon']) VIEWS[id] = g => LIVE['window_' + id].frame(g, LIVE['window_' + id].still);
  /* the ones that stand still; the moving ones are in LIVE */
  return { STILL: { corner: ['limau', 'bungaraya', 'payung'], picture: ['lion', 'ketupat', 'jalur'], lamp: ['vilakku'], rug: ['kolam'] } };
})();
