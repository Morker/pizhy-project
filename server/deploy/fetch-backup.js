// Runs on another computer and keeps a copy of the server's backups there. Only asks the server; changes nothing on it, except 'put'.
//   node fetch-backup.js                  fetch the newest backup, drop those more than 7 days older
//   node fetch-backup.js put 2027-01-31   send one back to a server, to restore it there (see README.md)
//   node fetch-backup.js schedule         Windows: fetch every day at 10, or as soon as the computer is on after that
// The folder is PizhyBackup in the home folder, or PIZHY_BACKUP. Its settings.json, never in Git, says how to reach the server:
//   { "run": ["ssh", "-i", "C:/Users/me/.ssh/key", "-o", "BatchMode=yes", "-o", "ConnectTimeout=20", "me@server"], "compose": "cd /the/folder && docker compose -f deploy/compose.yml" }
// Kept as: days/2027-01-31.dump (database), days/2027-01-31.txt (its photos: size and name), photos/ (each photo once).
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KEEP = 7, home = process.env.PIZHY_BACKUP || path.join(os.homedir(), 'PizhyBackup'), at = (...p) => path.join(home, ...p), [what = 'fetch', arg] = process.argv.slice(2);
const DAY = /^\d{4}-\d\d-\d\d$/, PHOTO = /^(\d+) ([0-9a-f-]{36}\/[0-9a-f]{32}\.jpg)$/, daysApart = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 864e5);
// Windows' own tar: the one of Git Bash takes C: for another computer
const tar = process.platform === 'win32' ? path.join(process.env.SystemRoot, 'System32/tar.exe') : 'tar';
const note = s => { console.log(s); fs.appendFileSync(at('log.txt'), new Date().toISOString() + ' ' + s + '\n') };

/** Runs a line of shell inside the server's backup container. Gives what it printed, or sends that to the program [to]. */
function server(line, { input, to } = {}) {
  const { run, compose } = JSON.parse(fs.readFileSync(at('settings.json'), 'utf8'));
  return new Promise((ok, no) => {
    const p = spawn(run[0], [...run.slice(1), `${compose} run --rm --no-deps -T --entrypoint sh backup -c '${line}'`], { stdio: 'pipe', windowsHide: true });
    const out = []; let err = '', left = to ? 2 : 1, bad; const end = b => { bad ||= b; if (!--left) bad ? no(Error(bad)) : ok(Buffer.concat(out)) };
    p.stderr.on('data', d => (err = (err + d).slice(-600))); p.stdin.on('error', () => {}); p.on('error', no); p.on('close', c => end(c && `the server said no (${c}): ${err.trim()}`));
    if (to) { const t = spawn(to[0], to.slice(1), { stdio: ['pipe', 'ignore', 'pipe'], windowsHide: true }); let e = ''; t.stderr.on('data', d => (e += d)); t.stdin.on('error', () => {}); t.on('error', no); t.on('close', c => end(c && 'unpacking: ' + e.slice(-300))); p.stdout.pipe(t.stdin) } else p.stdout.on('data', d => out.push(d));
    if (input?.pipe) input.pipe(p.stdin); else p.stdin.end(input ?? '');
  });
}
const list = day => fs.readFileSync(at('days', day + '.txt'), 'utf8').split('\n').filter(Boolean).map(l => { const m = PHOTO.exec(l); if (!m) throw Error('strange photo name: ' + l.slice(0, 80)); return { size: +m[1], name: m[2] } });
const have = f => { try { return fs.statSync(at('photos', f.name)).size === f.size } catch { return false } };
const days = () => fs.readdirSync(at('days')).filter(f => f.endsWith('.txt')).map(f => f.slice(0, -4)).filter(d => DAY.test(d)).sort();

async function fetchNewest() {
  const day = String(await server('ls /data/backups')).split('\n').map(s => s.trim()).filter(s => DAY.test(s)).sort().pop(); if (!day) throw Error('the server has no backup yet');
  const from = '/data/backups/' + day, [sum, ...photos] = String(await server(`cd ${from} && sha256sum < db.dump && find photos -type f -printf "%s %P\\n"`)).split('\n').filter(Boolean);
  const dump = await server(`cat ${from}/db.dump`); if (!dump.length || createHash('sha256').update(dump).digest('hex') !== sum.slice(0, 64)) throw Error('the database copy did not arrive whole');
  // the list gets its real name last, so a day that is there is a whole one
  const l = at('days', day + '.txt'), part = at('days', 'new.txt'); fs.writeFileSync(part, photos.join('\n') + '\n');
  const all = photos.map(s => { const m = PHOTO.exec(s); if (!m) throw Error('strange photo name: ' + s.slice(0, 80)); return { size: +m[1], name: m[2] } }), miss = all.filter(f => !have(f));
  if (miss.length) await server(`tar -C ${from}/photos -cf - -T -`, { input: miss.map(f => f.name).join('\n') + '\n', to: [tar, '-xf', '-', '-C', at('photos')] });
  const lost = all.filter(f => !have(f)); if (lost.length) throw Error(lost.length + ' photos did not arrive');
  fs.writeFileSync(at('days', day + '.dump'), dump); fs.renameSync(part, l);
  // photos that no kept day has belong to people who deleted them
  for (const d of days()) if (daysApart(day, d) >= KEEP) for (const e of ['.txt', '.dump']) fs.rmSync(at('days', d + e), { force: true });
  const keep = new Set(days().flatMap(d => list(d).map(f => f.name))); let gone = 0;
  for (const u of fs.readdirSync(at('photos'))) { for (const f of fs.readdirSync(at('photos', u))) if (!keep.has(u + '/' + f)) { fs.rmSync(at('photos', u, f)); gone++ } if (!fs.readdirSync(at('photos', u)).length) fs.rmdirSync(at('photos', u)) }
  note(`backup ${day}: ${(dump.length / 1024).toFixed(0)} KB database, ${all.length} photos (${miss.length} new, ${gone} old ones removed), ${days().length} days kept`);
  if (daysApart(new Date().toISOString().slice(0, 10), day) > 2) throw Error(`the newest backup on the server is from ${day}: its daily backup has stopped`);
}

async function put(day) {
  if (!DAY.test(day ?? '') || !days().includes(day)) throw Error('which day? here are: ' + days().join(' '));
  const l = list(day), lost = l.filter(f => !have(f)); if (lost.length) throw Error(lost.length + ' photos are missing here');
  const to = '/data/backups/' + day; await server(`set -e; umask 077; [ ! -e ${to} ] || { echo "the server already has ${day}" >&2; exit 1; }; mkdir -p /data/backups; rm -rf ${to}.part; mkdir -p ${to}.part/photos; cat > ${to}.part/db.dump`, { input: fs.readFileSync(at('days', day + '.dump')) });
  if (l.length) { fs.writeFileSync(at('put.txt'), l.map(f => f.name).join('\n') + '\n'); const t = spawn(tar, ['-C', at('photos'), '-cf', '-', '-T', at('put.txt')], { stdio: ['ignore', 'pipe', 'inherit'], windowsHide: true }); await server(`tar -C ${to}.part/photos -xf -`, { input: t.stdout }) }
  // 1000 is the user the Pizhy server runs as
  const n = +String(await server(`set -e; cd ${to}.part; chown -R 1000:1000 photos; find photos -type f | wc -l; mv ${to}.part ${to}`)); fs.rmSync(at('put.txt'), { force: true }); if (n !== l.length) throw Error(`only ${n} of ${l.length} photos arrived`);
  note(`sent ${day} back to the server: ${n} photos. Now restore it there, see README.md`);
}

function schedule() {
  const q = s => "'" + s.replaceAll("'", "''") + "'", ps = `$ErrorActionPreference='Stop'; Register-ScheduledTask -TaskName 'Pizhy backup' -Force -Action (New-ScheduledTaskAction -Execute ${q(process.execPath)} -Argument ${q(`"${fileURLToPath(import.meta.url)}"`)}) -Trigger (New-ScheduledTaskTrigger -Daily -At 10:00) -Settings (New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -RunOnlyIfNetworkAvailable) | Out-Null`;
  if (spawnSync('powershell', ['-NoProfile', '-Command', ps], { stdio: 'inherit' }).status) throw Error('Windows did not accept it'); console.log('Every day at 10. To stop it: Unregister-ScheduledTask "Pizhy backup"');
}

for (const d of ['days', 'photos']) fs.mkdirSync(at(d), { recursive: true });
try { await (what === 'put' ? put(arg) : what === 'schedule' ? schedule() : fetchNewest()) } catch (e) {
  note('FAILED: ' + e.message); process.exitCode = 1;
  // one bad day is normal (no internet); tell the person when there has been no fresh copy for three
  if (what === 'fetch' && !process.env.PIZHY_QUIET && process.platform === 'win32' && !(daysApart(new Date().toISOString().slice(0, 10), days().pop() ?? '2000-01-01') < 3)) spawnSync('msg', [os.userInfo().username, 'Pizhy: no new backup for 3 days or more. ' + e.message.slice(0, 180)]);
}
