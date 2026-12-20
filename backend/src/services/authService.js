const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const { env } = require('../config/env');
const { HttpError } = require('../utils/httpError');

// Role names aligned with the existing juniorpath_db schema.
const PUBLIC_REGISTER_ROLES = ['Candidato', 'Empresa_B2B', 'Entidad_B2G'];

async function getRoleByName(nombreRol) {
  const [rows] = await pool.query(
    'SELECT id_rol, nombre_rol FROM roles WHERE nombre_rol = ? LIMIT 1',
    [nombreRol]
  );
  return rows[0] || null;
}

function signToken(user) {
  return jwt.sign(
    { sub: user.id_usuario, role: user.nombre_rol, email: user.correo },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );
}

function sanitizeUser(row) {
  return {
    id: row.id_usuario,
    nombreCompleto: row.nombre_completo,
    correo: row.correo,
    rol: row.nombre_rol,
    estado: !!row.estado,
    fechaRegistro: row.fecha_registro,
  };
}

async function register({ nombreCompleto, correo, password, rol }) {
  const roleName = rol || 'Candidato';
  if (!PUBLIC_REGISTER_ROLES.includes(roleName)) {
    throw new HttpError(400, 'Rol no permitido para registro público.');
  }

  const role = await getRoleByName(roleName);
  if (!role) {
    throw new HttpError(500, `Rol ${roleName} no está configurado en la base de datos.`);
  }

  const [existing] = await pool.query('SELECT id_usuario FROM usuarios WHERE correo = ? LIMIT 1', [correo]);
  if (existing.length > 0) {
    throw new HttpError(409, 'El correo ya está registrado.');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const conn = await pool.getConnection();
  let userId;
  try {
    await conn.beginTransaction();
    const [result] = await conn.query(
      `INSERT INTO usuarios (nombre_completo, correo, password_hash, id_rol, estado)
       VALUES (?, ?, ?, ?, 1)`,
      [nombreCompleto, correo, passwordHash, role.id_rol]
    );
    userId = result.insertId;

    // Bootstrap minimal domain profile by role (keeps future modules easy).
    // Existing schema requires titulo_profesional and stack_principal (NOT NULL).
    if (roleName === 'Candidato') {
      await conn.query(
        `INSERT INTO perfiles_candidato (id_usuario, titulo_profesional, stack_principal)
         VALUES (?, 'Por definir', 'Por definir')`,
        [userId]
      );
    }
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  const user = await findById(userId);
  const token = signToken({ id_usuario: user.id, nombre_rol: user.rol, correo: user.correo });
  return { user, token };
}

async function login({ correo, password }) {
  const [rows] = await pool.query(
    `SELECT u.id_usuario, u.nombre_completo, u.correo, u.password_hash, u.estado, u.fecha_registro, r.nombre_rol
     FROM usuarios u
     INNER JOIN roles r ON r.id_rol = u.id_rol
     WHERE u.correo = ?
     LIMIT 1`,
    [correo]
  );
  const row = rows[0];
  if (!row || !row.estado) {
    throw new HttpError(401, 'Credenciales inválidas.');
  }

  const ok = await bcrypt.compare(password, row.password_hash);
  if (!ok) {
    throw new HttpError(401, 'Credenciales inválidas.');
  }

  const user = sanitizeUser(row);
  const token = signToken({ ...row, id_usuario: row.id_usuario, nombre_rol: row.nombre_rol });
  return { user, token };
}

async function findById(id) {
  const [rows] = await pool.query(
    `SELECT u.id_usuario, u.nombre_completo, u.correo, u.estado, u.fecha_registro, r.nombre_rol
     FROM usuarios u
     INNER JOIN roles r ON r.id_rol = u.id_rol
     WHERE u.id_usuario = ?
     LIMIT 1`,
    [id]
  );
  if (!rows[0]) return null;
  return sanitizeUser(rows[0]);
}

module.exports = { register, login, findById, PUBLIC_REGISTER_ROLES };
