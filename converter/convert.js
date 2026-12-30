// Pizhy photo -> pixel fish. Pure functions on pixel arrays, so it can be ported to Dart later.
// The photo is only MEASURED (outline, fins, colours, markings); the approved renderer in
// pizhy-art/fish.js draws the sprite. No photo pixel is ever copied into the result.
(function (root) {
  const GW = 500, PAD = 6, VB = 1000 / GW; // working grid: the fish is 500 cells long, facing right
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mean = a => a.reduce((s, v) => s + v, 0) / (a.length || 1);

  // ---------- colour ----------
  const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const gam = v => Math.round(clamp(v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055, 0, 1) * 255);
  function lab(r, g, b) {
    r = lin(r); g = lin(g); b = lin(b); const f = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
    const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505), y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }
  function unlab(L, a, b) {
    const y = (L + 16) / 116, f = t => t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787;
    const X = f(y + a / 500) * 0.9505, Y = f(y), Z = f(y - b / 200) * 1.089;
    return [gam(3.2406 * X - 1.5372 * Y - 0.4986 * Z), gam(-0.9689 * X + 1.8758 * Y + 0.0415 * Z), gam(0.0557 * X - 0.204 * Y + 1.057 * Z)];
  }
  function toHsl([r, g, b]) {
    r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2;
    const h = !d ? 0 : M === r ? 60 * (((g - b) / d + 6) % 6) : M === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
    return [h, d ? 100 * d / (1 - Math.abs(2 * l - 1)) : 0, l * 100];
  }

  // ---------- masks (Uint8Array, w*h) ----------
  function morph(m, w, h, r, grow) {
    const pass = (s, dx, dy) => { const o = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = grow ? 0 : 1;
        for (let k = -r; k <= r; k++) { const X = x + k * dx, Y = y + k * dy, q = X >= 0 && Y >= 0 && X < w && Y < h ? s[Y * w + X] : 0; if (grow ? q : !q) { v = grow ? 1 : 0; break; } }
        o[y * w + x] = v; } return o; };
    return pass(pass(m, 1, 0), 0, 1);
  }
  function components(m, w, h) {
    const id = new Int32Array(w * h).fill(-1), out = [];
    for (let s = 0; s < w * h; s++) { if (!m[s] || id[s] >= 0) continue; const c = [s]; id[s] = out.length;
      for (let i = 0; i < c.length; i++) { const p = c[i], x = p % w; for (const q of [x ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (q >= 0 && q < w * h && m[q] && id[q] < 0) { id[q] = out.length; c.push(q); } }
      out.push(c); }
    return out;
  }
  const maskOf = (cells, n) => { const m = new Uint8Array(n); for (const c of cells) m[c] = 1; return m; };
  function largest(m, w, h) { const c = components(m, w, h).sort((a, b) => b.length - a.length)[0]; if (!c) throw new Error('No fish found in the outline.'); return maskOf(c, w * h); }
  function fillHoles(m, w, h) {
    const o = m.slice(); for (const c of components(m.map(v => v ? 0 : 1), w, h)) if (!c.some(p => p % w === 0 || p % w === w - 1 || p < w || p >= w * (h - 1))) for (const p of c) o[p] = 1; return o;
  }
  // outline of a mask as a smooth polygon in renderer units
  function contour(m, w, h, win) {
    const at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && m[y * w + x], next = new Map(), key = (x, y) => y * (w + 1) + x;
    const edge = (a, b, c, d) => { const k = key(a, b); if (!next.has(k)) next.set(k, []); next.get(k).push([c, d]); };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y)) {
      if (!at(x, y - 1)) edge(x, y, x + 1, y); if (!at(x + 1, y)) edge(x + 1, y, x + 1, y + 1);
      if (!at(x, y + 1)) edge(x + 1, y + 1, x, y + 1); if (!at(x - 1, y)) edge(x, y + 1, x, y); }
    let best = [];
    for (const k of next.keys()) while (next.get(k).length) { const loop = []; let c = k; while (next.get(c) && next.get(c).length) { const p = next.get(c).pop(); loop.push(p); c = key(...p); } if (loop.length > best.length) best = loop; }
    const n = best.length, r = Math.min(win, Math.floor(n / 8)), out = [];
    for (let i = 0; i < n; i += 3) { let x = 0, y = 0; for (let k = -r; k <= r; k++) { const p = best[(i + k + n) % n]; x += p[0]; y += p[1]; } out.push([(x / (2 * r + 1)) * VB, (y / (2 * r + 1)) * VB]); }
    if (out.length) out.push(out[0]);
    return [out];
  }
  const smooth = (a, r) => a.map((_, i) => mean(a.slice(Math.max(0, i - r), i + r + 1)));

  // weighted polynomial fit that hugs the LOWER edge of the data: fins stick out above it
  function hugFit(ys, deg, tol) {
    const n = ys.length, X = ys.map((_, i) => { const t = 2 * i / (n - 1) - 1, r = [1]; for (let k = 1; k <= deg; k++) r.push(r[k - 1] * t); return r; });
    let w = new Array(n).fill(1), fit = ys;
    for (let it = 0; it < 40; it++) {
      const A = Array.from({ length: deg + 1 }, () => new Array(deg + 2).fill(0));
      for (let i = 0; i < n; i++) for (let r = 0; r <= deg; r++) { for (let c = 0; c <= deg; c++) A[r][c] += w[i] * X[i][r] * X[i][c]; A[r][deg + 1] += w[i] * X[i][r] * ys[i]; }
      for (let c = 0; c <= deg; c++) { A[c][c] += 1e-6; let p = c; for (let r = c + 1; r <= deg; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]];
        for (let r = 0; r <= deg; r++) if (r !== c) { const k = A[r][c] / A[c][c]; for (let q = c; q <= deg + 1; q++) A[r][q] -= k * A[c][q]; } }
      fit = X.map(r => r.reduce((s, v, k) => s + v * A[k][deg + 1] / A[k][k], 0));
      w = ys.map((y, i) => (y - fit[i] > tol ? 0.01 : 1) * (i < 8 || i > n - 9 ? 6 : 1));
    }
    return fit;
  }

  // ---------- helpers for the page ----------
  // first guess of nose, tail and eye; the person can drag them
  function guessMarks(mask, w, h) {
    let n = 0, sx = 0, sy = 0; for (let i = 0; i < w * h; i++) if (mask[i]) { n++; sx += i % w; sy += Math.floor(i / w); }
    if (n < 50) throw new Error('The outline is too small.');
    const cx = sx / n, cy = sy / n; let a = 0, b = 0, c = 0;
    for (let i = 0; i < w * h; i++) if (mask[i]) { const x = i % w - cx, y = Math.floor(i / w) - cy; a += x * x; b += x * y; c += y * y; }
    const th = 0.5 * Math.atan2(2 * b, a - c), ux = Math.cos(th), uy = Math.sin(th); let lo = 1e9, hi = -1e9;
    const P = []; for (let i = 0; i < w * h; i++) if (mask[i]) { const x = i % w - cx, y = Math.floor(i / w) - cy, u = x * ux + y * uy; P.push([u, -x * uy + y * ux]); lo = Math.min(lo, u); hi = Math.max(hi, u); }
    const B = 50, mn = new Array(B).fill(1e9), mx = new Array(B).fill(-1e9); for (const [u, v] of P) { const k = Math.min(B - 1, Math.floor((u - lo) / (hi - lo) * B)); mn[k] = Math.min(mn[k], v); mx[k] = Math.max(mx[k], v); }
    const th2 = mx.map((v, i) => Math.max(0, v - mn[i])); // the narrow tail base sits near the tail end, with the tail flaring out after it
    const flare = arr => { const z = arr.slice(4, 18), m = Math.min(...z), i = z.indexOf(m) + 4; return Math.max(...arr.slice(0, i + 1)) / (m + 1); };
    const tailLow = flare(th2) > flare(th2.slice().reverse()), at = (u, v) => [cx + u * ux - v * uy, cy + u * uy + v * ux];
    const mid = k => (mn[k] + mx[k]) / 2, nose = tailLow ? at(hi, mid(B - 1)) : at(lo, mid(0)), tail = tailLow ? at(lo, mid(1)) : at(hi, mid(B - 2));
    const k = tailLow ? B - 6 : 5, up = ux >= 0 ? -1 : 1, eye = at(lo + (k + 0.5) / B * (hi - lo), mid(k) + up * th2[k] * 0.2);
    return { nose, tail, eye };
  }
  // plain-background cutout (test stand-in for ML Kit): flood in from the borders
  function plainCutout(rgba, w, h, tol) {
    const L = i => lab(rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2]), rim = []; for (let x = 0; x < w; x += 4) rim.push(L(x), L((h - 1) * w + x)); for (let y = 0; y < h; y += 4) rim.push(L(y * w), L(y * w + w - 1));
    const med = k => rim.map(c => c[k]).sort((a, b) => a - b)[rim.length >> 1], bg = [med(0), med(1), med(2)], m = new Uint8Array(w * h).fill(1), st = [];
    for (let x = 0; x < w; x++) st.push(x, (h - 1) * w + x); for (let y = 0; y < h; y++) st.push(y * w, y * w + w - 1);
    while (st.length) { const i = st.pop(); if (!m[i]) continue; const c = L(i); if (Math.hypot(c[0] - bg[0], c[1] - bg[1], c[2] - bg[2]) > tol) continue; m[i] = 0; const x = i % w; if (x) st.push(i - 1); if (x < w - 1) st.push(i + 1); if (i >= w) st.push(i - w); if (i < w * (h - 1)) st.push(i + w); }
    return fillHoles(largest(m, w, h), w, h);
  }

  // ---------- step 1: straighten, face right, shrink to the working grid ----------
  function align({ rgba, mask, w, h, nose, tail, eye, bellyUp }) {
    const len = Math.hypot(nose[0] - tail[0], nose[1] - tail[1]); if (len < 20) throw new Error('Nose and tail are too close together.');
    const ux = (nose[0] - tail[0]) / len, uy = (nose[1] - tail[1]) / len; let vx = -uy, vy = ux; 
    // the eye always sits nearer the back than the belly, so it tells which side is up, even for a hanging fish
    { let q = 0, c = 0; const E = (eye[0] - tail[0]) * ux + (eye[1] - tail[1]) * uy; for (let i = 0; i < w * h; i++) if (mask[i]) { const x = i % w - tail[0], y = Math.floor(i / w) - tail[1]; if (Math.abs(x * ux + y * uy - E) < len * 0.03) { q += x * vx + y * vy; c++; } } if (c && (eye[0] - tail[0]) * vx + (eye[1] - tail[1]) * vy > q / c) { vx = -vx; vy = -vy; } } if (bellyUp) { vx = -vx; vy = -vy; }
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < w * h; i++) if (mask[i]) { const x = i % w - tail[0], y = Math.floor(i / w) - tail[1], u = x * ux + y * uy, v = x * vx + y * vy; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    const k = (u1 - u0) / GW, W = GW + 2 * PAD, H = Math.ceil((v1 - v0) / k) + 2 * PAD, m = new Uint8Array(W * H), col = new Float32Array(W * H * 3), n = clamp(Math.ceil(k), 1, 5);
    const back = (gx, gy) => { const u = u0 + (gx - PAD) * k, v = v0 + (gy - PAD) * k; return [tail[0] + u * ux + v * vx, tail[1] + u * uy + v * vy]; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let c = 0, r = 0, g = 0, b = 0;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const [px, py] = back(x + (i + 0.5) / n, y + (j + 0.5) / n), X = Math.round(px), Y = Math.round(py); if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const o = Y * w + X; if (!mask[o]) continue; c++; r += rgba[o * 4]; g += rgba[o * 4 + 1]; b += rgba[o * 4 + 2]; }
      if (c * 2 >= n * n) { const o = y * W + x; m[o] = 1; col.set(lab(r / c, g / c, b / c), o * 3); } }
    const fwd = p => { const x = p[0] - tail[0], y = p[1] - tail[1]; return [(x * ux + y * uy - u0) / k + PAD, (x * vx + y * vy - v0) / k + PAD]; };
    return { W, H, m, col, fwd, back, eye: fwd(eye), pxLen: u1 - u0 };
  }

  // ---------- step 2: split the outline into body, tail and fins ----------
  function split(g, gillX) {
    const { W, H } = g; let m = largest(g.m, W, H); m = morph(morph(m, W, H, 3, true), W, H, 3, false); m = fillHoles(m, W, H);
    const top = new Array(W).fill(-1), bot = new Array(W).fill(-1);
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (m[y * W + x]) { if (top[x] < 0) top[x] = y; bot[x] = y + 1; }
    const x0 = top.findIndex(v => v >= 0), x1 = W - 1 - top.slice().reverse().findIndex(v => v >= 0), L = x1 - x0;
    const th = smooth(top.map((t, x) => t < 0 ? 0 : bot[x] - t), 3);
    let ped = x0; { const a = x0 + Math.round(L * 0.06), b = x0 + Math.round(L * 0.36); let best = 1e9; for (let x = a; x <= b; x++) if (th[x] < best) { best = th[x]; ped = x; } if (ped <= a + 1 || ped >= b - 1) ped = x0; } // no narrow point: no separate tail
    const hx = clamp(Math.round(gillX), ped + 40, x1 - 10), mid = (top[ped] + bot[ped]) / 2, bt = top.slice(), bb = bot.slice(), xs = []; for (let x = ped; x <= hx; x++) xs.push(x);
    const hug = (arr, sign) => { const d = xs.map(x => sign * (arr[x] - mid)), f = hugFit(d, 3, 1.2); return smooth(d.map((v, i) => Math.min(v, f[i] + 1.5)), 4).map(v => mid + sign * v); };
    const ht = hug(top, -1), hb = hug(bot, 1); xs.forEach((x, i) => { bt[x] = ht[i]; bb[x] = hb[i]; });
    for (let x = hx - 6; x <= Math.min(x1, hx + 6); x++) { bt[x] = mean(bt.slice(x - 3, x + 4).filter(v => v >= 0)); bb[x] = mean(bb.slice(x - 3, x + 4).filter(v => v >= 0)); }
    const body = new Uint8Array(W * H), tail = new Uint8Array(W * H), rest = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = x0; x <= x1; x++) { const i = y * W + x; if (x >= ped && y + 0.5 >= bt[x] && y + 0.5 <= bb[x]) body[i] = 1; else if (m[i]) (x < ped ? tail : rest)[i] = 1; }
    // small bits are noise in the outline, not fins
    const fins = components(morph(morph(rest, W, H, 1, false), W, H, 1, true).map((v, i) => v && rest[i] ? 1 : 0), W, H).filter(c => c.length > 160).sort((a, b) => b.length - a.length).slice(0, 7);
    return { m, body, tail, fins, bt, bb, ped, x0, x1, L };
  }

  // ---------- step 3: measure colours ----------
  // cap: strongest saturation allowed; it fades in pale tones the way the approved sprites do (46% at mid tone, 20% near white)
  function hslStops(labs, nStops, houseL, keep, cap) {
    labs.sort((a, b) => a[0] - b[0]); const st = [];
    for (let i = 0; i < nStops; i++) { const q = 0.03 + 0.94 * i / (nStops - 1), c = Math.floor(q * labs.length), r = Math.max(2, Math.floor(labs.length * 0.05)), z = labs.slice(Math.max(0, c - r), c + r + 1); st.push([0, 1, 2].map(k => mean(z.map(v => v[k])))); }
    const hs = st.map(c => toHsl(unlab(...c))); let sx = 0, sy = 0; for (const [h, s] of hs) { sx += s * Math.cos(h * Math.PI / 180); sy += s * Math.sin(h * Math.PI / 180); }
    const h0 = Math.atan2(sy, sx) * 180 / Math.PI; let last = 0;
    return hs.map(([h, s, l], i) => { let d = ((h - h0 + 540) % 360) - 180; d = s < 7 ? 0 : clamp(d, -40, 40); last = Math.max(last + 1.5, keep * l + (1 - keep) * houseL[i]); return [h0 + d, Math.min(clamp(s * 1.12, 0, cap), cap - Math.max(0, last - 61) * (cap - 20) / 25 > 8 ? cap - Math.max(0, last - 61) * (cap - 20) / 25 : 8), Math.min(last, 96)]; });
  }

  function convert(input, art) {
    const cm = clamp(+input.cm || 40, 1, 400), W = Math.round(clamp(cm * 2, 32, 600)), g = align(input), GWd = g.W, notes = [];
    const gillX = input.gill ? g.fwd(input.gill)[0] : PAD + GW * 0.72, s = split(g, gillX), n = g.W * g.H, inB = (x, y) => s.body[y * GWd + x] && g.m[y * GWd + x];
    const [ex, ey] = g.eye, V = ([x, y]) => [x * VB, y * VB];
    let poor = false; { let e = 0; const { w, h, mask } = input; for (let x = 0; x < w; x++) e += mask[x] + mask[(h - 1) * w + x]; for (let y = 0; y < h; y++) e += mask[y * w] + mask[y * w + w - 1]; if (e > g.pxLen * 0.04) { poor = true; notes.push('Part of the fish is cut off by the edge of the photo.'); } }
    if (g.pxLen < 250) poor = true, notes.push('The fish is small in this photo (' + Math.round(g.pxLen) + ' px long), so little detail can be measured.');
    if (!s.body[Math.round(ey) * GWd + Math.round(ex)]) notes.push('The eye marker is outside the body.');
    if (s.ped === s.x0) notes.push('No tail base found; the tail is drawn as part of the body.');

    const Tof = (x, y) => clamp((y + 0.5 - s.bt[x]) / Math.max(1, s.bb[x] - s.bt[x]), 0, 1), px = [], bins = Array.from({ length: 16 }, () => []); let blown = 0, total = 0;
    for (let y = 0; y < g.H; y++) for (let x = s.ped; x <= s.x1; x++) if (inB(x, y) && Math.hypot(x - ex, y - ey) > 16) { const t = Tof(x, y); if (t < 0.06 || t > 0.94) continue; const o = (y * GWd + x) * 3, c = [g.col[o], g.col[o + 1], g.col[o + 2]]; if (c[0] <= 97) px.push(c); total++; bins[Math.min(15, Math.floor(t * 16))].push(c[0]); if (c[0] > 97) blown++; }
    const burnt = blown / total > 0.15; if (burnt) notes.push('Strong sun has bleached part of the fish, so only its main colours are used.');
    const bodyRamp = hslStops(px, 10, [11, 18, 26, 34, 43, 52, 61, 70, 80, 89], 0.45, 48), BR = art.ramp(bodyRamp, 10), bL = BR.map(c => lab(...c));
    const levelOf = L => { let i = 0; while (i < 8 && bL[i + 1][0] < L) i++; return clamp((i + (L - bL[i][0]) / (bL[i + 1][0] - bL[i][0])) / 9, 0, 1); };
    const rowL = smooth(bins.map(b => b.length ? b.sort((p, q) => p - q)[b.length >> 1] : 50), 1), lvT = rowL.map(levelOf);
    // mostly the photo's own dark-to-light pattern, with some natural countershading for flash or sun glare
    const tMap = t => { const p = clamp(t * 16 - 0.5, 0, 15), i = Math.min(14, Math.floor(p)), m = lvT[i] + (lvT[i + 1] - lvT[i]) * (p - i); return clamp((0.55 * m + 0.45 * t - 0.08) * 1.2, 0, 1); };

    const finOf = (cells, anchor) => { const l = [], d = []; for (const c of cells) if (g.m[c]) { l.push([g.col[c * 3], g.col[c * 3 + 1], g.col[c * 3 + 2]]); d.push(Math.hypot(c % GWd - anchor[0], Math.floor(c / GWd) - anchor[1])); }
      if (l.length < 20) return null; const mL = mean(l.map(c => c[0])), mD = mean(d), cov = l.reduce((a, c, i) => a + (c[0] - mL) * (d[i] - mD), 0), r = hslStops(l, 6, [16, 24, 33, 42, 51, 60], 0.75, 70); return cov < 0 ? r.reverse() : r; };
    const cells = m => { const o = []; for (let i = 0; i < n; i++) if (m[i]) o.push(i); return o; }, near = morph(s.body, GWd, g.H, 2, true);
    const anchor = c => { const b = c.filter(i => near[i]), z = b.length ? b : c; return [mean(z.map(i => i % GWd)), mean(z.map(i => Math.floor(i / GWd)))]; };
    const parts = [cells(s.tail), ...s.fins], finRamps = {}, polys = []; let finRamp = null;
    parts.forEach((c, k) => { if (!c.length) { polys.push([]); return; } const r = finOf(c, anchor(c)); if (r) { finRamps[k] = r; finRamp = finRamp || r; }
      const grown = morph(maskOf(c, n), GWd, g.H, 3, true), own = maskOf(c, n); for (let i = 0; i < n; i++) if (grown[i] && s.body[i]) own[i] = 1; // tuck the fin base under the body
      polys.push(contour(own, GWd, g.H, k ? 3 : 4)); });
    finRamp = finRamp || bodyRamp.filter((_, i) => i < 6);

    // ---------- step 4: head lines, from the eye and gill markers ----------
    const ix = x => clamp(Math.round(x), s.ped, s.x1), yAt = (x, t) => s.bt[ix(x)] + (s.bb[ix(x)] - s.bt[ix(x)]) * t, arc = (x, t0, t1, bulge) => { const o = []; for (let i = 0; i <= 14; i++) { const u = i / 14; o.push(V([x + bulge * (0.45 - Math.sin(Math.PI * (0.15 + 0.8 * u))), yAt(x, t0 + (t1 - t0) * u)])); } return [o]; };
    const hl = s.x1 - gillX, noseY = yAt(s.x1 - 2, 0.55), mEnd = s.x1 - (s.x1 - ex) * 0.85, my = clamp(noseY + (yAt(ex, 0.72) - noseY) * 0.7, noseY, yAt(ex, 0.85));
    const mouth = [[V([s.x1 - 1, noseY]), V([(s.x1 + mEnd) / 2, (noseY * 0.55 + my * 0.45)]), V([mEnd, my])]];
    const pb = [gillX - 6, yAt(gillX - 6, 0.62)], pl = GW * 0.12, pect = [[[0, -5], [-0.35, -9], [-0.8, -6], [-1, 1], [-0.85, 6], [-0.4, 7], [0, 5]].map(([a, b]) => V([pb[0] + a * pl, pb[1] + b * 1.1]))]; pect[0].push(pect[0][0]);
    const dark = toHsl(BR[0]), f = {
      vb: [PAD * VB, 0, 1000, g.H * VB], bodyRamp, finRamp, finRamps, tMap, outline: [dark[0], Math.min(42, dark[1] + 8), 6], iris: [[34, 45, 28], [40, 62, 48], [46, 72, 66]],
      eye: V(g.eye), eyeR: Math.max(2.4 * 1000 / W, 17), pectOpaque: true, pectRamp: finRamp,
      scales: input.scales === 'none' ? null : input.scales === 'small' ? { sp: 3, x0: 0.05, x1: 0.72 } : { sp: 3, x0: 0.05, x1: 0.72, net2: true, period: 8 },
      P: { tail: polys[0], fins: polys.slice(1), body: contour(s.body, GWd, g.H, 5), pect, head: [], gill: arc(gillX, 0.14, 0.9, hl * 0.16), preop: arc(gillX + hl * 0.3, 0.3, 0.86, hl * 0.12), mouth, lat: [], marks: [] } };
    const img = art.render(f, W);
    paintMarkings(img, { g, s, W, Tof, rowL, BR, bL, ex, ey, inB, gillX, burnt });
    return { img, poor, notes, debug: { g, s }, parts: { fins: s.fins.length, tail: s.ped !== s.x0 } };
  }

  // ---------- step 5: bars, blotches and colour patches, measured then snapped to palette levels ----------
  function paintMarkings(img, { g, s, W, Tof, rowL, BR, bL, ex, ey, inB, gillX, burnt }) {
    const H = img.h - 2, c = GW / W, N = W * H, dL = new Float32Array(N), da = new Float32Array(N), db = new Float32Array(N), ok = new Uint8Array(N);
    const refAB = L => { let i = 0; while (i < 9 && bL[i][0] < L) i++; return bL[i]; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let k = 0, l = 0, a = 0, b = 0; const gx = PAD + x * c, gy = y * c;
      for (let Y = Math.floor(gy); Y < Math.max(gy + c, Math.floor(gy) + 1) && Y < g.H; Y++) for (let X = Math.floor(gx); X < Math.max(gx + c, Math.floor(gx) + 1) && X < g.W; X++) if (inB(X, Y) && Math.hypot(X - ex, Y - ey) > 20) { const t = Tof(X, Y); if (t < 0.07 || t > 0.93) continue; const o = (Y * g.W + X) * 3, r = refAB(g.col[o]); k++; l += g.col[o] - rowL[Math.min(15, Math.floor(t * 16))]; a += g.col[o + 1] - r[1]; b += g.col[o + 2] - r[2]; }
      if (k) { const i = y * W + x; ok[i] = 1; dL[i] = l / k; da[i] = a / k; db[i] = b / k; } }
    const blur = (src, r) => { const go = (A, B, dx, dy) => { const oA = new Float32Array(N), oB = new Float32Array(N); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 0, q = 0; for (let k = -r; k <= r; k++) { const X = x + k * dx, Y = y + k * dy; if (X >= 0 && Y >= 0 && X < W && Y < H) { v += A[Y * W + X]; q += B[Y * W + X]; } } oA[y * W + x] = v; oB[y * W + x] = q; } return [oA, oB]; };
      let [a, b] = go(src.map((v, i) => ok[i] ? v : 0), Float32Array.from(ok), 1, 0); [a, b] = go(a, b, 0, 1); return a.map((v, i) => b[i] ? v / b[i] : 0); };
    const r1 = Math.max(1, Math.round(W / 110)), fine = blur(blur(dL, r1), 1), wide = blur(dL, Math.round(W * 0.16)), A = blur(blur(da, r1), r1), B = blur(blur(db, r1), r1);
    let sh = new Int8Array(N); for (let i = 0; i < N; i++) if (ok[i]) { const v = fine[i] - wide[i]; sh[i] = v < -7 ? -Math.min(3, Math.round((-v + 1) / 8)) : v > 13 ? 1 : 0; }
    // up to 3 extra colour patches
    const pts = []; for (let i = 0; i < N; i++) if (ok[i]) pts.push(i); let ctr = [[0, 0]];
    for (let k = 0; k < (burnt ? 0 : 3) && pts.length; k++) { let far = pts[0], fd = -1; for (const i of pts) { const d = Math.min(...ctr.map(q => Math.hypot(A[i] - q[0], B[i] - q[1]))); if (d > fd) { fd = d; far = i; } } if (fd < 9) break; ctr.push([A[far], B[far]]); }
    const nearest = i => { let b = 0, bd = 1e9; ctr.forEach((q, k) => { const d = Math.hypot(A[i] - q[0], B[i] - q[1]); if (d < bd) { bd = d; b = k; } }); return b; };
    for (let it = 0; it < 8; it++) { const S = ctr.map(() => [0, 0, 0]); for (const i of pts) { const q = S[nearest(i)]; q[0] += A[i]; q[1] += B[i]; q[2]++; } ctr = ctr.map((q, k) => k && S[k][2] ? [S[k][0] / S[k][2], S[k][1] / S[k][2]] : q); }
    let hue = new Int8Array(N); for (const i of pts) hue[i] = nearest(i);
    const tidy = m => { const o = m.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!ok[i]) continue; const cnt = {}; for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) if (ok[i + j * W + k]) { const v = m[i + j * W + k]; cnt[v] = (cnt[v] || 0) + 1; } o[i] = +Object.entries(cnt).sort((p, q) => q[1] - p[1])[0][0]; } return o; };
    // the side fin is drawn separately, and the head has its own lines: keep measured shading out of their way
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, X = Math.min(s.x1, Math.round(PAD + x * c)), t = X >= s.ped ? Tof(X, y * c) : 0; if (X > gillX - GW * 0.16 && X <= gillX + 8 && t > 0.42) sh[i] = 0; else if (X > gillX || burnt) sh[i] = clamp(sh[i], -1, 1); }
    sh = tidy(tidy(sh)); hue = tidy(tidy(hue));
    const lev = new Map(BR.map((q, i) => [q + '', i]));
    const paint = grid => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = grid[y + 1] && grid[y + 1][x + 1], i = y * W + x; if (!q || !ok[i] || !lev.has(q + '')) continue; const l = clamp(lev.get(q + '') + sh[i], 0, 9), h = ctr[hue[i]], z = bL[l], damp = Math.min(1, z[0] / 30);
      grid[y + 1][x + 1] = hue[i] ? unlab(z[0], z[1] + h[0] * damp, z[2] + h[1] * damp) : BR[l]; } };
    paint(img.px); paint(img.layers[0]);
  }

  const api = { convert, align, split, guessMarks, plainCutout, contour, GW, PAD };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PizhyConvert = api;
})(typeof window !== 'undefined' ? window : globalThis);
