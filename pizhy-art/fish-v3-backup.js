// Pizhy hi-bit fish generator v2: vector fish -> hand-crafted-style hi-bit pixel art.
// Usage: node fish.js <outDir>
const fs = require('fs'), path = require('path'), zlib = require('zlib');

// ---------- geometry ----------
function parsePath(d) {
  const tok = d.match(/[MLCQZ]|-?\d*\.?\d+/g);
  const polys = []; let cur = [], i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0;
  const num = () => parseFloat(tok[i++]);
  while (i < tok.length) {
    if (/[MLCQZ]/.test(tok[i])) cmd = tok[i++];
    if (cmd === 'M') { if (cur.length) polys.push(cur); x = num(); y = num(); sx = x; sy = y; cur = [[x, y]]; cmd = 'L'; }
    else if (cmd === 'L') { x = num(); y = num(); cur.push([x, y]); }
    else if (cmd === 'C') { const x1 = num(), y1 = num(), x2 = num(), y2 = num(), x3 = num(), y3 = num();
      for (let k = 1; k <= 20; k++) { const t = k / 20, u = 1 - t; cur.push([u*u*u*x + 3*u*u*t*x1 + 3*u*t*t*x2 + t*t*t*x3, u*u*u*y + 3*u*u*t*y1 + 3*u*t*t*y2 + t*t*t*y3]); }
      x = x3; y = y3; }
    else if (cmd === 'Q') { const x1 = num(), y1 = num(), x2 = num(), y2 = num();
      for (let k = 1; k <= 16; k++) { const t = k / 16, u = 1 - t; cur.push([u*u*x + 2*u*t*x1 + t*t*x2, u*u*y + 2*u*t*y1 + t*t*y2]); }
      x = x2; y = y2; }
    else if (cmd === 'Z') { cur.push([sx, sy]); cmd = ''; }
    else i++;
  }
  if (cur.length) polys.push(cur);
  return polys;
}
function inside(polys, px, py) {
  let ins = false;
  for (const p of polys) for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i], [xj, yj] = p[j];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}

// ---------- colour ----------
function hsl(h, s, l) { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0), f(8), f(4)].map(v => Math.round(v * 255)); }
function ramp(stops, n) {
  const out = [];
  for (let i = 0; i < n; i++) { const u = n === 1 ? 0 : i / (n - 1), seg = Math.min(stops.length - 2, Math.floor(u * (stops.length - 1)));
    const lu = u * (stops.length - 1) - seg, a = stops[seg], b = stops[seg + 1];
    out.push(hsl(a[0] + (b[0] - a[0]) * lu, a[1] + (b[1] - a[1]) * lu, a[2] + (b[2] - a[2]) * lu)); }
  return out;
}
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// ---------- species ----------
const FISH = {
  siakap: {
    // traced from a straight side photo of Lates calcarifer: depth ~33% SL, head ~30% SL, deep peduncle, big rounded tail
    vb: [0, -50, 680, 322],
    tail: 'M122 92 C105 70 88 40 72 14 C40 20 14 50 9 92 C12 130 30 165 56 182 C80 170 100 160 122 158 Z',
    fins: [
      'M434 30 L420 -10 L411 6 L402 -38 L393 -14 L384 -46 L375 -20 L366 -42 L357 -14 L348 -30 L339 -4 L330 -14 L322 12 L314 6 L302 36 Z',
      'M280 40 C270 14 254 -4 234 -6 C214 -6 192 26 172 80 Z',
      'M234 203 C228 228 214 242 197 242 C181 238 169 214 160 170 Z',
      'M484 207 C472 233 442 259 392 268 C410 251 430 231 446 211 Z'],
    finRamps: { 0: [[195, 10, 52], [200, 12, 40], [205, 14, 29], [210, 17, 19], [215, 22, 11]], 2: [[195, 10, 52], [200, 12, 40], [205, 14, 29], [210, 17, 19], [215, 22, 11]], 3: [[195, 10, 52], [200, 12, 40], [205, 14, 29], [210, 17, 19], [215, 22, 11]], 4: [[200, 10, 46], [200, 8, 58], [200, 8, 70], [200, 8, 80], [200, 10, 88]] },
    pectRim: true, pectRamp: [[200, 10, 50], [200, 8, 62], [200, 8, 74], [200, 8, 84], [200, 10, 90]],
    body: 'M662 148 C654 132 640 112 622 100 C606 90 594 82 576 70 C548 50 500 30 432 26 C380 23 320 30 272 40 C230 50 190 68 160 82 C145 88 132 91 118 92 L118 158 C135 160 150 164 166 172 C190 182 210 196 232 204 C290 214 400 216 470 210 C520 206 560 196 600 186 C630 178 652 168 667 160 L664 152 Z',
    pect: 'M502 138 C482 140 452 150 428 170 C452 172 482 164 502 152 Z',
    gill: 'M534 76 C508 102 504 150 520 172 C528 184 538 192 550 198',
    preop: 'M574 82 C564 110 560 150 564 176 L574 186 C586 190 598 191 610 190',
    mouth: 'M666 156 C648 158 628 162 610 168', lat: 'M512 92 C440 70 330 72 240 88 C190 98 150 110 118 124',
    eye: [633, 127], eyeR: 11.5, marks: [],
    bodyRamp: [[192, 22, 14], [188, 17, 24], [184, 13, 35], [180, 9, 47], [172, 7, 59], [150, 6, 71], [80, 8, 82], [55, 14, 90], [48, 22, 96]],
    finRamp: [[210, 18, 14], [205, 14, 24], [200, 11, 35], [196, 10, 46], [190, 10, 57], [185, 10, 66]],
    outline: [210, 30, 7], iris: [[32, 45, 30], [38, 62, 48], [44, 75, 66]],
    tMap: t => clamp((t - 0.04) / 0.8),
    scales: { sp: 3, x0: 0.04, x1: 0.72, net: true },
  },
  toman: {
    vb: [-4, 0, 300, 92],
    tail: 'M46 42 C30 28 14 26 4 31 C-1 44 -1 58 4 69 C14 73 30 70 46 58 Z',
    fins: ['M70 34 C100 16 200 14 238 25 L234 30 C190 26 120 28 72 37 Z', 'M80 63 C110 82 182 82 216 70 L212 67 C170 70 120 70 82 61 Z'],
    body: 'M290 48 C286 38 272 30 250 28 C200 24 120 26 60 34 C50 36 44 40 40 44 L40 56 C46 60 52 62 62 64 C120 70 200 72 252 68 C272 66 286 59 290 50 Z',
    pect: 'M242 55 C230 63 218 67 206 65 C216 56 228 51 242 49 Z',
    gill: 'M250 32 C244 42 244 56 250 64', mouth: 'M291 49 L266 53', lat: '',
    eye: [268, 40], eyeR: 7.5, marks: ['M76 39 C86 33 100 35 102 44 C100 53 86 55 79 50 C72 46 72 42 76 39 Z', 'M116 43 C128 35 144 37 146 48 C142 57 126 59 119 52 Z', 'M158 39 C170 33 186 35 188 46 C184 55 168 55 161 48 Z', 'M200 43 C210 37 224 39 226 48 C222 55 208 57 203 50 Z', 'M232 40 C238 36 246 38 246 44 C244 49 236 50 233 46 Z'],
    bodyRamp: [[222, 42, 6], [216, 34, 11], [208, 26, 17], [196, 20, 24], [178, 14, 32], [168, 8, 44], [150, 5, 62], [60, 8, 82], [48, 18, 94]],
    finRamp: [[222, 40, 6], [216, 32, 11], [208, 24, 17], [200, 18, 24], [192, 14, 32]],
    outline: [222, 45, 4], iris: [[0, 60, 22], [10, 72, 38], [28, 85, 56]],
    tMap: t => clamp((t - 0.12) / 0.66),
    scales: { sp: 2, x0: 0.08, x1: 0.8, light: true },
  },
  merah: {
    vb: [0, 0, 220, 120],
    tail: 'M46 58 C32 46 18 30 7 20 C13 40 15 52 22 64 C15 76 13 88 7 108 C18 98 32 84 46 70 Z',
    fins: ['M84 33 L92 14 L100 27 L108 10 L116 25 L124 9 L132 24 L140 11 L148 25 L156 16 C164 20 170 26 172 31 Z', 'M90 96 C96 110 108 114 120 112 L122 99 Z', 'M152 98 C148 110 140 114 131 114 L140 98 Z'],
    body: 'M212 66 C206 52 192 36 170 28 C140 18 100 22 70 36 C56 42 46 52 40 58 L40 70 C48 78 60 86 76 92 C110 104 150 104 180 94 C198 88 208 78 212 68 Z',
    pect: 'M168 72 C158 78 146 84 134 84 C142 74 154 68 168 65 Z',
    gill: 'M178 40 C168 54 168 74 180 88', mouth: 'M212 67 L195 71', lat: '',
    eye: [190, 52], eyeR: 7.5, marks: [],
    bodyRamp: [[338, 55, 15], [346, 60, 25], [352, 64, 35], [358, 68, 45], [366, 74, 55], [372, 80, 65], [380, 88, 75], [388, 92, 86]],
    finRamp: [[340, 55, 18], [348, 60, 30], [356, 66, 42], [364, 72, 56], [372, 80, 68]],
    outline: [342, 60, 10], iris: [[30, 80, 28], [42, 92, 50], [52, 100, 72]],
    tMap: t => clamp((t - 0.02) / 0.9),
    scales: { sp: 3, x0: 0.06, x1: 0.72 },
  },
  peacock: {
    vb: [0, 0, 240, 100],
    tail: 'M46 46 C34 36 20 30 9 27 C3 40 3 66 9 79 C20 76 34 70 46 62 Z',
    fins: ['M116 28 L122 8 L128 22 L134 4 L140 20 L146 3 L152 19 L158 5 L164 21 L170 10 L184 31 Z', 'M70 34 C76 12 98 4 116 14 L118 29 Z', 'M102 76 C96 88 82 95 64 96 C70 86 76 77 78 70 Z', 'M168 75 C162 87 150 95 134 99 C140 89 148 81 152 77 Z'],
    body: 'M231 56 C226 44 212 34 192 30 C162 23 112 23 78 30 C62 33 50 40 42 47 L42 61 C56 71 104 80 156 78 C194 76 220 68 231 58 Z',
    pect: 'M184 56 C172 64 160 70 148 71 C156 61 170 54 184 52 Z',
    gill: 'M197 34 C187 46 188 64 201 76', mouth: 'M232 57 L210 61', lat: 'M190 44 C160 38 110 39 50 50',
    eye: [212, 44], eyeR: 7, marks: ['M163 26 L176 28 L173 66 L161 68 Z', 'M124 23 L137 23 L136 71 L123 71 Z', 'M86 28 L99 26 L99 71 L86 69 Z'],
    ocelli: [[34, 53, 8.5]],
    bodyRamp: [[160, 45, 9], [140, 40, 16], [110, 40, 24], [85, 46, 33], [64, 60, 42], [52, 74, 50], [47, 86, 58], [48, 92, 68], [52, 80, 80], [56, 45, 91]],
    finRamp: [[130, 30, 12], [100, 32, 22], [78, 38, 34], [62, 45, 46], [55, 50, 58]],
    finRamps: { 3: [[-5, 70, 22], [5, 80, 34], [14, 88, 46], [22, 92, 56], [30, 95, 64]], 4: [[-5, 70, 22], [5, 80, 34], [14, 88, 46], [22, 92, 56], [30, 95, 64]] },
    outline: [150, 45, 6], iris: [[0, 75, 24], [6, 88, 40], [20, 95, 58]],
    tMap: t => clamp((t - 0.04) / 0.82),
    scales: { sp: 3, x0: 0.05, x1: 0.74 },
  },
  shark: {
    vb: [0, -2, 400, 140],
    tail: 'M72 67 C58 50 40 28 18 4 C34 6 48 12 60 18 C68 34 82 48 104 58 Z M72 70 C62 84 52 98 40 112 C58 106 78 94 104 80 Z',
    fins: ['M196 43 C208 22 222 6 238 0 C241 14 245 30 254 42 Z', 'M118 53 L128 39 L136 54 Z', 'M148 92 L160 106 L172 93 Z'],
    body: 'M396 72 C388 62 370 52 340 46 C290 38 200 38 140 48 C110 54 90 60 70 64 L66 72 C90 78 110 84 140 90 C200 100 290 100 340 94 C370 90 388 82 396 74 Z',
    pect: 'M292 84 C278 102 258 122 238 134 C252 112 266 96 280 82 Z',
    gill: 'M312 56 C308 64 308 72 312 78 M320 55 C316 63 316 71 320 78 M328 54 C324 62 324 70 328 77', mouth: 'M374 83 C367 85 360 86 352 86 L348 89', noLip: true, lat: '',
    eye: [358, 62], eyeR: 4.4, marks: [],
    bodyRamp: [[220, 30, 12], [214, 22, 22], [208, 17, 32], [204, 14, 43], [200, 13, 55], [198, 14, 68], [194, 18, 80], [190, 22, 90], [60, 25, 98]],
    finRamp: [[220, 28, 14], [214, 20, 26], [208, 15, 38], [204, 13, 50], [200, 13, 60]],
    outline: [220, 35, 7], iris: [[215, 25, 6], [215, 20, 12], [215, 15, 20]],
    tMap: t => t < 0.52 ? 0.04 + t * 0.6 : Math.min(1, 0.38 + (t - 0.52) * 2.8),
    noRays: true, finTip: 0.7, pectOpaque: true,
  },
};
for (const f of Object.values(FISH)) f.P = {
  tail: parsePath(f.tail), fins: f.fins.map(parsePath), body: parsePath(f.body), pect: parsePath(f.pect),
  gill: parsePath(f.gill), mouth: parsePath(f.mouth), preop: f.preop ? parsePath(f.preop) : [], lat: f.lat ? parsePath(f.lat) : [], marks: f.marks.map(parsePath) };

// ---------- render ----------
const L = (() => { const v = [-0.45, -0.75, 0.6], n = Math.hypot(...v); return v.map(c => c / n); })();
function render(f, W) {
  const [vx, vy, vw, vh] = f.vb, s = W / vw, H = Math.ceil(vh * s), P = f.P, SS = 3;
  const mk = v => Array.from({ length: H }, () => new Array(W).fill(v));
  const reg = mk(0), under = mk(false), fid = mk(-1);
  const toV = (x, y) => [vx + x / s, vy + y / s];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let cb = 0, cf = 0, cp = 0; const fc = {};
    for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) {
      const [px, py] = toV(x + (i + 0.5) / SS, y + (j + 0.5) / SS);
      if (inside(P.body, px, py)) cb++;
      let fi = inside(P.tail, px, py) ? 0 : -1;
      if (fi < 0) for (let k = 0; k < P.fins.length; k++) if (inside(P.fins[k], px, py)) { fi = k + 1; break; }
      if (fi >= 0) { cf++; fc[fi] = (fc[fi] || 0) + 1; }
      if (inside(P.pect, px, py)) cp++;
    }
    const half = SS * SS / 2;
    if (cp > half) { reg[y][x] = 3; under[y][x] = cb > half; }
    else if (cb > half) reg[y][x] = 2;
    else if (cf > 0 && cf + cb > half) { reg[y][x] = 1; fid[y][x] = +Object.entries(fc).sort((a, b) => b[1] - a[1])[0][0]; }
  }
  const R = (x, y) => (reg[y] && reg[y][x]) || 0;
  for (let pass = 0; pass < 2; pass++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const nb = [R(x - 1, y), R(x + 1, y), R(x, y - 1), R(x, y + 1)], cnt = nb.filter(v => v).length;
    if (reg[y][x] && cnt <= 1) reg[y][x] = 0;
    else if (!reg[y][x] && cnt >= 3) { reg[y][x] = nb.includes(2) ? 2 : nb.find(v => v);
      if (reg[y][x] === 1) { const n = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].find(([a, b]) => R(a, b) === 1); fid[y][x] = fid[n[1]][n[0]]; } }
  }
  const isB = (x, y) => R(x, y) === 2 || (R(x, y) === 3 && under[y][x]);
  // body geometry
  const top = [], bot = []; let bx0 = W, bx1 = -1;
  for (let x = 0; x < W; x++) { top[x] = -1; bot[x] = -1; for (let y = 0; y < H; y++) if (isB(x, y)) { if (top[x] < 0) top[x] = y; bot[x] = y; }
    if (top[x] >= 0) { bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); } }
  const BL = Math.max(1, bx1 - bx0);
  const Hf = mk(0), T = mk(0), cS = [], hS = [], SR = Math.max(2, Math.round(BL * 0.035));
  for (let x = 0; x < W; x++) { if (top[x] < 0) continue; let sc = 0, sh = 0, n = 0;
    for (let k = -SR; k <= SR; k++) { const q = x + k; if (q < 0 || q >= W || top[q] < 0) continue; sc += (top[q] + bot[q] + 1) / 2; sh += (bot[q] - top[q] + 1) / 2; n++; }
    cS[x] = sc / n; hS[x] = Math.max(1, sh / n); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (isB(x, y)) {
    const c = cS[x], hh = hS[x], ny = clamp((y + 0.5 - c) / hh, -1, 1);
    T[y][x] = (ny + 1) / 2;
    const e = Math.sqrt(clamp((bx1 - x + 0.5) / (0.1 * BL))) * Math.sqrt(clamp((x - bx0 + 0.5) / (0.06 * BL)));
    Hf[y][x] = Math.sqrt(Math.max(0, 1 - ny * ny)) * hh * 0.9 * e;
  }
  const h = (x, y) => (Hf[y] && Hf[y][x]) || 0;
  const BR = ramp(f.bodyRamp, 10), nB = BR.length, FR = ramp(f.finRamp, 6), nF = FR.length, IR = ramp(f.iris, 3), OL = hsl(...f.outline);
  // base shading -> levels
  const lv = mk(-1);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (isB(x, y)) {
    let nx = -(h(x + 1, y) - h(x - 1, y)) / 2, nyy = -(h(x, y + 1) - h(x, y - 1)) / 2, nz = 1; const n = Math.hypot(nx, nyy, nz); nx /= n; nyy /= n; nz /= n;
    const d = nx * L[0] + nyy * L[1] + nz * L[2], diff = Math.max(0, d);
    const rz = 2 * d * nz - L[2], spec = Math.pow(Math.max(0, rz), 18);
    const a = f.tMap(T[y][x]);
    const wrap = clamp((d + 0.6) / 1.6);
    let v = a * 0.7 + wrap * 0.42 - 0.12 + spec * 0.3;
    if (!isB(x, y - 1)) v += 0.1;
    lv[y][x] = Math.round(clamp(v) * (nB - 1));
  }
  // cluster cleanup: lone pixels take the majority of their 4 neighbours
  for (let pass = 0; pass < 2; pass++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (lv[y][x] >= 0) {
    const nb = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].map(([a, b]) => (lv[b] && lv[b][a] >= 0) ? lv[b][a] : null).filter(v => v !== null);
    if (nb.length < 3 || nb.includes(lv[y][x])) continue;
    const cnt = {}; nb.forEach(v => cnt[v] = (cnt[v] || 0) + 1); const best = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
    if (best[1] >= 2) lv[y][x] = +best[0];
  }
  const add = (x, y, k) => { if (lv[y] && lv[y][x] >= 0) lv[y][x] = Math.max(0, Math.min(nB - 1, lv[y][x] + k)); };
  const inV = (polys, x, y) => { const [px, py] = toV(x + 0.5, y + 0.5); return inside(polys, px, py); };
  // scales: staggered crescents "(" with a sheen pixel inside, fading toward belly and tail
  if (f.scales) { const cw = f.scales.sp + 1, chh = f.scales.sp, md = (a, m) => ((a % m) + m) % m;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (lv[y][x] >= 0 && R(x, y) === 2) {
      const fx = (x - bx0) / BL, t = T[y][x]; if (fx < f.scales.x0 || fx > f.scales.x1 || t < 0.12 || t > 0.8) continue;
      if (f.scales.net) { const A = md(x + 2 * y, 2 * cw), B = md(x - 2 * y, 2 * cw), l = lv[y][x], fade = fx < f.scales.x0 + 0.06 || t > 0.7;
        if ((A === 0 || B === 0) && l >= 2 && (!fade || (x + y) % 2 === 0)) add(x, y, -1);
        else if (A === cw && B === cw && t > 0.18 && t < 0.6 && l <= nB - 3) add(x, y, 1);
        continue; }
      const row = Math.floor(y / chh), ly = md(y, chh), lx = md(x + (row % 2) * Math.floor(cw / 2), cw), l = lv[y][x];
      const mid = Math.floor(chh / 2);
      const edge = (lx === 0 && ly === mid) || (lx === 1 && ly !== mid);
      const fade = fx < f.scales.x0 + 0.08 || t > 0.66;
      if (edge && l >= 2 && (!fade || (x + y) % 2 === 0)) add(x, y, f.scales.light ? -1 : -1);
      else if (!f.scales.light && lx === 2 && ly === mid && t < 0.55 && l <= nB - 3) add(x, y, 1);
    } }
  // markings
  for (const m of P.marks) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (lv[y][x] >= 0 && inV(m, x, y)) {
    const edge = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].some(([a, b]) => !inV(m, a, b));
    add(x, y, edge ? -2 : -3);
  }
  // line work
  const line = (polys, fn) => { for (const p of polys) { let prev = null;
    for (const [px, py] of p) { const X = Math.floor((px - vx) * s), Y = Math.floor((py - vy) * s);
      if (prev) { let [x0, y0] = prev; const dx = Math.abs(X - x0), dy = -Math.abs(Y - y0), sx = x0 < X ? 1 : -1, sy = y0 < Y ? 1 : -1; let e = dx + dy;
        while (true) { fn(x0, y0); if (x0 === X && y0 === Y) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
      prev = [X, Y]; } } };
  const pts = polys => { const set = new Map(); line(polys, (x, y) => set.set(x + ',' + y, [x, y])); return [...set.values()]; };
  for (const [x, y] of pts(P.preop)) add(x, y, -1);
  const latP = pts(P.lat); for (const [x, y] of latP) if ((x % 3) !== 2) add(x, y, -1);
  const gillP = pts(P.gill), gk = new Set(gillP.map(p => p + ''));
  for (const [x, y] of gillP) { add(x, y, -2); if (!gk.has([x - 1, y] + '')) add(x - 1, y, -1); if (!gk.has([x + 1, y] + '')) add(x + 1, y, 1); }
  const ex = (f.eye[0] - vx) * s, ey = (f.eye[1] - vy) * s, er = Math.max(1.3, f.eyeR * s);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot(x + 0.5 - ex, y + 0.5 - ey); if (d > er && d <= er + 1.1 && y + 0.5 < ey + er * 0.4) add(x, y, -1); }
  const mouthP = pts(P.mouth), mouthK = new Set(mouthP.map(p => p + ''));
  if (!f.noLip) for (const [x, y] of mouthP) { if (!mouthK.has([x, y - 1] + '')) add(x, y - 1, 1); }
  // colours
  const col = mk(null);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (lv[y][x] >= 0) col[y][x] = BR[lv[y][x]];
  for (const [x, y] of mouthP) if (R(x, y)) col[y][x] = mix(OL, BR[2], 0.25);
  // fins and pectoral
  const regionShade = (want, anchorFn) => {
    const px = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (want(x, y)) px.push([x, y]);
    if (!px.length) return;
    const [cx, cy] = anchorFn(px);
    let maxD = 1, sumD = 0; for (const [x, y] of px) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); maxD = Math.max(maxD, d); sumD += d; }
    const meanR = Math.max(2, sumD / px.length);
    return { px, cx, cy, maxD, meanR };
  };
  const finColour = (g, x, y, opts = {}) => { const RR = opts.ramp || FR;
    const d = Math.hypot(x + 0.5 - g.cx, y + 0.5 - g.cy), u = clamp(d / g.maxD);
    let v = f.noRays ? 0.5 : (opts.pect ? 0.5 : 0.22) + (opts.pect ? 0.4 : 0.6) * u;
    if (!f.noRays && u > 0.12) { const ang = Math.atan2(y + 0.5 - g.cy, x + 0.5 - g.cx), idx = Math.floor(ang * g.meanR / 2.1); if (idx % 2 === 0) v -= 0.22; }
    const open = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].some(([a, b]) => !R(a, b));
    if (open && u > 0.35) v += 0.1;
    if (opts.lead) v = 0.2;
    let c = RR[Math.round(clamp(v) * (RR.length - 1))];
    if (f.finTip && u > f.finTip) c = mix(FR[0], OL, 0.5);
    return c;
  };
  const nFins = P.fins.length + 1;
  for (let k = 0; k < nFins; k++) {
    const g = regionShade((x, y) => R(x, y) === 1 && fid[y][x] === k, px => {
      const base = px.filter(([x, y]) => [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]].some(([a, b]) => isB(x + a, y + b)));
      const src = base.length ? base : px; return [src.reduce((a, p) => a + p[0] + 0.5, 0) / src.length, src.reduce((a, p) => a + p[1] + 0.5, 0) / src.length]; });
    const fr = f.finRamps && f.finRamps[k] ? ramp(f.finRamps[k], 6) : null;
    if (g) for (const [x, y] of g.px) col[y][x] = finColour(g, x, y, { ramp: fr });
  }
  const gp = regionShade((x, y) => R(x, y) === 3, px => { const mx = Math.max(...px.map(p => p[0])), r = px.filter(p => p[0] >= mx - 1); return [mx + 0.5, r.reduce((a, p) => a + p[1] + 0.5, 0) / r.length]; });
  if (gp) for (const [x, y] of gp.px) {
    const lead = R(x, y - 1) !== 3;
    const fc = finColour(gp, x, y, { lead: lead && !f.pectOpaque, pect: !f.pectOpaque, ramp: f.pectRamp ? ramp(f.pectRamp, 6) : null });
    if (f.pectRim && [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].some(([a, b]) => R(a, b) === 2)) { col[y][x] = ramp(f.pectRamp || f.finRamp, 6)[0]; continue; }
    col[y][x] = (under[y][x] && !f.pectOpaque) ? mix(BR[Math.max(0, (lv[y][x] >= 0 ? lv[y][x] : 5))], fc, 0.45) : fc;
  }
  // ocelli: dark eye-spot with a bright gold ring
  for (const [ox, oy, orr] of (f.ocelli || [])) { const cx = (ox - vx) * s, cy = (oy - vy) * s, rr = Math.max(2, orr * s);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (col[y][x]) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (d <= rr * 0.6) col[y][x] = hsl(f.outline[0], 40, 7); else if (d <= rr) col[y][x] = hsl(46, 95, y + 0.5 < cy ? 66 : 54); } }
  // selective outline
  const OW = W + 2, OH = H + 2, out = Array.from({ length: OH }, () => new Array(OW).fill(null));
  const C = (x, y) => (col[y] && col[y][x]) || null;
  for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) {
    const c = C(x - 1, y - 1); if (c) { out[y][x] = c; continue; }
    const above = C(x - 1, y - 2), below = C(x - 1, y), left = C(x - 2, y - 1), right = C(x, y - 1);
    if (above) out[y][x] = mix(above, OL, 0.86);
    else if (below) out[y][x] = mix(below, OL, 0.62);
    else if (left || right) out[y][x] = mix(left || right, OL, 0.76);
  }
  // eye
  const D = hsl(f.outline[0], 30, 5), WH = [255, 255, 255];
  for (let y = Math.floor(ey - er - 1); y <= Math.ceil(ey + er + 1); y++) for (let x = Math.floor(ex - er - 1); x <= Math.ceil(ex + er + 1); x++) {
    const d = Math.hypot(x + 0.5 - ex, y + 0.5 - ey); if (d > er + 0.15) continue;
    let c;
    if (er >= 2.2 && d > er - 0.9) c = mix(IR[0], OL, 0.55);
    else if (d <= er * 0.48 || er < 2.2) c = D;
    else c = IR[Math.round(clamp((y + 0.5 - ey) / er * 0.5 + 0.5) * 2)];
    if (out[y + 1] && out[y + 1][x + 1] !== undefined) out[y + 1][x + 1] = c;
  }
  const hl = (x, y, c) => { if (out[y + 1] && out[y + 1][x + 1]) out[y + 1][x + 1] = c; };
  hl(Math.floor(ex - er * 0.38), Math.floor(ey - er * 0.38), WH);
  if (er >= 3) hl(Math.floor(ex + er * 0.3), Math.floor(ey + er * 0.32), mix(IR[2], WH, 0.4));
  return { w: OW, h: OH, px: out };
}

// ---------- PNG ----------
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = b => { let c = 0xffffffff; for (const v of b) c = CRC[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(t, d) { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); }
function png(img, file) {
  const raw = Buffer.alloc((img.w * 4 + 1) * img.h);
  img.px.forEach((row, y) => row.forEach((c, x) => { const o = y * (img.w * 4 + 1) + 1 + x * 4; if (c) { raw[o] = c[0]; raw[o + 1] = c[1]; raw[o + 2] = c[2]; raw[o + 3] = 255; } }));
  const ih = Buffer.alloc(13); ih.writeUInt32BE(img.w, 0); ih.writeUInt32BE(img.h, 4); ih[8] = 8; ih[9] = 6;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}

module.exports = { FISH, render, png, hsl, ramp, mix };
if (require.main === module) {
  const out = process.argv[2] || path.join(__dirname, 'out'); fs.mkdirSync(out, { recursive: true });
  const sizes = { siakap: 140, toman: 98, merah: 58, peacock: 98, shark: 260 }, meta = {};
  for (const [k, w] of Object.entries(sizes)) { const img = render(FISH[k], w); png(img, path.join(out, 'fish-' + k + '.png')); meta[k] = [img.w, img.h]; console.log(k, img.w + 'x' + img.h); }
  fs.writeFileSync(path.join(out, 'preview.html'), `<!doctype html><html><body style="margin:0;padding:16px;background:#2f74a8;font:13px sans-serif;color:#fff">
${Object.entries(meta).map(([k, [w, h]]) => `<div style="margin-bottom:14px"><div>${k}</div><img src="fish-${k}.png?${Date.now()}" style="width:${w * (k === 'shark' ? 2 : 4)}px;image-rendering:pixelated"></div>`).join('')}</body></html>`);
}
