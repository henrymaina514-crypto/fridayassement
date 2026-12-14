const crypto = require('node:crypto');
const { promisify } = require('node:util');
const db = require('../config/database');
const { signToken, TOKEN_TTL_SECONDS } = require('../services/tokenService');

const scrypt = promisify(crypto.scrypt);

function validateCredentials(body, includeName = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { error: 'JSON object body is required' };
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (email.length > 254 || !/^\S+@\S+\.\S+$/.test(email)) return { error: 'A valid email is required' };
  if (typeof body.password !== 'string' || body.password.length < 8 || body.password.length > 1024) {
    return { error: 'Password must be between 8 and 1024 characters' };
  }
  if (includeName && (typeof body.name !== 'string' || !body.name.trim() || body.name.trim().length > 120)) {
    return { error: 'Name must be a nonempty string of at most 120 characters' };
  }
  return { email, password: body.password, name: includeName ? body.name.trim() : undefined };
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const derived = await scrypt(password, salt, 64);
  return `${salt.toString('base64url')}:${derived.toString('base64url')}`;
}

async function passwordMatches(password, storedHash) {
  if (typeof storedHash !== 'string') return false;
  const [saltText, hashText, ...extra] = storedHash.split(':');
  if (!saltText || !hashText || extra.length) return false;
  try {
    const salt = Buffer.from(saltText, 'base64url');
    const expected = Buffer.from(hashText, 'base64url');
    if (!salt.length || expected.length !== 64) return false;
    const actual = await scrypt(password, salt, expected.length);
    return crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

exports.register = async (req, res) => {
  const values = validateCredentials(req.body, true);
  if (values.error) return res.status(400).json({ error: values.error });
  const passwordHash = await hashPassword(values.password);
  const { rows } = await db.query(
    'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email',
    [values.name, values.email, passwordHash]
  );
  const user = rows[0];
  return res.status(201).json({ user, token: signToken(user), tokenType: 'Bearer', expiresIn: TOKEN_TTL_SECONDS });
};

exports.login = async (req, res) => {
  const values = validateCredentials(req.body);
  if (values.error) return res.status(400).json({ error: values.error });
  const { rows } = await db.query('SELECT id, name, email, password_hash FROM users WHERE email = $1', [values.email]);
  const user = rows[0];
  if (!user || !(await passwordMatches(values.password, user.password_hash))) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  return res.json({ user: publicUser(user), token: signToken(user), tokenType: 'Bearer', expiresIn: TOKEN_TTL_SECONDS });
};
