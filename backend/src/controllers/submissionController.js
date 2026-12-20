const { z } = require('zod');
const { asyncHandler } = require('../utils/asyncHandler');
const submissionService = require('../services/submissionService');

const createSchema = z.object({
  idReto: z.number().int().positive(),
  codigoFuente: z.string().trim().min(1).max(200000),
});

const updateSchema = z.object({
  estado: z.enum(['Pendiente', 'Aprobado', 'Reprobado']),
  puntaje: z.number().min(0).max(100),
  analisisIa: z.string().max(5000).optional().nullable(),
});

const createSubmission = asyncHandler(async (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Datos de envío inválidos.', details: parsed.error.flatten() });
  }
  const submission = await submissionService.createSubmission(req.user, parsed.data);
  res.status(201).json({ submission });
});

function parseFilters(req) {
  const estado = req.query.estado ? String(req.query.estado).trim() : undefined;
  const idReto = req.query.idReto ? String(req.query.idReto).trim() : undefined;
  return { estado, idReto };
}

const listMySubmissions = asyncHandler(async (req, res) => {
  const submissions = await submissionService.listMySubmissions(req.user, parseFilters(req));
  res.json({ submissions });
});

const listOrgSubmissions = asyncHandler(async (req, res) => {
  const submissions = await submissionService.listSubmissionsForOrg(req.user, parseFilters(req));
  res.json({ submissions });
});

const updateOrgSubmission = asyncHandler(async (req, res) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Datos de actualización inválidos.', details: parsed.error.flatten() });
  }
  const submission = await submissionService.updateSubmissionForOrg(req.user, req.params.id, parsed.data);
  res.json({ submission });
});

module.exports = { createSubmission, listMySubmissions, listOrgSubmissions, updateOrgSubmission };