const jwt = require('jsonwebtoken');
const env = require('../config/env');

function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice('Bearer '.length) : null;
  if (!token) return res.status(401).json({ message: 'Missing token' });

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    req.user = payload; // { workerId, role, email }
    return next();
  } catch (e) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

function optionalAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice('Bearer '.length) : null;
  if (!token) return next();
  try {
    req.user = jwt.verify(token, env.JWT_SECRET);
  } catch {
    // ignore
  }
  next();
}

module.exports = {
  authRequired,
  optionalAuth
};

