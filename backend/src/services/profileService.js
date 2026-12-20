const { pool } = require('../config/db');
const { HttpError } = require('../utils/httpError');

const CANDIDATE_ROLE = 'Candidato';
const ORG_ROLES = {
  Empresa_B2B: 'B2B',
  Entidad_B2G: 'B2G',
};

function isOrgRole(rol) {
  return Object.prototype.hasOwnProperty.call(ORG_ROLES, rol);
}

function normalizeOptionalString(value) {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  return trimmed === '' ? null : trimmed;
}

function normalizeRequiredString(value, fieldName) {
  const trimmed = String(value ?? '').trim();
  if (!trimmed) throw new HttpError(400, `El campo ${fieldName} es obligatorio.`);
  return trimmed;
}

function isValidHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function mapCandidateRow(row) {
  if (!row) return null;
  return {
    tipo: CANDIDATE_ROLE,
    tituloProfesional: row.titulo_profesional,
    stackPrincipal: row.stack_principal,
    urlGithub: row.url_github,
    urlPortafolio: row.url_portafolio,
    fechaActualizacion: row.fecha_actualizacion,
  };
}

function mapOrgRow(row, rol) {
  if (!row) return null;
  return {
    tipo: rol,
    razonSocial: row.razon_social,
    nitIdentificacion: row.nit_identificacion,
    tipoModelo: row.tipo_modelo,
    sector: row.sector,
    fechaCreacion: row.fecha_creacion,
  };
}

async function getCandidateProfile(userId) {
  const [rows] = await pool.query(
    `SELECT titulo_profesional, stack_principal, url_github, url_portafolio, fecha_actualizacion
     FROM perfiles_candidato
     WHERE id_usuario = ?
     LIMIT 1`,
    [userId]
  );
  return mapCandidateRow(rows[0]);
}

async function upsertCandidateProfile(userId, input) {
  const tituloProfesional = normalizeRequiredString(input.tituloProfesional, 'tituloProfesional');
  const stackPrincipal = normalizeRequiredString(input.stackPrincipal, 'stackPrincipal');
  const urlGithub = normalizeOptionalString(input.urlGithub);
  const urlPortafolio = normalizeOptionalString(input.urlPortafolio);

  if (tituloProfesional.length > 120) throw new HttpError(400, 'El título profesional no debe superar 120 caracteres.');
  if (stackPrincipal.length > 150) throw new HttpError(400, 'El stack principal no debe superar 150 caracteres.');
  if (urlGithub && (urlGithub.length > 255 || !isValidHttpUrl(urlGithub))) {
    throw new HttpError(400, 'La URL de GitHub no es válida.');
  }
  if (urlPortafolio && (urlPortafolio.length > 255 || !isValidHttpUrl(urlPortafolio))) {
    throw new HttpError(400, 'La URL de portafolio no es válida.');
  }

  await pool.query(
    `INSERT INTO perfiles_candidato (id_usuario, titulo_profesional, stack_principal, url_github, url_portafolio)
     VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       titulo_profesional = VALUES(titulo_profesional),
       stack_principal = VALUES(stack_principal),
       url_github = VALUES(url_github),
       url_portafolio = VALUES(url_portafolio)`,
    [userId, tituloProfesional, stackPrincipal, urlGithub, urlPortafolio]
  );

  return getCandidateProfile(userId);
}

async function getOrgProfile(userId, rol) {
  const [rows] = await pool.query(
    `SELECT razon_social, nit_identificacion, tipo_modelo, sector, fecha_creacion
     FROM organizaciones
     WHERE id_usuario = ?
     LIMIT 1`,
    [userId]
  );
  return mapOrgRow(rows[0], rol);
}

async function upsertOrgProfile(userId, rol, input) {
  const tipoModelo = ORG_ROLES[rol];
  if (!tipoModelo) throw new HttpError(403, 'Tu rol no tiene perfil de organización.');

  const razonSocial = normalizeRequiredString(input.razonSocial, 'razonSocial');
  const nitIdentificacion = normalizeRequiredString(input.nitIdentificacion, 'nitIdentificacion');
  const sector = normalizeOptionalString(input.sector);

  if (razonSocial.length > 150) throw new HttpError(400, 'La razón social no debe superar 150 caracteres.');
  if (nitIdentificacion.length > 40) throw new HttpError(400, 'El NIT/identificación no debe superar 40 caracteres.');
  if (sector && sector.length > 100) throw new HttpError(400, 'El sector no debe superar 100 caracteres.');

  const [existing] = await pool.query(
    'SELECT id_organizacion, id_usuario FROM organizaciones WHERE nit_identificacion = ? LIMIT 1',
    [nitIdentificacion]
  );
  if (existing[0] && Number(existing[0].id_usuario) !== Number(userId)) {
    throw new HttpError(409, 'El NIT/identificación ya está registrado por otra organización.');
  }

  await pool.query(
    `INSERT INTO organizaciones (id_usuario, razon_social, nit_identificacion, tipo_modelo, sector)
     VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       razon_social = VALUES(razon_social),
       nit_identificacion = VALUES(nit_identificacion),
       tipo_modelo = VALUES(tipo_modelo),
       sector = VALUES(sector)`,
    [userId, razonSocial, nitIdentificacion, tipoModelo, sector]
  );

  return getOrgProfile(userId, rol);
}

async function getMyProfile(user) {
  if (user.rol === CANDIDATE_ROLE) {
    const profile = await getCandidateProfile(user.id);
    return profile || {
      tipo: CANDIDATE_ROLE,
      tituloProfesional: '',
      stackPrincipal: '',
      urlGithub: null,
      urlPortafolio: null,
      fechaActualizacion: null,
    };
  }

  if (isOrgRole(user.rol)) {
    const profile = await getOrgProfile(user.id, user.rol);
    return profile || {
      tipo: user.rol,
      razonSocial: '',
      nitIdentificacion: '',
      tipoModelo: ORG_ROLES[user.rol],
      sector: null,
      fechaCreacion: null,
    };
  }

  return null;
}

async function updateMyProfile(user, input) {
  if (user.rol === CANDIDATE_ROLE) {
    return upsertCandidateProfile(user.id, input || {});
  }
  if (isOrgRole(user.rol)) {
    return upsertOrgProfile(user.id, user.rol, input || {});
  }
  throw new HttpError(400, 'Este rol no tiene perfil editable en este corte.');
}

module.exports = { getMyProfile, updateMyProfile };
