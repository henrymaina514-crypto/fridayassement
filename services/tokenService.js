const crypto = require('node:crypto');

const TOKEN_TTL_SECONDS = 60 * 60;

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    const error = new Error('Authentication is not configured. Set JWT_SECRET to a random secret of at least 32 characters.');
    error.status = 503;
    throw error;
  }
  return secret;
}

function signToken(user) {
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({ sub: String(user.id), email: user.email, iat: now, exp: now + TOKEN_TTL_SECONDS })).toString('base64url');
  const content = `${header}.${payload}`;
  const signature = crypto.createHmac('sha256', getSecret()).update(content).digest('base64url');
  return `${content}.${signature}`;
}

function verifyToken(token) {
  const secret = getSecret();
  if (typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  let header;
  let payload;
  try {
    header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  } catch {
    return null;
  }
  if (!header || header.alg !== 'HS256' || !payload || typeof payload.sub !== 'string' || !/^\d+$/.test(payload.sub)) return null;

  const expected = crypto.createHmac('sha256', secret).update(`${parts[0]}.${parts[1]}`).digest();
  let supplied;
  try { supplied = Buffer.from(parts[2], 'base64url'); } catch { return null; }
  if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) return null;

  const now = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(payload.exp) || payload.exp <= now) return null;
  return { userId: Number(payload.sub), email: payload.email };
}

module.exports = { signToken, verifyToken, TOKEN_TTL_SECONDS };
