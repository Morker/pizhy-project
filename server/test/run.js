// Runs every check on both databases. Run: node test/run.js
import assert from 'node:assert/strict';
import { createHash, generateKeyPairSync, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { api } from '../src/api.js';
import { openBackend } from '../src/backend.js';
import { googleCheck } from '../src/google.js';
import { givePremium } from '../src/premium.js';
import * as rules from '../src/rules.js';
import { fakeGoogle, fakeStorage, localPostgres } from './local.js';

const DAY = 86400000, id = () => randomBytes(16).toString('hex'), same = assert.deepEqual, pgl = await localPostgres(), g = await fakeGoogle();
const jpg = n => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(3000, n)]);
let bad = 0;

async function checks(kind, env, stored) {
  let clock = Date.UTC(2026, 11, 1, 2), db = await openBackend(env); await db.close(); db = await openBackend(env); // the tables may be made twice
  const errors = [], a = api({ db, google: googleCheck({ clientIds: [g.clientId], keysUrl: g.keysUrl }), secret: 'x'.repeat(40), clientId: g.clientId, now: () => clock, log: (...e) => errors.push(e) });
  await new Promise(r => a.server.listen(0, '127.0.0.1', r)); const root = `http://127.0.0.1:${a.server.address().port}/api/`;
  let who = 0;
  async function call(method, url, body, key) { const raw = Buffer.isBuffer(body), r = await fetch(root + url, { method, body: body == null ? undefined : raw ? body : JSON.stringify(body), headers: { 'x-real-ip': '10.0.0.' + who, ...(key && { authorization: 'Bearer ' + key }) } }), t = r.headers.get('content-type'); return { status: r.status, body: t === 'image/jpeg' ? Buffer.from(await r.arrayBuffer()) : await r.json() } }
  async function join(name, sub = 'g' + ++who, birth = '1990-05-20') { const s = await call('POST', 'sign-in', { token: g.token(sub, 'n'), nonce: 'n' }); const r = await call('POST', 'sign-up', { ticket: s.body.ticket, birth, name }); assert.equal(r.status, 200, JSON.stringify(r.body)); const key = r.body.key; let since = 0;
    return { key, sub, user: r.body.user, async sync(...l) { const b = (await call('POST', 'sync', { since, actions: l.map(x => ({ id: id(), at: clock, ...x })) }, key)).body; since = b.rev ?? since; return b }, call: (m, u, b) => call(m, u, b, key) } }
  const fish = (n = 1, more = {}) => ({ id: id(), fish: 'siakap', cm: 50, photo_hash: createHash('sha256').update(jpg(n)).digest('hex'), from_camera: true, caught_at: clock, added_at: clock, in_tank: true, tank_place: n, see: 'area', fate: '', ...more }), add = c => ({ kind: 'catch', rows: [c] });
  const test = async (name, f) => { try { await f(); assert.deepEqual(errors, [], 'server errors'); console.log(`ok  ${kind}: ${name}`) } catch (e) { bad++; errors.length = 0; console.error(`BAD ${kind}: ${name}\n${e.stack}`) } };

  await test('only real Google sign-ins for Pizhy are accepted', async () => {
    const other = generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey, old = Math.floor(Date.now() / 1000) - 9999, good = g.token('s1', 'n');
    for (const t of ['', 'a.b.c', g.token('s1', 'n', {}, other), g.token('s1', 'n', { aud: 'another-app' }), g.token('s1', 'n', { iss: 'https://evil.example' }), g.token('s1', 'n', { exp: old }), g.token('s1', 'other'), good.replace(/^[^.]+/, Buffer.from('{"alg":"none"}').toString('base64url'))]) same((await call('POST', 'sign-in', { token: t, nonce: 'n' })).status, 401);
    same((await call('POST', 'sign-in', { token: good, nonce: 'n' })).status, 200);
  });
  await test('under 18 gets no account and leaves nothing behind; the birthday itself counts', async () => {
    const t = (await call('POST', 'sign-in', { token: g.token('kid', 'n'), nonce: 'n' })).body.ticket, up = (birth, name = 'budak') => call('POST', 'sign-up', { ticket: t, birth, name });
    same([(await up('2008-12-02')).body.error, (await up('2013-02-30')).body.error, (await up('2030-01-01')).body.error], ['too_young', 'bad_date', 'bad_date']); same((await db.query("select 1 from pizhy.users where google_sub = 'kid'")).length, 0);
    same((await call('POST', 'sign-up', { ticket: t + 'x', birth: '1990-01-01', name: 'budak' })).status, 401); same((await up('2008-12-01', undefined)).status, 200); const r = await up('2008-12-01'); same(r.body.user.name, 'budak');
    const [u] = await db.query("select * from pizhy.users where google_sub = 'kid'"); assert.ok(!/2013|secret@|Real Name/.test(JSON.stringify(u)), 'no date, email or Google name is kept');
  });
  await test('names are checked and used once, in any letter case', async () => {
    await join('kaki_pancing'); const s = async n => { const t = (await call('POST', 'sign-in', { token: g.token('n' + n, 'n'), nonce: 'n' })).body.ticket; return (await call('POST', 'sign-up', { ticket: t, birth: '1990-01-01', name: n })).body.error };
    same([await s('KAKI_Pancing'), await s('ab'), await s('a b c'), await s('x'.repeat(21))], ['name_taken', 'bad_name', 'bad_name', 'bad_name']);
    const u = await join('nama2'); same((await u.call('POST', 'name', { name: 'Kaki_Pancing' })).body.error, 'name_taken'); same((await u.call('POST', 'name', { name: 'nama3' })).body.name, 'nama3');
  });
  await test('a catch, its photo and coins come back on another phone', async () => {
    const u = await join('dua_telefon'), c = fish(3, { kg: 2.5, bait: 'prawn', notes: 'x' }); let r = await u.sync(add(c)); same([r.results[0].coins, r.progress.coins], [20, 20]);
    same((await u.call('PUT', 'photos/' + c.id, jpg(4))).status, 400); same((await u.call('PUT', 'photos/' + c.id, jpg(3))).status, 200);
    const again = (await call('POST', 'sign-in', { token: g.token(u.sub, 'n'), nonce: 'n' })).body; same(again.user.name, 'dua_telefon'); r = (await call('POST', 'sync', { since: 0, actions: [] }, again.key)).body; same([r.catches.length, r.catches[0].kg, r.catches[0].caught_at, r.catches[0].has_photo, r.progress.coins], [1, 2.5, clock, true, 20]);
    same((await call('GET', 'photos/' + c.id, null, again.key)).body, jpg(3)); const x = await join('orang_lain'); same((await x.call('GET', 'photos/' + c.id)).status, 404); same((await call('GET', 'photos/' + c.id)).status, 401); same((await x.sync()).catches, []);
  });
  await test('the same request sent twice counts once', async () => {
    const u = await join('dua_kali'), body = { since: 0, actions: [{ id: id(), at: clock, ...add(fish()) }] }, [x, y] = await Promise.all([1, 2].map(() => u.call('POST', 'sync', body))); same([x.body.progress.coins, y.body.progress.coins, x.body.results, x.body.catches.length], [20, 20, y.body.results, 1]);
  });
  await test('the app cannot give itself coins, items or a verified catch', async () => {
    const u = await join('penipu'); let r = await u.sync({ ...add(fish(1, { fish: 'toman', cm: 90, photo_check: 'matched', verified: true })), coins: 9999, progress: { coins: 9999 } }, { kind: 'badges' }); same([r.progress.coins, r.progress.badges, r.catches[0].photo_check], [40, ['first'], 'waiting']);
    const look = { wall: 'brick', floor: 'cement', stand: 'table', tank: 'standard', light: 'soft', window: '', picture: '', lamp: '', corner: '', rug: '', inside: ['weed'] };
    r = await u.sync({ kind: 'look', look }, { kind: 'buy', items: ['wall:brick'], look }, { kind: 'buy', items: ['wall:kelong'], look }, { kind: 'buy', items: ['inside:marbles'], look }, { kind: 'token' }, { kind: 'turn' }, { kind: 'open' }, { kind: 'swap', prize: 'anchor' }, { kind: 'coins' }, add(fish(1, { fish: '__proto__' })), add(fish(1, { cm: 0 }))); same(r.results.map(x => x.error), ['not_owned', 'too_few_coins', 'not_for_sale', 'not_for_sale', 'no_token', 'no_token', 'no_capsule', 'cannot_swap', 'unknown_action', 'bad_catch', 'bad_catch']); same([r.progress.coins, r.look, r.progress.owned], [40, null, []]);
  });
  await test('buying takes the coins once and keeps the item', async () => {
    const u = await join('pembeli'); for (let i = 0; i < 4; i++) await u.sync(add(fish(i))); const look = { wall: 'paint', floor: 'cement', stand: 'table', tank: 'standard', light: 'soft', window: '', picture: '', lamp: '', corner: '', rug: 'round', inside: [], spots: {} }, r = await u.sync({ kind: 'buy', items: ['rug:round'], look }, { kind: 'buy', items: ['rug:round'], look }); same([r.progress.coins, r.progress.owned, r.look.rug, r.results[1].error], [0, ['rug:round'], 'round', 'not_for_sale']);
  });
  await test('5 paid catches a day, 10 fish in the tank, and changing the phone clock does not help', async () => {
    const u = await join('rajin'), l = [...Array(11)].map((_, i) => add(fish(i))); let r = await u.sync(...l); same([r.progress.coins, r.catches.filter(c => c.in_tank).length, r.catches.length], [100, 10, 11]);
    const one = r.catches.find(c => c.in_tank), out = r.catches.find(c => !c.in_tank); r = await u.sync({ kind: 'catch', rows: [{ ...out, in_tank: true }, { ...one, in_tank: false }] }); same(r.catches.map(c => [c.id === out.id, c.in_tank]).sort(), [[false, false], [true, true]]);
    r = await u.sync({ ...add(fish()), at: clock - DAY }, { ...add(fish()), at: clock }, { ...add(fish()), at: clock + DAY }, { ...add(fish()), at: clock - DAY }); same(r.progress.coins, 100);
  });
  await test('care with no signal counts on the day it was done; two weeks of care give 14 + 4 tokens', async () => {
    const u = await join('tanpa_isyarat'), start = clock; let r = await u.sync(add(fish()), { kind: 'feed' }); same([r.progress.coins, r.progress.tokens, r.progress.streak], [20, 1, 1]);
    clock = start + 3 * DAY - 3600000; r = await u.sync(...[1, 2].flatMap(d => [{ kind: 'clean', at: start + d * DAY }, { kind: 'feed', at: start + d * DAY }]), { kind: 'feed', at: start + DAY }); same([r.progress.streak, r.progress.tokens, r.progress.coins], [3, 3, 20]);
    for (let d = 3; d < 14; d++) { clock = start + d * DAY; r = await u.sync({ kind: 'clean' }, { kind: 'feed' }) } same([r.progress.streak, r.progress.tokens], [14, 18]); r = await u.sync({ kind: 'badges' }, { kind: 'badges' }); same([r.results.map(x => x.badges), r.progress.coins], [[['first', 'days7'], []], 40]);
    clock += 5 * DAY; r = await u.sync({ kind: 'clean' }, { kind: 'feed' }); same(r.progress.streak, 15);
    // the machine
    for (let i = 0; i < 18; i++) { r = await u.sync({ kind: 'token' }, { kind: 'turn' }, { kind: 'open' }); same(r.results[1].prize, r.results[2].prize) } same([r.progress.tokens, r.progress.won.length + r.progress.repeats, r.progress.capsule], [1, 18, 'none']); clock = start;
  });
  await test('Premium: 300 coins each month, items of the season, 30 fish, and a gentle end', async () => {
    const start = clock; clock = Date.UTC(2027, 0, 31, 4); const u = await join('ahli'), look = { wall: 'kelong', floor: 'cement', stand: 'table', tank: 'arch', light: 'aurora', window: '', picture: 'lion', lamp: '', corner: 'limau', rug: '', inside: [], spots: {} };
    let r = await u.sync({ kind: 'premium' }, { kind: 'premium', months: 12, premium: true }, { kind: 'look', look }); same([r.results[0].coins, r.results[1].coins, r.results[2].error, r.progress.premium, r.progress.coins], [0, 0, 'not_owned', false, 0]);
    assert.match(await givePremium(db, 'AHLI', 2, clock), /until 2027-03-31T04/); await assert.rejects(givePremium(db, 'tiada', 1, clock)); await assert.rejects(givePremium(db, 'ahli', 0, clock));
    r = await u.sync({ kind: 'premium' }, { kind: 'premium' }, { kind: 'look', look }); same([r.progress.premium, r.progress.coins, r.results[0].items.sort(), r.results[1], r.look.tank, r.look.corner], [true, 300, ['corner:limau', 'picture:lion'], { ok: true, coins: 0, items: [] }, 'arch', 'limau']);
    r = await u.sync(...[...Array(31)].map((_, i) => add(fish(i)))); same(r.catches.filter(c => c.in_tank).length, 30); const out = r.catches.find(c => !c.in_tank), one = r.catches.find(c => c.in_tank);
    clock = Date.UTC(2027, 1, 28, 3, 59); r = await u.sync({ kind: 'premium' }); same(r.results[0].coins, 0); // the 31st becomes 28 February, at the same time of day; Hari Raya began on the 17th
    same(r.results[0].items.sort(), ['picture:ketupat', 'window:kampung']); clock += 60000; r = await u.sync({ kind: 'premium' }); same(r.results[0].coins, 300);
    clock = Date.UTC(2027, 2, 31, 4); r = await u.sync(); same([r.progress.premium, r.look.wall, r.look.tank, r.look.light, r.look.picture, r.look.corner], [false, 'paint', 'standard', 'soft', 'lion', 'limau']);
    r = await u.sync({ kind: 'premium' }, { kind: 'look', look }, { kind: 'catch', rows: [{ ...out, in_tank: true }, { ...one, in_tank: false }] }, add(fish(40))); same([r.results[0].coins, r.look.wall, r.look.picture], [0, 'paint', 'lion']); same(r.catches.map(c => c.in_tank).sort(), [false, false, true]); // a swap still works, a new one waits in the collection
    await givePremium(db, 'ahli', 1, clock = Date.UTC(2027, 5, 1)); await givePremium(db, 'ahli', 12, clock); clock = Date.UTC(2027, 10, 20); r = await u.sync({ kind: 'premium' }); same([r.results[0].coins, r.results[0].items.length], [1800, 6]); // away for months: nothing is lost
    clock = start;
  });
  await test('deleting a catch removes its photo and stays deleted', async () => {
    const u = await join('buang'), c = fish(5); await u.sync(add(c)); await u.call('PUT', 'photos/' + c.id, jpg(5)); same(stored(u.user.id), 1); let r = await u.sync({ kind: 'delete', catch: c.id }); same(r.catches, [{ id: c.id, deleted: true }]); await a.idle(); same(stored(u.user.id), 0); r = await u.sync(add({ ...c, cm: 60 })); same(r.catches, []); same((await u.call('GET', 'photos/' + c.id)).status, 404);
  });
  await test('a phone that is ahead of a restored backup gets everything', async () => { const u = await join('sandaran'); await u.sync(add(fish())); same((await u.call('POST', 'sync', { since: 999, actions: [] })).body.catches.length, 1) });
  await test('catches from before the account give no coins', async () => { const u = await join('lama'), r = await u.sync({ ...add(fish()), old: true }); same([r.progress.coins, r.catches.length], [0, 1]) });
  await test('signing out ends that phone only; deleting the account removes everything', async () => {
    const u = await join('padam'), c = fish(6); await u.sync(add(c)); await u.call('PUT', 'photos/' + c.id, jpg(6)); const two = (await call('POST', 'sign-in', { token: g.token(u.sub, 'n'), nonce: 'n' })).body.key; await call('POST', 'sign-out', {}, two); same([(await call('POST', 'sync', {}, two)).status, (await u.call('POST', 'sync', {})).status], [401, 200]);
    same((await u.call('POST', 'delete-account', {})).status, 400); same((await u.call('POST', 'delete-account', { sure: true })).status, 200); await a.idle(); same([(await u.call('POST', 'sync', {})).status, stored(u.user.id)], [401, 0]); for (const t of ['users where id', 'catches where user_id', 'sessions where user_id', 'done where user_id']) same((await db.query(`select 1 from pizhy.${t} = $1`, [u.user.id])).length, 0, t);
    assert.ok((await call('POST', 'sign-in', { token: g.token(u.sub, 'n'), nonce: 'n' })).body.ticket, 'starts again as new');
  });
  await test('strange, huge and too many requests are refused', async () => {
    const u = await join('pelik'); same([(await u.call('POST', 'sync', { actions: [1] })).status, (await u.call('POST', 'sync', { actions: 'x' })).status, (await u.call('GET', 'nothing')).status, (await u.call('GET', 'photos/../../x')).status, (await u.call('POST', 'sync', Buffer.from('{'))).status], [400, 400, 404, 404, 400]);
    const c = fish(); await u.sync(add(c)); assert.ok([413, 'closed'].includes(await u.call('PUT', 'photos/' + c.id, Buffer.alloc(5e6)).then(r => r.status, () => 'closed')));
    who = 200; let s; for (let i = 0; i < 45; i++) s = (await call('GET', 'config')).status; same(s, 429);
  });
  a.server.close(); a.server.closeAllConnections(); await db.close();
}

const photos = fs.mkdtempSync(path.join(os.tmpdir(), 'pizhy-photos-')), st = await fakeStorage(), n = rules.fresh({ sinceRare: 14, capsule: 'tokenIn' });
try {
  // chances, on 20,000 capsules
  const seen = {}; for (let i = 0; i < 20000; i++) { const p = rules.fresh({ capsule: 'tokenIn' }); rules.turn(p); const l = rules.game.items.find(x => x.level && x.id === p.capsulePrize).level; seen[l] = (seen[l] ?? 0) + 1 } for (const [l, c] of Object.entries(rules.game.rules.chance)) assert.ok(Math.abs(seen[l] / 200 - c) < 1.8, `${l}: ${seen[l] / 200}%`);
  rules.turn(n); assert.ok(['epic', 'legend'].includes(rules.game.items.find(x => x.level && x.id === n.capsulePrize).level)); console.log('ok  prize chances, and an Epic or better in 15');
  await Promise.all([
    checks('postgres', { BACKEND: 'postgres', DATABASE_URL: await pgl.database('own'), PHOTO_DIR: photos }, u => { try { return fs.readdirSync(path.join(photos, u)).length } catch { return 0 } }),
    checks('supabase', { BACKEND: 'supabase', DATABASE_URL: await pgl.database('supa'), SUPABASE_URL: st.url, SUPABASE_SECRET_KEY: st.key, SUPABASE_CA_FILE: pgl.cert }, u => [...st.files.keys()].filter(k => k.includes(u)).length),
  ]);
  await assert.rejects(openBackend({ BACKEND: 'other' }), /postgres or supabase/);
} catch (e) { bad++; console.error(e) } finally { g.stop(); st.stop(); await pgl.stop(); fs.rmSync(photos, { recursive: true, force: true }) }
console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);
