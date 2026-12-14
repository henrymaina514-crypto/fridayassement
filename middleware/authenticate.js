const { verifyToken } = require('../services/tokenService');

module.exports = (req, res, next) => {
  const authorization = req.get('authorization') || '';
  const match = /^Bearer\s+(\S+)$/i.exec(authorization);
  if (!match) return res.status(401).json({ error: 'Bearer token required' });

  try {
    const identity = verifyToken(match[1]);
    if (!identity) return res.status(401).json({ error: 'Invalid or expired token' });
    req.auth = identity;
    return next();
  } catch (error) {
    if (error.status === 503) return res.status(503).json({ error: error.message });
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};
