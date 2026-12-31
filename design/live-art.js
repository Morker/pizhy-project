/* Pizhy moving room items: windows with a view that moves, and a wall with falling water.
   Load after room-art.js. LIVE[key] = { n frames, fps, still: the frame shown when nothing may move, frame(g, i) }.
   Every movement returns to its start after n frames, so the loop has no jump. Export: node app/tool/art/export.js live */
const LiveArt = (() => {
  const { R, poly, oval, hex, mix, rng, hash, mod, VIEWS, WALLS } = RoomArt.kit, TAU = Math.PI * 2, e2 = v => Math.round(v / 2) * 2;
  const sky = (g, cs, h) => { const l = g.createLinearGradient(0, 0, 0, h); cs.forEach((c, i) => l.addColorStop(i / (cs.length - 1), c)); g.fillStyle = l; g.fillRect(0, 0, 130, 130) };
  const towers = (g, x0, base, body, lit, dark) => { for (const x of [x0, x0 + 28]) { poly(g, body, [[x, base], [x, 60], [x + 3, 60], [x + 3, 44], [x + 6, 44], [x + 6, 30], [x + 9, 14], [x + 12, 30], [x + 12, 44], [x + 15, 44], [x + 15, 60], [x + 18, 60], [x + 18, base]]); for (let y = 36; y < base - 2; y += 4) R(g, y % 8 ? lit : dark, x + 4, y, 10, 2) } R(g, body, x0 + 18, 76, 10, 4) };
  const block = (g, x, w, y, base, c, seed, i, n) => { R(g, c, x, y, w, base - y); let k = seed; for (let j = y + 4; j < base - 3; j += 6) for (let q = x + 2; q < x + w - 2; q += 4) { const h = hash(++k, seed); if (h < .48) continue; if (h > .95 && (i / n + h * 9) % 1 < .35) continue; R(g, h > .74 ? '#ffd58a' : '#9fc6f2', q, j, 2, 2) } };

  /* ---------- the city train at dusk ---------- */
  const train = { n: 72, fps: 11, still: 24, frame(g, i) {
    const t = i / this.n; sky(g, ['#171c52', '#553f8e', '#d6728c', '#ffb07e'], 100);
    for (const [x, y, w, s] of [[10, 26, 26, 1], [70, 18, 22, 1], [96, 40, 30, 1]]) { const q = e2(mod(x + t * 140 * s, 140) - 14); R(g, 'rgba(240,160,170,.55)', q, y, w, 2); R(g, 'rgba(240,160,170,.4)', q + 6, y - 2, w - 12, 2) }
    block(g, 0, 18, 58, 122, '#2a2f66', 3, i, this.n); block(g, 90, 26, 50, 122, '#2a2f66', 40, i, this.n); towers(g, 38, 122, '#8c9fcb', '#fff0c0', '#5d74a8');
    if (t % .25 < .12) for (const x of [46, 74]) { R(g, '#ff5a4a', x, 12, 2, 2) }
    block(g, 16, 18, 74, 122, '#1b2150', 71, i, this.n); block(g, 84, 14, 78, 122, '#1b2150', 90, i, this.n);
    /* cars on the road below: white lights come, red lights go */
    R(g, '#151a38', 0, 104, 130, 20); R(g, '#39406a', 0, 108, 130, 2); for (let k = 0; k < 4; k++) { const a = e2(mod(k * 33 + t * 132, 132) - 8), b = e2(mod(k * 33 + 14 - t * 132, 132) - 8); R(g, '#ff6a58', a, 102, 4, 2); R(g, '#fff2c4', b, 106, 4, 2); R(g, 'rgba(255,242,196,.4)', b - 4, 106, 4, 2) }
    /* the rail and its posts */
    for (const x of [14, 54, 94]) { R(g, '#4b5478', x, 92, 8, 16); R(g, '#6d77a0', x, 92, 2, 16) } R(g, '#68729c', 0, 88, 130, 2); R(g, '#454d72', 0, 90, 130, 4);
    /* the train crosses in the first two thirds of the loop */
    const x = e2(-120 + Math.min(1, t / .68) * 250); if (t < .68) { for (let c = 0; c < 3; c++) { const q = x + c * 38; R(g, '#dfe7f2', q, 72, 36, 16); R(g, '#ffffff', q, 72, 36, 2); R(g, '#e0483f', q, 84, 36, 2); R(g, '#2f3a5c', q + 2, 76, 32, 6); for (let k = 0; k < 5; k++) R(g, '#ffe9a6', q + 3 + k * 6 + k % 2, 76, 4, 6); R(g, '#7f8bb0', q + 36, 76, 2, 10) } R(g, '#2f3a5c', x + 110, 74, 4, 8); R(g, '#fff6cf', x + 114, 82, 2, 4); R(g, 'rgba(255,240,180,.45)', x + 116, 82, 12, 4) } } };

  /* ---------- fishing boats going home ---------- */
  const boats = { n: 96, fps: 9, still: 40, frame(g, i) {
    const t = i / this.n, H = 66; sky(g, ['#2d4a9c', '#b8659c', '#ff9f72', '#ffd38a'], H + 6);
    oval(g, '#ffd98c', 60, 60, 17, 17); oval(g, '#fff0bd', 60, 60, 13, 13);
    for (const [x, y, w] of [[0, 20, 34], [52, 12, 26], [90, 30, 30]]) { const q = e2(mod(x + t * 160, 160) - 34); R(g, 'rgba(255,190,170,.6)', q, y, w, 2); R(g, 'rgba(255,205,180,.6)', q + 6, y - 2, w - 14, 2); R(g, 'rgba(150,80,140,.35)', q + 4, y + 2, w - 6, 2) }
    poly(g, '#7a5a9a', [[76, H], [88, 58], [98, 60], [108, 52], [130, 60], [130, H]]);
    R(g, '#2b5b93', 0, H, 130, 64); R(g, '#3f74a8', 0, H, 130, 2);
    /* waves: each row slides its own way and is back at the start after the loop */
    for (let r = 0; r < 12; r++) { const y = H + 4 + r * 4, far = r / 12, w = 6 + e2(far * 12), step = 26, d = (r % 2 ? 1 : -1) * t * step * 2; for (let k = -2; k < 7; k++) { const x = e2(k * step + (r * 11) % step + d + Math.sin(t * TAU * 2 + r) * 2); R(g, r % 3 ? '#4a83b6' : '#244e82', x, y, w, 2) } }
    /* the sun on the water glitters */
    for (let r = 0; r < 13; r++) { const y = H + 2 + r * 4, w = 24 - r * 1.2; for (let k = 0; k < 4; k++) { const p = hash(r, k), on = Math.sin((t * (2 + (r + k) % 3) + p) * TAU); if (on < -.1) continue; R(g, on > .6 ? '#fff0bd' : '#ffc37e', e2(60 - w / 2 + p * w), y, 4 + e2(p * 6), 2) } }
    const boat = (x, y, s, c) => { const q = (v, w) => [x + v * s, y + w * s]; poly(g, '#2a1f3a', [q(-24, 0), q(24, -5), q(18, 9), q(-18, 9)]); poly(g, c, [q(-25, -3), q(26, -9), q(23, -1), q(-22, 3)]); poly(g, '#e8dcc0', [q(-12, -3), q(-12, -17), q(4, -17), q(4, -5)]); poly(g, '#a5483e', [q(-15, -17), q(-15, -21), q(7, -21), q(7, -17)]); R(g, '#ffe28a', e2(x - 9 * s), e2(y - 14 * s), e2(6 * s), e2(6 * s)); R(g, '#2a1f3a', e2(x + 12 * s), e2(y - 28 * s), 2, e2(22 * s)); R(g, Math.floor(t * 8) % 2 ? '#ffef9a' : '#d98a4a', e2(x + 12 * s), e2(y - 30 * s), 2, 2) };
    const far = 150 - mod(t * 180 + 90, 180); boat(far, 76 + Math.sin(t * TAU * 5) * 1, .42, '#6a4a7a');
    const x = -34 + t * 190, y = 96 + Math.sin(t * TAU * 6) * 1.7; for (let k = 1; k < 6; k++) R(g, `rgba(220,240,250,${.7 - k * .11})`, e2(x - 20 - k * 7), e2(y + 8 + (k + i) % 2 * 2), 6, 2); boat(x, y, 1, '#2f86a6'); R(g, 'rgba(230,245,250,.8)', e2(x - 18), e2(y + 9), 36, 2);
    /* birds */
    for (const [a, h, o] of [[0, 34, 0], [12, 28, 3], [-14, 30, 5]]) { const q = e2(mod(130 - t * 170 + a, 170) - 20), up = Math.floor((i + o) / 3) % 2, y0 = e2(h + Math.sin(t * TAU * 2 + o) * 3); R(g, '#33285a', q, y0, 2, 2); for (const s of [-1, 1]) { R(g, '#33285a', q + s * 2, y0 - (up ? 2 : 0), 2, 2); R(g, '#33285a', q + s * 4, y0 - (up ? 4 : -2), 2, 2) } } } };

  /* ---------- fireworks over the lake ---------- */
  const SHOW = [[30, 34, 0, 46, ['#ffd66a', '#ff8a3d']], [88, 28, 14, 46, ['#8fd0ff', '#3f7df0']], [58, 46, 27, 38, ['#ff9fc4', '#e0437c']], [102, 50, 40, 34, ['#b6f58a', '#3fae62']], [20, 54, 52, 34, ['#d8b4ff', '#8a52e8']], [70, 24, 64, 50, ['#fff3c4', '#ffb13d']]];
  const fireworks = { n: 78, fps: 12, still: 8, frame(g, i) {
    sky(g, ['#070b2a', '#141c55', '#3a2f78'], 96); const r = rng(4); for (let k = 0; k < 20; k++) { const x = (r() * 58 | 0) * 2, y = (r() * 32 | 0) * 2, p = r(); R(g, (i / this.n * 3 + p) % 1 < .8 ? '#b9c8f2' : '#5f70b0', x, y, 2, 2) }
    const glow = [], L = 92; for (const [x, y, at, size, [c, d]] of SHOW) {
      const a = mod(i - at, this.n); if (a >= this.n - 9) { const q = (a - this.n + 9) / 9; R(g, '#ffe9b0', x, e2(L - (L - y) * q), 2, 4); R(g, 'rgba(255,190,110,.5)', x, e2(L - (L - y) * q) + 4, 2, 6) }
      if (a > 26) continue; const q = a / 26, s = size * .5 * (1 - Math.pow(1 - q, 3)), fall = q * q * 12, near = 1 - q; glow.push([x, c, near]);
      if (a < 3) oval(g, '#ffffff', x, y, 7 - a * 2, 7 - a * 2);
      for (const [m, n] of [[1, 18], [.62, 12]]) for (let k = 0; k < n; k++) { const v = k / n * TAU + m, px = x + Math.cos(v) * s * m, py = y + Math.sin(v) * s * m + fall; if (q > .6 && hash(k + a, at) < (q - .6) * 2.2) continue; R(g, q < .3 ? '#fff6dc' : q < .7 ? c : d, e2(px), e2(py), 2, 2); if (q > .08 && q < .75) { R(g, d, e2(x + Math.cos(v) * s * m * .84), e2(y + Math.sin(v) * s * m * .84 + fall * .7), 2, 2) } } }
    block(g, 0, 20, 66, L, '#161c4a', 5, i, this.n); block(g, 94, 24, 60, L, '#161c4a', 50, i, this.n); towers(g, 38, L, '#7f94c6', '#fff0c0', '#4c629c'); block(g, 20, 16, 78, L, '#10153c', 77, i, this.n); block(g, 86, 12, 76, L, '#10153c', 99, i, this.n);
    /* the lake repeats the lights */
    R(g, '#101a4a', 0, L, 130, 40); R(g, '#2c3a7a', 0, L, 130, 2); for (let y = L + 4; y < 118; y += 4) { const w = Math.sin(i / this.n * TAU * 3 + y) * 3; for (const x of [44, 72]) R(g, '#8a8f9c', e2(x + w), y, 8, 2); for (const [x, c, k] of glow) if (hash(y, i >> 1) < k + .15) R(g, c, e2(x - 8 * k - 3 + w), y, e2(8 + 12 * k), 2) } } };

  /* ---------- a waterfall in the rainforest ---------- */
  /* two falls as [middle, half width at the top, extra half width at the bottom], in room units */
  const FALLS = [[262, 44, 26], [424, 13, 9]], inFall = (x, y) => { for (const [m, a, b] of FALLS) { const w = a + b * Math.min(1, y / 520) + Math.sin(y * .045 + m) * 4, d = Math.abs(x - m - Math.sin(y * .012) * 6) / w; if (d < 1) return d } return -1 };
  const soft = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b); return (hash(i, j) * (1 - s) + hash(i + 1, j) * s) * (1 - t) + (hash(i, j + 1) * (1 - s) + hash(i + 1, j + 1) * s) * t };
  WALLS.waterfall = (x, y) => {
    const d = inFall(x, y); if (d >= 0) { const s = soft(x / 5, y / 60), c = mix(hex('#5fa9c4'), hex('#c4ecf2'), s * .75 + (1 - d) * .2); return d > .86 ? mix(c, hex('#2f6f7e'), .45) : c }
    const near = Math.min(...FALLS.map(([m, a, b]) => Math.abs(x - m) - a - b * y / 520)), edge = 46 + soft(x / 30, y / 26) * 60;
    if (near < edge) { const u = soft(x / 34, y / 15) * .6 + soft(x / 12, y / 7) * .4, lay = mod(y + soft(x / 40, 3) * 40, 38), c = mix(hex('#2c3f4a'), hex('#7f948f'), u); if (lay < 4) return mix(c, hex('#16242c'), .6); if (lay < 8) return mix(c, hex('#a9bdb0'), .35); return soft(x / 16 + 40, y / 12) > .62 ? mix(c, hex('#4f8f4a'), .7) : c }
    /* leaves: big rounded clumps, darker further back */
    let c = mix(hex('#123a34'), hex('#0c2a2c'), y / 560); for (const [s, a, b, o] of [[46, '#1b5240', '#164537', 0], [38, '#29704a', '#215b3e', 90], [30, '#43905a', '#31774a', 200]]) { const i = Math.floor(x / s), j = Math.floor(y / s); let hit = -1; for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) { const h = hash(i + p + o, j + q), cx = (i + p + .5 + (h - .5) * .7) * s, cy = (j + q + .5 + (hash(j + q, i + p + o) - .5) * .7) * s; if (h < .36) continue; const l = Math.hypot(x - cx, (y - cy) * 1.25) / (s * .62), v = (y - cy) / s; if (l < 1 + .12 * Math.sin(Math.atan2(y - cy, x - cx) * 7 + h * 9)) hit = v < -.12 ? 1 : Math.max(hit, 0) } if (hit >= 0) c = hex(hit ? a : b) } return c };
  /* only the moving part, see-through: light streaks that fall, spray, and mist low down. Box in room units */
  const waterfall = { n: 16, fps: 12, box: [184, 0, 264, 546], frame(g, i) {
    const [X, , W, H] = this.box, t = i / this.n; for (let y = 0; y < H; y += 2) for (let x = X; x < X + W; x += 2) {
      const d = inFall(x + 1, y + 1); if (d < 0) { const n = inFall(x + (x < 340 ? (x < 262 ? 9 : -9) : (x < 424 ? 7 : -7)), y); if (n >= 0 && hash(x, y + ((i * 7) % 16) * 131) > .985) R(g, 'rgba(225,246,250,.7)', x, y, 2, 2); continue }
      const col = x >> 2, sp = 1 + (hash(col, 9) > .55 ? 1 : 0), P = 140, v = mod(y - t * P * sp + hash(col, 2) * P, P) / P, k = hash(col, 5), len = .3 + k * .35; let a = v < len ? v / len : 0; a = a * a * (.35 + k * .4); const v2 = mod(y - t * P * 2 + hash(col + 70, 4) * P, P) / P; if (hash(col, 14) > .6 && v2 < .12) a = Math.max(a, .7);
      a *= d > .86 ? .4 : 1; a = Math.round(a * 6) / 6; if (a > .1) R(g, `rgba(226,248,252,${a})`, x, y, 2, 2) } } };

  const LIVE = { window_train: train, window_boats: boats, window_fireworks: fireworks, wall_waterfall: waterfall };
  for (const id of ['train', 'boats', 'fireworks']) VIEWS[id] = g => LIVE['window_' + id].frame(g, LIVE['window_' + id].still);
  return { LIVE };
})();
