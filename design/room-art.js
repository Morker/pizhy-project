/* Pizhy room art. Everything here is drawn in code as a stand-in for final hi-bit pixel art.
   Scene units: 520 x 844, one art pixel = 2 units. The phone shows the middle 390. */
const RoomArt = (() => {
const SW = 520, SH = 844, CX = 260, TOP = 470, FLOOR = 560, FOOT = 612, A = 2;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t);
const css = c => `rgb(${c.map(v => Math.max(0, Math.min(255, v | 0))).join()})`;
const sh = (h, k) => css(hex(h).map(v => v * k));
const rng = s => () => ((s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6D2B79F5 | 0, ((s ^ s >>> 14) >>> 0) / 4294967296));
const hash = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v) };
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const mod = (a, n) => ((a % n) + n) % n;
const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c };
const IMG = {};
const ready = Promise.all(['seaweed', 'rock', 'coral-pink', 'coral-orange', 'sampan', 'kampung-house', 'catch-siakap'].map(n => new Promise(r => { const i = IMG[n] = new Image(); i.onload = i.onerror = r; i.src = `assets/${n}.png` })));

/* a sprite: draw smooth, then cut to hard pixels and darken the edge (soft selective outline) */
function spr(ctx, x, y, w, h, fn, line = .55) {
  const c = cnv(w / A, h / A), g = c.getContext('2d', { willReadFrequently: true }); g.scale(1 / A, 1 / A); fn(g);
  const W = c.width, H = c.height, im = g.getImageData(0, 0, W, H), d = im.data, on = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) { on[i] = d[i * 4 + 3] > 110 ? 1 : 0; d[i * 4 + 3] = on[i] * 255 }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const p = j * W + i; if (on[p] && (!i || !j || i === W - 1 || j === H - 1 || !on[p - 1] || !on[p + 1] || !on[p - W] || !on[p + W])) for (let k = 0; k < 3; k++) d[p * 4 + k] *= line }
  g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(im, 0, 0); ctx.drawImage(c, x, y, W * A, H * A);
}
const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h) };
const poly = (g, c, p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill() };
const oval = (g, c, x, y, rx, ry) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill() };
/* wooden board: lit top edge, dark bottom edge, short grain lines */
function wood(g, col, x, y, w, h, seed = 1, vert) {
  R(g, col, x, y, w, h); const r = rng(seed * 97 + 5), n = (w * h) / 170;
  for (let i = 0; i < n; i++) { const k = r() < .55 ? .84 : 1.13; g.fillStyle = sh(col, k); if (vert) g.fillRect(x + (r() * w / 2 | 0) * 2, y + r() * h * .8, 2, Math.min(h * .2, 8 + r() * 26)); else g.fillRect(x + r() * w * .85, y + (r() * h / 2 | 0) * 2, Math.min(w * .15, 8 + r() * 30), 2) }
  R(g, sh(col, 1.28), x, y, w, 2); R(g, sh(col, .66), x, y + h - 2, w, 2);
}

/* ---------- walls ---------- */
const WALLS = {
  paint: (x, y) => { const c = hex('#86adc4'), n = hash(x >> 1, y >> 1) * 5 - 2; return y > 536 && y < 540 ? hex('#6b93ab') : c.map(v => v + n) },
  plank: (x, y) => { const b = 34, i = Math.floor(y / b), f = mod(y, b), t = hash(i, 3), g = Math.sin(y * .9 + Math.sin(x * .021 + i * 9) * 3.4 + i * 5), jx = mod(x + hash(i, 8) * 400, 250);
    let c = mix(hex('#b67c49'), hex('#9a6238'), t); c = c.map(v => v * (1 + g * .055)); if (f < 2) return c.map(v => v * 1.2); if (f > b - 5) return c.map(v => v * .5); if (jx < 2) return c.map(v => v * .55); if (jx > 6 && jx < 9 && f > 14 && f < 18) return c.map(v => v * .5); return c },
  bamboo: (x, y) => { const s = 14, i = Math.floor(x / s), j = Math.floor(y / s), k = mod(i + (mod(j, 16) < 8 ? j : -j), 4), a = hex('#d1ab6b'), b = hex('#a97f45'), fx = mod(x, s), fy = mod(y, s);
    if (k < 2) return a.map(v => v * (fy < 2 ? 1.12 : fy > s - 3 ? .62 : 1 - hash(j, 1) * .12)); return b.map(v => v * (fx < 2 ? 1.12 : fx > s - 3 ? .6 : 1 - hash(i, 2) * .12)) },
  brick: (x, y) => { const h = 20, w = 48, j = Math.floor(y / h), xx = x + (j % 2) * w / 2, i = Math.floor(xx / w), fx = mod(xx, w), fy = mod(y, h); if (fx < 3 || fy < 3) return hex('#7d6a66'); const c = mix(hex('#b0604a'), hex('#8d4338'), hash(i, j)); return c.map(v => v * (fy < 5 ? 1.18 : fy > h - 3 ? .74 : 1) * (.95 + hash(x >> 1, y >> 1) * .1)) },
  kopitiam: (x, y) => { const T0 = 392; if (y < T0) { const n = hash(x >> 1, y >> 1) * 4; return y > T0 - 6 ? hex('#7d4b2c') : hex('#d9c79c').map(v => v - n) }
    const s = 28, fx = mod(x + 8, s), fy = mod(y - T0, s), j = Math.floor((y - T0) / s), i = Math.floor((x + 8) / s); if (fx < 2 || fy < 2) return hex('#2c5c50'); let c = j === 0 ? hex('#d3a65a') : hex('#3f9a80'); c = c.map(v => v * (.92 + hash(i, j) * .16)); return fx < 5 || fy < 5 ? c.map(v => v * 1.22) : (fx - fy > 2 && fx - fy < 6 ? c.map(v => v * 1.12) : c) },
  batik: (x, y) => { const s = 104, row = Math.floor(y / (s * .5)), xx = x + 52 + (row % 2) * s / 2; const cell = (px, py) => { const r = Math.hypot(px, py), t = Math.atan2(py, px), p = 20 + 14 * Math.abs(Math.cos(t * 4)); return [r, p, t] };
    const q = cell(mod(x, s) - s / 2, mod(y, s) - s / 2), q2 = cell(mod(x + s / 2, s) - s / 2, mod(y + s / 2, s) - s / 2), base = hex('#33405f'), gold = hex('#b08f63'), rose = hex('#7a4a63'), teal = hex('#3d6676');
    for (const [[r, p, t], col] of [[q, rose], [q2, teal]]) { if (r < 5) return gold; if (r < 9) return base; if (r < p - 3) return Math.abs(Math.sin(t * 4)) > .94 && r > 12 ? base : (r > p - 8 ? col.map(v => v * 1.25) : col); if (r < p) return gold; if (r > 41 && r < 44 && Math.sin(t * 18) > 0) return gold } 
    return mod(x + y, 26) < 2 && mod(x - y, 26) < 8 ? hex('#475576') : base },
  kelong: (x, y) => { const H = 400; if (y < H) { const t = y / H; let c = t < .62 ? mix(hex('#10245a'), hex('#4b4f9a'), t / .62) : mix(hex('#4b4f9a'), hex('#f09a78'), (t - .62) / .38); if (hash(x >> 1, (y >> 1) * 1.7) > .9965 && y < 270) c = [235, 240, 255]; const cl = Math.sin(x * .017 + 2) * 9 + Math.sin(x * .05) * 4; if (Math.abs(y - 330 - cl) < 5 + 4 * Math.sin(x * .03)) c = mix(c, [255, 190, 170], .35); return c }
    const t = (y - H) / 160, w = Math.sin(y * 1.1 + Math.sin(x * .05 + y * .3) * 2.2); let c = mix(hex('#c97f86'), hex('#173a6d'), Math.min(1, t * 1.9)); const m = Math.exp(-Math.pow((x - moonX) / (12 + t * 60), 2)); if (w > .35) c = mix(c, [255, 220, 190], .2 + m * .7); return c },
};
const OPEN = { kelong: 1 };

/* ---------- floors: (u,v) is a point on the floor, seen in perspective ---------- */
const FLOORS = {
  cement: (u, v) => { const n = hash(u >> 2, v >> 2) * 9 - 4, c = hex('#8c969c'); return mod(u + 65, 130) < 1.6 || mod(v, 90) < 1.2 ? c.map(q => q * .78) : c.map(q => q + n) },
  board: (u, v) => { const w = 34, i = Math.floor((u + 17) / w), f = mod(u + 17, w), g = Math.sin(u * 1.1 + Math.sin(v * .06 + i * 7) * 3); let c = mix(hex('#a9683c'), hex('#7f4727'), hash(i, 4)).map(q => q * (1 + g * .05)); return f < 1.6 || mod(v + hash(i, 6) * 200, 120) < 1.3 ? c.map(q => q * .5) : c },
  peranakan: (u, v) => { const s = 48, x = mod(u + 24, s) - 24, y = mod(v, s) - 24, i = Math.floor((u + 24) / s), j = Math.floor(v / s), r = Math.hypot(x, y), t = Math.atan2(y, x), c0 = mod(i + j, 2) ? hex('#2f8f95') : hex('#d8b98a'), c1 = mod(i + j, 2) ? hex('#e6c491') : hex('#3b6fa6'), rose = hex('#c9566a');
    if (Math.abs(x) > 22.8 || Math.abs(y) > 22.8) return hex('#5f5a55'); const p = 9 + 8 * Math.abs(Math.cos(t * 2)); if (r < 4) return hex('#e7b65f'); if (r < p) return rose; if (r < p + 2.5) return c1; return Math.abs(x) + Math.abs(y) > 33 ? c1 : c0 },
  terrazzo: (u, v) => { const k = u + v * .6, m = v - u * .5, a = hash(Math.floor(k / 4), Math.floor(m / 4)), b = hash(Math.floor((k + 2) / 6), Math.floor((m + 3) / 5) + 40); if (mod(u + 80, 160) < 1.4) return hex('#b08a55'); return a > .93 ? hex('#c98a6e') : b > .95 ? hex('#6f9a92') : a < .05 ? hex('#8f8580') : hex('#c4bfae') },
  deck: (u, v) => { const w = 26, i = Math.floor(v / w), f = mod(v, w), g = Math.sin(v * 1.4 + Math.sin(u * .04 + i * 5) * 3); let c = mix(hex('#a98f70'), hex('#846b52'), hash(i, 9)).map(q => q * (1 + g * .06)); return f < 2.4 ? [24, 30, 44] : mod(u + (i % 2) * 90, 180) < 3 && f > 10 && f < 15 ? [40, 38, 40] : c },
};
/* ---------- rugs: also painted on the floor ---------- */
const RUGS = {
  round: (u, v) => { const r = Math.hypot(u / 158, (v + 236) / 32); if (r > 1) return; return r > .93 ? hex('#cfd9d6') : r > .8 ? hex('#2f6d9b') : r > .74 ? hex('#cfd9d6') : r > .4 ? hex('#3b7fae') : r > .34 ? hex('#8fc0d6') : hex('#2f6d9b') },
  mengkuang: (u, v) => { const a = Math.abs(u), b = v + 236; if (a > 165 || Math.abs(b) > 30) return; if (a > 158 || Math.abs(b) > 27.5) return hex('#a8435a'); const s = 9, i = Math.floor(u / s), j = Math.floor(b / 4), d = mod(i + j, 4) < 2; const band = a > 120 && a < 146; return band ? (d ? hex('#4f9a6e') : hex('#dcbf7e')) : (d ? hex('#dcbf7e') : hex('#c09a58')) },
  batikrug: (u, v) => { const a = Math.abs(u), b = v + 236; if (a > 172 || Math.abs(b) > 30) return; if (a > 164 || Math.abs(b) > 27) return hex('#d9a75c'); const x = mod(u + 24, 48) - 24, r = Math.hypot(x, b * 1.4), t = Math.atan2(b * 1.4, x); if (r < 5) return hex('#e8bd72'); if (r < 13 + 8 * Math.abs(Math.cos(t * 3))) return hex('#c4506b'); return r > 27 && r < 30 ? hex('#d9a75c') : hex('#233f6b') },
};

/* ---------- stands: local x runs 0..w, y 0 is the top the aquarium stands on ---------- */
const STANDS = {
  table(g, w) { const c = '#a8774a'; wood(g, sh2(c, .6), 26, 14, 12, 112, 3, 1); wood(g, sh2(c, .6), w - 38, 14, 12, 112, 4, 1); wood(g, sh2(c, .8), 12, 14, w - 24, 20, 5); wood(g, c, 6, 14, 16, 128, 6, 1); wood(g, c, w - 22, 14, 16, 128, 7, 1); wood(g, sh2(c, 1.12), 0, 0, w, 14, 8) },
  rack(g, w) { const c = '#4d5b68'; for (const x of [22, w - 30]) R(g, sh(c, .6), x, 8, 8, 118); 
    R(g, sh(c, .8), 14, 92, w - 28, 8); /* bucket, tin and folded net on the shelf */
    poly(g, '#c4594b', [[40, 52], [84, 52], [79, 92], [45, 92]]); R(g, '#dc7868', 40, 52, 44, 5); R(g, '#9c4237', 72, 57, 8, 35); g.strokeStyle = '#9fb0bb'; g.lineWidth = 3; g.beginPath(); g.arc(62, 54, 20, 3.4, 6); g.stroke();
    R(g, '#4f9a7c', w - 100, 62, 26, 30); R(g, '#7fc2a4', w - 100, 62, 6, 30); R(g, '#d9c79c', w - 100, 70, 26, 10); R(g, '#5a86b0', w - 68, 70, 22, 22); R(g, '#85aed2', w - 68, 70, 5, 22);
    for (const x of [6, w - 16]) { R(g, c, x, 8, 10, 134); R(g, sh(c, 1.5), x, 8, 3, 134) } R(g, sh(c, 1.15), 0, 0, w, 10); R(g, sh(c, 1.7), 0, 0, w, 3) },
  cabinet(g, w) { const c = '#8b4f2d'; wood(g, sh2(c, .5), 10, 124, w - 20, 16, 2); wood(g, c, 4, 12, w - 8, 116, 3); const n = w > 250 ? 3 : 2, pw = (w - 24) / n; for (let i = 0; i < n; i++) { const x = 12 + i * pw; R(g, sh(c, .5), x, 18, pw - 2, 104); wood(g, sh2(c, 1.14), x + 2, 20, pw - 6, 100, 10 + i, 1); R(g, sh(c, .62), x + 12, 32, pw - 26, 76); wood(g, sh2(c, .95), x + 14, 35, pw - 30, 72, 20 + i, 1); R(g, sh(c, 1.35), x + 12, 107, pw - 26, 2); const kx = i < n / 2 && !(n === 3 && i === 1) ? x + pw - 12 : x + 5; oval(g, '#e0b469', kx + 1, 70, 4, 4) } wood(g, sh2(c, 1.25), 0, 0, w, 14, 9) },
  drums(g, w) { const dw = Math.min(104, w * .4); for (const x of [8, w - 8 - dw]) { const gr = g.createLinearGradient(x, 0, x + dw, 0); [['#1d4f86', 0], ['#4a92c9', .22], ['#2f74ad', .5], ['#174474', 1]].forEach(([k, o]) => gr.addColorStop(o, k)); g.fillStyle = gr; g.beginPath(); g.moveTo(x, 16); g.lineTo(x + dw, 16); g.lineTo(x + dw, 134); g.quadraticCurveTo(x + dw / 2, 146, x, 134); g.fill(); for (const y of [22, 58, 96, 130]) { g.strokeStyle = '#143a63'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + dw / 2, y + 9, x + dw, y); g.stroke(); g.strokeStyle = '#6fb0dd'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 3); g.quadraticCurveTo(x + dw / 2, y + 12, x + dw * .7, y + 7); g.stroke() } const r = rng(x + 3); for (let i = 0; i < 9; i++) R(g, '#a5653f', x + r() * (dw - 14), 30 + r() * 90, 4 + r() * 8, 2 + r() * 5) } wood(g, '#b98c57', 0, 0, w, 16, 4) },
  marble(g, w) { const c = '#5a2f1e'; const leg = (x, m) => { g.save(); g.translate(x, 22); g.scale(m, 1); g.fillStyle = sh(c, 1.1); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(22, 30, -6, 70, 12, 104); g.lineTo(18, 120); g.lineTo(0, 120); g.bezierCurveTo(-14, 80, 4, 40, -14, 0); g.fill(); g.restore() };
    leg(24, 1); leg(w - 24, -1); g.strokeStyle = sh(c, .9); g.lineWidth = 7; g.beginPath(); g.moveTo(26, 104); g.quadraticCurveTo(w / 2, 50, w - 26, 104); g.stroke(); oval(g, sh(c, 1.2), w / 2, 78, 9, 9); wood(g, c, 14, 14, w - 28, 12, 4); R(g, '#c9ced0', 0, 0, w, 15); R(g, '#e3e6e4', 0, 0, w, 3); R(g, '#98a2a8', 0, 12, w, 3); const r = rng(8); g.strokeStyle = '#8d99a3'; g.lineWidth = 2; for (let i = 0; i < w / 28; i++) { const x = r() * w; g.beginPath(); g.moveTo(x, 3); g.lineTo(x + r() * 24 - 8, 12); g.stroke() } },
  perahu(g, w) { /* painted east-coast boat, a plank across it */
    const e = 34; for (const x of [40, w - 62]) { poly(g, '#6d4a31', [[x + 6, 92], [x + 16, 92], [x + 30, 142], [x + 18, 142]]); poly(g, '#835a3c', [[x + 6, 92], [x + 16, 92], [x + 2, 142], [x - 10, 142]]) }
    const hull = d => { g.beginPath(); g.moveTo(-e - 8, -28 + d); g.quadraticCurveTo(w * .12, 26 + d, w / 2, 26 + d); g.quadraticCurveTo(w * .88, 26 + d, w + e + 8, -28 + d); g.quadraticCurveTo(w + e - 26, 104, w * .72, 112); g.lineTo(w * .28, 112); g.quadraticCurveTo(-e + 26, 104, -e - 8, -28 + d); g.fill() };
    g.fillStyle = '#e8c979'; hull(0); g.save(); g.clip(); [['#c4473f', 8], ['#e8d9b0', 24], ['#2c7a86', 31], ['#e8c979', 52], ['#24496f', 58]].forEach(([c, d]) => { g.fillStyle = c; g.beginPath(); g.moveTo(-60, -34 + d); g.quadraticCurveTo(w * .12, 24 + d, w / 2, 24 + d); g.quadraticCurveTo(w * .88, 24 + d, w + 60, -34 + d); g.lineTo(w + 60, 150); g.lineTo(-60, 150); g.fill() });
    for (let i = 0; i < 9; i++) { const t = (i + .5) / 9, x = t * w, y = 66 - 30 * Math.pow(Math.abs(t - .5) * 2, 2.2); if (i % 2) oval(g, '#e8c979', x, y, 5, 4); else poly(g, '#e88a6a', [[x - 8, y], [x, y - 5], [x + 8, y], [x, y + 5]]) } g.restore(); wood(g, '#b98c57', 0, 0, w, 14, 4) },
};
function sh2(h, k) { return '#' + hex(h).map(v => Math.max(0, Math.min(255, v * k | 0)).toString(16).padStart(2, '0')).join('') }

/* ---------- aquariums ---------- */
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r) };
const TANKS = {
  standard: { w: 262, h: 166, show: 10, in: [6, 14, 250, 142], path: (g, w, h) => rr(g, 0, 0, w, h, 2), rim: '#22303c' },
  long: { w: 318, h: 138, show: 10, in: [4, 12, 310, 118], path: (g, w, h) => rr(g, 0, 0, w, h, 2) },
  cube: { w: 184, h: 184, show: 6, in: [4, 14, 176, 160], path: (g, w, h) => rr(g, 0, 0, w, h, 3) },
  bow: { w: 288, h: 176, show: 10, in: [8, 20, 272, 146], bow: 1, path: (g, w, h) => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(w / 2, 18, w, 0); g.lineTo(w, h - 8); g.quadraticCurveTo(w / 2, h + 8, 0, h - 8); g.closePath() }, rim: '#3a2a22' },
  bowl: { w: 204, h: 178, show: 4, in: [24, 36, 156, 110], round: 1, path: (g, w, h) => { g.beginPath(); g.moveTo(46, 6); g.bezierCurveTo(-18, 40, -18, h - 14, 56, h); g.lineTo(w - 56, h); g.bezierCurveTo(w + 18, h - 14, w + 18, 40, w - 46, 6); g.closePath() } },
  arch: { w: 306, h: 216, show: 10, in: [12, 48, 282, 158], path: (g, w, h) => { g.beginPath(); g.moveTo(0, h); g.lineTo(0, 110); g.bezierCurveTo(0, 36, 70, 0, w / 2, 0); g.bezierCurveTo(w - 70, 0, w, 36, w, 110); g.lineTo(w, h); g.closePath() }, rim: '#c79a55', arch: 1 },
};
const LIGHTS = {
  soft: { glow: [.72, .92, 1], water: ['#5cb7d8', '#2a7bae', '#164a7c'], bar: '#e4f6ff' },
  blue: { glow: [.3, .68, 1.15], water: ['#3fa6f5', '#1c63cf', '#122f8c'], bar: '#9fd4ff' },
  sunset: { glow: [1.2, .62, .32], water: ['#ffb566', '#c4626a', '#4a2f6b'], bar: '#ffdca6' },
  moon: { glow: [.34, .42, .95], water: ['#4c6fd0', '#25357f', '#10173f'], bar: '#b9c6ff' },
  pink: { glow: [1.1, .42, .92], water: ['#f08ad6', '#9a3fae', '#3a2272'], bar: '#ffc4f0' },
  aurora: { glow: [.3, 1.05, .85], glow2: [.85, .42, 1.2], water: ['#4fe0bd', '#2b8fae', '#1c3f7e'], water2: ['#c884ff', '#7343c9', '#2f2478'], bar: '#d9fff2' },
};
/* decorations. at: place in the big tank (900 wide), parts as [offset, size], size in the room's small tank */
const DECOR = {
  house: { img: 'kampung-house', at: [[770, [[0, 2]], 1.35]] }, sampan: { img: 'sampan', at: [[420, [[0, 1.8]], 1.2]] },
  rock: { img: 'rock', at: [[190, [[0, 1.6]], 1.1], [560, [[0, 1.2]], .8]] },
  orangecoral: { img: 'coral-orange', at: [[330, [[0, 1.4]], 1], [610, [[0, 1.5]], 1.1]] }, pinkcoral: { img: 'coral-pink', at: [[262, [[0, 1.5]], 1.1], [720, [[0, 1.2]], .9]] },
  weed: { img: 'seaweed', at: [[90, [[-30, 1.3], [2, 1], [28, 1.2]], 1.25], [484, [[-14, 1.2], [14, .9]], .9], [857, [[-15, 1.3], [15, 1]], 1.1]] },
};
/* every piece with its place; st.spots holds what the person moved: { house: [[x, depth, turned]] } */
const NEAR = 394, FAR = 352, FLAT = 372;
function pieces(st) {
  const l = []; for (const id in DECOR) if (st.inside.includes(id)) DECOR[id].at.forEach(([x0, parts, small], i) => { const im = IMG[DECOR[id].img], [x, b, flip] = st.spots?.[id]?.[i] || [x0, FLAT, 0], e = parts.flatMap(([o, s]) => [o - im.width * s / 2, o + im.width * s / 2]), left = Math.min(...e), wd = Math.max(...e) - left, ht = Math.max(...parts.map(p => im.height * p[1])); l.push({ id, i, x, b, flip, im, parts, small, w: Math.round(wd), h: Math.round(ht), mid: left + wd / 2 }) });
  return l.sort((a, b) => a.b - b.b);
}
function drawPiece(g, p) { g.save(); g.translate(Math.round(p.x), Math.round(p.b)); if (p.flip) g.scale(-1, 1); for (const [o, s] of p.parts) g.drawImage(p.im, Math.round(o - p.mid - p.im.width * s / 2), Math.round(-p.im.height * s), Math.round(p.im.width * s), Math.round(p.im.height * s)); g.restore() }
function dress(g, st) { g.imageSmoothingEnabled = false; pieces(st).forEach(p => drawPiece(g, p)) }
function water(g, w, h, L, step = 1) {
  const im = g.createImageData(w, h), d = im.data, a = L.water.map(hex), b = (L.water2 || L.water).map(hex), sand = h * .86;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const xs = Math.floor(x / step), ys = Math.floor(y / step), t0 = y / h, dz = B4[(ys & 3) * 4 + (xs & 3)]; const t = Math.min(1, (Math.floor(t0 * 13 + dz)) / 13), s = Math.min(1, Math.floor(x / w * 10 + dz) / 10); const pick = p => t < .5 ? mix(p[0], p[1], t * 2) : mix(p[1], p[2], t * 2 - 1); let c = mix(pick(a), pick(b), s);
    const ray = Math.sin((x + y * .45) / w * 21) + Math.sin((x + y * .45) / w * 9 + 1); if (ray > 1.15 - dz * .5 && t0 < .7) c = mix(c, [255, 255, 255], .13 * (1 - t0));
    const hill = h * (.74 + .035 * Math.sin(x / w * 11) + .02 * Math.sin(x / w * 27)); if (y > hill) c = mix(c, a[2], .55);
    const sy = sand + Math.sin(x / w * 14) * h * .012; if (y > sy) { const q = (y - sy) / (h - sy); c = mix(hex('#ecd6a4'), hex('#b8854f'), Math.floor(q * 4 + dz) / 4); const l = L.glow; c = c.map((v, i) => v * (.62 + .36 * Math.min(1.1, mix(l, L.glow2 || l, x / w)[i]))); if (hash(xs, ys) > .94) c = c.map(v => v * .8) }
    const p = (y * w + x) * 4; d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; d[p + 3] = 255 }
  g.putImageData(im, 0, 0);
}
const M = 40; // space around the glass for the light and rim
function tankBack(st) {
  const T = TANKS[st.tank], c = cnv(T.w + 2 * M, T.h + 2 * M), g = c.getContext('2d'), w = cnv(T.w, T.h + 8); water(w.getContext('2d'), w.width, w.height, LIGHTS[st.light]);
  g.imageSmoothingEnabled = false; g.translate(M, M); g.save(); T.path(g, T.w, T.h); g.clip(); g.drawImage(w, 0, 0);
  const x0 = T.round ? T.w * .16 : 0, span = T.w - 2 * x0, k = Math.min(1, T.w / 262);
  for (const p of pieces(st)) { const iw = p.im.width * p.small * k, ih = p.im.height * p.small * k, x = x0 + Math.max(iw / 2 + 5, Math.min(span - iw / 2 - 5, span * p.x / 900)); g.save(); g.translate(Math.round(x), Math.round(T.h * (.915 + (p.b - FLAT) * .0015))); if (p.flip) g.scale(-1, 1); g.drawImage(p.im, Math.round(-iw / 2), Math.round(-ih), iw, ih); g.restore() }
  g.restore(); return c;
}
function tankFront(st) {
  const T = TANKS[st.tank], L = LIGHTS[st.light], c = cnv(T.w + 2 * M, T.h + 2 * M), g = c.getContext('2d'), { w, h } = T; g.translate(M, M);
  g.save(); T.path(g, w, h); g.clip();
  const gl = L.glow.map(v => Math.min(255, v * 230) | 0), gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, `rgba(${gl},.30)`); gr.addColorStop(.5, `rgba(${gl},.05)`); gr.addColorStop(1, 'rgba(4,16,40,.20)'); g.fillStyle = gr; g.fillRect(0, 0, w, h + 10);
  const sf = T.round ? 30 : T.arch ? 26 : 10; if (!T.round) { R(g, 'rgba(6,24,44,.5)', 0, 0, w, sf - 2) } R(g, 'rgba(235,250,255,.75)', 0, sf - 2, w, 2); R(g, 'rgba(235,250,255,.25)', 0, sf, w, 2);
  g.fillStyle = 'rgba(255,255,255,.10)'; for (const [x, b] of [[.1, 18], [.2, 6]]) { g.beginPath(); g.moveTo(w * x + 34, sf + 4); g.lineTo(w * x + 34 + b, sf + 4); g.lineTo(w * x + b, h * .7); g.lineTo(w * x, h * .7); g.fill() }
  g.restore();
  g.lineWidth = 2; g.strokeStyle = 'rgba(190,226,240,.75)'; T.path(g, w, h); g.stroke(); if (!T.round && !T.arch) { R(g, 'rgba(225,245,252,.45)', 3, 6, 2, h - 14); R(g, 'rgba(225,245,252,.25)', w - 5, 6, 2, h - 14) }
  if (T.arch) { g.lineWidth = 8; g.strokeStyle = '#8a6330'; T.path(g, w, h); g.stroke(); g.lineWidth = 4; g.strokeStyle = '#d9ad66'; T.path(g, w, h); g.stroke(); R(g, '#8a6330', -6, h - 8, w + 12, 8); R(g, '#d9ad66', -6, h - 8, w + 12, 3) }
  else if (T.bow) { g.lineWidth = 9; g.strokeStyle = T.rim; g.beginPath(); g.moveTo(-1, 2); g.quadraticCurveTo(w / 2, 20, w + 1, 2); g.stroke(); g.beginPath(); g.moveTo(-1, h - 8); g.quadraticCurveTo(w / 2, h + 8, w + 1, h - 8); g.stroke(); g.lineWidth = 2; g.strokeStyle = '#8b6a55'; g.beginPath(); g.moveTo(-1, -1); g.quadraticCurveTo(w / 2, 17, w + 1, -1); g.stroke() }
  else if (T.rim) { R(g, T.rim, -3, -2, w + 6, 9); R(g, '#52687a', -3, -2, w + 6, 2); R(g, T.rim, -3, h - 8, w + 6, 8); R(g, '#40535f', -3, h - 8, w + 6, 2) }
  if (T.round) { g.lineWidth = 5; g.strokeStyle = 'rgba(205,234,245,.9)'; g.beginPath(); g.ellipse(w / 2, 6, w / 2 - 44, 5, 0, 0, 7); g.stroke() }
  /* light bar */
  const bw = T.round ? 76 : T.arch ? 150 : w * .72, by = T.round ? -26 : T.arch ? -20 : -20, bx = w / 2 - bw / 2;
  const hz = g.createLinearGradient(0, by + 8, 0, by + 34); hz.addColorStop(0, `rgba(${gl},.65)`); hz.addColorStop(1, `rgba(${gl},0)`); poly(g, hz, [[bx + 4, by + 8], [bx + bw - 4, by + 8], [bx + bw + 14, by + 34], [bx - 14, by + 34]]);
  if (T.round) { R(g, '#2b3a46', w / 2 + 60, -24, 4, 40); R(g, '#2b3a46', w / 2 + 30, -26, 34, 4) } else if (!T.arch) { R(g, '#2b3a46', bx + 6, by + 6, 4, 16 + (T.bow ? 4 : 0)); R(g, '#2b3a46', bx + bw - 10, by + 6, 4, 16 + (T.bow ? 4 : 0)) }
  R(g, '#2b3a46', bx, by, bw, 8); R(g, '#5c7485', bx, by, bw, 2); R(g, L.bar, bx + 6, by + 8, bw - 12, 3);
  return c;
}

/* ---------- things on the wall ---------- */
const WIN = { x: 278, y: 118, w: 116, h: 122 }, PIC = { x: 122, y: 116, w: 124, h: 126 };
const palm = (g, x, y, s, c) => { g.strokeStyle = c; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 5 * s, y - 24 * s, x + 2 * s, y - 44 * s); g.stroke(); g.lineWidth = 3 * s; for (const [a, b] of [[-20, 6], [-16, -8], [-4, -15], [12, -12], [20, 0], [15, 11]]) { g.beginPath(); g.moveTo(x + 2 * s, y - 44 * s); g.quadraticCurveTo(x + a * .6 * s, y - (52 - b * .2) * s, x + a * s, y - (44 - b) * s); g.stroke() } };
const sky = (g, cs, h = 122) => { const gr = g.createLinearGradient(0, 0, 0, h); cs.forEach((c, i) => gr.addColorStop(i / (cs.length - 1), c)); g.fillStyle = gr; g.fillRect(0, 0, 130, 130) };
const VIEWS = {
  night(g) { sky(g, ['#0d1c4a', '#22408a', '#4f74b0']); const r = rng(4); for (let i = 0; i < 22; i++) R(g, '#dfe9ff', (r() * 58 | 0) * 2, (r() * 34 | 0) * 2, 2, 2); oval(g, '#f3ecc9', 82, 30, 12, 12); oval(g, '#172960', 76, 27, 11, 11); poly(g, '#142c55', [[0, 92], [30, 78], [64, 90], [96, 74], [130, 88], [130, 130], [0, 130]]); palm(g, 26, 118, 1.2, '#0b1b38') },
  sawah(g) { sky(g, ['#4d79c4', '#e8a27a', '#ffd79a']); oval(g, '#fff0bd', 44, 60, 11, 11); poly(g, '#6d6fa3', [[0, 70], [30, 52], [58, 68], [88, 48], [130, 70], [130, 90], [0, 90]]); R(g, '#7fae4c', 0, 74, 130, 60); for (let i = 0; i < 6; i++) { R(g, '#a9cf63', 0, 78 + i * 8, 130, 2); R(g, '#4f7f3a', 0, 82 + i * 8, 130, 2) } poly(g, '#dff0c0', [[52, 74], [58, 74], [40, 130], [12, 130]]); palm(g, 92, 92, 1, '#2f4a3a'); palm(g, 104, 96, .8, '#38563f'); R(g, '#7d4f33', 68, 74, 18, 12); poly(g, '#a86642', [[64, 75], [77, 64], [90, 75]]) },
  sea(g) { sky(g, ['#2c4b9a', '#c2739a', '#ffb27a']); oval(g, '#ffe6a8', 64, 68, 13, 13); R(g, '#2d5d93', 0, 72, 130, 60); for (let i = 0; i < 9; i++) R(g, i < 5 ? '#ffd092' : '#5c8fc0', 64 - (26 - i * 3) + (i % 2) * 6, 75 + i * 5, 46 - i * 5, 2); for (const x of [20, 28, 36, 44, 52]) R(g, '#1b2b48', x, 62, 2, 26); R(g, '#1b2b48', 16, 70, 42, 3); poly(g, '#1b2b48', [[22, 62], [36, 50], [50, 62]]); R(g, '#ffd66e', 34, 63, 4, 4) },
  city(g) { sky(g, ['#141a4a', '#4a3a86', '#d0708c']); const r = rng(12), b = (x, w, y, c) => { R(g, c, x, y, w, 130); for (let j = y + 5; j < 122; j += 6) for (let i = x + 3; i < x + w - 3; i += 5) if (r() > .45) R(g, r() > .5 ? '#ffd58a' : '#a8d2ff', i, j, 2, 2) }; b(0, 24, 74, '#232c5c'); b(92, 26, 66, '#232c5c'); b(22, 18, 88, '#1a2149');
    for (const x of [44, 72]) { poly(g, '#8fa6cc', [[x, 122], [x, 60], [x + 3, 60], [x + 3, 44], [x + 6, 44], [x + 6, 30], [x + 9, 14], [x + 12, 30], [x + 12, 44], [x + 15, 44], [x + 15, 60], [x + 18, 60], [x + 18, 122]]); for (let y = 36; y < 122; y += 5) R(g, y % 2 ? '#fff0c0' : '#5f77a8', x + 4, y, 10, 2) } R(g, '#8fa6cc', 62, 78, 10, 4); b(28, 14, 98, '#2b3466'); b(100, 20, 92, '#1a2149') },
};
function windowFrame(g, k = '#7b4e31') { const { w, h } = WIN; wood(g, k, 0, 0, w, 8, 3); wood(g, k, 0, h - 10, w, 8, 4); wood(g, k, 0, 0, 8, h - 4, 5, 1); wood(g, k, w - 8, 0, 8, h - 4, 6, 1); R(g, sh(k, .9), w / 2 - 3, 8, 6, h - 16); R(g, sh(k, .9), 8, h * .4, w - 16, 5); wood(g, sh2(k, 1.2), -8, h - 8, w + 16, 8, 7) }
const PICS = {
  calendar(g) { R(g, '#a8413c', 28, 12, 68, 22); R(g, '#e8e0c8', 28, 34, 68, 72); R(g, '#d8a24f', 54, 6, 16, 6); R(g, '#f1d9a0', 38, 20, 48, 5); for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) R(g, i === 5 ? '#c4473f' : (i + j) % 5 === 2 ? '#3a86b4' : '#6d6a66', 34 + i * 10, 42 + j * 12, 6, 5) },
  clock(g) { oval(g, '#5a3524', 62, 60, 40, 40); oval(g, '#a06a42', 62, 60, 37, 37); oval(g, '#e6dcc0', 62, 60, 30, 30); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; R(g, '#4a3a34', 61 + Math.cos(a) * 25, 59 + Math.sin(a) * 25, i % 3 ? 2 : 4, i % 3 ? 2 : 4) } g.strokeStyle = '#2b2a30'; g.lineWidth = 4; g.beginPath(); g.moveTo(62, 60); g.lineTo(50, 50); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(62, 60); g.lineTo(66, 38); g.stroke(); oval(g, '#b5483e', 62, 60, 3, 3) },
  photo(g) { wood(g, '#7a4a2c', 0, 22, 124, 88, 3); R(g, '#d8cfb6', 8, 30, 108, 72); R(g, '#9cc0d4', 16, 38, 92, 56); const im = IMG['catch-siakap']; g.save(); g.beginPath(); g.rect(16, 38, 92, 56); g.clip(); g.globalCompositeOperation = 'multiply'; g.drawImage(im, 17, 21, 90, 90); g.restore() },
  wau(g) { /* wau bulan, the moon kite */
    g.fillStyle = '#c4473f'; g.beginPath(); g.moveTo(62, 14); g.bezierCurveTo(100, 14, 118, 30, 122, 44); g.bezierCurveTo(100, 50, 78, 56, 62, 60); g.bezierCurveTo(46, 56, 24, 50, 2, 44); g.bezierCurveTo(6, 30, 24, 14, 62, 14); g.fill();
    g.fillStyle = '#e0ac52'; g.beginPath(); g.moveTo(62, 20); g.bezierCurveTo(92, 20, 106, 32, 112, 41); g.bezierCurveTo(92, 46, 74, 50, 62, 54); g.bezierCurveTo(50, 50, 32, 46, 12, 41); g.bezierCurveTo(18, 32, 32, 20, 62, 20); g.fill();
    g.fillStyle = '#2b5f7c'; g.beginPath(); g.moveTo(62, 25); g.bezierCurveTo(86, 25, 98, 34, 102, 39); g.bezierCurveTo(86, 43, 72, 46, 62, 49); g.bezierCurveTo(52, 46, 38, 43, 22, 39); g.bezierCurveTo(26, 34, 38, 25, 62, 25); g.fill();
    for (const [x, s] of [[62, 7], [44, 5], [80, 5], [32, 3], [92, 3]]) { oval(g, '#e88a6a', x, 36, s, s); oval(g, '#f3d58f', x, 36, s / 2.5, s / 2.5) } R(g, '#8a6330', 60, 6, 4, 90);
    g.fillStyle = '#c4473f'; g.beginPath(); g.arc(62, 92, 27, -.12, Math.PI + .12); g.quadraticCurveTo(62, 104, 89, 89); g.fill(); g.fillStyle = '#e0ac52'; g.beginPath(); g.arc(62, 95, 19, .1, Math.PI - .1); g.quadraticCurveTo(62, 108, 81, 97); g.fill(); oval(g, '#2b5f7c', 62, 70, 5, 10) },
};

/* ---------- floor lamps: x,y of the glow, solid part, bright part ---------- */
const LX = 101, LB = 606;
const LAMPS = {
  floorlamp: { glow: [LX, 346], col: [1.25, .82, .46], base(g) { oval(g, '#3a3f48', 40, 292, 26, 7); oval(g, '#59616c', 40, 290, 24, 5); R(g, '#4a525d', 38, 60, 5, 232); R(g, '#7b8794', 38, 60, 2, 232) }, lit(g) { poly(g, '#ffd596', [[20, 12], [60, 12], [74, 66], [6, 66]]); poly(g, '#fff0c8', [[32, 14], [50, 14], [56, 64], [26, 64]]); R(g, '#e8a75c', 6, 63, 68, 4) } },
  rattan: { glow: [LX, 384], col: [1.2, .74, .38], base(g) { g.strokeStyle = '#8a5c36'; g.lineWidth = 5; for (const [a, b] of [[26, 8], [54, 72], [40, 40]]) { g.beginPath(); g.moveTo(a, 120); g.lineTo(b, 294); g.stroke() } R(g, '#8a5c36', 16, 214, 48, 4) }, lit(g) { oval(g, '#e79f54', 40, 78, 33, 50); g.save(); g.beginPath(); g.ellipse(40, 78, 33, 50, 0, 0, 7); g.clip(); g.fillStyle = '#ffe3a6'; for (let y = 26; y < 130; y += 8) for (let x = 2; x < 80; x += 8) g.fillRect(x + (y / 8 % 2) * 4, y, 4, 5); g.restore(); R(g, '#7b4e2c', 28, 26, 24, 5); R(g, '#7b4e2c', 24, 124, 32, 5) } },
  pelita: { glow: [LX, 414], col: [1.35, .68, .26], base(g) { for (const [x, y] of [[14, 150], [36, 104], [58, 134]]) { R(g, '#7c9a4e', x, y, 11, 294 - y); R(g, '#a9c46c', x + 1, y, 3, 294 - y); for (let j = y + 20; j < 290; j += 34) R(g, '#5b7538', x, j, 11, 3) } R(g, '#9a6a3c', 8, 222, 66, 7); R(g, '#9a6a3c', 8, 272, 66, 7) }, lit(g) { for (const [x, y] of [[19, 150], [41, 104], [63, 134]]) { oval(g, '#ff9a3c', x, y - 10, 7, 13); oval(g, '#ffe48f', x, y - 6, 4, 8) } } },
};
/* ---------- the corner by the aquarium ---------- */
const KX = 372, KB = 646; // left and bottom of the corner spot
const leaf = (g, c, x, y, a, l, w) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(w, -l * .5, 0, -l); g.quadraticCurveTo(-w, -l * .5, 0, 0); g.fill(); g.fillStyle = 'rgba(210,240,170,.45)'; g.fillRect(-1, -l * .9, 2, l * .85); g.restore() };
const pot = (g, c, x, y, w, h) => { poly(g, c, [[x, y], [x + w, y], [x + w - 8, y + h], [x + 8, y + h]]); poly(g, sh(c, 1.25), [[x + 5, y + 8], [x + 14, y + 8], [x + 16, y + h], [x + 9, y + h]]); poly(g, sh(c, .7), [[x + w - 16, y + 8], [x + w - 3, y + 8], [x + w - 9, y + h], [x + w - 18, y + h]]); R(g, sh(c, 1.15), x - 3, y, w + 6, 8) };
const CORNERS = {
  snake(g) { for (const [x, a, l, c] of [[34, -.22, 118, '#3f7d4f'], [62, .24, 112, '#3f7d4f'], [42, -.08, 148, '#57985a'], [56, .1, 136, '#4a8a53'], [48, .02, 104, '#6bae63'], [30, -.34, 76, '#57985a'], [66, .38, 74, '#4a8a53']]) { leaf(g, '#c9c96a', x, 182, a, l, 15); leaf(g, c, x, 182, a, l - 5, 11) } pot(g, '#b56645', 20, 178, 56, 52) },
  monstera(g) { g.strokeStyle = '#3c6b41'; g.lineWidth = 4; const L = [[14, 96, -.8, 27], [80, 84, .7, 28], [36, 52, -.3, 30], [68, 38, .35, 27], [48, 108, .05, 29], [84, 132, 1.1, 22], [12, 138, -1.2, 22]]; for (const [x, y] of L) { g.beginPath(); g.moveTo(48, 184); g.quadraticCurveTo(48, 130, x, y); g.stroke() } L.forEach(([x, y, a, s], i) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = ['#3f8a58', '#4f9f62', '#5fb06a'][i % 3]; g.beginPath(); g.moveTo(0, s * .7); g.bezierCurveTo(-s * 1.2, s * .7, -s, -s * .7, 0, -s); g.bezierCurveTo(s, -s * .7, s * 1.2, s * .7, 0, s * .7); g.fill(); g.globalCompositeOperation = 'destination-out'; for (const q of [-1, 1]) for (const yy of [-.3, .05, .38]) { g.beginPath(); g.moveTo(q * s, s * yy - 4); g.lineTo(q * s * .38, s * yy + 3); g.lineTo(q * s, s * yy + 4); g.fill() } g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(205,240,170,.5)'; g.fillRect(-1, -s * .9, 2, s * 1.5); g.restore() }); pot(g, '#3f7390', 20, 178, 56, 52) },
  rods(g) { for (const [x, tx, c] of [[34, 6, '#b5483e'], [46, 40, '#3a86b4'], [58, 88, '#4f9a6e']]) { g.strokeStyle = '#2d343d'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 200); g.lineTo(tx, 4); g.stroke(); g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 200); g.lineTo(x + (tx - x) * .4, 122); g.stroke(); const rx = x + (tx - x) * .28, ry = 145; oval(g, '#8c98a4', rx + 6, ry, 8, 8); oval(g, '#454f5a', rx + 6, ry, 4, 4); for (const t of [.55, .72, .88]) R(g, '#c5d2da', x + (tx - x) * t, 200 - 196 * t, 5, 3) } pot(g, '#6d7f8c', 20, 172, 56, 58); R(g, '#d9a75c', 25, 192, 46, 8) },
  cooler(g) { R(g, '#2f74ad', 2, 160, 92, 66); R(g, '#5b9fd0', 2, 160, 6, 66); R(g, '#1f5585', 84, 160, 10, 66); R(g, '#d6dfe0', 0, 142, 96, 22); R(g, '#aebcc2', 0, 158, 96, 5); R(g, '#8ba0ac', 38, 156, 20, 14); R(g, '#1f5585', 14, 184, 66, 24); R(g, '#e0955c', 20, 192, 54, 7); g.strokeStyle = '#9fb0bb'; g.lineWidth = 5; g.beginPath(); g.moveTo(8, 150); g.lineTo(14, 128); g.lineTo(82, 128); g.lineTo(88, 150); g.stroke(); for (const [x, c] of [[30, '#c4594b'], [52, '#4f9a6e']]) { R(g, c, x, 116, 14, 26); R(g, '#e8e0c8', x, 122, 14, 6) } },
};

/* ---------- the whole room ---------- */
const standW = t => Math.max(214, TANKS[t].w + (TANKS[t].w > 290 ? 10 : 26));
/* where things stand: upright phone, or the wide room for a phone on its side */
const geo = wide => wide ? { SW: 1240, CX: 620, LX: 395, KX: 852, WIN: { ...WIN, x: 862, y: 254 }, PIC: { ...PIC, x: 252, y: 262 }, MOON: [900, 300] } : { SW, CX, LX, KX, WIN, PIC, MOON: [366, 150] };
let moonX = 366;
function room(st, o = {}) {
  const { SW, CX, LX, KX, WIN, PIC, MOON } = geo(o.wide), off = CX - 260, up = o.wide ? 172 : 0; moonX = MOON[0] - off; if (o.wide) o = { ...o, box: [0, 112, SW, 584] };
  const W = SW / A, H = SH / A, c = cnv(W, H), g = c.getContext('2d', { willReadFrequently: true }), im = g.createImageData(W, H), d = im.data, wall = WALLS[st.wall], floor = FLOORS[st.floor], rug = RUGS[st.rug], open = OPEN[st.wall], [i0, j0, i1, j1] = o.box ? [o.box[0] / A | 0, o.box[1] / A | 0, Math.min(W, (o.box[0] + o.box[2]) / A + 1 | 0), Math.min(H, (o.box[1] + o.box[3]) / A + 1 | 0)] : [0, 0, W, H];
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const x = i * A + 1, y = j * A + 1; let q; if (y < FLOOR) q = o.iso ? hex('#5d8fb3') : y > FLOOR - 13 && !open ? hex(y < FLOOR - 10 ? '#c49a6a' : '#7c5234') : wall(x - off, y); else { const z = 312 / (y - 300), u = (x - CX) * z, v = -260 * z; q = rug && rug(u, v) || (o.iso ? hex('#4a789b') : floor(u, v * 1.75)) } const p = (j * W + i) * 4; d[p] = q[0]; d[p + 1] = q[1]; d[p + 2] = q[2]; d[p + 3] = 255 }
  g.putImageData(im, 0, 0); g.scale(1 / A, 1 / A); g.imageSmoothingEnabled = false;
  const T = TANKS[st.tank], L = LIGHTS[st.light], sw = standW(st.tank), sx = CX - sw / 2, lamp = LAMPS[st.lamp], lampOn = lamp && st.lampOn !== false; let mask;
  if (open && !o.iso) { /* the open sea-side deck: roof beam, posts, rail, far boat lights */
    const [mx, my] = MOON; oval(g, '#ffe9c4', mx, my, 21, 21); oval(g, '#f2d3a6', mx - 6, my - 4, 5, 4); oval(g, '#f2d3a6', mx + 6, my + 8, 4, 3); for (const [x, y] of o.wide ? [[210, 396], [330, 398], [1030, 397]] : [[96, 396], [206, 398], [430, 397]]) { R(g, '#1b2346', x - 14, y, 30, 5); R(g, '#1b2346', x - 2, y - 12, 3, 12); R(g, '#ffe08a', x, y - 12, 4, 4) }
    for (const y of [470, 512]) wood(g, '#7a5a42', 0, y, SW, 9, y); for (const x of o.wide ? [150, 1074] : [70, 436]) wood(g, '#6b4b36', x, 60 + up, 16, 500 - up, x, 1); wood(g, '#6b4b36', 0, 60 + up, SW, 20, 9); if (up) R(g, '#7a5f38', 0, 0, SW, up); for (let x = 0; x < SW; x += 26) poly(g, x % 52 ? '#9a7a48' : '#86683c', [[x, up], [x + 26, up], [x + 22, 60 + up], [x + 13, 72 + up], [x + 4, 60 + up]]) }
  const soft = (x, y, rx, ry, a) => { const s = g.createRadialGradient(0, 0, 0, 0, 0, 1); s.addColorStop(0, `rgba(8,16,40,${a})`); s.addColorStop(.6, `rgba(8,16,40,${a * .7})`); s.addColorStop(1, 'rgba(8,16,40,0)'); g.save(); g.translate(x, y); g.scale(rx, ry); g.fillStyle = s; g.fillRect(-1, -1, 2, 2); g.restore() };
  if (!open || o.iso) { if (VIEWS[st.window]) { R(g, 'rgba(10,20,40,.28)', WIN.x + 6, WIN.y + 8, WIN.w + 4, WIN.h + 2) } if (PICS[st.picture]) { g.globalAlpha = .3; spr(g, PIC.x + 5, PIC.y + 6, PIC.w, PIC.h, k => { PICS[st.picture](k); k.globalCompositeOperation = 'source-in'; R(k, '#0a1428', 0, 0, 200, 200) }, 1); g.globalAlpha = 1; spr(g, PIC.x, PIC.y, PIC.w, PIC.h, PICS[st.picture]) } }
  if (lamp) { soft(LX, LB - 8, 44, 11, .55); spr(g, LX - 40, LB - 300, 84, 300, lamp.base) }
  if (!o.noStand) { soft(CX, FOOT - 6, sw * .62, 20, .75); spr(g, sx - 50, TOP - 32, sw + 100, 176, k => { k.translate(50, 32); STANDS[st.stand](k, sw) }) }
  if (CORNERS[st.corner]) { soft(KX + 48, KB - 6, 60, 13, .6); spr(g, KX, KB - 230, 98, 230, CORNERS[st.corner]); mask = cnv(W, H); const mg = mask.getContext('2d', { willReadFrequently: true }); mg.scale(1 / A, 1 / A); spr(mg, KX, KB - 230, 98, 230, CORNERS[st.corner]) }
  /* light: evening air + ceiling light + aquarium + lamp + window */
  g.setTransform(1, 0, 0, 1, 0, 0); const px = g.getImageData(0, 0, W, H), p = px.data, tx = CX, ty = TOP - T.h / 2, hw = T.w / 2, hh = T.h / 2, g2 = L.glow2 || L.glow, win = VIEWS[st.window] && !open;
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const x = i * A + 1, y = j * A + 1, n = (j * W + i) * 4; let r, gg, b;
    if (o.iso || o.flat) r = gg = b = .9; else if (open && y < FLOOR && p[n] === d[n] && p[n + 1] === d[n + 1] && y > 0) r = gg = b = 1; else { r = .40; gg = .45; b = .58; const e = Math.exp(-((x - CX) ** 2 / (o.wide ? 230000 : 78000) + (y - 210) ** 2 / 90000)) * (open ? .12 : .34); r += e; gg += e * .9; b += e * .74 }
    if (!o.iso && !o.flat) { const dx = Math.max(0, Math.abs(x - tx) - hw), dy = Math.max(0, Math.abs(y - ty) - hh), q = Math.hypot(dx, dy), f = (.72 * Math.exp(-q / 42) + .34 * Math.exp(-q / 170)) * (open && y < FLOOR && r === 1 ? .25 : 1), s = Math.max(0, Math.min(1, (x - tx) / T.w + .5)); r += f * (L.glow[0] + (g2[0] - L.glow[0]) * s); gg += f * (L.glow[1] + (g2[1] - L.glow[1]) * s); b += f * (L.glow[2] + (g2[2] - L.glow[2]) * s);
      if (lampOn) { const q2 = Math.hypot(x - LX, (y - lamp.glow[1]) * .85), f2 = .8 * Math.exp(-Math.pow(q2 / 105, 1.35)); r += f2 * lamp.col[0]; gg += f2 * lamp.col[1]; b += f2 * lamp.col[2] } if (win) { const f3 = .16 * Math.exp(-Math.hypot(x - WIN.x - 58, y - WIN.y - 62) / 80); r += f3 * .7; gg += f3 * .8; b += f3 } }
    const z = B4[(j & 3) * 4 + (i & 3)], S = 11; p[n] = Math.min(255, Math.floor(p[n] * r / S + z) * S); p[n + 1] = Math.min(255, Math.floor(p[n + 1] * gg / S + z) * S); p[n + 2] = Math.min(255, Math.floor(p[n + 2] * b / S + z) * S) }
  g.putImageData(px, 0, 0); g.scale(1 / A, 1 / A);
  if (mask) { const mg = mask.getContext('2d'); mg.setTransform(1, 0, 0, 1, 0, 0); mg.globalCompositeOperation = 'source-in'; mg.drawImage(c, 0, 0); c.front = mask }
  if (VIEWS[st.window] && (!open || o.iso)) { spr(g, WIN.x, WIN.y, WIN.w, WIN.h - 8, VIEWS[st.window], 1); spr(g, WIN.x - 8, WIN.y, WIN.w + 16, WIN.h, k => { k.translate(8, 0); windowFrame(k) }) }
  if (lamp) { spr(g, LX - 40, LB - 300, 84, 300, lampOn ? lamp.lit : k => { lamp.lit(k); k.globalCompositeOperation = 'source-atop'; R(k, 'rgba(20,34,60,.62)', 0, 0, 90, 300) }, .82) }
  return c;
}
/* small picture of one item for the tray */
const BOX = { wall: [190, 330, 140, 112], floor: [180, 566, 150, 120], window: [262, 112, 148, 134], picture: [112, 112, 144, 134], lamp: [31, 300, 140, 312], corner: [336, 412, 168, 238], rug: [80, 588, 360, 116] };
function thumb(cat, id, st) {
  const c = cnv(208, 160), g = c.getContext('2d'); g.imageSmoothingEnabled = false; let src, b;
  if (cat === 'inside') { g.fillStyle = '#2b6f9f'; g.fillRect(0, 0, 208, 160); const im = IMG[DECOR[id].img], k = Math.min(2.4, 170 / im.width, 136 / im.height); g.drawImage(im, 104 - im.width * k / 2, 80 - im.height * k / 2, im.width * k, im.height * k); return c }
  const base = { wall: 'paint', floor: 'cement', stand: 'table', tank: 'standard', light: 'soft', inside: ['weed', 'rock'] };
  if (cat === 'tank' || cat === 'light') { const s = { ...base, light: st.light, [cat]: id }, T = TANKS[s.tank], q = cnv(T.w + 2 * M, T.h + 2 * M), h = q.getContext('2d'); h.drawImage(tankBack(s), 0, 0); h.drawImage(tankFront(s), 0, 0); g.imageSmoothingEnabled = true; g.fillStyle = '#103a5e'; g.fillRect(0, 0, 208, 160); const gl = LIGHTS[s.light].glow.map(v => Math.min(255, v * 200) | 0), r = g.createRadialGradient(104, 84, 20, 104, 84, 120); r.addColorStop(0, `rgba(${gl},.75)`); r.addColorStop(1, `rgba(${gl},0)`); g.fillStyle = r; g.fillRect(0, 0, 208, 160); const k = cat === 'light' ? .66 : .56; g.drawImage(q, 104 - q.width * k / 2, 88 - q.height * k / 2, q.width * k, q.height * k); return c }
  b = cat === 'stand' ? [110, 428, 300, 196] : BOX[cat]; if (id === 'kelong') b = [120, 104, 330, 256]; if (id === 'kopitiam') b = [190, 344, 140, 112];
  const iso = !['wall', 'floor'].includes(cat), s = { ...base, [cat]: id }; src = room(s, { iso, flat: !iso, noStand: cat !== 'stand', box: b });
  g.fillStyle = iso ? '#54829f' : '#103a5e'; g.fillRect(0, 0, 208, 160); if (iso || id === 'kelong') { g.imageSmoothingEnabled = true } const k = iso ? Math.min(208 / b[2], 160 / b[3]) : Math.max(208 / b[2], 160 / b[3]), w = b[2] * k, h = b[3] * k; g.drawImage(src, b[0] / A, b[1] / A, b[2] / A, b[3] / A, (208 - w) / 2, (160 - h) / 2, w, h); return c;
}
/* the big tank seen from inside: 9 m x 4 m */
function inside(st, bare) {
  const c = cnv(900, 400), g = c.getContext('2d'); g.imageSmoothingEnabled = false; const L = LIGHTS[st.light]; water(g, 900, 400, L);
  if (!bare) dress(g, st);
  return c;
}
return { kit: { spr, R, poly, oval, hex, mix, sh, hash, mod, rng, cnv, IMG, WALLS, RUGS, DECOR, LAMPS, CORNERS, VIEWS, PICS }, ready, geo, room, tankBack, tankFront, thumb, inside, pieces, drawPiece, dress, NEAR, FAR, TANKS, LIGHTS, OPEN, WIN, PIC, SW, SH, CX, TOP, FLOOR, M, standW, LX, KX };
})();
