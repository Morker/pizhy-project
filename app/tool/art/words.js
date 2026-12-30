// One-time start: copies the approved words and icons out of design/ into Dart. Edit the Dart files by hand after this.
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '../../../design/'), L = path.join(__dirname, '../../lib/core/');
const room = fs.readFileSync(D + 'room.js', 'utf8'), flow = fs.readFileSync(D + 'catch-flow.js', 'utf8');
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw a; return s.slice(i, j) };
const W1 = new Function(cut(room, 'const W = {', 'const w = (k') + ';return W')(), W2 = new Function(cut(flow, 'const W = {', '/* ---------- fish') + ';return W')();
const q = s => "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\$/g, '\\$') + "'";
const rows = (W, p) => Object.entries(W).map(([k, [a, b]]) => `  '${p}${k}': [${q(a)}, ${q(b)}],`).join('\n');
fs.writeFileSync(L + 'words.dart', `// Every word in the app: [English, Bahasa Melayu]. Malay still needs checking by a Malay speaker.\n// Words of the catch screens start with "c.".\nconst words = <String, List<String>>{\n${rows(W1, '')}\n\n  // ---------- logging a catch ----------\n${rows(W2, 'c.')}\n};\n`);
const IC = new Function(cut(room, 'const I = (p', 'Object.assign(IC') + ';return IC')(), ico = new Function(cut(flow, 'const I = (d', 'const PHOTO') + ';return ico')();
const all = { ...IC, ...Object.fromEntries(['flash', 'gallery', 'minus', 'ok', 'wait', 'info', 'water', 'hidden'].map(k => [k, ico[k]])) };
const clean = s => s.replace(/ class="[^"]*"| aria-hidden="true"/g, '').replace(/\s+>/g, '>').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/var\(--sheet\)/g, '#0e3557').replace(/currentColor/g, '#ffffff');
fs.writeFileSync(L + 'icons.dart', `// The line icons of the approved design, as SVG. White is replaced by the wanted colour when drawn.\nconst icons = <String, String>{\n${Object.entries(all).map(([k, s]) => `  '${k}': ${q(clean(s))},`).join('\n')}\n};\n`);
