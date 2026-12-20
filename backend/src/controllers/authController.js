const { z } = require('zod');
const { env } = require('../config/env');
const { asyncHandler } = require('../utils/asyncHandler');
const authService = require('../services/authService');
const { COOKIE_NAME } = require('../middlewares/auth');

const registerSchema = z.object({
  nombreCompleto: z.string().trim().min(3).max(120),
  correo: z.string().trim().email().max(120).transform((v) => v.toLowerCase()),
  password: z.string().min(8).max(72),
  rol: z.enum(['Candidato', 'Empresa_B2B', 'Entidad_B2G']).optional(),
});

const loginSchema = z.object({
  correo: z.string().trim().email().transform((v) => v.toLowerCase()),
  password: z.string().min(1).max(72),
});

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: 8 * 60 * 60 * 1000,
    path: '/',
  };
}

const register = asyncHandler(async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Datos inválidos.', details: parsed.error.flatten() });
  }
  const { user, token } = await authService.register(parsed.data);
  res.cookie(COOKIE_NAME, token, cookieOptions());
  res.status(201).json({ user });
});

const login = asyncHandler(async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Datos inválidos.', details: parsed.error.flatten() });
  }
  const { user, token } = await authService.login(parsed.data);
  res.cookie(COOKIE_NAME, token, cookieOptions());
  res.json({ user });
});

const logout = asyncHandler(async (req, res) => {
  const { maxAge, ...clearOpts } = cookieOptions();
  res.clearCookie(COOKIE_NAME, clearOpts);
  res.status(204).send();
});

const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

module.exports = { register, login, logout, me };
