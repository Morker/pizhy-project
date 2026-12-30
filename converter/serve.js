// Converter test page. Run: node converter/serve.js, then open http://localhost:5181
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), PHOTOS = path.join(ROOT, 'test-photos'), OUT = path.join(__dirname, 'out');
fs.mkdirSync(PHOTOS, { recursive: true }); fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json' };
const FILES = { '/': 'converter/index.html', '/convert.js': 'converter/convert.js', '/fish.js': 'pizhy-art/fish.js', '/test': 'converter/out/test.html', '/sample.png': 'pizhy-art/ref/siakap-ref.png', '/approved.png': 'pizhy-art/out/fish-siakap.png' };
const isPhoto = f => /\.(jpe?g|png|webp|heic|heif)$/i.test(f), json = (res, v, c = 200) => { res.writeHead(c, { 'content-type': TYPES['.json'], 'cache-control': 'no-store' }); res.end(JSON.stringify(v)); };
http.createServer((req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/api/photos') return json(res, fs.readdirSync(PHOTOS).filter(isPhoto).sort());
  const m = p.match(/^\/(photo|marks|sprite)\/([^/\\]+)$/);
  if (m) {
    const name = path.basename(m[2]); if (!isPhoto(name)) return json(res, { error: 'not a photo' }, 400);
    const file = m[1] === 'photo' ? path.join(PHOTOS, name) : m[1] === 'marks' ? path.join(PHOTOS, name + '.marks.json') : path.join(OUT, name + '.sprite.png');
    if (req.method === 'POST' && m[1] !== 'photo') {
      if (req.headers.origin && !/^http:\/\/(localhost|127\.0\.0\.1):5181$/.test(req.headers.origin)) return json(res, { error: 'wrong origin' }, 403);
      const b = []; let n = 0; req.on('data', d => { n += d.length; if (n > 5e6) req.destroy(); else b.push(d); }); req.on('end', () => { fs.writeFileSync(file, Buffer.concat(b)); json(res, { ok: true }); }); return;
    }
    if (!fs.existsSync(file)) return json(res, null, m[1] === 'marks' ? 200 : 404);
    res.writeHead(200, { 'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' }); return fs.createReadStream(file).pipe(res);
  }
  const f = FILES[p] && path.join(ROOT, FILES[p]); if (!f || !fs.existsSync(f)) return json(res, { error: 'not found' }, 404);
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)], 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(res);
}).listen(5181, '127.0.0.1', () => console.log('Converter test: http://localhost:5181'));
