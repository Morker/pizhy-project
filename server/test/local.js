// A throwaway PostgreSQL, a stand-in for Google's keys and one for Supabase Storage. Used by the tests and the app walkthrough.
import { execFileSync, spawn } from 'node:child_process';
import { createSign, generateKeyPairSync, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import { createServer } from 'node:http';
import os from 'node:os';
import path from 'node:path';
import pg from 'pg';

const listen = s => new Promise(r => s.listen(0, '127.0.0.1', () => r(s.address().port)));

export async function localPostgres() {
  const bin = process.env.PG_BIN || ['C:/Program Files/PostgreSQL/17/bin', '/usr/lib/postgresql/17/bin', '/usr/lib/postgresql/16/bin'].find(fs.existsSync) || '', exe = n => path.join(bin, n);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pizhy-pg-')), data = path.join(dir, 'data'), free = createServer(), port = await listen(free); await new Promise(r => free.close(r));
  execFileSync(exe('initdb'), ['-D', data, '-U', 'pizhy', '-A', 'trust', '-E', 'UTF8', '--no-sync', '--locale=C'], { stdio: 'pipe' });
  // a certificate of our own, to connect the encrypted way Supabase asks for
  const cert = path.join(data, 'server.crt');
  execFileSync(process.env.OPENSSL || ['C:/Program Files/Git/usr/bin/openssl.exe', 'C:/Program Files/Git/mingw64/bin/openssl.exe'].find(fs.existsSync) || 'openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-subj', '/CN=localhost', '-addext', 'subjectAltName=DNS:localhost', '-keyout', path.join(data, 'server.key'), '-out', cert], { stdio: 'pipe', env: { ...process.env, MSYS_NO_PATHCONV: '1' } });
  fs.chmodSync(path.join(data, 'server.key'), 0o600);
  const p = spawn(exe('postgres'), ['-D', data, '-p', String(port), '-c', 'listen_addresses=localhost', '-c', 'fsync=off', '-c', 'ssl=on', '-c', 'unix_socket_directories='], { stdio: 'ignore' });
  const url = db => `postgres://pizhy@localhost:${port}/${db}`;
  async function run(sql) { const c = new pg.Client(url('postgres')); c.on('error', () => {}); await c.connect(); try { return await c.query(sql) } finally { await c.end() } }
  for (let i = 0; ; i++) try { await run('select 1'); break } catch (e) { if (i > 80) throw e; await new Promise(r => setTimeout(r, 100)) }
  return { cert, run, async database(name) { await run('create database ' + name); return url(name) }, async stop() { const gone = new Promise(r => p.on('exit', r)); await run("select pg_terminate_backend(pid) from pg_stat_activity where pid <> pg_backend_pid() and datname is not null").catch(() => {}); execFileSync(exe('pg_ctl'), ['stop', '-D', data, '-m', 'fast', '-w'], { stdio: 'ignore' }); await gone; fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }) } };
}

/** Signs tokens the way Google does, with its own key. */
export async function fakeGoogle(clientId = 'test-client') {
  const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 }), b = v => Buffer.from(JSON.stringify(v)).toString('base64url');
  const s = createServer((_, r) => r.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*' }).end(JSON.stringify({ keys: [{ ...publicKey.export({ format: 'jwk' }), kid: 'k1', alg: 'RS256', use: 'sig' }] }))), port = await listen(s);
  return {
    clientId, keysUrl: `http://127.0.0.1:${port}/`, stop: () => s.close(),
    token(sub, nonce, change = {}, key = privateKey) { const t = Math.floor(Date.now() / 1000), x = b({ alg: 'RS256', kid: 'k1' }) + '.' + b({ iss: 'https://accounts.google.com', aud: clientId, sub, nonce, iat: t, exp: t + 3600, email: 'secret@example.com', name: 'Real Name', ...change }); return x + '.' + createSign('RSA-SHA256').update(x).sign(key, 'base64url') },
  };
}

/** Answers like Supabase Storage, for the requests we make. */
export async function fakeStorage() {
  const files = new Map(), key = 'k' + randomBytes(8).toString('hex'); let made = false;
  const s = createServer(async (q, r) => {
    const l = []; for await (const x of q) l.push(x); const body = Buffer.concat(l), say = (c, v) => r.writeHead(c, { 'content-type': 'application/json' }).end(JSON.stringify(v)), u = q.url.replace('/storage/v1', ''), none = () => say(400, { statusCode: '404', error: 'not_found', message: 'Object not found' });
    if (q.headers.apikey !== key) return say(401, { message: 'no' });
    if (u.startsWith('/bucket')) { if (q.method === 'POST') { made = JSON.parse(body); return say(200, { name: made.name }) } return made ? say(200, made) : none() }
    const f = u.replace(/^\/object\/(authenticated\/)?/, ''); if (!made || !f.startsWith(made.id + '/')) return none();
    if (q.method === 'POST') { files.set(f, body); return say(200, { Key: f }) } if (!files.has(f)) return none();
    if (q.method === 'DELETE') { files.delete(f); return say(200, {}) } r.writeHead(200, { 'content-type': 'image/jpeg' }).end(files.get(f));
  });
  return { url: `http://127.0.0.1:${await listen(s)}`, key, files, stop: () => s.close() };
}
