// Gives Premium to someone by hand, until payments exist. Run in the server's folder:
//   node src/premium.js <name> <months>    more months      node src/premium.js <name>    only look
import { openBackend } from './backend.js';
import * as rules from './rules.js';

export async function givePremium(db, name, months, t = Date.now()) {
  return db.tx(async q => {
    const [u] = await q('select id, name, progress, look from pizhy.users where lower(name) = lower($1) for update', [name]); if (!u) throw Error(`nobody is called ${name}`);
    u.progress = rules.fresh(u.progress);
    if (months != null) { rules.addPremium(u.progress, months, t); await q('update pizhy.users set progress = $2 where id = $1', [u.id, u.progress]) }
    const p = u.progress; return p.premiumUntil == null || t >= p.premiumUntil ? `${u.name}: no Premium` : `${u.name}: Premium until ${new Date(p.premiumUntil).toISOString()}`;
  });
}

if (process.argv[1]?.replaceAll('\\', '/').endsWith('src/premium.js')) {
  try { process.loadEnvFile(new URL('../.env', import.meta.url)) } catch (e) { if (e.code !== 'ENOENT') throw e }
  const [name, months] = process.argv.slice(2); if (!name) throw Error('give a name');
  const db = await openBackend(); try { console.log(await givePremium(db, name, months == null ? null : Number(months))) } finally { await db.close() }
}
