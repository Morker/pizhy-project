// Checks the converter against fish we already know. Run: node converter/test.js (all parts at once), or add one part name: siakap, tilted, hanging, peacock
const PARTS = ['siakap', 'tilted', 'hanging', 'peacock'], part = process.argv[2];
const fs = require('fs'), path = require('path'), art = require('../pizhy-art/fish.js'), C = require('./convert.js'), read = require('../pizhy-art/pngread.js');
const out = path.join(__dirname, 'out'); fs.mkdirSync(out, { recursive: true });
if (part && !PARTS.includes(part)) { console.error('Unknown part: ' + part); process.exit(2); }
const rgbaOf = (w, h, px) => { const a = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = px(x, y); a.set([c[0], c[1], c[2], 255], (y * w + x) * 4); } return a; };
const inside = (polys, x, y) => { let r = false; for (const p of polys) for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
let bad = 0; const check = (name, v, min) => { const ok = v >= min; if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + name + ': ' + (+v).toFixed(3) + ' (need ' + min + ')'); };
// compare the automatic body with the body measured by hand for the approved sprite (photo coordinates)
function bodyMatch(r, polys, toPhoto) { let a = 0, b = 0; const { g, s } = r.debug; for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) { const [px, py] = toPhoto(...g.back(x + 0.5, y + 0.5)), t = inside(polys, px, py), q = s.body[y * g.W + x]; if (t && q) a++; if (t || q) b++; } return a / b; }

// 1. the user's siakap photo
const im = read(path.join(__dirname, '../pizhy-art/ref/siakap-ref.png')), w = im.w, h = im.h, rgba = rgbaOf(w, h, im.px), F = art.FISH.siakap, hand = F.P.body.map(p => p.map(([x, y]) => [F.flip - x, y]));
const eye = [45, 295], gill = [104, 290], opt = { cm: 70, scales: 'large' }, mask = C.plainCutout(rgba, w, h, 4), gm = C.guessMarks(mask, w, h);
if (part === 'siakap') {
check('guessed nose is near the real one', 1 - Math.hypot(gm.nose[0] - 5, gm.nose[1] - 314) / 545, 0.96);
const r1 = C.convert({ rgba, mask, w, h, ...gm, eye, gill, ...opt }, art); art.png(r1.img, path.join(out, 'test-siakap.png'));
check('siakap: automatic body vs hand-measured', bodyMatch(r1, hand, (x, y) => [x, y]), 0.93); console.log('     fins found:', r1.parts.fins, r1.notes);
}

// 2. same fish tilted 24 degrees, warm dim light, noise, on a busy deck, with a hand-wobbly outline
// 'hanging' is the same fish held head up, so its belly faces sideways
if (part === 'tilted' || part === 'hanging') {
const th = (part === 'hanging' ? 95 : 24) * Math.PI / 180, S = 700, co = Math.cos(th), si = Math.sin(th), inv = (x, y) => [(x - 350) * co + (y - 350) * si + 272, -(x - 350) * si + (y - 350) * co + 280], fwd = (x, y) => [(x - 272) * co - (y - 280) * si + 350, (x - 272) * si + (y - 280) * co + 350];
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, m2 = new Uint8Array(S * S);
const deck = rgbaOf(S, S, (x, y) => { const [a, b] = inv(x, y), wob = 2 * Math.sin(x / 13) + 2 * Math.cos(y / 11), at = (p, q) => p >= 0 && q >= 0 && p < w && q < h && mask[Math.round(q) * w + Math.round(p)]; if (at(Math.min(w - 1, a + wob * 0.5), b + wob * 0.5)) m2[y * S + x] = 1; const nz = (rnd() - 0.5) * 26, c = at(a, b) ? im.px(Math.min(w - 1, Math.round(a)), Math.min(h - 1, Math.round(b))) : [120 + 40 * Math.sin(x / 9), 90 + 30 * Math.sin(y / 17), 60]; return [c[0] * 0.8 + nz, c[1] * 0.7 + nz, c[2] * 0.55 + nz].map(v => Math.max(0, Math.min(255, v))); });
const r2 = C.convert({ rgba: deck, mask: m2, w: S, h: S, nose: fwd(5, 314), tail: fwd(530, 290), eye: fwd(...eye), gill: fwd(...gill), ...opt }, art); art.png(r2.img, path.join(out, 'test-' + part + '.png'));
check(part + ', dim, noisy: automatic body vs hand-measured', bodyMatch(r2, hand, inv), 0.9); console.log('     fins found:', r2.parts.fins, r2.notes);
}

// 3. markings: an enlarged approved peacock bass must keep its three dark bars
if (part === 'peacock') {
const p = art.render(art.FISH.peacock, 120), k = 8, pw = p.w * k, ph = p.h * k, m3 = new Uint8Array(pw * ph), big = rgbaOf(pw, ph, (x, y) => { const c = p.px[Math.floor(y / k)][Math.floor(x / k)]; if (c) m3[y * pw + x] = 1; return c || [255, 255, 255]; });
const P = art.FISH.peacock, sc = 120 / P.vb[2], loc = (x, y) => [((x - P.vb[0]) * sc + 1) * k, ((y - P.vb[1]) * sc + 1) * k];
const r3 = C.convert({ rgba: big, mask: m3, w: pw, h: ph, nose: loc(2150, 485), tail: loc(60, 440), eye: loc(...P.eye), gill: loc(1590, 470), cm: 60, scales: 'large' }, art); art.png(r3.img, path.join(out, 'test-peacock.png'));
const lum = (x, y) => { let a = 0, n = 0; for (let j = -2; j <= 2; j++) for (let i = -1; i <= 1; i++) { const q = r3.img.px[y + j] && r3.img.px[y + j][x + i]; if (q) { a += q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11; n++; } } return a / n; }, X = v => Math.round((P.flip - v - P.vb[0]) * sc) + 1, Y = Math.round((330 - P.vb[1]) * sc) + 1;
[[770, 890], [1008, 890], [1290, 1150]].forEach(([bar, gap], i) => check('peacock bar ' + (i + 1) + ' darker than the gap', lum(X(gap), Y) - lum(X(bar), Y), 8)); console.log('     fins found:', r3.parts.fins, r3.notes);
}
if (part) process.exit(bad ? 1 : 0);

// no part named: run every part in its own process, then build the comparison page
const { spawn } = require('child_process');
Promise.all(PARTS.map(n => new Promise(done => { let o = ''; const c = spawn(process.execPath, [__filename, n]); c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); c.on('close', code => { console.log('[' + n + ']\n' + o.trimEnd()); done(code); }); }))).then(codes => {
const D = f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64'), A = n => path.join(__dirname, '../pizhy-art/out/fish-' + n + '.png'), O = n => path.join(out, 'test-' + n + '.png');
fs.writeFileSync(path.join(out, 'test.html'), `<!doctype html><meta charset=utf-8><body style="margin:0;padding:14px;background:#2f74a8;color:#fff;font:14px sans-serif;display:grid;grid-template-columns:auto auto;gap:10px 24px;justify-content:start">${[['Siakap: approved, hand-drawn', A('siakap')], ['Siakap: converted from the photo', O('siakap')], ['Peacock: approved, hand-drawn', A('peacock')], ['Peacock: converted', O('peacock')], ['Siakap: approved, hand-drawn', A('siakap')], ['Siakap: tilted, dim and noisy', O('tilted')], ['Siakap: approved, hand-drawn', A('siakap')], ['Siakap: hanging, dim and noisy', O('hanging')]].map(([t, f]) => `<div>${t}<br><img src="${D(f)}" style="image-rendering:pixelated;zoom:3"></div>`).join('')}</body>`);
process.exit(codes.some(c => c !== 0) ? 1 : 0);
});
