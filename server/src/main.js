// Starts the Pizhy server. Settings come from the environment, or from the file .env next to package.json (see .env.example).
import { api } from './api.js';
import { openBackend } from './backend.js';
import { googleCheck } from './google.js';

try { process.loadEnvFile(new URL('../.env', import.meta.url)) } catch (e) { if (e.code !== 'ENOENT') throw e }
const e = process.env, clientIds = (e.GOOGLE_CLIENT_ID || '').split(',').map(s => s.trim()).filter(Boolean);
if (!clientIds.length) throw Error('GOOGLE_CLIENT_ID is missing in the settings');
const db = await openBackend(), a = api({ db, google: googleCheck({ clientIds, keysUrl: e.GOOGLE_KEYS_URL || undefined }), secret: e.SERVER_SECRET, clientId: clientIds[0] });
await a.tidy(); setInterval(() => a.tidy().catch(x => console.error('tidy:', x.message)), 3600000).unref();
// only this computer can reach it; nginx passes /api on
a.server.listen(+(e.PORT || 5190), e.HOST || '127.0.0.1', () => console.log(`Pizhy server on port ${a.server.address().port}, database: ${e.BACKEND}`));
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { a.server.close(async () => { await db.close(); process.exit(0) }); a.server.closeIdleConnections() });
