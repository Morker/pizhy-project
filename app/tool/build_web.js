// Builds the web app into build/web, ready to put online. Run: node tool/build_web.js
const { execSync } = require('child_process'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..'), out = path.join(root, 'build/web');
// Flutter from FLUTTER, else a 'flutter' folder in the home folder, else from PATH
const home = path.join(require('os').homedir(), 'flutter/bin', process.platform === 'win32' ? 'flutter.bat' : 'flutter'), flutter = process.env.FLUTTER || (fs.existsSync(home) ? home : 'flutter');
execSync(`"${flutter}" build web --release --no-web-resources-cdn`, { cwd: root, stdio: 'inherit' });
const all = fs.readdirSync(out, { recursive: true }).map(f => f.replace(/\\/g, '/')).filter(f => fs.statSync(path.join(out, f)).isFile());
const skip = /^(canvaskit\/|sw\.js|index\.html|flutter_service_worker|\.|version\.json|assets\/NOTICES|.*\.(map|symbols)$)/;
const files = ['./', ...all.filter(f => !skip.test(f))].sort(), h = crypto.createHash('sha256');
for (const f of all.filter(f => f !== 'sw.js').sort()) h.update(f).update(fs.readFileSync(path.join(out, f)));
const sw = path.join(out, 'sw.js');
fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace('__VERSION__', h.digest('hex').slice(0, 12)).replace('__FILES__', JSON.stringify(files)));
console.log(files.length + ' files kept for offline use');
