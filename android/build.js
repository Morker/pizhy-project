// Builds the test APK from design/: node android/build.js   (result: android/out/pizhy-preview.apk)
// Needs Java 17+ and the Android SDK parts build-tools 35.0.1 and platform 35 (ANDROID_HOME, or ~/Android/Sdk).
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const here = __dirname, design = path.join(here, '../design'), out = path.join(here, 'out'), www = path.join(out, 'assets/www');
const sdk = process.env.ANDROID_HOME || path.join(os.homedir(), 'Android/Sdk'), bt = path.join(sdk, 'build-tools/android-15'), jar = path.join(sdk, 'platforms/android-35/android.jar');
const jh = process.env.JAVA_HOME, java = n => jh ? path.join(jh, 'bin', n) : n;
const run = (c, ...a) => execFileSync(c, a, { stdio: ['ignore', 'inherit', 'inherit'], cwd: here });
const VERSION = 2, NAME = '0.2-preview';

/* 1. the pages, with fonts inside the app instead of from the web */
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(path.join(www, 'assets'), { recursive: true }); fs.mkdirSync(path.join(www, 'fonts'));
const FILES = ['room-phone.html', 'catch-in-room.html', 'room.css', 'room.js', 'room-art.js', 'badge-art.js', 'capsule-art.js', 'capsule.js', 'capsule.css', 'swim.js', 'catch-flow.css', 'catch-flow.js', 'catch-bridge.js'];
for (const f of FILES) {
  let s = fs.readFileSync(path.join(design, f), 'utf8');
  if (f.endsWith('.html')) { s = s.replace(/<link rel="preconnect"[^>]*>/g, '').replace(/<link href="https:\/\/fonts\.googleapis[^>]*>/, '<link rel="stylesheet" href="fonts.css">'); if (/fonts\.g/.test(s)) throw Error('web font left in ' + f) }
  if (f === 'room-phone.html') { s = s.replace('</body>', '<script src="app.js"></script></body>'); if (!s.includes('app.js')) throw Error('app.js not added') }
  fs.writeFileSync(path.join(www, f), s);
}
fs.copyFileSync(path.join(here, 'app.js'), path.join(www, 'app.js'));
for (const f of fs.readdirSync(path.join(design, 'assets'))) if (/^[a-z-]+\.png$/.test(f)) fs.copyFileSync(path.join(design, 'assets', f), path.join(www, 'assets', f));
for (const f of fs.readdirSync(path.join(here, 'fonts'))) fs.copyFileSync(path.join(here, 'fonts', f), f.endsWith('.css') ? path.join(www, f) : path.join(www, 'fonts', f));
if (process.argv.includes('--pages')) process.exit();

/* 2. the app */
const o = f => path.join(out, f);
run(path.join(bt, 'aapt2.exe'), 'compile', '--dir', 'res', '-o', o('res.zip'));
run(path.join(bt, 'aapt2.exe'), 'link', '-o', o('raw.apk'), '-I', jar, '--manifest', 'AndroidManifest.xml', '--min-sdk-version', '26', '--target-sdk-version', '34', '--version-code', '' + VERSION, '--version-name', NAME, o('res.zip'));
fs.mkdirSync(o('classes'));
run(java('javac'), '-nowarn', '--release', '11', '-classpath', jar, '-d', o('classes'), ...['MainActivity', 'PictureProvider'].map(n => `src/my/pizhy/preview/${n}.java`));
run(java('java'), '-cp', path.join(bt, 'lib/d8.jar'), 'com.android.tools.r8.D8', '--min-api', '26', '--lib', jar, '--output', out, ...fs.readdirSync(o('classes/my/pizhy/preview')).map(f => o('classes/my/pizhy/preview/' + f)));
// jar adds the pages: aapt2 on Windows would write their paths with backslashes, which Android can't open
run(java('jar'), '--update', '--no-manifest', '--file', o('raw.apk'), '-C', out, 'classes.dex', '-C', out, 'assets');
if (execFileSync(java('jar'), ['tf', o('raw.apk')]).includes('\\')) throw Error('backslash in a path');
run(path.join(bt, 'zipalign.exe'), '-f', '4', o('raw.apk'), o('aligned.apk'));
/* test key, made once and kept on this PC: the same key lets a new version install over the old one */
const key = path.join(here, 'debug.keystore');
if (!fs.existsSync(key)) run(java('keytool'), '-genkeypair', '-keystore', key, '-storepass', 'android', '-keypass', 'android', '-alias', 'pizhy', '-dname', 'CN=Pizhy preview', '-keyalg', 'RSA', '-keysize', '2048', '-validity', '10000');
run(java('java'), '-jar', path.join(bt, 'lib/apksigner.jar'), 'sign', '--ks', key, '--ks-pass', 'pass:android', '--out', o('pizhy-preview.apk'), o('aligned.apk'));
run(java('java'), '-jar', path.join(bt, 'lib/apksigner.jar'), 'verify', '--verbose', o('pizhy-preview.apk'));
console.log(o('pizhy-preview.apk'), Math.round(fs.statSync(o('pizhy-preview.apk')).size / 1024) + ' KB');
