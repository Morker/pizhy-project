// builds out/swim.html: self-contained swimming preview; each fish is split into body + fin layers (stacked in one PNG)
const fs = require('fs'), { FISH, render, png } = require('./fish.js');
const pack = (k, W) => { const r = render(FISH[k], W), n = r.layers.length; png({ w: r.w, h: r.h * n, px: r.layers.flat() }, 'out/layers-' + k + '.png');
  return { w: r.w, h: r.h, n, src: 'data:image/png;base64,' + fs.readFileSync('out/layers-' + k + '.png').toString('base64') }; };
const DATA = { merah: pack('siakapmerah', 120), siakap: pack('siakap', 140), peacock: pack('peacock', 120) };
fs.writeFileSync('out/swim.html', fs.readFileSync('swim-template.html', 'utf8').replace('/*DATA*/', () => JSON.stringify(DATA)));
