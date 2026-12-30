// Shows build/web at http://localhost:5193 for testing on this computer.
// With --phone it also opens to phones on the same Wi-Fi (no live camera or offline use there: browsers want https for those).
// With API=http://localhost:5190 it passes /api on to the Pizhy server there, like nginx does online.
const http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '../build/web');
const T = { html: 'text/html', js: 'text/javascript', json: 'application/json', png: 'image/png', wasm: 'application/wasm', ttf: 'font/ttf', otf: 'font/otf' };
const phone = process.argv.includes('--phone'), port = +process.env.PORT || 5193;
const seen = new Set();
http.createServer((q, r) => { if (q.url.startsWith('/api/') && process.env.API) { const t = http.request(process.env.API + q.url, { method: q.method, headers: q.headers }, a => { r.writeHead(a.statusCode, a.headers); a.pipe(r) }); t.on('error', () => { if (!r.headersSent) r.writeHead(502); r.end() }); return q.pipe(t) } const who = q.socket.remoteAddress; if (phone && !seen.has(who)) { seen.add(who); console.log('opened from ' + who) } let p; try { p = path.join(root, decodeURIComponent(q.url.split('?')[0])) } catch { r.writeHead(400); return r.end() } if (p.endsWith(path.sep)) p += 'index.html';
  if (!p.startsWith(root + path.sep) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end() }
  r.writeHead(200, { 'content-type': T[p.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-cache' }); fs.createReadStream(p).pipe(r) }).listen(port, phone ? '0.0.0.0' : '127.0.0.1', () => { console.log('http://localhost:' + port); if (phone) Object.values(require('os').networkInterfaces()).flat().filter(a => a.family === 'IPv4' && !a.internal).forEach(a => console.log('http://' + a.address + ':' + port)) });
