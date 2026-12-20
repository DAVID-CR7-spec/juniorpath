const { pool } = require('../config/db');
const { HttpError } = require('../utils/httpError');

async function getCandidateProfileId(userId) {
  const [rows] = await pool.query(
    'SELECT id_perfil FROM perfiles_candidato WHERE id_usuario = ? LIMIT 1',
    [userId]
  );
  if (!rows[0]) {
    throw new HttpError(400, 'Debes completar el perfil de candidato antes de enviar una solución.');
  }
  return rows[0].id_perfil;
}

async function getOrgIdForUser(userId) {
  const [rows] = await pool.query(
    'SELECT id_organizacion FROM organizaciones WHERE id_usuario = ? LIMIT 1',
    [userId]
  );
  if (!rows[0]) {
    throw new HttpError(400, 'Debes completar el perfil de organización para ver envíos de tus retos.');
  }
  return rows[0].id_organizacion;
}

function mapSubmissionRow(row) {
  if (!row) return null;
  return {
    idEnvio: row.id_envio,
    idReto: row.id_reto,
    tituloReto: row.titulo,
    lenguajeObjetivo: row.lenguaje_objetivo,
    idPerfil: row.id_perfil,
    nombreCandidato: row.nombre_completo,
    correoCandidato: row.correo,
    codigoFuente: row.codigo_fuente,
    puntaje: Number(row.puntaje),
    analisisIa: row.analisis_ia,
    estado: row.estado,
    fechaEnvio: row.fecha_envio,
  };
}

async function createSubmission(user, data) {
  if (user.rol !== 'Candidato') {
    throw new HttpError(403, 'Solo los candidatos pueden enviar soluciones.');
  }

  const idPerfil = await getCandidateProfileId(user.id);
  const idReto = Number(data.idReto);
  const codigoFuente = String(data.codigoFuente || '').trim();

  if (!Number.isInteger(idReto) || idReto <= 0) {
    throw new HttpError(400, 'idReto inválido.');
  }
  if (!codigoFuente) {
    throw new HttpError(400, 'El código fuente es obligatorio.');
  }
  if (codigoFuente.length > 200000) {
    throw new HttpError(400, 'El código fuente supera el límite permitido (200000 caracteres).');
  }

  const [retoRows] = await pool.query(
    "SELECT id_reto, estado FROM retos_tecnicos WHERE id_reto = ? LIMIT 1",
    [idReto]
  );
  if (!retoRows[0] || retoRows[0].estado !== 'Activo') {
    throw new HttpError(404, 'Reto no encontrado o no activo.');
  }

  const [result] = await pool.query(
    `INSERT INTO envios_evaluacion (id_reto, id_perfil, codigo_fuente, puntaje, analisis_ia, estado)
     VALUES (?, ?, ?, 0.00, NULL, 'Pendiente')`,
    [idReto, idPerfil, codigoFuente]
  );

  const [rows] = await pool.query(
    `SELECT e.*, r.titulo, r.lenguaje_objetivo, u.nombre_completo, u.correo
     FROM envios_evaluacion e
     JOIN retos_tecnicos r ON r.id_reto = e.id_reto
     JOIN perfiles_candidato pc ON pc.id_perfil = e.id_perfil
     JOIN usuarios u ON u.id_usuario = pc.id_usuario
     WHERE e.id_envio = ?
     LIMIT 1`,
    [result.insertId]
  );

  return mapSubmissionRow(rows[0]);
}

async function listMySubmissions(user, filters = {}) {
  if (user.rol !== 'Candidato') {
    throw new HttpError(403, 'Solo los candidatos pueden ver sus envíos.');
  }
  const idPerfil = await getCandidateProfileId(user.id);

  const where = ['e.id_perfil = ?'];
  const params = [idPerfil];

  if (filters.estado && ['Pendiente', 'Aprobado', 'Reprobado'].includes(filters.estado)) {
    where.push('e.estado = ?');
    params.push(filters.estado);
  }
  if (filters.idReto !== undefined && filters.idReto !== null && filters.idReto !== '') {
    const idReto = Number(filters.idReto);
    if (!Number.isInteger(idReto) || idReto <= 0) {
      throw new HttpError(400, 'idReto de filtro inválido.');
    }
    where.push('e.id_reto = ?');
    params.push(idReto);
  }

  const [rows] = await pool.query(
    `SELECT e.*, r.titulo, r.lenguaje_objetivo, u.nombre_completo, u.correo
     FROM envios_evaluacion e
     JOIN retos_tecnicos r ON r.id_reto = e.id_reto
     JOIN perfiles_candidato pc ON pc.id_perfil = e.id_perfil
     JOIN usuarios u ON u.id_usuario = pc.id_usuario
     WHERE ${where.join(' AND ')}
     ORDER BY e.fecha_envio DESC`,
    params
  );
  return rows.map(mapSubmissionRow);
}

async function listSubmissionsForOrg(user, filters = {}) {
  if (user.rol !== 'Empresa_B2B') {
    throw new HttpError(403, 'Solo las empresas B2B pueden ver envíos de sus retos.');
  }
  const idOrganizacion = await getOrgIdForUser(user.id);

  const where = ['r.id_organizacion = ?'];
  const params = [idOrganizacion];

  if (filters.estado && ['Pendiente', 'Aprobado', 'Reprobado'].includes(filters.estado)) {
    where.push('e.estado = ?');
    params.push(filters.estado);
  }
  if (filters.idReto !== undefined && filters.idReto !== null && filters.idReto !== '') {
    const idReto = Number(filters.idReto);
    if (!Number.isInteger(idReto) || idReto <= 0) {
      throw new HttpError(400, 'idReto de filtro inválido.');
    }
    where.push('e.id_reto = ?');
    params.push(idReto);
  }

  const [rows] = await pool.query(
    `SELECT e.*, r.titulo, r.lenguaje_objetivo, u.nombre_completo, u.correo
     FROM envios_evaluacion e
     JOIN retos_tecnicos r ON r.id_reto = e.id_reto
     JOIN perfiles_candidato pc ON pc.id_perfil = e.id_perfil
     JOIN usuarios u ON u.id_usuario = pc.id_usuario
     WHERE ${where.join(' AND ')}
     ORDER BY e.fecha_envio DESC`,
    params
  );
  return rows.map(mapSubmissionRow);
}

async function updateSubmissionForOrg(user, idEnvio, data) {
  if (user.rol !== 'Empresa_B2B') {
    throw new HttpError(403, 'Solo las empresas B2B pueden actualizar envíos.');
  }
  const idOrganizacion = await getOrgIdForUser(user.id);
  const envioId = Number(idEnvio);
  if (!Number.isInteger(envioId) || envioId <= 0) {
    throw new HttpError(400, 'idEnvio inválido.');
  }

  const [rows] = await pool.query(
    `SELECT e.id_envio, r.id_organizacion
     FROM envios_evaluacion e
     JOIN retos_tecnicos r ON r.id_reto = e.id_reto
     WHERE e.id_envio = ?
     LIMIT 1`,
    [envioId]
  );
  if (!rows[0]) {
    throw new HttpError(404, 'Envío no encontrado.');
  }
  if (Number(rows[0].id_organizacion) !== Number(idOrganizacion)) {
    throw new HttpError(403, 'No tienes permisos para actualizar este envío.');
  }

  const estado = data.estado;
  const puntaje = Number(data.puntaje);
  const analisisIa = data.analisisIa !== undefined && data.analisisIa !== null && String(data.analisisIa).trim() !== ''
    ? String(data.analisisIa).trim()
    : null;

  if (!['Pendiente', 'Aprobado', 'Reprobado'].includes(estado)) {
    throw new HttpError(400, 'Estado inválido.');
  }
  if (Number.isNaN(puntaje) || puntaje < 0 || puntaje > 100) {
    throw new HttpError(400, 'El puntaje debe estar entre 0 y 100.');
  }
  if (analisisIa && analisisIa.length > 5000) {
    throw new HttpError(400, 'analisisIa supera el límite (5000 caracteres).');
  }

  await pool.query(
    'UPDATE envios_evaluacion SET estado = ?, puntaje = ?, analisis_ia = ? WHERE id_envio = ?',
    [estado, puntaje, analisisIa, envioId]
  );

  const [updated] = await pool.query(
    `SELECT e.*, r.titulo, r.lenguaje_objetivo, u.nombre_completo, u.correo
     FROM envios_evaluacion e
     JOIN retos_tecnicos r ON r.id_reto = e.id_reto
     JOIN perfiles_candidato pc ON pc.id_perfil = e.id_perfil
     JOIN usuarios u ON u.id_usuario = pc.id_usuario
     WHERE e.id_envio = ?
     LIMIT 1`,
    [envioId]
  );
  return mapSubmissionRow(updated[0]);
}

module.exports = {
  createSubmission,
  listMySubmissions,
  listSubmissionsForOrg,
  updateSubmissionForOrg,
};