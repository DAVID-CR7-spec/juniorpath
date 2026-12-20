const { z } = require('zod');
const { asyncHandler } = require('../utils/asyncHandler');
const profileService = require('../services/profileService');

const candidateSchema = z.object({
  tituloProfesional: z.string().trim().min(1).max(120),
  stackPrincipal: z.string().trim().min(1).max(150),
  urlGithub: z.string().trim().max(255).url().optional().or(z.literal('')),
  urlPortafolio: z.string().trim().max(255).url().optional().or(z.literal('')),
});

const orgSchema = z.object({
  razonSocial: z.string().trim().min(1).max(150),
  nitIdentificacion: z.string().trim().min(1).max(40),
  sector: z.string().trim().max(100).optional().or(z.literal('')),
});

function schemaForRole(rol) {
  if (rol === 'Candidato') return candidateSchema;
  if (rol === 'Empresa_B2B' || rol === 'Entidad_B2G') return orgSchema;
  return null;
}

const getMe = asyncHandler(async (req, res) => {
  const profile = await profileService.getMyProfile(req.user);
  res.json({ profile });
});

const updateMe = asyncHandler(async (req, res) => {
  const schema = schemaForRole(req.user.rol);
  if (!schema) {
    return res.status(400).json({ error: 'Este rol no tiene perfil editable en este corte.' });
  }

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Datos inválidos.', details: parsed.error.flatten() });
  }

  const profile = await profileService.updateMyProfile(req.user, parsed.data);
  res.json({ profile });
});

module.exports = { getMe, updateMe };
