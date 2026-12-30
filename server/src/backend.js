// THE ONLY FILE THAT KNOWS WHICH DATABASE IS USED. BACKEND=postgres or BACKEND=supabase picks one.
// Both are PostgreSQL, so every table, query and rule is shared. Only two things differ: how to connect and where photos are kept.
import { readFileSync } from 'node:fs';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import pg from 'pg';

const need = (env, name) => env[name] || (() => { throw Error(`${name} is missing in the settings`) })();

const backends = {
  /** Our own PostgreSQL. Photos are files in PHOTO_DIR. */
  postgres(env) {
    const dir = path.resolve(need(env, 'PHOTO_DIR')), file = key => path.join(dir, key);
    return {
      connection: { connectionString: need(env, 'DATABASE_URL') },
      photos: {
        async ready() { await mkdir(dir, { recursive: true }) },
        async put(key, bytes) {
          await mkdir(path.dirname(file(key)), { recursive: true });
          await writeFile(file(key) + '.part', bytes); await rename(file(key) + '.part', file(key)); // never half a photo
        },
        get: key => readFile(file(key)).catch(e => { if (e.code === 'ENOENT') return null; throw e }),
        remove: key => rm(file(key), { force: true }),
      },
    };
  },

  /** Supabase. DATABASE_URL is its connection string; photos go to a private bucket of Supabase Storage. */
  supabase(env) {
    const base = need(env, 'SUPABASE_URL').replace(/\/$/, '') + '/storage/v1', key = need(env, 'SUPABASE_SECRET_KEY'), bucket = env.PHOTO_BUCKET || 'catch-photos';
    const call = (method, url, body, headers = {}) => fetch(base + url, { method, body, headers: { apikey: key, authorization: 'Bearer ' + key, ...headers }, signal: AbortSignal.timeout(30000) });
    const bad = async (what, r) => Error(`Supabase could not ${what}: ${r.status} ${(await r.text()).slice(0, 200)}`);
    const missing = async r => r.status === 404 || (r.status === 400 && /not.?found|"404"/i.test(await r.clone().text()));
    return {
      connection: { connectionString: need(env, 'DATABASE_URL'), ssl: { ca: readFileSync(need(env, 'SUPABASE_CA_FILE'), 'utf8') } },
      photos: {
        async ready() {
          const r = await call('GET', '/bucket/' + bucket);
          if (r.ok) { if ((await r.json()).public) throw Error(`The photo bucket ${bucket} is public. Make it private first.`); return }
          if (!(await missing(r))) throw await bad('open the photo bucket', r);
          const c = await call('POST', '/bucket', JSON.stringify({ id: bucket, name: bucket, public: false }), { 'content-type': 'application/json' });
          if (!c.ok) throw await bad('make the photo bucket', c);
        },
        async put(k, bytes) { const r = await call('POST', `/object/${bucket}/${k}`, bytes, { 'content-type': 'image/jpeg', 'x-upsert': 'true' }); if (!r.ok) throw await bad('save a photo', r) },
        async get(k) { const r = await call('GET', `/object/authenticated/${bucket}/${k}`); if (r.ok) return Buffer.from(await r.arrayBuffer()); if (await missing(r)) return null; throw await bad('read a photo', r) },
        async remove(k) { const r = await call('DELETE', `/object/${bucket}/${k}`); if (!r.ok && !(await missing(r))) throw await bad('remove a photo', r) },
      },
    };
  },
};

/** Opens the chosen database and photo store: { query, tx, photos, close }. */
export async function openBackend(env = process.env) {
  const make = backends[env.BACKEND];
  if (!make) throw Error('BACKEND must be ' + Object.keys(backends).join(' or '));
  const { connection, photos } = make(env), pool = new pg.Pool({ ...connection, max: +(env.DB_CONNECTIONS || 5), connectionTimeoutMillis: 10000 });
  pool.on('error', e => console.error('database connection lost:', e.message));
  const query = async (text, values) => (await pool.query(text, values)).rows;
  /** Runs [work] so that all of it is saved, or nothing. */
  async function tx(work) {
    const c = await pool.connect(); let broken;
    try {
      await c.query('begin'); const r = await work(async (text, values) => (await c.query(text, values)).rows); await c.query('commit'); return r;
    } catch (e) { await c.query('rollback').catch(x => { broken = x }); throw e } finally { c.release(broken) }
  }
  try { await pool.query(readFileSync(new URL('schema.sql', import.meta.url), 'utf8')); await photos.ready() } catch (e) { await pool.end(); throw e }
  return { query, tx, photos, close: () => pool.end() };
}
