// What the app can ask the server. Everything about coins, tokens, streaks and prizes is decided here, never by the app.
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import * as rules from './rules.js';
import { No, no, dayOf } from './rules.js';

const DAY = 86400000, hash = s => createHash('sha256').update(s).digest('hex'), MAX_CATCHES = 3000, MAX_PHOTO = 4 * 1024 * 1024;
const CATCH = ['fish', 'cm', 'kg', 'photo_hash', 'from_camera', 'caught_at', 'added_at', 'in_tank', 'tank_place', 'bait', 'hide_bait', 'method', 'place', 'see', 'fate', 'notes'];
class Http extends Error { constructor(status, code) { super(code); this.status = status } }

const MIN_AGE = 18; // younger people need a parent's or guardian's consent in Malaysia. The app's words and the privacy policy say this number too

export function api({ db, google, secret, clientId, now = Date.now, log = console.error }) {
  if (!secret || secret.length < 32) throw Error('SERVER_SECRET must be at least 32 characters');
  const sign = s => createHmac('sha256', secret).update(s).digest('base64url');

  // ---------- signing in ----------
  /** For a new person nothing is stored until age and name are given: this ticket carries the Google number until then. */
  const ticket = sub => { const b = Buffer.from(JSON.stringify({ sub, until: now() + 1800000 })).toString('base64url'); return b + '.' + sign(b) };
  function readTicket(t) {
    const [b, s] = String(t).split('.'), good = Buffer.from(sign(b)), got = Buffer.from(s ?? '');
    if (good.length !== got.length || !timingSafeEqual(good, got)) throw new Http(401, 'sign_in_again');
    const v = JSON.parse(Buffer.from(b, 'base64url')); if (v.until < now()) throw new Http(401, 'sign_in_again'); return v.sub;
  }
  async function session(q, user) { const key = randomBytes(32).toString('base64url'); await q('insert into pizhy.sessions (key_hash, user_id) values ($1, $2)', [hash(key), user.id]); return { key, user: { id: user.id, name: user.name } } }
  function age(birth) {
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(birth), t = new Date(now() + 8 * 3600000); if (!m) throw new Http(400, 'bad_date');
    const [y, mo, d] = m.slice(1).map(Number), real = new Date(Date.UTC(y, mo - 1, d)), n = [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()];
    if (y < 1900 || real.getUTCMonth() !== mo - 1 || real.getUTCDate() !== d || real > t) throw new Http(400, 'bad_date');
    return n[0] - y - (n[1] < mo || (n[1] === mo && n[2] < d) ? 1 : 0);
  }
  const goodName = n => (/^[A-Za-z0-9._]{3,20}$/.test(n) ? n : (() => { throw new Http(400, 'bad_name') })());
  const taken = e => { throw e.code === '23505' && e.constraint === 'users_name' ? new Http(409, 'name_taken') : e };

  const open = {
    'GET /api/config': async () => ({ google: clientId }),
    'POST /api/sign-in': async ({ body }) => {
      const sub = await google(body.token, body.nonce); if (!sub) throw new Http(401, 'bad_sign_in');
      const [u] = await db.query('select id, name from pizhy.users where google_sub = $1', [sub]);
      return u ? session(db.query, u) : { ticket: ticket(sub) };
    },
    'POST /api/sign-up': async ({ body }) => {
      const sub = readTicket(body.ticket); if (age(body.birth) < MIN_AGE) throw new Http(403, 'too_young'); // nothing about this person was stored
      if (body.name == null) return { ok: true }; // the age step, before a name is picked
      const name = goodName(body.name);
      return db.tx(async q => {
        const [u] = await q('insert into pizhy.users (google_sub, name, progress, created_at) values ($1, $2, $3, $4) on conflict (google_sub) do nothing returning id, name', [sub, name, rules.fresh(), new Date(now())]);
        return session(q, u ?? (await q('select id, name from pizhy.users where google_sub = $1', [sub]))[0]);
      }).catch(taken);
    },
  };

  // ---------- what a user does ----------
  /** [a] = { id, kind, at, ... }. [at] is when it was done on the phone: up to 3 days ago counts for that day. */
  async function act(q, u, a) {
    const t = now(), at = Number.isFinite(a.at) ? a.at : t, p = u.progress;
    // days never go back, or the daily limits could be used twice
    const day = Math.min(dayOf(t), Math.max(p.lastDay, at > t || at < t - 3 * DAY ? dayOf(t) : dayOf(at)));
    const inTank = async () => (await q('select count(*)::int n from pizhy.catches where user_id = $1 and in_tank and not deleted', [u.id]))[0].n;
    let r = {};
    switch (a.kind) {
      case 'catch': {
        const room = Math.max(rules.maxFish(p), await inTank()); // fish from Premium may stay when it ends, but no more come in
        if (!Array.isArray(a.rows) || !a.rows.length || a.rows.length > 20) no('bad_catch');
        // fish that leave the tank first, so there is room for the one that comes in
        const rows = a.rows.map(c => rules.checkCatch(c, t)).sort((x, y) => x.in_tank - y.in_tank); let coins = 0;
        for (const c of rows) {
          const [had] = await q('select deleted, in_tank, photo_hash, from_camera, added_at from pizhy.catches where user_id = $1 and id = $2', [u.id, c.id]);
          if (had?.deleted) continue; // deleted on another phone
          if (had) Object.assign(c, { photo_hash: had.photo_hash, from_camera: had.from_camera, added_at: had.added_at }); // these never change
          else if ((await q('select count(*)::int n from pizhy.catches where user_id = $1', [u.id]))[0].n >= MAX_CATCHES) no('too_many');
          if (c.in_tank && !had?.in_tank && (await inTank()) >= room) c.in_tank = false; // stays in the collection
          await q(`insert into pizhy.catches (user_id, id, rev, ${CATCH}) values ($1, $2, $3, ${CATCH.map((_, i) => '$' + (i + 4))}) on conflict (user_id, id) do update set rev = excluded.rev, ${CATCH.map(k => `${k} = excluded.${k}`)}`, [u.id, c.id, u.rev, ...CATCH.map(k => c[k])]);
          if (!had) { if (a.old) p.startDay ??= day; else coins += rules.payCatch(p, day) } // catches from before the account give no coins
        }
        r = { coins }; break;
      }
      case 'delete': {
        const [c] = await q("update pizhy.catches set deleted = true, in_tank = false, has_photo = false, rev = $3, place = '', notes = '' where user_id = $1 and id = $2 and not deleted returning id", [u.id, a.catch, u.rev]);
        if (c) await q('insert into pizhy.photo_trash values ($1) on conflict do nothing', [`${u.id}/${c.id}.jpg`]); break;
      }
      case 'feed': if (await inTank()) r = rules.feed(p, day); break;
      case 'clean': if (await inTank()) r = rules.clean(p, day); break;
      case 'badges': r = rules.payBadges(p, await q('select fish, cm, fate, from_camera, photo_check from pizhy.catches where user_id = $1 and not deleted', [u.id]), day); break;
      case 'premium': r = rules.takePremium(p, t); break;
      case 'look': u.look = rules.checkLook(p, a.look); break;
      case 'buy': rules.buy(p, a.items); u.look = rules.checkLook(p, a.look); break;
      case 'token': rules.putToken(p); break;
      case 'turn': r = rules.turn(p); break;
      case 'open': r = rules.open(p); break;
      case 'swap': rules.swap(p, a.prize); break;
      case 'settings': if (rules.game.see.includes(a.placeSee)) u.settings.placeSee = a.placeSee; if ([0, 1].includes(a.lang)) u.settings.lang = a.lang; break;
      default: no('unknown_action');
    }
    p.lastDay = Math.max(p.lastDay, day);
    return r;
  }

  const signed = {
    /** Does everything the phone did since last time, then sends back how things stand. */
    'POST /api/sync': async ({ body, user }) => {
      const l = body.actions ?? [], since = Number.isInteger(body.since) && body.since >= 0 ? body.since : 0;
      if (!Array.isArray(l) || l.length > 200 || l.some(a => !a || !/^[0-9a-f]{32}$/.test(a.id))) throw new Http(400, 'bad_request');
      const out = await db.tx(async q => {
        // one request at a time per person
        const [u] = await q('select id, name, progress, look, settings, rev::int, created_at from pizhy.users where id = $1 for update', [user.id]); if (!u) throw new Http(401, 'signed_out');
        u.progress = rules.fresh(u.progress); const results = [], ended = rules.checkPremium(u, now());
        for (const a of l) {
          const [d] = await q('select result from pizhy.done where user_id = $1 and action_id = $2', [u.id, a.id]);
          if (d) { results.push({ ok: true, ...d.result }); continue }
          const before = structuredClone({ progress: u.progress, look: u.look, settings: u.settings }); u.rev++;
          await q('savepoint one');
          try {
            const r = await act(q, u, a); await q('insert into pizhy.done (user_id, action_id, result) values ($1, $2, $3)', [u.id, a.id, r]); await q('release savepoint one'); results.push({ ok: true, ...r });
          } catch (e) {
            if (!(e instanceof No)) throw e;
            await q('rollback to savepoint one'); Object.assign(u, before); results.push({ ok: false, error: e.message });
          }
        }
        if (l.length || ended) await q('update pizhy.users set progress = $2, look = $3, settings = $4, rev = $5 where id = $1', [u.id, u.progress, u.look, u.settings, u.rev]);
        const rows = await q(`select id, deleted, has_photo, photo_check, ${CATCH} from pizhy.catches where user_id = $1 and rev > $2`, [u.id, since > u.rev ? 0 : since]); // a phone ahead of us: a backup was put back, so send everything
        return { results, rev: u.rev, name: u.name, progress: u.progress, look: u.look, settings: u.settings, catches: rows.map(c => (c.deleted ? { id: c.id, deleted: true } : { ...c, caught_at: +c.caught_at, added_at: +c.added_at })) };
      });
      if (l.some(a => a.kind === 'delete')) sweep();
      return out;
    },
    'POST /api/name': async ({ body, user }) => { await db.query('update pizhy.users set name = $2 where id = $1', [user.id, goodName(body.name)]).catch(taken); return { name: body.name } },
    'POST /api/sign-out': async ({ keyHash }) => { await db.query('delete from pizhy.sessions where key_hash = $1', [keyHash]); return {} },
    'POST /api/delete-account': async ({ user, body }) => {
      if (body.sure !== true) throw new Http(400, 'bad_request');
      await db.tx(async q => { await q('select 1 from pizhy.users where id = $1 for update', [user.id]); await q("insert into pizhy.photo_trash select user_id || '/' || id || '.jpg' from pizhy.catches where user_id = $1 and has_photo on conflict do nothing", [user.id]); await q('delete from pizhy.users where id = $1', [user.id]) });
      sweep(); return {};
    },
  };

  // ---------- photos ----------
  async function photo(req, res, user, id) {
    const key = `${user.id}/${id}.jpg`, [c] = await db.query('select photo_hash, has_photo from pizhy.catches where user_id = $1 and id = $2 and not deleted', [user.id, id]); if (!c) throw new Http(404, 'no_catch');
    if (req.method === 'PUT') {
      const b = await read(req, MAX_PHOTO); if (b[0] !== 0xff || b[1] !== 0xd8 || hash(b) !== c.photo_hash) throw new Http(400, 'bad_photo'); // must be the photo that was logged
      if (!c.has_photo) {
        await db.photos.put(key, b);
        const [ok] = await db.query('update pizhy.catches set has_photo = true where user_id = $1 and id = $2 and not deleted returning id', [user.id, id]);
        if (!ok) { await db.query('insert into pizhy.photo_trash values ($1) on conflict do nothing', [key]); sweep() } // deleted meanwhile
      }
      return send(res, 200, {});
    }
    const b = c.has_photo ? await db.photos.get(key) : null; if (!b) throw new Http(404, 'no_photo');
    res.writeHead(200, { 'content-type': 'image/jpeg', 'content-length': b.length, 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' }).end(b);
  }
  let sweeping = Promise.resolve();
  /** Removes deleted photos from storage. What fails stays on the list for next time. */
  const sweep = () => (sweeping = sweeping.then(async () => { for (const { key } of await db.query('select key from pizhy.photo_trash limit 500')) { await db.photos.remove(key); await db.query('delete from pizhy.photo_trash where key = $1', [key]) } }).catch(e => log('photos not removed yet:', e.message)));
  async function tidy() { await db.query("delete from pizhy.done where at < now() - interval '90 days'"); await db.query("delete from pizhy.sessions where used_at < now() - interval '180 days'"); await sweep() }

  // ---------- the web part ----------
  const seen = new Map();
  /** At most [max] tries a minute per address. */
  function limit(who, max) { const m = Math.floor(Date.now() / 60000), k = who + m; if (seen.size > 20000) seen.clear(); const n = (seen.get(k) ?? 0) + 1; seen.set(k, n); if (n > max) throw new Http(429, 'too_fast') }
  async function read(req, max) { const l = []; let n = 0; for await (const b of req) { if ((n += b.length) > max) throw new Http(413, 'too_big'); l.push(b) } return Buffer.concat(l) }
  const send = (res, status, v) => res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }).end(JSON.stringify(v));

  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://x').pathname, what = `${req.method} ${url}`, ip = req.headers['x-real-ip'] || req.socket.remoteAddress; // our nginx sets x-real-ip
      const pic = /^\/api\/photos\/([0-9a-f]{32})$/.exec(url), isOpen = Object.hasOwn(open, what);
      if (!isOpen && !Object.hasOwn(signed, what) && !(pic && ['GET', 'PUT'].includes(req.method))) throw new Http(404, 'not_found');
      limit((isOpen ? 'o' : 's') + ip, isOpen ? 40 : 1200);
      let user, keyHash;
      if (!isOpen) {
        keyHash = hash((/^Bearer (.+)$/.exec(req.headers.authorization || '') || [])[1] || '');
        [user] = await db.query("select u.id, s.used_at from pizhy.sessions s join pizhy.users u on u.id = s.user_id where s.key_hash = $1 and s.used_at > now() - interval '180 days'", [keyHash]); if (!user) throw new Http(401, 'signed_out');
        if (Date.now() - user.used_at > DAY) await db.query('update pizhy.sessions set used_at = now() where key_hash = $1', [keyHash]);
      }
      if (pic) return await photo(req, res, user, pic[1]);
      let body = {}; if (req.method === 'POST') { try { body = JSON.parse(await read(req, 1024 * 1024)) } catch (e) { throw e instanceof Http ? e : new Http(400, 'bad_request') } if (!body || typeof body !== 'object') throw new Http(400, 'bad_request') }
      send(res, 200, await (isOpen ? open : signed)[what]({ body, user, keyHash }));
    } catch (e) {
      if (!(e instanceof Http)) log(req.method, req.url, e);
      if (!res.headersSent) { res.setHeader('connection', 'close'); send(res, e instanceof Http ? e.status : 500, { error: e instanceof Http ? e.message : 'server' }) } else res.destroy();
    }
  });
  return { server, tidy, idle: () => sweeping };
}
