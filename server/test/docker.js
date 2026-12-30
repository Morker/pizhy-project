// Starts the Docker setup under another name with throwaway data, uses it, and removes it again. Run: node test/docker.js
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fakeGoogle } from './local.js';

const g = await fakeGoogle(), port = 5220, name = 'pizhy-try', root = `http://127.0.0.1:${port}/api/`, id = () => randomBytes(16).toString('hex'), sleep = ms => new Promise(r => setTimeout(r, ms));
const env = { ...process.env, DB_PASSWORD: id(), SERVER_SECRET: id() + id(), GOOGLE_CLIENT_ID: g.clientId, GOOGLE_KEYS_URL: g.keysUrl.replace('127.0.0.1', 'host.docker.internal'), APP_PORT: port, MSYS_NO_PATHCONV: '1' };
const docker = (...a) => execFileSync('docker', a, { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(), dc = (...a) => docker('compose', '-p', name, '-f', new URL('../deploy/compose.yml', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'), ...a);
const ok = s => console.log('ok  ' + s), up = async () => { for (let i = 0; ; i++) { if (await fetch(root + 'config').then(r => r.ok, () => false)) return; if (i > 150) throw Error('not up\n' + dc('logs', '--tail', '30')); await sleep(200) } };
const mem = () => docker('stats', '--no-stream', '--format', '{{.Name}} {{.MemUsage}}', `${name}-app-1`, `${name}-db-1`).replaceAll('\n', ', ');
let bad = 0;
try {
  dc('up', '-d', '--build'); await up(); ok('builds and starts');
  const call = async (method, url, body, key, n = 1) => { const raw = Buffer.isBuffer(body), r = await fetch(root + url, { method, body: body == null ? undefined : raw ? body : JSON.stringify(body), headers: { connection: 'close', 'x-real-ip': '10.1.0.' + n, ...(key && { authorization: 'Bearer ' + key }) } }); assert.equal(r.status, 200, `${method} ${url}: ${r.status}`); return r.headers.get('content-type') === 'image/jpeg' ? Buffer.from(await r.arrayBuffer()) : r.json() };
  const join = async n => { const s = await call('POST', 'sign-in', { token: g.token('d' + n, 'n'), nonce: 'n' }, null, n); return (await call('POST', 'sign-up', { ticket: s.ticket, birth: '1990-01-01', name: 'orang' + n }, null, n)).key };
  const fish = p => ({ id: id(), fish: 'siakap', cm: 50, photo_hash: createHash('sha256').update(p).digest('hex'), from_camera: true, caught_at: Date.now(), added_at: Date.now(), in_tank: true, tank_place: 1, see: 'area', fate: '' }), sync = (key, l, n = 1) => call('POST', 'sync', { since: 0, actions: l.map(a => ({ id: id(), at: Date.now(), ...a })) }, key, n);
  const key = await join(1), photo = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), randomBytes(900000)]), c = fish(photo); await sync(key, [{ kind: 'catch', rows: [c] }]); await call('PUT', 'photos/' + c.id, photo, key); ok('sign-in, a catch and its photo');
  console.log('    memory, quiet: ' + mem());
  // 40 people at once, each with 5 photos of 1.5 MB
  const t = Date.now(); let during = ''; await Promise.all([...Array(40)].map(async (_, i) => { const k = await join(i + 2); for (let j = 0; j < 5; j++) { const p = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), randomBytes(1500000)]), f = fish(p); await sync(k, [{ kind: 'catch', rows: [f] }, { kind: 'feed' }], i + 2); await call('PUT', 'photos/' + f.id, p, k, i + 2); if (i === 20 && j === 2) during = mem(); await call('GET', 'photos/' + f.id, null, k, i + 2) } }));
  console.log(`    memory, busy: ${during}\n    memory, after: ${mem()}`); for (const s of ['app', 'db']) assert.equal(docker('inspect', '-f', '{{.RestartCount}} {{.State.OOMKilled}}', `${name}-${s}-1`), '0 false', s); ok(`40 people at once inside the memory limits, in ${((Date.now() - t) / 1000).toFixed(1)} s`);
  console.log('    ' + dc('run', '--rm', 'backup').split('\n').pop()); const day = dc('run', '--rm', '--entrypoint', 'ls', 'backup', '/data/backups'); await sync(key, [{ kind: 'delete', catch: c.id }]); await sleep(500); assert.equal((await sync(key, [])).catches[0].deleted, true);
  assert.throws(() => dc('run', '--rm', 'backup', 'restore', '2001-01-01')); dc('stop', 'app'); console.log('    ' + dc('run', '--rm', 'backup', 'restore', day).split('\n').pop()); dc('start', 'app'); await up();
  const r = await sync(key, []); assert.deepEqual([r.catches.length, r.catches[0].deleted, r.catches[0].has_photo], [1, false, true]); assert.ok((await call('GET', 'photos/' + c.id, null, key)).equals(photo)); const p2 = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), randomBytes(1000)]), c2 = fish(p2); await sync(key, [{ kind: 'catch', rows: [c2] }]); await call('PUT', 'photos/' + c2.id, p2, key); ok('backup, a deleted catch, restore: the catch and photo are back, and new ones can be added');
  // the copy on another computer: here the "other computer" is a folder, reached without ssh
  const pc = fs.mkdtempSync(path.join(os.tmpdir(), 'pizhy-copy-')), here = fileURLToPath(new URL('..', import.meta.url)).replaceAll('\\', '/'), bash = process.platform === 'win32' ? 'C:/Program Files/Git/bin/bash.exe' : 'bash';
  const copy = (...a) => execFileSync(process.execPath, [here + 'deploy/fetch-backup.js', ...a], { env: { ...env, PIZHY_BACKUP: pc, PIZHY_QUIET: '1' }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(), inBackup = l => dc('run', '--rm', '--no-deps', '--entrypoint', 'sh', 'backup', '-c', l), files = d => fs.readdirSync(path.join(pc, d), { recursive: true }).filter(f => /\.(jpg|dump|txt)$/.test(f)).length;
  try {
    fs.writeFileSync(path.join(pc, 'settings.json'), JSON.stringify({ run: [bash, '-c'], compose: `cd '${here}' && docker compose -p ${name} -f deploy/compose.yml` }));
    console.log('    ' + copy()); assert.equal(files('photos'), 201); assert.match(copy(), /201 photos \(0 new, 0 old/); ok('the copy on another computer has everything, and a second time fetches only what is new');
    const one = path.join(pc, 'photos', fs.readdirSync(path.join(pc, 'photos'), { recursive: true }).find(f => f.endsWith('.jpg'))); fs.writeFileSync(one, 'broken'); assert.match(copy(), /\(1 new/);
    // eight days on, after someone deleted a photo
    const later = new Date(Date.parse(day) + 8 * 864e5).toISOString().slice(0, 10); inBackup(`cd /data/backups && cp -al ${day} ${later} && rm "$(find ${later}/photos -name '*.jpg' | grep -v ${c.id} | head -1)"`); assert.match(copy(), /200 photos \(0 new, 1 old ones removed\), 1 days kept/); assert.deepEqual([files('photos'), files('days')], [200, 2]); ok('a damaged photo is fetched again; old days and deleted photos go after 7 days');
    // the server is lost: a new, empty one gets the copy
    dc('--profile', 'tools', 'down', '-v'); assert.throws(() => copy()); assert.equal(files('photos'), 200); dc('up', '-d'); await up(); console.log('    ' + copy('put', later)); assert.throws(() => copy('put', later)); dc('stop', 'app'); dc('run', '--rm', 'backup', 'restore', later); dc('start', 'app'); await up();
    const back = await sync(key, []); assert.equal(back.catches.length, 1); assert.ok((await call('GET', 'photos/' + c.id, null, key)).equals(photo)); const p3 = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), randomBytes(1000)]), c3 = fish(p3); await sync(key, [{ kind: 'catch', rows: [c3] }]); await call('PUT', 'photos/' + c3.id, p3, key); await sync(key, [{ kind: 'delete', catch: c.id }]); await sleep(800); assert.equal(docker('exec', `${name}-app-1`, 'sh', '-c', `find /data/photos -name '${c.id}.jpg' | wc -l`), '0'); ok('server lost: a new one gets everything back from the copy, and people stay signed in');
  } finally { fs.rmSync(pc, { recursive: true, force: true }) }
  docker('exec', `${name}-app-1`, 'kill', '-9', docker('exec', `${name}-app-1`, 'pidof', 'node').split(' ')[0]); await sleep(1500); await up(); dc('restart', 'db'); await up(); await sleep(1500); assert.equal((await sync(key, [])).catches.length, 2); ok('a crash of the server or a restart of the database heals by itself');
  dc('down'); dc('up', '-d'); await up(); assert.equal((await sync(key, [])).catches.length, 2); ok('taken down and started again: everything is still there');
  assert.equal(docker('port', `${name}-app-1`), `5190/tcp -> 127.0.0.1:${port}`); assert.equal(docker('port', `${name}-db-1`), ''); ok('only this machine can reach the server, and nobody outside can reach the database');
} catch (e) { bad = 1; console.error('BAD', e.stderr || '', e.message.slice(0, 2500)) } finally { try { dc('--profile', 'tools', 'down', '-v') } catch (e) { console.error(e.message) } g.stop() }
console.log(bad ? 'failed' : 'all passed'); process.exit(bad);
