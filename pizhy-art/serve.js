const http = require('http'), fs = require('fs'), path = require('path');
http.createServer((req, res) => {
  const p = path.join(__dirname, decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'out/preview.html');
  if (!p.startsWith(__dirname) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': p.endsWith('.png') ? 'image/png' : 'text/html', 'cache-control': 'no-store' }); fs.createReadStream(p).pipe(res);
}).listen(5180);
