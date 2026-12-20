const jwt = require('jsonwebtoken');
const { env } = require('../config/env');
const { findById } = require('../services/authService');

const COOKIE_NAME = 'jp_token';

function getTokenFromRequest(req) {
  const cookieToken = req.cookies && req.cookies[COOKIE_NAME];
  if (cookieToken) return cookieToken;
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.slice(7);
  return null;
}

async function requireAuth(req, res, next) {
  try {
    const token = getTokenFromRequest(req);
    if (!token) return res.status(401).json({ error: 'No autenticado.' });

    let payload;
    try {
      payload = jwt.verify(token, env.jwt.secret);
    } catch {
      return res.status(401).json({ error: 'Sesión inválida o expirada.' });
    }

    const user = await findById(payload.sub);
    if (!user || !user.estado) {
      return res.status(401).json({ error: 'Sesión inválida.' });
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'No autenticado.' });
    if (!roles.includes(req.user.rol)) {
      return res.status(403).json({ error: 'No tienes permisos para esta acción.' });
    }
    next();
  };
}

module.exports = { requireAuth, requireRole, COOKIE_NAME, getTokenFromRequest };
