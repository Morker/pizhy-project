// Shows the preview on a phone on the same Wi-Fi: node design/serve-phone.js, then open the printed address. Ctrl+C stops it.
// Only the files the preview needs are shared.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), PORT = 5183;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const OK = new Set(['room-phone.html', 'room.css', 'room.js', 'room-art.js', 'badge-art.js', 'capsule-art.js', 'capsule.js', 'capsule.css', 'swim.js', 'catch-flow.css', 'catch-flow.js', 'catch-bridge.js', 'catch-in-room.html']);
http.createServer((q, r) => {
  let f; try { f = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'room-phone.html' } catch { f = '' }
  const p = path.join(__dirname, f); if (!(OK.has(f) || /^assets\/[a-z-]+\.png$/.test(f)) || !fs.existsSync(p)) { r.writeHead(404); return r.end() }
  r.writeHead(200, { 'content-type': T[path.extname(p)], 'cache-control': 'no-store' }); fs.createReadStream(p).pipe(r);
}).listen(PORT, '0.0.0.0', () => Object.values(os.networkInterfaces()).flat().filter(a => a.family === 'IPv4' && !a.internal).forEach(a => console.log(`http://${a.address}:${PORT}`)));
