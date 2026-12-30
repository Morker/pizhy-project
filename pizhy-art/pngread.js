const fs = require('fs'), zlib = require('zlib');
module.exports = function readPNG(file) {
  const b = fs.readFileSync(file); let p = 8, w, h, bd, ct, idat = [];
  while (p < b.length) { const len = b.readUInt32BE(p), t = b.toString('ascii', p + 4, p + 8), d = b.slice(p + 8, p + 8 + len);
    if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); bd = d[8]; ct = d[9]; if (d[12]) throw 'interlaced'; }
    else if (t === 'IDAT') idat.push(d); else if (t === 'IEND') break; p += 12 + len; }
  if (bd !== 8) throw 'bitdepth ' + bd;
  const ch = { 2: 3, 6: 4, 0: 1, 4: 2 }[ct], raw = zlib.inflateSync(Buffer.concat(idat)), st = w * ch, out = Buffer.alloc(w * h * ch);
  for (let y = 0; y < h; y++) { const f = raw[y * (st + 1)], row = raw.slice(y * (st + 1) + 1, (y + 1) * (st + 1));
    for (let x = 0; x < st; x++) { const a = x >= ch ? out[y * st + x - ch] : 0, up = y ? out[(y - 1) * st + x] : 0, c = (x >= ch && y) ? out[(y - 1) * st + x - ch] : 0;
      let v = row[x]; if (f === 1) v += a; else if (f === 2) v += up; else if (f === 3) v += (a + up) >> 1;
      else if (f === 4) { const pp = a + up - c, pa = Math.abs(pp - a), pb = Math.abs(pp - up), pc = Math.abs(pp - c); v += (pa <= pb && pa <= pc) ? a : pb <= pc ? up : c; }
      out[y * st + x] = v & 255; } }
  return { w, h, ch, px: (x, y) => { const o = (y * w + x) * ch; return ch >= 3 ? [out[o], out[o + 1], out[o + 2]] : [out[o], out[o], out[o]]; } };
};
