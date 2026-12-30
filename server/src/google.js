// Checks that a sign-in really comes from Google and was made for Pizhy. No Google name, photo or email is read.
import { createPublicKey, verify } from 'node:crypto';

export function googleCheck({ clientIds, keysUrl = 'https://www.googleapis.com/oauth2/v3/certs' }) {
  let keys = new Map(), until = 0, asked = 0;
  async function keyFor(kid) {
    if ((!keys.has(kid) || Date.now() > until) && Date.now() - asked > 5000) {
      asked = Date.now(); const r = await fetch(keysUrl, { signal: AbortSignal.timeout(10000) }); if (!r.ok) throw Error('Google keys: ' + r.status);
      keys = new Map((await r.json()).keys.map(k => [k.kid, createPublicKey({ key: k, format: 'jwk' })]));
      until = Date.now() + 1000 * Math.min(86400, +(/max-age=(\d+)/.exec(r.headers.get('cache-control') || '')?.[1] || 3600));
    }
    return keys.get(kid);
  }
  /** Google's lasting number for this person, or null when the token is not good. */
  return async (token, nonce) => {
    const p = String(token).split('.'); if (p.length !== 3) return null;
    let head, body; try { [head, body] = p.slice(0, 2).map(x => JSON.parse(Buffer.from(x, 'base64url'))) } catch { return null }
    if (head?.alg !== 'RS256' || !body) return null;
    const key = await keyFor(head.kid); if (!key || !verify('RSA-SHA256', Buffer.from(p[0] + '.' + p[1]), key, Buffer.from(p[2], 'base64url'))) return null;
    const now = Date.now() / 1000;
    if (!['https://accounts.google.com', 'accounts.google.com'].includes(body.iss) || !clientIds.includes(body.aud) || !(body.exp > now - 30) || body.iat > now + 300 || !nonce || body.nonce !== nonce || typeof body.sub !== 'string' || !body.sub) return null;
    return body.sub;
  };
}
