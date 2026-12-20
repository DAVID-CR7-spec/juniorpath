const { pool } = require('../config/db');
const { HttpError } = require('../utils/httpError');

async function getOrgIdForUser(userId) {
  const [rows] = await pool.query(
    'SELECT id_organizacion FROM organizaciones WHERE id_usuario = ? LIMIT 1',
    [userId]
  );
  if (!rows[0]) {
    throw new HttpError(400, 'Debes completar el perfil de organización antes de gestionar retos.');
  }
  return rows[0].id_organizacion;
}

async function createChallenge(user, data) {
  if (user.rol !== 'Empresa_B2B') {
    throw new HttpError(403, 'Solo las empresas B2B pueden crear retos técnicos.');
  }

  const idOrganizacion = await getOrgIdForUser(user.id);

  const titulo = String(data.titulo || '').trim();
  const descripcion = String(data.descripcion || '').trim();
  const lenguajeObjetivo = String(data.lenguajeObjetivo || '').trim();
  const nivelDificultad = data.nivelDificultad || 'Basico';
  const puntajeMinimo = Number(data.puntajeMinimo ?? 70.00);

  if (!titulo) throw new HttpError(400, 'El título es obligatorio.');
  if (!descripcion) throw new HttpError(400, 'La descripción es obligatoria.');
  if (!lenguajeObjetivo) throw new HttpError(400, 'El lenguaje objetivo es obligatorio.');
  if (!['Basico', 'Intermedio', 'Avanzado'].includes(nivelDificultad)) {
    throw new HttpError(400, 'Nivel de dificultad inválido.');
  }
  if (isNaN(puntajeMinimo) || puntajeMinimo < 0 || puntajeMinimo > 100) {
    throw new HttpError(400, 'El puntaje mínimo debe estar entre 0 y 100.');
  }

  const [result] = await pool.query(
    `INSERT INTO retos_tecnicos (id_organizacion, titulo, descripcion, lenguaje_objetivo, nivel_dificultad, puntaje_minimo, estado)
     VALUES (?, ?, ?, ?, ?, ?, 'Activo')`,
    [idOrganizacion, titulo, descripcion, lenguajeObjetivo, nivelDificultad, puntajeMinimo]
  );

  return getChallengeById(result.insertId);
}

async function getChallenges(user) {
  let query = `
    SELECT r.*, o.razon_social as empresa_nombre, o.tipo_modelo
    FROM retos_tecnicos r
    JOIN organizaciones o ON r.id_organizacion = o.id_organizacion
  `;
  const params = [];

  if (user && user.rol === 'Empresa_B2B') {
    const idOrganizacion = await getOrgIdForUser(user.id);
    query += ` WHERE r.id_organizacion = ? ORDER BY r.fecha_creacion DESC`;
    params.push(idOrganizacion);
  } else {
    query += ` WHERE r.estado = 'Activo' ORDER BY r.fecha_creacion DESC`;
  }

  const [rows] = await pool.query(query, params);
  return rows.map(mapChallengeRow);
}

async function getChallengeById(id, user) {
  const [rows] = await pool.query(
    `SELECT r.*, o.razon_social as empresa_nombre, o.tipo_modelo
     FROM retos_tecnicos r
     JOIN organizaciones o ON r.id_organizacion = o.id_organizacion
     WHERE r.id_reto = ?
     LIMIT 1`,
    [id]
  );
  if (!rows[0]) {
    throw new HttpError(404, 'Reto técnico no encontrado.');
  }

  if (user && user.rol === 'Empresa_B2B') {
    const idOrganizacion = await getOrgIdForUser(user.id);
    if (Number(rows[0].id_organizacion) !== Number(idOrganizacion)) {
      throw new HttpError(403, 'No tienes permisos para consultar este reto.');
    }
  } else if (!rows[0].estado || rows[0].estado !== 'Activo') {
    throw new HttpError(404, 'Reto técnico no encontrado.');
  }

  return mapChallengeRow(rows[0]);
}

async function updateChallenge(user, id, data) {
  if (user.rol !== 'Empresa_B2B') {
    throw new HttpError(403, 'Solo las empresas B2B pueden modificar retos.');
  }
  const idOrganizacion = await getOrgIdForUser(user.id);

  const challenge = await getChallengeById(id, user);
  if (Number(challenge.idOrganizacion) !== Number(idOrganizacion)) {
    throw new HttpError(403, 'No tienes permisos para modificar este reto.');
  }

  const titulo = String(data.titulo || challenge.titulo).trim();
  const descripcion = String(data.descripcion || challenge.descripcion).trim();
  const lenguajeObjetivo = String(data.lenguajeObjetivo || challenge.lenguajeObjetivo).trim();
  const nivelDificultad = data.nivelDificultad || challenge.nivelDificultad;
  const puntajeMinimo = Number(data.puntajeMinimo ?? challenge.puntajeMinimo);
  const estado = data.estado || challenge.estado;

  await pool.query(
    `UPDATE retos_tecnicos
     SET titulo = ?, descripcion = ?, lenguaje_objetivo = ?, nivel_dificultad = ?, puntaje_minimo = ?, estado = ?
     WHERE id_reto = ?`,
    [titulo, descripcion, lenguajeObjetivo, nivelDificultad, puntajeMinimo, estado, id]
  );

  return getChallengeById(id);
}

async function deleteChallenge(user, id) {
  if (user.rol !== 'Empresa_B2B') {
    throw new HttpError(403, 'Solo las empresas B2B pueden eliminar retos.');
  }
  const idOrganizacion = await getOrgIdForUser(user.id);

  const challenge = await getChallengeById(id, user);
  if (Number(challenge.idOrganizacion) !== Number(idOrganizacion)) {
    throw new HttpError(403, 'No tienes permisos para eliminar este reto.');
  }

  await pool.query('DELETE FROM retos_tecnicos WHERE id_reto = ?', [id]);
  return { success: true, message: 'Reto eliminado correctamente.' };
}

function mapChallengeRow(row) {
  if (!row) return null;
  return {
    idReto: row.id_reto,
    idOrganizacion: row.id_organizacion,
    empresaNombre: row.empresa_nombre,
    tipoModelo: row.tipo_modelo,
    titulo: row.titulo,
    descripcion: row.descripcion,
    lenguajeObjetivo: row.lenguaje_objetivo,
    nivelDificultad: row.nivel_dificultad,
    puntajeMinimo: Number(row.puntaje_minimo),
    estado: row.estado,
    fechaCreacion: row.fecha_creacion,
  };
}

module.exports = {
  createChallenge,
  getChallenges,
  getChallengeById,
  updateChallenge,
  deleteChallenge,
};
