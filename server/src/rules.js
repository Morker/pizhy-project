// The coin, care and prize rules, the same as app/lib/data/progress.dart. Numbers and items come from game.json.
import { randomInt } from 'node:crypto';
import { readFileSync } from 'node:fs';

export const game = JSON.parse(readFileSync(new URL('game.json', import.meta.url), 'utf8'));
const R = game.rules, items = new Map(game.items.map(i => [`${i.group}:${i.id}`, i])), prizes = game.items.filter(i => i.level), groups = [...new Set(game.items.map(i => i.group))];
const DAY = 86400000;

/** Something the user may not do now. [message] is a short code for the app. */
export class No extends Error {}
export const no = code => { throw new No(code) };
/** Number of the day. It changes at midnight in Malaysia. */
export const dayOf = ms => Math.floor((ms + 8 * 3600000) / DAY);

export const fresh = p => ({ coins: 0, tokens: 0, streak: 0, owned: [], won: [], repeats: 0, sinceRare: 0, capsule: 'none', capsulePrize: '', startDay: null, cleanDay: null, fedDay: null, doneDay: null, catchDay: null, catchesPaid: 0, badges: [], lastDay: 0, ...p });

const owns = (p, i) => !i.id || (i.level ? p.won.includes(i.id) : (!i.price && !i.premium) || p.owned.includes(`${i.group}:${i.id}`));
const cleanDue = (p, d) => { const from = p.cleanDay ?? p.startDay; return from != null && d > from };
const feedDue = (p, d) => p.fedDay == null || p.fedDay < d;
const streakNow = (p, d) => (p.doneDay != null && d - p.doneDay - 1 > R.waits ? Math.floor(p.streak / 7) * 7 : p.streak);
function finishDay(p, d) {
  if ((p.doneDay != null && p.doneDay >= d) || cleanDue(p, d) || feedDue(p, d)) return 0;
  p.streak = streakNow(p, d) + 1; p.doneDay = d;
  const n = R.daily + (p.streak % 7 ? 0 : R.weekly); p.tokens += n; return n;
}

/** A room with only known, owned items in it. */
export function checkLook(p, v) {
  if (!v || typeof v !== 'object') no('bad_look');
  const out = { lampOn: v.lampOn !== false, inside: [], spots: {} };
  for (const g of groups) {
    for (const id of g === 'inside' ? [].concat(v.inside ?? []) : [v[g]]) {
      const i = items.get(`${g}:${id}`); if (!i) no('bad_look'); if (!owns(p, i)) no('not_owned');
      if (g === 'inside') { if (!out.inside.includes(id)) out.inside.push(id) } else out[g] = id;
    }
  }
  for (const [id, l] of Object.entries(v.spots ?? {})) {
    if (!items.has('inside:' + id) || !Array.isArray(l) || l.length > 12 || !l.every(s => Array.isArray(s) && s.length === 3 && s.every(n => Number.isFinite(n) && Math.abs(n) < 5000))) no('bad_look');
    out.spots[id] = l;
  }
  return out;
}

export function payCatch(p, d) {
  p.startDay ??= d;
  if (p.catchDay !== d) { p.catchDay = d; p.catchesPaid = 0 }
  if (p.catchesPaid >= R.catchesADay) return 0;
  p.catchesPaid++; p.coins += R.catchCoins; return R.catchCoins;
}
export function feed(p, d) {
  if (!feedDue(p, d)) return { coins: 0, tokens: 0, streak: streakNow(p, d) };
  p.fedDay = d; p.coins += R.feedCoins; const tokens = finishDay(p, d); return { coins: R.feedCoins, tokens, streak: streakNow(p, d) };
}
export function clean(p, d) {
  if (!cleanDue(p, d)) return { coins: 0, tokens: 0, streak: streakNow(p, d) };
  p.cleanDay = d; const tokens = finishDay(p, d); return { coins: 0, tokens, streak: streakNow(p, d) };
}
export function buy(p, keys) {
  if (!Array.isArray(keys) || !keys.length || new Set(keys).size !== keys.length) no('not_for_sale');
  const l = keys.map(k => items.get(k)); if (l.some(i => !i || i.price <= 0 || i.premium || i.level || owns(p, i))) no('not_for_sale');
  const sum = l.reduce((s, i) => s + i.price, 0); if (sum > p.coins) no('too_few_coins');
  p.coins -= sum; p.owned.push(...keys);
}
export function putToken(p) {
  if (p.capsule !== 'none' || p.tokens < 1 || prizes.every(i => p.won.includes(i.id))) no('no_token');
  p.tokens--; p.capsule = 'tokenIn';
}
export function turn(p, chance = n => randomInt(n)) {
  if (p.capsule !== 'tokenIn') no('no_token');
  const lv = p.sinceRare >= R.sure - 1 ? ['epic', 'legend'] : game.levels; let n = chance(lv.reduce((s, l) => s + R.chance[l], 0)); const level = lv.find(l => (n -= R.chance[l]) < 0);
  const l = prizes.filter(i => i.level === level), i = l[chance(l.length)];
  p.capsule = 'out'; p.capsulePrize = i.id; p.sinceRare = level === 'epic' || level === 'legend' ? 0 : p.sinceRare + 1; return { prize: i.id };
}
export function open(p) {
  if (p.capsule !== 'out') no('no_capsule');
  const prize = p.capsulePrize, repeat = p.won.includes(prize); if (repeat) p.repeats++; else p.won.push(prize);
  p.capsule = 'none'; p.capsulePrize = ''; return { prize, repeat };
}
export function swap(p, id) {
  const i = prizes.find(x => x.id === id); if (!i || p.won.includes(id) || p.repeats < R.swap[i.level]) no('cannot_swap');
  p.repeats -= R.swap[i.level]; p.won.push(id);
}
/** Pays every badge that is reached and not paid yet. [l] are the user's catches. */
export function payBadges(p, l) {
  const sure = l.filter(c => c.photo_check === 'matched' && c.from_camera && game.fish[c.fish]), kinds = [...new Set(sure.map(c => c.fish))], n = l.length;
  const have = { first: n, n10: n, n25: n, toman: +kinds.includes('toman'), free5: l.filter(c => c.fate === 'released').length, cm80: Math.max(0, ...sure.map(c => c.cm)), kinds5: kinds.length, sea10: kinds.filter(k => game.fish[k].includes('s')).length };
  const got = Object.entries(game.badges).filter(([id, b]) => have[id] >= b.need && !p.badges.includes(id)).map(([id, b]) => { p.badges.push(id); p.coins += b.coins; return id });
  return { badges: got };
}

const text = (v, max) => { const s = String(v ?? '').replaceAll('\0', ''); return s.slice(0, max) }; // cut, never refused: a catch must not get lost over a long note
const time = (v, now) => (Number.isFinite(v) && v > 0 ? Math.min(v, now + DAY) : no('bad_catch'));
/** A catch as sent by the app, checked. The photo check is never taken from the app. */
export function checkCatch(c, now) {
  if (!c || !/^[0-9a-f]{32}$/.test(c.id) || (c.fish !== 'unknown' && !Object.hasOwn(game.fish, c.fish)) || !Number.isInteger(c.cm) || c.cm < 1 || c.cm > R.maxCm || !/^[0-9a-f]{64}$/.test(c.photo_hash) || !game.see.includes(c.see) || !['', 'kept', 'released'].includes(c.fate)) no('bad_catch');
  if (c.kg != null && !(c.kg > 0 && c.kg <= 1000)) no('bad_catch');
  if (!Number.isInteger(c.tank_place) || Math.abs(c.tank_place) > 1e9) no('bad_catch');
  return { id: c.id, fish: c.fish, cm: c.cm, kg: c.kg ?? null, photo_hash: c.photo_hash, from_camera: !!c.from_camera, caught_at: new Date(time(c.caught_at, now)), added_at: new Date(time(c.added_at, now)), in_tank: !!c.in_tank, tank_place: c.tank_place, bait: text(c.bait, 100), hide_bait: !!c.hide_bait, method: text(c.method, 100), place: text(c.place, 200), see: c.see, fate: c.fate, notes: text(c.notes, 5000) };
}
