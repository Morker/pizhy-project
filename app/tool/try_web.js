// Uses the built web app like a person would, in real Chrome with a pretend camera. Run: node tool/try_web.js [picture folder]
const { spawn, execFileSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const shots = process.argv[2] || path.join(os.tmpdir(), 'pizhy-shots'), profile = fs.mkdtempSync(path.join(os.tmpdir(), 'pizhy-try-')), URL0 = 'http://localhost:5193/';
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync), sleep = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(shots, { recursive: true }); const video = path.join(profile, 'fish.mjpeg');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-loop', '1', '-i', path.join(__dirname, '../../design/assets/catch-siakap.png'), '-vf', 'scale=1200:680:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2:0x9cc0d4,format=yuvj420p', '-t', '1', '-r', '10', '-q:v', '2', video]);
// a gallery photo that says it was taken on 5 November 2026, 06:42
const frame = fs.readFileSync(video), one = frame.subarray(0, frame.indexOf(Buffer.from([0xff, 0xd8]), 2)), gal = path.join(profile, 'gallery.jpg');
const tiff = Buffer.concat([Buffer.from([0x49, 0x49, 42, 0, 8, 0, 0, 0, 1, 0, 0x69, 0x87, 4, 0, 1, 0, 0, 0, 26, 0, 0, 0, 0, 0, 0, 0, 1, 0, 3, 0x90, 2, 0, 20, 0, 0, 0, 44, 0, 0, 0, 0, 0, 0, 0]), Buffer.from('2026:11:05 06:42:10\0')]);
fs.writeFileSync(gal, Buffer.concat([one.subarray(0, 2), Buffer.from([0xff, 0xe1, 0, tiff.length + 8]), Buffer.from('Exif\0\0'), tiff, one.subarray(2)]));
const server = spawn('node', [path.join(__dirname, 'serve_web.js')], { stdio: 'ignore' });
let proc, ws, id = 0, wait = new Map(), errors = [];
const send = (method, params = {}) => new Promise((ok, no) => { wait.set(++id, [ok, no]); ws.send(JSON.stringify({ id, method, params })) });
const js = async e => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || e); return r.result.value };
async function open() {
  try { fs.unlinkSync(path.join(profile, 'DevToolsActivePort')) } catch {}
  proc = spawn(chrome, ['--headless=new', '--no-first-run', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--use-file-for-fake-video-capture=' + video, 'about:blank'], { stdio: 'ignore' });
  let port; for (let i = 0; i < 100 && !port; i++) { await sleep(100); try { port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0] } catch {} }
  const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(p => p.type === 'page'); ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const [ok, no] = wait.get(d.id); wait.delete(d.id); d.error ? no(Error(d.error.message)) : ok(d.result) } else if (d.method === 'Page.fileChooserOpened') send('DOM.setFileInputFiles', { files: [gal], backendNodeId: d.params.backendNodeId }); else if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || 'error'); else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map(a => a.value || a.description).join(' ')) };
  await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: +process.env.SCALE || 2, mobile: true }); await send('Page.navigate', { url: URL0 });
  await until(/^(Room|Bilik)$/, 200); }
async function close() { await send('Browser.close').catch(() => {}); await new Promise(r => proc.exitCode !== null ? r() : proc.on('exit', r)); await sleep(500) }
// Flutter's screen-reader layer says what is on screen and where
const all = () => js(`(() => { document.querySelector('flt-semantics-placeholder')?.click(); return [...document.querySelectorAll('flt-semantics-host *')].map(e => { const r = e.getBoundingClientRect(); return { t: (e.getAttribute('aria-label') || (e.children.length ? '' : e.textContent) || '').trim(), role: e.getAttribute('role') || e.tagName, x: r.x + r.width / 2, y: r.y + r.height / 2, a: r.width * r.height } }).filter(e => e.a) })()`);
async function until(text, tries = 60) { for (let i = 0; i < tries; i++) { const l = (await all().catch(() => [])).filter(e => typeof text === 'string' ? e.t.includes(text) : text.test(e.t)); if (l.length) return l.sort((a, b) => a.a - b.a)[0]; await sleep(150) } throw Error('not on screen: ' + text + '\nthere is: ' + (await all()).map(e => e.t).filter(Boolean).join(' | ')) }
async function at(x, y) { for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); await sleep(450) }
const tap = async t => { const e = await until(t); await at(e.x, e.y) }, typeIn = async s => { await send('Input.insertText', { text: s }); await sleep(300) };
const shot = async n => { await sleep(500); fs.writeFileSync(path.join(shots, n + '.png'), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64')) };
const need = (ok, what) => { if (!ok) throw Error('FAILED: ' + what); console.log('ok  ' + what) };
async function log(fish, cm, pics) {
  await tap(/^Log (a|your first) catch$/); const shutter = await until('Take photo'); await sleep(1500); if (pics) await shot('2-camera'); await at(shutter.x, shutter.y);
  await until('Which fish is it?'); if (pics) await shot('3-fish'); await tap(fish); await until('Set the length'); await at(195, 505); await typeIn(String(cm)); await until('Drag the tail'); if (pics) await shot('4-length');
  await tap('Add my catch'); }
(async () => { let bad = 0; try {
  await sleep(500); await open(); await shot('1-empty');
  await log('Barramundi', 62, 1); await until('Your siakap is in the tank'); await shot('5-added'); need(true, 'camera photo, name and length make a catch');
  await tap('See my tank'); await until('1 of 10 fish'); await sleep(1500); await shot('6-room');
  await log('Giant snakehead', 85); await until('Your toman is in the tank'); await tap('See my tank'); await log('Peacock bass', 41); await until('is in the tank'); await tap('See my tank');
  const offline = await js(`navigator.serviceWorker.ready.then(async () => { const k = await caches.keys(); return (await (await caches.open(k[0])).keys()).length })`); need(offline > 150, offline + ' files kept for offline use');
  await close(); server.kill(); await sleep(300); await open(); await until('3 of 10 fish'); need(true, 'fully closed, reopened with no network: all 3 catches are there'); await sleep(1500); await shot('7-reopened');
  await tap('Go inside'); await sleep(2500); await shot('8-tank'); await tap('Whole tank'); await sleep(1200); await shot('9-whole'); await tap('Back to the room');
  await tap('Collection'); await shot('10-collection'); await tap(/62\s*cm/); await until('Photo not checked yet'); await sleep(600); await shot('11-card'); need(true, 'the card says the photo is not checked yet');
  await tap('Add details'); await until('Save changes'); await shot('12-edit'); await tap('Live prawn'); await tap('Save changes'); await until('Changes saved'); await sleep(600); need(!!(await until('Live prawn')), 'details are saved'); await shot('13-details');
  await tap('Close catch card'); await sleep(700); await tap('Fish'); await until('Still to catch'); await shot('14-checklist'); await send('Page.setInterceptFileChooserDialog', { enabled: true }); await tap('Log a catch'); await tap('Choose from gallery'); await until('Which fish is it?'); await tap('Mangrove jack'); await until('Set the length'); await at(195, 505); await typeIn('38'); await tap('Add my catch'); await tap('Add bait, spot and more'); await until('5 Nov 2026'); need(true, 'a gallery photo keeps the date it was taken'); await shot('16-added-edit'); await tap('Back to the catch card'); await shot('17-added'); await tap('See my tank'); await tap('Settings'); await tap('Bahasa Melayu'); await until('Tetapan'); await shot('15-settings'); await tap('Kembali ke bilik'); await tap('Masuk ke dalam'); await sleep(1500); const f = await js(`new Promise(r => { let n = 0, t = performance.now(); (function go() { n++; performance.now() - t > 3000 ? r(Math.round(n / 3)) : requestAnimationFrame(go) })() })`); console.log('    ' + f + ' pictures a second in the tank (this computer, no graphics card)');
  await close(); await open().catch(() => {}); await until('Bilik saya'); need(true, 'the language is remembered'); need(!errors.length, 'no errors in the browser' + (errors.length ? ': ' + errors.join('\n').slice(0, 1500) : ''));
} catch (e) { bad = 1; console.error(e.message, errors.join('\n').slice(0, 1500)); await shot('failed').catch(() => {}) }
await close().catch(() => {}); server.kill(); try { fs.rmSync(profile, { recursive: true, force: true }) } catch {} process.exit(bad) })();
setTimeout(() => { console.error('took too long'); proc?.kill(); server.kill(); process.exit(1) }, 110000).unref();
