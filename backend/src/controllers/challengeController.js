const { z } = require('zod');
const { asyncHandler } = require('../utils/asyncHandler');
const challengeService = require('../services/challengeService');

const challengeSchema = z.object({
  titulo: z.string().trim().min(1).max(150),
  descripcion: z.string().trim().min(1),
  lenguajeObjetivo: z.string().trim().min(1).max(50),
  nivelDificultad: z.enum(['Basico', 'Intermedio', 'Avanzado']).default('Basico'),
  puntajeMinimo: z.number().min(0).max(100).default(70),
});

const listChallenges = asyncHandler(async (req, res) => {
  const challenges = await challengeService.getChallenges(req.user);
  res.json({ challenges });
});

const getChallenge = asyncHandler(async (req, res) => {
  const challenge = await challengeService.getChallengeById(req.params.id, req.user);
  res.json({ challenge });
});

const createChallenge = asyncHandler(async (req, res) => {
  const parsed = challengeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Datos de reto inválidos.', details: parsed.error.flatten() });
  }
  const challenge = await challengeService.createChallenge(req.user, parsed.data);
  res.status(201).json({ challenge });
});

const updateChallenge = asyncHandler(async (req, res) => {
  const parsed = challengeSchema.partial().extend({
    estado: z.enum(['Activo', 'Inactivo']).optional(),
  }).safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ error: 'Datos de actualización inválidos.', details: parsed.error.flatten() });
  }

  const challenge = await challengeService.updateChallenge(req.user, req.params.id, parsed.data);
  res.json({ challenge });
});

const deleteChallenge = asyncHandler(async (req, res) => {
  const result = await challengeService.deleteChallenge(req.user, req.params.id);
  res.json(result);
});

module.exports = {
  listChallenges,
  getChallenge,
  createChallenge,
  updateChallenge,
  deleteChallenge,
};
