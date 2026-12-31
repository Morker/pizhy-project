// A complete Pizhy server on this computer with a throwaway database and a stand-in for Google. For trying the app; nothing is kept.
// Run: node test/dev.js [port]. A test token: http://127.0.0.1:<port + 1>/?sub=someone&nonce=...
// Give Premium: http://127.0.0.1:<port + 1>/?premium=<name>&months=1
// With GOOGLE_CLIENT_ID=... it uses the real Google sign-in instead, and stays on for 8 hours.
import fs from 'node:fs';
import { createServer } from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { api } from '../src/api.js';
import { openBackend } from '../src/backend.js';
import { googleCheck } from '../src/google.js';
import { givePremium } from '../src/premium.js';
import { fakeGoogle, localPostgres } from './local.js';

const port = +(process.argv[2] || 5190), pgl = await localPostgres(), g = await fakeGoogle(), photos = fs.mkdtempSync(path.join(os.tmpdir(), 'pizhy-photos-'));
const db = await openBackend({ BACKEND: 'postgres', DATABASE_URL: await pgl.database('dev'), PHOTO_DIR: photos }), real = process.env.GOOGLE_CLIENT_ID, a = api({ db, google: googleCheck(real ? { clientIds: [real] } : { clientIds: [g.clientId], keysUrl: g.keysUrl }), secret: 'only-for-trying-on-this-computer-0123456789', clientId: real || g.clientId });
a.server.listen(port, '127.0.0.1');
const t = createServer(async (q, r) => { const u = new URL(q.url, 'http://x').searchParams, who = u.get('premium'); if (who) return r.end(await givePremium(db, who, Number(u.get('months'))).catch(e => 'failed: ' + e.message)); r.writeHead(200, { 'access-control-allow-origin': '*' }).end(g.token(u.get('sub'), u.get('nonce'))) }).listen(port + 1, '127.0.0.1', () => console.log('ready'));
let going; const stop = () => going ??= (async () => { a.server.close(); a.server.closeAllConnections(); t.close(); g.stop(); await db.close(); await pgl.stop(); fs.rmSync(photos, { recursive: true, force: true }); process.exit(0) })();
for (const s of ['SIGINT', 'SIGTERM', 'disconnect']) process.on(s, stop); setTimeout(stop, (real ? 480 : 30) * 60000).unref();
