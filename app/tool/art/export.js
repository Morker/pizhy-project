// Turns the approved art (design/room-art.js, capsule-art.js, swim.js) into files for the app.
// Reads design/, never writes there. Run: node app/tool/art/export.js   (needs Chrome or Edge)
// "export.js shop" only adds or replaces the shop pictures, medals and capsule machine (export_shop.html).
// "export.js live" only adds or replaces the moving windows and wall (design/live-art.js) and the seasonal items (design/season-art.js). After a full export run shop and live too.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process');
const DESIGN = path.join(__dirname, '../../../design'), OUT = path.join(__dirname, '../../assets/art');
const BROWSER = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png' };
const SHOP = process.argv[2] === 'shop', LIVE = process.argv[2] === 'live'; if (!SHOP && !LIVE) fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
let n = 0, child, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pizhy-art-'));
const end = code => { child?.kill(); server.close(); server.closeAllConnections(); setTimeout(() => { try { fs.rmSync(tmp, { recursive: true, force: true }) } catch {} process.exit(code) }, 800) };
const server = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  if (q.method === 'POST') { const b = []; q.on('data', d => b.push(d)); q.on('end', () => { const body = Buffer.concat(b); r.end('ok');
    if (p === '/done') { console.log(n + ' files written to', OUT); return end(0) } if (p === '/fail') { console.error(body.toString()); return end(1) }
    const f = path.join(OUT, p.replace(/^\/save\//, '')); if (!f.startsWith(OUT + path.sep)) return; fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, body); n++ }); return }
  let f = p === '/' ? path.join(__dirname, LIVE ? 'export_live.html' : SHOP ? 'export_shop.html' : 'export.html') : p === '/meta.json' ? path.join(OUT, 'meta.json') : path.join(DESIGN, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() }
  let body = fs.readFileSync(f); if (p === '/room-art.js') { // open up the parts the preview keeps to itself
    const s = body.toString(), a = s.replace('return { kit: {', 'return { parts: { STANDS, FLOORS, windowFrame, water }, kit: {').replace('/* light: evening air', 'if (o.raw) return { c, d };\n  /* light: evening air'); if (a.split('o.raw').length !== 2 || !a.includes('parts:')) { console.error('room-art.js changed: check export.js'); return end(1) } body = a }
  if (p === '/capsule-art.js' && SHOP) { const s = body.toString(), a = s.replace('return { LV, picture', 'return { raw: { machine, half, token, spr, oval, box, R, parts: () => ({ body, glass }) }, LV, picture'); if (a === s) { console.error('capsule-art.js changed: check export.js'); return end(1) } body = a }
  r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(body);
}).listen(0, '127.0.0.1', () => { child = spawn(BROWSER, ['--headless=new', '--disable-gpu', '--no-first-run', '--user-data-dir=' + tmp, `http://127.0.0.1:${server.address().port}/`], { stdio: 'ignore' }) });
setTimeout(() => { console.error('timed out'); end(1) }, 170000).unref();
